import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS, INITIAL_UNIT_STATES } from "@/data/curriculum-units";
import { SEED_LISTENING_ITEMS } from "@/data/seed-listening";
import {
  buildListenSession,
  resolveListenSessionOptions,
} from "@/components/study/ListenCard";
import { buildStudyQueue } from "@/lib/fsrs";
import { getExerciseEffortPoints } from "@/lib/garden";
import type { ListenPayload, UnitStatus } from "@/types/nook";

describe("Audio-first Listening exercises", () => {
  it("ships curated JP and FR listening items with multiple rotating clip variants and >= 3 distractors each", () => {
    const jp = SEED_LISTENING_ITEMS.filter((i) => i.language === "JP");
    const fr = SEED_LISTENING_ITEMS.filter((i) => i.language === "FR");
    expect(jp.length).toBeGreaterThanOrEqual(8);
    expect(fr.length).toBeGreaterThanOrEqual(8);

    const validUnitIds = new Set(CURRICULUM_UNITS.map((u) => u.id));
    for (const item of SEED_LISTENING_ITEMS) {
      expect(validUnitIds.has(item.unitId)).toBe(true);
      expect(item.exerciseType).toBe("listen");
      expect(item.isQuickEligible).toBe(true);
      const payload = item.payload as ListenPayload;
      expect(payload.variants.length).toBeGreaterThanOrEqual(2);
      for (const v of payload.variants) {
        expect(v.audioText.trim().length).toBeGreaterThan(5);
        expect(v.question.trim().length).toBeGreaterThan(5);
        expect(v.correctAnswer.trim().length).toBeGreaterThan(3);
        expect(v.distractors.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("rotates clip variants across reps and draws 1 correct + 2 shuffled distractors", () => {
    const payload = SEED_LISTENING_ITEMS[0].payload as ListenPayload;
    const rep0 = buildListenSession(payload, 0, () => 0.2)!;
    const rep1 = buildListenSession(payload, 1, () => 0.8)!;

    expect(rep0.variant.audioText).not.toBe(rep1.variant.audioText);
    expect(rep0.options).toHaveLength(3);
    expect(rep0.options.filter((o) => o.correct)).toHaveLength(1);
    expect(rep0.options.filter((o) => !o.correct)).toHaveLength(2);
  });

  it("refreshes shuffled option text when payload updates from EN to PT without changing order", () => {
    const enPayload: ListenPayload = {
      variants: [
        {
          audioText: "雨が降っています。",
          transcript: "雨が降っています。",
          english: "It is raining.",
          question: "What is the weather like?",
          correctAnswer: "It is raining",
          distractors: ["It is snowing", "It is sunny", "It is windy"],
        },
      ],
    };
    const ptPayload: ListenPayload = {
      variants: [
        {
          audioText: "雨が降っています。",
          transcript: "雨が降っています。",
          english: "Está chovendo.",
          question: "Como está o tempo?",
          correctAnswer: "Está chovendo",
          distractors: ["Está nevando", "Está ensolarado", "Está ventando"],
        },
      ],
    };
    const session = buildListenSession(enPayload, 0, () => 0.3)!;
    const localized = resolveListenSessionOptions(session, ptPayload);

    expect(localized.map((o) => o.correct)).toEqual(session.options.map((o) => o.correct));
    expect(localized.find((o) => o.correct)?.text).toBe("Está chovendo");
    for (const opt of localized.filter((o) => !o.correct)) {
      expect(ptPayload.variants[0].distractors).toContain(opt.text);
      expect(enPayload.variants[0].distractors).not.toContain(opt.text);
    }
  });

  it("filters listen cards cleanly when canListen is false while keeping them when canListen is true", () => {
    const unitStates: Record<string, UnitStatus> = {
      ...INITIAL_UNIT_STATES,
      "mnn-33": "sprint",
      "defi-3-5": "sprint",
    };

    const withListen = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: SEED_LISTENING_ITEMS,
      reviewStates: {},
      langFilter: "ALL",
      canSpeak: true,
      canListen: true,
    });
    expect(withListen.length).toBe(2);

    const withoutListen = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: SEED_LISTENING_ITEMS,
      reviewStates: {},
      langFilter: "ALL",
      canSpeak: true,
      canListen: false,
    });
    expect(withoutListen).toHaveLength(0);
  });

  it("awards 1 Garden effort point for Listen cards (matching Vocab, Nuance, and Reading)", () => {
    expect(getExerciseEffortPoints("listen")).toBe(1);
  });

  it("writes all Study Listening stems and answer choices in the target language with full JP furigana", async () => {
    const { SEED_STUDY_ITEMS } = await import("@/data/curriculum-seed");
    const JP_CHAR_RE = /[\u3040-\u30ff\u4e00-\u9faf]/;
    const RUBY_TOKEN_RE = /[\u4e00-\u9faf\u3005]+\[[^\]]+\]/g;
    const KANJI_RE = /[\u4e00-\u9faf]/;

    const allListen = SEED_STUDY_ITEMS.filter((i) => i.exerciseType === "listen");
    expect(allListen.length).toBeGreaterThanOrEqual(90);

    for (const item of allListen) {
      const payload = item.payload as ListenPayload;
      for (const v of payload.variants) {
        if (item.language === "JP") {
          for (const field of [v.question, v.correctAnswer, ...v.distractors]) {
            expect(
              JP_CHAR_RE.test(field),
              `${item.id} JP listen field not in Japanese: "${field}"`
            ).toBe(true);
            const stripped = field.replace(RUBY_TOKEN_RE, "");
            expect(
              KANJI_RE.test(stripped),
              `${item.id} unannotated kanji in JP listen field: "${stripped}"`
            ).toBe(false);
          }
        } else {
          expect(
            v.question,
            `${item.id} FR listen question still in English: "${v.question}"`
          ).not.toMatch(/^(Why|What|How|Where|When|Who|Which) /);
        }
      }
    }
  });

  it("uses kana reading for Japanese Vocab TTS to prevent homograph misreads like 十分 (じゅうぶん vs じゅっぷん)", async () => {
    const { resolveVocabSpeechText, resolveVocabExampleSpeechText } = await import(
      "@/lib/audio/tts"
    );

    expect(resolveVocabSpeechText("十分", "じゅうぶん", "JP")).toBe("じゅうぶん");
    expect(resolveVocabSpeechText("毎月", "まいげつ / まいつき", "JP")).toBe("まいげつ");
    expect(resolveVocabSpeechText("bonjour", "", "FR")).toBe("bonjour");

    expect(
      resolveVocabExampleSpeechText(
        "時間はまだ十分ありますから、急がなくても大丈夫です。",
        "十分",
        "じゅうぶん",
        "JP"
      )
    ).toBe("時間はまだじゅうぶんありますから、急がなくても大丈夫です。");

    // Does not substitute inside a larger compound kanji word like 三十分
    expect(
      resolveVocabExampleSpeechText(
        "毎日三十分歩きます。",
        "十分",
        "じゅうぶん",
        "JP"
      )
    ).toBe("毎日三十分歩きます。");

    // Converts pre-particle kanji to kana while keeping post-particle kanji intact so TTS
    // neither misreads には/では as compound particles nor misreads 中 as ちゅう
    expect(resolveVocabSpeechText("中に入る", "なかにはいる", "JP")).toBe("なかに入る");
    expect(resolveVocabSpeechText("外で走る", "そとではしる", "JP")).toBe("そとで走る");
    expect(
      resolveVocabExampleSpeechText(
        "雨が降ってきたので中に入ることができる。",
        "中に入る",
        "なかにはいる",
        "JP"
      )
    ).toBe("雨が降ってきたのでなかに入ることができる。");
    expect(
      resolveVocabExampleSpeechText(
        "雨が降ってきたので中に入りましょう。",
        "中に入る",
        "なかにはいる",
        "JP"
      )
    ).toBe("雨が降ってきたのでなかに入りましょう。");
    expect(
      resolveVocabExampleSpeechText(
        "雨[あめ]が降[ふ]ってきたので中[なか]に入[はい]りましょう。",
        "中に入る",
        "なかにはいる",
        "JP"
      )
    ).toBe("雨[あめ]が降[ふ]ってきたのでなかに入[はい]りましょう。");

    // Genuine compound particles like 今では still use kana reading
    expect(resolveVocabSpeechText("今では", "いまでは", "JP")).toBe("いまでは");
    expect(resolveVocabSpeechText("気に入る", "きにいる", "JP")).toBe("きにいる");
  });

  it("ranks female browser TTS voices ahead of male voices at each quality tier", async () => {
    const { scoreVoiceForLanguage } = await import("@/lib/audio/tts");

    const v = (name: string, lang: string) => ({
      name,
      lang,
      localService: true,
      default: false,
    });

    // JP: female neural beats male neural, female macOS beats male macOS
    expect(
      scoreVoiceForLanguage(v("Microsoft Nanami Online (Natural)", "ja-JP"), "JP")
    ).toBeGreaterThan(
      scoreVoiceForLanguage(v("Microsoft Keita Online (Natural)", "ja-JP"), "JP")
    );
    expect(
      scoreVoiceForLanguage(v("Kyoko", "ja-JP"), "JP")
    ).toBeGreaterThan(
      scoreVoiceForLanguage(v("Otoya", "ja-JP"), "JP")
    );
    expect(
      scoreVoiceForLanguage(v("O-Ren", "ja-JP"), "JP")
    ).toBeGreaterThan(
      scoreVoiceForLanguage(v("Hattori", "ja-JP"), "JP")
    );

    // FR: female neural beats male neural, female macOS beats male macOS
    expect(
      scoreVoiceForLanguage(v("Microsoft Denise Online (Natural)", "fr-FR"), "FR")
    ).toBeGreaterThan(
      scoreVoiceForLanguage(v("Microsoft Henri Online (Natural)", "fr-FR"), "FR")
    );
    expect(
      scoreVoiceForLanguage(v("Marie", "fr-FR"), "FR")
    ).toBeGreaterThan(
      scoreVoiceForLanguage(v("Thomas", "fr-FR"), "FR")
    );
  });
});
