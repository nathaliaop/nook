export type ChatTtsProvider = "google" | "elevenlabs";

export const CHAT_TTS_PROVIDER_STORAGE_KEY = "nook_chat_tts_provider_v1";

export function readChatTtsProvider(
  storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): ChatTtsProvider {
  if (!storage) return "google";
  try {
    const raw = storage.getItem(CHAT_TTS_PROVIDER_STORAGE_KEY);
    return raw === "elevenlabs" ? "elevenlabs" : "google";
  } catch {
    return "google";
  }
}

export function writeChatTtsProvider(
  provider: ChatTtsProvider,
  storage: Pick<Storage, "setItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(CHAT_TTS_PROVIDER_STORAGE_KEY, provider);
  } catch {
    // Ignore storage errors
  }
}
