import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

describe("Round 13 Batch C: Intl.Segmenter JP plain segmentation, narrowed compound span, multi-reading exactVariants, and residual JP kana guards", () => {
  it("segments unannotated JP kanji verbs and bundled hiragana words without particle swallowing or mid-word truncation", () => {
    const words = (s: string) => segmentJpPlainTappableWords(s).map((seg) => seg.text);

    expect(words("猫が机の上で寝ています。")).toEqual(["猫", "机", "上", "寝ています"]);
    expect(words("今日はいい天気です。友達と図書館へ行きました。")).toEqual([
      "今日",
      "いい",
      "天気",
      "友達",
      "図書館",
      "行きました",
    ]);
    expect(words("本を読んでいます。")).toEqual(["本", "読んでいます"]);
    expect(words("値段が上がる。温度が下がる。角を曲がる。道が広がる。")).toEqual([
      "値段",
      "上がる",
      "温度",
      "下がる",
      "角",
      "曲がる",
      "道",
      "広がる",
    ]);
    expect(words("立ち上がって歩いた。")).toEqual(["立ち上がって", "歩いた"]);
    expect(words("財布を落とす。水を増やす。部屋を冷やす。紙を燃やす。")).toEqual([
      "財布",
      "落とす",
      "水",
      "増やす",
      "部屋",
      "冷やす",
      "紙",
      "燃やす",
    ]);
    expect(words("海で泳いでいる。急いで駅へ行く。靴を脱いで入る。")).toEqual([
      "海",
      "泳いでいる",
      "急いで",
      "駅",
      "行く",
      "靴",
      "脱いで",
      "入る",
    ]);
    expect(words("泳がないでください。")).toContain("泳がない");
    expect(words("子どもたちが公園で遊んでいます。")).toEqual([
      "子ども",
      "たち",
      "公園",
      "遊んでいます",
    ]);
    expect(words("読みにくい本ですね。")).toEqual(["読みにくい", "本"]);
    expect(words("ごはんを")).toEqual(["ごはん"]);
    expect(words("やがて")).toEqual(["やがて"]);
    expect(words("「ありがとう。じゃあ、")).toEqual(["ありがとう", "じゃあ"]);
    expect(words("をひとりでのぼるのが、もう")).toEqual(["ひとり", "のぼる", "もう"]);
    expect(words("がとどく")).toEqual(["とどく"]);
    expect(words("うすいもみじの")).toEqual(["うすい", "もみじ"]);
    expect(words("のささやかな")).toEqual(["ささやか"]);
    expect(words("には、つやつやした")).toEqual(["つやつや"]);
    expect(words("はひんやりしていて、")).toContain("ひんやり");
    expect(words("をのぞくと、")).toEqual(["のぞく"]);
  });

  it("does not suppress known local curriculum kanji definitions in two-word phrases while still resolving true compound verbs", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [{ word: "霧", reading: "きり", meaning: "mist, fog" }],
      allItems: SEED_STUDY_ITEMS,
    });

    const cases: Array<{
      sentence: string;
      kanji: string;
      furigana: string;
      expectWordIncludes: string;
    }> = [
      { sentence: "小さな声が聞こえた。", kanji: "声", furigana: "こえ", expectWordIncludes: "声" },
      { sentence: "細い声です。", kanji: "声", furigana: "こえ", expectWordIncludes: "声" },
      { sentence: "朝から雨がふりました。", kanji: "雨", furigana: "あめ", expectWordIncludes: "雨" },
      { sentence: "白い霧がかかって", kanji: "霧", furigana: "きり", expectWordIncludes: "霧" },
      { sentence: "古い木の下で", kanji: "木", furigana: "き", expectWordIncludes: "木" },
      { sentence: "丁寧な字で書いた。", kanji: "字", furigana: "じ", expectWordIncludes: "字" },
      { sentence: "少し開いたら", kanji: "開", furigana: "あ", expectWordIncludes: "開" },
      { sentence: "きょうは前よりすこし落ち着いた顔をして、", kanji: "落", furigana: "お", expectWordIncludes: "落ち着く" },
    ];

    for (const c of cases) {
      const start = c.sentence.indexOf(c.kanji);
      const hit = lookupJpKanjiDefinition(c.kanji, c.sentence.slice(start + c.kanji.length), lookup, {
        plainSentence: c.sentence,
        start,
        end: start + c.kanji.length,
        furigana: c.furigana,
      });
      expect(hit?.word, `${c.sentence} (${c.kanji})`).toContain(c.expectWordIncludes);
    }
  });

  it("resolves alternate readings of duplicate JP headwords (私[わたし], 何[なに], 開[あ]く, 土[つち], 十[じゅう], 中[ちゅう])", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    const watashi = lookupJpKanjiDefinition("私", "は学生です。", lookup, {
      plainSentence: "私は学生です。",
      start: 0,
      end: 1,
      furigana: "わたし",
    });
    expect(watashi?.reading).toContain("わたし");

    const nani = lookupJpKanjiDefinition("何", "を食べますか。", lookup, {
      plainSentence: "何を食べますか。",
      start: 0,
      end: 1,
      furigana: "なに",
    });
    expect(nani?.reading).toContain("なに");

    const aku = lookupJpKanjiDefinition("開", "くドア", lookup, {
      plainSentence: "開くドア",
      start: 0,
      end: 1,
      furigana: "あ",
    });
    expect(aku?.reading).toContain("あ");

    const tsuchi = lookupJpKanjiDefinition("土", "を掘る", lookup, {
      plainSentence: "土を掘る",
      start: 0,
      end: 1,
      furigana: "つち",
    });
    expect(tsuchi?.reading).toContain("つち");

    const juu = lookupJpKanjiDefinition("十", "人", lookup, {
      plainSentence: "十人",
      start: 0,
      end: 1,
      furigana: "じゅう",
    });
    expect(juu?.reading).toContain("じゅう");
  });

  it("avoids ついています false match and broadens においで / はいりません guards to zero-okurigana and unannotated text", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    // ため息をついていました must not match ついています ("to be lucky")
    expect(
      tokenizeTextWithGlossary("てはため息をついていました。", "JP", lookup).some(
        (t) => t.entry?.word === "ついています"
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("気がついています。", "JP", lookup).some(
        (t) => t.entry?.word === "ついています"
      )
    ).toBe(false);

    // 見[み]においで (startsAfterKanji, nonGlossaryMinPos === 0) and unannotated 食べにおいで / うちにおいで
    expect(
      tokenizeTextWithGlossary("においで", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => t.text === "におい" && Boolean(t.entry)
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("食べにおいで", "JP", lookup).some(
        (t) => t.text === "におい" && Boolean(t.entry)
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("うちにおいで", "JP", lookup).some(
        (t) => t.text === "におい" && Boolean(t.entry)
      )
    ).toBe(false);
    // Genuine の + においで ("by the smell of bread") still matches におい
    expect(
      tokenizeTextWithGlossary("パンのにおいで目が覚めた", "JP", lookup).some(
        (t) => t.text === "におい" && Boolean(t.entry)
      )
    ).toBe(true);

    // Unannotated お金はいりません must not match 入る (はいる), while 部屋にはいりました still matches
    expect(
      tokenizeTextWithGlossary("お金はいりません。", "JP", lookup).some(
        (t) => t.text.startsWith("はいり") && Boolean(t.entry)
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("部屋にはいりました。", "JP", lookup).some(
        (t) => t.text === "はいりました" && Boolean(t.entry)
      )
    ).toBe(true);
  });
});
