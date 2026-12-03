import { connection, NextResponse } from "next/server";
import { loadAdminAiCreditsSnapshot } from "@/lib/ai/credits";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import type { UiLocale } from "@/types/nook";

export async function GET(req?: Request) {
  await connection();
  let uiLocale: UiLocale | undefined;
  if (req) {
    try {
      const param = new URL(req.url).searchParams.get("uiLocale");
      if (param === "pt" || param === "en") uiLocale = param;
    } catch {
      // Ignore malformed URL
    }
  }
  const isPt = uiLocale === "pt";
  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;

  if (!auth.isAdmin) {
    return NextResponse.json(
      { error: isPt ? "Acesso de administrador necessário." : "Admin access required." },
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
            : isPt
              ? "Não foi possível carregar os créditos do OpenRouter agora."
              : "Could not load OpenRouter credits right now.",
      },
      { status: 502 }
    );
  }
}
