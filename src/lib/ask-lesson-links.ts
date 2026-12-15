import { getLessonRecap } from "@/data/lesson-recaps";
import {
  buildDefiLessonHref,
  getDefiSubLessons,
  isDefiUnitId,
  resolveDefiSubLessonIndex,
} from "@/lib/defi-lessons";
import type { CurriculumUnit, UnitStatus } from "@/types/nook";

export interface AskLessonPill {
  unitId: string;
  code: string;
  title: string;
  label: string;
  href: string;
}

export interface CurrentLessonContext {
  pathname: string | null;
  search?: string;
  unitStates?: Record<string, UnitStatus>;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
}

const LESSON_REF_RE =
  /\b(?:(?:MNN|Minna\s+no\s+Nihongo)(?:\s+(?:I{1,2}|[12]))?\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2})|(?:BKB|Basic\s+Kanji\s+Book)\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2})|D[ée]fi\s*([123])\s*(?:,|[-–])?\s*(?:U|Unit|Unit[ée]|Unidade)\s*(\d{1,2})(?:\s*(?:,|[-–])?\s*(?:L|Lesson|Le[çc]on|Li[çc][ãa]o)\s*(\d{1,3}))?)\b/gi;

const MAX_PILLS_PER_MESSAGE = 4;

const STOP_WORDS = new Set([
  "le",
  "la",
  "les",
  "un",
  "une",
  "des",
  "du",
  "de",
  "et",
  "ou",
  "en",
  "au",
  "aux",
  "pour",
  "par",
  "sur",
  "dans",
  "avec",
  "sans",
  "que",
  "qui",
  "the",
  "and",
  "for",
  "with",
  "from",
  "this",
  "that",
  "exprimer",
  "utiliser",
  "forme",
]);

function normalizeForMatch(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function extractMatchTokens(raw: string): string[] {
  return (normalizeForMatch(raw).match(/[a-z0-9]{3,}/g) ?? []).filter(
    (w) => !STOP_WORDS.has(w)
  );
}

function formatUnitShortCode(unit: CurriculumUnit): string {
  if (unit.track === "mnn") return `MNN ${unit.code}`;
  if (unit.track === "bkb") return `BKB ${unit.code}`;
  if (unit.track === "kana") return `Kana ${unit.code}`;
  return unit.code;
}

function cleanPillTitle(title: string): string {
  // Strip long trailing parentheticals (like full kanji lists in BKB or grammar lists in Défi)
  const stripped = title.replace(/\s*\([^)]{18,}\)\s*$/, "").trim();
  return stripped || title.trim();
}

function pickMatchingDefiSubLesson(
  unitId: string,
  replyText: string,
  explicitLessonNumber?: number | null
) {
  const recap = getLessonRecap(unitId);
  const subLessons = getDefiSubLessons(unitId, [], recap);
  if (subLessons.length <= 1) return subLessons[0] ?? null;

  if (explicitLessonNumber && Number.isFinite(explicitLessonNumber)) {
    const exactCode = `L${explicitLessonNumber}`;
    const exact = subLessons.find(
      (s) => s.code.toUpperCase() === exactCode
    );
    if (exact) return exact;
  }

  const normalizedReply = normalizeForMatch(replyText);
  const replyTokens = new Set(extractMatchTokens(replyText));
  if (replyTokens.size === 0) return null;

  const gps = recap?.grammarPoints ?? [];
  let bestIdx = -1;
  let bestScore = 0;

  subLessons.forEach((sub, idx) => {
    const gp = gps[idx];
    const patternText = gp?.pattern ?? sub.topic ?? "";
    const summaryText = gp?.summary ?? "";
    const patternNorm = normalizeForMatch(patternText);

    let score = 0;

    // Strong boost for exact multi-word phrase match (e.g. "subjonctif passe", "plus-que-parfait")
    const phraseCandidates = patternNorm
      .split(/[,/()]+|\bet\b/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6);
    for (const phrase of phraseCandidates) {
      if (normalizedReply.includes(phrase)) {
        score += 10 + Math.min(8, phrase.length / 3);
      }
    }

    // Token overlap against grammar pattern (higher weight) and summary (lighter weight)
    for (const tok of extractMatchTokens(patternText)) {
      if (replyTokens.has(tok)) score += 3;
    }
    for (const tok of extractMatchTokens(summaryText)) {
      if (replyTokens.has(tok)) score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  return bestIdx >= 0 && bestScore >= 3 ? subLessons[bestIdx] : null;
}

function parseLessonHref(
  raw: string
): { unitId: string; searchParams: URLSearchParams } | null {
  const withoutHash = raw.split("#")[0] ?? "";
  const queryIdx = withoutHash.indexOf("?");
  const rawPath = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const query = queryIdx >= 0 ? withoutHash.slice(queryIdx + 1) : "";
  const normalizedPath = rawPath.replace(/\/+$/, "");
  if (!normalizedPath.startsWith("/lessons/")) return null;
  const rawUnitId = normalizedPath.slice("/lessons/".length);
  if (!rawUnitId || rawUnitId.includes("/")) return null;
  let unitId = rawUnitId;
  try {
    unitId = decodeURIComponent(rawUnitId);
  } catch {
    // Keep raw segment if percent-encoding is malformed
  }
  unitId = unitId.trim();
  if (!unitId || unitId.includes("/")) return null;
  return { unitId, searchParams: new URLSearchParams(query) };
}

/**
 * Returns true when a /lessons/[unitId] link points to the lesson currently open.
 * For Défi units, resolves missing/invalid ?lesson= params with the same rule as
 * the lesson recap page and treats untargeted unit links as matching the open unit.
 */
export function isCurrentLessonHref(
  targetHref: string,
  current: CurrentLessonContext
): boolean {
  if (!current.pathname) return false;
  const target = parseLessonHref(targetHref);
  const currentSearch = (current.search ?? "").replace(/^\?/, "");
  const active = parseLessonHref(
    currentSearch ? `${current.pathname}?${currentSearch}` : current.pathname
  );
  if (!target || !active || target.unitId !== active.unitId) return false;
  if (!isDefiUnitId(target.unitId)) return true;

  const targetRawLesson = target.searchParams.get("lesson");
  if (targetRawLesson === null || targetRawLesson.trim() === "") {
    return true;
  }

  const defiOptions = {
    unitStatus: current.unitStates?.[active.unitId] ?? "locked",
    defiUnlockedLessons: current.defiUnlockedLessons,
    defiSprintLessons: current.defiSprintLessons,
    defiVocabPrepLessons: current.defiVocabPrepLessons,
  };
  const activeIndex = resolveDefiSubLessonIndex(
    active.unitId,
    active.searchParams.get("lesson"),
    defiOptions
  );
  const targetIndex = resolveDefiSubLessonIndex(
    target.unitId,
    targetRawLesson,
    defiOptions
  );
  return activeIndex === targetIndex;
}

/**
 * Extract clickable lesson recap jump pills from an Ask nook assistant reply.
 * Matches MNN, BKB, and Défi references in order of appearance, deduplicated
 * and validated against the active curriculum units. For Défi units, resolves
 * to the exact matching sub-lesson (?lesson=N) when mentioned or matched by topic.
 */
export function extractAskLessonPills(
  text: string,
  units: CurriculumUnit[],
  currentLesson?: CurrentLessonContext
): AskLessonPill[] {
  if (!text || units.length === 0) return [];

  const unitById = new Map<string, CurriculumUnit>();
  for (const unit of units) {
    unitById.set(unit.id, unit);
  }

  const seen = new Set<string>();
  const pills: AskLessonPill[] = [];

  LESSON_REF_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = LESSON_REF_RE.exec(text)) !== null) {
    let unitId: string | null = null;
    let explicitDefiLesson: number | null = null;

    if (match[1]) {
      unitId = `mnn-${Number.parseInt(match[1], 10)}`;
    } else if (match[2]) {
      unitId = `bkb-${Number.parseInt(match[2], 10)}`;
    } else if (match[3] && match[4]) {
      unitId = `defi-${Number.parseInt(match[3], 10)}-${Number.parseInt(match[4], 10)}`;
      if (match[5]) {
        explicitDefiLesson = Number.parseInt(match[5], 10);
      }
    }

    if (!unitId) continue;
    const unit = unitById.get(unitId);
    if (!unit) continue;

    let code = formatUnitShortCode(unit);
    let title = cleanPillTitle(unit.title);
    let href = `/lessons/${unit.id}`;
    let dedupeKey = unit.id;

    if (unit.track === "defi") {
      const matchedSub = pickMatchingDefiSubLesson(
        unit.id,
        text,
        explicitDefiLesson
      );
      if (matchedSub) {
        code = `${unit.code} ${matchedSub.code}`;
        title = cleanPillTitle(matchedSub.topic || unit.title);
        href = buildDefiLessonHref(unit.id, matchedSub.index);
        dedupeKey = `${unit.id}:${matchedSub.index}`;
      }
    }

    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    if (currentLesson && isCurrentLessonHref(href, currentLesson)) continue;

    pills.push({
      unitId: unit.id,
      code,
      title,
      label: `${code}: ${title}`,
      href,
    });

    if (pills.length >= MAX_PILLS_PER_MESSAGE) break;
  }

  return pills;
}
