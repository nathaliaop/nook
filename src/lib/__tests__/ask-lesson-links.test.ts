import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { extractAskLessonPills } from "@/lib/ask-lesson-links";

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
    expect(pills[3]?.code.startsWith("Défi L")).toBe(true);
  });

  it("deep-links Défi pills to the exact matching sub-lesson by topic or explicit lesson code", () => {
    const reply =
      "The subjonctif passé is covered in Défi 3 Unit 5. It is used to express past emotions, surprises, or opinions when the action happened before the main verb.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills).toHaveLength(1);
    expect(pills[0]?.code).toBe("Défi L83");
    expect(pills[0]?.href).toBe("/lessons/defi-3-5?lesson=3");
  });

  it("supports explicit Défi sub-lesson codes like Défi 3 U5 L80 and canonical D#-U# codes", () => {
    const reply = "Concession with bien que is taught in Défi 3 U5 L80.";
    const pills = extractAskLessonPills(reply, CURRICULUM_UNITS);
    expect(pills).toHaveLength(1);
    expect(pills[0]?.code).toBe("Défi L80");
    expect(pills[0]?.href).toBe("/lessons/defi-3-5?lesson=0");

    expect(extractAskLessonPills("See D3-U5 for details.", CURRICULUM_UNITS)[0]?.unitId).toBe(
      "defi-3-5"
    );
    expect(extractAskLessonPills("See Défi D3-U5 for details.", CURRICULUM_UNITS)[0]?.unitId).toBe(
      "defi-3-5"
    );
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
});
