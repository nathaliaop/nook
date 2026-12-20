import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import { KANJI_GEOMETRIES, validateKanjiFreestyle } from "@/lib/kanjivg";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

const root = join(__dirname, "..", "..", "..");
const readSrc = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Round 85 audit fixes and Both-language Desk/Nav updates", () => {
  describe("Track 2: KanjiVG non-adjacent swaps and hookless strokes", () => {
    const CANVAS = 300;
    const draw = (k: string) =>
      KANJI_GEOMETRIES[k].strokes.map((s) =>
        s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
      );

    it("rejects non-adjacent swapped parallel strokes with an order diagnosis", () => {
      const sei = draw("生");
      [sei[1], sei[3]] = [sei[3], sei[1]];
      const res = validateKanjiFreestyle("生", sei, CANVAS);
      expect(res.passed).toBe(false);
      expect(res.reason).toBe("Order: Drew stroke 4 before stroke 2.");

      const kuruma = draw("車");
      [kuruma[0], kuruma[3]] = [kuruma[3], kuruma[0]];
      expect(validateKanjiFreestyle("車", kuruma, CANVAS).passed).toBe(false);

      const gaku = draw("学");
      [gaku[0], gaku[3]] = [gaku[3], gaku[0]];
      expect(validateKanjiFreestyle("学", gaku, CANVAS).passed).toBe(false);
    });

    it("accepts clean hookless strokes and tiny tip jitter without breaking corner checks", () => {
      const matsu = draw("待");
      const matsuNudged = matsu.map((st, idx) =>
        idx === 7
          ? st.map((p, pi) => (pi === st.length - 1 ? { x: p.x + 0.9, y: p.y + 0.3 } : p))
          : st
      );
      expect(validateKanjiFreestyle("待", matsuNudged, CANVAS).passed).toBe(true);

      const matsuNoHook = matsu.map((st, idx) => (idx === 7 ? st.slice(0, -1) : st));
      expect(validateKanjiFreestyle("待", matsuNoHook, CANVAS).passed).toBe(true);

      for (const [k, strokeIdx] of [
        ["時", 8],
        ["寺", 4],
        ["家", 2],
        ["空", 2],
        ["行", 5],
      ] as const) {
        const s = draw(k).map((st, idx) => (idx === strokeIdx ? st.slice(0, -1) : st));
        expect(validateKanjiFreestyle(k, s, CANVAS).passed).toBe(true);
      }

      // True corner stroke (口 stroke 2: ┐) still rejects a straight diagonal slash
      const kuchi = draw("口");
      const s2 = kuchi[1];
      const slash = [s2[0], s2[s2.length - 1]];
      expect(validateKanjiFreestyle("口", [kuchi[0], slash, kuchi[2]], CANVAS).passed).toBe(false);
    });
  });

  describe("Track 2: digit-counter verb furigana, ヶ reading fold, and kana+kanji counters", () => {
    it("annotates verb kanji following digit counters", () => {
      const s1 = annotateJapaneseText("日本に5年住んでいます。", new Set(), true);
      expect(s1.find((seg) => seg.text === "住")?.furigana).toBe("す");

      const s2 = annotateJapaneseText("りんごを2、3個買いました。", new Set(), true);
      expect(s2.find((seg) => seg.text === "買")?.furigana).toBe("か");
    });

    it("accepts Counter Cloze full-sentence answers with kana verbs, ヶ月, and kanji numerals", () => {
      expect(
        checkClozeAnswer({
          userInput: "りんごを7個かいました。",
          acceptedAnswers: ["ななこ", "7個"],
          language: "JP",
          before: "りんごを",
          after: "買いました。",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "にほんごを7ヶ月べんきょうしました。",
          acceptedAnswers: ["ななかげつ", "7か月"],
          language: "JP",
          before: "日本語を",
          after: "勉強しました。",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "一ヶ月",
          acceptedAnswers: ["いっかげつ"],
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "ちいさいはこが六個あります。",
          acceptedAnswers: ["ろっこ", "6個"],
          language: "JP",
          before: "小さい箱が",
          after: "あります。",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "にほんごを七か月べんきょうしました。",
          acceptedAnswers: ["ななかげつ", "7か月"],
          language: "JP",
          before: "日本語を",
          after: "勉強しました。",
        }).passed
      ).toBe(true);

      // Wrong numbers stay rejected
      expect(
        checkClozeAnswer({
          userInput: "ちいさいはこが七個あります。",
          acceptedAnswers: ["ろっこ", "6個"],
          language: "JP",
          before: "小さい箱が",
          after: "あります。",
        }).passed
      ).toBe(false);
    });
  });

  describe("Track 7: JP segmentation regressions and built-in story splits", () => {
    const words = (text: string, options?: { leadingKanji?: string; precededByTeDe?: boolean }) =>
      segmentJpPlainTappableWords(text, options).map((s) => s.text);

    it("keeps ちゃんと separate after adverbs and time nouns while preserving name+ちゃん", () => {
      expect(words("毎日ちゃんと勉強しています。")).toEqual(["毎日", "ちゃんと", "勉強"]);
      expect(words("もっとちゃんと見てください。")).toContain("ちゃんと");
      expect(words("もっとちゃんと見てください。")).not.toContain("もっとちゃん");
      expect(words("いつもちゃんと寝ていますか？")).not.toContain("いつもちゃん");
      expect(words("本当にちゃんと聞いた。")).not.toContain("本当にちゃん");
      expect(words("あめちゃんと三匹")).toContain("あめちゃん");
    });

    it("does not fuse particles after digits/symbols and keeps おこのみ intact", () => {
      expect(words("100はかわいい。")).toEqual(["かわいい"]);
      expect(words("50%はちょっと高い。")).toEqual(["ちょっと", "高い"]);
      expect(words("10かそれ以上です。")).toEqual(["それ", "以上"]);
      expect(words("304はこの階です。")).toEqual(["この", "階"]);
      expect(words("……はこの町の名物です。")).not.toContain("はこ");
      expect(words("おこのみ焼きを食べた。")).toContain("おこのみ");
      expect(words("おこのみ焼きを食べた。")).not.toContain("おこ");
      expect(words("おこのみでどうぞ。")).toContain("おこのみ");
    });

    it("merges progressive 気付いています / 気付いていた forms", () => {
      expect(words("気付いていた。")).toEqual(["気付いていた"]);
      expect(words("気付いています。")).toEqual(["気付いています"]);
      expect(words("気付いていました。")).toEqual(["気付いていました"]);
      expect(words("気付いていない。")).toEqual(["気付いていない"]);
      expect(words("気付いていません。")).toEqual(["気付いていません"]);
      expect(words("気付いていなかった。")).toEqual(["気付いていなかった"]);
    });

    it("keeps built-in story words whole so tapping never queries unrelated words", () => {
      expect(words("そのねこのことを")).toContain("ねこ");
      expect(words("そのねこのことを")).not.toContain("この");
      expect(words("ねこの新しい", { leadingKanji: "子" })).toContain("ねこ");
      expect(words("からん、と")).toContain("からん");
      expect(words("ころんと落ちて")).toContain("ころん");
      expect(words("こんだ急行")).toContain("こんだ");
      expect(words("すいた車両")).toContain("すいた");
      expect(words("おなかもすいて")).toContain("すいて");
      expect(words("道がわかりません。")).toContain("わかりません");
      expect(words("一つだけあいていました。")).toContain("あいていました");
      expect(words("「さらっ」という音")).toContain("さらっ");
      expect(words("表紙がついた")).toContain("ついた");
      expect(words("息をついていました。")).toContain("ついていました");
      expect(words("ぬいてちょうだい！")).toContain("ぬいて");
      expect(words("町にともるあたたかい")).toContain("ともる");
      expect(words("うなぎをつかもうとした")).toContain("つかもう");
      expect(words("連れてまいれ」。")).toContain("まいれ");
      expect(words("よしずや黒い")).toContain("よしず");
      expect(words("一匹もいやしない」と")).toContain("いやしない");
    });
  });

  describe("UI updates: TopNav, Settings, Garden Roots, Desk Chat & Essays", () => {
    it("TopNav removes the language switcher and keeps the Ask label visible on mobile", () => {
      const topNav = readSrc("src/components/TopNav.tsx");
      expect(topNav).toContain(
        '<span>{locale === "pt" ? t.common.ask : t.study.askNookTitle}</span>'
      );
      expect(topNav).not.toContain("setLangFilter");
      expect(topNav).not.toContain("showAllLang");
    });

    it("Settings removes showAllLang while keeping Interface language and Study languages", () => {
      const settings = readSrc("src/app/settings/page.tsx");
      expect(settings).not.toContain("showAllLang");
      expect(settings).toContain("t.settings.interfaceLanguage");
      expect(settings).toContain("setStudyLanguages");
    });

    it("GardenCardStats hides masteryHorizon outside All for multilingual learners", () => {
      const garden = readSrc("src/components/garden/GardenCardStats.tsx");
      expect(garden).toContain(
        "studiedLanguages.length > 1 && effectiveTextbookLangFilter !== \"ALL\""
      );
    });

    it("EssaysPanel puts JP|FR and Another prompt inside the card and right-aligns submit", () => {
      const essays = readSrc("src/components/desk/EssaysPanel.tsx");
      expect(essays).toContain("selectedEssayLang");
      expect(essays).toContain("ml-auto rounded-xl bg-[var(--nook-accent)]");
    });

    it("ChatPracticePanel separates French reflexive/nominal contexts and supports Both-language mix", () => {
      const chat = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chat).toContain("isFrReflexiveCtx");
      expect(chat).toContain("isFrNominalCtx");
      expect(chat).toContain("ma|ta|sa|quelle");
      expect(chat).toContain("languageFilter: LanguageFilter");
      expect(chat).toContain("unlockedBoundaries: Record<Language, string>");
    });
  });
});
