import type { ClozePayload, StudyItem } from "@/types/nook";

const LEADING_Y_RE = /^y\s+(?=\S)/i;

function stripLeadingY(value: string): string | null {
  const trimmed = value.trim();
  if (!LEADING_Y_RE.test(trimmed)) return null;
  const rest = trimmed.replace(LEADING_Y_RE, "").trim();
  return rest ? rest : null;
}

/**
 * French verb Clozes should blank only the verb form. When an answer carries the
 * adverbial pronoun `y` in front of the verb (e.g. `s'il ___` with `y aurait`),
 * move the `y` into the visible sentence so the blank is just `aurait`.
 * Returns the same item reference when no change is needed.
 */
export function normalizeFrClozeLeadingY(item: StudyItem): StudyItem {
  if (item.language !== "FR" || item.exerciseType !== "cloze") return item;
  const payload = item.payload as ClozePayload | undefined;
  if (!payload || typeof payload !== "object") return item;
  if (typeof payload.baseVerb !== "string" || !payload.baseVerb.trim()) return item;
  if (typeof payload.answerDisplay !== "string" || typeof payload.before !== "string") return item;
  if (!Array.isArray(payload.acceptedAnswers) || payload.acceptedAnswers.length === 0) return item;
  if (Array.isArray(payload.variants) && payload.variants.length > 0) return item;

  const answerDisplay = stripLeadingY(payload.answerDisplay);
  if (!answerDisplay) return item;
  const acceptedAnswers: string[] = [];
  for (const answer of payload.acceptedAnswers) {
    if (typeof answer !== "string") return item;
    const stripped = stripLeadingY(answer);
    if (!stripped) return item;
    acceptedAnswers.push(stripped);
  }

  const before = payload.before.replace(/\s+$/, "");
  const nextBefore = !before
    ? "Y "
    : /['\u2019]$/.test(before)
      ? `${before}y `
      : `${before} y `;

  return {
    ...item,
    payload: {
      ...payload,
      before: nextBefore,
      answerDisplay,
      acceptedAnswers: Array.from(new Set(acceptedAnswers)),
    },
  };
}
