import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap, LESSON_RECAPS } from "@/data/lesson-recaps";
import { checkFormationAnswer } from "@/lib/formation-drill";

describe("Lesson recap catalog & formation quick drills", () => {
  const validUnitIds = new Set(CURRICULUM_UNITS.map((u) => u.id));

  it("provides grammar recaps for every MNN (L1-L50) and Défi (1-3) unit", () => {
    const grammarUnits = CURRICULUM_UNITS.filter(
      (u) => u.track === "mnn" || u.track === "defi"
    );
    expect(grammarUnits).toHaveLength(75);

    for (const unit of grammarUnits) {
      const recap = getLessonRecap(unit.id);
      expect(recap, `Missing recap for ${unit.id}`).not.toBeNull();
      expect(recap!.grammarPoints.length).toBeGreaterThan(0);
      for (const pt of recap!.grammarPoints) {
        expect(pt.pattern.trim().length).toBeGreaterThan(0);
        expect(pt.summary.trim().length).toBeGreaterThan(0);
        expect(pt.examples.length).toBeGreaterThan(0);
      }
    }
  });

  it("ensures every related lesson link points to an existing curriculum unit", () => {
    for (const recap of Object.values(LESSON_RECAPS)) {
      for (const pt of recap.grammarPoints) {
        for (const rel of pt.relatedLessons ?? []) {
          expect(
            validUnitIds.has(rel.unitId),
            `Broken relatedLessons unitId "${rel.unitId}" in ${recap.unitId}`
          ).toBe(true);
        }
      }
    }
  });

  it("equips every single How-to-form guide across MNN & Défi with >= 4 quick drills", () => {
    let formationCount = 0;
    for (const unitId of Object.keys(LESSON_RECAPS)) {
      const recap = getLessonRecap(unitId)!;
      for (const pt of recap.grammarPoints) {
        if (!pt.formation) continue;
        formationCount++;
        expect(
          pt.formation.drills?.length ?? 0,
          `Missing formation drills on ${unitId} (${pt.pattern})`
        ).toBeGreaterThanOrEqual(4);

        if (unitId.startsWith("mnn-")) {
          for (const d of pt.formation.drills ?? []) {
            if (/[\u4e00-\u9faf]/.test(d.prompt)) {
              expect(
                d.promptRuby,
                `Missing promptRuby furigana on ${unitId} drill "${d.prompt}"`
              ).toMatch(/\[.+\]/);
            }
          }
        }
      }
    }
    expect(formationCount).toBeGreaterThanOrEqual(34);
  });

  it("matches JP (kanji, hiragana, romaji) and FR (case/apostrophe/accent-tolerant) drill answers", () => {
    expect(checkFormationAnswer("飲んで", ["飲んで", "のんで"], "JP")).toBe(true);
    expect(checkFormationAnswer("のんで", ["飲んで", "のんで"], "JP")).toBe(true);
    expect(checkFormationAnswer("nonde", ["飲んで", "のんで"], "JP")).toBe(true);
    expect(checkFormationAnswer("たべて", ["飲んで", "のんで"], "JP")).toBe(false);

    expect(checkFormationAnswer("je courais", ["courais", "je courais"], "FR")).toBe(true);
    expect(checkFormationAnswer("courais", ["courais", "je courais"], "FR")).toBe(true);
    expect(checkFormationAnswer("j'etais", ["j'étais", "étais"], "FR")).toBe(true);
    expect(checkFormationAnswer("j’étais", ["j'étais", "étais"], "FR")).toBe(true);
    expect(checkFormationAnswer("je cours", ["courais", "je courais"], "FR")).toBe(false);
  });
});
