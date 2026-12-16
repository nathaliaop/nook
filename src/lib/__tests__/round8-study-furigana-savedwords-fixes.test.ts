import { describe, expect, it } from "vitest";
import { createEmptyCard, State } from "ts-fsrs";
import {
  annotateJapaneseText,
  getMasteredJapaneseWords,
  segmentWordWithReading,
} from "@/lib/furigana";
import { localizeClassNotesSourceRef } from "@/lib/saved-words";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import type { ReviewState, StudyItem } from "@/types/nook";

function makeMastered(itemId: string): ReviewState {
  const card = createEmptyCard(new Date("2026-12-10T12:00:00.000Z"));
  card.state = State.Review;
  card.reps = 5;
  card.scheduled_days = 30;
  card.last_review = new Date("2026-12-10T12:00:00.000Z");
  return {
    itemId,
    fsrsCard: card,
    sprintRightCount: 4,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt: "2026-12-10",
  };
}

function makeVocab(id: string, word: string, reading: string): StudyItem {
  return {
    id,
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word,
      reading,
      meaning: "test",
      contextSentence: word,
      exampleSentence: word,
      exampleEnglish: "test",
    },
  };
}

describe("Round 8 Batch B: furigana mastery, multi-part readings, saved-words PT refs, and Cloze slips", () => {
  it("preserves full multi-part non-slash readings in segmentWordWithReading fallback", () => {
    expect(segmentWordWithReading("2、3日", "に、さんにち", new Set(), undefined, true)).toEqual([
      { text: "2、3日", furigana: "に、さんにち" },
    ]);
    expect(
      segmentWordWithReading("1日／2日", "ついたち／ふつか", new Set(), undefined, true)
    ).toEqual([{ text: "1日／2日", furigana: "ついたち／ふつか" }]);
    expect(
      segmentWordWithReading("2、3日", "に、さんにち (a few days)", new Set(), undefined, true)
    ).toEqual([{ text: "2、3日", furigana: "に、さんにち" }]);
  });

  it("strips matching leading bracket kana when rawReading omits brackets", () => {
    const items = [
      makeVocab("v-otsukare", "[どうも]お疲れさまでした。", "どうもおつかれさまでした"),
      makeVocab("v-sake-unbracketed", "[お]酒", "おさけ"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-otsukare": makeMastered("v-otsukare"),
        "v-sake-unbracketed": makeMastered("v-sake-unbracketed"),
      },
      items
    );

    expect(mastered.exactWordReadings?.get("お疲れさまでした")?.has("おつかれさまでした")).toBe(
      true
    );
    expect(mastered.exactWordReadings?.get("酒")?.has("さけ")).toBe(true);
    expect(
      segmentWordWithReading("お疲れさまでした", "おつかれさまでした", new Set(), mastered, false)
    ).toEqual([{ text: "お疲れさまでした" }]);
    expect(
      segmentWordWithReading("お疲れさまでした。", "おつかれさまでした", new Set(), mastered, false)
    ).toEqual([{ text: "お疲れさまでした。" }]);
    const sakeSegs = annotateJapaneseText("酒を飲みます。", new Set(), false, mastered);
    expect(sakeSegs.some((s) => s.text === "酒" && s.furigana)).toBe(false);
  });

  it("splits 'A と B' paired cards during mastery registration and display", () => {
    const items = [makeVocab("v-sumi-kado", "隅 と 角", "すみ / かど")];
    const mastered = getMasteredJapaneseWords(
      { "v-sumi-kado": makeMastered("v-sumi-kado") },
      items
    );

    expect(mastered.exactWordReadings?.get("隅")?.has("すみ")).toBe(true);
    expect(mastered.exactWordReadings?.get("角")?.has("かど")).toBe(true);
    expect(
      segmentWordWithReading("隅 と 角", "すみ / かど", new Set(), mastered, false)
    ).toEqual([{ text: "隅 と 角" }]);

    const segs = annotateJapaneseText(
      "部屋の隅[すみ]に机を置いて、次の角[かど]を右に曲がってください。",
      new Set(),
      false,
      mastered
    );
    expect(segs.some((s) => (s.text === "隅" || s.text === "角") && s.furigana)).toBe(false);
  });

  it("registers all slash-separated alternate readings for a single mastered word", () => {
    const items = [
      makeVocab("v-maigetsu", "毎月", "まいげつ / まいつき"),
      makeVocab("v-maitoshi", "毎年", "まいとし / まいねん"),
      makeVocab("v-ichiba", "市場", "いちば / しじょう"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-maigetsu": makeMastered("v-maigetsu"),
        "v-maitoshi": makeMastered("v-maitoshi"),
        "v-ichiba": makeMastered("v-ichiba"),
      },
      items
    );

    expect(mastered.exactWordReadings?.get("毎月")).toEqual(new Set(["まいげつ", "まいつき"]));
    expect(mastered.exactWordReadings?.get("毎年")).toEqual(new Set(["まいとし", "まいねん"]));
    expect(mastered.exactWordReadings?.get("市場")).toEqual(new Set(["いちば", "しじょう"]));

    const segs = annotateJapaneseText(
      "毎月[まいつき]貯金して、毎年[まいねん]市場[しじょう]へ行きます。",
      new Set(),
      false,
      mastered
    );
    expect(
      segs.some((s) => (s.text === "毎月" || s.text === "毎年" || s.text === "市場") && s.furigana)
    ).toBe(false);
    expect(
      segmentWordWithReading("毎月", "まいつき / まいげつ", new Set(), mastered, false)
    ).toEqual([{ text: "毎月" }]);
  });

  it("registers 1-kanji godan -su polite verbs as verb stems without bogus standalone noun readings", () => {
    const items = [
      makeVocab("v-hanashimasu", "話します", "はなします"),
      makeVocab("v-benkyoushimasu", "勉強します", "べんきょうします"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-hanashimasu": makeMastered("v-hanashimasu"),
        "v-benkyoushimasu": makeMastered("v-benkyoushimasu"),
      },
      items
    );

    // 話します -> verb stem 話|はな (hides furigana on 話す / 話して), NOT standalone noun 話 -> はな
    expect(mastered.stemReadings.has("話|はな")).toBe(true);
    expect(mastered.exactWords.has("話")).toBe(false);
    expect(mastered.exactWordReadings?.get("話")?.has("はな")).toBeFalsy();

    const verbSegs = annotateJapaneseText("友達と話[はな]す。", new Set(), false, mastered);
    expect(verbSegs.some((s) => s.text === "話" && s.furigana)).toBe(false);

    const nounSegs = annotateJapaneseText("その話[はなし]を聞きました。", new Set(), false, mastered);
    expect(nounSegs.some((s) => s.text === "話" && s.furigana === "はなし")).toBe(true);

    // 2+ kanji suru polite verbs still master their compound noun
    expect(mastered.exactWords.has("勉強")).toBe(true);
    expect(mastered.exactWordReadings?.get("勉強")?.has("べんきょう")).toBe(true);
  });

  it("localizes Google Docs docKind source refs cleanly in Portuguese mode", () => {
    expect(localizeClassNotesSourceRef("Google Docs (fr_teacher)", true)).toBe(
      "Google Docs (Aulas de FR)"
    );
    expect(localizeClassNotesSourceRef("Google Docs (jp_teacher)", true)).toBe(
      "Google Docs (Aulas de JP)"
    );
    expect(localizeClassNotesSourceRef("Google Docs (jp_personal)", true)).toBe(
      "Google Docs (Notas de JP)"
    );
    expect(localizeClassNotesSourceRef("Google Docs (fr_personal)", true)).toBe(
      "Google Docs (Notas de FR)"
    );
    expect(localizeClassNotesSourceRef("Google Docs (fr_teacher)", false)).toBe(
      "Google Docs (fr_teacher)"
    );
  });

  it("produces exact failed-Cloze accentHint span for multi-answer full-sentence French inputs", () => {
    const res = checkClozeAnswer({
      userInput: "Heureusement, nous etions parties avant la fermeture des routes.",
      acceptedAnswers: ["étions partis", "étions parties"],
      language: "FR",
      before: "Heureusement, nous",
      after: "avant la fermeture des routes.",
      answerDisplay: "étions partis (ou parties)",
    });
    expect(res.passed).toBe(false);
    expect(res.accentHint).toBe("étions parties");
    expect(
      resolveClozeAccentTypedWord(
        "Heureusement, nous etions parties avant la fermeture des routes.",
        res.accentHint!
      )
    ).toBe("etions parties");
  });
});
