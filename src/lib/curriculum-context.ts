import { getLessonRecap } from "@/data/lesson-recaps";
import { localizeUnit } from "@/i18n/localize";
import {
  findDefiSubLessonIndexByLabel,
  getDefiSprintLessonIndices,
  getDefiSubLessonStatus,
  getDefiVocabPrepLessonIndices,
  getUnlockedDefiLessonIndices,
  isDefiUnitId,
} from "@/lib/defi-lessons";
import {
  getBkbKanjiUnitCodeMap,
  getStudiedBkbKanjiSet,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import type {
  CurriculumUnit,
  Language,
  StudyItem,
  UiLocale,
  UnitStatus,
} from "@/types/nook";

const TRACK_LABELS: Record<string, string> = {
  mnn: "MNN",
  bkb: "BKB",
  defi: "Défi",
};

export interface GrammarNudgeLink {
  label: string;
  labelPt?: string;
  unitId: string;
  unitCode: string;
}

export interface DefiUnlockContext {
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
}

function isUnitSprintActive(
  unitStates: Record<string, UnitStatus>,
  unitId: string,
  defi?: DefiUnlockContext
): boolean {
  const status = Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : "locked";
  if (status === "locked") return false;
  if (isDefiUnitId(unitId) && defi) {
    return (
      getDefiSprintLessonIndices(
        unitId,
        status,
        defi.defiUnlockedLessons,
        defi.defiSprintLessons,
        defi.defiVocabPrepLessons
      ).length > 0
    );
  }
  return status === "sprint";
}

export function isUnitUnlocked(
  unitStates: Record<string, UnitStatus>,
  unitId: string,
  defi?: DefiUnlockContext
): boolean {
  const status = Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : "locked";
  if (status === "locked") return false;
  if (isDefiUnitId(unitId) && defi) {
    const unlocked = getUnlockedDefiLessonIndices(unitId, status, defi.defiUnlockedLessons);
    if (unlocked.length === 0) return false;
    const vocabPrepSet = new Set(
      getDefiVocabPrepLessonIndices(
        unitId,
        status,
        defi.defiUnlockedLessons,
        defi.defiVocabPrepLessons
      )
    );
    return unlocked.some((idx) => !vocabPrepSet.has(idx));
  }
  return status === "sprint" || status === "maintenance";
}

function isUnitVocabPrepActive(
  unitStates: Record<string, UnitStatus>,
  unitId: string,
  defi?: DefiUnlockContext
): boolean {
  const status = Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : "locked";
  if (status === "locked") return false;
  if (isDefiUnitId(unitId) && defi) {
    return (
      getDefiVocabPrepLessonIndices(
        unitId,
        status,
        defi.defiUnlockedLessons,
        defi.defiVocabPrepLessons
      ).length > 0
    );
  }
  return status === "vocab_prep";
}

export function formatUnitDisplayCode(unit: Pick<CurriculumUnit, "track" | "code">): string {
  if (/^(?:(?:[MKHA]|D\d?)-|(?:hiragana|katakana)\b)/i.test(unit.code)) return unit.code;
  const label = TRACK_LABELS[unit.track] ?? unit.track.toUpperCase();
  return unit.code.toLowerCase().startsWith(label.toLowerCase())
    ? unit.code
    : `${label} ${unit.code}`;
}

/**
 * Resolve the learner's active unit ID for a language (used for Google Docs sync and
 * context-aware suggestions):
 * 1. Highest sortOrder Sprint unit in the primary course track (mnn for JP, defi for FR)
 * 2. Highest sortOrder unlocked Maintenance/mixed unit in the primary course track
 * 3. Highest sortOrder Vocab Prep unit in the primary course track
 * 4. Same Sprint -> Maintenance/mixed -> Vocab Prep fallback in any track for that language
 * 5. First unit in the primary course track, or safe fallback ID
 */
export function getActiveUnitIdForLanguage(
  units: Array<Pick<CurriculumUnit, "id" | "track" | "language" | "sortOrder">>,
  unitStates: Record<string, UnitStatus>,
  language: Language,
  defi?: DefiUnlockContext
): string {
  const primaryTrack = language === "JP" ? "mnn" : "defi";
  const langUnits = units
    .filter((u) => u.language === language)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const primaryUnits = langUnits.filter((u) => u.track === primaryTrack);
  const primarySprint = primaryUnits.filter((u) => isUnitSprintActive(unitStates, u.id, defi));
  if (primarySprint.length > 0) {
    return primarySprint[primarySprint.length - 1].id;
  }

  const primaryUnlocked = primaryUnits.filter((u) => isUnitUnlocked(unitStates, u.id, defi));
  if (primaryUnlocked.length > 0) {
    return primaryUnlocked[primaryUnlocked.length - 1].id;
  }

  const primaryVocabPrep = primaryUnits.filter((u) => isUnitVocabPrepActive(unitStates, u.id, defi));
  if (primaryVocabPrep.length > 0) {
    return primaryVocabPrep[primaryVocabPrep.length - 1].id;
  }

  const anySprint = langUnits.filter((u) => isUnitSprintActive(unitStates, u.id, defi));
  if (anySprint.length > 0) {
    return anySprint[anySprint.length - 1].id;
  }

  const anyUnlocked = langUnits.filter((u) => isUnitUnlocked(unitStates, u.id, defi));
  if (anyUnlocked.length > 0) {
    return anyUnlocked[anyUnlocked.length - 1].id;
  }

  const anyVocabPrep = langUnits.filter((u) => isUnitVocabPrepActive(unitStates, u.id, defi));
  if (anyVocabPrep.length > 0) {
    return anyVocabPrep[anyVocabPrep.length - 1].id;
  }

  if (primaryUnits.length > 0) {
    return primaryUnits[0].id;
  }

  return language === "JP" ? "mnn-1" : "defi-1-1";
}

function getUnlockedGrammarPointsForUnit(
  unitId: string,
  unitStates: Record<string, UnitStatus>,
  defi?: DefiUnlockContext
) {
  const recap = getLessonRecap(unitId);
  if (!recap || recap.grammarPoints.length === 0) return [];
  if (!isDefiUnitId(unitId) || !defi) return recap.grammarPoints;

  const status = Object.hasOwn(unitStates, unitId) ? unitStates[unitId] : "locked";
  const unlocked = getUnlockedDefiLessonIndices(unitId, status, defi.defiUnlockedLessons);
  const vocabPrepSet = new Set(
    getDefiVocabPrepLessonIndices(
      unitId,
      status,
      defi.defiUnlockedLessons,
      defi.defiVocabPrepLessons
    )
  );
  const sprintSet = new Set(
    getDefiSprintLessonIndices(
      unitId,
      status,
      defi.defiUnlockedLessons,
      defi.defiSprintLessons,
      defi.defiVocabPrepLessons
    )
  );
  const activeIndices = unlocked
    .filter((idx) => !vocabPrepSet.has(idx) && idx >= 0 && idx < recap.grammarPoints.length)
    .sort((a, b) => {
      const aSprint = sprintSet.has(a) ? 1 : 0;
      const bSprint = sprintSet.has(b) ? 1 : 0;
      if (aSprint !== bSprint) return bSprint - aSprint;
      return a - b;
    });
  return activeIndices.map((idx) => recap.grammarPoints[idx]);
}

/**
 * Filter preferred Essay grammar nudges strictly to the learner's unlocked lessons.
 * When fewer than `maxCount` static nudges are unlocked, backfills automatically from
 * the learner's active Sprint / most recently unlocked lesson recaps so locked future
 * grammar is never nudged.
 */
export function selectUnlockedGrammarNudges(params: {
  preferredNudges: GrammarNudgeLink[];
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  language: Language;
  maxCount?: number;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
}): GrammarNudgeLink[] {
  const maxCount = params.maxCount ?? 2;
  const defi: DefiUnlockContext | undefined =
    params.defiUnlockedLessons || params.defiSprintLessons || params.defiVocabPrepLessons
      ? {
          defiUnlockedLessons: params.defiUnlockedLessons,
          defiSprintLessons: params.defiSprintLessons,
          defiVocabPrepLessons: params.defiVocabPrepLessons,
        }
      : undefined;
  const kept: GrammarNudgeLink[] = [];
  const seenUnits = new Set<string>();

  for (const nudge of params.preferredNudges) {
    if (!isUnitUnlocked(params.unitStates, nudge.unitId, defi)) continue;
    if (isDefiUnitId(nudge.unitId) && defi) {
      const subIdx = findDefiSubLessonIndexByLabel(nudge.unitId, nudge.label);
      if (subIdx !== null) {
        const unitStatus = Object.hasOwn(params.unitStates, nudge.unitId)
          ? params.unitStates[nudge.unitId]
          : "locked";
        const subStatus = getDefiSubLessonStatus(
          nudge.unitId,
          subIdx,
          unitStatus,
          defi.defiUnlockedLessons,
          defi.defiSprintLessons,
          defi.defiVocabPrepLessons
        );
        if (subStatus !== "sprint" && subStatus !== "maintenance") continue;
      }
    }
    kept.push(nudge);
    seenUnits.add(nudge.unitId);
    if (kept.length >= maxCount) return kept;
  }

  const primaryTrack = params.language === "JP" ? "mnn" : "defi";
  const unlockedPrimary = params.units
    .filter(
      (u) =>
        u.language === params.language &&
        u.track === primaryTrack &&
        isUnitUnlocked(params.unitStates, u.id, defi)
    )
    .sort((a, b) => {
      const aSprint = isUnitSprintActive(params.unitStates, a.id, defi) ? 1 : 0;
      const bSprint = isUnitSprintActive(params.unitStates, b.id, defi) ? 1 : 0;
      if (aSprint !== bSprint) return bSprint - aSprint;
      return b.sortOrder - a.sortOrder;
    });

  for (const unit of unlockedPrimary) {
    if (seenUnits.has(unit.id)) continue;
    const firstPoint = getUnlockedGrammarPointsForUnit(unit.id, params.unitStates, defi)[0];
    if (!firstPoint) continue;
    kept.push({
      label: firstPoint.pattern,
      ...(params.language === "JP" ? { labelPt: localizeUnit(unit, "pt").title } : {}),
      unitId: unit.id,
      unitCode: formatUnitDisplayCode(unit),
    });
    seenUnits.add(unit.id);
    if (kept.length >= maxCount) break;
  }

  return kept;
}

/**
 * Synthesize calm lesson-grammar Chat topics from the learner's actually unlocked
 * Sprint / recent lessons (used when an early-stage learner hasn't unlocked the
 * upper-level static grammar topics yet).
 */
export function buildUnlockedChatGrammarTopics(params: {
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  language: Language;
  excludeUnitIds?: Set<string>;
  maxCount?: number;
  locale?: UiLocale;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
}): Array<{
  title: string;
  subtitle: string;
  targetGrammar: string;
  unitIds: string[];
}> {
  const maxCount = params.maxCount ?? 3;
  const defi: DefiUnlockContext | undefined =
    params.defiUnlockedLessons || params.defiSprintLessons || params.defiVocabPrepLessons
      ? {
          defiUnlockedLessons: params.defiUnlockedLessons,
          defiSprintLessons: params.defiSprintLessons,
          defiVocabPrepLessons: params.defiVocabPrepLessons,
        }
      : undefined;
  const primaryTrack = params.language === "JP" ? "mnn" : "defi";
  const unlockedPrimary = params.units
    .filter(
      (u) =>
        u.language === params.language &&
        u.track === primaryTrack &&
        isUnitUnlocked(params.unitStates, u.id, defi) &&
        !params.excludeUnitIds?.has(u.id)
    )
    .sort((a, b) => {
      const aSprint = isUnitSprintActive(params.unitStates, a.id, defi) ? 1 : 0;
      const bSprint = isUnitSprintActive(params.unitStates, b.id, defi) ? 1 : 0;
      if (aSprint !== bSprint) return bSprint - aSprint;
      return b.sortOrder - a.sortOrder;
    });

  const out: Array<{
    title: string;
    subtitle: string;
    targetGrammar: string;
    unitIds: string[];
  }> = [];

  for (const unit of unlockedPrimary) {
    const unlockedPoints = getUnlockedGrammarPointsForUnit(unit.id, params.unitStates, defi);
    if (unlockedPoints.length === 0) continue;
    const patterns = unlockedPoints
      .slice(0, 2)
      .map((p) => p.pattern)
      .join(" / ");
    const displayCode = formatUnitDisplayCode(unit);
    const localizedTitle = params.locale === "pt" ? localizeUnit(unit, "pt").title : unit.title;
    const targetGrammar =
      params.language === "JP" && params.locale === "pt"
        ? `${displayCode}: ${localizedTitle}`.slice(0, 160)
        : `${displayCode}: ${patterns}`.slice(0, 160);
    out.push({
      title: localizedTitle,
      subtitle:
        params.language === "JP"
          ? params.locale === "pt"
            ? `Conversa do dia a dia usando os padrões de ${displayCode}`
            : `Everyday chat using your ${displayCode} patterns`
          : `Échange naturel autour de ${displayCode}`,
      targetGrammar,
      unitIds: [unit.id],
    });
    if (out.length >= maxCount) break;
  }

  return out;
}

export interface UnlockedCurriculumProfile {
  summary: string;
  activeUnitId: string;
  studiedKanji: string[];
  studiedKanjiUnitCodes: Record<string, string>;
}

/**
 * Unified snapshot of a learner's actual unlocked progress for a language,
 * suitable for passing to Ask nook, Essay grading, Chat, and Google Docs sync.
 */
export function buildUnlockedCurriculumProfile(params: {
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  items: StudyItem[];
  language: Language;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
}): UnlockedCurriculumProfile {
  const defi: DefiUnlockContext | undefined =
    params.defiUnlockedLessons || params.defiSprintLessons || params.defiVocabPrepLessons
      ? {
          defiUnlockedLessons: params.defiUnlockedLessons,
          defiSprintLessons: params.defiSprintLessons,
          defiVocabPrepLessons: params.defiVocabPrepLessons,
        }
      : undefined;
  const summary = summarizeUnlockedCurriculum(
    params.units,
    params.unitStates,
    params.language
  );
  const activeUnitId = getActiveUnitIdForLanguage(
    params.units,
    params.unitStates,
    params.language,
    defi
  );

  if (params.language !== "JP") {
    return {
      summary,
      activeUnitId,
      studiedKanji: [],
      studiedKanjiUnitCodes: {},
    };
  }

  const studiedSet = getStudiedBkbKanjiSet(params.unitStates, params.items);
  const codeMap = getBkbKanjiUnitCodeMap(params.items);
  const studiedKanji = Array.from(studiedSet);
  const studiedKanjiUnitCodes: Record<string, string> = {};
  for (const ch of studiedKanji) {
    const code = codeMap.get(ch);
    if (code) studiedKanjiUnitCodes[ch] = code;
  }

  return {
    summary,
    activeUnitId,
    studiedKanji,
    studiedKanjiUnitCodes,
  };
}
