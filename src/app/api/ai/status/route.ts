import { connection, NextResponse } from "next/server";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export async function GET() {
  await connection();
  const auth = await requireAllowedAiUser();
  return NextResponse.json(
    { allowed: auth.allowed },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
