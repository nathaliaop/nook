/**
 * Shared client + server character limits for AI-backed text inputs.
 * Keeping these constants in one place ensures UI inputs cap text cleanly
 * before submission so users never hit generic HTTP 400 validation errors.
 */
export const AI_INPUT_LIMITS = {
  essayChars: 4_000,
  watchRawTranscriptChars: 25_000,
  chatMessageChars: 1_000,
  chatTopicChars: 200,
  chatMaxTurns: 30,
  askQuestionChars: 1_200,
  exerciseAnswerChars: 1_000,
  readingTopicChars: 180,
} as const;

export function clampToCharLimit(value: string, maxChars: number): {
  text: string;
  truncated: boolean;
} {
  if (value.length <= maxChars) {
    return { text: value, truncated: false };
  }
  return { text: value.slice(0, maxChars), truncated: true };
}

export function wouldPasteOverflow(params: {
  currentValue: string;
  selectionStart: number | null;
  selectionEnd: number | null;
  pastedText: string;
  maxChars: number;
}): boolean {
  const start = params.selectionStart ?? params.currentValue.length;
  const end = params.selectionEnd ?? start;
  const selectedLen = Math.max(0, end - start);
  const projectedLen =
    params.currentValue.length - selectedLen + params.pastedText.length;
  return projectedLen > params.maxChars;
}

export function wouldKeystrokeOverflow(params: {
  currentValue: string;
  selectionStart: number | null;
  selectionEnd: number | null;
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  isComposing?: boolean;
  isTextarea?: boolean;
  maxChars: number;
}): boolean {
  if (params.isComposing || params.ctrlKey || params.metaKey || params.altKey) {
    return false;
  }
  // Printable single characters or Enter in a textarea
  const addsChar =
    params.key.length === 1 || (Boolean(params.isTextarea) && params.key === "Enter");
  if (!addsChar) return false;
  const start = params.selectionStart ?? params.currentValue.length;
  const end = params.selectionEnd ?? start;
  if (end > start) return false;
  return params.currentValue.length >= params.maxChars;
}
