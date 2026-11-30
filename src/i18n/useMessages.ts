"use client";

import { useNook } from "@/context/NookProvider";
import type { UiLocale } from "@/types/nook";
import { EN_MESSAGES, type Messages } from "./en";
import { PT_MESSAGES } from "./pt";

export function getMessages(locale: UiLocale): Messages {
  return locale === "pt" ? PT_MESSAGES : EN_MESSAGES;
}

export function useMessages(): { t: Messages; locale: UiLocale } {
  const { uiLocale } = useNook();
  return { t: getMessages(uiLocale), locale: uiLocale };
}
