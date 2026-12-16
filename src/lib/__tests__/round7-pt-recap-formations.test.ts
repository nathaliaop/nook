import { beforeAll, describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap } from "@/data/lesson-recaps";
import {
  areLessonRecapPtOverlaysLoaded,
  loadLessonRecapPtOverlays,
  localizeLessonRecap,
} from "@/i18n/localize";
import { findDefiSubLessonIndexByLabel } from "@/lib/defi-lessons";

const DISALLOWED_EN_RE =
  /\b(Group|stem|drop|plain|noun|verbs?|polite|humble|respectful|form|forms|past|present|future|negative|vowel|silent|agrees|irregulars|exception|subjects?|object|keep|watch|endings|formula|special|standard|only|uses|same|different|general|specific|hearsay|sensory|inference|deliberate|goal|request|question|reason|cleft|likes|skills|forgetting|knowing|change|ability|habit|conditional|imperative|volitional|potential|dictionary|chaining|adverb|superlative|comparative|anyone|anywhere|anything|anytime|nonsense|careless|contraction|elision|city|masculine|feminine|double|disguise|looks|acts|simply|replaces|minus|unless|comes|turns|partitive|participle|infinitive|starts|despite)\b/i;

describe("Round 7 Batch C2: Lesson Recap formation guides, quick drills, and prerequisite chips in PT", () => {
  beforeAll(async () => {
    await loadLessonRecapPtOverlays();
    expect(areLessonRecapPtOverlaysLoaded()).toBe(true);
  });

  it("localizes every formation guide, irregular note, quick drill, and prerequisite chip without leaking English", () => {
    const leaks: string[] = [];

    for (const unit of CURRICULUM_UNITS) {
      const base = getLessonRecap(unit.id);
      if (!base) continue;
      const pt = localizeLessonRecap(unit.id, base, "pt");
      expect(pt).not.toBeNull();

      pt!.grammarPoints.forEach((gp, gpIdx) => {
        // Preserve grammarPoints[].pattern verbatim per i18n contract
        expect(gp.pattern).toBe(base.grammarPoints[gpIdx].pattern);

        for (const rel of gp.relatedLessons ?? []) {
          if (DISALLOWED_EN_RE.test(rel.label)) {
            leaks.push(`${unit.id}[${gpIdx}].related: ${rel.label}`);
          }
        }

        const f = gp.formation;
        if (!f) return;

        const check = (label: string, text?: string) => {
          if (text && DISALLOWED_EN_RE.test(text)) {
            leaks.push(`${unit.id}[${gpIdx}].${label}: ${text}`);
          }
        };

        check("exampleVerb", f.exampleVerb);
        check("irregulars", f.irregulars);
        f.rows.forEach((row, ri) => {
          check(`row[${ri}].label`, row.label);
          check(`row[${ri}].value`, row.value);
        });
        (f.drills ?? []).forEach((drill, di) => {
          check(`drill[${di}].prompt`, drill.prompt);
          check(`drill[${di}].promptRuby`, drill.promptRuby);
          check(`drill[${di}].hint`, drill.hint);
          // Target-language accepted answers and display answers stay untouched
          const baseDrill = base.grammarPoints[gpIdx].formation?.drills?.[di];
          expect(drill.accepted).toEqual(baseDrill?.accepted);
          expect(drill.displayAnswer).toBe(baseDrill?.displayAnswer);
        });
      });
    }

    expect(leaks).toEqual([]);
  });

  it("preserves sourceLabel on localized relatedLessons so Défi sub-lesson links resolve identically", () => {
    let checked = 0;
    for (const unit of CURRICULUM_UNITS) {
      const base = getLessonRecap(unit.id);
      if (!base) continue;
      const pt = localizeLessonRecap(unit.id, base, "pt")!;

      base.grammarPoints.forEach((gp, gpIdx) => {
        const baseRels = gp.relatedLessons ?? [];
        const ptRels = pt.grammarPoints[gpIdx].relatedLessons ?? [];
        expect(ptRels).toHaveLength(baseRels.length);

        baseRels.forEach((baseRel, relIdx) => {
          const ptRel = ptRels[relIdx];
          expect(ptRel.sourceLabel).toBe(baseRel.label);
          if (baseRel.unitId.startsWith("defi-")) {
            checked += 1;
            const enSubIdx = findDefiSubLessonIndexByLabel(baseRel.unitId, baseRel.label);
            const ptSubIdx = findDefiSubLessonIndexByLabel(
              ptRel.unitId,
              ptRel.sourceLabel ?? ptRel.label
            );
            expect(ptSubIdx).toBe(enSubIdx);
          }
        });
      });
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("localizes concrete JP and FR formation examples and leaves EN recaps unchanged", () => {
    const mnn48 = getLessonRecap("mnn-48")!;
    const ptMnn48 = localizeLessonRecap("mnn-48", mnn48, "pt")!;
    expect(ptMnn48.grammarPoints[0].formation?.rows[0].label).toBe("Grupo 1 (u → a + せる)");
    expect(ptMnn48.grammarPoints[0].formation?.drills?.[0].prompt).toBe("行く → Forma causativa");
    expect(ptMnn48.grammarPoints[0].formation?.drills?.[0].promptRuby).toBe(
      "行[い]く → Forma causativa"
    );

    const defi39 = getLessonRecap("defi-3-9")!;
    const ptDefi39 = localizeLessonRecap("defi-3-9", defi39, "pt")!;
    expect(ptDefi39.grammarPoints[0].formation?.exampleVerb).toContain("concorda com être");
    expect(ptDefi39.grammarPoints[0].formation?.irregulars).toContain("arrependimento");

    const defi27 = getLessonRecap("defi-2-8")!;
    const ptDefi27 = localizeLessonRecap("defi-2-8", defi27, "pt")!;
    const enRel = defi27.grammarPoints.flatMap((g) => g.relatedLessons ?? []);
    const ptRel = ptDefi27.grammarPoints.flatMap((g) => g.relatedLessons ?? []);
    expect(ptRel.length).toBe(enRel.length);

    // EN mode stays completely untouched
    expect(localizeLessonRecap("mnn-48", mnn48, "en")).toBe(mnn48);
  });
});
