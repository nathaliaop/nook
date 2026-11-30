import { connection, NextResponse } from "next/server";
import { findWeeklyDocSyncTargetForEmail } from "@/lib/doc-sync-runner";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export async function GET() {
  await connection();
  const auth = await requireAllowedAiUser();
  const weeklyDocSyncEligible = auth.allowed
    ? Boolean(findWeeklyDocSyncTargetForEmail(auth.email))
    : false;

  return NextResponse.json(
    { allowed: auth.allowed, weeklyDocSyncEligible },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
