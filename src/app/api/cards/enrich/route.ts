import { NextResponse } from "next/server";
import { enrichKoreaderCardDefinition } from "@/lib/koreader-enrich";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createSupabaseAdminClient,
  resolveAdminUserId,
  verifyVocabSyncBearerToken,
  type KoreaderCardRow,
} from "@/lib/vocab-sync";

/**
 * Backfill missing definitions (or refresh all when ?force=true) on active koreader_cards
 * using the 2-step free-dictionary -> OpenRouter fallback pipeline.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "true";
  const hasAuthHeader = Boolean(req.headers.get("authorization"));

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase service-role credentials are not configured." },
      { status: 503 }
    );
  }

  let targetUserId: string;
  if (hasAuthHeader) {
    const auth = verifyVocabSyncBearerToken(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const targetUser = await resolveAdminUserId(admin);
    if (!targetUser.ok) {
      return NextResponse.json({ error: targetUser.error }, { status: targetUser.status });
    }
    targetUserId = targetUser.userId;
  } else {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
    }
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    if (!isEmailAdmin(user.email, process.env.ADMIN_EMAILS)) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    targetUserId = user.id;
  }

  let query = admin
    .from("koreader_cards")
    .select("*")
    .eq("user_id", targetUserId)
    .is("deleted_at", null)
    .order("looked_up_at", { ascending: false });

  if (!force) {
    query = query.is("definition", null);
  }

  const { data: rows, error: loadError } = await query;
  if (loadError) {
    console.error("[koreader-enrich] Failed to load cards:", loadError.message);
    return NextResponse.json({ error: "Failed to load cards." }, { status: 500 });
  }

  const cards = (rows ?? []) as KoreaderCardRow[];
  let freeCount = 0;
  let aiCount = 0;
  let failed = 0;
  const items: Array<{ external_id: string; word: string; language: string; provider: string }> = [];

  for (const card of cards) {
    const enriched = await enrichKoreaderCardDefinition({
      word: card.word,
      bcp47: card.language,
      contextSentence: card.context?.sentence ?? null,
      book: card.book,
    });

    if (!enriched) {
      failed += 1;
      continue;
    }

    const { error: updateErr } = await admin
      .from("koreader_cards")
      .update({
        definition: enriched.definition,
        definitions: enriched.definitions,
        phonetic: enriched.phonetic,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", targetUserId)
      .eq("external_id", card.external_id);

    if (updateErr) {
      failed += 1;
      continue;
    }

    if (enriched.provider === "openrouter") {
      aiCount += 1;
    } else {
      freeCount += 1;
    }
    items.push({
      external_id: card.external_id,
      word: card.word,
      language: card.language,
      provider: enriched.provider,
    });
  }

  return NextResponse.json(
    {
      scanned: cards.length,
      enriched: items.length,
      freeCount,
      aiCount,
      failed,
      items,
    },
    { status: 200 }
  );
}
