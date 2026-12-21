import { describe, expect, it, vi } from "vitest";
import { POST as lookupWordPost } from "@/app/api/read/lookup-word/route";

vi.mock("@/lib/supabase/ai-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/ai-auth")>();
  return {
    ...actual,
    requireAllowedAiUser: vi.fn().mockResolvedValue({
      allowed: true,
      email: "test@example.com",
      userId: "user-1",
      isAdmin: false,
    }),
  };
});
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  loadStudyItemPtOverlays,
  localizeStudyItem,
  localizeUnit,
} from "@/i18n/localize";
import { fetchOpenRouterKeyStatus } from "@/lib/ai/credits";
import { localizeClientError } from "@/lib/audio/recorder";
import {
  buildUnlockedChatGrammarTopics,
  selectUnlockedGrammarNudges,
} from "@/lib/curriculum-context";
import { localizeReadingSubtitle } from "@/lib/custom-readings";
import { resolveExerciseVariant } from "@/lib/exercise-variants";
import {
  buildUnifiedSavedWords,
  localizeClassNotesSourceRef,
} from "@/lib/saved-words";
import type {
  ClozePayload,
  NuancePayload,
  ProducePayload,
  ReviewState,
  StudyItem,
  TransformPayload,
  UnitStatus,
} from "@/types/nook";

import { createEmptyCard } from "ts-fsrs";

function makeReview(reps: number): ReviewState {
  return {
    itemId: "test",
    lapseCount: 0,
    sprintRightCount: 0,
    isBacklogTrickle: false,
    deferredUntil: null,
    lastMissedAt: null,
    fsrsCard: {
      ...createEmptyCard(new Date("2026-01-01T00:00:00.000Z")),
      reps,
    },
  };
}

describe("Round 7 Batch C1: Portuguese localization hardening", () => {
  it("prevents untranslated English exercise variants from leaking in PT mode while keeping EN rotation intact", async () => {
    await loadStudyItemPtOverlays();

    const rotatingCloze = SEED_STUDY_ITEMS.find(
      (i) =>
        i.exerciseType === "cloze" &&
        ((i.payload as ClozePayload).variants?.length ?? 0) > 0
    );
    const rotatingNuance = SEED_STUDY_ITEMS.find(
      (i) =>
        i.exerciseType === "nuance" &&
        ((i.payload as NuancePayload).variants?.length ?? 0) > 0
    );
    const rotatingTransform = SEED_STUDY_ITEMS.find(
      (i) =>
        i.exerciseType === "transform" &&
        ((i.payload as TransformPayload).variants?.length ?? 0) > 0
    );
    const rotatingProduce = SEED_STUDY_ITEMS.find(
      (i) => i.id === "defi35-produce-subjpasse"
    );

    expect(rotatingCloze).toBeDefined();
    expect(rotatingNuance).toBeDefined();
    expect(rotatingTransform).toBeDefined();
    expect(rotatingProduce).toBeDefined();

    // EN mode continues rotating across variants
    const enProduce0 = resolveExerciseVariant(
      localizeStudyItem(rotatingProduce!, "en"),
      makeReview(0)
    ).payload as ProducePayload;
    const enProduce1 = resolveExerciseVariant(
      localizeStudyItem(rotatingProduce!, "en"),
      makeReview(1)
    ).payload as ProducePayload;
    expect(enProduce1.cue).not.toBe(enProduce0.cue);

    // PT mode keeps every rotating grammar card in Portuguese across reps 0..5
    for (const item of [
      rotatingCloze!,
      rotatingNuance!,
      rotatingTransform!,
      rotatingProduce!,
    ]) {
      const ptItem = localizeStudyItem(item, "pt");
      const basePtPayload = ptItem.payload;
      for (let reps = 0; reps <= 5; reps += 1) {
        const resolved = resolveExerciseVariant(ptItem, makeReview(reps));
        expect(resolved.payload).toEqual(basePtPayload);
      }
    }
  });

  it("localizes French transform card placeholders in PT mode", async () => {
    await loadStudyItemPtOverlays();
    const ids = [
      "defi39-transform-hypothese-passe",
      "defi38-transform-participe-compose",
      "notes-fr-transform-si-passe",
    ];
    for (const id of ids) {
      const item = SEED_STUDY_ITEMS.find((entry) => entry.id === id);
      expect(item).toBeDefined();
      const ptPayload = localizeStudyItem(item!, "pt").payload as TransformPayload;
      expect(ptPayload.placeholder).toBe("Digite a frase reescrita em francês...");
    }
  });

  it("localizes recorder, microphone DOMException, and browser network errors in PT mode", () => {
    const fallback = { en: "Fallback EN", pt: "Fallback PT" };

    expect(
      localizeClientError(
        new Error("No audio captured. Try speaking a little longer."),
        "pt",
        fallback,
        { isRecorder: true }
      )
    ).toBe("Nenhum áudio capturado. Tente falar um pouco mais.");

    const denied = new Error("Permission denied");
    denied.name = "NotAllowedError";
    expect(
      localizeClientError(denied, "pt", fallback, { isRecorder: true })
    ).toContain("O acesso ao microfone foi bloqueado");

    const notFound = new Error("Requested device not found");
    notFound.name = "NotFoundError";
    expect(
      localizeClientError(notFound, "pt", fallback, { isRecorder: true })
    ).toContain("Nenhum microfone foi encontrado");

    expect(
      localizeClientError(new TypeError("Failed to fetch"), "pt", fallback)
    ).toContain("Erro de conexão");
    expect(
      localizeClientError(
        new TypeError("NetworkError when attempting to fetch resource."),
        "pt",
        fallback
      )
    ).toContain("Erro de conexão");

    expect(
      localizeClientError(new Error("Unknown internal browser codec failure"), "pt", fallback, {
        isRecorder: true,
      })
    ).toBe("Fallback PT");
  });

  it("localizes custom reading default subtitles and saved-word class notes sourceRefs in PT mode", () => {
    expect(localizeReadingSubtitle("Pasted Japanese text", "pt")).toBe(
      "Texto em japonês colado"
    );
    expect(localizeReadingSubtitle("Pasted French text", "pt")).toBe(
      "Texto em francês colado"
    );
    expect(localizeReadingSubtitle("Custom Japanese text", "pt")).toBe(
      "Texto personalizado em japonês"
    );
    expect(localizeReadingSubtitle("Custom French text", "pt")).toBe(
      "Texto personalizado em francês"
    );
    expect(localizeReadingSubtitle("Pasted Japanese text", "en")).toBe(
      "Pasted Japanese text"
    );

    expect(localizeClassNotesSourceRef("Personal JP Notes", true)).toBe(
      "Notas pessoais de JP"
    );
    expect(localizeClassNotesSourceRef("JP Class Notes - MNN L26", true)).toBe(
      "Notas de aula de JP - MNN L26"
    );
    expect(
      localizeClassNotesSourceRef("JP Class Notes - Appearance vs Hearsay", true)
    ).toBe("Notas de aula de JP - Aparência vs. ouvir dizer");
    expect(localizeClassNotesSourceRef("FR Class Notes - Défi 3 U5", true)).toBe(
      "Notas de aula de FR - Défi 3 U5"
    );
    expect(localizeClassNotesSourceRef("Défi 3 U6 / Class notes", true)).toBe(
      "Défi 3 U6 / Notas de aula"
    );
    expect(localizeClassNotesSourceRef("Google Docs (jp)", true)).toBe(
      "Google Docs (JP)"
    );

    const sampleItems: StudyItem[] = [
      {
        id: "read-vocab-jp-1",
        unitId: "mnn-26",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        sourceRef: "Stories",
        payload: {
          word: "鼻水",
          reading: "はなみず",
          meaning: "coriza",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "notes-jp-1",
        unitId: "mnn-26",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        sourceRef: "JP Class Notes - MNN L26",
        payload: {
          word: "説明する",
          reading: "せつめいする",
          meaning: "explicar",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];

    const ptRows = buildUnifiedSavedWords({
      allItems: sampleItems,
      koreaderCards: [],
      koreaderSyncSettings: undefined,
      reviewStates: {},
      langFilter: "ALL",
      isAdmin: true,
      isPt: true,
    });
    expect(ptRows.find((r) => r.id === "read-vocab-jp-1")?.subtitle).toBe("Histórias");
    expect(ptRows.find((r) => r.id === "notes-jp-1")?.subtitle).toBe(
      "Notas de aula de JP - MNN L26"
    );
  });

  it("localizes JP fallback essay nudges and dynamic Chat grammar focus labels in PT mode", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-1": "maintenance",
      "mnn-5": "sprint",
    };

    const nudges = selectUnlockedGrammarNudges({
      preferredNudges: [
        { label: "〜てしまいました", unitId: "mnn-29", unitCode: "MNN L29" },
      ],
      units: CURRICULUM_UNITS,
      unitStates,
      language: "JP",
      maxCount: 2,
    });
    const mnn5PtTitle = localizeUnit(
      CURRICULUM_UNITS.find((u) => u.id === "mnn-5")!,
      "pt"
    ).title;
    expect(nudges[0].unitId).toBe("mnn-5");
    expect(nudges[0].labelPt).toBe(mnn5PtTitle);

    const ptChatTopics = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates,
      language: "JP",
      maxCount: 2,
      locale: "pt",
    });
    expect(ptChatTopics[0].title).toBe(mnn5PtTitle);
    expect(ptChatTopics[0].targetGrammar).toBe(`MNN L5: ${mnn5PtTitle}`);
  });

  it("localizes OpenRouter credit lookup failures and lookup-word 400 validation errors in PT mode", async () => {
    const failingFetch = vi.fn(async () => new Response("error", { status: 502 })) as unknown as typeof fetch;
    await expect(
      fetchOpenRouterKeyStatus("sk-test", failingFetch, undefined, "pt")
    ).rejects.toThrow("Falha ao consultar a chave do OpenRouter (502).");

    const invalidJsonFetch = vi.fn(
      async () => new Response("not-json", { status: 200 })
    ) as unknown as typeof fetch;
    await expect(
      fetchOpenRouterKeyStatus("sk-test", invalidJsonFetch, undefined, "pt")
    ).rejects.toThrow("A consulta da chave do OpenRouter retornou JSON inválido.");

    const ptBadReq = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "", language: "JP", uiLocale: "pt" }),
    });
    const ptRes = await lookupWordPost(ptBadReq);
    expect(ptRes.status).toBe(400);
    const ptJson = (await ptRes.json()) as { error?: string };
    expect(ptJson.error).toBe("Solicitação de consulta inválida.");
  });
});
