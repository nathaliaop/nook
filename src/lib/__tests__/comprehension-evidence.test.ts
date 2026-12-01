import { describe, expect, it } from "vitest";
import { GRADED_READINGS } from "@/data/graded-reading";
import {
  findClueMatchInParagraphs,
  splitExplanationClues,
} from "@/lib/comprehension-evidence";

describe("Comprehension evidence clue extraction and passage matching", () => {
  it("extracts Japanese corner-bracket and French guillemet clues cleanly", () => {
    const jp = splitExplanationClues(
      "The cat approached after stepping back (「わたしが一歩うしろにさがると」)."
    );
    expect(jp).toEqual([
      { type: "text", text: "The cat approached after stepping back (" },
      {
        type: "clue",
        display: "「わたしが一歩うしろにさがると」",
        phrase: "わたしが一歩うしろにさがると",
      },
      { type: "text", text: ")." },
    ]);

    const fr = splitExplanationClues(
      "Le texte précise que la boutique ouvre tôt (« dès sept heures »)."
    );
    expect(fr).toEqual([
      { type: "text", text: "Le texte précise que la boutique ouvre tôt (" },
      { type: "clue", display: "« dès sept heures »", phrase: "dès sept heures" },
      { type: "text", text: ")." },
    ]);
  });

  it("matches exact phrase offsets through inline JP furigana and FR punctuation", () => {
    const jpMatch = findClueMatchInParagraphs(
      [
        { text: "そっと外[そと]を見[み]ると、猫[ねこ]がいました。" },
        {
          text: "わたしが一步[いっぽ]うしろにさがると、三毛猫[みけねこ]はゆっくり近[ちか]づいてきました。",
        },
      ],
      "わたしが一步うしろにさがると",
      "JP"
    );
    expect(jpMatch).toEqual({ paragraphIndex: 1, start: 0, end: 14 });

    const frMatch = findClueMatchInParagraphs(
      [
        { text: "Il pleut depuis ce matin sur les toits de Lyon." },
        { text: "Camille ouvre sa librairie dès sept heures du matin." },
      ],
      "dès sept heures",
      "FR"
    );
    expect(frMatch).toEqual({ paragraphIndex: 1, start: 27, end: 42 });
  });

  it("locates a passage match for every quoted clue across all 270 built-in comprehension questions", () => {
    let totalClues = 0;
    let matchedClues = 0;
    let exactSpanClues = 0;

    for (const story of GRADED_READINGS) {
      for (const ch of story.chapters) {
        for (const q of ch.comprehension ?? []) {
          const parts = splitExplanationClues(q.explanation);
          const clues = parts.filter((p) => p.type === "clue");
          expect(clues.length).toBeGreaterThanOrEqual(1);
          for (const clue of clues) {
            totalClues++;
            const match = findClueMatchInParagraphs(
              ch.paragraphs,
              clue.phrase,
              story.language
            );
            if (match) {
              matchedClues++;
              if (match.start >= 0 && match.end > match.start) {
                exactSpanClues++;
              }
            }
          }
        }
      }
    }

    expect(totalClues).toBeGreaterThanOrEqual(270);
    expect(matchedClues).toBe(totalClues);
    expect(exactSpanClues / totalClues).toBeGreaterThan(0.85);
  });
});
