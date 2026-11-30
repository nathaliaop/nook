import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap, type LessonRecap } from "@/data/lesson-recaps";
import type { StudyItem, UiLocale, UnitStatus } from "@/types/nook";

export interface DefiSubLesson {
  index: number;
  /** Continuous lesson number across Défi 1–3 (1..54). */
  globalLessonNumber: number;
  code: string;
  labelEn: string;
  labelPt: string;
  dossierLabelEn: string;
  dossierLabelPt: string;
  topic?: string;
  itemIds: string[];
}

export function isDefiUnitId(unitId: string): boolean {
  return unitId.startsWith("defi-");
}

/**
 * Number of real grammar-point lessons inside a Défi unit (1..4).
 * Découvrir warm-ups and S'approprier les mots reviews are bundled into these
 * grammar-point lessons rather than listed as separate generic "Dossier" rows.
 */
export function getDefiSubLessonCount(
  unitId: string,
  recapOverride?: LessonRecap | null
): number {
  const recap = recapOverride !== undefined ? recapOverride : getLessonRecap(unitId);
  return Math.max(1, recap?.grammarPoints.length ?? 1);
}

const DEFI_UNIT_LESSON_OFFSETS: Map<string, number> = (() => {
  const map = new Map<string, number>();
  const ordered = CURRICULUM_UNITS.filter((u) => u.track === "defi").sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
  let offset = 0;
  for (const unit of ordered) {
    map.set(unit.id, offset);
    offset += getDefiSubLessonCount(unit.id);
  }
  return map;
})();

export function getTotalDefiLessonCount(): number {
  let total = 0;
  for (const unit of CURRICULUM_UNITS) {
    if (unit.track === "defi") {
      total += getDefiSubLessonCount(unit.id);
    }
  }
  return total;
}

export function getDefiGlobalLessonNumber(unitId: string, subIndex: number): number {
  const offset = DEFI_UNIT_LESSON_OFFSETS.get(unitId);
  if (offset === undefined) return subIndex + 1;
  return offset + subIndex + 1;
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function extractKeywords(pattern: string): string[] {
  const stop = new Set([
    "les",
    "des",
    "une",
    "pour",
    "avec",
    "dans",
    "sur",
    "par",
    "qui",
    "que",
    "aux",
    "est",
    "sont",
    "plus",
    "moins",
    "verbes",
    "pronoms",
    "articles",
    "adjectifs",
    "present",
    "passe",
  ]);
  return normalizeForMatch(pattern)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !stop.has(w));
}

function itemSearchBlob(item: StudyItem): string {
  const p = item.payload as unknown as Record<string, unknown>;
  const parts = [
    item.id,
    p.prompt,
    p.instruction,
    p.sentence,
    p.cue,
    p.explanation,
    p.askHint,
    p.targetForm,
  ];
  return normalizeForMatch(parts.filter((v) => typeof v === "string").join(" "));
}

/**
 * Partition a Défi unit's study items deterministically across its real grammar-point lessons
 * (1..4 lessons per unit, 1 per grammar point in the unit recap).
 * Découvrir warm-ups and S'approprier les mots review vocabulary are bundled into these lessons
 * so every lesson row has a concrete theme + grammar point with zero generic "Dossier" filler rows.
 */
export function getDefiSubLessons(
  unitId: string,
  unitItems: StudyItem[],
  recapOverride?: LessonRecap | null
): DefiSubLesson[] {
  const recap = recapOverride !== undefined ? recapOverride : getLessonRecap(unitId);
  const gps = recap?.grammarPoints ?? [];
  const lessonCount = Math.max(1, gps.length);
  const topics: Array<string | undefined> = Array.from(
    { length: lessonCount },
    (_, i) => gps[i]?.pattern
  );
  const buckets: string[][] = Array.from({ length: lessonCount }, () => []);

  const activeItems = unitItems.filter((i) => i.unitId === unitId && i.exerciseType !== "reading");
  const vocabItems = activeItems.filter((i) => i.exerciseType === "vocab");
  const practiceItems = activeItems.filter((i) => i.exerciseType !== "vocab");

  // 1. Evenly bundle unit vocabulary (including Découvrir / S'approprier les mots) across the grammar lessons
  vocabItems.forEach((item, idx) => {
    const slot = Math.min(
      lessonCount - 1,
      Math.floor((idx * lessonCount) / Math.max(1, vocabItems.length))
    );
    buckets[slot].push(item.id);
  });

  // 2. Align non-vocab practice items to their matching grammar point while keeping counts balanced
  const topicKeywordGroups = topics.map((t) => (t ? extractKeywords(t) : []));
  const practiceCounts = Array.from({ length: lessonCount }, () => 0);

  const pickBalancedSlot = (): number => {
    let best = 0;
    for (let i = 1; i < lessonCount; i++) {
      if (practiceCounts[i] < practiceCounts[best]) {
        best = i;
      }
    }
    return best;
  };

  for (const item of practiceItems) {
    const blob = itemSearchBlob(item);
    let bestTopicSlot = -1;
    let bestScore = 0;

    for (let slot = 0; slot < lessonCount; slot++) {
      const kws = topicKeywordGroups[slot];
      if (kws.length === 0) continue;
      let score = 0;
      for (const kw of kws) {
        if (blob.includes(kw)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestTopicSlot = slot;
      }
    }

    const chosen = bestTopicSlot >= 0 ? bestTopicSlot : pickBalancedSlot();
    buckets[chosen].push(item.id);
    practiceCounts[chosen] += 1;
  }

  return Array.from({ length: lessonCount }, (_, index) => {
    const num = getDefiGlobalLessonNumber(unitId, index);
    const dossierNum = index < Math.ceil(lessonCount / 2) ? 1 : 2;
    return {
      index,
      globalLessonNumber: num,
      code: `L${num}`,
      labelEn: `Lesson ${num}`,
      labelPt: `Lição ${num}`,
      dossierLabelEn: `Dossier ${dossierNum}`,
      dossierLabelPt: `Dossiê ${dossierNum}`,
      topic: topics[index],
      itemIds: buckets[index],
    };
  });
}

export function getDefiSubLessonLabel(lesson: DefiSubLesson, locale: UiLocale): string {
  return locale === "pt" ? lesson.labelPt : lesson.labelEn;
}

/**
 * Resolve which sub-lesson indices (0..count-1) are currently unlocked for a Défi unit.
 * - If unitStatus is "locked" -> []
 * - If defiUnlockedLessons[unitId] is undefined -> all lessons in the unit (full backward compatibility)
 * - Clamps legacy indices from the earlier 4-slot layout cleanly into 0..count-1 so progress is never lost
 */
export function getUnlockedDefiLessonIndices(
  unitId: string,
  unitStatus: UnitStatus | undefined,
  defiUnlockedLessons?: Record<string, number[]>
): number[] {
  if (!unitStatus || unitStatus === "locked") return [];
  const count = getDefiSubLessonCount(unitId);
  const custom = defiUnlockedLessons?.[unitId];
  if (custom === undefined) {
    return Array.from({ length: count }, (_, i) => i);
  }
  const valid = custom.filter((n) => Number.isInteger(n) && n >= 0);
  if (valid.length === 0) return [];
  return Array.from(new Set(valid.map((n) => Math.min(n, count - 1)))).sort((a, b) => a - b);
}

/**
 * Build a Set of item IDs that are currently locked because their Défi unit is only partially studied.
 * Units that are fully unlocked (all lessons or no partial entry) add nothing to this set.
 */
export function buildLockedDefiItemIdSet(
  items: StudyItem[],
  unitStates: Record<string, UnitStatus>,
  defiUnlockedLessons?: Record<string, number[]>
): Set<string> {
  const locked = new Set<string>();
  if (!defiUnlockedLessons) return locked;

  const partialUnitIds = Object.keys(defiUnlockedLessons).filter((unitId) => {
    if (!isDefiUnitId(unitId)) return false;
    const status = unitStates[unitId] ?? "locked";
    if (status === "locked") return false;
    const unlocked = getUnlockedDefiLessonIndices(unitId, status, defiUnlockedLessons);
    return unlocked.length < getDefiSubLessonCount(unitId);
  });

  if (partialUnitIds.length === 0) return locked;

  const itemsByUnit = new Map<string, StudyItem[]>();
  for (const item of items) {
    if (!partialUnitIds.includes(item.unitId)) continue;
    const arr = itemsByUnit.get(item.unitId);
    if (arr) arr.push(item);
    else itemsByUnit.set(item.unitId, [item]);
  }

  for (const unitId of partialUnitIds) {
    const unlockedSet = new Set(
      getUnlockedDefiLessonIndices(unitId, unitStates[unitId], defiUnlockedLessons)
    );
    const subLessons = getDefiSubLessons(unitId, itemsByUnit.get(unitId) ?? []);
    for (const sub of subLessons) {
      if (!unlockedSet.has(sub.index)) {
        for (const id of sub.itemIds) locked.add(id);
      }
    }
  }

  return locked;
}

/**
 * Toggle a single grammar-point lesson inside a Défi unit, returning the next unit status and
 * updated defiUnlockedLessons map.
 */
export function computeDefiSubLessonToggle(params: {
  unitId: string;
  lessonIndex: number;
  checked: boolean;
  currentStatus: UnitStatus;
  currentDefiUnlockedLessons?: Record<string, number[]>;
}): {
  nextStatus: UnitStatus;
  nextDefiUnlockedLessons: Record<string, number[]>;
} {
  const { unitId, lessonIndex, checked, currentStatus, currentDefiUnlockedLessons } = params;
  const count = getDefiSubLessonCount(unitId);
  const currentUnlocked = new Set(
    getUnlockedDefiLessonIndices(unitId, currentStatus, currentDefiUnlockedLessons)
  );

  if (checked) currentUnlocked.add(lessonIndex);
  else currentUnlocked.delete(lessonIndex);

  const sorted = Array.from(currentUnlocked)
    .filter((n) => n >= 0 && n < count)
    .sort((a, b) => a - b);

  const nextMap: Record<string, number[]> = { ...(currentDefiUnlockedLessons ?? {}) };

  if (sorted.length === 0) {
    delete nextMap[unitId];
    return { nextStatus: "locked", nextDefiUnlockedLessons: nextMap };
  }

  if (sorted.length >= count) {
    delete nextMap[unitId];
    return {
      nextStatus: currentStatus === "maintenance" ? "maintenance" : "sprint",
      nextDefiUnlockedLessons: nextMap,
    };
  }

  nextMap[unitId] = sorted;
  return {
    nextStatus: currentStatus === "maintenance" ? "maintenance" : "sprint",
    nextDefiUnlockedLessons: nextMap,
  };
}
