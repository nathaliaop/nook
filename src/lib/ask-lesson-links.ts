import { getLessonRecap } from "@/data/lesson-recaps";
import { buildDefiLessonHref, getDefiSubLessons } from "@/lib/defi-lessons";
import type { CurriculumUnit } from "@/types/nook";

export interface AskLessonPill {
  unitId: string;
  code: string;
  title: string;
  label: string;
  href: string;
}

const LESSON_REF_RE =
  /\b(?:(?:MNN|Minna\s+no\s+Nihongo)(?:\s+(?:I{1,2}|[12]))?\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2})|(?:BKB|Basic\s+Kanji\s+Book)\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2})|(?:D[ée]fi\s*D?|D)([123])\s*(?:,|[-–])?\s*(?:U|Unit|Unit[ée]|Unidade)\s*(\d{1,2})(?:\s*(?:(?:,|[-–])\s*|[([]\s*(?:D[ée]fi\s*(?:,|[-–])?\s*)?)?(?:L|Lesson|Le[çc]on|Li[çc][ãa]o)\s*(\d{1,3}))?|D[ée]fi\s*(?:,|[-–])?\s*(?:L|Lesson|Le[çc]on|Li[çc][ãa]o)\s*(\d{1,3})|(Hiragana|Katakana)\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2}))\b/gi;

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
    .replace(/[’‘]/g, "'")
    .toLowerCase();
}

function extractMatchTokens(raw: string): string[] {
  return (normalizeForMatch(raw).match(/[a-z0-9]{3,}/g) ?? []).filter(
    (w) => !STOP_WORDS.has(w)
  );
}

function formatUnitShortCode(unit: CurriculumUnit): string {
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

/**
 * Extract clickable lesson recap jump pills from an Ask nook assistant reply.
 * Matches MNN, BKB, Hiragana, Katakana, and Défi references in order of appearance, deduplicated
 * and validated against the active curriculum units. For Défi units, resolves
 * to the exact matching sub-lesson (?lesson=N) when mentioned or matched by topic.
 */
export function extractAskLessonPills(
  text: string,
  units: CurriculumUnit[]
): AskLessonPill[] {
  if (!text || units.length === 0) return [];

  const unitById = new Map<string, CurriculumUnit>();
  for (const unit of units) {
    unitById.set(unit.id, unit);
  }

  type DefiSubMatch = {
    unit: CurriculumUnit;
    sub: ReturnType<typeof getDefiSubLessons>[number];
  };
  let defiByGlobalLesson: Map<number, DefiSubMatch> | null = null;
  const getDefiByGlobalLesson = (): Map<number, DefiSubMatch> => {
    if (defiByGlobalLesson) return defiByGlobalLesson;
    const map = new Map<number, DefiSubMatch>();
    for (const unit of units) {
      if (unit.track !== "defi") continue;
      const subs = getDefiSubLessons(unit.id, [], getLessonRecap(unit.id));
      for (const sub of subs) {
        map.set(sub.globalLessonNumber, { unit, sub });
      }
    }
    defiByGlobalLesson = map;
    return map;
  };

  const seen = new Set<string>();
  const unitsWithSubLesson = new Set<string>();
  const pills: AskLessonPill[] = [];

  LESSON_REF_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = LESSON_REF_RE.exec(text)) !== null) {
    let unitId: string | null = null;
    let explicitDefiLesson: number | null = null;
    let directDefiSub: DefiSubMatch | null = null;

    if (match[1]) {
      unitId = `mnn-${Number.parseInt(match[1], 10)}`;
    } else if (match[2]) {
      unitId = `bkb-${Number.parseInt(match[2], 10)}`;
    } else if (match[3] && match[4]) {
      unitId = `defi-${Number.parseInt(match[3], 10)}-${Number.parseInt(match[4], 10)}`;
      if (match[5]) {
        explicitDefiLesson = Number.parseInt(match[5], 10);
      }
    } else if (match[6]) {
      const globalNum = Number.parseInt(match[6], 10);
      const found = getDefiByGlobalLesson().get(globalNum) ?? null;
      if (found) {
        directDefiSub = found;
        unitId = found.unit.id;
      }
    } else if (match[7] && match[8]) {
      const prefix = match[7].toLowerCase() === "hiragana" ? "kana-h" : "kana-k";
      unitId = `${prefix}${Number.parseInt(match[8], 10)}`;
    }

    if (!unitId) continue;
    const unit = directDefiSub?.unit ?? unitById.get(unitId);
    if (!unit) continue;

    let code = formatUnitShortCode(unit);
    let title = cleanPillTitle(unit.title);
    let href = `/lessons/${unit.id}`;
    let dedupeKey = unit.id;
    let isDefiSubLesson = false;

    if (directDefiSub) {
      code = `Défi ${directDefiSub.sub.code}`;
      title = cleanPillTitle(directDefiSub.sub.topic || unit.title);
      href = buildDefiLessonHref(unit.id, directDefiSub.sub.index);
      dedupeKey = `${unit.id}:${directDefiSub.sub.index}`;
      isDefiSubLesson = true;
    } else if (unit.track === "defi") {
      const matchedSub = pickMatchingDefiSubLesson(
        unit.id,
        text,
        explicitDefiLesson
      );
      if (matchedSub) {
        code = `Défi ${matchedSub.code}`;
        title = cleanPillTitle(matchedSub.topic || unit.title);
        href = buildDefiLessonHref(unit.id, matchedSub.index);
        dedupeKey = `${unit.id}:${matchedSub.index}`;
        isDefiSubLesson = true;
      } else {
        const subs = getDefiSubLessons(unit.id, []);
        if (subs.length === 1) {
          code = `Défi ${subs[0].code}`;
        } else if (subs.length > 1) {
          code = `Défi ${subs[0].code}–${subs[subs.length - 1].code}`;
        }
      }
    }

    if (seen.has(dedupeKey)) continue;
    // Skip redundant whole-unit Défi fallback if we already have a specific sub-lesson pill for this unit
    if (unit.track === "defi" && !isDefiSubLesson && unitsWithSubLesson.has(unit.id)) {
      seen.add(dedupeKey);
      continue;
    }

    const pill: AskLessonPill = {
      unitId: unit.id,
      code,
      title,
      label: `${code}: ${title}`,
      href,
    };
    seen.add(dedupeKey);

    if (isDefiSubLesson) {
      unitsWithSubLesson.add(unit.id);
      const fallbackIdx = pills.findIndex(
        (existing) => existing.unitId === unit.id && existing.href === `/lessons/${unit.id}`
      );
      if (fallbackIdx >= 0) {
        pills[fallbackIdx] = pill;
        continue;
      }
    }

    pills.push(pill);
  }

  return pills.slice(0, MAX_PILLS_PER_MESSAGE);
}
