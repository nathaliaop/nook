import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { FR_GRADED_READINGS } from "@/data/graded-reading";
import {
  buildReadingWordLookup,
  jpReadingMatchesFurigana,
  lookupJpKanjiDefinition,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

describe("Round 11 Batch B: JP conjugated/okurigana furigana checks, 〜て full-token aux skip, post-kanji okurigana guard, and FR nominal determiner guard", () => {
  const fullJpLookup = buildReadingWordLookup({
    language: "JP",
    glossary: [],
    allItems: SEED_STUDY_ITEMS,
  });

  it("validates inline furigana on conjugated JP kanji verbs and okurigana spans, and handles irregular 行く -> 行っ", () => {
    // 上[うえ]で must NOT match 上る (のぼる: to climb) — resolves to 上 (うえ)
    const ueHit = lookupJpKanjiDefinition("上", "で寝ています。", fullJpLookup, {
      plainSentence: "机の上で寝ています。",
      start: 2,
      end: 3,
      furigana: "うえ",
    });
    expect(ueHit?.word).not.toBe("上る");
    expect(ueHit?.word).toBe("上");

    // 行[い]って / 行[い]った must match 行く / 行きます, NOT 行う (おこなう)
    const itteHit = lookupJpKanjiDefinition("行", "っておくれ。", fullJpLookup, {
      plainSentence: "町へ行っておくれ。",
      start: 2,
      end: 3,
      furigana: "い",
    });
    expect(itteHit?.word).not.toBe("行う");
    expect(itteHit?.word).not.toBe("行います");
    expect(itteHit?.reading?.startsWith("い")).toBe(true);

    // 降[お]りる / 降[お]りた must NOT match 降る (ふる: rain falling)
    const oriruHit = lookupJpKanjiDefinition("降", "りた。", fullJpLookup, {
      plainSentence: "電車を降りた。",
      start: 3,
      end: 4,
      furigana: "お",
    });
    expect(oriruHit?.word).not.toBe("降る");
    expect(oriruHit?.word).not.toBe("降ります");

    // 通[とお]った must NOT match 通う (かよう: commute)
    const toottaHit = lookupJpKanjiDefinition("通", "った。", fullJpLookup, {
      plainSentence: "門を通った。",
      start: 2,
      end: 3,
      furigana: "とお",
    });
    expect(toottaHit?.word).not.toBe("通う");
    expect(toottaHit?.word).not.toBe("通います");

    // 入[はい]れる must NOT match 入れる (いれる: to put in)
    const haireruHit = lookupJpKanjiDefinition("入", "れる。", fullJpLookup, {
      plainSentence: "ここに入れる。",
      start: 3,
      end: 4,
      furigana: "はい",
    });
    expect(haireruHit?.word).not.toBe("入れる");
    expect(haireruHit?.word).not.toBe("入れます");

    // 下[お]りろ must NOT match 下り (くだり: outbound train)
    const oriroHit = lookupJpKanjiDefinition("下", "りろ。", fullJpLookup, {
      plainSentence: "早く下りろ。",
      start: 2,
      end: 3,
      furigana: "お",
    });
    expect(oriroHit?.word).not.toBe("下り");
  });

  it("skips full 〜て auxiliary spans, passive/ambiguous stems, non-verb あのう, かわいそう, and post-kanji okurigana", () => {
    const plainCases: Array<{
      text: string;
      startsAfterKanji?: boolean;
      forbiddenWords: string[];
    }> = [
      { text: "おくれてしまいました。", forbiddenWords: ["参る", "参ります", "閉まる", "閉まります"] },
      { text: "おちてしまいます。", forbiddenWords: ["参る", "参ります"] },
      { text: "満ちあふれておりました。", forbiddenWords: ["降りる", "降ります"] },
      { text: "あたっております。", forbiddenWords: ["降りる", "降ります"] },
      { text: "ていたそうです。", forbiddenWords: ["痛い"] },
      { text: "われていない。", startsAfterKanji: true, forbiddenWords: ["割れる", "割れます"] },
      { text: "われています。", startsAfterKanji: true, forbiddenWords: ["割れる", "割れます"] },
      { text: "かわいそうに。", forbiddenWords: ["かわいい", "可愛い"] },
      { text: "またあのいたずらぎつねが", forbiddenWords: ["あのう"] },
      { text: "ぬいてちょうだい！", forbiddenWords: ["手帳"] },
      { text: "までしかないはず", forbiddenWords: ["しかる", "叱る", "しかります"] },
      { text: "つけました。", startsAfterKanji: true, forbiddenWords: ["つける", "つけます"] },
      { text: "つかりました。", startsAfterKanji: true, forbiddenWords: ["借りる", "借ります"] },
      { text: "しかった。", startsAfterKanji: true, forbiddenWords: ["しかる", "叱る", "しかります"] },
      { text: "かぶよう", startsAfterKanji: true, forbiddenWords: ["かぶる", "かぶります"] },
    ];

    for (const { text, startsAfterKanji, forbiddenWords } of plainCases) {
      const tokens = tokenizeTextWithGlossary(text, "JP", fullJpLookup, { startsAfterKanji });
      const matchedWords = tokens.filter((t) => t.entry).map((t) => t.entry!.word);
      for (const bad of forbiddenWords) {
        expect(matchedWords, `Unexpected match ${bad} inside "${text}"`).not.toContain(bad);
      }
    }

    // Exported jpReadingMatchesFurigana rejects Chat homograph 方[ほう] vs 方[かた]
    expect(jpReadingMatchesFurigana("かた", "ほう")).toBe(false);
    expect(jpReadingMatchesFurigana("かた", "かた")).toBe(true);
  });

  it("does not match French glossary verb stems like nuire onto nouns preceded by nominal determiners like la nuit", () => {
    const phare = FR_GRADED_READINGS.find((r) => r.id === "fr-orig-phare-bretagne");
    expect(phare).toBeDefined();
    const ch1 = phare!.chapters[1];
    const frLookup = buildReadingWordLookup({
      language: "FR",
      glossary: ch1.glossary,
      allItems: [],
    });

    const tokens = tokenizeTextWithGlossary(
      "Dès que le faisceau doré traverse le brouillard d’argent, la nuit semble soudain s’ouvrir.",
      "FR",
      frLookup
    );
    expect(tokens.some((tok) => tok.text === "nuit" && tok.entry?.word === "nuire")).toBe(false);

    // Direct object clitic after subject pronoun ("il la guette") still matches the glossary verb
    const guetterLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [{ word: "guetter", meaning: "to watch for" }],
      allItems: [],
    });
    const cliticTokens = tokenizeTextWithGlossary("Il la guette depuis la fenêtre.", "FR", guetterLookup);
    expect(cliticTokens.some((tok) => tok.text === "guette" && tok.entry?.word === "guetter")).toBe(
      true
    );
  });
});
