import { connection, NextResponse } from "next/server";
import { extractBirthdayFromUserMetadata } from "@/lib/birthday";
import {
  findWeeklyDocSyncTargetForEmail,
  getConfiguredDocIdsForUser,
  hasAnyConfiguredDocId,
} from "@/lib/doc-sync-runner";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export async function GET() {
  await connection();
  const auth = await requireAllowedAiUser();
  const isAdmin = auth.allowed ? auth.isAdmin : false;
  const docsSyncAvailable = auth.allowed
    ? hasAnyConfiguredDocId(getConfiguredDocIdsForUser(auth.email))
    : false;
  const weeklyDocSyncEligible = auth.allowed
    ? Boolean(findWeeklyDocSyncTargetForEmail(auth.email))
    : false;
  const birthday =
    auth.allowed && isAdmin
      ? extractBirthdayFromUserMetadata(auth.userMetadata)
      : null;

  return NextResponse.json(
    {
      allowed: auth.allowed,
      isAdmin,
      docsSyncAvailable,
      weeklyDocSyncEligible,
      birthday,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
