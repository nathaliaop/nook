import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadOrBootstrapCloudState, syncRestoredBackupToCloud } from "@/lib/supabase/sync";
import {
  correctionNeedsNote,
  getEssayCategoryLabel,
  resolveEssayCorrectionCategory,
} from "@/lib/essay-annotations";
import type { CompositionEntry, GardenBloomEvent, NookStoreState, UserSettings } from "@/types/nook";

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

function makeState(blooms: GardenBloomEvent[], compositions: CompositionEntry[]): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-15",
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
 * Stateful mock mimicking Postgres global UUID primary keys on garden_blooms and compositions.
 */
function makeGlobalPkSupabaseMock(initialOwners: {
  garden_blooms?: Record<string, string>;
  compositions?: Record<string, string>;
}) {
  const bloomRows = new Map<string, { id: string; user_id: string }>();
  for (const [id, userId] of Object.entries(initialOwners.garden_blooms ?? {})) {
    bloomRows.set(id, { id, user_id: userId });
  }
  const compRows = new Map<string, { id: string; user_id: string }>();
  for (const [id, userId] of Object.entries(initialOwners.compositions ?? {})) {
    compRows.set(id, { id, user_id: userId });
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
            return filters.inVals.includes(row.id);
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
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        upsert: (
          rows: Array<{ id?: string; user_id?: string }> | { id?: string; user_id?: string },
          opts?: { onConflict?: string; ignoreDuplicates?: boolean }
        ) => {
          const list = Array.isArray(rows) ? rows : [rows];
          const inserted: Array<{ id: string }> = [];
          if (store) {
            for (const row of list) {
              const id = typeof row.id === "string" ? row.id : "";
              const uid = typeof row.user_id === "string" ? row.user_id : "";
              if (!id) continue;
              if (store.has(id)) {
                if (opts?.ignoreDuplicates) {
                  // Global PK conflict: Postgres DO NOTHING inserts 0 rows with error: null
                  continue;
                }
              }
              store.set(id, { id, user_id: uid });
              inserted.push({ id });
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

describe("Round 7 Batch A — Cross-account PK collision remapping and legacy essay corrections", () => {
  const bloomUuidA = "11111111-1111-4111-8111-111111111111";
  const compUuidA = "22222222-2222-4222-8222-222222222222";
  const oldUserBBloom = "33333333-3333-4333-8333-333333333333";

  const sampleBloom: GardenBloomEvent = {
    id: bloomUuidA,
    speciesId: "sakura",
    language: "JP",
    reason: "Bloomed from daily study",
    bloomedAt: "2026-12-10T12:00:00.000Z",
  };
  const sampleComp: CompositionEntry = {
    id: compUuidA,
    language: "FR",
    prompt: "Ma journée",
    essayText: "Aujourd'hui j'ai étudié.",
    grading: {
      naturalnessSummary: "Bien écrit.",
      accuracyScore: 90,
      corrections: [],
      patternsUsed: [],
      kanjiUsed: [],
      kanaForLearnedKanji: [],
    },
    createdAt: "2026-12-10T12:00:00.000Z",
  };

  it("re-mints colliding bloom and composition UUIDs when restoring Account A backup into Account B", async () => {
    const { client, bloomRows, compRows } = makeGlobalPkSupabaseMock({
      garden_blooms: {
        [bloomUuidA]: "user-A",
        [oldUserBBloom]: "user-B",
      },
      compositions: {
        [compUuidA]: "user-A",
      },
    });

    const res = await syncRestoredBackupToCloud(
      client,
      "user-B",
      makeState([sampleBloom], [sampleComp])
    );

    const newBloomId = res.remappedBloomIds[bloomUuidA];
    const newCompId = res.remappedCompositionIds[compUuidA];
    expect(newBloomId).toBeTruthy();
    expect(newBloomId).not.toBe(bloomUuidA);
    expect(newCompId).toBeTruthy();
    expect(newCompId).not.toBe(compUuidA);

    // Account A's original rows stay untouched, Account B's old bloom is pruned, and restored rows exist under user-B
    expect(bloomRows.get(bloomUuidA)?.user_id).toBe("user-A");
    expect(bloomRows.has(oldUserBBloom)).toBe(false);
    expect(bloomRows.get(newBloomId)?.user_id).toBe("user-B");

    expect(compRows.get(compUuidA)?.user_id).toBe("user-A");
    expect(compRows.get(newCompId)?.user_id).toBe("user-B");
  });

  it("preserves UUIDs without re-minting when restoring into the same owning account", async () => {
    const { client, bloomRows, compRows } = makeGlobalPkSupabaseMock({
      garden_blooms: { [bloomUuidA]: "user-A" },
      compositions: { [compUuidA]: "user-A" },
    });

    const res = await syncRestoredBackupToCloud(
      client,
      "user-A",
      makeState([sampleBloom], [sampleComp])
    );

    expect(res.remappedBloomIds).toEqual({});
    expect(res.remappedCompositionIds).toEqual({});
    expect(Array.from(bloomRows.keys())).toEqual([bloomUuidA]);
    expect(Array.from(compRows.keys())).toEqual([compUuidA]);
  });

  it("re-mints colliding bloom and composition UUIDs during fresh cloud bootstrap and returns remapped statePatch", async () => {
    const { client, bloomRows, compRows } = makeGlobalPkSupabaseMock({
      garden_blooms: { [bloomUuidA]: "user-A" },
      compositions: { [compUuidA]: "user-A" },
    });

    const boot = await loadOrBootstrapCloudState(
      client,
      "user-B",
      makeState([sampleBloom], [sampleComp])
    );

    expect(boot.bootstrappedNewAccount).toBe(true);
    expect(boot.statePatch.gardenBlooms).toHaveLength(1);
    expect(boot.statePatch.compositions).toHaveLength(1);
    const remappedBloomId = boot.statePatch.gardenBlooms![0].id;
    const remappedCompId = boot.statePatch.compositions![0].id;
    expect(remappedBloomId).not.toBe(bloomUuidA);
    expect(remappedCompId).not.toBe(compUuidA);
    expect(bloomRows.get(remappedBloomId)?.user_id).toBe("user-B");
    expect(compRows.get(remappedCompId)?.user_id).toBe("user-B");
  });

  it("renders valid category labels and preserves notes for legacy essay corrections missing category", () => {
    expect(correctionNeedsNote(undefined)).toBe(true);
    expect(getEssayCategoryLabel(undefined, "en")).toBe("Grammar");
    expect(getEssayCategoryLabel(undefined, "pt")).toBe("Gramática");
    expect(
      resolveEssayCorrectionCategory({
        original: "etude",
        suggestion: "étude",
        note: "Missing acute accent.",
      })
    ).toBe("accent");
    expect(
      resolveEssayCorrectionCategory({
        original: "je suis allé hier soir",
        suggestion: "j'y suis allé hier soir",
        note: "Add the pronoun y for the place.",
      })
    ).toBe("grammar");
  });
});
