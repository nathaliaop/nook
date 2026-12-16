import { NextResponse } from "next/server";
import { createEmptyCard } from "ts-fsrs";
import { enrichKoreaderCardDefinition } from "@/lib/koreader-enrich";
import {
  createSupabaseAdminClient,
  decodeExternalIdParam,
  inferKoreaderCardLanguage,
  koreaderCardUpsertSchema,
  parseIncomingLanguage,
  resolveAdminUserId,
  verifyVocabSyncBearerToken,
  type KoreaderCardRow,
} from "@/lib/vocab-sync";

interface RouteContext {
  params: Promise<{ external_id: string }>;
}

interface UpsertRpcRow extends KoreaderCardRow {
  was_created: boolean;
}

export async function PUT(req: Request, context: RouteContext) {
  const auth = verifyVocabSyncBearerToken(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { external_id: rawParam } = await context.params;
  const externalId = decodeExternalIdParam(rawParam);
  if (!externalId) {
    return NextResponse.json(
      { error: "Invalid external_id path parameter." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = koreaderCardUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid card payload.",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  if (payload.external_id !== externalId) {
    return NextResponse.json(
      { error: "Path external_id does not match body external_id." },
      { status: 400 }
    );
  }

  const parsedLang = parseIncomingLanguage(payload.language);
  if (!parsedLang.ok) {
    return NextResponse.json({ error: parsedLang.error }, { status: 400 });
  }

  const resolvedLanguage =
    parsedLang.language ??
    inferKoreaderCardLanguage({
      word: payload.word,
      contextSentence: payload.context?.sentence ?? null,
      book: payload.book ?? null,
    });

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase service-role credentials are not configured." },
      { status: 503 }
    );
  }

  const targetUser = await resolveAdminUserId(admin);
  if (!targetUser.ok) {
    return NextResponse.json(
      { error: targetUser.error },
      { status: targetUser.status }
    );
  }

  const { data: rpcRows, error: upsertError } = await admin.rpc(
    "upsert_koreader_card",
    {
      p_user_id: targetUser.userId,
      p_external_id: externalId,
      p_word: payload.word,
      p_language: resolvedLanguage,
      p_definition: null,
      p_definitions: [],
      p_phonetic: null,
      p_context: payload.context ?? null,
      p_book: payload.book ?? null,
      p_looked_up_at: payload.looked_up_at,
      p_source: payload.source,
    }
  );

  if (upsertError) {
    console.error("[vocab-sync] Failed to upsert koreader card:", upsertError.message);
    return NextResponse.json(
      { error: "Failed to save card." },
      { status: 500 }
    );
  }

  const row = (Array.isArray(rpcRows) ? rpcRows[0] : rpcRows) as UpsertRpcRow | undefined;
  if (!row) {
    return NextResponse.json(
      { error: "Failed to read upserted card." },
      { status: 500 }
    );
  }

  // Enrich definition internally if the card does not have one yet.
  // Best-effort: never fail the sync PUT if upstream dictionaries are unreachable.
  let finalRow: UpsertRpcRow = row;
  if (!row.definition) {
    const enriched = await enrichKoreaderCardDefinition({
      word: row.word,
      bcp47: row.language,
      contextSentence: row.context?.sentence ?? null,
      book: row.book,
    }).catch(() => null);

    if (enriched) {
      const enrichedAt = new Date().toISOString();
      const normalizedWord = enriched.baseWord?.trim() || row.word;
      const hasDistinctLemma =
        normalizedWord.toLowerCase() !== row.word.trim().toLowerCase();
      const hasContextUpdate = Boolean(
        enriched.example || enriched.nativeDefinition || hasDistinctLemma
      );
      const nextContext = hasContextUpdate
        ? {
            ...(row.context ?? {}),
            before: row.context?.before ?? null,
            highlight: row.context?.highlight ?? null,
            after: row.context?.after ?? null,
            sentence: row.context?.sentence ?? "",
            ...(enriched.example ? { example: enriched.example } : {}),
            ...(enriched.nativeDefinition
              ? { native_definition: enriched.nativeDefinition }
              : {}),
            ...(hasDistinctLemma ? { surface_word: row.word } : {}),
          }
        : row.context;
      const { error: enrichUpdateErr } = await admin
        .from("koreader_cards")
        .update({
          ...(hasDistinctLemma ? { word: normalizedWord } : {}),
          definition: enriched.definition,
          definitions: enriched.definitions,
          ...(hasContextUpdate ? { context: nextContext } : {}),
          updated_at: enrichedAt,
        })
        .eq("user_id", targetUser.userId)
        .eq("external_id", externalId);

      if (!enrichUpdateErr) {
        finalRow = {
          ...row,
          word: hasDistinctLemma ? normalizedWord : row.word,
          definition: enriched.definition,
          definitions: enriched.definitions,
          context: nextContext,
          updated_at: enrichedAt,
        };
      }
    }
  }

  // Initialize FSRS review_states row only if one does not already exist.
  // ignoreDuplicates ensures existing spaced-repetition progress is never reset.
  const now = new Date();
  const { error: reviewError } = await admin.from("review_states").upsert(
    {
      user_id: targetUser.userId,
      item_id: externalId,
      fsrs_card: createEmptyCard(now),
      sprint_right_count: 0,
      is_backlog_trickle: false,
      deferred_until: null,
      lapse_count: 0,
      last_missed_at: null,
      updated_at: now.toISOString(),
    },
    { onConflict: "user_id,item_id", ignoreDuplicates: true }
  );

  if (reviewError) {
    console.error(
      "[vocab-sync] Failed to initialize review_states row:",
      reviewError.message
    );
    return NextResponse.json(
      { error: "Failed to initialize spaced-repetition state." },
      { status: 500 }
    );
  }

  const { was_created, ...card } = finalRow;
  return NextResponse.json(
    {
      status: was_created ? "created" : "updated",
      external_id: card.external_id,
      card,
    },
    { status: was_created ? 201 : 200 }
  );
}

export async function DELETE(req: Request, context: RouteContext) {
  const auth = verifyVocabSyncBearerToken(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { external_id: rawParam } = await context.params;
  const externalId = decodeExternalIdParam(rawParam);
  if (!externalId) {
    return NextResponse.json(
      { error: "Invalid external_id path parameter." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase service-role credentials are not configured." },
      { status: 503 }
    );
  }

  const targetUser = await resolveAdminUserId(admin);
  if (!targetUser.ok) {
    return NextResponse.json(
      { error: targetUser.error },
      { status: targetUser.status }
    );
  }

  const nowIso = new Date().toISOString();
  const { data, error } = await admin
    .from("koreader_cards")
    .update({ deleted_at: nowIso, updated_at: nowIso })
    .eq("user_id", targetUser.userId)
    .eq("external_id", externalId)
    .is("deleted_at", null)
    .select("external_id");

  if (error) {
    console.error("[vocab-sync] Failed to delete koreader card:", error.message);
    return NextResponse.json(
      { error: "Failed to delete card." },
      { status: 500 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
