import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { generateWatchWordGlosses } from "@/lib/ai/openrouter";
import {
  sanitizeReadWordGlosses,
  type ReadWordGloss,
} from "@/lib/read-glosses";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import type { Language } from "@/types/nook";

export const maxDuration = 60;

const READ_CACHE_KEY_RE = /^read_glosses:(?:JP|FR):[A-Za-z0-9_-]{1,120}:ch\d{1,3}$/;

const wordInputSchema = z.object({
  word: z.string().trim().min(1).max(64),
  readingHint: z.string().trim().max(64).optional(),
  cacheScope: z.string().trim().max(40).optional(),
  sampleSentence: z.string().trim().min(1).max(200),
});

const payloadSchema = z.object({
  cacheKey: z.string().trim().regex(READ_CACHE_KEY_RE),
  language: z.enum(["JP", "FR"]),
  words: z.array(wordInputSchema).max(260),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const MAX_MEMORY_CACHE_ENTRIES = 80;
const memoryCache = new Map<string, ReadWordGloss[]>();
const inFlightRequests = new Map<string, Promise<ReadWordGloss[]>>();

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function setMemoryCache(key: string, glosses: ReadWordGloss[]) {
  memoryCache.delete(key);
  memoryCache.set(key, glosses);
  if (memoryCache.size > MAX_MEMORY_CACHE_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
}

async function readPersistentReadGlosses(key: string): Promise<ReadWordGloss[] | null> {
  const mem = memoryCache.get(key);
  if (mem && mem.length > 0) return mem;

  const supabase = getServiceClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("watch_captions_cache")
      .select("cues")
      .eq("cache_key", key)
      .maybeSingle();
    if (error || !data || !Array.isArray(data.cues) || data.cues.length === 0) {
      return null;
    }
    const glosses = sanitizeReadWordGlosses(data.cues);
    if (glosses.length === 0) return null;
    setMemoryCache(key, glosses);
    return glosses;
  } catch {
    return null;
  }
}

async function writePersistentReadGlosses(
  key: string,
  language: Language,
  glosses: ReadWordGloss[]
): Promise<void> {
  if (glosses.length === 0) return;
  setMemoryCache(key, glosses);
  const supabase = getServiceClient();
  if (!supabase) return;
  try {
    await supabase.from("watch_captions_cache").upsert(
      {
        cache_key: key,
        youtube_id: key.slice(0, 64),
        language,
        source: "ai_read_glosses",
        track_kind: "generated",
        language_code: language === "JP" ? "ja" : "fr",
        cues: glosses,
        furigana_ready: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  } catch {
    // Non-fatal: in-memory and client localStorage still cache returned glosses
  }
}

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
        { error: isPt ? "Pedido de glossário inválido." : "Invalid glossary request." },
        { status: 400 }
      );
    }

    const body = payloadSchema.parse(rawBody);
    if (!body.cacheKey.startsWith(`read_glosses:${body.language}:`)) {
      return NextResponse.json(
        { error: isPt ? "Pedido de glossário inválido." : "Invalid glossary request." },
        { status: 400 }
      );
    }
    const cached = await readPersistentReadGlosses(body.cacheKey);
    if (cached && cached.length > 0) {
      return NextResponse.json({
        status: "ready",
        source: "cache",
        glosses: cached,
      });
    }

    if (body.words.length === 0) {
      return NextResponse.json({
        status: "ready",
        source: "empty",
        glosses: [],
      });
    }

    let pending = inFlightRequests.get(body.cacheKey);
    if (!pending) {
      const inputMeta = new Map<string, { readingHint?: string; cacheScope?: string }>();
      for (const item of body.words) {
        const key = item.word.trim().toLowerCase();
        if (!key || inputMeta.has(key)) continue;
        inputMeta.set(key, {
          ...(item.readingHint ? { readingHint: item.readingHint } : {}),
          ...(item.cacheScope ? { cacheScope: item.cacheScope.toLowerCase() } : {}),
        });
      }

      pending = (async () => {
        const generated = await generateWatchWordGlosses({
          language: body.language,
          words: body.words.map((w) => ({
            word: w.word,
            ...(w.readingHint ? { readingHint: w.readingHint } : {}),
            sampleSentence: w.sampleSentence,
          })),
          uiLocale,
        });
        const enriched: ReadWordGloss[] = generated.map((g) => {
          const meta = inputMeta.get(g.word.toLowerCase());
          return {
            ...g,
            ...(meta?.readingHint ? { readingHint: meta.readingHint } : {}),
            ...(meta?.cacheScope ? { cacheScope: meta.cacheScope } : {}),
          };
        });
        if (enriched.length > 0) {
          await writePersistentReadGlosses(body.cacheKey, body.language, enriched);
        }
        return enriched;
      })().finally(() => {
        inFlightRequests.delete(body.cacheKey);
      });
      inFlightRequests.set(body.cacheKey, pending);
    }

    const glosses = await pending;
    return NextResponse.json({
      status: "ready",
      source: "generated",
      glosses,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de glossário inválido." : "Invalid glossary request." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error: isPt
          ? "Não foi possível preparar o glossário do capítulo agora."
          : "Could not prepare chapter glosses right now.",
      },
      { status: 500 }
    );
  }
}
