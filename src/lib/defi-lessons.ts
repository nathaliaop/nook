import { getLessonRecap, type LessonRecap } from "@/data/lesson-recaps";
import type { StudyItem, UiLocale, UnitStatus } from "@/types/nook";

export const DEFI_SUB_LESSON_COUNT = 4;
export const ALL_DEFI_SUB_LESSONS: ReadonlyArray<number> = [0, 1, 2, 3];

export interface DefiSubLesson {
  index: number;
  /** Continuous lesson number across Défi 1–3 (1..100). */
  globalLessonNumber: number;
  code: string;
  labelEn: string;
  labelPt: string;
  dossierLabelEn: string;
  dossierLabelPt: string;
  topic?: string;
  itemIds: string[];
}

const DEFI_BOOK_UNIT_OFFSETS: Record<number, number> = {
  1: 0, // Défi 1: U1–U8 -> L1–L32
  2: 8, // Défi 2: U1–U8 -> L33–L64
  3: 16, // Défi 3: U1–U9 -> L65–L100
};

export function isDefiUnitId(unitId: string): boolean {
  return unitId.startsWith("defi-");
}

export function getDefiGlobalLessonNumber(unitId: string, subIndex: number): number {
  const match = /^defi-(\d+)-(\d+)$/.exec(unitId);
  if (!match) return subIndex + 1;
  const book = Number(match[1]);
  const unitNum = Number(match[2]);
  const bookOffset = DEFI_BOOK_UNIT_OFFSETS[book] ?? 0;
  return (bookOffset + Math.max(0, unitNum - 1)) * DEFI_SUB_LESSON_COUNT + subIndex + 1;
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
    "dans",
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

function mapGrammarTopicsToLessons(recap?: LessonRecap | null): Array<string | undefined> {
  const topics: Array<string | undefined> = [undefined, undefined, undefined, undefined];
  const gps = recap?.grammarPoints ?? [];
  if (gps.length === 1) {
    topics[0] = gps[0].pattern;
  } else if (gps.length === 2) {
    topics[0] = gps[0].pattern;
    topics[2] = gps[1].pattern;
  } else if (gps.length === 3) {
    topics[0] = gps[0].pattern;
    topics[1] = gps[1].pattern;
    topics[2] = gps[2].pattern;
  } else if (gps.length >= 4) {
    topics[0] = gps[0].pattern;
    topics[1] = gps[1].pattern;
    topics[2] = gps[2].pattern;
    topics[3] = gps[3].pattern;
  }
  return topics;
}

/**
 * Partition a Défi unit's study items deterministically across its 4 double-page class lessons:
 * - Dossier 1 · Lesson 1, Dossier 1 · Lesson 2, Dossier 2 · Lesson 1, Dossier 2 · Lesson 2
 * Each lesson receives an even share of the unit's vocabulary plus active grammar/listening/speaking cards,
 * keeping grammar items aligned to their matching topic's dossier whenever keywords match.
 */
export function getDefiSubLessons(
  unitId: string,
  unitItems: StudyItem[],
  recapOverride?: LessonRecap | null
): DefiSubLesson[] {
  const recap = recapOverride !== undefined ? recapOverride : getLessonRecap(unitId);
  const topics = mapGrammarTopicsToLessons(recap);
  const buckets: string[][] = [[], [], [], []];

  const activeItems = unitItems.filter((i) => i.unitId === unitId && i.exerciseType !== "reading");
  const vocabItems = activeItems.filter((i) => i.exerciseType === "vocab");
  const practiceItems = activeItems.filter((i) => i.exerciseType !== "vocab");

  // 1. Evenly split vocabulary across the 4 lessons in syllabus order (typically 4 words per class)
  vocabItems.forEach((item, idx) => {
    const slot = Math.min(
      DEFI_SUB_LESSON_COUNT - 1,
      Math.floor((idx * DEFI_SUB_LESSON_COUNT) / Math.max(1, vocabItems.length))
    );
    buckets[slot].push(item.id);
  });

  // 2. Assign non-vocab practice items: align to matching grammar topic dossier while keeping counts balanced
  const topicKeywordGroups = topics.map((t) => (t ? extractKeywords(t) : []));
  const practiceCounts = [0, 0, 0, 0];

  const pickBalancedSlot = (preferred: number[]): number => {
    const candidates = preferred.length > 0 ? preferred : [0, 1, 2, 3];
    let best = candidates[0];
    for (const c of candidates) {
      if (practiceCounts[c] < practiceCounts[best]) {
        best = c;
      }
    }
    return best;
  };

  for (const item of practiceItems) {
    const blob = itemSearchBlob(item);
    let bestTopicSlot = -1;
    let bestScore = 0;

    for (let slot = 0; slot < DEFI_SUB_LESSON_COUNT; slot++) {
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

    let chosen: number;
    if (bestTopicSlot >= 0) {
      // For 2-topic units (topics at 0 and 2), allow spreading across the matching Dossier's 2 lessons
      const dossierSlots =
        topics[1] === undefined && bestTopicSlot === 0
          ? [0, 1]
          : topics[3] === undefined && bestTopicSlot === 2
            ? [2, 3]
            : [bestTopicSlot];
      chosen = pickBalancedSlot(dossierSlots);
    } else {
      chosen = pickBalancedSlot([0, 1, 2, 3]);
    }

    buckets[chosen].push(item.id);
    practiceCounts[chosen] += 1;
  }

  return ALL_DEFI_SUB_LESSONS.map((index) => {
    const num = getDefiGlobalLessonNumber(unitId, index);
    const dossierNum = index < 2 ? 1 : 2;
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
 * Resolve which sub-lesson indices (0..3) are currently unlocked for a Défi unit.
 * - If unitStatus is "locked" -> []
 * - If defiUnlockedLessons[unitId] is undefined -> all 4 lessons [0, 1, 2, 3] (full backward compatibility)
 */
export function getUnlockedDefiLessonIndices(
  unitId: string,
  unitStatus: UnitStatus | undefined,
  defiUnlockedLessons?: Record<string, number[]>
): number[] {
  if (!unitStatus || unitStatus === "locked") return [];
  const custom = defiUnlockedLessons?.[unitId];
  if (custom === undefined) return [...ALL_DEFI_SUB_LESSONS];
  return Array.from(
    new Set(custom.filter((n) => Number.isInteger(n) && n >= 0 && n < DEFI_SUB_LESSON_COUNT))
  ).sort((a, b) => a - b);
}

/**
 * Build a Set of item IDs that are currently locked because their Défi unit is only partially studied.
 * Units that are fully unlocked (all 4 lessons or no partial entry) add nothing to this set.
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
    return unlocked.length < DEFI_SUB_LESSON_COUNT;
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
 * Toggle a single sub-lesson (0..3) inside a Défi unit, returning the next unit status and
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
  const currentUnlocked = new Set(
    getUnlockedDefiLessonIndices(unitId, currentStatus, currentDefiUnlockedLessons)
  );

  if (checked) currentUnlocked.add(lessonIndex);
  else currentUnlocked.delete(lessonIndex);

  const sorted = Array.from(currentUnlocked)
    .filter((n) => n >= 0 && n < DEFI_SUB_LESSON_COUNT)
    .sort((a, b) => a - b);

  const nextMap: Record<string, number[]> = { ...(currentDefiUnlockedLessons ?? {}) };

  if (sorted.length === 0) {
    delete nextMap[unitId];
    return { nextStatus: "locked", nextDefiUnlockedLessons: nextMap };
  }

  if (sorted.length >= DEFI_SUB_LESSON_COUNT) {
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
