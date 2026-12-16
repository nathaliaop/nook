import { getLessonRecap } from "@/data/lesson-recaps";
import { localizeUnit } from "@/i18n/localize";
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

export function isUnitUnlocked(
  unitStates: Record<string, UnitStatus>,
  unitId: string
): boolean {
  const status = unitStates[unitId] ?? "locked";
  return status === "sprint" || status === "maintenance";
}

export function formatUnitDisplayCode(unit: Pick<CurriculumUnit, "track" | "code">): string {
  const label = TRACK_LABELS[unit.track] ?? unit.track.toUpperCase();
  return unit.code.toLowerCase().startsWith(label.toLowerCase())
    ? unit.code
    : `${label} ${unit.code}`;
}

/**
 * Resolve the learner's active unit ID for a language (used for Google Docs sync and
 * context-aware suggestions):
 * 1. Highest sortOrder Sprint unit in the primary course track (mnn for JP, defi for FR)
 * 2. Highest sortOrder unlocked Maintenance unit in the primary course track
 * 3. Highest sortOrder unlocked unit in any track for that language
 * 4. First unit in the primary course track, or safe fallback ID
 */
export function getActiveUnitIdForLanguage(
  units: Array<Pick<CurriculumUnit, "id" | "track" | "language" | "sortOrder">>,
  unitStates: Record<string, UnitStatus>,
  language: Language
): string {
  const primaryTrack = language === "JP" ? "mnn" : "defi";
  const langUnits = units
    .filter((u) => u.language === language)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const primaryUnits = langUnits.filter((u) => u.track === primaryTrack);
  const primarySprint = primaryUnits.filter((u) => unitStates[u.id] === "sprint");
  if (primarySprint.length > 0) {
    return primarySprint[primarySprint.length - 1].id;
  }

  const primaryUnlocked = primaryUnits.filter((u) => isUnitUnlocked(unitStates, u.id));
  if (primaryUnlocked.length > 0) {
    return primaryUnlocked[primaryUnlocked.length - 1].id;
  }

  const anySprint = langUnits.filter((u) => unitStates[u.id] === "sprint");
  if (anySprint.length > 0) {
    return anySprint[anySprint.length - 1].id;
  }

  const anyUnlocked = langUnits.filter((u) => isUnitUnlocked(unitStates, u.id));
  if (anyUnlocked.length > 0) {
    return anyUnlocked[anyUnlocked.length - 1].id;
  }

  if (primaryUnits.length > 0) {
    return primaryUnits[0].id;
  }

  return language === "JP" ? "mnn-1" : "defi-1-1";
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
}): GrammarNudgeLink[] {
  const maxCount = params.maxCount ?? 2;
  const kept: GrammarNudgeLink[] = [];
  const seenUnits = new Set<string>();

  for (const nudge of params.preferredNudges) {
    if (!isUnitUnlocked(params.unitStates, nudge.unitId)) continue;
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
        isUnitUnlocked(params.unitStates, u.id)
    )
    .sort((a, b) => {
      const aSprint = params.unitStates[a.id] === "sprint" ? 1 : 0;
      const bSprint = params.unitStates[b.id] === "sprint" ? 1 : 0;
      if (aSprint !== bSprint) return bSprint - aSprint;
      return b.sortOrder - a.sortOrder;
    });

  for (const unit of unlockedPrimary) {
    if (seenUnits.has(unit.id)) continue;
    const recap = getLessonRecap(unit.id);
    const firstPoint = recap?.grammarPoints[0];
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
}): Array<{
  title: string;
  subtitle: string;
  targetGrammar: string;
  unitIds: string[];
}> {
  const maxCount = params.maxCount ?? 3;
  const primaryTrack = params.language === "JP" ? "mnn" : "defi";
  const unlockedPrimary = params.units
    .filter(
      (u) =>
        u.language === params.language &&
        u.track === primaryTrack &&
        isUnitUnlocked(params.unitStates, u.id) &&
        !params.excludeUnitIds?.has(u.id)
    )
    .sort((a, b) => {
      const aSprint = params.unitStates[a.id] === "sprint" ? 1 : 0;
      const bSprint = params.unitStates[b.id] === "sprint" ? 1 : 0;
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
    const recap = getLessonRecap(unit.id);
    if (!recap || recap.grammarPoints.length === 0) continue;
    const patterns = recap.grammarPoints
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
}): UnlockedCurriculumProfile {
  const summary = summarizeUnlockedCurriculum(
    params.units,
    params.unitStates,
    params.language
  );
  const activeUnitId = getActiveUnitIdForLanguage(
    params.units,
    params.unitStates,
    params.language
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
