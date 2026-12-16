import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser, getSubscriptionForUser } from "@/lib/auth/session";
import { getEffectivePlan, getPlanLimits, creditsForTokens, withinLimit } from "@/lib/subscriptions/entitlements";
import { getOpenAiConfig } from "@/lib/env";
import { buildAiToolPrompt, isAiToolSlug } from "@/modules/ai-tools/prompts";
import { MemoryRateLimiter, getClientIp } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const runtime = "nodejs";


const limiter = new MemoryRateLimiter({ limit: 30, windowMs: 60_000 });

const bodySchema = z.object({
  tool: z.string().min(1).max(60),
  input: z.string().min(1).max(12_000),
  options: z.record(z.string(), z.unknown()).optional(),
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
    return jsonError("Sign in to use AI tools.", 401);
  }

  const ip = getClientIp(request.headers);
  if (!limiter.check(`tool:${current.user.id}:${ip}`).allowed) {
    return jsonError("Too many AI requests. Wait a minute and try again.", 429);
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Enter text of up to 12,000 characters.", 400);
  }
  if (!isAiToolSlug(parsed.data.tool)) {
    return jsonError("Unknown AI tool.", 400);
  }

  const subscription = await getSubscriptionForUser(current.user.id);
  const plan = getEffectivePlan(subscription);
  const limits = getPlanLimits(plan);
  const credits = current.profile?.ai_credits ?? 0;

  if (!limits.unlimitedAiToolRuns && (!withinLimit(0, limits.aiCreditsPerMonth) || credits <= 0)) {
    return jsonError("You are out of AI credits. Upgrade your plan or wait for the next reset.", 402);
  }
  if (!limits.unlimitedAiToolRuns) {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      return jsonError("Credit tracking is not configured. Ask the site owner to add the Supabase service role key.", 503);
    }
    const { data: usedThisMonth, error: usedError } = await admin.rpc("ai_credits_used_this_month", {
      p_user_id: current.user.id,
    });
    if (usedError) {
      return jsonError("Could not check your AI usage. Try again.", 503);
    }
    if (typeof usedThisMonth === "number" && usedThisMonth >= limits.aiCreditsPerMonth) {
      return jsonError("You used all AI credits this month. Upgrade your plan or wait for the next reset.", 402);
    }
  }

  const prompt = buildAiToolPrompt(parsed.data.tool, parsed.data.input, parsed.data.options);

  const upstream = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      max_tokens: 1_500,
      messages: [
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ],
    }),
  }).catch(() => null);

  if (!upstream || !upstream.ok) {
    return jsonError("The AI service did not answer. Try again in a moment.", 502);
  }

  const data = (await upstream.json().catch(() => null)) as {
    choices?: { message?: { content?: string } }[];
    usage?: { total_tokens?: number };
  } | null;

  const output = data?.choices?.[0]?.message?.content?.trim() ?? "";
  if (!output) {
    return jsonError("The AI service returned an empty result. Try again.", 502);
  }

  const totalTokens = data?.usage?.total_tokens ?? Math.ceil((parsed.data.input.length + output.length) / 4);
  const creditsUsed = creditsForTokens(totalTokens);

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return jsonError("Credit tracking is not configured. Ask the site owner to add the Supabase service role key.", 503);
  }

  const { error } = await admin.rpc("consume_ai_credits", {
    p_user_id: current.user.id,
    p_amount: creditsUsed,
    p_reason: parsed.data.tool,
    p_tokens: totalTokens,
  });
  if (error) {
    return jsonError("Could not record AI usage. Try again.", 503);
  }

  return NextResponse.json(
    { output, usage: { totalTokens, credits: creditsUsed } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
