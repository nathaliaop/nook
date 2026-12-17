import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { upsertUnitState } from "@/lib/supabase/sync";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { parseGrammarConceptSegments } from "@/lib/grammar-concept-links";
import { getDefiGlobalLessonNumber } from "@/lib/defi-lessons";

describe("Round 14 Batch A fixes", () => {
  describe("upsertUnitState virtual/unsafe unit and FK 23503 guards", () => {
    it("skips empty, virtual, and prototype-unsafe unit IDs without querying Supabase", async () => {
      const upsert = vi.fn();
      const from = vi.fn(() => ({ upsert }));
      const supabase = { from } as unknown as SupabaseClient;

      for (const id of ["", "koreader", "reader-vocab", "__proto__", "constructor", "prototype"]) {
        await upsertUnitState(supabase, "user-1", id, "sprint");
      }

      expect(from).not.toHaveBeenCalled();
      expect(upsert).not.toHaveBeenCalled();
    });

    it("ignores Postgres FK 23503 errors on unseeded local units while rethrowing other errors", async () => {
      const fkClient = {
        from: () => ({
          upsert: async () => ({ error: { code: "23503", message: "fk violation" } }),
        }),
      } as unknown as SupabaseClient;

      await expect(upsertUnitState(fkClient, "user-1", "kana-h1", "sprint")).resolves.toBeUndefined();

      const errClient = {
        from: () => ({
          upsert: async () => ({ error: { code: "42501", message: "rls denied" } }),
        }),
      } as unknown as SupabaseClient;

      await expect(upsertUnitState(errClient, "user-1", "mnn-1", "sprint")).rejects.toMatchObject({
        code: "42501",
      });
    });
  });

  describe("lookupCurriculumSyllabus BKB/kanji/kana course isolation", () => {
    it("does not misroute BKB, kanji, or kana lesson codes to MNN lessons", () => {
      for (const code of ["BKB L5", "BKB 5", "Kanji Lesson 5", "Kana L2", "Hiragana L1", "Katakana L3"]) {
        const result = lookupCurriculumSyllabus({ language: "JP", lessonCode: code });
        expect(result).not.toContain("MNN L5 (");
        expect(result).not.toContain("MNN L2 (");
        expect(result).not.toContain("MNN L1 (");
        expect(result).not.toContain("MNN L3 (");
      }
    });

    it("still resolves explicit MNN and Défi lesson codes", () => {
      const mnn = lookupCurriculumSyllabus({ language: "JP", lessonCode: "MNN L5" });
      expect(mnn).toContain("MNN L5 (");

      const defi = lookupCurriculumSyllabus({ language: "FR", lessonCode: "Défi 3 U5" });
      expect(defi).toContain("Défi 3 U5");
      expect(lookupCurriculumSyllabus({ language: "FR", lessonCode: "D3-U5" })).toContain(
        "Défi 3 U5"
      );
      expect(lookupCurriculumSyllabus({ language: "FR", lessonCode: "Défi D3-U5" })).toContain(
        "Défi 3 U5"
      );
      const defiAll = lookupCurriculumSyllabus({ language: "ALL", lessonCode: "D1-U5 L17" });
      expect(defiAll).toContain("Défi 1 U5");
      expect(defiAll).not.toContain("MNN L17");
    });
  });

  describe("grammar-concept-links Défi lesson numbering", () => {
    it("aligns subjonctif passé with getDefiGlobalLessonNumber(defi-3-5, 3) = L83 and avoids colliding with Défi 3 U6 L84", () => {
      expect(getDefiGlobalLessonNumber("defi-3-5", 3)).toBe(83);
      expect(getDefiGlobalLessonNumber("defi-3-6", 0)).toBe(84);

      const subj = parseGrammarConceptSegments("Use the subjonctif passé here", "FR").find(
        (s) => s.type === "link"
      );
      const passive = parseGrammarConceptSegments("Use the forme passive here", "FR").find(
        (s) => s.type === "link"
      );

      expect(subj).toMatchObject({
        href: "/lessons/defi-3-5?lesson=3",
        label: "Défi 3 U5 L83",
      });
      expect(passive).toMatchObject({
        href: "/lessons/defi-3-6?lesson=0",
        label: "Défi 3 U6 L84",
      });
    });
  });
});
