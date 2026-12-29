import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { AiUpstreamError, gradeWeeklyComposition } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const maxDuration = 120;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  prompt: z.string().min(1).max(2000),
  essayText: z.string().min(1).max(AI_INPUT_LIMITS.essayChars),
  studiedKanji: z.array(z.string().max(4)).max(1000).optional(),
  studiedKanjiUnitCodes: z
    .record(z.string().max(4), z.string().max(32))
    .refine((rec) => Object.keys(rec).length <= 1000, {
      message: "Too many studiedKanjiUnitCodes entries.",
    })
    .optional(),
  unlockedBoundary: z.string().max(300).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

export async function POST(req: Request) {
  let rawBody: unknown;
  let syntaxError = false;
  try {
    rawBody = await req.json();
  } catch {
    syntaxError = true;
  }
  const uiLocale = extractUiLocale(rawBody);
  const isPt = uiLocale === "pt";

  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;

  try {
    if (syntaxError) {
      return NextResponse.json(
        { error: isPt ? "Dados da redação inválidos." : "Invalid essay payload." },
        { status: 400 }
      );
    }
    const body = schema.parse(rawBody);

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: settingsRow, error: settingsError } = await supabase
        .from("user_settings")
        .select("essay_credits, essay_next_credit_at")
        .eq("user_id", auth.userId)
        .maybeSingle();
      if (settingsError) {
        return NextResponse.json(
          {
            error: isPt
              ? "Não foi possível verificar seus créditos de redação agora. Tente novamente."
              : "Could not verify your essay credits right now. Please try again.",
          },
          { status: 503 }
        );
      }
      if (settingsRow) {
        let effectiveCredits = Number(settingsRow.essay_credits ?? 1);
        const nextAt =
          typeof settingsRow.essay_next_credit_at === "string"
            ? Date.parse(settingsRow.essay_next_credit_at)
            : Number.NaN;
        const nowMs = Date.now();
        if (Number.isFinite(nextAt) && nowMs >= nextAt) {
          effectiveCredits += Math.floor((nowMs - nextAt) / WEEK_MS) + 1;
        }
        if (!Number.isFinite(effectiveCredits) || effectiveCredits <= 0) {
          return NextResponse.json(
            {
              error: isPt
                ? "Você não tem créditos de redação disponíveis no momento."
                : "You do not have any essay grading credits available right now.",
            },
            { status: 403 }
          );
        }
      }
    }

    const grading = await gradeWeeklyComposition(body);
    return NextResponse.json(grading);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Dados da redação inválidos." : "Invalid essay payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível corrigir a redação agora. Seu rascunho está salvo e seu crédito não foi usado. Tente novamente."
              : "AI essay grading is temporarily unavailable. Your draft and credit are safe. Please try again.",
      },
      { status: 503 }
    );
  }
}
