import { toHiragana } from "wanakana";
import type { Language } from "@/types/nook";

/**
 * Normalize spoken Japanese or French text for lenient accuracy matching
 * (strips punctuation, spaces, and French diacritics/casing).
 */
export function normalizeSpokenText(text: string, language: Language): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (language === "JP") {
    return toHiragana(trimmed)
      .replace(/[\s、。！？「」『』・,.!?]/g, "")
      .toLowerCase();
  }
  return trimmed
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SpokenCheckResult {
  passed: boolean;
  matchedKeywords: string[];
  feedback: string;
}

/**
 * Evaluate a speech-recognition transcript against target phrase & required keywords.
 */
export function evaluateSpokenTranscript(params: {
  transcript: string;
  targetText: string;
  acceptedKeywords: string[];
  language: Language;
}): SpokenCheckResult {
  const normTranscript = normalizeSpokenText(params.transcript, params.language);
  if (!normTranscript) {
    return {
      passed: false,
      matchedKeywords: [],
      feedback: "No speech detected — tap the microphone and try again.",
    };
  }

  const normTarget = normalizeSpokenText(params.targetText, params.language);
  if (normTranscript === normTarget || normTranscript.includes(normTarget)) {
    return {
      passed: true,
      matchedKeywords: params.acceptedKeywords,
      feedback: "Clear & accurate pronunciation!",
    };
  }

  const matched = params.acceptedKeywords.filter((kw) => {
    const nkw = normalizeSpokenText(kw, params.language);
    return nkw.length > 0 && normTranscript.includes(nkw);
  });

  const requiredCount = Math.max(1, Math.ceil(params.acceptedKeywords.length * 0.5));
  const passed = matched.length >= requiredCount;

  return {
    passed,
    matchedKeywords: matched,
    feedback: passed
      ? "Sounds natural — key pattern came through cleanly."
      : "Close! Listen to the target phrase once and try speaking it smoothly.",
  };
}

export interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognition(language: Language): BrowserSpeechRecognition | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = language === "JP" ? "ja-JP" : "fr-FR";
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  return rec;
}
