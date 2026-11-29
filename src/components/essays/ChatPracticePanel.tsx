"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { RubyText } from "@/components/study/RubyText";
import { speakText } from "@/lib/audio/tts";
import {
  buildUnlockedChatGrammarTopics,
  isUnitUnlocked,
} from "@/lib/curriculum-context";
import {
  isVoiceRecordingSupported,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
} from "@/lib/romaji";
import type {
  CurriculumUnit,
  EssayGradingResult,
  Language,
  UnitStatus,
} from "@/types/nook";

export const CHAT_PROMPT_PREFIX = "[Chat] ";
const MAX_TURNS = 8;

type TopicCategory = "favorites" | "grammar" | "challenge";

interface ChatTopic {
  title: string;
  subtitle: string;
  category: TopicCategory;
  targetGrammar?: string;
  unitIds?: string[];
}

const TOPIC_CATEGORIES: Array<{ key: TopicCategory; label: string; note: string }> = [
  { key: "favorites", label: "Favorites", note: "Cozy topics you already enjoy" },
  { key: "grammar", label: "Lesson grammar", note: "Steers gently toward specific patterns" },
  { key: "challenge", label: "Challenge", note: "DELF / ENEM / Fuvest stretch topics — save for whenever you feel ready" },
];

const JP_CHAT_TOPICS: ChatTopic[] = [
  // Favorites (default)
  {
    category: "favorites",
    title: "Books & stories that stayed with you",
    subtitle: "Favorite genres or a memorable recent read",
  },
  {
    category: "favorites",
    title: "Video games you love playing",
    subtitle: "Cozy games, story worlds, or current favorites",
  },
  {
    category: "favorites",
    title: "Anime & manga recommendations",
    subtitle: "Series or characters you’d rewatch anytime",
  },
  {
    category: "favorites",
    title: "Technology & AI in daily life",
    subtitle: "Useful tools, screen habits, and new tech",
  },
  {
    category: "favorites",
    title: "Healthy lifestyle & small routines",
    subtitle: "Food, movement, sleep, and feeling good",
  },
  {
    category: "favorites",
    title: "Cats & cozy life with pets",
    subtitle: "Cat personalities, cute habits, and home life",
  },

  // Lesson grammar
  {
    category: "grammar",
    title: "Planning a weekend or trip",
    subtitle: "Share upcoming plans and intentions",
    targetGrammar: "MNN L31 · 〜ようと思っています / 〜つもりです",
    unitIds: ["mnn-31"],
  },
  {
    category: "grammar",
    title: "Giving gentle advice to a tired friend",
    subtitle: "Suggest ways to rest and recharge",
    targetGrammar: "MNN L32 · 〜たほうがいいです / 〜かもしれません",
    unitIds: ["mnn-32"],
  },
  {
    category: "grammar",
    title: "Explaining signs & passing on messages",
    subtitle: "Japanese signs and relaying information",
    targetGrammar: "MNN L33 · 〜という意味です / 〜と伝えていただけませんか",
    unitIds: ["mnn-33"],
  },
  {
    category: "grammar",
    title: "Habits you’re building little by little",
    subtitle: "Routines you keep up and what got easier",
    targetGrammar: "MNN L36 · 〜ようにしています / 〜ようになりました",
    unitIds: ["mnn-36"],
  },
  {
    category: "grammar",
    title: "Small everyday mishaps & surprises",
    subtitle: "A lighthearted story that went sideways",
    targetGrammar: "MNN L29 & L37 · 〜てしまいました / 受け身形",
    unitIds: ["mnn-29", "mnn-37"],
  },
  {
    category: "grammar",
    title: "If you had a completely free month",
    subtitle: "Hypotheticals and trade-offs",
    targetGrammar: "MNN L35 · 〜ば / 〜なら",
    unitIds: ["mnn-35"],
  },

  // Challenge (DELF / ENEM / Fuvest style)
  {
    category: "challenge",
    title: "Living conditions of small family farmers",
    subtitle: "Rural work, food systems, and fair support",
  },
  {
    category: "challenge",
    title: "Public transit vs. car-centered cities",
    subtitle: "Urban mobility and daily quality of life",
  },
  {
    category: "challenge",
    title: "Housing affordability for young adults",
    subtitle: "Rising rents, cities, and remote work",
  },
  {
    category: "challenge",
    title: "Fast fashion & environmental responsibility",
    subtitle: "Consumer choices vs. industry accountability",
  },
  {
    category: "challenge",
    title: "Preserving regional languages & traditions",
    subtitle: "Globalization and local cultural identity",
  },
  {
    category: "challenge",
    title: "Algorithms, news & our attention",
    subtitle: "How feeds shape public debate and focus",
  },
];

const FR_CHAT_TOPICS: ChatTopic[] = [
  // Favorites (default)
  {
    category: "favorites",
    title: "Livres & lectures qui marquent",
    subtitle: "Genres préférés ou roman récent",
  },
  {
    category: "favorites",
    title: "Jeux vidéo & univers immersifs",
    subtitle: "Gameplay, ambiance ou coup de cœur",
  },
  {
    category: "favorites",
    title: "Anime & manga à recommander",
    subtitle: "Une série incontournable à faire découvrir",
  },
  {
    category: "favorites",
    title: "Technologie & IA au quotidien",
    subtitle: "Outils utiles, créativité et limites",
  },
  {
    category: "favorites",
    title: "Mode de vie sain & petites habitudes",
    subtitle: "Sport, cuisine maison et équilibre",
  },
  {
    category: "favorites",
    title: "Les chats & la vie avec un animal",
    subtitle: "Caractères de chats et rituels maison",
  },

  // Lesson grammar
  {
    category: "grammar",
    title: "Déconnexion numérique & nuances",
    subtitle: "Concessions et souhaits autour des écrans",
    targetGrammar: "Défi 3 U5 · bien que + subjonctif",
    unitIds: ["defi-3-5"],
  },
  {
    category: "grammar",
    title: "Comment tu apprends au quotidien",
    subtitle: "Actions simultanées et méthodes efficaces",
    targetGrammar: "Défi 3 U4 · en + gérondif",
    unitIds: ["defi-3-4"],
  },
  {
    category: "grammar",
    title: "Si tu pouvais réinventer ta ville",
    subtitle: "Hypothèses et idées concrètes",
    targetGrammar: "Défi 3 U3 · si + imparfait → conditionnel",
    unitIds: ["defi-3-3"],
  },
  {
    category: "grammar",
    title: "Un tournant récent dans ta routine",
    subtitle: "Contexte passé et événement antérieur",
    targetGrammar: "Défi 3 U1 & U4 · imparfait / passé composé / plus-que-parfait",
    unitIds: ["defi-3-1", "defi-3-4"],
  },
  {
    category: "grammar",
    title: "Consommation locale & artisanat",
    subtitle: "Fabrication locale et avis rapportés",
    targetGrammar: "Défi 3 U6 · voix passive & discours rapporté",
    unitIds: ["defi-3-6"],
  },
  {
    category: "grammar",
    title: "Ta vie dans cinq ans",
    subtitle: "Projets et bilans futurs",
    targetGrammar: "Défi 3 U9 · futur simple & futur antérieur",
    unitIds: ["defi-3-9"],
  },

  // Challenge (DELF B2 / DALF / ENEM / Fuvest style)
  {
    category: "challenge",
    title: "Les conditions de vie des petits agriculteurs",
    subtitle: "Revenus, alimentation locale et avenir rural",
  },
  {
    category: "challenge",
    title: "Transports en commun ou villes centrées sur la voiture",
    subtitle: "Mobilité urbaine, écologie et accès",
  },
  {
    category: "challenge",
    title: "L’accès au logement pour les jeunes actifs",
    subtitle: "Loyers, métropoles et télétravail",
  },
  {
    category: "challenge",
    title: "La fast fashion et la responsabilité écologique",
    subtitle: "Choix individuels face aux grandes marques",
  },
  {
    category: "challenge",
    title: "Préserver les langues régionales et le patrimoine",
    subtitle: "Mondialisation et diversité culturelle",
  },
  {
    category: "challenge",
    title: "Algorithmes d’information et temps d’attention",
    subtitle: "Réseaux sociaux, débat public et recul",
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
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  unlockedBoundary: string;
  aiAllowed: boolean;
  aiStatusLoaded: boolean;
  isSignedIn: boolean;
  userEmail?: string | null;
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
  units,
  unitStates,
  unlockedBoundary,
  aiAllowed,
  aiStatusLoaded,
  isSignedIn,
  userEmail,
  onSaveCompletedChat,
  renderFeedback,
}: ChatPracticePanelProps) {
  const [topicCategory, setTopicCategory] = useState<TopicCategory>("favorites");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [activeGrammar, setActiveGrammar] = useState<string | undefined>(undefined);
  const [activeCategory, setActiveCategory] = useState<TopicCategory | "custom">("favorites");
  const [customTopic, setCustomTopic] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pronunciationNotes, setPronunciationNotes] = useState<string[]>([]);
  const [userTurnCount, setUserTurnCount] = useState(0);
  const [turnLimit, setTurnLimit] = useState(MAX_TURNS);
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

  const allTopics = language === "JP" ? JP_CHAT_TOPICS : FR_CHAT_TOPICS;
  const visibleTopics = useMemo(() => {
    const base = allTopics
      .filter((t) => t.category === topicCategory)
      .map((t) => ({
        ...t,
        isAhead:
          t.category === "grammar" &&
          Boolean(t.unitIds && t.unitIds.length > 0) &&
          !t.unitIds!.every((uid) => isUnitUnlocked(unitStates, uid)),
      }));

    if (topicCategory !== "grammar") return base;

    const unlockedStatic = base.filter((t) => !t.isAhead);
    const aheadStatic = base.filter((t) => t.isAhead);

    if (unlockedStatic.length >= 2) {
      return [...unlockedStatic, ...aheadStatic];
    }

    const coveredUnitIds = new Set(unlockedStatic.flatMap((t) => t.unitIds ?? []));
    const dynamicUnlocked = buildUnlockedChatGrammarTopics({
      units,
      unitStates,
      language,
      excludeUnitIds: coveredUnitIds,
      maxCount: 3,
    }).map((t) => ({
      ...t,
      category: "grammar" as const,
      isAhead: false,
    }));

    return [...dynamicUnlocked, ...unlockedStatic, ...aheadStatic];
  }, [allTopics, topicCategory, units, unitStates, language]);

  const activeCategoryMeta =
    TOPIC_CATEGORIES.find((c) => c.key === topicCategory) ?? TOPIC_CATEGORIES[0];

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
    setActiveGrammar(undefined);
    setMessages([]);
    setPronunciationNotes([]);
    setUserTurnCount(0);
    setTurnLimit(MAX_TURNS);
    setShouldWrapUp(false);
    setShowTypeFallback(false);
    setTypedInput("");
    setError(null);
    setRecap(null);
  };

  const startConversation = async (opts: {
    title: string;
    category: TopicCategory | "custom";
    targetGrammar?: string;
  }) => {
    if (!aiAllowed) return;
    const trimmed = opts.title.trim();
    if (!trimmed) return;

    setActiveTopic(trimmed);
    setActiveCategory(opts.category);
    setActiveGrammar(opts.targetGrammar);
    setMessages([]);
    setPronunciationNotes([]);
    setUserTurnCount(0);
    setTurnLimit(MAX_TURNS);
    setShouldWrapUp(false);
    setShowTypeFallback(false);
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
          category: opts.category,
          targetGrammar: opts.targetGrammar,
          unlockedBoundary,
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
      setActiveGrammar(undefined);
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
          category: activeCategory,
          targetGrammar: activeGrammar,
          unlockedBoundary,
          history: messages,
          userAudioBase64: opts.userAudioBase64,
          userText: opts.userText,
          turnNumber: nextTurn,
          maxTurns: turnLimit,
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
      if (data.shouldWrapUp || nextTurn >= turnLimit) {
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
          targetGrammar: activeGrammar,
          unlockedBoundary,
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
      <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        <AiInviteNotice
          featureName="Spoken conversation practice"
          isSignedIn={isSignedIn}
          userEmail={userEmail}
        />
      </div>
    );
  }

  // Topic selection view (before starting a chat)
  if (!activeTopic) {
    return (
      <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        {/* Calm category switcher: Favorites (default) | Lesson grammar | Challenge */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {TOPIC_CATEGORIES.map((cat) => {
                const selected = cat.key === topicCategory;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setTopicCategory(cat.key)}
                    className={`rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                      selected
                        ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                        : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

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
          </div>
          <p className="text-[11px] text-[var(--nook-ink-subtle)]">{activeCategoryMeta.note}</p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visibleTopics.map((t) => (
            <button
              key={t.title}
              type="button"
              disabled={sending}
              onClick={() =>
                void startConversation({
                  title: t.title,
                  category: t.category,
                  targetGrammar: t.targetGrammar,
                })
              }
              className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-left transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)] disabled:opacity-50"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-[var(--nook-ink)]">{t.title}</div>
                {t.isAhead && (
                  <span className="shrink-0 rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--nook-ink-subtle)]">
                    Ahead
                  </span>
                )}
              </div>
              <div className="text-[11px] leading-relaxed text-[var(--nook-ink-muted)]">
                {t.subtitle}
              </div>
              {t.targetGrammar && (
                <div className="pt-0.5 font-mono text-[10px] text-[var(--nook-accent)]">
                  {t.targetGrammar}
                </div>
              )}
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
                void startConversation({ title: customTopic, category: "custom" });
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
              void startConversation({ title: customTopic, category: "custom" });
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
          <div className="min-w-0">
            <div className="truncate font-semibold text-[var(--nook-ink)]">{activeTopic}</div>
            {activeGrammar && (
              <div className="truncate font-mono text-[10px] text-[var(--nook-accent)]">
                {activeGrammar}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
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
          {userTurnCount < MAX_TURNS && (
            <p className="text-xs text-[var(--nook-ink-muted)]">
              Ended early — complete a full chat to count toward your weekly goal.
            </p>
          )}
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
                Nice exchange! Ready to view your feedback recap?
              </p>
              <button
                type="button"
                disabled={wrapping}
                onClick={() => void handleWrapUp()}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-50"
              >
                {wrapping ? "Preparing feedback..." : "View feedback & save"}
              </button>
              <button
                type="button"
                disabled={wrapping}
                onClick={() => {
                  setShouldWrapUp(false);
                  setTurnLimit((prev) => Math.min(40, Math.max(prev, userTurnCount) + 4));
                }}
                className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                Continue the conversation
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              {/* Centered big circular voice-first mic */}
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={sending || wrapping}
                  onClick={() => void handleToggleMic()}
                  aria-label={recording ? "Stop and send recording" : "Tap to speak"}
                  className={`flex h-14 w-14 items-center justify-center rounded-full shadow-sm transition-all active:scale-95 disabled:opacity-40 ${
                    recording
                      ? "bg-[var(--nook-danger)] text-white ring-4 ring-[var(--nook-danger)]/25"
                      : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] hover:opacity-95"
                  }`}
                >
                  <svg
                    className="h-6 w-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </button>

                {recording && (
                  <button
                    type="button"
                    onClick={handleCancelRecording}
                    className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="text-xs text-[var(--nook-ink-muted)]">
                {sending
                  ? "Listening & replying..."
                  : recording
                    ? `Listening · ${formatSeconds(recordSeconds)} — tap mic to send`
                    : "Tap to speak"}
              </div>

              {/* Quiet utility row: Type instead (left) & End & view feedback (right) */}
              <div className="flex w-full items-center justify-between pt-1 text-xs text-[var(--nook-ink-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowTypeFallback((v) => !v)}
                  className="underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
                >
                  {showTypeFallback ? "Hide keyboard" : "Type instead"}
                </button>

                {!recording && userTurnCount >= 2 ? (
                  <button
                    type="button"
                    disabled={sending || wrapping}
                    onClick={() => void handleWrapUp()}
                    className="transition-colors hover:text-[var(--nook-ink)] disabled:opacity-40"
                  >
                    {wrapping ? "Preparing feedback..." : "End & view feedback"}
                  </button>
                ) : (
                  <span />
                )}
              </div>

              {/* Collapsible typing fallback (hidden by default) */}
              {showTypeFallback && (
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
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
