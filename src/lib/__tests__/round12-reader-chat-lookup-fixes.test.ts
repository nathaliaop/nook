import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { extractInlineFuriganaReading } from "@/lib/chat-word-segments";
import {
  buildReadingWordLookup,
  JP_PLAIN_TAPPABLE_WORD_RE,
  lookupJpKanjiDefinition,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

describe("Round 12 Batch B: chat furigana hints, JP kana noun-stem & tokenizer fixes, compound verb forms, and plain-text particle boundaries", () => {
  it("extracts full kana readings from okurigana and multi-ruby chat segments", () => {
    expect(extractInlineFuriganaReading("辛[つら]い")).toBe("つらい");
    expect(extractInlineFuriganaReading("開[あ]く")).toBe("あく");
    expect(extractInlineFuriganaReading("十[じゅっ]分[ぷん]")).toBe("じゅっぷん");
    expect(extractInlineFuriganaReading("人[ひと]気[け]")).toBe("ひとけ");
    expect(extractInlineFuriganaReading("人気[にんき]")).toBe("にんき");
    expect(extractInlineFuriganaReading("学校")).toBeUndefined();
    expect(extractInlineFuriganaReading("見[み]本")).toBeUndefined();
  });

  it("does not register bogus verb/i-adj kana stems for pure-kanji nouns and gives pure-hiragana verbs priority", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    // Pure-kanji nouns ending in い-readings (子弟 してい, 時計 とけい, 姉妹 しまい, お礼 おれい)
    // must never register bogus i-adjective kana stems.
    const allRegisteredEntries = Array.from(lookup.jpConjugatedByFirstChar.values()).flat();
    for (const badNoun of ["子弟", "時計", "姉妹", "お礼", "先生", "関係"]) {
      expect(
        allRegisteredEntries.some((s) => s.entry.word === badNoun)
      ).toBe(false);
    }

    // Pure-hiragana しまう takes stem priority over 閉まる (しまる)
    const shimattaTokens = tokenizeTextWithGlossary("しまって", "JP", lookup);
    const shimattaHit = shimattaTokens.find((t) => t.entry);
    if (shimattaHit) {
      expect(shimattaHit.entry?.word).not.toBe("閉まる");
    }
  });

  it("resolves passive, continuative, and conditional forms of 思い出す without collapsing to noun 思い出", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    const passive = "昔のことを思い出されました。";
    const passiveStart = passive.indexOf("思");
    expect(
      lookupJpKanjiDefinition("思", passive.slice(passiveStart + 1), lookup, {
        plainSentence: passive,
        start: passiveStart,
        end: passiveStart + 1,
        furigana: "おも",
      })?.word
    ).toBe("思い出す");

    const cont = "ふとその日を思い出し、笑った。";
    const contStart = cont.indexOf("思");
    expect(
      lookupJpKanjiDefinition("思", cont.slice(contStart + 1), lookup, {
        plainSentence: cont,
        start: contStart,
        end: contStart + 1,
        furigana: "おも",
      })?.word
    ).toBe("思い出す");

    const cond = "思い出せば、懐かしい。";
    expect(
      lookupJpKanjiDefinition("思", cond.slice(1), lookup, {
        plainSentence: cond,
        start: 0,
        end: 1,
        furigana: "おも",
      })?.word
    ).toBe("思い出す");

    // Genuine noun 思い出 before punctuation/particles still resolves to 思い出
    const noun = "大切な思い出、忘れない。";
    const nounStart = noun.indexOf("思");
    expect(
      lookupJpKanjiDefinition("思", noun.slice(nounStart + 1), lookup, {
        plainSentence: noun,
        start: nounStart,
        end: nounStart + 1,
        furigana: "おも",
      })?.word
    ).toBe("思い出");
  });

  it("avoids residual JP kana false matches (んで okurigana, 〜てくる, あのうなぎ, おしまいです, つかないよう, 食べにおいで, お金はいりません)", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    // 読[よ]んでいました — んで okurigana stays plain text
    expect(
      tokenizeTextWithGlossary("んでいました。", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => Boolean(t.entry)
      )
    ).toBe(false);

    // 持[も]ってきました — 〜てくる aux skipped as plain text
    expect(
      tokenizeTextWithGlossary("ってきました。", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => Boolean(t.entry)
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("歩いてきました。", "JP", lookup).some(
        (t) => t.text.startsWith("き") && Boolean(t.entry)
      )
    ).toBe(false);

    // あのうなぎ must not highlight あのう ("um")
    expect(
      tokenizeTextWithGlossary("あのうなぎ", "JP", lookup).some((t) => t.text === "あのう")
    ).toBe(false);

    // おしまいです must not match しまい + で
    expect(
      tokenizeTextWithGlossary("おしまいです。", "JP", lookup).some(
        (t) => t.text.includes("しまいで") && Boolean(t.entry)
      )
    ).toBe(false);

    // つかないよう must not match かない + よう
    expect(
      tokenizeTextWithGlossary("つかないように", "JP", lookup).some(
        (t) => t.text === "かないよう" && Boolean(t.entry)
      )
    ).toBe(false);

    // 食[た]べにおいで must not match におい ("smell"), while 花[はな]のにおいです still matches
    expect(
      tokenizeTextWithGlossary("べにおいで", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => t.text === "におい" && Boolean(t.entry)
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("のにおいです", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => t.text === "におい" && Boolean(t.entry)
      )
    ).toBe(true);

    // お金[かね]はいりません must not match 入る (はいる), while 部屋[へや]にはいりました still matches
    expect(
      tokenizeTextWithGlossary("はいりません。", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => t.text.startsWith("はいり") && Boolean(t.entry)
      )
    ).toBe(false);
    expect(
      tokenizeTextWithGlossary("にはいりました。", "JP", lookup, { startsAfterKanji: true }).some(
        (t) => t.text === "はいりました" && Boolean(t.entry)
      )
    ).toBe(true);
  });

  it("segments unannotated JP plain text without swallowing trailing particles", () => {
    const extractWords = (s: string) => Array.from(s.matchAll(JP_PLAIN_TAPPABLE_WORD_RE), (m) => m[1]);

    expect(extractWords("猫が机の上で寝ています。")).toEqual([
      "猫",
      "机",
      "上",
      "寝ています",
    ]);
    expect(extractWords("今日はいい天気です。友達と図書館へ行きました。")).toEqual([
      "今日",
      "いい",
      "天気",
      "友達",
      "図書館",
      "行きました",
    ]);
    expect(extractWords("本を読んでいます。")).toEqual(["本", "読んでいます"]);
  });
});
