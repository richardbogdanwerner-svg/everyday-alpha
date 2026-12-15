import { NextResponse } from "next/server";
import { isOpenAiConfigured, isStripeConfigured, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      time: new Date().toISOString(),
      services: {
        supabase: isSupabaseConfigured(),
        supabaseAdmin: isSupabaseAdminConfigured(),
        openai: isOpenAiConfigured(),
        stripe: isStripeConfigured(),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
