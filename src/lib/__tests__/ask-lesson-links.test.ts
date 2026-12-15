import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { extractAskLessonPills, isCurrentLessonHref } from "@/lib/ask-lesson-links";

describe("extractAskLessonPills", () => {
  it("extracts MNN, BKB, and Défi references in order and deduplicates", () => {
    const reply =
      "Imperative forms are taught in MNN L33, 〜とおりに is in Minna no Nihongo Lesson 34 (see MNN L33 again), kanji in BKB L5, and French pronouns in Défi 2 U3.";

    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills.map((p) => p.unitId)).toEqual([
      "mnn-33",
      "mnn-34",
      "bkb-5",
      "defi-2-3",
    ]);
    expect(pills[0]?.href).toBe("/lessons/mnn-33");
    expect(pills[0]?.code).toBe("MNN L33");
    expect(pills[2]?.code).toBe("BKB L5");
    expect(pills[3]?.code.startsWith("Défi 2 U3")).toBe(true);
  });

  it("deep-links Défi pills to the exact matching sub-lesson by topic or explicit lesson code", () => {
    const reply =
      "The subjonctif passé is covered in Défi 3 Unit 5. It is used to express past emotions, surprises, or opinions when the action happened before the main verb.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills).toHaveLength(1);
    expect(pills[0]?.code).toBe("Défi 3 U5 L83");
    expect(pills[0]?.href).toBe("/lessons/defi-3-5?lesson=3");
  });

  it("supports explicit Défi sub-lesson codes like Défi 3 U5 L80", () => {
    const reply = "Concession with bien que is taught in Défi 3 U5 L80.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills).toHaveLength(1);
    expect(pills[0]?.code).toBe("Défi 3 U5 L80");
    expect(pills[0]?.href).toBe("/lessons/defi-3-5?lesson=0");
  });

  it("ignores invalid lesson numbers and supports Portuguese phrasing", () => {
    const reply =
      "Veja MNN Lição 99 (não existe), MNN Lição 26 e Defi 3 Unidade 2.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills.map((p) => p.unitId)).toEqual(["mnn-26", "defi-3-2"]);
  });

  it("caps pills at 4 per message", () => {
    const reply = "MNN L1, MNN L2, MNN L3, MNN L4, MNN L5.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills).toHaveLength(4);
  });

  it("skips the currently opened lesson before applying the 4-pill cap", () => {
    const reply = "MNN L1, MNN L2, MNN L3, MNN L4, MNN L5.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS, {
      pathname: "/lessons/mnn-1",
      search: "",
    });
    expect(pills.map((p) => p.unitId)).toEqual(["mnn-2", "mnn-3", "mnn-4", "mnn-5"]);
  });

  it("hides the active Défi sub-lesson when ?lesson= is omitted and resolves via Sprint state", () => {
    const reply =
      "See Défi 3 U5 L83 for the current point, or review Défi 3 U5 L80 for bien que.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS, {
      pathname: "/lessons/defi-3-5",
      search: "",
      unitStates: { "defi-3-5": "sprint" },
      defiUnlockedLessons: { "defi-3-5": [0, 3] },
      defiSprintLessons: { "defi-3-5": [3] },
    });
    expect(pills.map((p) => p.href)).toEqual(["/lessons/defi-3-5?lesson=0"]);
  });

  it("hides untargeted unit-level Défi pills while inside a sub-lesson of that unit", () => {
    const reply = "Review the grammar notes in Défi 3 U5.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS, {
      pathname: "/lessons/defi-3-5",
      search: "lesson=3",
    });
    expect(pills).toEqual([]);
  });
});

describe("isCurrentLessonHref", () => {
  it("matches standard lessons regardless of trailing slashes, encoding, or extra params", () => {
    expect(
      isCurrentLessonHref("/lessons/mnn-33", { pathname: "/lessons/mnn-33/" })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/mnn%2D33", { pathname: "/lessons/mnn-33", search: "?from=essays" })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/mnn-33", { pathname: "/lessons/mnn-33", search: "lesson=2" })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/mnn-33", { pathname: "/lessons/mnn-34" })
    ).toBe(false);
    expect(
      isCurrentLessonHref("/lessons/mnn-33", { pathname: "/lessons" })
    ).toBe(false);
    expect(
      isCurrentLessonHref("/desk?tab=essays", { pathname: "/desk", search: "tab=essays" })
    ).toBe(false);
  });

  it("matches Défi sub-lessons using resolved indices for missing, padded, or invalid params", () => {
    const defiState = {
      unitStates: { "defi-3-5": "sprint" as const },
      defiUnlockedLessons: { "defi-3-5": [1, 3] },
      defiSprintLessons: { "defi-3-5": [3] },
    };
    expect(
      isCurrentLessonHref("/lessons/defi-3-5?lesson=3", {
        pathname: "/lessons/defi-3-5",
        search: "",
        ...defiState,
      })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/defi-3-5?lesson=3", {
        pathname: "/lessons/defi-3-5",
        search: "lesson=99",
        ...defiState,
      })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/defi-3-5?lesson=3", {
        pathname: "/lessons/defi-3-5",
        search: "lesson=03",
        ...defiState,
      })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/defi-3-5", {
        pathname: "/lessons/defi-3-5",
        search: "lesson=1",
        ...defiState,
      })
    ).toBe(true);
    expect(
      isCurrentLessonHref("/lessons/defi-3-5?lesson=0", {
        pathname: "/lessons/defi-3-5",
        search: "lesson=3",
        ...defiState,
      })
    ).toBe(false);
    expect(
      isCurrentLessonHref("/lessons/defi-3-5?lesson=0", {
        pathname: "/lessons/defi-3-5",
        search: "",
        ...defiState,
      })
    ).toBe(false);
  });
});
