"use client";

import { useEffect, useRef, useState } from "react";
import { RubyText } from "@/components/study/RubyText";
import { speakText } from "@/lib/audio/tts";
import {
  isVoiceRecordingSupported,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
} from "@/lib/romaji";
import type { EssayGradingResult, Language } from "@/types/nook";

export const CHAT_PROMPT_PREFIX = "[Chat] ";
const MAX_TURNS = 8;

interface ChatTopic {
  title: string;
  subtitle: string;
}

const JP_CHAT_TOPICS: ChatTopic[] = [
  {
    title: "Weekend plans & favorite spots",
    subtitle: "Share what you’d like to do this weekend and why",
  },
  {
    title: "A small daily habit you keep",
    subtitle: "Talk about routines, challenges, and what helps",
  },
  {
    title: "Recommending a book, film, or café",
    subtitle: "Describe what stood out and answer follow-up questions",
  },
  {
    title: "Balancing work, study, and rest",
    subtitle: "Compare busy weeks with how you recharge",
  },
  {
    title: "A trip you’d love to take",
    subtitle: "Discuss where to go, when, and what to try there",
  },
];

const FR_CHAT_TOPICS: ChatTopic[] = [
  {
    title: "Déconnexion numérique & rythme lent",
    subtitle: "DELF B1/B2 · Débattre de la place des écrans au quotidien",
  },
  {
    title: "Vivre en grande ville ou près de la nature",
    subtitle: "DELF B1/B2 · Nuancer les avantages et compromis",
  },
  {
    title: "Consommation durable & petites habitudes",
    subtitle: "DELF B1/B2 · Expliquer des choix concrets et leurs limites",
  },
  {
    title: "Un film, livre ou voyage marquant",
    subtitle: "Raconter et défendre une recommandation culturelle",
  },
  {
    title: "Télétravail & équilibre de vie",
    subtitle: "DELF B2 · Comparer bureau et travail à distance",
  },
];

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
}

interface ChatPracticePanelProps {
  language: Language;
  langFilter: "ALL" | Language;
  onSelectLang: (lang: Language) => void;
  studiedKanji: Set<string>;
  aiAllowed: boolean;
  aiStatusLoaded: boolean;
  isSignedIn: boolean;
  onSaveCompletedChat: (entry: {
    language: Language;
    prompt: string;
    essayText: string;
    grading: EssayGradingResult;
  }) => void;
  renderFeedback: (language: Language, grading: EssayGradingResult) => React.ReactNode;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ChatPracticePanel({
  language,
  langFilter,
  onSelectLang,
  studiedKanji,
  aiAllowed,
  aiStatusLoaded,
  isSignedIn,
  onSaveCompletedChat,
  renderFeedback,
}: ChatPracticePanelProps) {
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [customTopic, setCustomTopic] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pronunciationNotes, setPronunciationNotes] = useState<string[]>([]);
  const [userTurnCount, setUserTurnCount] = useState(0);
  const [shouldWrapUp, setShouldWrapUp] = useState(false);

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [sending, setSending] = useState(false);
  const [wrapping, setWrapping] = useState(false);
  const [autoPlayVoice, setAutoPlayVoice] = useState(true);
  const [showTypeFallback, setShowTypeFallback] = useState(false);
  const [typedInput, setTypedInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [recap, setRecap] = useState<EssayGradingResult | null>(null);

  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const composingRef = useRef(false);

  const topics = language === "JP" ? JP_CHAT_TOPICS : FR_CHAT_TOPICS;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, recap]);

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const resetChat = () => {
    recorderRef.current?.cancel();
    recorderRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    setRecordSeconds(0);
    setActiveTopic(null);
    setMessages([]);
    setPronunciationNotes([]);
    setUserTurnCount(0);
    setShouldWrapUp(false);
    setTypedInput("");
    setError(null);
    setRecap(null);
  };

  const startConversation = async (topicTitle: string) => {
    if (!aiAllowed) return;
    const trimmed = topicTitle.trim();
    if (!trimmed) return;

    setActiveTopic(trimmed);
    setMessages([]);
    setPronunciationNotes([]);
    setUserTurnCount(0);
    setShouldWrapUp(false);
    setRecap(null);
    setError(null);
    setSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          language,
          topic: trimmed,
          history: [],
          turnNumber: 0,
          maxTurns: MAX_TURNS,
        }),
      });
      const data = (await res.json()) as {
        assistantReply?: string;
        error?: string;
      };
      if (!res.ok || !data.assistantReply) {
        throw new Error(data.error ?? "Unable to start conversation right now.");
      }
      setMessages([{ role: "assistant", text: data.assistantReply }]);
      if (autoPlayVoice) {
        speakText(data.assistantReply, language);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start conversation.");
      setActiveTopic(null);
    } finally {
      setSending(false);
    }
  };

  const submitTurnPayload = async (opts: { userAudioBase64?: string; userText?: string }) => {
    if (!activeTopic) return;
    const nextTurn = userTurnCount + 1;
    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          language,
          topic: activeTopic,
          history: messages,
          userAudioBase64: opts.userAudioBase64,
          userText: opts.userText,
          turnNumber: nextTurn,
          maxTurns: MAX_TURNS,
        }),
      });
      const data = (await res.json()) as {
        userTranscript?: string;
        assistantReply?: string;
        pronunciationNote?: string;
        shouldWrapUp?: boolean;
        error?: string;
      };
      if (!res.ok || !data.assistantReply) {
        throw new Error(data.error ?? "Unable to send your reply right now.");
      }

      const userLine = data.userTranscript || opts.userText || "(Spoken reply)";
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userLine },
        { role: "assistant", text: data.assistantReply! },
      ]);
      setUserTurnCount(nextTurn);
      if (data.pronunciationNote) {
        setPronunciationNotes((prev) => [...prev, data.pronunciationNote!]);
      }
      if (data.shouldWrapUp || nextTurn >= MAX_TURNS) {
        setShouldWrapUp(true);
      }
      if (autoPlayVoice) {
        speakText(data.assistantReply, language);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process your reply.");
    } finally {
      setSending(false);
    }
  };

  const handleToggleMic = async () => {
    if (recording && recorderRef.current) {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecording(false);
      const handle = recorderRef.current;
      recorderRef.current = null;
      try {
        const { base64Wav } = await handle.stop();
        await submitTurnPayload({ userAudioBase64: base64Wav });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read your recording.");
      } finally {
        setRecordSeconds(0);
      }
      return;
    }

    if (!isVoiceRecordingSupported()) {
      setShowTypeFallback(true);
      setError("Microphone recording isn’t available in this browser — you can type below.");
      return;
    }

    setError(null);
    try {
      const handle = await startVoiceRecording();
      recorderRef.current = handle;
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setShowTypeFallback(true);
      setError(
        err instanceof Error
          ? err.message
          : "Microphone access was blocked — you can type your reply below."
      );
    }
  };

  const handleCancelRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setRecording(false);
    setRecordSeconds(0);
  };

  const handleTypedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (language !== "JP" || composingRef.current) {
      setTypedInput(raw);
      return;
    }
    const caret = e.target.selectionStart ?? raw.length;
    const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
    setTypedInput(value);
    if (value !== raw) {
      requestAnimationFrame(() => {
        inputRef.current?.setSelectionRange(nextCaret, nextCaret);
      });
    }
  };

  const handleSendTyped = async () => {
    const raw = typedInput.trim();
    if (!raw || sending) return;
    const text = language === "JP" ? finalizeJapaneseRomaji(raw) : raw;
    setTypedInput("");
    await submitTurnPayload({ userText: text });
  };

  const handleWrapUp = async () => {
    if (!activeTopic || messages.length < 2 || wrapping) return;
    setWrapping(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recap",
          language,
          topic: activeTopic,
          turns: messages,
          pronunciationNotes,
        }),
      });
      const data = (await res.json()) as EssayGradingResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Unable to generate conversation recap.");
      }
      setRecap(data);
      const formattedTranscript = messages
        .map((m) => `${m.role === "assistant" ? "nook" : "You"}: ${m.text}`)
        .join("\n");
      onSaveCompletedChat({
        language,
        prompt: `${CHAT_PROMPT_PREFIX}${activeTopic}`,
        essayText: formattedTranscript,
        grading: data,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to finish conversation.");
    } finally {
      setWrapping(false);
    }
  };

  if (aiStatusLoaded && !aiAllowed) {
    return (
      <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
        <div className="text-sm font-semibold text-[var(--nook-ink)]">
          Spoken conversation practice
        </div>
        <p>
          <span className="font-medium text-[var(--nook-ink)]">
            AI conversation practice is invite-only on this instance.
          </span>{" "}
          {isSignedIn
            ? "Your account isn’t on the AI allowlist."
            : "Sign in via Settings with an approved account to practice live back-and-forth conversations."}
        </p>
      </div>
    );
  }

  // Topic selection view (before starting a chat)
  if (!activeTopic) {
    return (
      <div className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {langFilter === "ALL" && (
              <div className="flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium">
                {(["JP", "FR"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onSelectLang(l)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      language === l
                        ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
            <span className="text-xs text-[var(--nook-ink-muted)]">
              Spoken dialogue · ~{MAX_TURNS} exchanges · feedback only at the end
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {topics.map((t) => (
            <button
              key={t.title}
              type="button"
              disabled={sending}
              onClick={() => void startConversation(t.title)}
              className="space-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-left transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)] disabled:opacity-50"
            >
              <div className="text-xs font-semibold text-[var(--nook-ink)]">{t.title}</div>
              <div className="text-[11px] leading-relaxed text-[var(--nook-ink-muted)]">
                {t.subtitle}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-[var(--nook-border)] pt-4 sm:flex-row">
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && customTopic.trim()) {
                e.preventDefault();
                void startConversation(customTopic);
                setCustomTopic("");
              }
            }}
            placeholder="Or type any topic you’d like to chat about..."
            className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />
          <button
            type="button"
            disabled={!customTopic.trim() || sending}
            onClick={() => {
              void startConversation(customTopic);
              setCustomTopic("");
            }}
            className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
          >
            Start chat
          </button>
        </div>

        {error && <p className="text-xs text-[var(--nook-danger)]">{error}</p>}
      </div>
    );
  }

  // Active conversation or post-chat recap
  return (
    <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-6">
      {/* Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nook-border)] pb-3 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 font-medium text-[var(--nook-accent)]">
            {language}
          </span>
          <span className="truncate font-semibold text-[var(--nook-ink)]">{activeTopic}</span>
        </div>

        <div className="flex items-center gap-3">
          {!recap && (
            <span className="font-mono text-[var(--nook-ink-subtle)]">
              Turn {Math.min(userTurnCount + 1, MAX_TURNS)} / {MAX_TURNS}
            </span>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[var(--nook-ink-muted)]">
            <input
              type="checkbox"
              className="nook-check"
              checked={autoPlayVoice}
              onChange={(e) => setAutoPlayVoice(e.target.checked)}
            />
            <span>Voice</span>
          </label>
          <button
            type="button"
            onClick={resetChat}
            className="text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
          >
            New topic
          </button>
        </div>
      </div>

      {/* Conversation Bubbles */}
      <div className="space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] space-y-1.5 rounded-2xl border px-4 py-3 text-sm leading-loose ${
                msg.role === "user"
                  ? "rounded-tr-sm border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                  : "rounded-tl-sm border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)]"
              }`}
            >
              <div>
                {language === "JP" ? (
                  <RubyText text={msg.text} studiedKanji={studiedKanji} />
                ) : (
                  msg.text
                )}
              </div>
              {msg.role === "assistant" && (
                <div className="flex items-center gap-2 text-[11px] text-[var(--nook-ink-subtle)]">
                  <span>nook</span>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => speakText(msg.text, language)}
                    className="underline decoration-dotted hover:text-[var(--nook-ink)]"
                  >
                    Listen
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-sm border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2.5 text-xs text-[var(--nook-ink-muted)]">
              Listening & replying...
            </div>
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {error && <p className="text-xs text-[var(--nook-danger)]">{error}</p>}

      {/* Post-chat Recap OR Voice Controls */}
      {recap ? (
        <div className="space-y-4 pt-2">
          {renderFeedback(language, recap)}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetChat}
              className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
            >
              Start another chat
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 border-t border-[var(--nook-border)] pt-4">
          {shouldWrapUp ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <p className="text-xs text-[var(--nook-ink-muted)]">
                Nice exchange! Ready to view your calm feedback recap?
              </p>
              <button
                type="button"
                disabled={wrapping}
                onClick={() => void handleWrapUp()}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-50"
              >
                {wrapping ? "Preparing feedback..." : "View feedback & save"}
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              {/* Primary voice-first button */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled={sending || wrapping}
                  onClick={() => void handleToggleMic()}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                    recording
                      ? "bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
                      : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
                  }`}
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                  {recording ? `Stop & send (${formatSeconds(recordSeconds)})` : "Tap to speak"}
                </button>

                {recording && (
                  <button
                    type="button"
                    onClick={handleCancelRecording}
                    className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-xs text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                  >
                    Cancel
                  </button>
                )}

                {!recording && userTurnCount >= 2 && (
                  <button
                    type="button"
                    disabled={sending || wrapping}
                    onClick={() => void handleWrapUp()}
                    className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] disabled:opacity-40"
                  >
                    {wrapping ? "Wrapping up..." : "Wrap up & get feedback"}
                  </button>
                )}
              </div>

              {/* Quiet typing fallback for silent environments */}
              {showTypeFallback ? (
                <div className="flex w-full items-center gap-2 pt-1">
                  <input
                    ref={inputRef}
                    type="text"
                    value={typedInput}
                    onChange={handleTypedChange}
                    onCompositionStart={() => {
                      composingRef.current = true;
                    }}
                    onCompositionEnd={(e) => {
                      composingRef.current = false;
                      setTypedInput(e.currentTarget.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && typedInput.trim()) {
                        e.preventDefault();
                        void handleSendTyped();
                      }
                    }}
                    autoCapitalize="none"
                    autoCorrect="off"
                    placeholder={
                      language === "JP"
                        ? "Type in Japanese (romaji → hiragana)..."
                        : "Type your reply in French..."
                    }
                    className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!typedInput.trim() || sending}
                    onClick={() => void handleSendTyped()}
                    className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                  >
                    Send
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowTypeFallback(true)}
                  className="text-[11px] text-[var(--nook-ink-subtle)] underline decoration-dotted hover:text-[var(--nook-ink-muted)]"
                >
                  Somewhere quiet? Type instead
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
