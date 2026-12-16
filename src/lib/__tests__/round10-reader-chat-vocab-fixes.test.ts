import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { segmentWordWithReading } from "@/lib/furigana";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

describe("Round 10 Batch C: JP reader kanji furigana/affix lookup, inline kana auxiliary tokenizer, and seed vocab furigana alignment", () => {
  const fullJpLookup = buildReadingWordLookup({
    language: "JP",
    glossary: [],
    allItems: SEED_STUDY_ITEMS,
  });

  it("does not shadow standalone JP words with bound 〜 affix/counter cards and checks inline furigana on homographs", () => {
    // Bound suffix cards like 〜人, 〜足, 〜回, 〜年 must not shadow bare kanji keys
    expect(fullJpLookup.exactMap.get("人")?.word).toBe("人");
    expect(fullJpLookup.exactMap.get("足")?.word).toBe("足");
    expect(fullJpLookup.exactMap.get("回")?.word ?? "").not.toMatch(/^[〜～]/);
    expect(fullJpLookup.exactMap.get("年")?.word ?? "").not.toMatch(/^[〜～]/);

    // Homographs whose inline furigana contradicts non-glossary catalog reading defer to contextual lookup
    const juppunSentence = "十分待ってください。";
    expect(
      lookupJpKanjiDefinition("十分", "待ってください。", fullJpLookup, {
        plainSentence: juppunSentence,
        start: 0,
        end: 2,
        furigana: "じゅっぷん",
      })
    ).toBeUndefined();
    expect(
      lookupJpKanjiDefinition("十分", "待ってください。", fullJpLookup, {
        plainSentence: juppunSentence,
        start: 0,
        end: 2,
        furigana: "じゅうぶん",
      })?.word
    ).toBe("十分");

    const hitokeSentence = "人気がない駅でした。";
    expect(
      lookupJpKanjiDefinition("人気", "がない駅でした。", fullJpLookup, {
        plainSentence: hitokeSentence,
        start: 0,
        end: 2,
        furigana: "ひとけ",
      })
    ).toBeUndefined();

    // Verb stem furigana mismatch (空[あ]けて vs 空[そら]) must not return noun "sky"
    const aketeSentence = "窓を空けてください。";
    const aketeHit = lookupJpKanjiDefinition("空", "けてください。", fullJpLookup, {
      plainSentence: aketeSentence,
      start: 2,
      end: 3,
      furigana: "あ",
    });
    expect(aketeHit?.meaning.toLowerCase() ?? "").not.toContain("sky");

    // Initial-kana rendaku voicing still matches the true noun (箱[ばこ] -> 箱[はこ])
    const hakoLookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: [
        {
          id: "v-hako",
          unitId: "mnn-10",
          language: "JP",
          exerciseType: "vocab",
          isQuickEligible: true,
          payload: {
            word: "箱",
            reading: "はこ",
            meaning: "box",
            contextSentence: "",
            exampleSentence: "",
            exampleEnglish: "",
          },
        },
      ],
    });
    expect(
      lookupJpKanjiDefinition("箱", "です", hakoLookup, {
        plainSentence: "箱です",
        start: 0,
        end: 1,
        furigana: "ばこ",
      })?.meaning
    ).toBe("box");
  });

  it("does not split JP verb endings or 〜て auxiliaries mid-word in tokenizeTextWithGlossary", () => {
    const cases: Array<{ text: string; forbiddenWords: string[] }> = [
      { text: "しているところです。", forbiddenWords: ["子弟"] },
      { text: "かぜをひいてしまった。", forbiddenWords: ["閉まる", "閉まります"] },
      { text: "はいっていきました。", forbiddenWords: ["生きる", "生きます"] },
      { text: "ましょうか。", forbiddenWords: ["小"] },
      { text: "ことじゃないか！", forbiddenWords: ["内科"] },
      { text: "だろうかと思います。", forbiddenWords: ["廊下"] },
      { text: "ねぼうしてしまい", forbiddenWords: ["姉妹"] },
      { text: "われることがあります。", forbiddenWords: ["割れる", "割れます"] },
      { text: "きもちよさそうに", forbiddenWords: ["誘う", "誘います"] },
    ];

    for (const { text, forbiddenWords } of cases) {
      const tokens = tokenizeTextWithGlossary(text, "JP", fullJpLookup);
      const matchedWords = tokens.filter((t) => t.entry).map((t) => t.entry!.word);
      for (const bad of forbiddenWords) {
        expect(matchedWords, `Unexpected match ${bad} inside "${text}"`).not.toContain(bad);
      }
    }
  });

  it("aligns furigana per kanji run on the 6 fixed MNN vocab phrases with punctuation/brackets", () => {
    const targetIds = [
      "mnn-8-v-seven-samurai-classi-60",
      "mnn-39-v-humble-visit-go-2ed",
      "mnn-41-v-best-wishes-happiness-2ed",
      "mnn-44-v-mnn-44-v-otsukaresama-deshita-2ed",
      "mnn-46-v-mnn-46-v-moushiwake-arimasen-2ed",
      "mnn-50-v-mnn-50-v-ogenkide-irasshaimasuka-2ed",
    ];
    for (const id of targetIds) {
      const item = SEED_STUDY_ITEMS.find((it) => it.id === id);
      expect(item, `Missing seed item ${id}`).toBeDefined();
      const payload = item!.payload as { word: string; reading: string };
      const segs = segmentWordWithReading(payload.word, payload.reading, new Set(), undefined, true);
      // Clean alignment produces multiple segments (never wraps the whole phrase with punctuation in 1 ruby)
      expect(segs.length, `Whole-phrase fallback on ${id}`).toBeGreaterThan(1);
      expect(
        segs.some((s) => s.furigana && /[。「」[\]]/.test(s.text)),
        `Punctuation wrapped inside ruby on ${id}`
      ).toBe(false);
    }
  });
});
