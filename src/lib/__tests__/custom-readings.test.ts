import { describe, expect, it } from "vitest";
import {
  buildPastedReadingItem,
  CUSTOM_READINGS_STORAGE_KEY,
  readCustomReadings,
  sanitizeCustomReadings,
  writeCustomReadings,
} from "@/lib/custom-readings";

describe("Custom readings sanitization & paste builder", () => {
  it("sanitizes, deduplicates, and classifies single-chapter vs multi-chapter custom stories", () => {
    const cleaned = sanitizeCustomReadings([
      null,
      { id: "", language: "JP", title: "Empty ID", chapters: [{ paragraphs: [{ text: "あ" }] }] },
      {
        id: "dup-1",
        language: "FR",
        title: "Un matin à Paris",
        levelBadge: "Invalid Badge",
        chapters: [
          {
            title: "Chapitre 1",
            paragraphs: [{ text: "Le soleil se lève sur la Seine.", english: "The sun rises over the Seine." }],
            glossary: [{ word: "se lever", meaning: "to rise" }, { word: "", meaning: "drop me" }],
            comprehension: [
              {
                question: "Where does the sun rise?",
                options: ["Over the Seine", "Over the Alps", "Over the sea"],
                correctIndex: 0,
                explanation: "The passage says « sur la Seine ».",
              },
              {
                question: "Bad index question",
                options: ["A", "B"],
                correctIndex: 5,
                explanation: "Should be dropped",
              },
            ],
          },
          {
            title: "Chapitre 2",
            paragraphs: [{ text: "Les boulangeries ouvrent tôt.", english: "Bakeries open early." }],
            glossary: [],
          },
        ],
      },
      // Duplicate ID should be ignored
      {
        id: "dup-1",
        language: "FR",
        title: "Duplicate",
        chapters: [{ paragraphs: [{ text: "Ignored" }] }],
      },
    ]);

    expect(cleaned).toHaveLength(1);
    expect(cleaned[0].format).toBe("book");
    expect(cleaned[0].origin).toBe("custom");
    expect(cleaned[0].levelBadge).toBe("Steady · B1");
    expect(cleaned[0].chapters[0].glossary).toEqual([{ word: "se lever", meaning: "to rise" }]);
    expect(cleaned[0].chapters[0].comprehension).toHaveLength(1);
    expect(cleaned[0].chapters[0].comprehension?.[0].correctIndex).toBe(0);
    expect(cleaned[0].chapters[1].comprehension).toBeUndefined();
  });

  it("builds pasted JP and FR readings with clean paragraph splitting and fallback titles", () => {
    const jp = buildPastedReadingItem({
      language: "JP",
      rawText: "今日はいい天気です。\n公園へ散歩に行きました。\n\n途中で猫に会いました。",
      nowMs: 1700000000000,
    });
    expect(jp.format).toBe("short");
    expect(jp.chapters[0].paragraphs).toHaveLength(2);
    // Single newlines inside a JP paragraph join without spaces
    expect(jp.chapters[0].paragraphs[0].text).toBe("今日はいい天気です。公園へ散歩に行きました。");
    expect(jp.chapters[0].paragraphs[1].text).toBe("途中で猫に会いました。");

    const fr = buildPastedReadingItem({
      language: "FR",
      title: "Journal",
      rawText: "Bonjour tout le monde.\nIl fait beau.\n\nÀ bientôt !",
      nowMs: 1700000000000,
    });
    expect(fr.title).toBe("Journal");
    expect(fr.chapters[0].paragraphs[0].text).toBe("Bonjour tout le monde. Il fait beau.");
  });

  it("round-trips custom readings through Storage and recovers from corrupt JSON", () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    const item = buildPastedReadingItem({ language: "FR", title: "Note", rawText: "Salut !" });
    writeCustomReadings([item], storage);
    expect(readCustomReadings(storage)).toHaveLength(1);
    expect(readCustomReadings(storage)[0].title).toBe("Note");

    map.set(CUSTOM_READINGS_STORAGE_KEY, "{broken json");
    expect(readCustomReadings(storage)).toEqual([]);
  });
});
