import { connection, NextResponse } from "next/server";
import { loadAdminAiCreditsSnapshot } from "@/lib/ai/credits";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export async function GET() {
  await connection();
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  if (!auth.isAdmin) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: 403 }
    );
  }

  try {
    const snapshot = await loadAdminAiCreditsSnapshot();
    return NextResponse.json(snapshot, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load OpenRouter credits right now.",
      },
      { status: 502 }
    );
  }
}
