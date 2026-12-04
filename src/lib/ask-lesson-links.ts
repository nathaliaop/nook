import type { CurriculumUnit } from "@/types/nook";

export interface AskLessonPill {
  unitId: string;
  code: string;
  title: string;
  label: string;
  href: string;
}

const LESSON_REF_RE =
  /\b(?:(?:MNN|Minna\s+no\s+Nihongo)(?:\s+(?:I{1,2}|[12]))?\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2})|(?:BKB|Basic\s+Kanji\s+Book)\s*(?:,|[-–])?\s*(?:L|Lesson|Li[çc][ãa]o)\s*(\d{1,2})|D[ée]fi\s*([123])\s*(?:,|[-–])?\s*(?:U|Unit|Unit[ée]|Unidade)\s*(\d{1,2}))\b/gi;

const MAX_PILLS_PER_MESSAGE = 4;

function formatUnitShortCode(unit: CurriculumUnit): string {
  if (unit.track === "mnn") return `MNN ${unit.code}`;
  if (unit.track === "bkb") return `BKB ${unit.code}`;
  return unit.code;
}

function cleanPillTitle(title: string): string {
  // Strip long trailing parentheticals (like full kanji lists in BKB or grammar lists in Défi)
  const stripped = title.replace(/\s*\([^)]{18,}\)\s*$/, "").trim();
  return stripped || title.trim();
}

/**
 * Extract clickable lesson recap jump pills from an Ask nook assistant reply.
 * Matches MNN, BKB, and Défi references in order of appearance, deduplicated
 * and validated against the active curriculum units.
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

  const seen = new Set<string>();
  const pills: AskLessonPill[] = [];

  LESSON_REF_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = LESSON_REF_RE.exec(text)) !== null) {
    let unitId: string | null = null;
    if (match[1]) {
      unitId = `mnn-${Number.parseInt(match[1], 10)}`;
    } else if (match[2]) {
      unitId = `bkb-${Number.parseInt(match[2], 10)}`;
    } else if (match[3] && match[4]) {
      unitId = `defi-${Number.parseInt(match[3], 10)}-${Number.parseInt(match[4], 10)}`;
    }

    if (!unitId || seen.has(unitId)) continue;
    const unit = unitById.get(unitId);
    if (!unit) continue;

    seen.add(unitId);
    const code = formatUnitShortCode(unit);
    const title = cleanPillTitle(unit.title);
    pills.push({
      unitId: unit.id,
      code,
      title,
      label: `${code}: ${title}`,
      href: `/lessons/${unit.id}`,
    });

    if (pills.length >= MAX_PILLS_PER_MESSAGE) break;
  }

  return pills;
}
