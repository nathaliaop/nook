import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import * as vocabSync from "@/lib/vocab-sync";
import * as koreaderEnrich from "@/lib/koreader-enrich";
import * as supabaseServer from "@/lib/supabase/server";
import { DELETE, PUT } from "@/app/api/cards/[external_id]/route";
import { GET as GET_CARDS } from "@/app/api/cards/route";
import { POST as POST_RECLASSIFY } from "@/app/api/cards/reclassify/route";
import { GET as GET_HEALTH } from "@/app/api/health/route";

const TEST_TOKEN = "test-secret-vocab-sync-token-1234567890";
const TEST_ADMIN_EMAIL = "owner@example.com";
const TEST_USER_ID = "11111111-2222-3333-4444-555555555555";
const SAMPLE_EXTERNAL_ID =
  "koreader:3f1c8a9e2b4d7c109f8a6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b";

function buildValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    external_id: SAMPLE_EXTERNAL_ID,
    word: "ephemeral",
    definition: "lasting for a very short time",
    definitions: [
      { part_of_speech: "adjective", text: "lasting for a very short time" },
      { part_of_speech: "noun", text: "an ephemeral plant" },
    ],
    phonetic: "/ɪˈfɛm(ə)rəl/",
    context: {
      before: "The joy was",
      highlight: "ephemeral",
      after: ", gone by morning.",
      sentence: "The joy was ephemeral, gone by morning.",
    },
    book: "The Remains of the Day",
    looked_up_at: "2026-11-30T21:14:03Z",
    source: "koreader",
    ...overrides,
  };
}

interface InMemoryReviewRow {
  user_id: string;
  item_id: string;
  fsrs_card: unknown;
  sprint_right_count: number;
  lapse_count: number;
}

function createMockSupabaseAdmin() {
  const cards = new Map<string, vocabSync.KoreaderCardRow>();
  const reviews = new Map<string, InMemoryReviewRow>();

  const admin = {
    auth: {
      admin: {
        listUsers: vi.fn(async () => ({
          data: {
            users: [{ id: TEST_USER_ID, email: TEST_ADMIN_EMAIL }],
          },
          error: null,
        })),
      },
    },
    rpc: vi.fn(async (fnName: string, args: Record<string, unknown>) => {
      if (fnName !== "upsert_koreader_card") {
        return { data: null, error: { message: `Unknown rpc ${fnName}` } };
      }
      const key = `${String(args.p_user_id)}::${String(args.p_external_id)}`;
      const existing = cards.get(key);
      const nowIso = new Date().toISOString();

      if (!existing) {
        const created: vocabSync.KoreaderCardRow = {
          id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
          user_id: String(args.p_user_id),
          external_id: String(args.p_external_id),
          word: String(args.p_word),
          language: args.p_language as vocabSync.KoreaderCardLanguage,
          language_locked: false,
          definition: (args.p_definition as string | null) ?? null,
          definitions: (args.p_definitions as vocabSync.KoreaderCardRow["definitions"]) ?? [],
          phonetic: (args.p_phonetic as string | null) ?? null,
          context: (args.p_context as vocabSync.KoreaderCardRow["context"]) ?? null,
          book: (args.p_book as string | null) ?? null,
          looked_up_at: String(args.p_looked_up_at),
          source: String(args.p_source),
          deleted_at: null,
          created_at: nowIso,
          updated_at: nowIso,
        };
        cards.set(key, created);
        return { data: [{ ...created, was_created: true }], error: null };
      }

      const incomingDefs =
        (args.p_definitions as vocabSync.KoreaderCardRow["definitions"]) ?? [];
      const updated: vocabSync.KoreaderCardRow = {
        ...existing,
        word: String(args.p_word),
        language: existing.language_locked
          ? existing.language
          : (args.p_language as vocabSync.KoreaderCardLanguage),
        definition: (args.p_definition as string | null) ?? existing.definition,
        definitions: incomingDefs.length > 0 ? incomingDefs : existing.definitions,
        phonetic: (args.p_phonetic as string | null) ?? existing.phonetic,
        context: (args.p_context as vocabSync.KoreaderCardRow["context"]) ?? null,
        book: (args.p_book as string | null) ?? null,
        looked_up_at: String(args.p_looked_up_at),
        source: String(args.p_source),
        deleted_at: null,
        updated_at: nowIso,
      };
      cards.set(key, updated);
      return { data: [{ ...updated, was_created: false }], error: null };
    }),
    from: vi.fn((table: string) => {
      if (table === "review_states") {
        return {
          upsert: vi.fn(
            async (
              row: InMemoryReviewRow,
              opts?: { onConflict?: string; ignoreDuplicates?: boolean }
            ) => {
              const key = `${row.user_id}::${row.item_id}`;
              if (opts?.ignoreDuplicates && reviews.has(key)) {
                return { data: null, error: null };
              }
              reviews.set(key, row);
              return { data: [row], error: null };
            }
          ),
        };
      }

      if (table === "koreader_cards") {
        return {
          update: vi.fn((patch: Partial<vocabSync.KoreaderCardRow>) => {
            const filters: {
              user_id?: string;
              external_id?: string;
              onlyActive?: boolean;
              language_locked?: boolean;
            } = {};
            const applyUpdate = () => {
              const key = `${filters.user_id}::${filters.external_id}`;
              const existing = cards.get(key);
              if (!existing) return { data: [], error: null };
              if (filters.onlyActive && existing.deleted_at !== null) {
                return { data: [], error: null };
              }
              if (
                filters.language_locked !== undefined &&
                existing.language_locked !== filters.language_locked
              ) {
                return { data: [], error: null };
              }
              const next = { ...existing, ...patch };
              cards.set(key, next);
              return { data: [{ external_id: next.external_id }], error: null };
            };
            const chain = {
              eq(col: string, val: string | boolean) {
                if (col === "user_id") filters.user_id = String(val);
                if (col === "external_id") filters.external_id = String(val);
                if (col === "language_locked") filters.language_locked = Boolean(val);
                return chain;
              },
              is(col: string, val: null) {
                if (col === "deleted_at" && val === null) filters.onlyActive = true;
                return chain;
              },
              select: vi.fn(async () => applyUpdate()),
              then(
                resolve: (value: { data: Array<{ external_id: string }>; error: null }) => void
              ) {
                resolve(applyUpdate());
              },
            };
            return chain;
          }),
          select: vi.fn(() => {
            const filters: {
              user_id?: string;
              language?: string;
              languagePrefix?: string;
              language_locked?: boolean;
              onlyActive?: boolean;
            } = {};
            let sliceRange: [number, number] | null = null;
            const chain = {
              eq(col: string, val: string | boolean) {
                if (col === "user_id") filters.user_id = String(val);
                if (col === "language") filters.language = String(val);
                if (col === "language_locked") filters.language_locked = Boolean(val);
                return chain;
              },
              or(expr: string) {
                const match = /^language\.eq\.([^,]+),language\.like\.([^,]+)-%$/.exec(expr);
                if (match) {
                  filters.languagePrefix = match[1];
                }
                return chain;
              },
              is(col: string, val: null) {
                if (col === "deleted_at" && val === null) filters.onlyActive = true;
                return chain;
              },
              order() {
                return chain;
              },
              range(from: number, to: number) {
                sliceRange = [from, to];
                return chain;
              },
              then(
                resolve: (value: { data: vocabSync.KoreaderCardRow[]; error: null }) => void
              ) {
                const matched = Array.from(cards.values()).filter((c) => {
                  if (filters.user_id && c.user_id !== filters.user_id) return false;
                  if (filters.onlyActive && c.deleted_at !== null) return false;
                  if (filters.language && c.language !== filters.language) return false;
                  if (
                    filters.languagePrefix &&
                    c.language !== filters.languagePrefix &&
                    !c.language.startsWith(`${filters.languagePrefix}-`)
                  ) {
                    return false;
                  }
                  if (
                    filters.language_locked !== undefined &&
                    c.language_locked !== filters.language_locked
                  ) {
                    return false;
                  }
                  return true;
                });
                const paged = sliceRange
                  ? matched.slice(sliceRange[0], sliceRange[1] + 1)
                  : matched;
                resolve({ data: paged, error: null });
              },
            };
            return chain;
          }),
        };
      }

      throw new Error(`Unexpected table ${table}`);
    }),
  };

  return {
    admin: admin as unknown as SupabaseClient,
    cards,
    reviews,
  };
}

describe("vocab-sync pure helpers", () => {
  it("validates Bearer tokens in constant time and fails closed when unconfigured", () => {
    const reqValid = new Request("https://example.com/api/cards/x", {
      headers: { Authorization: `Bearer ${TEST_TOKEN}` },
    });
    expect(vocabSync.verifyVocabSyncBearerToken(reqValid, TEST_TOKEN)).toEqual({ ok: true });

    const reqMissing = new Request("https://example.com/api/cards/x");
    expect(vocabSync.verifyVocabSyncBearerToken(reqMissing, TEST_TOKEN)).toEqual({
      ok: false,
      status: 401,
      error: "unauthorized",
    });

    const reqWrong = new Request("https://example.com/api/cards/x", {
      headers: { Authorization: "Bearer wrong-token" },
    });
    expect(vocabSync.verifyVocabSyncBearerToken(reqWrong, TEST_TOKEN)).toEqual({
      ok: false,
      status: 401,
      error: "unauthorized",
    });

    expect(vocabSync.verifyVocabSyncBearerToken(reqValid, "")).toEqual({
      ok: false,
      status: 503,
      error: "VOCAB_SYNC_API_TOKEN is not configured.",
    });
  });

  it("decodes raw and percent-encoded external_id parameters", () => {
    expect(vocabSync.decodeExternalIdParam(SAMPLE_EXTERNAL_ID)).toBe(SAMPLE_EXTERNAL_ID);
    expect(
      vocabSync.decodeExternalIdParam(SAMPLE_EXTERNAL_ID.replace(":", "%3A"))
    ).toBe(SAMPLE_EXTERNAL_ID);
    expect(vocabSync.decodeExternalIdParam("%E0%A4%A")).toBeNull();
  });

  it("normalizes canonical BCP 47 (RFC 5646) tags and rejects malformed values", () => {
    expect(vocabSync.parseIncomingLanguage("en")).toEqual({ ok: true, language: "en" });
    expect(vocabSync.parseIncomingLanguage("pt-br")).toEqual({ ok: true, language: "pt-BR" });
    expect(vocabSync.parseIncomingLanguage("PT_pt")).toEqual({ ok: true, language: "pt-PT" });
    expect(vocabSync.parseIncomingLanguage("FR-fr")).toEqual({ ok: true, language: "fr-FR" });
    expect(vocabSync.parseIncomingLanguage("zh-hans")).toEqual({ ok: true, language: "zh-Hans" });
    expect(vocabSync.parseIncomingLanguage("es")).toEqual({ ok: true, language: "es" });
    expect(vocabSync.parseIncomingLanguage("ja")).toEqual({ ok: true, language: "ja" });
    expect(vocabSync.parseIncomingLanguage("jp")).toEqual({ ok: true, language: "ja" });
    expect(vocabSync.parseIncomingLanguage(null)).toEqual({ ok: true, language: null });
    expect(vocabSync.parseIncomingLanguage(undefined)).toEqual({ ok: true, language: null });
    expect(vocabSync.parseIncomingLanguage("english").ok).toBe(false);
    expect(vocabSync.parseIncomingLanguage("12").ok).toBe(false);
  });

  it("infers ja, pt, fr, and en deterministically when language is omitted", () => {
    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "木漏れ日",
        contextSentence: "木漏れ日が心地よい。",
      })
    ).toBe("ja");

    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "efêmero",
        contextSentence: "A alegria não durou muito para ele naquele dia.",
      })
    ).toBe("pt-BR");

    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "coração",
        contextSentence: null,
      })
    ).toBe("pt-BR");

    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "éphémère",
        contextSentence: "La joie était éphémère dans l'ombre.",
      })
    ).toBe("fr");

    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "moment",
        contextSentence: "Dans le silence de la nuit, un moment passe.",
      })
    ).toBe("fr");

    // English sentence containing a French loanword or accented author name stays en
    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "naïve",
        contextSentence: "She was not naïve about what they had done at the café.",
        book: "Charlotte Brontë",
      })
    ).toBe("en");

    expect(
      vocabSync.inferKoreaderCardLanguage({
        word: "ephemeral",
        contextSentence: "The joy was ephemeral, gone by morning.",
        book: "The Remains of the Day",
      })
    ).toBe("en");
  });
});

describe("Vocabulary Sync API routes", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.VOCAB_SYNC_API_TOKEN = TEST_TOKEN;
    process.env.ADMIN_EMAILS = TEST_ADMIN_EMAIL;
    vi.spyOn(koreaderEnrich, "enrichKoreaderCardDefinition").mockResolvedValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  it("rejects PUT and DELETE with missing or invalid Bearer token with 401", async () => {
    const putReq = new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildValidPayload()),
    });
    const putRes = await PUT(putReq, { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) });
    expect(putRes.status).toBe(401);

    const delReq = new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer nope" },
    });
    const delRes = await DELETE(delReq, {
      params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }),
    });
    expect(delRes.status).toBe(401);
  });

  it("creates a card on first PUT (201), updates on second PUT (200), and preserves FSRS progress and locked language", async () => {
    const mock = createMockSupabaseAdmin();
    vi.spyOn(vocabSync, "createSupabaseAdminClient").mockReturnValue(mock.admin);

    // 1. First PUT creates card + initializes review_states
    const createReq = new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${TEST_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildValidPayload()),
    });
    const createRes = await PUT(createReq, {
      params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }),
    });
    expect(createRes.status).toBe(201);
    const createdBody = await createRes.json();
    expect(createdBody.status).toBe("created");
    expect(createdBody.card.language).toBe("en");
    expect(mock.cards.size).toBe(1);
    expect(mock.reviews.size).toBe(1);

    // Simulate user making FSRS progress + locking language to fr in nook
    const reviewKey = `${TEST_USER_ID}::${SAMPLE_EXTERNAL_ID}`;
    const cardKey = `${TEST_USER_ID}::${SAMPLE_EXTERNAL_ID}`;
    mock.reviews.set(reviewKey, {
      user_id: TEST_USER_ID,
      item_id: SAMPLE_EXTERNAL_ID,
      fsrs_card: { reps: 5, stability: 42 },
      sprint_right_count: 4,
      lapse_count: 1,
    });
    const existingCard = mock.cards.get(cardKey)!;
    mock.cards.set(cardKey, { ...existingCard, language: "fr", language_locked: true });

    // 2. Second PUT updates content without resetting FSRS or overwriting locked language
    const updateReq = new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${TEST_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        buildValidPayload({
          book: "Never Let Me Go",
          looked_up_at: "2026-12-01T10:00:00Z",
          context: {
            before: "It felt",
            highlight: "ephemeral",
            after: "indeed.",
            sentence: "It felt ephemeral indeed.",
          },
        })
      ),
    });
    const updateRes = await PUT(updateReq, {
      params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }),
    });
    expect(updateRes.status).toBe(200);
    const updatedBody = await updateRes.json();
    expect(updatedBody.status).toBe("updated");
    expect(updatedBody.card.book).toBe("Never Let Me Go");
    expect(updatedBody.card.language).toBe("fr");
    expect(mock.cards.size).toBe(1);
    expect(mock.reviews.get(reviewKey)?.sprint_right_count).toBe(4);
    expect(mock.reviews.get(reviewKey)?.fsrs_card).toEqual({ reps: 5, stability: 42 });
  });

  it("handles nullable fields, empty definitions, and percent-encoded colon in external_id", async () => {
    const mock = createMockSupabaseAdmin();
    vi.spyOn(vocabSync, "createSupabaseAdminClient").mockReturnValue(mock.admin);

    const encodedParam = SAMPLE_EXTERNAL_ID.replace(":", "%3A");
    const req = new Request(`https://example.com/api/cards/${encodedParam}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${TEST_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        buildValidPayload({
          language: null,
          definition: null,
          definitions: [],
          phonetic: null,
          context: null,
          book: null,
        })
      ),
    });

    const res = await PUT(req, {
      params: Promise.resolve({ external_id: encodedParam }),
    });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.external_id).toBe(SAMPLE_EXTERNAL_ID);
    expect(body.card.definition).toBeNull();
    expect(body.card.definitions).toEqual([]);
    expect(body.card.phonetic).toBeNull();
    expect(body.card.context).toBeNull();
    expect(body.card.book).toBeNull();
    expect(body.card.language).toBe("en");
  });

  it("rejects empty word, invalid JSON, mismatched external_id, and invalid language with 400", async () => {
    const mock = createMockSupabaseAdmin();
    vi.spyOn(vocabSync, "createSupabaseAdminClient").mockReturnValue(mock.admin);

    // Invalid JSON
    const badJsonRes = await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}` },
        body: "{not-json",
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(badJsonRes.status).toBe(400);

    // Empty word
    const emptyWordRes = await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildValidPayload({ word: "   " })),
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(emptyWordRes.status).toBe(400);

    // Mismatched external_id
    const mismatchRes = await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildValidPayload({ external_id: "koreader:other" })),
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(mismatchRes.status).toBe(400);

    // Invalid language
    const badLangRes = await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildValidPayload({ language: "english-invalid" })),
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(badLangRes.status).toBe(400);
  });

  it("reclassifies unlocked cards via POST /api/cards/reclassify while skipping locked cards", async () => {
    const mock = createMockSupabaseAdmin();
    vi.spyOn(vocabSync, "createSupabaseAdminClient").mockReturnValue(mock.admin);

    const ptId = "koreader:pt0001";
    const lockedId = "koreader:locked0001";

    // Seed a mislabeled Portuguese card (marked fr, unlocked) and a locked card
    mock.cards.set(`${TEST_USER_ID}::${ptId}`, {
      id: "id-pt",
      user_id: TEST_USER_ID,
      external_id: ptId,
      word: "efêmero",
      language: "fr",
      language_locked: false,
      definition: "passageiro",
      definitions: [],
      phonetic: null,
      context: {
        before: "Tudo era",
        highlight: "efêmero",
        after: "para ele.",
        sentence: "Tudo era efêmero e não durava para ele.",
      },
      book: "Dom Casmurro",
      looked_up_at: "2026-12-06T12:00:00Z",
      source: "koreader",
      deleted_at: null,
      created_at: "2026-12-06T12:00:00Z",
      updated_at: "2026-12-06T12:00:00Z",
    });

    mock.cards.set(`${TEST_USER_ID}::${lockedId}`, {
      id: "id-locked",
      user_id: TEST_USER_ID,
      external_id: lockedId,
      word: "coração",
      language: "fr",
      language_locked: true,
      definition: null,
      definitions: [],
      phonetic: null,
      context: null,
      book: null,
      looked_up_at: "2026-12-06T12:00:00Z",
      source: "koreader",
      deleted_at: null,
      created_at: "2026-12-06T12:00:00Z",
      updated_at: "2026-12-06T12:00:00Z",
    });

    const res = await POST_RECLASSIFY(
      new Request("https://example.com/api/cards/reclassify", {
        method: "POST",
        headers: { Authorization: `Bearer ${TEST_TOKEN}` },
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.scanned).toBe(1);
    expect(body.updated).toBe(1);
    expect(body.changes).toEqual([
      { external_id: ptId, word: "efêmero", from: "fr", to: "pt-BR" },
    ]);
    expect(mock.cards.get(`${TEST_USER_ID}::${ptId}`)?.language).toBe("pt-BR");
    expect(mock.cards.get(`${TEST_USER_ID}::${lockedId}`)?.language).toBe("fr");
  });

  it("soft-deletes on DELETE (204), returns 404 on repeat DELETE, and restores on subsequent PUT", async () => {
    const mock = createMockSupabaseAdmin();
    vi.spyOn(vocabSync, "createSupabaseAdminClient").mockReturnValue(mock.admin);

    // Create first
    const createRes = await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildValidPayload()),
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(createRes.status).toBe(201);

    // Delete -> 204
    const del1 = await DELETE(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${TEST_TOKEN}` },
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(del1.status).toBe(204);

    // Repeat delete -> 404
    const del2 = await DELETE(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${TEST_TOKEN}` },
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(del2.status).toBe(404);

    // PUT after DELETE restores card cleanly
    const restoreRes = await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildValidPayload({ word: "ephemeral" })),
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );
    expect(restoreRes.status).toBe(200);
    const restoredBody = await restoreRes.json();
    expect(restoredBody.card.deleted_at).toBeNull();
  });

  it("lists cards via GET /api/cards with Bearer token and rejects unauthenticated requests", async () => {
    const mock = createMockSupabaseAdmin();
    vi.spyOn(vocabSync, "createSupabaseAdminClient").mockReturnValue(mock.admin);
    vi.spyOn(supabaseServer, "createSupabaseServerClient").mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: null }, error: null })),
      },
    } as unknown as Awaited<ReturnType<typeof supabaseServer.createSupabaseServerClient>>);

    // Unauthenticated browser call -> 401
    const unauthRes = await GET_CARDS(new Request("https://example.com/api/cards"));
    expect(unauthRes.status).toBe(401);

    // Insert one EN card
    await PUT(
      new Request(`https://example.com/api/cards/${SAMPLE_EXTERNAL_ID}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${TEST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(buildValidPayload({ language: "en" })),
      }),
      { params: Promise.resolve({ external_id: SAMPLE_EXTERNAL_ID }) }
    );

    // Bearer-authenticated GET returns the card
    const listRes = await GET_CARDS(
      new Request("https://example.com/api/cards?language=en", {
        headers: { Authorization: `Bearer ${TEST_TOKEN}` },
      })
    );
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.count).toBe(1);
    expect(listBody.cards[0].external_id).toBe(SAMPLE_EXTERNAL_ID);
  });

  it("returns 200 ok from GET /api/health", async () => {
    const res = await GET_HEALTH();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("resolves the primary admin in ADMIN_EMAILS declaration order rather than listUsers order", async () => {
    const fakeAdmin = {
      auth: {
        admin: {
          listUsers: async () => ({
            data: {
              users: [
                { id: "u-secondary", email: "second@example.com" },
                { id: "u-primary", email: "first@example.com" },
              ],
            },
            error: null,
          }),
        },
      },
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    const resolved = await vocabSync.resolveAdminUserId(
      fakeAdmin,
      "first@example.com, second@example.com"
    );
    expect(resolved).toEqual({ ok: true, userId: "u-primary" });
  });
});
