import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";
import {
  DEFAULT_ASK_LOG_TITLE_EN,
  DEFAULT_ASK_LOG_TITLE_PT,
  deriveAskLogTitle,
  formatAskLogTitle,
} from "@/lib/ask-logs";
import { validateKanjiFreestyle } from "@/lib/kanjivg";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

vi.mock("@/lib/ai/openrouter", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/openrouter")>();
  return {
    ...actual,
    isOpenRouterConfigured: () => false,
  };
});

describe("Round 39 — kanjivg singular stroke mismatch wording", () => {
  it("uses singular stroke for 1-stroke characters and plural strokes for multi-stroke characters", () => {
    const stroke = [
      { x: 10, y: 50 },
      { x: 90, y: 50 },
    ];
    expect(validateKanjiFreestyle("一", [], 100).reason).toBe("Expected 1 stroke, drew 0.");
    expect(validateKanjiFreestyle("一", [stroke, stroke], 100).reason).toBe(
      "Expected 1 stroke, drew 2."
    );
    expect(
      validateKanjiFreestyle("一", [stroke, stroke, stroke, stroke, stroke], 100).reason
    ).toBe("Expected 1 stroke, drew 5.");
    expect(validateKanjiFreestyle("二", [stroke, stroke, stroke], 100).reason).toBe(
      "Expected 2 strokes, drew 3."
    );
  });
});

describe("Round 39 — Service Worker offline queue comparator", () => {
  it("orders equal-seq rows by ascending subSeq in public/sw.js", () => {
    const swSource = readFileSync(resolve(process.cwd(), "public/sw.js"), "utf8");
    const match = swSource.match(/return rows\.sort\((\(a, b\) => \{[\s\S]*?\n    \})\);/);
    expect(match?.[1]).toBeTruthy();
    const comparator = new Function(`return ${match![1]};`)() as (
      a: { id: string; seq?: number; subSeq?: number; createdAt?: string },
      b: { id: string; seq?: number; subSeq?: number; createdAt?: string }
    ) => number;

    const seq = 1_797_500_000_000_000;
    const rows = [
      { id: "z-later", seq: seq + 1, createdAt: "2026-12-17T20:00:00.000Z" },
      { id: "a-settings", seq, subSeq: 3, createdAt: "2026-12-17T20:00:01.000Z" },
      { id: "b-effort", seq, subSeq: 2, createdAt: "2026-12-17T20:00:01.000Z" },
      { id: "c-active", seq, subSeq: 1, createdAt: "2026-12-17T20:00:01.000Z" },
      { id: "d-delete", seq, subSeq: 0, createdAt: "2026-12-17T20:00:01.000Z" },
    ];
    rows.sort(comparator);
    expect(rows.map((r) => r.id)).toEqual([
      "d-delete",
      "c-active",
      "b-effort",
      "a-settings",
      "z-later",
    ]);
  });
});

describe("Round 39 — offline essay fallback, syllabus parsing, and Ask log title localization", () => {
  it("classifies と思ってました and と思ってて as MNN L31", async () => {
    for (const essayText of [
      "行ってみたいと思ってました。",
      "いってみたいとおもってました。",
      "行ってみたいと思ってて。",
      "いってみたいとおもってて。",
    ]) {
      const res = await gradeWeeklyComposition({ language: "JP", prompt: "test", essayText });
      expect(res.patternsUsed, essayText).toContain("〜と思っています (MNN L31)");
      expect(res.patternsUsed, essayText).not.toContain("〜と思います (MNN L21)");
    }
  });

  it("does not tag present subjunctive adjectives/nouns as subjonctif passé", async () => {
    for (const phrase of [
      "Il faut qu'il soit content.",
      "J'ai peur qu'il ait peur.",
      "Bien qu'il soit malade, il travaille.",
      "Il faut que tu aies une bonne idée.",
      "Bien qu'elle ait faim, elle attend.",
      "Je veux que tu sois heureux.",
      "Bien qu'il ait le temps.",
      "Il faut que ce soit facile.",
      "Il faut que ce soit vrai.",
      "Bien qu'il soit ici.",
    ]) {
      const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
      expect(res.patternsUsed, phrase).not.toContain("subjonctif passé (Défi 3 U5)");
    }

    for (const phrase of [
      "Je suis content qu'il ait été là.",
      "Je doute qu'elle ait étudié.",
      "Il est rare qu'on ait écrit cela.",
      "Bien que vous ayez fini tôt.",
      "Je suis ravi que vous soyez venus.",
      "Il faut que j'aie fini avant midi.",
      "Bien qu'il ait fait de son mieux.",
      "Je regrette qu'il ait eu tort.",
      "Bien qu'elle ait dû partir.",
      "Je doute qu'ils aient pris le train.",
      "Bien qu'il ait ouvert la porte.",
      "Je crains qu'il ne soit mort.",
      "Bien qu'elle ait peint ce tableau.",
    ]) {
      const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
      expect(res.patternsUsed, phrase).toContain("subjonctif passé (Défi 3 U5)");
    }
  });

  it("parses D3 Unit 5 and rejects Défi 12 and spaced K/H/A shorthand", () => {
    expect(lookupCurriculumSyllabus({ language: "ALL", lessonCode: "D3 Unit 5" })).toContain(
      "Défi 3 U5"
    );
    expect(lookupCurriculumSyllabus({ language: "ALL", lessonCode: "Défi 12" })).not.toMatch(
      /^#+\s*Défi 1 U2/m
    );
    for (const [language, code] of [
      ["JP", "K L5"],
      ["JP", "H L1"],
      ["JP", "A L1"],
      ["JP", "K-Lesson 5"],
      ["ALL", "D10-L1"],
    ] as const) {
      const out = lookupCurriculumSyllabus({ language, lessonCode: code });
      expect(out).not.toMatch(/^#+\s*MNN L\d+/m);
    }
  });

  it("localizes default Ask nook note titles in PT and EN", () => {
    expect(deriveAskLogTitle("", "", "pt")).toBe(DEFAULT_ASK_LOG_TITLE_PT);
    expect(deriveAskLogTitle("", "", "en")).toBe(DEFAULT_ASK_LOG_TITLE_EN);
    expect(formatAskLogTitle(DEFAULT_ASK_LOG_TITLE_EN, "pt")).toBe(DEFAULT_ASK_LOG_TITLE_PT);
    expect(formatAskLogTitle(DEFAULT_ASK_LOG_TITLE_PT, "en")).toBe(DEFAULT_ASK_LOG_TITLE_EN);
    expect(formatAskLogTitle("   ", "pt")).toBe(DEFAULT_ASK_LOG_TITLE_PT);
    expect(formatAskLogTitle("Custom title", "pt")).toBe("Custom title");
  });
});

describe("Round 39 — JP reading-helpers auxiliary and shipped-reading fixes", () => {
  it("suppresses てくれていたんです, bare なく, なかろう, and ておいた/ておいて while keeping うごめいている and おいしく/おいしそうだ", () => {
    const texts = (s: string, leadingKanji?: string) =>
      segmentJpPlainTappableWords(s, leadingKanji ? { leadingKanji } : undefined).map((t) => t.text);

    expect(texts("じさせてくれていたんです。", "感")).toEqual([]);
    expect(texts("てくれていたんだ。")).toEqual([]);
    expect(texts("ていなくはない。")).not.toContain("ていなく");
    expect(texts("てくれなくもない。")).not.toContain("てくれなく");
    expect(texts("てくれていなくはない。")).not.toContain("てくれていなく");
    expect(texts("しまわなくはない。")).not.toContain("しまわなく");
    expect(texts("てくれなかろう。")).toEqual([]);

    expect(texts("おいしそうだ。", "一番")).toContain("おいしそうだ");
    expect(texts("おいしくない。", "一番")).toContain("おいしく");
    expect(texts("うごめいている")).toEqual(["うごめいている"]);
    expect(texts("けておいた", "空")).toEqual([]);
    expect(texts("しまっておいて")).not.toContain("おい");
  });
});
