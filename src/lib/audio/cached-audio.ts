"use client";

import { speakText, stopSpeaking } from "@/lib/audio/tts";
import type { Language } from "@/types/nook";

export const AUDIO_STORAGE_BUCKET = "nook-audio";

export type AudioPlaybackSource = "mp3" | "tts";

/**
 * Deterministic Supabase Storage object key for a curated Listening card variant.
 */
export function getListeningAudioKey(
  language: Language,
  itemId: string,
  variantIndex: number
): string {
  const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeIdx = Math.max(0, Math.floor(variantIndex));
  return `listening/${language.toLowerCase()}/${safeId}-v${safeIdx}.mp3`;
}

/**
 * Deterministic Supabase Storage object key for a curated Graded Reading chapter.
 */
export function getReadingAudioKey(
  language: Language,
  readingId: string,
  chapterIndex: number
): string {
  const safeId = readingId.replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeIdx = Math.max(0, Math.floor(chapterIndex));
  return `reading/${language.toLowerCase()}/${safeId}/ch-${safeIdx}.mp3`;
}

/**
 * Resolve the public CDN URL for a cached .mp3 object key from Supabase Storage.
 */
export function getCachedAudioPublicUrl(objectKey: string): string | null {
  const cleanKey = objectKey.replace(/^\/+/, "");
  if (!cleanKey) return null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl) return null;
  return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${AUDIO_STORAGE_BUCKET}/${cleanKey}`;
}

/**
 * Estimate which paragraph is currently being read based on audio playback progress
 * weighted by character count so the reader highlight tracks narration smoothly.
 */
export function estimateParagraphIndexForProgress(
  paragraphCharLengths: number[],
  currentTime: number,
  duration: number
): number {
  if (paragraphCharLengths.length === 0) return -1;
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(currentTime)) return 0;

  const ratio = Math.min(1, Math.max(0, currentTime / duration));
  const totalChars = paragraphCharLengths.reduce((acc, n) => acc + Math.max(1, n), 0);
  if (totalChars <= 0) return 0;

  const targetChar = ratio * totalChars;
  let running = 0;
  for (let i = 0; i < paragraphCharLengths.length; i++) {
    running += Math.max(1, paragraphCharLengths[i]);
    if (targetChar <= running) return i;
  }
  return paragraphCharLengths.length - 1;
}

// Session-scoped negative cache: URLs that 404'd or failed to load fall back immediately to TTS
const missingAudioUrls = new Set<string>();
let activeHtmlAudio: HTMLAudioElement | null = null;
let activePlaybackToken = 0;

export function isCachedAudioKnownMissing(url: string): boolean {
  return missingAudioUrls.has(url);
}

export function markCachedAudioMissing(url: string): void {
  missingAudioUrls.add(url);
}

export function stopAllAudio(): void {
  activePlaybackToken += 1;
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.onended = null;
      activeHtmlAudio.onerror = null;
      activeHtmlAudio.onplaying = null;
      activeHtmlAudio.pause();
      activeHtmlAudio.removeAttribute("src");
      activeHtmlAudio.load();
    } catch {
      // Ignore media teardown errors
    }
    activeHtmlAudio = null;
  }
  stopSpeaking();
}

/**
 * Play a cached neural .mp3 clip from Supabase Storage if available and online,
 * falling back seamlessly to browser Web Speech API TTS if the clip is missing or offline.
 */
export function playCachedAudioOrTts(params: {
  objectKey?: string | null;
  fallbackText: string;
  language: Language;
  rate?: number;
  onStart?: (source: AudioPlaybackSource) => void;
  onEnd?: () => void;
}): boolean {
  const { objectKey, fallbackText, language, rate, onStart, onEnd } = params;
  stopAllAudio();
  const token = ++activePlaybackToken;

  const playFallbackTts = () => {
    if (activePlaybackToken !== token) return false;
    const started = speakText(fallbackText, language, {
      rate,
      onStart: () => {
        if (activePlaybackToken === token) onStart?.("tts");
      },
      onEnd: () => {
        if (activePlaybackToken === token) onEnd?.();
      },
    });
    if (!started && activePlaybackToken === token) {
      onEnd?.();
    }
    return started;
  };

  if (
    typeof window === "undefined" ||
    typeof Audio === "undefined" ||
    !objectKey ||
    (typeof navigator !== "undefined" && !navigator.onLine)
  ) {
    return playFallbackTts();
  }

  const url = getCachedAudioPublicUrl(objectKey);
  if (!url || missingAudioUrls.has(url)) {
    return playFallbackTts();
  }

  const audio = new Audio();
  audio.crossOrigin = "anonymous";
  audio.preload = "auto";
  const targetRate = rate ?? 1.0;
  audio.src = url;
  audio.defaultPlaybackRate = targetRate;
  audio.playbackRate = targetRate;
  // Preserve natural pitch when playing at 0.8x slow speed
  const pitchedAudio = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  if ("preservesPitch" in pitchedAudio) pitchedAudio.preservesPitch = true;
  if ("webkitPreservesPitch" in pitchedAudio) pitchedAudio.webkitPreservesPitch = true;

  let startedPlaying = false;
  let fellBack = false;

  const fallbackOnce = (markMissing: boolean) => {
    if (fellBack || activePlaybackToken !== token) return;
    fellBack = true;
    if (markMissing) {
      missingAudioUrls.add(url);
    }
    audio.onplaying = null;
    audio.onended = null;
    audio.onerror = null;
    if (activeHtmlAudio === audio) {
      activeHtmlAudio = null;
    }
    try {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    } catch {
      // Ignore media teardown errors
    }
    playFallbackTts();
  };

  audio.onplaying = () => {
    if (activePlaybackToken !== token) return;
    if (!startedPlaying) {
      startedPlaying = true;
      onStart?.("mp3");
    }
  };

  audio.onended = () => {
    if (activePlaybackToken !== token) return;
    if (activeHtmlAudio === audio) activeHtmlAudio = null;
    onEnd?.();
  };

  const isMissingSource = () =>
    (typeof navigator === "undefined" || navigator.onLine) &&
    audio.error?.code === 4;

  audio.onerror = () => {
    if (activePlaybackToken !== token) return;
    if (!startedPlaying) {
      fallbackOnce(isMissingSource());
    } else {
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      onEnd?.();
    }
  };

  activeHtmlAudio = audio;
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      if (!startedPlaying) {
        fallbackOnce(isMissingSource());
      }
    });
  }

  return true;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const rounded = Math.floor(seconds);
  const m = Math.floor(rounded / 60);
  const s = rounded % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
