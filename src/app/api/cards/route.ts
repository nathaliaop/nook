import { NextResponse } from "next/server";
import { isCloudUserAllowed } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchAllPagedRows } from "@/lib/supabase/sync";
import {
  createSupabaseAdminClient,
  parseIncomingLanguage,
  resolveAdminUserId,
  verifyVocabSyncBearerToken,
} from "@/lib/vocab-sync";

/**
 * List synced KOReader cards for verification and inspection.
 * Supports either:
 * 1. Static Bearer token (Authorization: Bearer <VOCAB_SYNC_API_TOKEN>)
 * 2. Logged-in browser session cookie (returns the authenticated user's own cards via RLS)
 */
export async function GET(req: Request) {
  const hasAuthHeader = Boolean(req.headers.get("authorization"));

  if (hasAuthHeader) {
    const auth = verifyVocabSyncBearerToken(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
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

    const url = new URL(req.url);
    const includeDeleted = url.searchParams.get("include_deleted") === "true";
    const rawLang = url.searchParams.get("language");
    const parsedLang = parseIncomingLanguage(rawLang);
    if (!parsedLang.ok) {
      return NextResponse.json({ error: parsedLang.error }, { status: 400 });
    }

    try {
      const cards = await fetchAllPagedRows<Record<string, unknown>>((from, to) => {
        let query = admin
          .from("koreader_cards")
          .select("*")
          .eq("user_id", targetUser.userId)
          .order("looked_up_at", { ascending: false })
          .order("external_id", { ascending: true })
          .range(from, to);

        if (!includeDeleted) {
          query = query.is("deleted_at", null);
        }
        if (parsedLang.language) {
          query = parsedLang.language.includes("-")
            ? query.eq("language", parsedLang.language)
            : query.or(`language.eq.${parsedLang.language},language.like.${parsedLang.language}-%`);
        }
        return query;
      });
      return NextResponse.json(
        { count: cards.length, cards },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error &&
              typeof (error as { message?: unknown }).message === "string"
            ? (error as { message: string }).message
            : String(error);
      console.error("[vocab-sync] Failed to list koreader cards:", msg);
      return NextResponse.json({ error: "Failed to load cards." }, { status: 500 });
    }
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!isCloudUserAllowed(user.email)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const url = new URL(req.url);
  const includeDeleted = url.searchParams.get("include_deleted") === "true";
  const rawLang = url.searchParams.get("language");
  const parsedLang = parseIncomingLanguage(rawLang);
  if (!parsedLang.ok) {
    return NextResponse.json({ error: parsedLang.error }, { status: 400 });
  }

  try {
    const cards = await fetchAllPagedRows<Record<string, unknown>>((from, to) => {
      let query = supabase
        .from("koreader_cards")
        .select("*")
        .eq("user_id", user.id)
        .order("looked_up_at", { ascending: false })
        .order("external_id", { ascending: true })
        .range(from, to);

      if (!includeDeleted) {
        query = query.is("deleted_at", null);
      }
      if (parsedLang.language) {
        query = parsedLang.language.includes("-")
          ? query.eq("language", parsedLang.language)
          : query.or(`language.eq.${parsedLang.language},language.like.${parsedLang.language}-%`);
      }
      return query;
    });
    return NextResponse.json(
      { count: cards.length, cards },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    const msg =
      error instanceof Error
        ? error.message
        : typeof error === "object" &&
            error !== null &&
            "message" in error &&
            typeof (error as { message?: unknown }).message === "string"
          ? (error as { message: string }).message
          : String(error);
    console.error("[vocab-sync] Failed to list koreader cards:", msg);
    return NextResponse.json({ error: "Failed to load cards." }, { status: 500 });
  }
}
