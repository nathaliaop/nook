import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap, type LessonRecap } from "@/data/lesson-recaps";
import type { StudyItem, UiLocale, UnitStatus } from "@/types/nook";

export interface DefiSubLesson {
  index: number;
  /** Continuous lesson number across Défi 2–3 (1..68). */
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
  const activeItemIdSet = new Set(activeItems.map((i) => i.id));
  const seedUnitItems = SEED_STUDY_ITEMS.filter(
    (i) => i.unitId === unitId && i.exerciseType !== "reading"
  );
  const usesRealCatalog =
    seedUnitItems.length > 0 && seedUnitItems.some((s) => activeItemIdSet.has(s.id));
  const activeById = new Map(activeItems.map((i) => [i.id, i]));
  const seedIdSet = new Set(seedUnitItems.map((i) => i.id));
  const partitionItems = usesRealCatalog
    ? [
        ...seedUnitItems.map((s) => {
          const overrideIdx = activeById.get(s.id)?.defiSubLessonIndex;
          return overrideIdx !== undefined && overrideIdx !== s.defiSubLessonIndex
            ? { ...s, defiSubLessonIndex: overrideIdx }
            : s;
        }),
        ...activeItems.filter((i) => !seedIdSet.has(i.id)),
      ]
    : activeItems;

  const vocabItems = partitionItems.filter((i) => i.exerciseType === "vocab");
  const practiceItems = partitionItems.filter((i) => i.exerciseType !== "vocab");
  const totalVocabInSlot = Array.from({ length: lessonCount }, () => 0);

  // 1. Place unit vocabulary into its exact lesson spread when tagged, otherwise distribute evenly
  vocabItems.forEach((item, idx) => {
    const slot =
      typeof item.defiSubLessonIndex === "number" && Number.isInteger(item.defiSubLessonIndex)
        ? Math.max(0, Math.min(lessonCount - 1, item.defiSubLessonIndex))
        : Math.min(
            lessonCount - 1,
            Math.floor((idx * lessonCount) / Math.max(1, vocabItems.length))
          );
    totalVocabInSlot[slot] += 1;
    if (activeItemIdSet.has(item.id)) {
      buckets[slot].push(item.id);
    }
  });

  // 2. Align non-vocab practice items to their matching grammar point while keeping counts balanced
  const topicKeywordGroups = topics.map((t) => (t ? extractKeywords(t) : []));
  const practiceCounts = Array.from({ length: lessonCount }, () => 0);
  const practiceAssignments: Array<Array<{ id: string; score: number; active: boolean }>> =
    Array.from({ length: lessonCount }, () => []);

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
    practiceAssignments[chosen].push({
      id: item.id,
      score: bestTopicSlot >= 0 ? bestScore : 0,
      active: activeItemIdSet.has(item.id),
    });
    practiceCounts[chosen] += 1;
  }

  // Ensure no sub-lesson is left empty when another slot has surplus practice items.
  // Compute occupancy and donor eligibility across all partitioned items so deleting
  // a card never reshuffles unrelated items between sub-lessons.
  for (let slot = 0; slot < lessonCount; slot++) {
    const totalInSlot = totalVocabInSlot[slot] + practiceAssignments[slot].length;
    if (totalInSlot > 0) continue;

    let donor = -1;
    let donorCount = 1;
    for (let i = 0; i < lessonCount; i++) {
      const slotPracticeCount = practiceAssignments[i].length;
      if (slotPracticeCount > donorCount) {
        donor = i;
        donorCount = slotPracticeCount;
      }
    }
    if (donor < 0) continue;

    // Move the lowest-affinity practice item from the fullest donor slot
    let pickIdx = -1;
    for (let j = 0; j < practiceAssignments[donor].length; j++) {
      const cand = practiceAssignments[donor][j];
      if (pickIdx < 0 || cand.score < practiceAssignments[donor][pickIdx].score) {
        pickIdx = j;
      }
    }
    if (pickIdx >= 0) {
      const [moved] = practiceAssignments[donor].splice(pickIdx, 1);
      practiceAssignments[slot].push(moved);
    }
  }

  for (let slot = 0; slot < lessonCount; slot++) {
    for (const entry of practiceAssignments[slot]) {
      if (entry.active) {
        buckets[slot].push(entry.id);
      }
    }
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
  const custom =
    defiUnlockedLessons &&
    typeof defiUnlockedLessons === "object" &&
    !Array.isArray(defiUnlockedLessons) &&
    Object.hasOwn(defiUnlockedLessons, unitId)
      ? defiUnlockedLessons[unitId]
      : undefined;
  if (!Array.isArray(custom)) {
    return Array.from({ length: count }, (_, i) => i);
  }
  const valid = custom.filter((n) => Number.isInteger(n) && n >= 0);
  if (valid.length === 0) return [];
  return Array.from(new Set(valid.map((n) => Math.min(n, count - 1)))).sort((a, b) => a - b);
}

/**
 * Resolve which unlocked sub-lesson indices (0..count-1) are currently in Vocab prep mode
 * for a Défi unit.
 * - If unitStatus is "locked" -> []
 * - If defiVocabPrepLessons[unitId] is defined -> intersection with unlocked indices
 * - Otherwise -> all unlocked indices if unitStatus === "vocab_prep", else []
 */
export function getDefiVocabPrepLessonIndices(
  unitId: string,
  unitStatus: UnitStatus | undefined,
  defiUnlockedLessons?: Record<string, number[]>,
  defiVocabPrepLessons?: Record<string, number[]>
): number[] {
  const unlocked = getUnlockedDefiLessonIndices(unitId, unitStatus, defiUnlockedLessons);
  if (unlocked.length === 0) return [];
  const unlockedSet = new Set(unlocked);
  const customVocabPrep =
    defiVocabPrepLessons &&
    typeof defiVocabPrepLessons === "object" &&
    !Array.isArray(defiVocabPrepLessons) &&
    Object.hasOwn(defiVocabPrepLessons, unitId)
      ? defiVocabPrepLessons[unitId]
      : undefined;
  if (!Array.isArray(customVocabPrep)) {
    return unitStatus === "vocab_prep" ? unlocked : [];
  }
  const count = getDefiSubLessonCount(unitId);
  return Array.from(
    new Set(
      customVocabPrep
        .filter((n) => Number.isInteger(n) && n >= 0)
        .map((n) => Math.min(n, count - 1))
        .filter((n) => unlockedSet.has(n))
    )
  ).sort((a, b) => a - b);
}

/**
 * Resolve which unlocked sub-lesson indices (0..count-1) are currently in Sprint mode
 * for a Défi unit.
 * - If unitStatus is "locked" -> []
 * - If defiSprintLessons[unitId] is defined -> intersection with unlocked indices (excluding vocab_prep)
 * - Otherwise (legacy fallback) -> all unlocked indices if unitStatus === "sprint", else []
 */
export function getDefiSprintLessonIndices(
  unitId: string,
  unitStatus: UnitStatus | undefined,
  defiUnlockedLessons?: Record<string, number[]>,
  defiSprintLessons?: Record<string, number[]>,
  defiVocabPrepLessons?: Record<string, number[]>
): number[] {
  const unlocked = getUnlockedDefiLessonIndices(unitId, unitStatus, defiUnlockedLessons);
  if (unlocked.length === 0) return [];
  const unlockedSet = new Set(unlocked);
  const vocabPrepSet = new Set(
    getDefiVocabPrepLessonIndices(unitId, unitStatus, defiUnlockedLessons, defiVocabPrepLessons)
  );
  const customSprint =
    defiSprintLessons &&
    typeof defiSprintLessons === "object" &&
    !Array.isArray(defiSprintLessons) &&
    Object.hasOwn(defiSprintLessons, unitId)
      ? defiSprintLessons[unitId]
      : undefined;
  if (!Array.isArray(customSprint)) {
    return unitStatus === "sprint" ? unlocked.filter((n) => !vocabPrepSet.has(n)) : [];
  }
  const count = getDefiSubLessonCount(unitId);
  return Array.from(
    new Set(
      customSprint
        .filter((n) => Number.isInteger(n) && n >= 0)
        .map((n) => Math.min(n, count - 1))
        .filter((n) => unlockedSet.has(n) && !vocabPrepSet.has(n))
    )
  ).sort((a, b) => a - b);
}

/**
 * Resolve the effective status ("locked" | "vocab_prep" | "sprint" | "maintenance") of one individual
 * Défi sub-lesson.
 */
export function getDefiSubLessonStatus(
  unitId: string,
  lessonIndex: number,
  unitStatus: UnitStatus | undefined,
  defiUnlockedLessons?: Record<string, number[]>,
  defiSprintLessons?: Record<string, number[]>,
  defiVocabPrepLessons?: Record<string, number[]>
): UnitStatus {
  const unlocked = getUnlockedDefiLessonIndices(unitId, unitStatus, defiUnlockedLessons);
  if (!unlocked.includes(lessonIndex)) return "locked";
  const vocabPrep = getDefiVocabPrepLessonIndices(
    unitId,
    unitStatus,
    defiUnlockedLessons,
    defiVocabPrepLessons
  );
  if (vocabPrep.includes(lessonIndex)) return "vocab_prep";
  const sprint = getDefiSprintLessonIndices(
    unitId,
    unitStatus,
    defiUnlockedLessons,
    defiSprintLessons,
    defiVocabPrepLessons
  );
  return sprint.includes(lessonIndex) ? "sprint" : "maintenance";
}

/**
 * Find which Défi sub-lesson a given study item belongs to inside its unit.
 */
export function findDefiSubLessonForItem(
  unitId: string,
  itemId: string,
  unitItems: StudyItem[]
): DefiSubLesson | null {
  if (!isDefiUnitId(unitId)) return null;
  const subLessons = getDefiSubLessons(unitId, unitItems);
  for (const sub of subLessons) {
    if (sub.itemIds.includes(itemId)) return sub;
  }
  return null;
}

/**
 * Build a Map<itemId, UnitStatus> for all Défi items that have per-lesson partial unlocks
 * or per-lesson Sprint/Maintenance overrides.
 */
export function buildDefiItemStatusMap(
  items: StudyItem[],
  unitStates: Record<string, UnitStatus>,
  defiUnlockedLessons?: Record<string, number[]>,
  defiSprintLessons?: Record<string, number[]>,
  defiVocabPrepLessons?: Record<string, number[]>
): Map<string, UnitStatus> {
  const statusMap = new Map<string, UnitStatus>();
  const relevantUnitIds = new Set<string>();

  if (defiUnlockedLessons) {
    for (const uid of Object.keys(defiUnlockedLessons)) {
      if (isDefiUnitId(uid)) relevantUnitIds.add(uid);
    }
  }
  if (defiSprintLessons) {
    for (const uid of Object.keys(defiSprintLessons)) {
      if (isDefiUnitId(uid)) relevantUnitIds.add(uid);
    }
  }
  if (defiVocabPrepLessons) {
    for (const uid of Object.keys(defiVocabPrepLessons)) {
      if (isDefiUnitId(uid)) relevantUnitIds.add(uid);
    }
  }
  if (relevantUnitIds.size === 0) return statusMap;

  const itemsByUnit = new Map<string, StudyItem[]>();
  for (const item of items) {
    if (!relevantUnitIds.has(item.unitId)) continue;
    const arr = itemsByUnit.get(item.unitId);
    if (arr) arr.push(item);
    else itemsByUnit.set(item.unitId, [item]);
  }

  for (const unitId of relevantUnitIds) {
    const unitStatus = Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : "locked";
    const subLessons = getDefiSubLessons(unitId, itemsByUnit.get(unitId) ?? []);
    for (const sub of subLessons) {
      const subStatus = getDefiSubLessonStatus(
        unitId,
        sub.index,
        unitStatus,
        defiUnlockedLessons,
        defiSprintLessons,
        defiVocabPrepLessons
      );
      for (const id of sub.itemIds) {
        statusMap.set(id, subStatus);
      }
    }
  }

  return statusMap;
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
    const status = Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : "locked";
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
      getUnlockedDefiLessonIndices(
        unitId,
        Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : undefined,
        defiUnlockedLessons
      )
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
 * Toggle a single grammar-point lesson inside a Défi unit, returning the next unit status,
 * updated defiUnlockedLessons map, defiSprintLessons map, and defiVocabPrepLessons map.
 * Checking a newly studied lesson puts ONLY that lesson into `initialMode` (default "sprint",
 * or "vocab_prep" in the 4-stage Lessons flow) while preserving sibling lessons' existing modes.
 */
export function computeDefiSubLessonToggle(params: {
  unitId: string;
  lessonIndex: number;
  checked: boolean;
  initialMode?: "vocab_prep" | "sprint";
  currentStatus: UnitStatus;
  currentDefiUnlockedLessons?: Record<string, number[]>;
  currentDefiSprintLessons?: Record<string, number[]>;
  currentDefiVocabPrepLessons?: Record<string, number[]>;
}): {
  nextStatus: UnitStatus;
  nextDefiUnlockedLessons: Record<string, number[]>;
  nextDefiSprintLessons: Record<string, number[]>;
  nextDefiVocabPrepLessons: Record<string, number[]>;
} {
  const {
    unitId,
    lessonIndex,
    checked,
    initialMode = "sprint",
    currentStatus,
    currentDefiUnlockedLessons,
    currentDefiSprintLessons,
    currentDefiVocabPrepLessons,
  } = params;
  const count = getDefiSubLessonCount(unitId);
  const currentUnlocked = new Set(
    getUnlockedDefiLessonIndices(unitId, currentStatus, currentDefiUnlockedLessons)
  );
  const currentVocabPrep = new Set(
    getDefiVocabPrepLessonIndices(
      unitId,
      currentStatus,
      currentDefiUnlockedLessons,
      currentDefiVocabPrepLessons
    )
  );
  const currentSprint = new Set(
    getDefiSprintLessonIndices(
      unitId,
      currentStatus,
      currentDefiUnlockedLessons,
      currentDefiSprintLessons,
      currentDefiVocabPrepLessons
    )
  );

  if (checked) {
    currentUnlocked.add(lessonIndex);
    if (initialMode === "vocab_prep") {
      currentVocabPrep.add(lessonIndex);
      currentSprint.delete(lessonIndex);
    } else {
      currentSprint.add(lessonIndex);
      currentVocabPrep.delete(lessonIndex);
    }
  } else {
    currentUnlocked.delete(lessonIndex);
    currentSprint.delete(lessonIndex);
    currentVocabPrep.delete(lessonIndex);
  }

  const sortedUnlocked = Array.from(currentUnlocked)
    .filter((n) => Number.isInteger(n) && n >= 0 && n < count)
    .sort((a, b) => a - b);
  const sortedVocabPrep = Array.from(currentVocabPrep)
    .filter((n) => Number.isInteger(n) && n >= 0 && n < count && currentUnlocked.has(n))
    .sort((a, b) => a - b);
  const sortedSprint = Array.from(currentSprint)
    .filter(
      (n) =>
        Number.isInteger(n) &&
        n >= 0 &&
        n < count &&
        currentUnlocked.has(n) &&
        !currentVocabPrep.has(n)
    )
    .sort((a, b) => a - b);

  const clonePlainIndexMap = (
    raw: Record<string, number[]> | undefined
  ): Record<string, number[]> =>
    raw && typeof raw === "object" && !Array.isArray(raw) ? { ...raw } : {};

  const nextUnlockedMap: Record<string, number[]> = clonePlainIndexMap(currentDefiUnlockedLessons);
  const nextSprintMap: Record<string, number[]> = clonePlainIndexMap(currentDefiSprintLessons);
  const nextVocabPrepMap: Record<string, number[]> = clonePlainIndexMap(
    currentDefiVocabPrepLessons
  );

  if (sortedUnlocked.length === 0) {
    delete nextUnlockedMap[unitId];
    delete nextSprintMap[unitId];
    delete nextVocabPrepMap[unitId];
    return {
      nextStatus: "locked",
      nextDefiUnlockedLessons: nextUnlockedMap,
      nextDefiSprintLessons: nextSprintMap,
      nextDefiVocabPrepLessons: nextVocabPrepMap,
    };
  }

  if (sortedUnlocked.length >= count) {
    delete nextUnlockedMap[unitId];
  } else {
    nextUnlockedMap[unitId] = sortedUnlocked;
  }

  const nextStatus: UnitStatus =
    sortedSprint.length > 0
      ? "sprint"
      : sortedVocabPrep.length > 0
        ? "vocab_prep"
        : "maintenance";

  // Keep defiSprintLessons compact: omit when all unlocked lessons are sprint or none are sprint
  if (
    sortedSprint.length === 0 ||
    (nextStatus === "sprint" && sortedSprint.length === sortedUnlocked.length)
  ) {
    delete nextSprintMap[unitId];
  } else {
    nextSprintMap[unitId] = sortedSprint;
  }

  // Keep defiVocabPrepLessons compact: omit when none are vocab_prep or when unitStatus is vocab_prep and all unlocked are vocab_prep
  if (
    sortedVocabPrep.length === 0 ||
    (nextStatus === "vocab_prep" && sortedVocabPrep.length === sortedUnlocked.length)
  ) {
    delete nextVocabPrepMap[unitId];
  } else {
    nextVocabPrepMap[unitId] = sortedVocabPrep;
  }

  return {
    nextStatus,
    nextDefiUnlockedLessons: nextUnlockedMap,
    nextDefiSprintLessons: nextSprintMap,
    nextDefiVocabPrepLessons: nextVocabPrepMap,
  };
}

/**
 * Switch a single unlocked Défi sub-lesson between "vocab_prep", "sprint", and "maintenance"
 * without affecting its sibling lessons in the same unit.
 */
export function computeDefiSubLessonModeChange(params: {
  unitId: string;
  lessonIndex: number;
  mode: "vocab_prep" | "sprint" | "maintenance";
  currentStatus: UnitStatus;
  currentDefiUnlockedLessons?: Record<string, number[]>;
  currentDefiSprintLessons?: Record<string, number[]>;
  currentDefiVocabPrepLessons?: Record<string, number[]>;
}): {
  nextStatus: UnitStatus;
  nextDefiSprintLessons: Record<string, number[]>;
  nextDefiVocabPrepLessons: Record<string, number[]>;
} {
  const {
    unitId,
    lessonIndex,
    mode,
    currentStatus,
    currentDefiUnlockedLessons,
    currentDefiSprintLessons,
    currentDefiVocabPrepLessons,
  } = params;

  const unlocked = getUnlockedDefiLessonIndices(unitId, currentStatus, currentDefiUnlockedLessons);
  const nextSprintMap: Record<string, number[]> =
    currentDefiSprintLessons &&
    typeof currentDefiSprintLessons === "object" &&
    !Array.isArray(currentDefiSprintLessons)
      ? { ...currentDefiSprintLessons }
      : {};
  const nextVocabPrepMap: Record<string, number[]> =
    currentDefiVocabPrepLessons &&
    typeof currentDefiVocabPrepLessons === "object" &&
    !Array.isArray(currentDefiVocabPrepLessons)
      ? { ...currentDefiVocabPrepLessons }
      : {};

  if (!unlocked.includes(lessonIndex)) {
    return {
      nextStatus: currentStatus,
      nextDefiSprintLessons: nextSprintMap,
      nextDefiVocabPrepLessons: nextVocabPrepMap,
    };
  }

  const vocabPrepSet = new Set(
    getDefiVocabPrepLessonIndices(
      unitId,
      currentStatus,
      currentDefiUnlockedLessons,
      currentDefiVocabPrepLessons
    )
  );
  const sprintSet = new Set(
    getDefiSprintLessonIndices(
      unitId,
      currentStatus,
      currentDefiUnlockedLessons,
      currentDefiSprintLessons,
      currentDefiVocabPrepLessons
    )
  );

  if (mode === "vocab_prep") {
    vocabPrepSet.add(lessonIndex);
    sprintSet.delete(lessonIndex);
  } else if (mode === "sprint") {
    sprintSet.add(lessonIndex);
    vocabPrepSet.delete(lessonIndex);
  } else {
    sprintSet.delete(lessonIndex);
    vocabPrepSet.delete(lessonIndex);
  }

  const sortedVocabPrep = Array.from(vocabPrepSet)
    .filter((n) => unlocked.includes(n))
    .sort((a, b) => a - b);
  const sortedSprint = Array.from(sprintSet)
    .filter((n) => unlocked.includes(n) && !vocabPrepSet.has(n))
    .sort((a, b) => a - b);

  const nextStatus: UnitStatus =
    sortedSprint.length > 0
      ? "sprint"
      : sortedVocabPrep.length > 0
        ? "vocab_prep"
        : "maintenance";

  if (
    sortedSprint.length === 0 ||
    (nextStatus === "sprint" && sortedSprint.length === unlocked.length)
  ) {
    delete nextSprintMap[unitId];
  } else {
    nextSprintMap[unitId] = sortedSprint;
  }

  if (
    sortedVocabPrep.length === 0 ||
    (nextStatus === "vocab_prep" && sortedVocabPrep.length === unlocked.length)
  ) {
    delete nextVocabPrepMap[unitId];
  } else {
    nextVocabPrepMap[unitId] = sortedVocabPrep;
  }

  return {
    nextStatus,
    nextDefiSprintLessons: nextSprintMap,
    nextDefiVocabPrepLessons: nextVocabPrepMap,
  };
}

const DB_SPRINT_KEY = "__sprint";
const DB_UNLOCKED_KEY = "__unlocked";
const DB_PACKED_MARKER_KEY = "__v";

/**
 * Pack defiUnlockedLessons + defiSprintLessons into the single existing
 * `user_settings.defi_unlocked_lessons` JSONB column so multi-device sync
 * works immediately without requiring a new Postgres column migration.
 */
const UNSAFE_DEFI_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function encodeDefiLessonsForDb(
  defiUnlockedLessons?: Record<string, number[]>,
  defiSprintLessons?: Record<string, number[]>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const cleanUnlocked = sanitizeDefiLessonIndexMap(defiUnlockedLessons);
  if (cleanUnlocked) {
    for (const [k, v] of Object.entries(cleanUnlocked)) {
      out[k] = v;
    }
  }
  const cleanSprint = sanitizeDefiLessonIndexMap(defiSprintLessons);
  if (cleanSprint && Object.keys(cleanSprint).length > 0) {
    out[DB_SPRINT_KEY] = cleanSprint;
  }
  return out;
}

export function sanitizeDefiLessonIndexMap(
  raw: unknown
): Record<string, number[]> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, number[]> = {};
  for (const [unitId, val] of Object.entries(raw as Record<string, unknown>)) {
    const cleanId = unitId.trim();
    if (
      !cleanId ||
      cleanId === DB_SPRINT_KEY ||
      cleanId === DB_UNLOCKED_KEY ||
      cleanId === DB_PACKED_MARKER_KEY ||
      UNSAFE_DEFI_KEYS.has(cleanId) ||
      !Array.isArray(val)
    ) {
      continue;
    }
    const nums = Array.from(
      new Set(val.filter((n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0))
    ).sort((a, b) => a - b);
    if (nums.length > 0) {
      out[cleanId] = nums;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * Unpack `user_settings.defi_unlocked_lessons` JSONB back into clean
 * `defiUnlockedLessons` and `defiSprintLessons` maps.
 */
export function decodeDefiLessonsFromDb(raw: unknown): {
  defiUnlockedLessons: Record<string, number[]> | undefined;
  defiSprintLessons: Record<string, number[]> | undefined;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { defiUnlockedLessons: undefined, defiSprintLessons: undefined };
  }
  const obj = raw as Record<string, unknown>;
  return {
    defiUnlockedLessons: sanitizeDefiLessonIndexMap(obj),
    defiSprintLessons: sanitizeDefiLessonIndexMap(obj[DB_SPRINT_KEY]),
  };
}

/**
 * Pack defiVocabPrepLessons together with defiUnlockedLessons and defiSprintLessons inside
 * `user_settings.defi_vocab_prep_lessons` so multi-device sync of partial Défi unlocks and
 * Sprint overrides works reliably even when the `defi_unlocked_lessons` column is not migrated.
 * Older clients calling `sanitizeDefiLessonIndexMap()` ignore object/number metadata keys.
 */
export function encodeDefiVocabPrepForDb(
  defiVocabPrepLessons?: Record<string, number[]>,
  defiUnlockedLessons?: Record<string, number[]>,
  defiSprintLessons?: Record<string, number[]>
): Record<string, unknown> {
  const out: Record<string, unknown> = {
    [DB_PACKED_MARKER_KEY]: 1,
  };
  const cleanVocabPrep = sanitizeDefiLessonIndexMap(defiVocabPrepLessons);
  if (cleanVocabPrep) {
    for (const [k, v] of Object.entries(cleanVocabPrep)) {
      out[k] = v;
    }
  }
  const cleanUnlocked = sanitizeDefiLessonIndexMap(defiUnlockedLessons);
  if (cleanUnlocked && Object.keys(cleanUnlocked).length > 0) {
    out[DB_UNLOCKED_KEY] = cleanUnlocked;
  }
  const cleanSprint = sanitizeDefiLessonIndexMap(defiSprintLessons);
  if (cleanSprint && Object.keys(cleanSprint).length > 0) {
    out[DB_SPRINT_KEY] = cleanSprint;
  }
  return out;
}

/**
 * Unpack `user_settings.defi_vocab_prep_lessons` JSONB into `defiVocabPrepLessons` and
 * optional fallback `defiUnlockedLessons` / `defiSprintLessons`.
 */
export function decodeDefiVocabPrepFromDb(raw: unknown): {
  defiVocabPrepLessons: Record<string, number[]> | undefined;
  defiUnlockedLessons: Record<string, number[]> | undefined;
  defiSprintLessons: Record<string, number[]> | undefined;
  hasPackedDefiState: boolean;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      defiVocabPrepLessons: undefined,
      defiUnlockedLessons: undefined,
      defiSprintLessons: undefined,
      hasPackedDefiState: false,
    };
  }
  const obj = raw as Record<string, unknown>;
  const hasPackedDefiState =
    DB_PACKED_MARKER_KEY in obj || DB_UNLOCKED_KEY in obj || DB_SPRINT_KEY in obj;
  return {
    defiVocabPrepLessons: sanitizeDefiLessonIndexMap(obj),
    defiUnlockedLessons: sanitizeDefiLessonIndexMap(obj[DB_UNLOCKED_KEY]),
    defiSprintLessons: sanitizeDefiLessonIndexMap(obj[DB_SPRINT_KEY]),
    hasPackedDefiState,
  };
}

function stripTrailingParen(text: string): string {
  return text.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

/**
 * Format a single Défi lesson's display title consistently across /lessons and /lessons/[unitId].
 */
export function formatDefiLessonTitle(
  unitTitle: string,
  sub: DefiSubLesson,
  locale: UiLocale
): string {
  const topic = sub.topic?.trim();
  if (topic) return topic;
  const unitTheme = stripTrailingParen(unitTitle);
  const fallbackLabel =
    locale === "pt" ? sub.dossierLabelPt : sub.dossierLabelEn;
  return unitTheme ? `${unitTheme}: ${fallbackLabel}` : fallbackLabel;
}

/**
 * Resolve which Défi sub-lesson index (0..count-1) should be shown for a recap page.
 * Uses ?lesson=N when valid, otherwise picks the first Sprint sub-lesson, else first
 * Vocab prep sub-lesson, else first unlocked sub-lesson, else 0.
 */
export function resolveDefiSubLessonIndex(
  unitId: string,
  rawLessonParam: string | null | undefined,
  options?: {
    unitStatus?: UnitStatus;
    defiUnlockedLessons?: Record<string, number[]>;
    defiSprintLessons?: Record<string, number[]>;
    defiVocabPrepLessons?: Record<string, number[]>;
  }
): number {
  const count = getDefiSubLessonCount(unitId);
  if (rawLessonParam !== null && rawLessonParam !== undefined && rawLessonParam.trim() !== "") {
    const parsed = Number(rawLessonParam);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < count) {
      return parsed;
    }
  }
  const status = options?.unitStatus;
  if (status && status !== "locked") {
    const sprintIndices = getDefiSprintLessonIndices(
      unitId,
      status,
      options?.defiUnlockedLessons,
      options?.defiSprintLessons,
      options?.defiVocabPrepLessons
    );
    if (sprintIndices.length > 0) return sprintIndices[0];
    const vocabPrepIndices = getDefiVocabPrepLessonIndices(
      unitId,
      status,
      options?.defiUnlockedLessons,
      options?.defiVocabPrepLessons
    );
    if (vocabPrepIndices.length > 0) return vocabPrepIndices[0];
    const unlockedIndices = getUnlockedDefiLessonIndices(
      unitId,
      status,
      options?.defiUnlockedLessons
    );
    if (unlockedIndices.length > 0) return unlockedIndices[0];
  }
  return 0;
}

/**
 * Match a grammar-point label (e.g. from relatedLessons or essay nudges) to the
 * corresponding sub-lesson index inside a Défi unit.
 */
export function findDefiSubLessonIndexByLabel(
  unitId: string,
  label: string
): number | null {
  if (!isDefiUnitId(unitId)) return null;
  const recap = getLessonRecap(unitId);
  const gps = recap?.grammarPoints ?? [];
  if (gps.length === 0) return null;

  const normLabel = normalizeForMatch(label);
  const normShort = normalizeForMatch(stripTrailingParen(label));

  // 1. Direct normalized inclusion against pattern or stripped pattern
  for (let i = 0; i < gps.length; i++) {
    const pat = normalizeForMatch(gps[i].pattern);
    const patShort = normalizeForMatch(stripTrailingParen(gps[i].pattern));
    if (
      (normShort.length >= 3 && (pat.includes(normShort) || normShort.includes(patShort))) ||
      (normLabel.length >= 3 && (pat.includes(normLabel) || normLabel.includes(pat)))
    ) {
      return i;
    }
  }

  // 2. Keyword overlap fallback (using >= 3-char tokens; down-weight generic head-words like "pronoms" so specific terms like "indefinis" win ties)
  const genericTokens = new Set([
    "les",
    "des",
    "une",
    "aux",
    "pour",
    "avec",
    "dans",
    "sur",
    "par",
    "plus",
    "que",
    "qui",
    "pronom",
    "pronoms",
    "verbe",
    "verbes",
    "temps",
    "forme",
    "formes",
    "expression",
    "exprimer",
  ]);
  const labelTokens = normLabel.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  if (labelTokens.length === 0) return null;

  let bestIdx = -1;
  let bestScore = 0;
  for (let i = 0; i < gps.length; i++) {
    const patTokens = new Set(
      normalizeForMatch(gps[i].pattern)
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 3)
    );
    let score = 0;
    for (const tok of labelTokens) {
      if (patTokens.has(tok)) {
        score += genericTokens.has(tok) ? 0.5 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx >= 0 ? bestIdx : null;
}

/**
 * Build a /lessons/[unitId] href scoped to a specific Défi sub-lesson when provided.
 */
export function buildDefiLessonHref(
  unitId: string,
  lessonIndex?: number | null,
  extraParams?: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  if (lessonIndex !== undefined && lessonIndex !== null && Number.isInteger(lessonIndex) && lessonIndex >= 0) {
    params.set("lesson", String(lessonIndex));
  }
  if (extraParams) {
    for (const [key, value] of Object.entries(extraParams)) {
      if (value !== undefined) params.set(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `/lessons/${unitId}?${qs}` : `/lessons/${unitId}`;
}

/**
 * Format a compact Défi lesson code without the book/unit number (e.g. `L87` -> `Défi L87`).
 */
export function formatDefiLessonCode(_unitCode: string, subCode: string): string {
  return `Défi ${subCode}`;
}

