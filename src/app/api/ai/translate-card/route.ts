import { NextResponse } from "next/server";
import { z } from "zod";
import { AiUpstreamError, translateStudyCardToPt } from "@/lib/ai/openrouter";
import { projectCleanDocSyncStudyItem } from "@/lib/backup";
import {
  applyCardPtTranslation,
  type CardPtTranslationPatch,
} from "@/lib/card-pt-translate";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StudyItem } from "@/types/nook";

export const maxDuration = 60;

const requestSchema = z.object({
  uiLocale: z.enum(["en", "pt"]).optional(),
  targetLocale: z.enum(["en", "pt"]).optional(),
  language: z.enum(["JP", "FR"]),
  item: z
    .object({
      id: z.string().min(1).max(200),
      unitId: z.string().min(1).max(120),
      language: z.enum(["JP", "FR"]),
      exerciseType: z.enum([
        "vocab",
        "kanji_read",
        "nuance",
        "reading",
        "kanji",
        "cloze",
        "transform",
        "produce",
        "speak",
        "listen",
      ]),
      isQuickEligible: z.boolean(),
      payload: z.record(z.string(), z.unknown()),
      sourceRef: z.string().max(120).optional(),
      defiSubLessonIndex: z.number().int().min(0).max(3).optional(),
      contentLocale: z.enum(["en", "pt"]).optional(),
    })
    .optional(),
  contextHint: z
    .object({
      word: z.string().max(240).optional(),
      reading: z.string().max(240).optional(),
      exampleSentence: z.string().max(600).optional(),
      builtInMeaning: z.string().max(600).optional(),
    })
    .optional(),
  customOverrideMeaning: z.string().min(1).max(1200).optional(),
});

async function persistTranslatedDocItemToSupabase(
  userId: string,
  translatedItem: StudyItem
): Promise<boolean> {
  if (!translatedItem.id.startsWith("doc-")) return false;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return false;

  const { data: cursorRows, error: readErr } = await supabase
    .from("doc_sync_cursors")
    .select("doc_id, synced_block_hashes")
    .eq("user_id", userId);

  if (readErr || !Array.isArray(cursorRows)) return false;

  const cleanTranslated = projectCleanDocSyncStudyItem(translatedItem);
  let updatedAny = false;

  for (const row of cursorRows as Array<{
    doc_id: string;
    synced_block_hashes: unknown;
  }>) {
    const raw = row.synced_block_hashes;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const cursorObj = raw as { hashes?: unknown; items?: unknown };
    if (!Array.isArray(cursorObj.items)) continue;

    let foundInRow = false;
    const nextItems = cursorObj.items.map((candidate) => {
      if (
        candidate &&
        typeof candidate === "object" &&
        (candidate as { id?: unknown }).id === cleanTranslated.id
      ) {
        foundInRow = true;
        return cleanTranslated;
      }
      return candidate;
    });

    if (!foundInRow) continue;

    const { error: updateErr } = await supabase
      .from("doc_sync_cursors")
      .update({
        synced_block_hashes: {
          ...cursorObj,
          items: nextItems,
        },
      })
      .eq("user_id", userId)
      .eq("doc_id", row.doc_id);

    if (!updateErr) {
      updatedAny = true;
    }
  }

  return updatedAny;
}

export async function POST(req: Request) {
  let rawBody: unknown;
  let syntaxError = false;
  try {
    rawBody = await req.json();
  } catch {
    syntaxError = true;
  }

  const uiLocale = extractUiLocale(rawBody) ?? "pt";
  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;

  if (syntaxError) {
    return NextResponse.json({ error: "Pedido de tradução inválido." }, { status: 400 });
  }

  let parsedBody: z.infer<typeof requestSchema>;
  try {
    parsedBody = requestSchema.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Pedido de tradução inválido." }, { status: 400 });
  }

  const targetLocale = parsedBody.targetLocale ?? "pt";

  // Only allow translating doc-* Class Notes items to PT, and customOverrideMeaning to EN or PT.
  const docItem =
    targetLocale === "pt" && parsedBody.item && parsedBody.item.id.startsWith("doc-")
      ? (parsedBody.item as unknown as StudyItem)
      : undefined;
  const customOverrideMeaning = parsedBody.customOverrideMeaning?.trim();

  if (!docItem && !customOverrideMeaning) {
    return NextResponse.json(
      { error: "Nada para traduzir neste cartão." },
      { status: 400 }
    );
  }

  try {
    const result = await translateStudyCardToPt({
      language: parsedBody.language,
      targetLocale,
      ...(docItem ? { item: docItem } : {}),
      ...(parsedBody.contextHint ? { contextHint: parsedBody.contextHint } : {}),
      ...(customOverrideMeaning ? { customOverrideMeaning } : {}),
    });

    const translatedItem =
      docItem && result.itemPatch
        ? applyCardPtTranslation(docItem, result.itemPatch as CardPtTranslationPatch)
        : undefined;

    let persistedDocCursor = false;
    if (translatedItem) {
      try {
        persistedDocCursor = await persistTranslatedDocItemToSupabase(
          auth.userId,
          translatedItem
        );
      } catch {
        persistedDocCursor = false;
      }
    }

    return NextResponse.json({
      targetLocale,
      ...(translatedItem ? { translatedItem } : {}),
      ...(result.customOverrideMeaning
        ? { translatedOverrideMeaning: result.customOverrideMeaning }
        : {}),
      persistedDocCursor,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : targetLocale === "en"
              ? "Could not translate this card right now."
              : "Não foi possível traduzir este cartão agora.",
      },
      { status: 503 }
    );
  }
}
