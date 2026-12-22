import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import { checkClozeAnswer, matchesSampleAnswerExactly } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import {
  buildReadingWordLookup,
  getFrenchHomographCacheScope,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

const REPO_ROOT = process.cwd();
const EMPTY_KANJI = new Set<string>();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8");
}

function words(text: string): string[] {
  return segmentJpPlainTappableWords(text).map((w) => w.text);
}

function fmt(text: string): string {
  return annotateJapaneseText(text, EMPTY_KANJI, true)
    .map((part) => (part.furigana ? `${part.text}[${part.furigana}]` : part.text))
    .join("");
}

describe("Round 87 audit fixes & user requests", () => {
  describe("Track 3: Dev timer refresh, OS sleep expiry, and bloom sway keyframe", () => {
    it("refreshes paused devTimerStartedAt inside recordStudyTime and allows forced OS sleep expiry", () => {
      const providerSrc = readSrc("src/context/NookProvider.tsx");
      const trackerSrc = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      expect(providerSrc).toContain("devAutoPausedRef.current && prev.settings.devTimerStartedAt");
      expect(providerSrc).toContain("options?: { force?: boolean; awayStartedAtMs?: number }");
      expect(trackerSrc).toContain("DEV_AWAY_TIMEOUT_SECONDS");
      expect(trackerSrc).toContain("expireDevRef.current(prevCloudUserIdRef.current, {");
      expect(trackerSrc).toContain("force: true,");
    });

    it("starts and ends nookBreezeSway at 0deg so bloom unfold transitions smoothly", () => {
      const css = readSrc("src/app/globals.css");
      const match = /@keyframes\s+nookBreezeSway\s*\{([\s\S]*?)\n\}/.exec(css);
      expect(match).not.toBeNull();
      expect(match![1]).toMatch(/0%,\s*100%/);
      expect(match![1]).toContain("rotate(0deg)");
    });
  });

  describe("Track 2: Furigana counters, compound boundaries, and Cloze numeral folding", () => {
    it("renders counter furigana for months, interrogative counters, hours, hundreds/thousands, and compounds", () => {
      expect(fmt("一ヶ月前に引っ越しました。")).toContain("一ヶ月前[いっかげつまえ]");
      expect(fmt("六カ月かかります。")).toContain("六カ月[ろっかげつ]");
      expect(fmt("十ヵ月たちました。")).toContain("十ヵ月[じゅっかげつ]");
      expect(fmt("七か月前")).toContain("七か月前[ななかげつまえ]");
      expect(fmt("何本買いましたか。")).toContain("何本[なんぼん]");
      expect(fmt("何時間かかりますか。")).toContain("何時間[なんじかん]");
      expect(fmt("四時間勉強しました。")).toContain("四時間[よじかん]");
      expect(fmt("七時間寝ました。")).toContain("七時間[しちじかん]");
      expect(fmt("九時間働きました。")).toContain("九時間[くじかん]");
      expect(fmt("四百円です。")).toContain("四百円[よんひゃくえん]");
      expect(fmt("七百円です。")).toContain("七百円[ななひゃくえん]");
      expect(fmt("二千円です。")).toContain("二千円[にせんえん]");
      expect(fmt("八千円です。")).toContain("八千円[はっせんえん]");
    });

    it("keeps single-kanji suffixes attached after digit+counter compounds", () => {
      expect(fmt("2号車に乗ります。")).not.toContain("車[くるま]");
      expect(fmt("1軒家に住んでいます。")).not.toContain("家[いえ]");
      expect(fmt("3年次の授業")).not.toContain("次[つぎ]");
      expect(fmt("100円店で買いました。")).not.toContain("店[みせ]");
      expect(fmt("1個口で送ります。")).not.toContain("口[くち]");
      expect(fmt("5日市へ行きます。")).not.toContain("市[いち]");
      expect(fmt("10回薬を飲みます。")).toContain("薬[くすり]");
    });

    it("matches kanji numerals against digit answers without corrupting 一緒 or 一週間", () => {
      expect(
        checkClozeAnswer({
          userInput: "一緒に七か月べんきょうしました。",
          acceptedAnswers: ["一緒に7か月勉強しました。"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一緒に二個たべました。",
          acceptedAnswers: ["一緒に2個食べました。"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一週間で二個食べました。",
          acceptedAnswers: ["一週間で2個食べました。"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        matchesSampleAnswerExactly({
          userInput: "3カ月勉強しました。",
          sampleAnswer: "3か月勉強しました。",
          language: "JP",
        })
      ).toBe(true);
    });
  });

  describe("Cloze local mistake hints and Class Notes prompt", () => {
    it("gives targeted JP Cloze hints for common conjugation slips without false positives", () => {
      const dictNagara = checkClozeAnswer({
        userInput: "のむながら",
        acceptedAnswers: ["飲みながら", "のみながら"],
        language: "JP",
        answerDisplay: "飲みながら",
        baseVerb: "飲む",
      });
      expect(dictNagara.passed).toBe(false);
      expect(dictNagara.mistakeHint?.en).toMatch(/ます-stem/);
      expect(dictNagara.mistakeHint?.pt).toMatch(/raiz de ます/);

      const masuNagara = checkClozeAnswer({
        userInput: "のみますながら",
        acceptedAnswers: ["飲みながら", "のみながら"],
        language: "JP",
        answerDisplay: "飲みながら",
        baseVerb: "飲む",
      });
      expect(masuNagara.passed).toBe(false);
      expect(masuNagara.mistakeHint?.en).toMatch(/Drop ます/);

      const dictKata = checkClozeAnswer({
        userInput: "いくかた",
        acceptedAnswers: ["行き方", "いきかた"],
        language: "JP",
        answerDisplay: "行き方",
        baseVerb: "行く",
      });
      expect(dictKata.passed).toBe(false);
      expect(dictKata.mistakeHint?.en).toMatch(/ます-stem/);

      const bareDict = checkClozeAnswer({
        userInput: "飲む",
        acceptedAnswers: ["飲んで", "のんで"],
        language: "JP",
        answerDisplay: "飲んで",
        baseVerb: "飲む",
      });
      expect(bareDict.passed).toBe(false);
      expect(bareDict.mistakeHint?.en).toMatch(/dictionary form/i);

      const ichidanSlip = checkClozeAnswer({
        userInput: "たべらない",
        acceptedAnswers: ["食べない", "たべない"],
        language: "JP",
        answerDisplay: "食べない",
        baseVerb: "食べる",
      });
      expect(ichidanSlip.passed).toBe(false);
      expect(ichidanSlip.mistakeHint?.en).toMatch(/ichidan/i);

      const godanSlip = checkClozeAnswer({
        userInput: "かえらない",
        acceptedAnswers: ["変えない", "かえない"],
        language: "JP",
        answerDisplay: "変えない",
        baseVerb: "変える",
      });
      expect(godanSlip.passed).toBe(false);
      expect(godanSlip.mistakeHint?.en).toMatch(/ichidan/i);

      const godanAsIchidan = checkClozeAnswer({
        userInput: "かえて",
        acceptedAnswers: ["帰って", "かえって"],
        language: "JP",
        answerDisplay: "帰って",
        baseVerb: "帰る",
      });
      expect(godanAsIchidan.passed).toBe(false);
      expect(godanAsIchidan.mistakeHint?.en).toMatch(/godan/i);

      const voicing = checkClozeAnswer({
        userInput: "のんて",
        acceptedAnswers: ["飲んで", "のんで"],
        language: "JP",
        answerDisplay: "飲んで",
        baseVerb: "飲む",
      });
      expect(voicing.passed).toBe(false);
      expect(voicing.mistakeHint?.en).toMatch(/voiced/i);

      const missingSokuon = checkClozeAnswer({
        userInput: "かて",
        acceptedAnswers: ["買って", "かって"],
        language: "JP",
        answerDisplay: "買って",
        baseVerb: "買う",
      });
      expect(missingSokuon.passed).toBe(false);
      expect(missingSokuon.mistakeHint?.en).toMatch(/small っ/);

      const unrelated = checkClozeAnswer({
        userInput: "りんご",
        acceptedAnswers: ["飲みながら", "のみながら"],
        language: "JP",
        answerDisplay: "飲みながら",
        baseVerb: "飲む",
      });
      expect(unrelated.passed).toBe(false);
      expect(unrelated.mistakeHint).toBeUndefined();
    });

    it("gives targeted FR Cloze hints for infinitive, reflexive, auxiliary, and participle agreement slips", () => {
      const bareInf = checkClozeAnswer({
        userInput: "aller",
        acceptedAnswers: ["suis allé"],
        language: "FR",
        answerDisplay: "suis allé",
        baseVerb: "aller",
      });
      expect(bareInf.passed).toBe(false);
      expect(bareInf.mistakeHint?.en).toMatch(/infinitive/i);

      const missingRefl = checkClozeAnswer({
        userInput: "lève",
        acceptedAnswers: ["me lève"],
        language: "FR",
        answerDisplay: "me lève",
        baseVerb: "se lever",
      });
      expect(missingRefl.passed).toBe(false);
      expect(missingRefl.mistakeHint?.en).toMatch(/reflexive pronoun/i);

      const wrongAux = checkClozeAnswer({
        userInput: "ai allé",
        acceptedAnswers: ["suis allé"],
        language: "FR",
        answerDisplay: "suis allé",
        baseVerb: "aller",
      });
      expect(wrongAux.passed).toBe(false);
      expect(wrongAux.mistakeHint?.en).toMatch(/être.*avoir/);

      const ppAgreement = checkClozeAnswer({
        userInput: "est allé",
        acceptedAnswers: ["est allée"],
        language: "FR",
        answerDisplay: "est allée",
        baseVerb: "aller",
      });
      expect(ppAgreement.passed).toBe(false);
      expect(ppAgreement.mistakeHint?.en).toMatch(/past participle agreement/i);

      const ppAgreementS = checkClozeAnswer({
        userInput: "a pris",
        acceptedAnswers: ["a prise"],
        language: "FR",
        answerDisplay: "a prise",
        baseVerb: "prendre",
      });
      expect(ppAgreementS.passed).toBe(false);
      expect(ppAgreementS.mistakeHint?.en).toMatch(/past participle agreement/i);

      const unrelatedFr = checkClozeAnswer({
        userInput: "bonjour",
        acceptedAnswers: ["suis allé"],
        language: "FR",
        answerDisplay: "suis allé",
        baseVerb: "aller",
      });
      expect(unrelatedFr.passed).toBe(false);
      expect(unrelatedFr.mistakeHint).toBeUndefined();
    });

    it("tightens Class Notes Cloze extraction prompt in openrouter.ts", () => {
      const openrouterSrc = readSrc("src/lib/ai/openrouter.ts");
      expect(openrouterSrc).toContain(
        "Keep `explanation` to 1 concise sentence focused strictly on how to form the blanked-out answer"
      );
    });
  });

  describe("Study UI: Guided Kanji feedback and desktop-only Enter shortcuts", () => {
    it("shows feedback in Guided KanjiCanvas instead of skipping directly to the next card", () => {
      const canvasSrc = readSrc("src/components/study/KanjiCanvas.tsx");
      expect(canvasSrc).toContain('const usedGuidedOnFirstGrade = isFirstGrade && mode === "guided";');
      expect(canvasSrc).toContain('if (isFirstGrade) setGradedResult(usedGuidedOnFirstGrade ? "wrong" : "right");');
      expect(canvasSrc).toContain("Match: Stroke order and direction verified.");
      expect(canvasSrc).toContain("Guided: Marked for review.");
      expect(canvasSrc).toContain("Guiado: Marcado para revisão.");
    });

    it("guards Cloze and global Enter shortcuts against touch pointer devices and wires mistakeHint", () => {
      const studySrc = readSrc("src/components/study/StudyStream.tsx");
      const lessonSrc = readSrc("src/components/lessons/LessonPracticeDeck.tsx");
      expect(studySrc).toContain('window.matchMedia("(pointer: coarse)")');
      expect(studySrc).toContain("if (isTouchPointerDevice()) return;");
      expect(studySrc).toContain("!isTouchPointerDevice()");
      expect(studySrc).toContain("mistakeHint={evalResult.mistakeHint}");
      expect(lessonSrc).toContain('window.matchMedia("(pointer: coarse)")');
      expect(lessonSrc).toContain("!isTouchPointerDevice()");
      expect(lessonSrc).toContain("mistakeHint={evalResult.mistakeHint}");
    });
  });

  describe("Track 7: French chat lookup, topic language detection, and Japanese segmentation", () => {
    it("classifies leur after clitic hosts (including le leur) as verb context, not nominal", () => {
      expect(getFrenchHomographCacheScope("montre", "Je leur ")).toBe("verb:leur");
      expect(getFrenchHomographCacheScope("montre", "Je le leur ")).toBe("verb:leur");
      expect(getFrenchHomographCacheScope("montre", "Je ne le leur ")).toBe("verb:leur");
      expect(getFrenchHomographCacheScope("montre", "Dans leur ")).toBe("nom:leur");
    });

    it("avoids misclassifying EN/PT custom chat topics as French", () => {
      expect(detectCustomChatLanguage("My son loves cuisine", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("A lecture about a voyage", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Copo d’água e hábitos saudáveis", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Jamais esquecerei", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Parler de mes vacances", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("L'été dernier", "JP")).toBe("FR");
    });

    it("guards ChatPracticePanel French determiner gender before vowels and non-reflexive me/te", () => {
      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("!/^[aeiouyàâäéèêëîïôöùûüœæh]/i.test(frScopeWord)");
      expect(chatSrc).toContain('lastFrSubj === "je" || lastFrSubj === "j"');
      expect(chatSrc).toContain('lastFrSubj === "tu"');
    });

    it("merges pure-kana verb conjugations completely", () => {
      expect(words("おぼえた")).toEqual(["おぼえた"]);
      expect(words("おぼえている")).toEqual(["おぼえている"]);
      expect(words("おぼえていなかった")).toEqual(["おぼえていなかった"]);
      expect(words("おぼえなかった")).toEqual(["おぼえなかった"]);
      expect(words("はじまっている")).toEqual(["はじまっている"]);
      expect(words("はじまっていなかった")).toEqual(["はじまっていなかった"]);
      expect(words("はじまらなかった")).toEqual(["はじまらなかった"]);
      expect(words("おわっている")).toEqual(["おわっている"]);
      expect(words("おわっていなかった")).toEqual(["おわっていなかった"]);
      expect(words("こまっている")).toEqual(["こまっている"]);
      expect(words("こまっていなかった")).toEqual(["こまっていなかった"]);
      expect(words("こまらなかった")).toEqual(["こまらなかった"]);
      expect(words("みつけている")).toEqual(["みつけている"]);
      expect(words("みつけていなかった")).toEqual(["みつけていなかった"]);
      expect(words("みつけられた")).toEqual(["みつけられた"]);
      expect(words("わすれなかった")).toEqual(["わすれなかった"]);
      expect(words("わすれていなかった")).toEqual(["わすれていなかった"]);
    });

    it("keeps ちゃんと intact after conjunctions, demonstratives, nouns, and pronouns while preserving diminutive names", () => {
      expect(words("あめちゃんと三匹")).toContain("あめちゃん");
      expect(words("めいちゃんと遊ぶ")).toContain("めいちゃん");
      for (const sentence of [
        "しかしちゃんとやった",
        "けどちゃんと見た",
        "ならちゃんと寝て",
        "これちゃんと読んで",
        "宿題ちゃんとやった",
        "彼女ちゃんと来た",
        "ご飯ちゃんと食べた",
      ]) {
        const w = words(sentence);
        expect(w).toContain("ちゃんと");
        expect(w.some((tok) => tok.endsWith("ちゃん"))).toBe(false);
      }
    });

    it("handles built-in story kana splits (ぼうやは, つめています, もれていなかった, rainy-cat Ch. 1-2)", () => {
      expect(words("ぼうやは元気です")).toContain("ぼうや");
      expect(words("つめています")).toEqual(["つめています"]);
      expect(words("わいています")).toEqual(["わいています"]);
      expect(words("もれていなかった")).toEqual(["もれていなかった"]);
      const ch2 = words("まえあしをタオルでふいてから");
      expect(ch2).toContain("まえあし");
      expect(ch2).toContain("ふいて");
      const ch1 = words("ぬれて、ちいさくまるくなっていました");
      expect(ch1).toContain("ぬれて");
      expect(ch1).toContain("ちいさく");
      expect(ch1).toContain("まるく");
    });

    it("merges たよ/たね splits and single-kanji godan -su past forms, and does not swallow が in JP_VERB_TAIL_RE", () => {
      expect(words("消したね")).toEqual(["消した"]);
      expect(words("話したよ")).toEqual(["話した"]);
      for (const verb of [
        "話した",
        "消した",
        "渡した",
        "探した",
        "貸した",
        "返した",
        "戻した",
        "直した",
        "壊した",
        "出した",
      ]) {
        expect(words(verb)).toEqual([verb]);
      }
      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "書く", reading: "かく", meaning: "to write" }],
        allItems: [],
      });
      const tokens = tokenizeTextWithGlossary("書[か]かされていましたが、やめた。", "JP", lookup);
      const texts = tokens.map((t) => t.text);
      expect(texts).not.toContain("書[か]かされていましたが");
      expect(texts.some((t) => t.includes("かされていました"))).toBe(true);
    });
  });
});
