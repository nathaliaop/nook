"use client";

import type { Language } from "@/types/nook";

export function isTtsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  activeUtterance = null;
  window.speechSynthesis.cancel();
}

function pickBestVoice(language: Language): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  const prefix = language === "JP" ? "ja" : "fr";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return null;

  // Prefer enhanced / natural local voices (e.g. Kyoko, Hattori, Amélie, Thomas, Google)
  const preferred = matching.find((v) =>
    /kyoko|o-ren|hattori|am[eé]lie|thomas|audrey|google|natural|enhanced/i.test(v.name)
  );
  return preferred ?? matching[0];
}

export function speakText(
  text: string,
  language: Language,
  options?: { rate?: number; onStart?: () => void; onEnd?: () => void }
): boolean {
  if (!isTtsSupported() || !text.trim()) return false;
  window.speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);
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
  return true;
}
