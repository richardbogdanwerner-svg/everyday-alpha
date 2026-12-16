import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser, getSubscriptionForUser } from "@/lib/auth/session";
import { getEffectivePlan, getPlanLimits, creditsForTokens, withinLimit } from "@/lib/subscriptions/entitlements";
import { getOpenAiConfig } from "@/lib/env";
import { ASSISTANT_SYSTEM_PROMPT } from "@/modules/ai-tools/prompts";
import { MemoryRateLimiter, getClientIp } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const limiter = new MemoryRateLimiter({ limit: 20, windowMs: 60_000 });

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(8_000),
});

const bodySchema = z.object({
  messages: z.array(messageSchema).min(1).max(20),
});

function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const config = getOpenAiConfig();
  if (!config) {
    return jsonError("AI is not configured on this deployment. The site owner needs to set OPENAI_API_KEY.", 503);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return jsonError("Sign-in is not configured on this deployment. The site owner needs to set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.", 503);
  }

  const current = await getCurrentUser();
  if (!current) {
    return jsonError("Sign in to use the AI assistant.", 401);
  }

  const ip = getClientIp(request.headers);
  if (!limiter.check(`chat:${current.user.id}:${ip}`).allowed) {
    return jsonError("Too many AI requests. Wait a minute and try again.", 429);
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("The conversation is empty or too long.", 400);
  }

  const totalChars = parsed.data.messages.reduce((sum, message) => sum + message.content.length, 0);
  if (totalChars > 24_000) {
    return jsonError("This conversation is too long. Start a new chat.", 400);
  }

  const subscription = await getSubscriptionForUser(current.user.id);
  const plan = getEffectivePlan(subscription);
  const limits = getPlanLimits(plan);
  const credits = current.profile?.ai_credits ?? 0;

  if (!withinLimit(0, limits.aiCreditsPerMonth) || credits <= 0) {
    return jsonError("You are out of AI credits. Upgrade your plan or wait for the next reset.", 402);
  }

  const upstream = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      stream: true,
      stream_options: { include_usage: true },
      temperature: 0.4,
      max_tokens: 1_200,
      messages: [
        { role: "system", content: ASSISTANT_SYSTEM_PROMPT },
        ...parsed.data.messages.map((message) => ({ role: message.role, content: message.content })),
      ],
    }),
  }).catch(() => null);

  if (!upstream || !upstream.ok || !upstream.body) {
    return jsonError("The AI service did not answer. Try again in a moment.", 502);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    await upstream.body?.cancel().catch(() => undefined);
    return jsonError("Credit tracking is not configured. Ask the site owner to add the Supabase service role key.", 503);
  }
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let usageTokens = 0;
  let outputChars = 0;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const chunk = JSON.parse(data) as {
                choices?: { delta?: { content?: string } }[];
                usage?: { total_tokens?: number };
              };
              const text = chunk.choices?.[0]?.delta?.content;
              if (text) {
                outputChars += text.length;
                controller.enqueue(encoder.encode(text));
              }
              if (chunk.usage?.total_tokens) usageTokens = chunk.usage.total_tokens;
            } catch {
              // A malformed chunk is skipped; the stream continues.
            }
          }
        }
      } catch (error) {
        controller.enqueue(encoder.encode("\n\nThe response stopped early. Try again."));
        if (process.env.NODE_ENV !== "production") {
          console.error("AI chat stream ended early:", error instanceof Error ? error.message : String(error));
        }
      } finally {
        controller.close();
        const tokens = usageTokens || Math.ceil((totalChars + outputChars) / 4);
        const cost = creditsForTokens(tokens);
        await admin
          .rpc("consume_ai_credits", {
            p_user_id: current.user.id,
            p_amount: cost,
            p_reason: "ai_assistant",
            p_tokens: tokens,
          })
          .then(() => undefined, () => undefined);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
