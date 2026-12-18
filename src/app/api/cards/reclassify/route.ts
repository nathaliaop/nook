import { NextResponse } from "next/server";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchAllPagedRows } from "@/lib/supabase/sync";
import {
  createSupabaseAdminClient,
  inferKoreaderCardLanguage,
  resolveAdminUserId,
  verifyVocabSyncBearerToken,
  type KoreaderCardRow,
} from "@/lib/vocab-sync";

/**
 * Re-run deterministic language inference across all unlocked, active koreader_cards.
 * Accepts either:
 * 1. Static Bearer token (Authorization: Bearer <VOCAB_SYNC_API_TOKEN>)
 * 2. Logged-in admin browser session (email in ADMIN_EMAILS)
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
    admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase service-role credentials are not configured." },
        { status: 503 }
      );
    }
    targetUserId = user.id;
  }

  let cards: KoreaderCardRow[];
  try {
    cards = await fetchAllPagedRows<KoreaderCardRow>((from, to) =>
      admin
        .from("koreader_cards")
        .select("*")
        .eq("user_id", targetUserId)
        .eq("language_locked", false)
        .is("deleted_at", null)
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
    console.error("[vocab-sync] Failed to load koreader cards for reclassify:", msg);
    return NextResponse.json({ error: "Failed to load cards." }, { status: 500 });
  }
  const changes: Array<{ external_id: string; word: string; from: string; to: string }> = [];
  const nowIso = new Date().toISOString();

  for (const card of cards) {
    const inferred = inferKoreaderCardLanguage({
      word: card.word,
      contextSentence: card.context?.sentence ?? null,
      book: card.book,
    });
    if (inferred === card.language) continue;

    const { error: updateError } = await admin
      .from("koreader_cards")
      .update({ language: inferred, updated_at: nowIso })
      .eq("user_id", targetUserId)
      .eq("external_id", card.external_id)
      .eq("language_locked", false);

    if (updateError) {
      console.error("[vocab-sync] Failed to reclassify card:", updateError.message);
      return NextResponse.json({ error: "Failed to update card language." }, { status: 500 });
    }

    changes.push({
      external_id: card.external_id,
      word: card.word,
      from: card.language,
      to: inferred,
    });
  }

  return NextResponse.json(
    {
      scanned: cards.length,
      updated: changes.length,
      changes,
    },
    { status: 200 }
  );
}
