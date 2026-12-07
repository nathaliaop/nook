"use client";

import type { Language } from "@/types/nook";

export function isTtsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let pendingSpeakCleanup: (() => void) | null = null;

function cancelPendingSpeak(): void {
  if (pendingSpeakCleanup) {
    pendingSpeakCleanup();
    pendingSpeakCleanup = null;
  }
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) cachedVoices = list;
  if (!voicesListenerAttached) {
    voicesListenerAttached = true;
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      const updated = window.speechSynthesis.getVoices();
      if (updated.length > 0) cachedVoices = updated;
    });
  }
  return cachedVoices.length > 0 ? cachedVoices : list;
}

/**
 * Wake up the browser's speechSynthesis voice list early so the first card
 * reveal does not fall back to the raw OS default voice while voices load.
 */
export function warmUpVoices(): void {
  refreshVoices();
}

export function stopSpeaking(): void {
  cancelPendingSpeak();
  if (!isTtsSupported()) return;
  activeUtterance = null;
  window.speechSynthesis.cancel();
}

export function scoreVoiceForLanguage(
  voice: Pick<SpeechSynthesisVoice, "name" | "lang" | "localService" | "default">,
  language: Language
): number {
  const lang = voice.lang.toLowerCase();
  const prefix = language === "JP" ? "ja" : "fr";
  if (!lang.startsWith(prefix)) return -1000;

  let score = 0;
  const name = voice.name;

  // Prefer primary locale variants (ja-JP, fr-FR) over secondary regional variants unless higher quality
  if (language === "JP" && lang === "ja-jp") score += 10;
  if (language === "FR" && lang === "fr-fr") score += 10;

  // Tier 1: Neural / Natural / Premium / Enhanced / Siri voices
  if (/natural|neural|online/i.test(name)) score += 120;
  if (/premium/i.test(name)) score += 110;
  if (/enhanced/i.test(name)) score += 95;
  if (/siri/i.test(name)) score += 90;

  // High-quality named voices, preferring female voices ahead of male voices at each tier
  if (language === "JP") {
    if (/nanami|shiori|mayu|aoi|haruka|ayumi/i.test(name)) score += 85;
    else if (/google/i.test(name)) score += 75;
    else if (/o-ren/i.test(name)) score += 55;
    else if (/keita|daichi|naoki/i.test(name)) score += 50;
    else if (/kyoko/i.test(name)) score += 45;
    else if (/hattori|otoya|ichiro/i.test(name)) score += 20;
  } else {
    if (/denise|eloise|vivienne|brigitte|c[eé]leste|coralie|jos[eé]phine|yvette|julie|hortense/i.test(name)) score += 85;
    else if (/google/i.test(name)) score += 75;
    else if (/audrey|am[eé]lie|aur[eé]lie/i.test(name)) score += 55;
    else if (/henri|r[eé]my|alain|claude|j[eé]r[oô]me|maurice|paul/i.test(name)) score += 50;
    else if (/marie|virginie/i.test(name)) score += 45;
    else if (/thomas|nicolas|daniel|jacques/i.test(name)) score += 20;
  }

  // Tie-break explicit gender labels when browsers expose generic voice names
  if (/\bfemale\b/i.test(name)) score += 15;
  if (/\bmale\b/i.test(name)) score -= 15;

  // Penalize robotic / compact / novelty voices
  if (/compact|espeak|festival|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox/i.test(name)) {
    score -= 100;
  }

  if (voice.default) score += 2;
  return score;
}

function pickBestVoice(language: Language): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  const prefix = language === "JP" ? "ja" : "fr";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return null;

  let best = matching[0];
  let bestScore = scoreVoiceForLanguage(best, language);
  for (let i = 1; i < matching.length; i++) {
    const s = scoreVoiceForLanguage(matching[i], language);
    if (s > bestScore) {
      best = matching[i];
      bestScore = s;
    }
  }
  return best;
}

export function speakText(
  text: string,
  language: Language,
  options?: { rate?: number; onStart?: () => void; onEnd?: () => void }
): boolean {
  const spoken = text.replace(/\[[^\]\s]{1,24}\]/g, "").trim();
  if (!isTtsSupported() || !spoken) return false;
  cancelPendingSpeak();
  window.speechSynthesis.cancel();

  const dispatchUtterance = () => {
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = language === "JP" ? "ja-JP" : "fr-FR";
    utter.rate = options?.rate ?? (language === "JP" ? 0.94 : 0.96);

    const voice = pickBestVoice(language);
    if (voice) utter.voice = voice;

    if (options?.onStart) utter.onstart = options.onStart;
    const finish = () => {
      if (activeUtterance === utter) activeUtterance = null;
      options?.onEnd?.();
    };
    utter.onend = finish;
    utter.onerror = finish;

    activeUtterance = utter;
    window.speechSynthesis.speak(utter);
  };

  // If the browser has not populated getVoices() yet on a cold load, wait briefly
  // for voiceschanged before speaking so we do not fall back to a raw OS voice.
  const voices = refreshVoices();
  if (voices.length === 0 && typeof window.speechSynthesis.addEventListener === "function") {
    let settled = false;
    const finishWait = () => {
      if (settled) return;
      settled = true;
      cancelPendingSpeak();
      dispatchUtterance();
    };
    const onVoicesChanged = () => {
      if (refreshVoices().length > 0) {
        finishWait();
      }
    };
    const timer = window.setTimeout(finishWait, 250);
    window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);
    pendingSpeakCleanup = () => {
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.("voiceschanged", onVoicesChanged);
    };
    return true;
  }

  dispatchUtterance();
  return true;
}

const PURE_JP_KANA_RE = /^[\u3040-\u309f\u30a0-\u30ffー〜～・\s、。！？?!]+$/;
const HAS_KANJI_RE = /[\u4e00-\u9fff]/;

function cleanJpReadingForSpeech(reading: string | undefined, keepSlashes: boolean): string | null {
  if (!reading) return null;
  let candidate = reading
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  if (!keepSlashes && /[\/／]/.test(candidate)) {
    candidate = candidate.split(/[\/／]/)[0]?.trim() ?? "";
  }
  if (!candidate || !PURE_JP_KANA_RE.test(candidate)) return null;
  return candidate;
}

/**
 * Resolve the safest string to pass to TTS for a Vocab card.
 * For Japanese, prefer the kana reading when available so homographs like
 * 十分 (じゅうぶん "enough" vs じゅっぷん "10 minutes") are pronounced accurately.
 */
export function resolveVocabSpeechText(
  word: string,
  reading: string | undefined,
  language: Language
): string {
  if (language !== "JP") return word;
  const wordHasSlash = /[\/／]/.test(word);
  const cleanReading = cleanJpReadingForSpeech(reading, wordHasSlash);
  return cleanReading ?? word;
}

/**
 * Resolve a Vocab example sentence for TTS, substituting a multi-character kanji
 * target word with its kana reading when standalone (not bordered by other kanji)
 * so TTS does not misread homographs like 十分 in 時間はまだ十分ありますから.
 */
export function resolveVocabExampleSpeechText(
  exampleSentence: string,
  word: string,
  reading: string | undefined,
  language: Language
): string {
  if (language !== "JP" || !exampleSentence || !word) return exampleSentence;
  const cleanWord = word.trim();
  if (cleanWord.length < 2 || !HAS_KANJI_RE.test(cleanWord) || /[\/／\[\]（）()]/.test(cleanWord)) {
    return exampleSentence;
  }
  const cleanReading = cleanJpReadingForSpeech(reading, false);
  if (!cleanReading) return exampleSentence;

  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, (ch) => `\\${ch}`);
  const re = new RegExp(`(?<![\\u4e00-\\u9fff])${escaped}(?![\\u4e00-\\u9fff])`, "g");
  return exampleSentence.replace(re, cleanReading);
}
