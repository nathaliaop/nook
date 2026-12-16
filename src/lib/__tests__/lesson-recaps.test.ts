import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap, LESSON_RECAPS } from "@/data/lesson-recaps";
import { checkFormationAnswerWithDetail, drawDrillRound } from "@/lib/formation-drill";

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
      if (unit.track === "defi") {
        expect(recap!.grammarPoints.length, `${unit.id} should have 3–4 Construire lessons`).toBeGreaterThanOrEqual(3);
        expect(recap!.grammarPoints.length, `${unit.id} should have 3–4 Construire lessons`).toBeLessThanOrEqual(4);
      }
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

  it("equips every single How-to-form guide across MNN & Défi with >= 10 quick drills", () => {
    let formationCount = 0;
    for (const unitId of Object.keys(LESSON_RECAPS)) {
      const recap = getLessonRecap(unitId)!;
      for (const pt of recap.grammarPoints) {
        if (!pt.formation) continue;
        formationCount++;
        expect(
          pt.formation.drills?.length ?? 0,
          `Missing or undersized formation drills on ${unitId} (${pt.pattern})`
        ).toBeGreaterThanOrEqual(10);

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
    expect(formationCount).toBeGreaterThanOrEqual(53);

    // Every MNN II lesson L35–L50 and Défi 3 U8–U9 has at least one Quick Formation Drill pool
    for (let lesson = 35; lesson <= 50; lesson++) {
      const recap = getLessonRecap(`mnn-${lesson}`)!;
      const withDrills = recap.grammarPoints.filter(
        (p) => (p.formation?.drills?.length ?? 0) >= 10
      );
      expect(withDrills.length, `MNN L${lesson} missing Quick Formation Drill`).toBeGreaterThanOrEqual(1);
    }
    for (const unitId of ["defi-3-8", "defi-3-9"]) {
      const recap = getLessonRecap(unitId)!;
      const withDrills = recap.grammarPoints.filter(
        (p) => (p.formation?.drills?.length ?? 0) >= 10
      );
      expect(withDrills.length, `${unitId} missing Quick Formation Drills`).toBeGreaterThanOrEqual(3);
    }

    // MNN L33 keeps Imperative and Prohibitive as separate grammar points & quick drills
    const l33 = getLessonRecap("mnn-33")!;
    expect(l33.grammarPoints[0].pattern).toContain("Imperative");
    expect(l33.grammarPoints[0].formation?.drills?.length).toBeGreaterThanOrEqual(10);
    expect(l33.grammarPoints[1].pattern).toContain("Prohibitive");
    expect(l33.grammarPoints[1].formation?.drills?.length).toBeGreaterThanOrEqual(10);
  });

  it("matches JP (kanji, hiragana, romaji) and FR (case/apostrophe/accent-tolerant) drill answers", () => {
    expect(checkFormationAnswerWithDetail("飲んで", ["飲んで", "のんで"], "JP").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("のんで", ["飲んで", "のんで"], "JP").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("nonde", ["飲んで", "のんで"], "JP").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("たべて", ["飲んで", "のんで"], "JP").passed).toBe(false);

    expect(checkFormationAnswerWithDetail("je courais", ["courais", "je courais"], "FR").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("courais", ["courais", "je courais"], "FR").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("j'etais", ["j'étais", "étais"], "FR").passed).toBe(false);
    expect(checkFormationAnswerWithDetail("j’étais", ["j'étais", "étais"], "FR").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("je cours", ["courais", "je courais"], "FR").passed).toBe(false);
  });

  it("draws shuffled rounds of 5 without repeating until the pool cycles through", () => {
    const pool = Array.from({ length: 12 }, (_, i) => `v${i}`);
    const r1 = drawDrillRound(pool, 5, []);
    const r2 = drawDrillRound(pool, 5, r1.nextSeenIndices);
    const r3 = drawDrillRound(pool, 5, r2.nextSeenIndices);

    expect(r1.round).toHaveLength(5);
    expect(r2.round).toHaveLength(5);
    expect(r3.round).toHaveLength(5);

    // First two rounds (10 items) have zero overlap
    const firstTen = new Set([...r1.round, ...r2.round]);
    expect(firstTen.size).toBe(10);

    // Third round includes the 2 remaining unseen items plus 3 unique fresh ones (no duplicates inside r3)
    expect(new Set(r3.round).size).toBe(5);
    const allTwelve = new Set([...r1.round, ...r2.round, ...r3.round]);
    expect(allTwelve.size).toBe(12);
  });

  it("keeps formation drill hints free of stem/ending or answer spoilers", () => {
    for (const unitId of Object.keys(LESSON_RECAPS)) {
      const recap = getLessonRecap(unitId)!;
      for (const pt of recap.grammarPoints) {
        for (const drill of pt.formation?.drills ?? []) {
          if (!drill.hint) continue;
          // No stem + ending formulas like "aur- + -ais" or "irregular stem ir-"
          expect(
            drill.hint,
            `Spoiler stem/ending hint in ${unitId} (${drill.prompt}): "${drill.hint}"`
          ).not.toMatch(/[a-zàâäéèêëîïôöùûüç]+-\s*\+|irregular stem\s+[a-z]/i);
          // Hint must not literally contain a multi-character accepted answer
          for (const ans of drill.accepted) {
            if (ans.length >= 4) {
              expect(
                drill.hint.toLowerCase().includes(ans.toLowerCase()),
                `Hint literally contains answer "${ans}" in ${unitId} (${drill.prompt}): "${drill.hint}"`
              ).toBe(false);
            }
          }
        }
      }
    }
  });

  it("accepts bare conjugated forms and rejects elided subject pronouns like j'aurais on French drills", () => {
    const condDrills = getLessonRecap("defi-2-4")!.grammarPoints[2].formation!.drills!;
    const avoirCond = condDrills.find((d) => d.prompt === "avoir (conditionnel, je)")!;
    expect(avoirCond).toBeDefined();
    expect(avoirCond.hint).toBeUndefined();
    expect(checkFormationAnswerWithDetail("aurais", avoirCond.accepted, "FR", avoirCond.displayAnswer).passed).toBe(true);
    expect(checkFormationAnswerWithDetail("j'aurais", avoirCond.accepted, "FR", avoirCond.displayAnswer).passed).toBe(false);
    expect(checkFormationAnswerWithDetail("j’aurais", avoirCond.accepted, "FR", avoirCond.displayAnswer).passed).toBe(false);

    const impDrills = getLessonRecap("defi-2-7")!.grammarPoints[0].formation!.drills!;
    const etreImp = impDrills.find((d) => d.prompt === "être (imparfait, je)")!;
    expect(etreImp).toBeDefined();
    expect(checkFormationAnswerWithDetail("étais", etreImp.accepted, "FR", etreImp.displayAnswer).passed).toBe(true);
    expect(checkFormationAnswerWithDetail("j'étais", etreImp.accepted, "FR", etreImp.displayAnswer).passed).toBe(false);
  });
});
