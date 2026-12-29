import { describe, expect, it } from "vitest";
import { projectCleanDocSyncStudyItem } from "@/lib/backup";
import {
  applyCardPtTranslation,
  applyTranslatedOverrideToCustomOverrides,
  buildManualEditedCustomOverrides,
  getPendingOverrideTranslation,
  looksLikeEnglishText,
  looksLikePortugueseText,
  needsPtCardTranslation,
  resolveCustomOverrideMeaning,
} from "@/lib/card-pt-translate";
import type {
  ClozePayload,
  NuancePayload,
  ProducePayload,
  StudyItem,
  VocabPayload,
} from "@/types/nook";

describe("card-pt-translate", () => {
  describe("looksLikeEnglishText", () => {
    it("detects English Class Notes vocab, cloze, and nuance text even with French/Japanese quotes", () => {
      expect(looksLikeEnglishText("eternity, forever I believe their love will last forever.")).toBe(
        true
      );
      expect(
        looksLikeEnglishText(
          "Passé composé of a reflexive verb: we got out (s'échapper). Pronominal verbs form the passé composé with être."
        )
      ).toBe(true);
      expect(
        looksLikeEnglishText(
          "In reported speech in the past, « cette année » becomes « cette année-là »."
        )
      ).toBe(true);
      expect(
        looksLikeEnglishText(
          "You need to ask a client, who has no obligation to help you, to check your document as a favor."
        )
      ).toBe(true);
      expect(looksLikeEnglishText("A walk, a stroll (さんぽする means to take a walk)")).toBe(true);
    });

    it("detects short and nuanced English customOverrides meanings", () => {
      const englishOverrides = [
        "a burn",
        "symbol",
        "white",
        "early hour",
        "young person",
        "intimate, familiar",
        "after repeatedly",
        "command, order, instruction",
        "prohibition, ban",
        "interest (financial)",
        "news (hearing from someone: how they are doing or an event, not public facts)",
        "to place on top of (for transport), to load onto",
        "to grow old, to age\n(literally, to take years and make them yours)",
      ];
      for (const sample of englishOverrides) {
        expect(looksLikeEnglishText(sample), `expected English: ${sample}`).toBe(true);
      }
    });

    it("does not flag Brazilian Portuguese definitions, cognates, or grammar explanations", () => {
      const ptSamples = [
        "queimadura",
        "símbolo",
        "branco",
        "fita",
        "canela",
        "estrelada",
        "presa",
        "sapos",
        "camadas",
        "a entrega",
        "a pé",
        "o carteiro",
        "o telhado",
        "uma pera",
        "desajeitado, sem jeito",
        "mirar em, visar",
        "incidir, penetrar (luz)",
        "formal",
        "informal",
        "cultura local",
        "notícias (saber de alguém: como estão ou um acontecimento, não fatos públicos)",
        "Depois de « après », usamos o infinitivo passado com « avoir » ou « être ».",
        "« 〜てしまいました » expressa arrependimento por algo feito sem querer.",
        "juros (financeiro)",
      ];
      for (const sample of ptSamples) {
        expect(looksLikeEnglishText(sample), `unexpected EN flag on PT: ${sample}`).toBe(false);
      }
    });
  });

  describe("needsPtCardTranslation", () => {
    const englishDocCloze: StudyItem = {
      id: "doc-jp_teacher-abc-0",
      unitId: "mnn-29",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: {
        cue: "Regret: I accidentally forgot my homework",
        before: "宿題を忘れて",
        baseVerb: "しまう",
        after: "。",
        acceptedAnswers: ["しまいました"],
        answerDisplay: "しまいました",
        explanation: "〜てしまいました shows regret about a mistake.",
      },
    };

    const seedVocab: StudyItem = {
      id: "mnn-32-v-burn-19",
      unitId: "mnn-32",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "やけど",
        reading: "やけど",
        meaning: "queimadura",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };

    it("skips everything when UI locale is English", () => {
      expect(
        needsPtCardTranslation({
          item: englishDocCloze,
          customOverrideMeaning: "a burn",
          locale: "en",
        })
      ).toEqual({ translateItem: false, translateOverride: false });
    });

    it("flags legacy English doc-* items in PT locale and skips once marked contentLocale: 'pt'", () => {
      expect(
        needsPtCardTranslation({
          item: englishDocCloze,
          locale: "pt",
        })
      ).toEqual({ translateItem: true, translateOverride: false });

      expect(
        needsPtCardTranslation({
          item: { ...englishDocCloze, contentLocale: "pt" },
          locale: "pt",
        })
      ).toEqual({ translateItem: false, translateOverride: false });
    });

    it("flags English customOverrideMeaning on curriculum cards without translating the curriculum card itself", () => {
      expect(
        needsPtCardTranslation({
          item: seedVocab,
          customOverrideMeaning: "a burn",
          locale: "pt",
        })
      ).toEqual({ translateItem: false, translateOverride: true });

      expect(
        needsPtCardTranslation({
          item: seedVocab,
          customOverrideMeaning: "queimadura",
          locale: "pt",
        })
      ).toEqual({ translateItem: false, translateOverride: false });
    });

    it("does not translate overrides on non-core KOReader cards (e.g. English books)", () => {
      expect(
        needsPtCardTranslation({
          item: { ...seedVocab, id: "koreader:abc123" },
          customOverrideMeaning: "Dissatisfied and angry because of unfair treatment.",
          locale: "pt",
          isNonCoreKoreader: true,
        })
      ).toEqual({ translateItem: false, translateOverride: false });
    });
  });

  describe("applyCardPtTranslation", () => {
    it("translates only learner-facing vocab fields, normalizes semicolons, and stamps contentLocale: 'pt'", () => {
      const vocab: StudyItem = {
        id: "doc-jp_teacher-v1",
        unitId: "mnn-30",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "永遠",
          reading: "えいえん",
          meaning: "eternity, forever",
          contextSentence: "二人の愛は永遠に続くと信じています。",
          exampleSentence: "二人の愛は永遠に続くと信じています。",
          exampleEnglish: "I believe their love will last forever.",
          askHint: "Note the reading えいえん.",
        },
      };

      const translated = applyCardPtTranslation(vocab, {
        meaning: "eternidade; para sempre",
        exampleEnglish: "Acredito que o amor deles vai durar para sempre.",
        askHint: "Observe a leitura えいえん.",
      });
      const p = translated.payload as VocabPayload;

      expect(translated.contentLocale).toBe("pt");
      expect(p.word).toBe("永遠");
      expect(p.reading).toBe("えいえん");
      expect(p.exampleSentence).toBe("二人の愛は永遠に続くと信じています。");
      expect(p.meaning).toBe("eternidade, para sempre");
      expect(p.exampleEnglish).toBe("Acredito que o amor deles vai durar para sempre.");
      expect(p.askHint).toBe("Observe a leitura えいえん.");
    });

    it("preserves grading fields on cloze, nuance, and produce cards verbatim", () => {
      const cloze: StudyItem = {
        id: "doc-jp_teacher-c1",
        unitId: "mnn-29",
        language: "JP",
        exerciseType: "cloze",
        isQuickEligible: true,
        payload: {
          cue: "Regret: I accidentally forgot my homework",
          before: "宿題を忘れて",
          baseVerb: "しまう",
          after: "。",
          acceptedAnswers: ["しまいました"],
          answerDisplay: "しまいました",
          explanation: "Shows regret.",
        },
      };
      const translatedCloze = applyCardPtTranslation(cloze, {
        cue: "Arrependimento: esqueci minha lição de casa sem querer",
        explanation: "Indica arrependimento por um descuido.",
      });
      const cp = translatedCloze.payload as ClozePayload;
      expect(cp.before).toBe("宿題を忘れて");
      expect(cp.baseVerb).toBe("しまう");
      expect(cp.acceptedAnswers).toEqual(["しまいました"]);
      expect(cp.answerDisplay).toBe("しまいました");
      expect(cp.cue).toBe("Arrependimento: esqueci minha lição de casa sem querer");

      const nuance: StudyItem = {
        id: "doc-jp_teacher-n1",
        unitId: "mnn-26",
        language: "JP",
        exerciseType: "nuance",
        isQuickEligible: true,
        payload: {
          prompt: "Which request is most appropriate?",
          options: [
            { text: "確認していただけませんか。", correct: true, explanation: "Polite favor." },
            { text: "確認してください。", correct: false, explanation: "Too direct." },
          ],
        },
      };
      const translatedNuance = applyCardPtTranslation(nuance, {
        prompt: "Qual pedido é mais adequado?",
        optionExplanations: ["Pedido educado de favor.", "Direto demais para um cliente."],
      });
      const np = translatedNuance.payload as NuancePayload;
      expect(np.options[0].text).toBe("確認していただけませんか。");
      expect(np.options[0].correct).toBe(true);
      expect(np.options[0].explanation).toBe("Pedido educado de favor.");
      expect(np.options[1].text).toBe("確認してください。");
      expect(np.options[1].correct).toBe(false);
      expect(np.options[1].explanation).toBe("Direto demais para um cliente.");

      const produce: StudyItem = {
        id: "doc-fr_teacher-p1",
        unitId: "defi-3-u5",
        language: "FR",
        exerciseType: "produce",
        isQuickEligible: false,
        payload: {
          cue: "The presenter told us to watch the show the next day.",
          patternHint: "dire à quelqu'un de + infinitif",
          placeholder: "Write in French...",
          sampleAnswer: "Le présentateur nous a dit de regarder l'émission le lendemain.",
          requiredKeywords: ["dit", "de", "lendemain"],
          explanation: "Use dire de + infinitive.",
        },
      };
      const translatedProduce = applyCardPtTranslation(produce, {
        cue: "O apresentador nos disse para assistir ao programa no dia seguinte.",
        placeholder: "Escreva em francês...",
        explanation: "Use dire de + infinitivo.",
      });
      const pp = translatedProduce.payload as ProducePayload;
      expect(pp.patternHint).toBe("dire à quelqu'un de + infinitif");
      expect(pp.sampleAnswer).toBe(
        "Le présentateur nous a dit de regarder l'émission le lendemain."
      );
      expect(pp.requiredKeywords).toEqual(["dit", "de", "lendemain"]);
      expect(pp.cue).toBe(
        "O apresentador nos disse para assistir ao programa no dia seguinte."
      );
    });

    it("preserves contentLocale through projectCleanDocSyncStudyItem", () => {
      const clean = projectCleanDocSyncStudyItem({
        id: "doc-jp_teacher-1",
        unitId: "mnn-29",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        contentLocale: "pt",
        payload: {
          word: "永遠",
          reading: "えいえん",
          meaning: "eternidade",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      });
      expect(clean.contentLocale).toBe("pt");
    });
  });

  describe("bilingual manual customOverrides (manual edits rule)", () => {
    it("saves PT manual edit as authoritative, translates to EN without overwriting PT, and resolves per locale", () => {
      const built = buildManualEditedCustomOverrides({
        existing: undefined,
        front: "運転",
        meaning: "direção, dirigir um veículo",
        sourceLocale: "pt",
      });
      expect(built.meaningChanged).toBe(true);
      expect(built.overrides).toEqual({
        front: "運転",
        meaning: "direção, dirigir um veículo",
        meaningPt: "direção, dirigir um veículo",
        meaningSourceLocale: "pt",
      });

      expect(
        getPendingOverrideTranslation({ overrides: built.overrides, locale: "pt" })
      ).toEqual({
        sourceText: "direção, dirigir um veículo",
        sourceLocale: "pt",
        targetLocale: "en",
      });

      const translated = applyTranslatedOverrideToCustomOverrides({
        existing: built.overrides,
        expectedSourceMeaning: "direção, dirigir um veículo",
        translatedMeaning: "driving, operating a vehicle",
        targetLocale: "en",
      });
      expect(translated).toEqual({
        front: "運転",
        meaning: "direção, dirigir um veículo",
        meaningPt: "direção, dirigir um veículo",
        meaningEn: "driving, operating a vehicle",
        meaningSourceLocale: "pt",
      });
      expect(resolveCustomOverrideMeaning(translated, "pt")).toBe(
        "direção, dirigir um veículo"
      );
      expect(resolveCustomOverrideMeaning(translated, "en")).toBe(
        "driving, operating a vehicle"
      );
      expect(
        getPendingOverrideTranslation({ overrides: translated, locale: "pt" })
      ).toBeNull();
      expect(
        getPendingOverrideTranslation({ overrides: translated, locale: "en" })
      ).toBeNull();
    });

    it("saves EN manual edit as authoritative, translates to PT without overwriting EN, and drops stale sibling on re-edit", () => {
      const enEdit = buildManualEditedCustomOverrides({
        existing: {
          front: "伝える",
          meaning: "repassar",
          meaningPt: "repassar",
          meaningEn: "to pass along",
          meaningSourceLocale: "pt",
        },
        front: "伝える",
        meaning: "to convey, to pass on a message",
        sourceLocale: "en",
      });
      expect(enEdit.meaningChanged).toBe(true);
      expect(enEdit.overrides).toEqual({
        front: "伝える",
        meaning: "to convey, to pass on a message",
        meaningEn: "to convey, to pass on a message",
        meaningSourceLocale: "en",
      });
      expect(enEdit.overrides.meaningPt).toBeUndefined();

      expect(
        getPendingOverrideTranslation({ overrides: enEdit.overrides, locale: "en" })
      ).toEqual({
        sourceText: "to convey, to pass on a message",
        sourceLocale: "en",
        targetLocale: "pt",
      });

      const withPt = applyTranslatedOverrideToCustomOverrides({
        existing: enEdit.overrides,
        expectedSourceMeaning: "to convey, to pass on a message",
        translatedMeaning: "transmitir, passar um recado",
        targetLocale: "pt",
      });
      expect(resolveCustomOverrideMeaning(withPt, "en")).toBe(
        "to convey, to pass on a message"
      );
      expect(resolveCustomOverrideMeaning(withPt, "pt")).toBe(
        "transmitir, passar um recado"
      );

      // Front-only edit preserves both meaningEn and meaningPt without re-translating
      const frontOnly = buildManualEditedCustomOverrides({
        existing: withPt ?? undefined,
        front: "伝える（つたえる）",
        meaning: "transmitir, passar um recado",
        sourceLocale: "pt",
      });
      expect(frontOnly.meaningChanged).toBe(false);
      expect(frontOnly.overrides.meaningEn).toBe("to convey, to pass on a message");
      expect(frontOnly.overrides.meaningPt).toBe("transmitir, passar um recado");
    });

    it("ignores stale translation responses if the user edited the card again in the meantime", () => {
      const stale = applyTranslatedOverrideToCustomOverrides({
        existing: {
          front: "運転",
          meaning: "operar máquina",
          meaningPt: "operar máquina",
          meaningSourceLocale: "pt",
        },
        expectedSourceMeaning: "dirigir carro",
        translatedMeaning: "to drive a car",
        targetLocale: "en",
      });
      expect(stale).toBeNull();
    });

    it("detects legacy Portuguese overrides in EN mode and legacy English overrides in PT mode", () => {
      expect(looksLikePortugueseText("não significa isso, expressão coloquial")).toBe(true);
      expect(looksLikePortugueseText("to drive a car")).toBe(false);

      expect(
        getPendingOverrideTranslation({
          overrides: { meaning: "não significa isso, expressão coloquial" },
          locale: "en",
        })
      ).toEqual({
        sourceText: "não significa isso, expressão coloquial",
        sourceLocale: "pt",
        targetLocale: "en",
      });

      expect(
        getPendingOverrideTranslation({
          overrides: { meaning: "to pass on a message" },
          locale: "pt",
        })
      ).toEqual({
        sourceText: "to pass on a message",
        sourceLocale: "en",
        targetLocale: "pt",
      });

      expect(
        getPendingOverrideTranslation({
          overrides: { meaning: "to pass on a message", meaningSourceLocale: "en" },
          locale: "pt",
          isNonCoreKoreader: true,
        })
      ).toBeNull();
    });
  });
});
