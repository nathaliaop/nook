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
  const cleanup = pendingSpeakCleanup;
  if (cleanup) {
    pendingSpeakCleanup = null;
    cleanup();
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

let lastCancelAt = 0;

export function stopSpeaking(): void {
  cancelPendingSpeak();
  if (!isTtsSupported()) return;
  activeUtterance = null;
  const synth = window.speechSynthesis;
  if (synth.speaking || synth.pending) {
    lastCancelAt = Date.now();
  }
  synth.cancel();
}

function normalizeBcp47(tag: string): string {
  return tag.trim().toLowerCase().replace(/_/g, "-");
}

function getPrimarySubtag(normalizedTag: string): string {
  return normalizedTag.split("-")[0] ?? normalizedTag;
}

export function scoreVoiceForLanguage(
  voice: Pick<SpeechSynthesisVoice, "name" | "lang" | "localService" | "default">,
  language: Language
): number {
  const lang = normalizeBcp47(voice.lang);
  const prefix = language === "JP" ? "ja" : "fr";
  if (getPrimarySubtag(lang) !== prefix) return -1000;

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

const DEFAULT_REGION_FOR_SUBTAG: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  pt: "pt-BR",
  de: "de-DE",
  it: "it-IT",
  ja: "ja-JP",
  fr: "fr-FR",
  ko: "ko-KR",
  zh: "zh-CN",
  nl: "nl-NL",
  ru: "ru-RU",
};

export function resolveSpeechBcp47(
  bcp47: string | undefined,
  fallbackLanguage: Language
): string {
  const clean = bcp47?.trim().replace(/_/g, "-");
  if (!clean) return fallbackLanguage === "JP" ? "ja-JP" : "fr-FR";
  const lower = clean.toLowerCase();
  if (DEFAULT_REGION_FOR_SUBTAG[lower]) {
    return DEFAULT_REGION_FOR_SUBTAG[lower];
  }
  return clean;
}

export function scoreVoiceForBcp47(
  voice: Pick<SpeechSynthesisVoice, "name" | "lang" | "localService" | "default">,
  bcp47: string
): number {
  const target = normalizeBcp47(bcp47);
  const primary = getPrimarySubtag(target);
  if (primary === "ja") return scoreVoiceForLanguage(voice, "JP");
  if (primary === "fr") return scoreVoiceForLanguage(voice, "FR");

  const lang = normalizeBcp47(voice.lang);
  if (getPrimarySubtag(lang) !== primary) return -1000;

  let score = 0;
  const name = voice.name;

  if (lang === target) score += 12;
  if (/natural|neural|online/i.test(name)) score += 120;
  if (/premium/i.test(name)) score += 110;
  if (/enhanced/i.test(name)) score += 95;
  if (/siri/i.test(name)) score += 90;
  if (/google/i.test(name)) score += 75;
  if (/\bfemale\b/i.test(name)) score += 10;
  if (/\bmale\b/i.test(name)) score -= 10;
  if (/compact|espeak|festival|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox/i.test(name)) {
    score -= 100;
  }
  if (voice.default) score += 2;
  return score;
}

function pickBestVoice(language: Language, bcp47?: string): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  const target = resolveSpeechBcp47(bcp47, language);
  const primary = getPrimarySubtag(normalizeBcp47(target)) || (language === "JP" ? "ja" : "fr");
  const matching = voices.filter((v) => getPrimarySubtag(normalizeBcp47(v.lang)) === primary);
  if (matching.length === 0) return null;

  let best = matching[0];
  let bestScore = scoreVoiceForBcp47(best, target);
  for (let i = 1; i < matching.length; i++) {
    const s = scoreVoiceForBcp47(matching[i], target);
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
  options?: { rate?: number; bcp47?: string; onStart?: () => void; onEnd?: () => void }
): boolean {
  const spoken = text
    .replace(/([\u4e00-\u9faf\u3005\u30f5\u30f6]+)\[[^\]\s]{1,24}\]/g, "$1")
    .replace(/[\[\]]/g, "")
    .trim();
  if (!isTtsSupported() || !spoken) return false;
  cancelPendingSpeak();

  const synth = window.speechSynthesis;
  activeUtterance = null;
  const wasActive = synth.speaking || synth.pending;
  if (wasActive) {
    lastCancelAt = Date.now();
    synth.cancel();
  }

  const targetBcp47 = resolveSpeechBcp47(options?.bcp47, language);
  const isJa = getPrimarySubtag(normalizeBcp47(targetBcp47)) === "ja";

  const dispatchUtterance = (allowVoiceOverride = true) => {
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = targetBcp47;
    utter.rate = options?.rate ?? (isJa ? 0.94 : 0.96);

    const voice = allowVoiceOverride ? pickBestVoice(language, options?.bcp47) : null;
    if (voice) utter.voice = voice;

    if (options?.onStart) {
      utter.onstart = () => {
        if (activeUtterance === utter) {
          options.onStart?.();
        }
      };
    }
    let done = false;
    const finish = () => {
      if (done || activeUtterance !== utter) return;
      done = true;
      activeUtterance = null;
      options?.onEnd?.();
    };
    utter.onend = finish;
    utter.onerror = (event) => {
      const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
      if (
        allowVoiceOverride &&
        voice &&
        errCode !== "canceled" &&
        errCode !== "interrupted" &&
        activeUtterance === utter
      ) {
        // Retry once with the OS default voice if the selected voice fails on Chrome/Android
        dispatchUtterance(false);
        return;
      }
      finish();
    };

    activeUtterance = utter;
    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utter);
  };

  // If the browser has not populated getVoices() yet on a cold load, wait briefly
  // for voiceschanged before speaking so we do not fall back to a raw OS voice.
  const voices = refreshVoices();
  if (voices.length === 0 && typeof synth.addEventListener === "function") {
    let settled = false;
    const clearWait = () => {
      window.clearTimeout(timer);
      synth.removeEventListener?.("voiceschanged", onVoicesChanged);
    };
    const finishWait = () => {
      if (settled) return;
      settled = true;
      pendingSpeakCleanup = null;
      clearWait();
      dispatchUtterance();
    };
    const onVoicesChanged = () => {
      if (refreshVoices().length > 0) {
        finishWait();
      }
    };
    const timer = window.setTimeout(finishWait, 250);
    synth.addEventListener("voiceschanged", onVoicesChanged);
    pendingSpeakCleanup = () => {
      if (settled) return;
      settled = true;
      clearWait();
    };
    return true;
  }

  // Chromium can silently drop speak() if called on the exact same tick as cancel()
  if (wasActive || Date.now() - lastCancelAt < 50) {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      pendingSpeakCleanup = null;
      dispatchUtterance();
    }, 40);
    pendingSpeakCleanup = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
    };
    return true;
  }

  dispatchUtterance();
  return true;
}

const PURE_JP_KANA_RE = /^[\u3040-\u309f\u30a0-\u30ffー〜～・\s、。！？?!「」『』]+$/;
const HAS_KANJI_RE = /[\u4e00-\u9fff]/;
const FALSE_KANA_PARTICLE_SEQ_RE = /[にでとをがもへ][はへ]/g;

/**
 * Detect when flattening a kanji phrase to pure kana introduces a new compound
 * particle sequence like には / では (for example 中に入る -> なかにはいる, which
 * Japanese TTS misreads as 中にはいる "naka ni wa iru" instead of "naka ni hairu").
 */
function createsFalseKanaParticleBoundary(word: string, cleanReading: string): boolean {
  const plainWord = word
    .replace(/([\u4e00-\u9faf\u3005\u30f5\u30f6]+)\[[^\]]*\]/g, "$1")
    .replace(/[\[\]]/g, "")
    .trim();
  if (!HAS_KANJI_RE.test(plainWord)) return false;
  const readingHits = cleanReading.match(FALSE_KANA_PARTICLE_SEQ_RE)?.length ?? 0;
  if (readingHits === 0) return false;
  const wordHits = plainWord.match(FALSE_KANA_PARTICLE_SEQ_RE)?.length ?? 0;
  return readingHits > wordHits;
}

function cleanJpReadingForSpeech(reading: string | undefined, keepSlashes: boolean): string | null {
  if (!reading) return null;
  let candidate = reading
    .replace(/([\u4e00-\u9faf\u3005\u30f5\u30f6]+)\[[^\]]*\]/g, "$1")
    .replace(/[\[\]]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  if (/[\/／]/.test(candidate)) {
    const parts = candidate
      .split(/[\/／]/)
      .map((part) => part.trim())
      .filter(Boolean);
    candidate = keepSlashes ? parts.join("、") : (parts[0] ?? "");
  }
  if (!candidate || !PURE_JP_KANA_RE.test(candidate)) return null;
  return candidate;
}

/**
 * Resolve the safest string to pass to TTS for a Vocab card.
 * For Japanese, prefer the kana reading when available so homographs like
 * 十分 (じゅうぶん "enough" vs じゅっぷん "10 minutes") are pronounced accurately,
 * except when pure kana introduces a false particle sequence like には in
 * 中に入る (なかにはいる -> misread as 中にはいる "naka ni wa iru").
 */
export function resolveVocabSpeechText(
  word: string,
  reading: string | undefined,
  language: Language
): string {
  if (language !== "JP") return word;
  const wordHasMultipleTerms = /[\/／・]|(?:\s+と\s+)/.test(word);
  const cleanReading = cleanJpReadingForSpeech(reading, wordHasMultipleTerms);
  if (cleanReading && !wordHasMultipleTerms && createsFalseKanaParticleBoundary(word, cleanReading)) {
    return word.trim();
  }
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
  if (!cleanReading || createsFalseKanaParticleBoundary(cleanWord, cleanReading)) {
    return exampleSentence;
  }

  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, (ch) => `\\${ch}`);
  const re = new RegExp(
    `(?<![\\u4e00-\\u9fff])${escaped}(?:\\[[^\\]\\s]{1,24}\\])?(?![\\u4e00-\\u9fff])`,
    "g"
  );
  return exampleSentence.replace(re, cleanReading);
}
