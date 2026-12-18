import { NextResponse } from "next/server";
import {
  generateKoreaderExamplesBatchWithAi,
  isOpenRouterConfigured,
} from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { fetchAllPagedRows } from "@/lib/supabase/sync";
import {
  createSupabaseAdminClient,
  resolveAdminUserId,
  verifyVocabSyncBearerToken,
  type KoreaderCardRow,
} from "@/lib/vocab-sync";

const DEFAULT_BATCH_SIZE = 20;
const MAX_BATCH_SIZE = 30;

/**
 * Generates clean 1-sentence example sentences in batches for existing
 * koreader_cards that do not yet have context.example populated.
 * Preserves the original raw book excerpt in context.sentence.
 *
 * Accepts either:
 * 1. Static Bearer token (Authorization: Bearer <VOCAB_SYNC_API_TOKEN>)
 * 2. Logged-in admin browser session (email in ALLOWED_AI_EMAILS and ADMIN_EMAILS)
 */
export async function POST(req: Request) {
  const hasAuthHeader = Boolean(req.headers.get("authorization"));
  let targetUserId: string;
  let admin: ReturnType<typeof createSupabaseAdminClient>;

  if (hasAuthHeader) {
    const auth = verifyVocabSyncBearerToken(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase service-role credentials are not configured." },
        { status: 503 }
      );
    }
    const targetUser = await resolveAdminUserId(admin);
    if (!targetUser.ok) {
      return NextResponse.json({ error: targetUser.error }, { status: targetUser.status });
    }
    targetUserId = targetUser.userId;
  } else {
    const auth = await requireAllowedAiUser();
    if (!auth.allowed) {
      return auth.response;
    }
    if (!auth.isAdmin) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase service-role credentials are not configured." },
        { status: 503 }
      );
    }
    targetUserId = auth.userId;
  }

  let batchSize = DEFAULT_BATCH_SIZE;
  try {
    const body = (await req.json()) as { batchSize?: unknown };
    if (typeof body?.batchSize === "number" && Number.isFinite(body.batchSize)) {
      batchSize = Math.max(1, Math.min(MAX_BATCH_SIZE, Math.floor(body.batchSize)));
    }
  } catch {
    // Empty or non-JSON body uses default batchSize
  }

  let allCards: KoreaderCardRow[];
  try {
    allCards = await fetchAllPagedRows<KoreaderCardRow>((from, to) =>
      admin
        .from("koreader_cards")
        .select("*")
        .eq("user_id", targetUserId)
        .is("deleted_at", null)
        .order("looked_up_at", { ascending: false })
        .order("external_id", { ascending: true })
        .range(from, to)
    );
  } catch (loadError) {
    const msg =
      loadError instanceof Error
        ? loadError.message
        : typeof loadError === "object" &&
            loadError !== null &&
            "message" in loadError &&
            typeof (loadError as { message?: unknown }).message === "string"
          ? (loadError as { message: string }).message
          : String(loadError);
    console.error("[vocab-sync] Failed to load koreader cards for example backfill:", msg);
    return NextResponse.json({ error: "Failed to load cards." }, { status: 500 });
  }
  const isFrenchCard = (card: KoreaderCardRow) =>
    card.language.toLowerCase() === "fr" || card.language.toLowerCase().startsWith("fr-");

  const missing = allCards.filter((card) => {
    const needsExample = !card.context?.example?.trim();
    const needsNativeDef = isFrenchCard(card) && !card.context?.native_definition?.trim();
    return needsExample || needsNativeDef;
  });
  if (missing.length === 0) {
    return NextResponse.json({ updated: 0, remaining: 0, total: allCards.length });
  }

  if (!isOpenRouterConfigured()) {
    return NextResponse.json(
      { error: "OpenRouter API key is not configured." },
      { status: 503 }
    );
  }

  const batch = missing.slice(0, batchSize);
  let generated: Awaited<ReturnType<typeof generateKoreaderExamplesBatchWithAi>>;
  try {
    generated = await generateKoreaderExamplesBatchWithAi(
      batch.map((card) => ({
        id: card.external_id,
        word: card.word,
        bcp47: card.language,
        definition: card.definition,
        contextSentence: card.context?.sentence ?? null,
        needsExample: !card.context?.example?.trim(),
        needsNativeDefinition: isFrenchCard(card) && !card.context?.native_definition?.trim(),
      }))
    );
  } catch (err) {
    console.error("[vocab-sync] Failed to generate KOReader example batch:", err);
    return NextResponse.json(
      { error: "Failed to generate example sentences." },
      { status: 502 }
    );
  }

  const nowIso = new Date().toISOString();
  let updated = 0;
  let completedInBatch = 0;

  for (const card of batch) {
    const out = generated.get(card.external_id);
    const existingExample = card.context?.example?.trim() || null;
    const existingNativeDef = card.context?.native_definition?.trim() || null;
    const needsExample = !existingExample;
    const french = isFrenchCard(card);
    const needsNativeDef = french && !existingNativeDef;
    const generatedExample = needsExample ? out?.example?.trim() || null : null;
    const generatedNativeDef = needsNativeDef ? out?.nativeDefinition?.trim() || null : null;
    if (!generatedExample && !generatedNativeDef) continue;

    const nextExample = generatedExample ?? existingExample;
    const nextNativeDef = generatedNativeDef ?? existingNativeDef;

    const nextContext = {
      ...(card.context ?? {}),
      before: card.context?.before ?? null,
      highlight: card.context?.highlight ?? null,
      after: card.context?.after ?? null,
      sentence: card.context?.sentence ?? "",
      ...(nextExample ? { example: nextExample } : {}),
      ...(nextNativeDef ? { native_definition: nextNativeDef } : {}),
    };
    const { error: updateErr } = await admin
      .from("koreader_cards")
      .update({ context: nextContext, updated_at: nowIso })
      .eq("user_id", targetUserId)
      .eq("external_id", card.external_id);

    if (!updateErr) {
      updated += 1;
      if (Boolean(nextExample) && (!french || Boolean(nextNativeDef))) {
        completedInBatch += 1;
      }
    }
  }

  return NextResponse.json({
    updated,
    remaining: Math.max(0, missing.length - completedInBatch),
    total: allCards.length,
  });
}
