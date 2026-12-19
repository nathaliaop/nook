import { describe, expect, it } from "vitest";
import { reconcileDailyNewCardsAfterUndo } from "@/context/NookProvider";
import { detectArticleLanguage, extractArticleFromHtml } from "@/lib/article-extract";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import { createSavedWordSearchMatcher } from "@/lib/saved-words";
import { parseTimedTextXml } from "@/lib/youtube-captions";

describe("Round 74a audit fixes", () => {
  describe("Track 2: formation-drill inline ruby projection, saved-words alphanumeric romaji, minor-slips leading apostrophes", () => {
    it("accepts mixed kanji/kana JP full-sentence Cloze answers and detects particle hints with inline ruby annotations", () => {
      expect(
        checkClozeAnswer({
          userInput: "薔薇をかいます。",
          acceptedAnswers: ["買います"],
          before: "薔薇[ばら]を",
          after: "。",
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "薔薇を買います。",
          acceptedAnswers: ["かいます"],
          before: "薔薇[ばら]を",
          after: "。",
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "あかい薔薇を買う。",
          acceptedAnswers: ["赤い"],
          before: "",
          after: "薔薇[ばら]を買う。",
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "開いたみせで買う。",
          acceptedAnswers: ["店"],
          before: "開[ひら]いた",
          after: "で買う。",
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "赤い薔薇をかいます。",
          acceptedAnswers: ["薔薇[ばら]"],
          before: "赤い",
          after: "を買います。",
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "薔薇おかいます。",
          acceptedAnswers: ["買います"],
          before: "薔薇[ばら]を",
          after: "。",
          language: "JP",
        })
      ).toEqual({
        passed: false,
        particleTypingHint: { expectedParticle: "を", romajiKey: "wo" },
      });

      // Unrelated compound containing an inline-ruby kanji must not be corrupted
      expect(
        checkClozeAnswer({
          userInput: "開始みせで買う。",
          acceptedAnswers: ["店"],
          before: "開[ひら]いた",
          after: "で買う。",
          language: "JP",
        }).passed
      ).toBe(false);
    });

    it("matches alphanumeric + romaji Japanese queries in createSavedWordSearchMatcher", () => {
      expect(
        createSavedWordSearchMatcher("3dpurintaa")({
          front: "3Dプリンター",
          reading: "",
          meaning: "3D printer",
          subtitle: "Kindle",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("3dpurintaa")({
          front: "３Ｄプリンター",
          reading: "",
          meaning: "3D printer",
          subtitle: "Kindle",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("mp3pureeyaa")({
          front: "ＭＰ３プレーヤー",
          reading: "",
          meaning: "MP3 player",
          subtitle: "Kindle",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("100paasento")({
          front: "100パーセント",
          reading: "",
          meaning: "100%",
          subtitle: "Kindle",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("1kagetsu")({
          front: "１か月",
          reading: "1かげつ",
          meaning: "one month",
          subtitle: "Stories",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("24jikan")({
          front: "24時間",
          reading: "24じかん",
          meaning: "24 hours",
          subtitle: "Stories",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("50on")({
          front: "５０音",
          reading: "50おん",
          meaning: "kana table",
          subtitle: "Stories",
        })
      ).toBe(true);
    });

    it("preserves leading apostrophes in resolveClozeAccentTypedWord for apostrophe-prefixed French accentHint values", () => {
      expect(resolveClozeAccentTypedWord("J'ai vu l'été et l'ete.", "'été")).toBe("'ete");
      expect(resolveClozeAccentTypedWord("L'ete est chaud.", "'été")).toBe("'ete");
      expect(resolveClozeAccentTypedWord("Il a dit 'ete' hier.", "été")).toBe("ete");
    });
  });

  describe("Track 3: grace-window Undo dailyNewCards reconciliation", () => {
    it("restores yesterday new-card counts from reverted calendar after cloud sync rolled dailyNewCards to calendarToday", () => {
      const calendar = {
        "2026-12-18": {
          effortPoints: 40,
          cardsReviewed: 27,
          dailyGoalReached: false,
          newCards: { regular: 24, koreader: 2 },
        },
      };

      // Undo of a new card after sync rolled dailyNewCards to 2026-12-19
      expect(
        reconcileDailyNewCardsAfterUndo({
          current: { date: "2026-12-19", regular: 0, koreader: 0 },
          restoredActiveDate: "2026-12-18",
          revertedCalendar: calendar,
          incrementedNewCard: { date: "2026-12-18", kind: "regular" },
        })
      ).toEqual({ date: "2026-12-18", regular: 24, koreader: 2 });

      // Undo of a review card or revertDailyQueueComplete (incrementedNewCard = null)
      expect(
        reconcileDailyNewCardsAfterUndo({
          current: { date: "2026-12-19", regular: 0, koreader: 0 },
          restoredActiveDate: "2026-12-18",
          revertedCalendar: {
            "2026-12-18": {
              effortPoints: 40,
              cardsReviewed: 27,
              dailyGoalReached: false,
              newCards: { regular: 25, koreader: 2 },
            },
          },
          incrementedNewCard: null,
        })
      ).toEqual({ date: "2026-12-18", regular: 25, koreader: 2 });

      // Same-day undo decrements only the incremented pool
      expect(
        reconcileDailyNewCardsAfterUndo({
          current: { date: "2026-12-18", regular: 10, koreader: 1 },
          restoredActiveDate: "2026-12-18",
          revertedCalendar: calendar,
          incrementedNewCard: { date: "2026-12-18", kind: "regular" },
        })
      ).toEqual({ date: "2026-12-18", regular: 9, koreader: 1 });

      // Same-day review undo requires no update
      expect(
        reconcileDailyNewCardsAfterUndo({
          current: { date: "2026-12-18", regular: 10, koreader: 1 },
          restoredActiveDate: "2026-12-18",
          revertedCalendar: calendar,
          incrementedNewCard: null,
        })
      ).toBeNull();
    });
  });

  describe("Track 5: article language detection & YouTube XML &apos; decoding", () => {
    it("classifies Portuguese with ê/ô as PT and French with curly apostrophe elisions as FR", () => {
      expect(
        detectArticleLanguage(
          "O português moderno mudou muito desde o século passado, mas você ainda encontra termos clássicos pelo país."
        )
      ).toBe("PT");
      expect(
        detectArticleLanguage(
          "Você vai pegar o metrô com três amigos para visitar o museu histórico no sábado à tarde."
        )
      ).toBe("PT");

      const extracted = extractArticleFromHtml(
        "<article><p>L&rsquo;histoire d&rsquo;amour qu&rsquo;il n&rsquo;oublie jamais marque chaque g&eacute;n&eacute;ration.</p><p>D&rsquo;autres auteurs citent c&rsquo;est vrai ce roman classique.</p></article>",
        "https://example.fr/a"
      );
      expect(extracted.detectedLanguage).toBe("FR");
    });

    it("decodes single-encoded and double-encoded XML &apos; entities in YouTube timedtext transcripts", () => {
      expect(
        parseTimedTextXml(
          '<transcript><text start="0.5" dur="3.0">C&apos;est l&apos;histoire d&apos;un ami à Paris.</text></transcript>'
        )
      ).toBe("C'est l'histoire d'un ami à Paris.");

      expect(
        parseTimedTextXml(
          '<transcript><text start="0.5" dur="3.0">C&amp;apos;est l&amp;apos;histoire.</text></transcript>'
        )
      ).toBe("C'est l'histoire.");
    });
  });
});
