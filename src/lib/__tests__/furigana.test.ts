import { describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { INITIAL_UNIT_STATES } from "@/data/curriculum-seed";
import {
  annotateJapaneseText,
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
  hasUnstudiedKanji,
  isRubyTokenMastered,
  segmentWordWithReading,
} from "@/lib/furigana";
import type { ReviewState, StudyItem, UnitStatus } from "@/types/nook";

function makeMasteredReview(itemId: string, scheduledDays = 25): ReviewState {
  const card = createEmptyCard();
  card.scheduled_days = scheduledDays;
  return {
    itemId,
    fsrsCard: card,
    sprintRightCount: 4,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt: scheduledDays >= 21 ? "2026-01-01" : undefined,
  };
}

function makeBkbL1to16State(): Record<string, UnitStatus> {
  const states: Record<string, UnitStatus> = { ...INITIAL_UNIT_STATES };
  for (let lesson = 1; lesson <= 15; lesson++) {
    states[`bkb-${lesson}`] = "maintenance";
  }
  states["bkb-16"] = "sprint";
  return states;
}

describe("Adaptive furigana for unstudied Basic Kanji Book kanji", () => {
  const bkbL1to16States = makeBkbL1to16State();
  const studiedL1to16 = getStudiedBkbKanjiSet(bkbL1to16States);

  it("includes all 181 BKB L1-L16 kanji and excludes locked BKB L17 or non-BKB kanji", () => {
    expect(studiedL1to16.size).toBe(181);
    expect(studiedL1to16.has("早")).toBe(true); // BKB L16
    expect(studiedL1to16.has("忙")).toBe(true); // BKB L16
    expect(studiedL1to16.has("山")).toBe(true); // BKB L1
    expect(studiedL1to16.has("見")).toBe(true); // BKB L9
    expect(studiedL1to16.has("止")).toBe(false); // BKB L17 (locked)
    expect(studiedL1to16.has("伝")).toBe(false); // Not in BKB Vol 1

    expect(hasUnstudiedKanji("早い", studiedL1to16)).toBe(false);
    expect(hasUnstudiedKanji("伝える", studiedL1to16)).toBe(true);

    // Unlocking BKB L17 dynamically graduates 止 out of unstudied kanji
    const withL17 = getStudiedBkbKanjiSet({ ...bkbL1to16States, "bkb-17": "sprint" });
    expect(withL17.has("止")).toBe(true);
    expect(hasUnstudiedKanji("止める", withL17)).toBe(false);
  });

  it("attaches furigana only to unstudied kanji runs on vocab words", () => {
    // 早 is studied in BKB L16 -> no furigana
    expect(segmentWordWithReading("早い", "はやい", studiedL1to16)).toEqual([
      { text: "早い" },
    ]);

    // 伝 is unstudied -> attach つた over 伝 only, leaving okurigana える plain
    expect(segmentWordWithReading("伝える", "つたえる", studiedL1to16)).toEqual([
      { text: "伝", furigana: "つた" },
      { text: "える" },
    ]);
  });

  it("annotates unstudied kanji in Japanese sentences while keeping studied kanji bare", () => {
    const segments = annotateJapaneseText("毎日図書館で試験の英語を読みます。", studiedL1to16);
    const annotated = segments.filter((s) => s.furigana);
    expect(annotated.some((s) => s.text === "図書館" && s.furigana === "としょかん")).toBe(true);
    expect(annotated.some((s) => s.text === "試験" && s.furigana === "しけん")).toBe(true);
    // 毎日, 英語, and 読む are all studied in BKB L1-L16 -> should NOT be annotated
    expect(annotated.some((s) => s.text.includes("毎日"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("英語"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("読"))).toBe(false);
  });

  it("parses explicit inline kanji[furigana] tokens and respects studiedKanji and showAll", () => {
    const text = "雨[あめ]の日[ひ]に伝[つた]えて店[みせ]へ行[い]きました。";
    // 雨, 日, 店, 行 are in BKB L1-L16 while 伝 is not
    const smart = annotateJapaneseText(text, studiedL1to16, false);
    const smartAnnotated = smart.filter((s) => s.furigana);
    expect(smartAnnotated).toEqual([{ text: "伝", furigana: "つた" }]);
    expect(smart.map((s) => s.text).join("")).toBe("雨の日に伝えて店へ行きました。");

    const all = annotateJapaneseText(text, studiedL1to16, true);
    expect(all.filter((s) => s.furigana)).toHaveLength(5);
  });

  it("automatically derives conjugated verb stems without per-verb hardcoding", () => {
    const emptyStudied = new Set<string>();

    // 話す verb conjugations -> はな (while standalone noun 話 stays はなし)
    const hanasu = annotateJapaneseText("友達と話しています。いい話ですね。", emptyStudied);
    expect(hanasu.filter((s) => s.text === "話").map((s) => s.furigana)).toEqual([
      "はな",
      "はなし",
    ]);

    // 持つ verb conjugations -> も (持ちます, 持って, 持った, 持てる)
    const motsu = annotateJapaneseText("かばんを持って行きます。持った。", emptyStudied);
    expect(motsu.filter((s) => s.text === "持").map((s) => s.furigana)).toEqual(["も", "も"]);
    expect(motsu.filter((s) => s.text === "行").map((s) => s.furigana)).toEqual(["い"]);

    // 行く conjugations (行って/行った/行きます) vs compound 旅行 (りょこう)
    const iku = annotateJapaneseText("旅行に行って、写真を撮りました。", emptyStudied);
    expect(iku.find((s) => s.text === "旅行")?.furigana).toBe("りょこう");
    expect(iku.find((s) => s.text === "行")?.furigana).toBe("い");

    // General MNN godan/ichidan verbs (飲む -> 飲んで, 書く -> 書いて, 入れる -> 入れて, 出す -> 出さない)
    const general = annotateJapaneseText("お茶を飲んで手紙を書いて箱に入れて出さない。", emptyStudied);
    expect(general.find((s) => s.text === "飲")?.furigana).toBe("の");
    expect(general.find((s) => s.text === "書")?.furigana).toBe("か");
    expect(general.find((s) => s.text === "入")?.furigana).toBe("い");
    expect(general.find((s) => s.text === "出")?.furigana).toBe("だ");
  });
});

describe("Word-level Smart Furigana mastery (word + conjugations)", () => {
  const sampleItems: StudyItem[] = [
    {
      id: "v-kimeru",
      unitId: "mnn-26",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "決める",
        reading: "きめる",
        meaning: "to decide",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    },
    {
      id: "v-nihon",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "日本",
        reading: "にほん",
        meaning: "Japan",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    },
    {
      id: "v-unmastered-mainichi",
      unitId: "mnn-4",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "毎日",
        reading: "まいにち",
        meaning: "every day",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    },
  ];

  const mastered = getMasteredJapaneseWords(
    {
      "v-kimeru": makeMasteredReview("v-kimeru", 25),
      "v-nihon": makeMasteredReview("v-nihon", 30),
      "v-unmastered-mainichi": makeMasteredReview("v-unmastered-mainichi", 5),
    },
    sampleItems
  );

  it("hides furigana on mastered verbs and their conjugations while keeping unrelated compounds annotated", () => {
    expect(isRubyTokenMastered("決", "き", "める", mastered)).toBe(true);
    expect(isRubyTokenMastered("決", "き", "めていません", mastered)).toBe(true);
    expect(isRubyTokenMastered("決", "き", "めた", mastered)).toBe(true);
    // Unrelated compound sharing 決 must stay annotated
    expect(isRubyTokenMastered("決定", "けってい", "しました", mastered)).toBe(false);

    const inline = annotateJapaneseText(
      "まだ決[き]めていませんが、決定[けってい]します。",
      new Set(),
      false,
      mastered
    );
    expect(inline.filter((s) => s.furigana)).toEqual([{ text: "決定", furigana: "けってい" }]);
  });

  it("hides furigana only on exact mastered nouns and keeps unmastered words sharing a kanji annotated", () => {
    // 日本 is mastered, 毎日 has only 5-day interval (not mastered)
    const inline = annotateJapaneseText(
      "日本[にほん]で毎日[まいにち]勉強[べんきょう]します。",
      new Set(["日", "本", "毎"]),
      false,
      mastered
    );
    expect(inline.filter((s) => s.furigana)).toEqual([
      { text: "毎日", furigana: "まいにち" },
      { text: "勉強", furigana: "べんきょう" },
    ]);
  });

  it("respects masteredWords and showAll in segmentWordWithReading", () => {
    // Mastered exact word -> plain
    expect(segmentWordWithReading("決める", "きめる", new Set(), mastered)).toEqual([
      { text: "決める" },
    ]);
    // Unmastered word -> annotated even if individual kanji are in studiedKanji
    expect(segmentWordWithReading("毎日", "まいにち", new Set(["毎", "日"]), mastered)).toEqual([
      { text: "毎日", furigana: "まいにち" },
    ]);
    // showAll overrides mastery
    expect(segmentWordWithReading("決める", "きめる", new Set(), mastered, true)).toEqual([
      { text: "決", furigana: "き" },
      { text: "める" },
    ]);
  });

  it("keeps showing furigana for active Weak Spots even if FSRS interval is 21+ days", () => {
    const activeWeakSpotReview: ReviewState = {
      ...makeMasteredReview("v-kimeru", 28),
      weakSpot: {
        active: true,
        recurring: true,
        missCount: 3,
        entryCount: 2,
        rightStreak: 3,
        enteredAt: "2026-01-01T00:00:00.000Z",
      },
    };
    const masteredWithWeakSpot = getMasteredJapaneseWords(
      { "v-kimeru": activeWeakSpotReview },
      sampleItems
    );
    expect(isRubyTokenMastered("決", "き", "めていません", masteredWithWeakSpot)).toBe(false);
    expect(
      segmentWordWithReading("決める", "きめる", new Set(), masteredWithWeakSpot)
    ).toEqual([
      { text: "決", furigana: "き" },
      { text: "める" },
    ]);
  });

  it("annotates every kanji across all Japanese Speak cards when showAll is true (including 明日 -> あした)", async () => {
    const { SEED_STUDY_ITEMS } = await import("@/data/curriculum-seed");
    const kanjiRe = /[\u4E00-\u9FFF]/;

    const ashitaSegs = annotateJapaneseText(
      "田中さんに明日十時に来ると伝えていただけませんか",
      new Set(),
      true
    );
    expect(ashitaSegs.find((s) => s.text === "明日")).toEqual({
      text: "明日",
      furigana: "あした",
    });

    const missing: string[] = [];
    for (const item of SEED_STUDY_ITEMS) {
      if (item.language !== "JP" || item.exerciseType !== "speak") continue;
      const p = item.payload as { targetText: string };
      const segs = annotateJapaneseText(p.targetText, new Set(), true);
      const unannotated = segs.filter((s) => !s.furigana && kanjiRe.test(s.text));
      if (unannotated.length > 0) {
        missing.push(`${item.id}: ${unannotated.map((u) => u.text).join(", ")}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
