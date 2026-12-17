import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendBackupEmailViaResend } from "@/lib/backup-email";
import { loadOrBootstrapCloudState, syncRestoredBackupToCloud } from "@/lib/supabase/sync";
import type {
  CompositionEntry,
  GardenBloomEvent,
  NookStoreState,
  UserSettings,
} from "@/types/nook";

function makeSettings(): UserSettings {
  return {
    theme: "dark",
    uiLocale: "en",
    showAllLang: true,
    autoGuidedKanji: false,
    autoPlayAudio: false,
    tripModeStartedAt: null,
    essayCredits: 2,
    essayNextCreditAt: "2026-12-22T00:00:00.000Z",
    lastDocsSyncedAt: null,
    gardenScaleVersion: 4,
  };
}

function makeState(
  blooms: GardenBloomEvent[],
  compositions: CompositionEntry[]
): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-16",
      effortPoints: 10,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
      effortInStage: 2,
      plantedAt: "2026-12-10T12:00:00.000Z",
    },
    gardenBlooms: blooms,
    compositions,
    extraItems: [],
    settings: makeSettings(),
  };
}

/**
 * Stateful mock modeling Postgres UUID canonicalization (always lowercased on write/return)
 * plus optional partial-bootstrap pre-existing garden_active row (while user_settings is null).
 */
function makePostgresUuidSupabaseMock(opts: {
  garden_blooms?: Record<string, string>;
  compositions?: Record<string, string>;
  hasExistingGardenActive?: boolean;
}) {
  const bloomRows = new Map<string, { id: string; user_id: string }>();
  for (const [id, userId] of Object.entries(opts.garden_blooms ?? {})) {
    bloomRows.set(id.toLowerCase(), { id: id.toLowerCase(), user_id: userId });
  }
  const compRows = new Map<string, { id: string; user_id: string }>();
  for (const [id, userId] of Object.entries(opts.compositions ?? {})) {
    compRows.set(id.toLowerCase(), { id: id.toLowerCase(), user_id: userId });
  }

  const getStore = (table: string) =>
    table === "garden_blooms" ? bloomRows : table === "compositions" ? compRows : null;

  const client = {
    from: (table: string) => {
      const store = getStore(table);
      const filters: { userId?: string; inCol?: string; inVals?: string[] } = {};
      let mode: "select" | "delete" = "select";

      const runQuery = () => {
        if (!store) return { data: [], error: null };
        const matched = Array.from(store.values()).filter((row) => {
          if (filters.userId && row.user_id !== filters.userId) return false;
          if (filters.inCol === "id" && filters.inVals) {
            const lowerVals = filters.inVals.map((v) => v.toLowerCase());
            return lowerVals.includes(row.id);
          }
          return true;
        });
        if (mode === "delete") {
          for (const row of matched) {
            store.delete(row.id);
          }
          return { data: null, error: null };
        }
        return { data: matched.map((r) => ({ id: r.id })), error: null };
      };

      const chain = {
        select: () => {
          mode = "select";
          return chain;
        },
        delete: () => {
          mode = "delete";
          return chain;
        },
        eq: (col: string, val: string) => {
          if (col === "user_id") filters.userId = val;
          return chain;
        },
        in: (col: string, vals: string[]) => {
          filters.inCol = col;
          filters.inVals = vals;
          return chain;
        },
        is: () => chain,
        order: () => chain,
        range: () => Promise.resolve(runQuery()),
        maybeSingle: () => {
          if (table === "garden_active" && opts.hasExistingGardenActive) {
            return Promise.resolve({
              data: {
                user_id: "user-b",
                species_id: "camellia",
                language: "JP",
                stage: 1,
                effort_in_stage: 2,
                planted_at: "2026-12-10T12:00:00.000Z",
              },
              error: null,
            });
          }
          return Promise.resolve({ data: null, error: null });
        },
        upsert: (
          rows: Array<{ id?: string; user_id?: string }> | { id?: string; user_id?: string },
          upsertOpts?: { onConflict?: string; ignoreDuplicates?: boolean }
        ) => {
          const list = Array.isArray(rows) ? rows : [rows];
          const inserted: Array<{ id: string }> = [];
          if (store) {
            for (const row of list) {
              const rawId = typeof row.id === "string" ? row.id : "";
              const uid = typeof row.user_id === "string" ? row.user_id : "";
              if (!rawId) continue;
              // Postgres canonicalizes uuid columns to lowercase on storage and RETURNING
              const canonical = rawId.toLowerCase();
              if (store.has(canonical) && upsertOpts?.ignoreDuplicates) {
                continue;
              }
              store.set(canonical, { id: canonical, user_id: uid });
              inserted.push({ id: canonical });
            }
          }
          const resultPromise = Promise.resolve({ data: inserted, error: null });
          return Object.assign(resultPromise, {
            select: () => resultPromise,
          });
        },
        then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
          Promise.resolve(runQuery()).then(resolve, reject),
      };
      return chain;
    },
  } as unknown as SupabaseClient;

  return { client, bloomRows, compRows };
}

describe("Round 8 Batch A: Partial bootstrap remapping, uppercase UUIDs, and PT backup email network errors", () => {
  const collidingBloomId = "11111111-1111-4111-8111-111111111111";
  const upperBloomId = "AAAAAAAA-1111-4111-8111-11111111111A";
  const upperCompId = "BBBBBBBB-2222-4222-8222-22222222222B";

  const sampleComp = (id: string): CompositionEntry => ({
    id,
    language: "FR",
    prompt: "Parlez de votre semaine.",
    essayText: "Cette semaine, j'ai beaucoup lu.",
    createdAt: "2026-12-12T10:00:00.000Z",
    grading: {
      naturalnessSummary: "Très bien.",
      accuracyScore: 92,
      corrections: [],
      patternsUsed: [],
      kanjiUsed: [],
      kanaForLearnedKanji: [],
    },
  });

  it("propagates remapped bloom and composition UUIDs during partial-bootstrap recovery", async () => {
    const { client, bloomRows, compRows } = makePostgresUuidSupabaseMock({
      garden_blooms: { [collidingBloomId]: "user-a" },
      hasExistingGardenActive: true,
    });

    const localState = makeState(
      [
        {
          id: collidingBloomId,
          speciesId: "sakura",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-11T10:00:00.000Z",
        },
      ],
      [sampleComp("legacy-non-uuid-comp-1")]
    );

    const loaded = await loadOrBootstrapCloudState(client, "user-b", localState);

    expect(loaded.bootstrappedNewAccount).toBe(false);
    expect(loaded.statePatch.gardenBlooms).toHaveLength(1);
    const remappedBloomId = loaded.statePatch.gardenBlooms![0].id;
    expect(remappedBloomId).not.toBe(collidingBloomId);
    expect(bloomRows.get(remappedBloomId)?.user_id).toBe("user-b");
    expect(bloomRows.get(collidingBloomId)?.user_id).toBe("user-a");

    expect(loaded.statePatch.compositions).toHaveLength(1);
    const remappedCompId = loaded.statePatch.compositions![0].id;
    expect(remappedCompId).not.toBe("legacy-non-uuid-comp-1");
    expect(compRows.get(remappedCompId)?.user_id).toBe("user-b");
  });

  it("canonicalizes uppercase UUIDs without false PK-collision duplication during bootstrap and restore", async () => {
    const { client, bloomRows, compRows } = makePostgresUuidSupabaseMock({});

    const localState = makeState(
      [
        {
          id: upperBloomId,
          speciesId: "sakura",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-11T10:00:00.000Z",
        },
      ],
      [sampleComp(upperCompId)]
    );

    const loaded = await loadOrBootstrapCloudState(client, "user-b", localState);
    expect(loaded.bootstrappedNewAccount).toBe(true);
    // Exactly 1 bloom and 1 composition in Postgres (no duplicate minted row!)
    expect(bloomRows.size).toBe(1);
    expect(compRows.size).toBe(1);
    expect(bloomRows.has(upperBloomId.toLowerCase())).toBe(true);
    expect(compRows.has(upperCompId.toLowerCase())).toBe(true);
    expect(loaded.statePatch.gardenBlooms![0].id).toBe(upperBloomId.toLowerCase());
    expect(loaded.statePatch.compositions![0].id).toBe(upperCompId.toLowerCase());

    // Restoring the same uppercase backup again must not duplicate or prune the row
    const restored = await syncRestoredBackupToCloud(client, "user-b", localState);
    expect(bloomRows.size).toBe(1);
    expect(compRows.size).toBe(1);
    expect(restored.remappedBloomIds[upperBloomId]).toBe(upperBloomId.toLowerCase());
    expect(restored.remappedCompositionIds[upperCompId]).toBe(upperCompId.toLowerCase());
  });

  it("does not leak raw English fetch error messages in PT backup email failures", async () => {
    const prevKey = process.env.RESEND_API_KEY;
    const prevFetch = globalThis.fetch;
    process.env.RESEND_API_KEY = "re_test_key";
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;

    try {
      const res = await sendBackupEmailViaResend({
        toEmail: "user@example.com",
        isPt: true,
        filename: "nook-backup-2026-12-16.json",
        content: '{"version":1}',
        summary: {
          studiedLessons: 1,
          studiedCards: 2,
          gardenBlooms: 0,
          essays: 0,
          voiceChats: 0,
          reads: 0,
          watches: 0,
        },
      });
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error).toBe("Erro de conexão ao enviar o e-mail. Tente novamente.");
        expect(res.error).not.toContain("fetch failed");
      }
    } finally {
      globalThis.fetch = prevFetch;
      if (prevKey === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = prevKey;
    }
  });
});
