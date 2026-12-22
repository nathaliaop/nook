"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { dispatchDeskActivity } from "@/components/ActiveStudyTimeTracker";
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { resolveChatStoryArc, type ChatStoryArc } from "@/data/chat-story-prompts";
import { useMessages } from "@/i18n/useMessages";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import {
  getDeskChatLobbyThreadKey,
  getDeskChatTopicThreadKey,
} from "@/lib/ask-threads";
import { speakText, stopSpeaking } from "@/lib/audio/tts";
import {
  buildUnlockedChatGrammarTopics,
  isUnitUnlocked,
} from "@/lib/curriculum-context";
import { getNextAlternatingLanguage } from "@/lib/garden";
import {
  isOfflineOrNetworkMessage,
  isVoiceRecordingSupported,
  localizeClientError,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
} from "@/lib/romaji";
import {
  getChatDraftTimestampMs,
  isClearedChatDraft,
  sanitizeChatDraftSlot,
} from "@/lib/desk-drafts";
import {
  extractInlineFuriganaReading,
  segmentChatWords,
  stripInlineFurigana,
} from "@/lib/chat-word-segments";
import { parseEssayGradingApiPayload } from "@/lib/backup";
import {
  expandJpKanjiVariantHeadwords,
  getFrenchHomographCacheScope,
  isFrenchEtePastParticiple,
  jpReadingMatchesFurigana,
} from "@/lib/reading-helpers";
export { isFrenchEtePastParticiple };
import { normalizeCardDefinition } from "@/lib/typography";
import { localizeStudyItem } from "@/i18n/localize";
import type {
  ChatDraftEntry,
  CurriculumUnit,
  EssayGradingResult,
  Language,
  LanguageFilter,
  StudyItem,
  UnitStatus,
  VocabPayload,
} from "@/types/nook";

export const CHAT_PROMPT_PREFIX = "[Chat] ";
const MAX_TURNS = 4;

type TopicCategory = "favorites" | "grammar" | "challenge";

interface ChatTopic {
  title: string;
  subtitle: string;
  titlePt?: string;
  subtitlePt?: string;
  category: TopicCategory;
  targetGrammar?: string;
  unitIds?: string[];
}

function shortGrammarTag(targetGrammar?: string): string | null {
  if (!targetGrammar) return null;
  const part = targetGrammar.split(":")[0]?.trim();
  return part || null;
}

function stripGrammarTagPrefix(targetGrammar?: string): string | null {
  if (!targetGrammar) return null;
  const colonIdx = targetGrammar.indexOf(":");
  const body = colonIdx >= 0 ? targetGrammar.slice(colonIdx + 1).trim() : targetGrammar.trim();
  return body || null;
}

const CUSTOM_TOPIC_JP_SCRIPT_RE = /[\u3040-\u309F\u30A0-\u30FF\u3400-\u4DBF\u4E00-\u9FFF]/;
const CUSTOM_TOPIC_JP_HINT_RE =
  /(?:^|[^\p{L}])(?:japanese|japon[eê]s(?:a|as|es)?|nihongo|jp)(?=$|[^\p{L}])/iu;
const CUSTOM_TOPIC_FR_HINT_RE =
  /(?:^|[^\p{L}])(?:french|franc[eê]s(?:a|as|es)?|fran[çc]ais(?:e|es)?|fr)(?=$|[^\p{L}])/iu;
const CUSTOM_TOPIC_FR_DIACRITIC_RE = /[èëîïœùûüÿ]/i;
const CUSTOM_TOPIC_FR_NON_D_ELISION_RE =
  /(?:^|[^\p{L}])(?:j|l|n|s|c|m|t|qu)['’][aeiouyàâäéèêëîïôöùûüœæh]/iu;
const CUSTOM_TOPIC_FR_D_ELISION_RE =
  /(?:^|[^\p{L}])d['’][aeiouyàâäéèêëîïôöùûüœæh]/iu;
const CUSTOM_TOPIC_PT_DIACRITIC_RE = /[ãõáíóú]/i;
const CUSTOM_TOPIC_FR_WORD_RE =
  /(?:^|[^\p{L}])(?:je|il|elle|nous|vous|ils|elles|le|les|des|du|au|aux|cet|cette|mon(?=\s+(?!(?:to|through|thru|and|tue|wed|thu|fri|sat|sun)(?:$|[^\p{L}]))\p{L})|mes|tes|ses|dans|avec|sur|chez|sans|donc|parce|quand|pourquoi|bonjour|salut|merci|parler|discuter|travail|vacances|famille|musique|cinéma|quotidien|journée|semaine|prochain|dernière?|quelque|toujours|beaucoup|très|bien|faire|aller|avoir|être|vouloir|pouvoir|devoir)(?:$|[^\p{L}])/iu;
const CUSTOM_TOPIC_FR_CE_DET_RE = /(?:^|[^\p{L}])(?:Ce|ce)(?=\s+\p{L})/u;
const CUSTOM_TOPIC_FR_SOFT_WORD_RE = /(?:^|[^\p{L}])une(?:$|[^\p{L}])/iu;
const CUSTOM_TOPIC_PT_ONLY_WORD_RE =
  /(?:^|[^\p{L}])(?:o|os|um|uma|uns|umas|esse|essa|esses|essas|este|esta|estes|estas|isso|isto|aquilo|pelo|pela|pelos|pelas|dos|das|nas|com|sem|para|como|muito|muita|pessoas|que\s+une)(?:$|[^\p{L}])/iu;

export function detectCustomChatLanguage(topic: string, fallback: Language): Language {
  const trimmed = topic.trim();
  if (!trimmed) return fallback;
  if (CUSTOM_TOPIC_JP_SCRIPT_RE.test(trimmed)) return "JP";
  const mentionsJp = CUSTOM_TOPIC_JP_HINT_RE.test(trimmed);
  const mentionsFr = CUSTOM_TOPIC_FR_HINT_RE.test(trimmed);
  if (mentionsJp && !mentionsFr) return "JP";
  if (mentionsFr && !mentionsJp) return "FR";
  if (
    CUSTOM_TOPIC_FR_DIACRITIC_RE.test(trimmed) ||
    CUSTOM_TOPIC_FR_NON_D_ELISION_RE.test(trimmed) ||
    CUSTOM_TOPIC_FR_WORD_RE.test(trimmed) ||
    CUSTOM_TOPIC_FR_CE_DET_RE.test(trimmed)
  ) {
    return "FR";
  }
  if (!CUSTOM_TOPIC_PT_DIACRITIC_RE.test(trimmed)) {
    if (
      CUSTOM_TOPIC_FR_D_ELISION_RE.test(trimmed) ||
      (CUSTOM_TOPIC_FR_SOFT_WORD_RE.test(trimmed) && !CUSTOM_TOPIC_PT_ONLY_WORD_RE.test(trimmed))
    ) {
      return "FR";
    }
  }
  return fallback;
}

const JP_CHAT_TOPICS: ChatTopic[] = [
  // Favorites (default)
  {
    category: "favorites",
    title: "Books and stories that stayed with you",
    subtitle: "Favorite genres or a memorable recent read",
    titlePt: "Livros e histórias que marcaram você",
    subtitlePt: "Gêneros favoritos ou uma leitura recente marcante",
  },
  {
    category: "favorites",
    title: "Video games you love playing",
    subtitle: "Cozy games, story worlds, or current favorites",
    titlePt: "Videogames que você adora jogar",
    subtitlePt: "Jogos relaxantes, mundos de história ou favoritos do momento",
  },
  {
    category: "favorites",
    title: "Anime and manga recommendations",
    subtitle: "Series or characters you’d rewatch anytime",
    titlePt: "Recomendações de anime e mangá",
    subtitlePt: "Séries ou personagens que você reveria sem pensar",
  },
  {
    category: "favorites",
    title: "Technology and AI in daily life",
    subtitle: "Useful tools, screen habits, and new tech",
    titlePt: "Tecnologia e IA no dia a dia",
    subtitlePt: "Ferramentas úteis, hábitos de tela e novidades",
  },
  {
    category: "favorites",
    title: "Healthy lifestyle and small routines",
    subtitle: "Food, movement, sleep, and feeling good",
    titlePt: "Vida saudável e pequenas rotinas",
    subtitlePt: "Alimentação, movimento, sono e bem-estar",
  },
  {
    category: "favorites",
    title: "Cats and cozy life with pets",
    subtitle: "Cat personalities, cute habits, and home life",
    titlePt: "Gatos e a vida aconchegante com pets",
    subtitlePt: "Personalidades felinas, manias fofas e rotina em casa",
  },

  // Lesson grammar
  {
    category: "grammar",
    title: "Planning a weekend or trip",
    subtitle: "Share upcoming plans and intentions",
    titlePt: "Planejando um fim de semana ou uma viagem",
    subtitlePt: "Compartilhe seus próximos planos e intenções",
    targetGrammar: "MNN L31: 〜ようと思っています / 〜つもりです",
    unitIds: ["mnn-31"],
  },
  {
    category: "grammar",
    title: "Giving gentle advice to a tired friend",
    subtitle: "Suggest ways to rest and recharge",
    titlePt: "Dando conselhos carinhosos a alguém cansado",
    subtitlePt: "Sugira jeitos de descansar e recarregar as energias",
    targetGrammar: "MNN L32: 〜たほうがいいです / 〜かもしれません",
    unitIds: ["mnn-32"],
  },
  {
    category: "grammar",
    title: "Explaining signs and passing on messages",
    subtitle: "Japanese signs and relaying information",
    titlePt: "Explicando placas e passando recados",
    subtitlePt: "Placas em japonês e como repassar informações",
    targetGrammar: "MNN L33: 〜という意味です / 〜と伝えていただけませんか",
    unitIds: ["mnn-33"],
  },
  {
    category: "grammar",
    title: "Habits you’re building little by little",
    subtitle: "Routines you keep up and what got easier",
    titlePt: "Hábitos que você está construindo aos poucos",
    subtitlePt: "Rotinas que você mantém e o que ficou mais fácil",
    targetGrammar: "MNN L36: 〜ようにしています / 〜ようになりました",
    unitIds: ["mnn-36"],
  },
  {
    category: "grammar",
    title: "Small everyday mishaps and surprises",
    subtitle: "A lighthearted story that went sideways",
    titlePt: "Pequenos imprevistos e surpresas do dia a dia",
    subtitlePt: "Uma história leve de algo que saiu do planejado",
    targetGrammar: "MNN L29, L37: 〜てしまいました / 受け身形",
    unitIds: ["mnn-29", "mnn-37"],
  },
  {
    category: "grammar",
    title: "If you had a completely free month",
    subtitle: "Hypotheticals and trade-offs",
    titlePt: "Se você tivesse um mês inteiro livre",
    subtitlePt: "Hipóteses, desejos e escolhas",
    targetGrammar: "MNN L35: 〜ば / 〜なら",
    unitIds: ["mnn-35"],
  },

  // Challenge (DELF / ENEM / Fuvest style)
  {
    category: "challenge",
    title: "Living conditions of small family farmers",
    subtitle: "Rural work, food systems, and fair support",
    titlePt: "Condições de vida de pequenos agricultores familiares",
    subtitlePt: "Trabalho no campo, alimentação e apoio justo",
  },
  {
    category: "challenge",
    title: "Public transit vs. car-centered cities",
    subtitle: "Urban mobility and daily quality of life",
    titlePt: "Transporte público ou cidades focadas em carros",
    subtitlePt: "Mobilidade urbana e qualidade de vida no dia a dia",
  },
  {
    category: "challenge",
    title: "Housing affordability for young adults",
    subtitle: "Rising rents, cities, and remote work",
    titlePt: "Acesso à moradia para jovens adultos",
    subtitlePt: "Aluguéis altos, grandes cidades e trabalho remoto",
  },
  {
    category: "challenge",
    title: "Fast fashion and environmental responsibility",
    subtitle: "Consumer choices vs. industry accountability",
    titlePt: "Fast fashion e responsabilidade ambiental",
    subtitlePt: "Escolhas de consumo e responsabilidade da indústria",
  },
  {
    category: "challenge",
    title: "Preserving regional languages and traditions",
    subtitle: "Globalization and local cultural identity",
    titlePt: "Preservar línguas regionais e tradições",
    subtitlePt: "Globalização e identidade cultural local",
  },
  {
    category: "challenge",
    title: "Algorithms, news, and our attention",
    subtitle: "How feeds shape public debate and focus",
    titlePt: "Algoritmos, notícias e nossa atenção",
    subtitlePt: "Como os feeds moldam o debate público e nosso foco",
  },
];

const FR_CHAT_TOPICS: ChatTopic[] = [
  // Favorites (default)
  {
    category: "favorites",
    title: "Livres et lectures qui marquent",
    subtitle: "Genres préférés ou roman récent",
  },
  {
    category: "favorites",
    title: "Jeux vidéo et univers immersifs",
    subtitle: "Gameplay, ambiance ou coup de cœur",
  },
  {
    category: "favorites",
    title: "Anime et manga à recommander",
    subtitle: "Une série incontournable à faire découvrir",
  },
  {
    category: "favorites",
    title: "Technologie et IA au quotidien",
    subtitle: "Outils utiles, créativité et limites",
  },
  {
    category: "favorites",
    title: "Mode de vie sain et petites habitudes",
    subtitle: "Sport, cuisine maison et équilibre",
  },
  {
    category: "favorites",
    title: "Les chats et la vie avec un animal",
    subtitle: "Caractères de chats et rituels maison",
  },

  // Lesson grammar
  {
    category: "grammar",
    title: "Déconnexion numérique et nuances",
    subtitle: "Concessions et souhaits autour des écrans",
    targetGrammar: "Défi 3 U5: bien que + subjonctif",
    unitIds: ["defi-3-5"],
  },
  {
    category: "grammar",
    title: "Comment tu apprends au quotidien",
    subtitle: "Actions simultanées et méthodes efficaces",
    targetGrammar: "Défi 3 U4: en + gérondif",
    unitIds: ["defi-3-4"],
  },
  {
    category: "grammar",
    title: "Si tu pouvais réinventer ta ville",
    subtitle: "Hypothèses et idées concrètes",
    targetGrammar: "Défi 3 U3: si + imparfait → conditionnel",
    unitIds: ["defi-3-3"],
  },
  {
    category: "grammar",
    title: "Un tournant récent dans ta routine",
    subtitle: "Contexte passé et événement antérieur",
    targetGrammar: "Défi 3 U1, U4: imparfait / passé composé / plus-que-parfait",
    unitIds: ["defi-3-1", "defi-3-4"],
  },
  {
    category: "grammar",
    title: "Consommation locale et artisanat",
    subtitle: "Fabrication locale et avis rapportés",
    targetGrammar: "Défi 3 U6: voix passive et discours rapporté",
    unitIds: ["defi-3-6"],
  },
  {
    category: "grammar",
    title: "Ta vie dans cinq ans",
    subtitle: "Projets et bilans futurs",
    targetGrammar: "Défi 3 U9: futur simple et futur antérieur",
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

interface WordGloss {
  msgIdx: number;
  segIdx: number;
  word: string;
  baseWord: string;
  reading?: string;
  meaning: string;
  loading?: boolean;
}

interface ChatPracticePanelProps {
  languageFilter: LanguageFilter;
  allItems?: StudyItem[];
  studiedKanji: Set<string>;
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  unlockedBoundaries: Record<Language, string>;
  aiAllowed: boolean;
  aiStatusLoaded: boolean;
  isSignedIn: boolean;
  onSaveCompletedChat: (
    entry: {
      language: Language;
      prompt: string;
      essayText: string;
      grading: EssayGradingResult;
    },
    expectedUserId?: string | null
  ) => boolean | void;
  renderFeedback: (language: Language, grading: EssayGradingResult) => React.ReactNode;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ChatPracticePanel({
  languageFilter,
  allItems = [],
  studiedKanji,
  units,
  unitStates,
  unlockedBoundaries,
  aiAllowed,
  aiStatusLoaded,
  isSignedIn,
  onSaveCompletedChat,
  renderFeedback,
}: ChatPracticePanelProps) {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const { setPageContext } = useAsk();
  const { state, saveChatDraft, cloudUser } = useNook();
  const isBothMode = languageFilter === "ALL";
  const defaultAlternatingLang = useMemo(
    () => getNextAlternatingLanguage(state.compositions, "chat"),
    [state.compositions]
  );
  const [selectedLangOverride, setSelectedLangOverride] = useState<Language | null>(null);
  const selectedLang: Language =
    selectedLangOverride ?? (languageFilter === "FR" ? "FR" : defaultAlternatingLang);
  const setSelectedLang = (next: Language) => setSelectedLangOverride(next);
  const language: Language = isBothMode ? selectedLang : languageFilter;
  const unlockedBoundary = unlockedBoundaries[language];
  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
  }, [cloudUser?.id]);
  const [promptIdxByLang, setPromptIdxByLang] = useState<Record<Language, number>>({
    JP: 0,
    FR: 0,
  });
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  useEffect(() => {
    dispatchDeskActivity(activeTopic ? "chat" : null);
    return () => dispatchDeskActivity(null);
  }, [activeTopic]);
  const [activeGrammar, setActiveGrammar] = useState<string | undefined>(undefined);
  const [activeStoryBeats, setActiveStoryBeats] = useState<string[]>([]);
  const [activeStoryArc, setActiveStoryArc] = useState<ChatStoryArc | null>(null);
  const [showStoryBeats, setShowStoryBeats] = useState(false);
  const [showUsefulWords, setShowUsefulWords] = useState(false);
  const [activeCategory, setActiveCategory] = useState<TopicCategory | "custom">("favorites");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pronunciationNotes, setPronunciationNotes] = useState<string[]>([]);
  const [userTurnCount, setUserTurnCount] = useState(0);
  const [turnLimit, setTurnLimit] = useState(MAX_TURNS);
  const [shouldWrapUp, setShouldWrapUp] = useState(false);

  const [recording, setRecording] = useState(false);
  const [startingMic, setStartingMic] = useState(false);
  const [encodingAudio, setEncodingAudio] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [sending, setSending] = useState(false);
  const [wrapping, setWrapping] = useState(false);
  const [autoPlayVoice, setAutoPlayVoice] = useState(true);
  const autoPlayVoiceRef = useRef(autoPlayVoice);
  useEffect(() => {
    autoPlayVoiceRef.current = autoPlayVoice;
  }, [autoPlayVoice]);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);
  const [activeGloss, setActiveGloss] = useState<WordGloss | null>(null);
  const [showTypeFallback, setShowTypeFallback] = useState(false);
  const [typedInput, setTypedInput] = useState("");
  const replyLimitWarning = useInputLimitWarning(AI_INPUT_LIMITS.chatMessageChars);
  const clearReplyLimitWarning = replyLimitWarning.clear;
  const [error, setError] = useState<string | null>(null);
  const [lastFailedTurn, setLastFailedTurn] = useState<{
    userAudioBase64?: string;
    userText?: string;
  } | null>(null);
  const [recap, setRecap] = useState<EssayGradingResult | null>(null);

  // Register lobby or per-conversation Ask Nook context so Ask Nook sees the active topic and recent turns
  useEffect(() => {
    if (!activeTopic) {
      setPageContext({
        label: `${t.nav.desk}: ${t.desk.chat}`,
        threadKey: getDeskChatLobbyThreadKey(language),
        contextText: `Desk -> Voice Chat topic picker (${language}). Learner is viewing a ${language === "JP" ? "Japanese" : "French"} conversation prompt.`,
        language,
        quickPrompts: isPt
          ? [
              "Sugira um tema simples para hoje",
              "Como começar uma conversa natural?",
              "Que expressões úteis posso usar nesta conversa?",
            ]
          : [
              "Suggest a fun topic for today",
              "How should I open a casual conversation?",
              "Useful filler phrases before speaking?",
            ],
      });
      return () => setPageContext(null);
    }

    const recentTurns = messages
      .slice(-4)
      .map((m) => `${m.role === "assistant" ? "Partner" : "Learner"}: ${m.text}`)
      .join("\n")
      .slice(0, 1400);
    const grammarLine = activeGrammar ? `\nTarget grammar: ${activeGrammar}` : "";
    const recapLine = recap?.naturalnessSummary
      ? `\nRecap summary: ${recap.naturalnessSummary.slice(0, 400)}`
      : "";
    const transcriptBlock = recentTurns ? `\nRecent turns:\n${recentTurns}` : "";

    setPageContext({
      label: `${t.desk.chat}: ${activeTopic}`,
      threadKey: getDeskChatTopicThreadKey(language, activeTopic),
      contextText: `Desk -> Voice Chat (${language})\nTopic: ${activeTopic}${grammarLine}${transcriptBlock}${recapLine}`.slice(
        0,
        2400
      ),
      language,
      quickPrompts: isPt
        ? [
            "Como responder à última mensagem?",
            "Explique o que o nook acabou de dizer",
            "Qual forma mais casual de dizer isso?",
          ]
        : [
            "How can I reply to the last message?",
            "Explain what my chat partner just said",
            "What’s a more casual way to say this?",
          ],
    });
    return () => setPageContext(null);
  }, [
    activeGrammar,
    activeTopic,
    isBothMode,
    isPt,
    language,
    messages,
    recap,
    setPageContext,
    t.desk.chat,
    t.nav.desk,
  ]);

  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const recordingRef = useRef(false);
  const cancelledRecordingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordSecondsRef = useRef(0);
  const startingMicRef = useRef(false);
  const stoppingMicRef = useRef(false);
  const sendingRef = useRef(false);
  const wrappingRef = useRef(false);
  const mountedRef = useRef(true);
  const sessionGenRef = useRef(0);
  const draftHydratedRef = useRef(false);
  const [draftHydrated, setDraftHydrated] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const composingRef = useRef(false);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const ttsPrefetchAbortRef = useRef<AbortController | null>(null);
  const ttsGenRef = useRef(0);
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const glossCacheRef = useRef<Map<string, { baseWord: string; reading?: string; meaning: string }>>(
    new Map()
  );
  const glossGenRef = useRef(0);

  // Instant offline lookup map from the built-in 4,492-card JP/FR catalog
  const localVocabMap = useMemo(() => {
    const map = new Map<
      string,
      Array<{ baseWord: string; reading?: string; meaning: string }>
    >();
    const addEntry = (
      key: string,
      entry: { baseWord: string; reading?: string; meaning: string }
    ) => {
      if (!key) return;
      const list = map.get(key);
      if (!list) {
        map.set(key, [entry]);
        return;
      }
      const normReading = (entry.reading ?? "").trim();
      if (!list.some((existing) => (existing.reading ?? "").trim() === normReading)) {
        list.push(entry);
      }
    };
    const deferredVariants: Array<{
      key: string;
      entry: { baseWord: string; reading?: string; meaning: string };
    }> = [];
    for (const rawItem of allItems) {
      if (
        rawItem.language !== language ||
        (rawItem.exerciseType !== "vocab" && rawItem.exerciseType !== "kanji_read")
      ) {
        continue;
      }
      const item = localizeStudyItem(rawItem, locale);
      const p = item.payload as VocabPayload;
      if (!p.word || !p.meaning) continue;
      const rawWordTrim = p.word.trim();
      const isLeadingAffix = language === "JP" && /^[～〜]/.test(rawWordTrim);
      const entry = {
        baseWord: p.word,
        reading: p.reading && p.reading !== p.word ? p.reading : undefined,
        meaning: normalizeCardDefinition(p.meaning),
      };
      if (language === "JP" && !isLeadingAffix) {
        const cleanWord = rawWordTrim
          .replace(/[～〜]/g, "")
          .replace(/[（(][^）)]*[）)]/g, "")
          .trim();
        const cleanReading = p.reading
          ?.trim()
          .replace(/[～〜]/g, "")
          .replace(/[（(][^）)]*[）)]/g, "")
          .trim();
        const variants = expandJpKanjiVariantHeadwords(cleanWord, cleanReading);
        if (variants.length > 0) {
          for (const variant of variants) {
            deferredVariants.push({
              key: variant.word,
              entry: {
                baseWord: variant.word,
                reading:
                  variant.reading && variant.reading !== variant.word
                    ? variant.reading
                    : undefined,
                meaning: entry.meaning,
              },
            });
          }
          continue;
        }
      }
      const normWord =
        language === "FR"
          ? p.word
              .replace(/[’‘]/g, "'")
              .replace(/^(le |la |l'|les |un |une |des |se |s')/i, "")
              .trim()
              .toLowerCase()
          : isLeadingAffix
            ? ""
            : p.word
                .replace(/[～〜・]/g, "")
                .replace(/[（(][^）)]*[）)]/g, "")
                .trim();
      if (normWord) addEntry(normWord, entry);
      if (language === "JP" && !isLeadingAffix && normWord) {
        const isSuruShimasu =
          normWord.endsWith("します") &&
          normWord.length >= 5 &&
          (/^[\u4E00-\u9FFF々]+$/.test(normWord.slice(0, -3)) ||
            /^[\u30A0-\u30FFー]+$/.test(normWord.slice(0, -3)));
        const suruSuffixLen = isSuruShimasu
          ? 3
          : normWord.endsWith("する") && normWord.length > 2
            ? 2
            : 0;
        if (suruSuffixLen > 0) {
          const stemKey = normWord.slice(0, -suruSuffixLen);
          if (stemKey.length >= 2) {
            const rawReadingClean = p.reading
              ?.trim()
              .replace(/[～〜・]/g, "")
              .replace(/[（(][^）)]*[）)]/g, "")
              .trim();
            const stemReading = rawReadingClean
              ?.split(/[/／、,]/)
              .map((part) => part.trim().replace(/(?:する|します)$/, ""))
              .filter(Boolean)
              .join("/");
            deferredVariants.push({
              key: stemKey,
              entry: {
                baseWord: entry.baseWord,
                reading: stemReading && stemReading !== stemKey ? stemReading : undefined,
                meaning: entry.meaning,
              },
            });
          }
        }
      }
      if (language === "JP" && !isLeadingAffix && p.reading) {
        const rawReadingTrim = p.reading.trim();
        const isPureKanaHeadword = /^[\u3040-\u309F\u30A0-\u30FFー・]+$/.test(normWord);
        if (isPureKanaHeadword && !/^[～〜]/.test(rawReadingTrim)) {
          const normReading = rawReadingTrim
            .replace(/[～〜・]/g, "")
            .replace(/[（(][^）)]*[）)]/g, "")
            .trim();
          if (normReading) addEntry(normReading, entry);
        }
      }
    }
    for (const v of deferredVariants) {
      addEntry(v.key, v.entry);
    }
    return map;
  }, [allItems, language, locale]);

  const handleTapWord = async (
    msgIdx: number,
    segIdx: number,
    word: string,
    sentence: string,
    furiganaHint?: string,
    precedingText?: string
  ) => {
    const cleaned = word.trim();
    if (!cleaned) return;
    const gen = ++glossGenRef.current;
    if (activeGloss && activeGloss.msgIdx === msgIdx && activeGloss.segIdx === segIdx) {
      setActiveGloss(null);
      return;
    }

    const normKey = language === "FR" ? cleaned.replace(/[’‘]/g, "'").toLowerCase() : cleaned;
    const isFrAuxEte =
      language === "FR" && isFrenchEtePastParticiple(normKey, sentence, precedingText);
    // Intl.Segmenter keeps elided forms like "l'est" as one token, so scope by the stem
    // with the elision appended to the preceding context.
    const frElision =
      language === "FR" ? /^(l|d|c|j|n|m|t|s|qu)'(.+)$/i.exec(normKey) : null;
    const frScopeWord = frElision ? frElision[2] : normKey;
    const frScopeContext =
      typeof precedingText === "string"
        ? frElision
          ? `${precedingText}${frElision[1]}'`
          : precedingText
        : undefined;
    const frHomographScope =
      language === "FR" && frScopeWord !== "été" && frScopeContext !== undefined
        ? getFrenchHomographCacheScope(frScopeWord, frScopeContext)
        : undefined;
    const isFrVerbHomograph = Boolean(frHomographScope?.startsWith("verb"));
    const isFrObjectCliticCtx =
      language === "FR" &&
      frScopeContext !== undefined &&
      /(?:(?:^|[^\p{L}])(?:le|la|les|leur)\s+|(?:^|[^\p{L}])l['’])$/iu.test(frScopeContext) &&
      !/(?:(?:^|[^\p{L}])(?:chez|avec|pour|sans|par|devant|derrière|après|avant|entre|parmi|selon|malgré|contre|vers|sur|sous|dans|envers|comme|de|à)\s+|(?:^|[^\p{L}])d['’])(?:elle|elles|nous|vous|lui|ça|cela)\s+(?:(?:le|la|les)\s+leur\s+|(?:le|la|les|leur)\s+|l['’])$/iu.test(
        frScopeContext
      ) &&
      (/(?:(?:^|[^\p{L}-])(?:je|tu|il|elle|on|nous|vous|ils|elles|ça|cela|ne|me|te|se|lui|qui|y)\s+|(?:^|[^\p{L}-])(?:j|n|m|t|s|qu)['’])(?:(?:le|la|les)\s+leur\s+|(?:le|la|les|leur)\s+|l['’])$/iu.test(
        frScopeContext
      ) ||
        (/(?:er|ir|re)$/i.test(frScopeWord) &&
          (/(?:^|[^\p{L}])(?:vais|vas|va|allons|allez|vont|allais|allait|allions|alliez|allaient|irai|iras|ira|irons|irez|iront|peux|peut|pouvons|pouvez|peuvent|pouvais|pouvait|pouvions|pouviez|pouvaient|pourrai|pourras|pourra|pourrons|pourrez|pourront|pourrais|pourrait|pourrions|pourriez|pourraient|pu|dois|doit|devons|devez|doivent|devais|devait|devions|deviez|devaient|devrai|devras|devra|devrons|devrez|devront|devrais|devrait|devrions|devriez|devraient|dû|veux|veut|voulons|voulez|veulent|voulais|voulait|voulions|vouliez|voulaient|voudrai|voudras|voudra|voudrons|voudrez|voudront|voudrais|voudrait|voudrions|voudriez|voudraient|voulu|faut|fallait|faudra|faudrait|sais|sait|savons|savez|savent|savais|savait|savions|saviez|savaient|saurai|sauras|saura|saurons|saurez|sauront|saurais|saurait|saurions|sauriez|sauraient|su)(?:\s+(?:pas|plus|jamais))?\s+(?:(?:le|la|les)\s+leur\s+|(?:le|la|les|leur)\s+|l['’])$/iu.test(
            frScopeContext
          ) ||
            /(?:^|[^\p{L}])(?:(?:de|à)\s+(?:le|les)\s+(?:leur\s+)?|(?:avant|afin|en\s+train)\s+de\s+(?:(?:le|la|les)\s+leur\s+|(?:le|la|les|leur)\s+|l['’]))$/iu.test(
              frScopeContext
            ))));
    const frSentencePrefix =
      language === "FR" && frScopeContext !== undefined
        ? (frScopeContext.split(/[.!?;:,]/).pop() ?? "")
        : "";
    const frClausePrefix =
      language === "FR" && frScopeContext !== undefined
        ? (frSentencePrefix
            .split(
              /(?:^|[^\p{L}])(?:que|quand|lorsque|puisque|quoique|comme|mais|car|donc|sinon|pourtant|cependant|si|dont|où|et|ou|ni|pourquoi|comment|combien)(?=$|[^\p{L}])|(?:^|[^\p{L}])(?:qu|lorsqu|puisqu|quoiqu)['’]/iu
            )
            .pop() ?? "")
        : "";
    const isFrMeClitic =
      language === "FR" &&
      frScopeContext !== undefined &&
      /(?:(?:^|[^\p{L}])me\s+|(?:^|[^\p{L}])m['’])$/iu.test(frScopeContext);
    const isFrTeClitic =
      language === "FR" &&
      frScopeContext !== undefined &&
      /(?:(?:^|[^\p{L}])te\s+|(?:^|[^\p{L}])t['’])$/iu.test(frScopeContext);
    const frBeforeMeTeRaw =
      isFrMeClitic || isFrTeClitic
        ? frClausePrefix.replace(/(?:(?:^|[^\p{L}])(?:me|te)\s+|(?:^|[^\p{L}])(?:m|t)['’])$/iu, "")
        : "";
    const frBeforeMeTeSentenceTrimmed =
      isFrMeClitic || isFrTeClitic
        ? frSentencePrefix
            .replace(/(?:(?:^|[^\p{L}])(?:me|te)\s+|(?:^|[^\p{L}])(?:m|t)['’])$/iu, "")
            .trim()
        : "";
    const frBeforeMeTeTrimmed = frBeforeMeTeRaw.trim();
    const frCoordinatedLeadMatch =
      /^(?:(?:pour|sans|avant\s+de|afin\s+de|au\s+lieu\s+de|à|de|d['’])(?:\s+ne\s+(?:pas|plus|jamais))?|ne\s+(?:pas|plus|jamais)|ne|n['’])?$/iu.exec(
        frBeforeMeTeTrimmed
      );
    const frSentenceBeforeLead =
      frCoordinatedLeadMatch !== null &&
      frBeforeMeTeSentenceTrimmed.endsWith(frBeforeMeTeTrimmed)
        ? frBeforeMeTeSentenceTrimmed
            .slice(0, frBeforeMeTeSentenceTrimmed.length - frBeforeMeTeTrimmed.length)
            .trim()
        : "";
    const rawCoordSource =
      (isFrMeClitic || isFrTeClitic) &&
      frCoordinatedLeadMatch !== null &&
      /(?:^|[^\p{L}])(?:et|ou|ni|mais)$/iu.test(frSentenceBeforeLead)
        ? (frSentenceBeforeLead
            .replace(/(?:^|[^\p{L}])(?:et|ou|ni|mais)$/iu, "")
            .split(
              /(?:^|[^\p{L}])(?:que|quand|lorsque|puisque|quoique|comme|car|donc|sinon|pourtant|cependant|si|dont|où|pourquoi|comment|combien)(?=$|[^\p{L}])|(?:^|[^\p{L}])(?:qu|lorsqu|puisqu|quoiqu)['’]/iu
            )
            .pop() ?? "")
        : frBeforeMeTeRaw;
    const coordTailAfterConj =
      rawCoordSource !== frBeforeMeTeRaw
        ? (rawCoordSource.split(/(?:^|[^\p{L}])(?:et|ou|ni|mais)(?=$|[^\p{L}])/iu).pop() ?? "").trim()
        : "";
    const coordTailHasThirdPersonCliticClause =
      Boolean(coordTailAfterConj) &&
      /(?:^|[^\p{L}])(?:me|te|se|lui)\s+\p{L}|(?:^|[^\p{L}])(?:m|t|s)['’]\p{L}/iu.test(
        coordTailAfterConj
      ) &&
      !/^(?:(?:ne\s+|n['’])?(?:(?:me|te|se|lui)\s+|(?:m|t|s)['’]))|(?:^|[^\p{L}])(?:je|tu)(?=$|[^\p{L}])|(?:^|[^\p{L}])j['’]/iu.test(
        coordTailAfterConj
      );
    const frSubjSourceRaw = coordTailHasThirdPersonCliticClause ? coordTailAfterConj : rawCoordSource;
    const frBeforeMeTeCleaned =
      isFrMeClitic || isFrTeClitic
        ? frSubjSourceRaw
            .replace(
              /(?:^|[^\p{L}])(?:(?:chez|avec|pour|sans|par|contre|vers|sur|sous|dans|devant|derrière|entre|parmi|envers|malgré|selon|de|à)\s+(?:moi|toi|lui|elle|nous|vous|eux|elles|ça|cela)|d['’](?:elle|eux|elles))(?=$|[^\p{L}])/giu,
              " "
            )
            .replace(
              /(?:^|[^\p{L}])ce\s+(?!n['’]|qui(?=$|[^\p{L}])|que(?=$|[^\p{L}])|qu['’]|dont(?=$|[^\p{L}])|soit(?=$|[^\p{L}])|sera(?=$|[^\p{L}])|serait(?=$|[^\p{L}])|fut(?=$|[^\p{L}])|devient(?=$|[^\p{L}])|semble(?=$|[^\p{L}])|paraît(?=$|[^\p{L}])|reste(?=$|[^\p{L}])|vaut(?=$|[^\p{L}])|peut(?=$|[^\p{L}])|doit(?=$|[^\p{L}])|va(?=$|[^\p{L}])|vient(?=$|[^\p{L}])|fait(?=$|[^\p{L}])|est(?=$|[^\p{L}])|était(?=$|[^\p{L}]))\p{L}+(?:-\p{L}+)*/giu,
              " "
            )
        : "";
    const frBeforeMeTeForSubj = frBeforeMeTeCleaned.replace(
      /((?:^|[^\p{L}])(?:(?:je|tu)(?:\s+(?:ne|(?:n['’])?(?:allais|irai|iras|(?:ai|as|avais|aurai|auras|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))|vais|vas|peux|pouvais|pourrai|pourras|pourrais|dois|devais|devrai|devras|devrais|veux|voulais|voudrai|voudras|voudrais|pas|plus|jamais))*|j['’](?:allais|irai|(?:ai|avais|aurai|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))(?:\s+(?:pas|plus|jamais))*))\s+(?:nous|vous)(?=\s+\p{L})/giu,
      "$1 "
    );
    const frSubjMatches =
      isFrMeClitic || isFrTeClitic
        ? Array.from(
            frBeforeMeTeForSubj.matchAll(
              /(?:^|[^\p{L}])(je|tu|il|elle|on|nous|vous|ils|elles|ça|cela|ce|qui)(?=$|[^\p{L}])|(?:^|[^\p{L}])(j)['’]/giu
            )
          )
        : [];
    const effectiveFrSubjMatches = frSubjMatches.filter((m, idx) => {
      const tok = (m[1] ?? m[2] ?? "").toLowerCase();
      if (tok !== "ça" && tok !== "cela") return true;
      if (idx === 0) return true;
      const beforeMatch = frBeforeMeTeForSubj.slice(0, m.index ?? 0);
      return /(?:^|[^\p{L}])(?:et|ou|ni|mais)\s*$/iu.test(beforeMatch);
    });
    const lastFrSubj = (
      effectiveFrSubjMatches[effectiveFrSubjMatches.length - 1]?.[1] ??
      effectiveFrSubjMatches[effectiveFrSubjMatches.length - 1]?.[2] ??
      ""
    ).toLowerCase();
    const isFrInfinitiveWord = /(?:er|ir|re|oir)$/i.test(frScopeWord);
    const frBeforeMeTeCleanedTrimmed = frBeforeMeTeCleaned.trim();
    const isFrCoordinatedInfinitive = rawCoordSource !== frBeforeMeTeRaw;
    const frInfPrepSource = isFrCoordinatedInfinitive
      ? frBeforeMeTeTrimmed
      : frBeforeMeTeCleanedTrimmed;
    const hasFrObjControlInfPrep =
      !/(?:^|[^\p{L}])(?:avant|afin|au\s+lieu|loin|près|faute)\s+(?:de|d['’])(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
        frInfPrepSource
      ) &&
      (isFrCoordinatedInfinitive
        ? (/(?:^|[^\p{L}])(?:de|d['’]|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
            frInfPrepSource
          ) ||
            /^(?:ne\s+(?:pas|plus|jamais|rien))?$/iu.test(frInfPrepSource)) &&
          /(?:^|[^\p{L}])(?:de\s+\p{L}|d['’]\p{L}|à\s+\p{L})/iu.test(frBeforeMeTeCleanedTrimmed) &&
          !/(?:^|[^\p{L}])(?:avant|afin|au\s+lieu|loin|près|faute)\s+(?:de\s+\p{L}|d['’]\p{L})/iu.test(
            frBeforeMeTeCleanedTrimmed
          )
        : /(?:^|[^\p{L}])(?:de|d['’]|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
            frInfPrepSource
          ));
    const hasFrPreverbalObjClitic =
      (isFrMeClitic &&
        /(?:^|[^\p{L}])(?:(?:je|tu)(?:\s+(?:ne|(?:n['’])?(?:allais|irai|iras|(?:ai|as|avais|aurai|auras|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))|vais|vas|peux|pouvais|pourrai|pourras|pourrais|dois|devais|devrai|devras|devrais|veux|voulais|voudrai|voudras|voudrais|pas|plus|jamais))*\s+|j['’](?:allais|irai|(?:ai|avais|aurai|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))(?:\s+(?:pas|plus|jamais))*\s+)(?:(?:te|lui|nous|vous|leur|le|la|les)\s+|(?:t|l)['’])/iu.test(
          frBeforeMeTeCleanedTrimmed
        )) ||
      (isFrTeClitic &&
        /(?:^|[^\p{L}])(?:(?:je|tu)(?:\s+(?:ne|(?:n['’])?(?:allais|irai|iras|(?:ai|as|avais|aurai|auras|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))|vais|vas|peux|pouvais|pourrai|pourras|pourrais|dois|devais|devrai|devras|devrais|veux|voulais|voudrai|voudras|voudrais|pas|plus|jamais))*\s+|j['’](?:allais|irai|(?:ai|avais|aurai|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))(?:\s+(?:pas|plus|jamais))*\s+)(?:(?:me|lui|nous|vous|leur|le|la|les)\s+|(?:m|l)['’])/iu.test(
          frBeforeMeTeCleanedTrimmed
        ));
    const isFrSubjectControlPromettre = /(?:^|[^\p{L}])prom\p{L}*(?=$|[^\p{L}])/iu.test(
      frBeforeMeTeCleanedTrimmed
    );
    const hasFrAnyInfPrepAtEnd =
      /(?:^|[^\p{L}])(?:de|d['’]|à|pour|sans)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
        frInfPrepSource
      );
    const isFrObjControlInfinitive =
      isFrInfinitiveWord &&
      ((hasFrObjControlInfPrep &&
        ((hasFrPreverbalObjClitic && !isFrSubjectControlPromettre) ||
          (isFrCoordinatedInfinitive
            ? /(?:^|[^\p{L}])(?:demand\p{L}*|di[st]\p{L}*|conseill\p{L}*|ordonn\p{L}*|propos\p{L}*|permet\p{L}*|permis|interdi\p{L}*|sugg[éeè]r\p{L}*|command\p{L}*|recommand\p{L}*|impos\p{L}*|enseign\p{L}*)\s+(?:à|au|aux)\s+(?!peine(?=$|[^\p{L}])|temps(?=$|[^\p{L}])|tort(?=$|[^\p{L}])|raison(?=$|[^\p{L}]))\p{L}+(?:[\s'’-]\p{L}+){0,2}\s+(?:de\s+\p{L}|d['’]\p{L}|à\s+\p{L})/iu.test(
                frBeforeMeTeCleanedTrimmed
              ) ||
              /(?:^|[^\p{L}])(?:pri\p{L}*|convain\p{L}*|persuad\p{L}*|empêch\p{L}*|suppli\p{L}*|for[cç]\p{L}*|oblig\p{L}*|invit\p{L}*|encourag\p{L}*|aid\p{L}*|autoris\p{L}*|incit\p{L}*|pouss\p{L}*|am[eè]n\p{L}*)\s+\p{L}+(?:[\s'’-]\p{L}+){0,2}\s+(?:de\s+\p{L}|d['’]\p{L}|à\s+\p{L})/iu.test(
                frBeforeMeTeCleanedTrimmed
              )
            : /(?:^|[^\p{L}])(?:demand\p{L}*|di[st]\p{L}*|conseill\p{L}*|ordonn\p{L}*|propos\p{L}*|permet\p{L}*|permis|interdi\p{L}*|sugg[éeè]r\p{L}*|command\p{L}*|recommand\p{L}*|impos\p{L}*|enseign\p{L}*)\s+(?:à|au|aux)\s+(?!peine(?=$|[^\p{L}])|temps(?=$|[^\p{L}])|tort(?=$|[^\p{L}])|raison(?=$|[^\p{L}]))\p{L}+(?:[\s'’-]\p{L}+){0,2}\s+(?:de|d['’]|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
                frBeforeMeTeCleanedTrimmed
              ) ||
              /(?:^|[^\p{L}])(?:pri\p{L}*|convain\p{L}*|persuad\p{L}*|empêch\p{L}*|suppli\p{L}*|for[cç]\p{L}*|oblig\p{L}*|invit\p{L}*|encourag\p{L}*|aid\p{L}*|autoris\p{L}*|incit\p{L}*|pouss\p{L}*|am[eè]n\p{L}*)\s+\p{L}+(?:[\s'’-]\p{L}+){0,2}\s+(?:de|d['’]|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
                frBeforeMeTeCleanedTrimmed
              )))) ||
        (!hasFrAnyInfPrepAtEnd &&
          !isFrCoordinatedInfinitive &&
          ((hasFrPreverbalObjClitic &&
            /(?:^|[^\p{L}])(?:laiss\p{L}*|fais\p{L}*|fait\p{L}*|fer\p{L}*|fass\p{L}*|voi\p{L}*|voy\p{L}*|verr\p{L}*|vue?s?|entend\p{L}*|regard\p{L}*|écout\p{L}*|sen[st]\p{L}*|sent\p{L}*)(?:\s+(?:ne\s+)?(?:pas|plus|jamais|rien))?$/iu.test(
              frBeforeMeTeCleanedTrimmed
            )) ||
            /(?:^|[^\p{L}])(?:laiss\p{L}*|fais\p{L}*|fait\p{L}*|fer\p{L}*|fass\p{L}*|voi\p{L}*|voy\p{L}*|verr\p{L}*|vue?s?|entend\p{L}*|regard\p{L}*|écout\p{L}*|sen[st]\p{L}*|sent\p{L}*)\s+\p{L}+(?:[\s'’-]\p{L}+){0,2}(?:\s+(?:ne\s+)?(?:pas|plus|jamais|rien))?$/iu.test(
              frBeforeMeTeCleanedTrimmed
            ))));
    const isFrPrepOrNegInfinitive =
      isFrInfinitiveWord &&
      (!frBeforeMeTeSentenceTrimmed ||
        /^(?:(?:et|ou|ni|mais|donc|alors)(?:\s+(?:(?:pour|sans|avant\s+de|afin\s+de|au\s+lieu\s+de|à|de|d['’])(?:\s+ne\s+(?:pas|plus|jamais))?|ne\s+(?:pas|plus|jamais)))?|(?:pour|sans|avant\s+de|afin\s+de|au\s+lieu\s+de|à|de|d['’])(?:\s+ne\s+(?:pas|plus|jamais))?|ne\s+(?:pas|plus|jamais))$/iu.test(
          frBeforeMeTeSentenceTrimmed
        ));
    const isFrTeImperative =
      isFrTeClitic &&
      (!frBeforeMeTeSentenceTrimmed ||
        /^(?:(?:et|ou|ni|mais|donc|alors)(?:\s+(?:ne|n['’]))?|ne|n['’])$/iu.test(
          frBeforeMeTeSentenceTrimmed
        ));
    const isFrReflexiveCtx =
      language === "FR" &&
      frScopeContext !== undefined &&
      (/(?:(?:^|[^\p{L}])se\s+|(?:^|[^\p{L}])s['’]|(?:^|[^\p{L}])(?:nous\s+nous|vous\s+vous)\s+)$/iu.test(
        frScopeContext
      ) ||
        (!isFrObjControlInfinitive &&
          isFrMeClitic &&
          (lastFrSubj === "je" || lastFrSubj === "j" || (!lastFrSubj && isFrPrepOrNegInfinitive))) ||
        (!isFrObjControlInfinitive &&
          isFrTeClitic &&
          (lastFrSubj === "tu" ||
            (!lastFrSubj && (isFrPrepOrNegInfinitive || isFrTeImperative)))));
    const frDetMatch =
      language === "FR" && frScopeContext !== undefined && !isFrVerbHomograph && !isFrObjectCliticCtx
        ? /(?:^|[^\p{L}])(le|la|les|un|une|des|du|au|aux|ce|cet|cette|ces|mon|ton|son|ma|ta|sa|mes|tes|ses|notre|votre|leur|nos|vos|leurs|quel|quelle|quels|quelles|chaque|quelques?|plusieurs|certaine?s?|toute?s?|autres?|\d+)\s+$/iu.exec(
            frScopeContext
          )
        : null;
    const isFrNominalCtx =
      language === "FR" &&
      !isFrVerbHomograph &&
      !isFrObjectCliticCtx &&
      (Boolean(frHomographScope?.startsWith("nom")) ||
        Boolean(frDetMatch) ||
        (frScopeContext !== undefined && /(?:^|[^\p{L}])l['’]$/iu.test(frScopeContext)));
    const frDeterminer = isFrNominalCtx
      ? frHomographScope?.startsWith("nom:")
        ? frHomographScope.slice(4)
        : (frDetMatch?.[1]?.toLowerCase() ?? "")
      : "";
    const frDetGender: "m" | "f" | null = /^(?:la|une|cette|ma|ta|sa|quelle)$/.test(frDeterminer)
      ? "f"
      : /^(?:le|un|ce|cet|du|au|quel)$/.test(frDeterminer) ||
          (/^(?:mon|ton|son)$/.test(frDeterminer) &&
            !/^[aeiouyàâäéèêëîïôöùûüœæh]/i.test(frScopeWord))
        ? "m"
        : null;
    const frCtxSuffix =
      language === "FR" && !isFrAuxEte
        ? `${isFrReflexiveCtx ? ":refl" : ""}${
            isFrNominalCtx && !frHomographScope?.startsWith("nom")
              ? frDeterminer
                ? `:nom:${frDeterminer}`
                : ":nom"
              : ""
          }`
        : "";
    const hintKey = furiganaHint?.trim() ? `:${furiganaHint.trim()}` : "";
    const cacheKey = `${language}:${locale}:${normKey}${hintKey}${isFrAuxEte ? ":aux" : ""}${
      frHomographScope ? `:${frHomographScope}` : ""
    }${frCtxSuffix}`;
    const cached = glossCacheRef.current.get(cacheKey);
    if (cached) {
      setActiveGloss({ msgIdx, segIdx, word: cleaned, ...cached });
      return;
    }

    // 1. Try instant 0ms offline lookup from built-in catalog (skipped for French homographs
    // used as verbs, since the catalog strips articles from noun headwords like "une montre").
    if (!isFrAuxEte && !isFrVerbHomograph) {
      const frStemKey =
        language === "FR" ? normKey.replace(/^(?:l|d|s|j|n|c|m|t|qu)'/i, "") : "";
      const localHits =
        localVocabMap.get(normKey) ??
        (frStemKey && frStemKey !== normKey ? localVocabMap.get(frStemKey) : undefined);
      const isReflexiveHead = (baseWord: string) => /^(?:se\s+|s['’])/i.test(baseWord.trim());
      const isArticleHead = (baseWord: string) =>
        /^(?:le\s+|la\s+|l['’]|les\s+|un\s+|une\s+|des\s+)/i.test(baseWord.trim());
      const eligibleHits = localHits?.filter((hit) => {
        if (furiganaHint && !jpReadingMatchesFurigana(hit.reading, furiganaHint)) return false;
        if (language === "FR") {
          // Non-reflexive verbs (e.g. "douter", "produire", "entraîner") must not match "se ..." cards.
          if (isReflexiveHead(hit.baseWord) && !isFrReflexiveCtx) return false;
          // Article-stripped noun cards ("le goûter", "une montre") require a nominal determiner context.
          if (isArticleHead(hit.baseWord) && !isFrNominalCtx) return false;
          if (frDetGender) {
            // The catalog strips articles, so reject a homograph whose headword gender
            // contradicts the determiner in context (e.g. "la poste" vs "un poste").
            const headArticle = /^(le|la|un|une)\s/i.exec(hit.baseWord.trim())?.[1]?.toLowerCase();
            const headGender =
              headArticle === "la" || headArticle === "une"
                ? "f"
                : headArticle === "le" || headArticle === "un"
                  ? "m"
                  : null;
            if (headGender && headGender !== frDetGender) return false;
          }
        }
        return true;
      });
      const localHit =
        language === "FR" && eligibleHits && eligibleHits.length > 1
          ? (isFrReflexiveCtx
              ? eligibleHits.find((h) => isReflexiveHead(h.baseWord))
              : isFrNominalCtx
                ? eligibleHits.find((h) => isArticleHead(h.baseWord))
                : undefined) ?? eligibleHits[0]
          : eligibleHits?.[0];
      if (localHit) {
        glossCacheRef.current.set(cacheKey, localHit);
        setActiveGloss({ msgIdx, segIdx, word: cleaned, ...localHit });
        return;
      }
    }

    // 2. Context-aware fast AI lookup via /api/ai/chat (action: "define")
    setActiveGloss({
      msgIdx,
      segIdx,
      word: cleaned,
      baseWord: cleaned,
      meaning: "...",
      loading: true,
    });
    const queryWord = cleaned.slice(0, 60).trim();
    const querySentence = sentence.slice(0, 1200).trim();
    if (!queryWord || !querySentence) {
      setActiveGloss(null);
      return;
    }
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "define",
          language,
          word: queryWord,
          sentence: querySentence,
          uiLocale: locale,
        }),
      });
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (!mountedRef.current || glossGenRef.current !== gen) return;
      const rawMeaning = typeof data?.meaning === "string" ? data.meaning.trim() : "";
      if (!res.ok || !rawMeaning) {
        const offline = typeof navigator !== "undefined" && navigator.onLine === false;
        setActiveGloss({
          msgIdx,
          segIdx,
          word: cleaned,
          baseWord: cleaned,
          meaning: offline
            ? isPt
              ? "Indisponível offline"
              : "Unavailable offline"
            : isPt
              ? "Não foi possível consultar agora"
              : "Lookup unavailable right now",
        });
        return;
      }
      const resolved = {
        baseWord:
          typeof data?.baseWord === "string" && data.baseWord.trim()
            ? data.baseWord.trim()
            : cleaned,
        reading:
          typeof data?.reading === "string" && data.reading.trim()
            ? data.reading.trim()
            : undefined,
        meaning: normalizeCardDefinition(rawMeaning),
      };
      glossCacheRef.current.set(cacheKey, resolved);
      setActiveGloss({ msgIdx, segIdx, word: cleaned, ...resolved });
    } catch {
      if (!mountedRef.current || glossGenRef.current !== gen) return;
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      setActiveGloss({
        msgIdx,
        segIdx,
        word: cleaned,
        baseWord: cleaned,
        meaning: offline
          ? isPt
            ? "Indisponível offline"
            : "Unavailable offline"
          : isPt
            ? "Erro de rede ao consultar"
            : "Network error during lookup",
      });
    }
  };

  const stopChatVoice = () => {
    ttsGenRef.current += 1;
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    ttsPrefetchAbortRef.current?.abort();
    ttsPrefetchAbortRef.current = null;
    if (ttsAudioRef.current) {
      ttsAudioRef.current.onended = null;
      ttsAudioRef.current.onerror = null;
      ttsAudioRef.current.pause();
      ttsAudioRef.current.src = "";
      ttsAudioRef.current = null;
    }
    stopSpeaking();
  };

  const playChatVoice = (text: string, onEnd?: () => void, langOverride?: Language) => {
    const ttsLang = langOverride ?? language;
    stopChatVoice();
    const gen = ttsGenRef.current;
    const trimmed = text.trim();
    if (!trimmed) {
      onEnd?.();
      return;
    }

    const fallbackToBrowser = () => {
      if (!mountedRef.current || ttsGenRef.current !== gen) return;
      if (!speakText(trimmed, ttsLang, { onEnd })) {
        onEnd?.();
      }
    };

    const playBlobUrl = (blobUrl: string) => {
      if (!mountedRef.current || ttsGenRef.current !== gen) return;
      let fellBack = false;
      const triggerFallback = () => {
        if (fellBack || ttsGenRef.current !== gen) return;
        fellBack = true;
        ttsAudioRef.current = null;
        fallbackToBrowser();
      };
      const audio = new Audio(blobUrl);
      ttsAudioRef.current = audio;
      audio.onended = () => {
        if (ttsGenRef.current === gen) {
          ttsAudioRef.current = null;
          onEnd?.();
        }
      };
      audio.onerror = triggerFallback;
      void audio.play().catch(triggerFallback);
    };

    const cacheKey = `${ttsLang}:${trimmed}`;
    const cachedUrl = ttsCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      playBlobUrl(cachedUrl);
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      fallbackToBrowser();
      return;
    }

    const controller = new AbortController();
    ttsAbortRef.current = controller;

    void fetch("/api/ai/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: trimmed,
        language: ttsLang,
        uiLocale: locale,
        surface: "chat",
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
        const blob = await res.blob();
        if (!mountedRef.current || ttsGenRef.current !== gen) return;
        const url = URL.createObjectURL(blob);
        const prevUrl = ttsCacheRef.current.get(cacheKey);
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        ttsCacheRef.current.set(cacheKey, url);
        playBlobUrl(url);
      })
      .catch(() => {
        if (controller.signal.aborted || !mountedRef.current || ttsGenRef.current !== gen) return;
        fallbackToBrowser();
      });
  };

  /**
   * Prefetch Chat TTS audio into ttsCacheRef before appending an assistant bubble
   * so text and voice appear in sync instead of text arriving ahead of Edge TTS audio.
   */
  const prefetchChatVoice = async (text: string, langOverride?: Language): Promise<void> => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;

    const ttsLang = langOverride ?? language;
    const cacheKey = `${ttsLang}:${trimmed}`;
    if (ttsCacheRef.current.has(cacheKey)) return;

    ttsPrefetchAbortRef.current?.abort();
    const controller = new AbortController();
    ttsPrefetchAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          language: ttsLang,
          uiLocale: locale,
          surface: "chat",
        }),
        signal: controller.signal,
      });
      if (!res.ok) return;
      const blob = await res.blob();
      if (!mountedRef.current) return;
      const url = URL.createObjectURL(blob);
      const prevUrl = ttsCacheRef.current.get(cacheKey);
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      ttsCacheRef.current.set(cacheKey, url);
    } catch {
      // Fall through silently; playChatVoice will handle fallback if needed
    } finally {
      if (ttsPrefetchAbortRef.current === controller) {
        ttsPrefetchAbortRef.current = null;
      }
      window.clearTimeout(timeoutId);
    }
  };

  const draftStorageKey = `nook_chat_draft_${language}`;
  const chatDraftTsByLangRef = useRef<Record<Language, number>>({ JP: -1, FR: -1 });
  const skipNextCloudPersistRef = useRef(false);
  const cloudChatDrafts = state.settings.deskDrafts?.chats;

  const applyChatDraft = (draft: ChatDraftEntry) => {
    setActiveTopic(draft.activeTopic);
    setActiveGrammar(draft.activeGrammar);
    setActiveCategory(draft.activeCategory);
    setMessages(draft.messages);
    setPronunciationNotes(draft.pronunciationNotes);
    const actualUserTurns = draft.messages.filter((m) => m.role === "user").length;
    const maxConsistentTurns =
      draft.messages.length < 40 || actualUserTurns < MAX_TURNS ? actualUserTurns : 40;
    const clampedTurns = Math.max(0, Math.min(maxConsistentTurns, Math.floor(draft.userTurnCount)));
    setUserTurnCount(clampedTurns);
    setTurnLimit(Math.min(40, Math.max(MAX_TURNS, Math.floor(draft.turnLimit))));
    setShouldWrapUp(
      Boolean(draft.shouldWrapUp) &&
        clampedTurns >= MAX_TURNS &&
        actualUserTurns >= MAX_TURNS &&
        draft.messages.length >= 2
    );
  };

  const clearSavedDraft = (expectedUserId?: string | null) => {
    const ownerUserId = expectedUserId !== undefined ? expectedUserId : cloudUserIdRef.current;
    if (ownerUserId !== cloudUserIdRef.current) return;
    const nowIso = new Date().toISOString();
    chatDraftTsByLangRef.current[language] = Date.parse(nowIso);
    try {
      window.localStorage.removeItem(draftStorageKey);
    } catch {
      // Ignore storage errors
    }
    saveChatDraft(language, null, nowIso, ownerUserId);
  };

  // Restore any in-progress chat draft across tab switches, reloads, or devices
  useEffect(() => {
    let cancelled = false;
    draftHydratedRef.current = false;
    chatDraftTsByLangRef.current = { JP: -1, FR: -1 };
    const langsToCheck: Language[] = isBothMode ? ["JP", "FR"] : [languageFilter];
    queueMicrotask(() => {
      if (cancelled) return;
      setDraftHydrated(false);
      let winningDraft: { lang: Language; draft: ChatDraftEntry; ts: number } | null = null;
      for (const candLang of langsToCheck) {
        const key = `nook_chat_draft_${candLang}`;
        let localDraft: ChatDraftEntry | undefined;
        let localTs = -1;
        try {
          const raw = window.localStorage.getItem(key);
          if (raw) {
            const parsed = sanitizeChatDraftSlot(JSON.parse(raw) as unknown);
            if (parsed && !isClearedChatDraft(parsed)) {
              localDraft = parsed;
              localTs = getChatDraftTimestampMs(parsed);
            }
          }
        } catch {
          // Ignore malformed local draft or storage errors
        }

        const cloudSlot = cloudChatDrafts?.[candLang];
        const cloudTs = getChatDraftTimestampMs(cloudSlot);
        if (cloudSlot && cloudTs > localTs) {
          chatDraftTsByLangRef.current[candLang] = cloudTs;
          if (isClearedChatDraft(cloudSlot)) {
            try {
              window.localStorage.removeItem(key);
            } catch {
              // Ignore storage errors
            }
          } else {
            try {
              window.localStorage.setItem(key, JSON.stringify(cloudSlot));
            } catch {
              // Ignore quota / storage errors
            }
            if (!winningDraft || cloudTs > winningDraft.ts) {
              winningDraft = { lang: candLang, draft: cloudSlot, ts: cloudTs };
            }
          }
        } else if (localDraft) {
          chatDraftTsByLangRef.current[candLang] = localTs;
          if (!winningDraft || localTs > winningDraft.ts) {
            winningDraft = { lang: candLang, draft: localDraft, ts: localTs };
          }
        }
      }

      if (winningDraft) {
        if (isBothMode) {
          setSelectedLang(winningDraft.lang);
        }
        skipNextCloudPersistRef.current = true;
        applyChatDraft(winningDraft.draft);
      }

      draftHydratedRef.current = true;
      setDraftHydrated(true);
    });
    return () => {
      cancelled = true;
    };
    // Initial hydration per languageFilter mount; subsequent cloud updates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [languageFilter]);

  // Persist active in-progress chat draft locally and to cloud after every turn.
  // Declared BEFORE the cloud-adopt effect so chatDraftTsByLangRef advances to T_now on the
  // same commit where sending/recording flips false, preventing stale cloud drafts from
  // clobbering the newly completed turn or stopping auto-played AI voice.
  useEffect(() => {
    if (!draftHydratedRef.current) return;
    if (recap || !activeTopic || messages.length === 0) return;
    if (skipNextCloudPersistRef.current) {
      skipNextCloudPersistRef.current = false;
      return;
    }
    const ownerUserId = cloudUserIdRef.current;
    const nowIso = new Date().toISOString();
    chatDraftTsByLangRef.current[language] = Date.parse(nowIso);
    const nextDraft: ChatDraftEntry = {
      activeTopic,
      ...(activeGrammar ? { activeGrammar } : {}),
      activeCategory,
      messages,
      pronunciationNotes,
      userTurnCount,
      turnLimit,
      shouldWrapUp,
      savedAt: nowIso,
    };
    try {
      window.localStorage.setItem(draftStorageKey, JSON.stringify(nextDraft));
    } catch {
      // Ignore quota / storage errors
    }
    saveChatDraft(language, nextDraft, nowIso, ownerUserId);
  }, [
    draftStorageKey,
    language,
    activeTopic,
    activeGrammar,
    activeCategory,
    messages,
    pronunciationNotes,
    userTurnCount,
    turnLimit,
    shouldWrapUp,
    recap,
    saveChatDraft,
  ]);

  // Adopt newer cloud chat draft (or clear tombstone) when syncing from another device
  useEffect(() => {
    if (!draftHydrated || !draftHydratedRef.current || !cloudChatDrafts) return;
    if (recording || encodingAudio || startingMic || startingMicRef.current || sending || wrapping || recap) {
      return;
    }
    const langsToInspect: Language[] = activeTopic
      ? [language]
      : isBothMode
        ? ["JP", "FR"]
        : [languageFilter];
    const clearedTargets: Array<{ lang: Language; ts: number }> = [];
    let winningDraft: {
      lang: Language;
      slot: NonNullable<typeof cloudChatDrafts[Language]>;
      ts: number;
    } | null = null;
    for (const candLang of langsToInspect) {
      const slot = cloudChatDrafts[candLang];
      if (!slot) continue;
      const cloudTs = getChatDraftTimestampMs(slot);
      if (cloudTs <= chatDraftTsByLangRef.current[candLang]) continue;
      if (isClearedChatDraft(slot)) {
        clearedTargets.push({ lang: candLang, ts: cloudTs });
      } else if (!winningDraft || cloudTs > winningDraft.ts) {
        winningDraft = { lang: candLang, slot, ts: cloudTs };
      }
    }
    if (clearedTargets.length === 0 && !winningDraft) return;

    let cancelled = false;
    queueMicrotask(() => {
      if (
        cancelled ||
        recordingRef.current ||
        startingMicRef.current ||
        stoppingMicRef.current ||
        sendingRef.current ||
        wrappingRef.current
      ) {
        return;
      }
      const resetTransientUi = () => {
        sessionGenRef.current += 1;
        glossGenRef.current += 1;
        stopChatVoice();
        setSpeakingMsgIdx(null);
        setActiveGloss(null);
        setError(null);
        setLastFailedTurn(null);
        setRecap(null);
        setTypedInput("");
        clearReplyLimitWarning();
      };
      const willAdoptDraft =
        winningDraft !== null &&
        !isClearedChatDraft(winningDraft.slot) &&
        winningDraft.ts > chatDraftTsByLangRef.current[winningDraft.lang];

      for (const { lang: clearedLang, ts: clearedTs } of clearedTargets) {
        if (clearedTs <= chatDraftTsByLangRef.current[clearedLang]) continue;
        chatDraftTsByLangRef.current[clearedLang] = clearedTs;
        try {
          window.localStorage.removeItem(`nook_chat_draft_${clearedLang}`);
        } catch {
          // Ignore storage errors
        }
        if (activeTopic && clearedLang === language && !willAdoptDraft) {
          resetTransientUi();
          setActiveTopic(null);
          setActiveGrammar(undefined);
          setMessages([]);
          setPronunciationNotes([]);
          setUserTurnCount(0);
          setTurnLimit(MAX_TURNS);
          setShouldWrapUp(false);
        }
      }

      if (willAdoptDraft && winningDraft && !isClearedChatDraft(winningDraft.slot)) {
        const { lang: targetLang, slot: targetSlot, ts: targetTs } = winningDraft;
        const targetKey = `nook_chat_draft_${targetLang}`;
        chatDraftTsByLangRef.current[targetLang] = targetTs;
        resetTransientUi();
        if (isBothMode && targetLang !== language) {
          setSelectedLang(targetLang);
        }
        skipNextCloudPersistRef.current = true;
        applyChatDraft(targetSlot);
        try {
          window.localStorage.setItem(targetKey, JSON.stringify(targetSlot));
        } catch {
          // Ignore storage errors
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    activeTopic,
    clearReplyLimitWarning,
    cloudChatDrafts,
    draftHydrated,
    encodingAudio,
    isBothMode,
    language,
    languageFilter,
    recap,
    recording,
    sending,
    startingMic,
    wrapping,
  ]);

  const completedTopicTitlesByLang = useMemo(() => {
    const byLang: Record<Language, Set<string>> = { JP: new Set(), FR: new Set() };
    for (const c of state.compositions) {
      if (!c.prompt.startsWith(CHAT_PROMPT_PREFIX)) continue;
      const title = c.prompt.slice(CHAT_PROMPT_PREFIX.length).trim().toLowerCase();
      if (title) byLang[c.language].add(title);
    }
    return byLang;
  }, [state.compositions]);

  const unlockedGrammarByLang = useMemo(() => {
    const defiContext = {
      defiUnlockedLessons: state.settings.defiUnlockedLessons,
      defiSprintLessons: state.settings.defiSprintLessons,
      defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
    };
    const buildFor = (targetLang: Language): ChatTopic[] => {
      const baseTopics = targetLang === "JP" ? JP_CHAT_TOPICS : FR_CHAT_TOPICS;
      const staticGrammar = baseTopics.filter((t) => t.category === "grammar");
      const unlockedStaticGrammar = staticGrammar.filter(
        (t) =>
          !t.unitIds ||
          t.unitIds.length === 0 ||
          t.unitIds.every((uid) => isUnitUnlocked(unitStates, uid, defiContext))
      );
      const coveredUnitIds = new Set(unlockedStaticGrammar.flatMap((t) => t.unitIds ?? []));
      const dynamicUnlockedGrammar: ChatTopic[] = buildUnlockedChatGrammarTopics({
        units,
        unitStates,
        language: targetLang,
        excludeUnitIds: coveredUnitIds,
        maxCount: 8,
        locale,
        ...defiContext,
      }).map((t) => ({
        ...t,
        category: "grammar" as const,
      }));
      return unlockedStaticGrammar.length + dynamicUnlockedGrammar.length > 0
        ? [...dynamicUnlockedGrammar, ...unlockedStaticGrammar]
        : staticGrammar;
    };
    return { JP: buildFor("JP"), FR: buildFor("FR") };
  }, [
    locale,
    state.settings.defiSprintLessons,
    state.settings.defiUnlockedLessons,
    state.settings.defiVocabPrepLessons,
    unitStates,
    units,
  ]);


  // Single-prompt pool for the active language: unlocked lesson grammar topics first
  // (preferring uncompleted ones), followed by everyday topics paired with an unlocked grammar target.
  const currentChatPrompt = useMemo(() => {
    const baseTopics = language === "JP" ? JP_CHAT_TOPICS : FR_CHAT_TOPICS;
    const completed = completedTopicTitlesByLang[language];
    const grammarSource = unlockedGrammarByLang[language];

    const isTopicCompleted = (topic: ChatTopic) =>
      completed.has(topic.title.trim().toLowerCase()) ||
      (topic.titlePt ? completed.has(topic.titlePt.trim().toLowerCase()) : false);

    const sortUncompletedFirst = (pool: ChatTopic[]) => {
      const fresh = pool.filter((t) => !isTopicCompleted(t));
      const done = pool.filter((t) => isTopicCompleted(t));
      return [...fresh, ...done];
    };

    const grammarPool = sortUncompletedFirst(grammarSource).map((t) => ({
      ...t,
      language,
      tag: shortGrammarTag(t.targetGrammar),
    }));

    const allGrammarTargets = Array.from(
      new Set(
        grammarSource
          .map((t) => t.targetGrammar)
          .filter((g): g is string => Boolean(g))
      )
    );

    const extraTopics = sortUncompletedFirst(
      baseTopics.filter((t) => t.category !== "grammar")
    ).map((t, i) => {
      const pairedGrammar =
        allGrammarTargets.length > 0
          ? allGrammarTargets[i % allGrammarTargets.length]
          : undefined;
      return {
        ...t,
        language,
        targetGrammar: pairedGrammar,
        tag: t.category === "challenge" ? "Stretch" : shortGrammarTag(pairedGrammar),
      };
    });

    const pool = [...grammarPool, ...extraTopics];
    const idx = promptIdxByLang[language] ?? 0;
    const chosen =
      pool.length > 0
        ? pool[((idx % pool.length) + pool.length) % pool.length]
        : null;
    if (!chosen) return null;

    const story = resolveChatStoryArc({
      language,
      unitIds: chosen.unitIds,
      seedKey: `${language}:${chosen.title}:${chosen.targetGrammar ?? ""}`,
    });

    return { ...chosen, story };
  }, [
    completedTopicTitlesByLang,
    language,
    promptIdxByLang,
    unlockedGrammarByLang,
  ]);

  useEffect(() => {
    if (!recap && chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: "smooth",
      });
      return;
    }
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, recap]);

  useEffect(() => {
    mountedRef.current = true;
    const cache = ttsCacheRef.current;
    return () => {
      mountedRef.current = false;
      sessionGenRef.current += 1;
      ttsGenRef.current += 1;
      ttsAbortRef.current?.abort();
      ttsAbortRef.current = null;
      ttsPrefetchAbortRef.current?.abort();
      ttsPrefetchAbortRef.current = null;
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.src = "";
        ttsAudioRef.current = null;
      }
      stopSpeaking();
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
      recorderRef.current?.cancel();
      recorderRef.current = null;
      recordingRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, []);

  const resetChat = () => {
    const hasActiveInProgressDraft = Boolean(activeTopic && !recap && messages.length > 0);
    sessionGenRef.current += 1;
    glossGenRef.current += 1;
    sendingRef.current = false;
    wrappingRef.current = false;
    stoppingMicRef.current = false;
    recordingRef.current = false;
    cancelledRecordingRef.current = false;
    if (hasActiveInProgressDraft) {
      clearSavedDraft();
    }
    stopChatVoice();
    setSpeakingMsgIdx(null);
    setActiveGloss(null);
    recorderRef.current?.cancel();
    recorderRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    recordSecondsRef.current = 0;
    setRecording(false);
    setEncodingAudio(false);
    setRecordSeconds(0);
    setSending(false);
    setWrapping(false);
    setActiveTopic(null);
    setActiveGrammar(undefined);
    setActiveStoryBeats([]);
    setActiveStoryArc(null);
    setShowStoryBeats(false);
    setShowUsefulWords(false);
    setMessages([]);
    setPronunciationNotes([]);
    setUserTurnCount(0);
    setTurnLimit(MAX_TURNS);
    setShouldWrapUp(false);
    setShowTypeFallback(false);
    setTypedInput("");
    replyLimitWarning.clear();
    setError(null);
    setLastFailedTurn(null);
    setRecap(null);
    window.scrollTo(0, 0);
  };

  const startConversation = async (opts: {
    title: string;
    category: TopicCategory | "custom";
    targetGrammar?: string;
    storyBeats?: string[];
    storyArc?: ChatStoryArc;
    language?: Language;
  }): Promise<boolean> => {
    if (!aiAllowed || sendingRef.current || sending) return false;
    const trimmed = opts.title.trim().slice(0, AI_INPUT_LIMITS.chatTopicChars);
    if (!trimmed) return false;
    const clampedGrammar = opts.targetGrammar?.slice(0, 160);
    const clampedBeats = (opts.storyBeats ?? [])
      .map((b) => b.trim().slice(0, 260))
      .filter(Boolean)
      .slice(0, 6);
    const convLang: Language = opts.language ?? language;
    const convBoundary = unlockedBoundaries[convLang];

    const gen = ++sessionGenRef.current;
    glossGenRef.current += 1;
    sendingRef.current = true;
    if (isBothMode && convLang !== selectedLang) {
      setSelectedLang(convLang);
    }
    setActiveGloss(null);
    setActiveTopic(trimmed);
    setActiveCategory(opts.category);
    setActiveGrammar(clampedGrammar);
    setActiveStoryBeats(clampedBeats);
    setActiveStoryArc(opts.storyArc ?? null);
    setShowStoryBeats(false);
    setShowUsefulWords(false);
    setMessages([]);
    setPronunciationNotes([]);
    setUserTurnCount(0);
    setTurnLimit(MAX_TURNS);
    setShouldWrapUp(false);
    setShowTypeFallback(false);
    setRecap(null);
    setError(null);
    setLastFailedTurn(null);
    setSending(true);
    window.scrollTo(0, 0);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          language: convLang,
          topic: trimmed,
          category: opts.category,
          targetGrammar: clampedGrammar,
          ...(clampedBeats.length > 0 ? { storyBeats: clampedBeats } : {}),
          unlockedBoundary: convBoundary.slice(0, 300),
          history: [],
          turnNumber: 0,
          maxTurns: MAX_TURNS,
          uiLocale: locale,
        }),
      });
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (!mountedRef.current || sessionGenRef.current !== gen) return false;
      const assistantReply =
        typeof data?.assistantReply === "string" ? data.assistantReply.trim() : "";
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      if (!res.ok || !assistantReply) {
        throw new Error(
          apiErr ??
            (isPt
              ? "Não foi possível iniciar a conversa agora."
              : "Unable to start conversation right now.")
        );
      }
      if (autoPlayVoiceRef.current) {
        await prefetchChatVoice(assistantReply, convLang);
        if (!mountedRef.current || sessionGenRef.current !== gen) return false;
      }
      setMessages([{ role: "assistant", text: assistantReply }]);
      if (autoPlayVoiceRef.current) {
        setSpeakingMsgIdx(0);
        playChatVoice(
          assistantReply,
          () => {
            setSpeakingMsgIdx((cur) => (cur === 0 ? null : cur));
          },
          convLang
        );
      }
      return true;
    } catch (err) {
      if (!mountedRef.current || sessionGenRef.current !== gen) return false;
      setError(
        localizeClientError(err, isPt ? "pt" : "en", {
          en: "Unable to start conversation.",
          pt: "Não foi possível iniciar a conversa.",
        })
      );
      setActiveTopic(null);
      setActiveGrammar(undefined);
      return false;
    } finally {
      if (sessionGenRef.current === gen) {
        sendingRef.current = false;
      }
      if (mountedRef.current && sessionGenRef.current === gen) {
        setSending(false);
      }
    }
  };

  const submitTurnPayload = async (opts: { userAudioBase64?: string; userText?: string }) => {
    if (
      !activeTopic ||
      !aiAllowed ||
      sendingRef.current ||
      wrappingRef.current ||
      recordingRef.current ||
      startingMicRef.current ||
      stoppingMicRef.current
    ) {
      return;
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setLastFailedTurn(opts);
      setError(
        localizeClientError(new TypeError("offline"), locale, {
          en: "Could not send your reply right now.",
          pt: "Não foi possível enviar sua resposta agora.",
        })
      );
      return;
    }
    const gen = sessionGenRef.current;
    const targetUserId = cloudUserIdRef.current;
    const clampedLimit = Math.min(40, Math.max(MAX_TURNS, Math.floor(turnLimit)));
    const nextTurn = Math.min(40, Math.max(1, Math.floor(userTurnCount) + 1));
    sendingRef.current = true;
    setSending(true);

    try {
      const clampedHistory = messages.slice(-AI_INPUT_LIMITS.chatMaxTurns).map((m) => ({
        role: m.role,
        text: m.text.slice(0, AI_INPUT_LIMITS.chatMessageChars),
      }));
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          language,
          topic: activeTopic.slice(0, AI_INPUT_LIMITS.chatTopicChars),
          category: activeCategory,
          targetGrammar: activeGrammar?.slice(0, 160),
          ...(activeStoryBeats.length > 0 ? { storyBeats: activeStoryBeats } : {}),
          unlockedBoundary: unlockedBoundary.slice(0, 300),
          history: clampedHistory,
          userAudioBase64: opts.userAudioBase64,
          userText: opts.userText?.slice(0, AI_INPUT_LIMITS.chatMessageChars),
          turnNumber: nextTurn,
          maxTurns: clampedLimit,
          uiLocale: locale,
        }),
      });
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (
        !mountedRef.current ||
        sessionGenRef.current !== gen ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      const assistantReply =
        typeof data?.assistantReply === "string" ? data.assistantReply.trim() : "";
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      if (!res.ok || !assistantReply) {
        throw new Error(
          apiErr ??
            (isPt
              ? "Não foi possível enviar sua resposta agora."
              : "Unable to send your reply right now.")
        );
      }

      const transcriptFromApi =
        typeof data?.userTranscript === "string" && data.userTranscript.trim()
          ? data.userTranscript.trim()
          : "";
      const userLine =
        transcriptFromApi || opts.userText || (isPt ? "(Resposta falada)" : "(Spoken reply)");
      const assistantMsgIdx = messages.length + 1;
      if (autoPlayVoiceRef.current) {
        await prefetchChatVoice(assistantReply);
        if (
          !mountedRef.current ||
          sessionGenRef.current !== gen ||
          cloudUserIdRef.current !== targetUserId
        ) {
          return;
        }
      }
      setError(null);
      setLastFailedTurn(null);
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userLine },
        { role: "assistant", text: assistantReply },
      ]);
      setUserTurnCount(nextTurn);
      const cleanPronunciationNote =
        typeof data?.pronunciationNote === "string" && data.pronunciationNote.trim()
          ? data.pronunciationNote.trim()
          : "";
      if (cleanPronunciationNote) {
        setPronunciationNotes((prev) => [...prev, cleanPronunciationNote]);
      }
      if (nextTurn >= clampedLimit) {
        setShouldWrapUp(true);
      }
      if (autoPlayVoiceRef.current) {
        setSpeakingMsgIdx(assistantMsgIdx);
        playChatVoice(assistantReply, () => {
          setSpeakingMsgIdx((cur) => (cur === assistantMsgIdx ? null : cur));
        });
      }
    } catch (err) {
      if (
        !mountedRef.current ||
        sessionGenRef.current !== gen ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      setLastFailedTurn(opts);
      setError(
        localizeClientError(err, isPt ? "pt" : "en", {
          en: "Could not process your reply.",
          pt: "Não foi possível processar sua resposta.",
        })
      );
    } finally {
      if (sessionGenRef.current === gen) {
        sendingRef.current = false;
      }
      if (
        mountedRef.current &&
        sessionGenRef.current === gen &&
        cloudUserIdRef.current === targetUserId
      ) {
        setSending(false);
      }
    }
  };

  const stopAndSubmitRecording = async () => {
    if (!recorderRef.current || stoppingMicRef.current) return;
    const gen = sessionGenRef.current;
    cancelledRecordingRef.current = false;
    stoppingMicRef.current = true;
    setEncodingAudio(true);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    recordSecondsRef.current = 0;
    recordingRef.current = false;
    setRecording(false);
    const handle = recorderRef.current;
    try {
      const { base64Wav } = await handle.stop();
      if (recorderRef.current === handle) {
        recorderRef.current = null;
      }
      if (!mountedRef.current || sessionGenRef.current !== gen || cancelledRecordingRef.current) {
        return;
      }
      stoppingMicRef.current = false;
      setEncodingAudio(false);
      await submitTurnPayload({ userAudioBase64: base64Wav });
    } catch (err) {
      if (!mountedRef.current || sessionGenRef.current !== gen || cancelledRecordingRef.current) {
        return;
      }
      setError(
        localizeClientError(
          err,
          isPt ? "pt" : "en",
          {
            en: "Could not read your recording.",
            pt: "Não foi possível processar sua gravação.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      if (recorderRef.current === handle) {
        recorderRef.current = null;
      }
      if (sessionGenRef.current === gen) {
        stoppingMicRef.current = false;
        if (mountedRef.current) {
          setEncodingAudio(false);
          setRecordSeconds(0);
        }
      }
    }
  };

  const stopAndSubmitRecordingRef = useRef(stopAndSubmitRecording);
  useEffect(() => {
    stopAndSubmitRecordingRef.current = stopAndSubmitRecording;
  });

  const handleToggleMic = async () => {
    // Always silence any active TTS immediately when the user taps the mic
    stopChatVoice();
    setSpeakingMsgIdx(null);

    if (
      messages.length === 0 ||
      sendingRef.current ||
      wrappingRef.current ||
      sending ||
      startingMicRef.current ||
      stoppingMicRef.current
    ) {
      return;
    }

    if ((recording || recordingRef.current) && recorderRef.current) {
      await stopAndSubmitRecording();
      return;
    }

    if (!aiAllowed) return;

    if (!isVoiceRecordingSupported()) {
      setShowTypeFallback(true);
      setError(
        isPt
          ? "A gravação por microfone não está disponível neste navegador. Você pode digitar abaixo."
          : "Microphone recording isn’t available in this browser. You can type below."
      );
      return;
    }

    const gen = sessionGenRef.current;
    setError(null);
    setLastFailedTurn(null);
    cancelledRecordingRef.current = false;
    startingMicRef.current = true;
    setStartingMic(true);
    let activeHandle: VoiceRecordingHandle | null = null;
    try {
      const handle = await startVoiceRecording({
        onError: (err) => {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          if (activeHandle && recorderRef.current === activeHandle) {
            recorderRef.current = null;
          }
          recordSecondsRef.current = 0;
          if (!mountedRef.current || sessionGenRef.current !== gen) return;
          recordingRef.current = false;
          setRecording(false);
          setRecordSeconds(0);
          setShowTypeFallback(true);
          setError(
            localizeClientError(
              err,
              isPt ? "pt" : "en",
              {
                en: "Recording stopped unexpectedly. You can type your reply below.",
                pt: "Ocorreu um erro na gravação. Você pode digitar sua resposta abaixo.",
              },
              { isRecorder: true }
            )
          );
        },
      });
      activeHandle = handle;
      if (!mountedRef.current || sessionGenRef.current !== gen) {
        handle.cancel();
        return;
      }
      recorderRef.current = handle;
      recordSecondsRef.current = 0;
      recordingRef.current = true;
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        recordSecondsRef.current += 1;
        setRecordSeconds(recordSecondsRef.current);
        if (recordSecondsRef.current >= 45) {
          void stopAndSubmitRecordingRef.current();
        }
      }, 1000);
    } catch (err) {
      if (!mountedRef.current || sessionGenRef.current !== gen) return;
      setShowTypeFallback(true);
      setError(
        localizeClientError(
          err,
          isPt ? "pt" : "en",
          {
            en: "Microphone access was blocked. You can type your reply below.",
            pt: "O acesso ao microfone foi bloqueado. Você pode digitar sua resposta abaixo.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      startingMicRef.current = false;
      if (mountedRef.current) {
        setStartingMic(false);
      }
    }
  };

  const handleCancelRecording = () => {
    cancelledRecordingRef.current = true;
    recordingRef.current = false;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    recordSecondsRef.current = 0;
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setRecording(false);
    setRecordSeconds(0);
  };

  const handleTypedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.slice(0, AI_INPUT_LIMITS.chatMessageChars);
    if (language !== "JP" || composingRef.current) {
      setTypedInput(raw);
      replyLimitWarning.notifyValueLength(raw.length);
      return;
    }
    const caret = e.target.selectionStart ?? raw.length;
    const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
    const clamped = value.slice(0, AI_INPUT_LIMITS.chatMessageChars);
    setTypedInput(clamped);
    replyLimitWarning.notifyValueLength(clamped.length);
    if (clamped !== raw) {
      requestAnimationFrame(() => {
        inputRef.current?.setSelectionRange(nextCaret, nextCaret);
      });
    }
  };

  const handleSendTyped = async () => {
    const raw = typedInput.trim();
    if (
      !raw ||
      !aiAllowed ||
      messages.length === 0 ||
      sendingRef.current ||
      wrappingRef.current ||
      sending ||
      wrapping ||
      recordingRef.current ||
      startingMicRef.current ||
      stoppingMicRef.current
    ) {
      return;
    }
    stopChatVoice();
    setSpeakingMsgIdx(null);
    const text = (language === "JP" ? finalizeJapaneseRomaji(raw) : raw).slice(
      0,
      AI_INPUT_LIMITS.chatMessageChars
    );
    setTypedInput("");
    replyLimitWarning.clear();
    await submitTurnPayload({ userText: text });
  };

  const handleWrapUp = async () => {
    const actualUserTurns = messages.filter((m) => m.role === "user").length;
    if (
      !activeTopic ||
      !aiAllowed ||
      userTurnCount < MAX_TURNS ||
      actualUserTurns < MAX_TURNS ||
      messages.length < 2 ||
      sendingRef.current ||
      wrappingRef.current ||
      wrapping ||
      recordingRef.current ||
      encodingAudio ||
      startingMicRef.current ||
      stoppingMicRef.current
    ) {
      return;
    }
    const gen = sessionGenRef.current;
    const targetUserId = cloudUserIdRef.current;
    wrappingRef.current = true;
    stopChatVoice();
    setSpeakingMsgIdx(null);
    setWrapping(true);
    setError(null);
    setLastFailedTurn(null);
    try {
      const clampedTurns = messages.slice(-AI_INPUT_LIMITS.chatMaxTurns).map((m) => ({
        role: m.role,
        text: m.text.slice(0, AI_INPUT_LIMITS.chatMessageChars),
      }));
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recap",
          language,
          topic: activeTopic.slice(0, AI_INPUT_LIMITS.chatTopicChars),
          targetGrammar: activeGrammar?.slice(0, 160),
          unlockedBoundary: unlockedBoundary.slice(0, 300),
          turns: clampedTurns,
          pronunciationNotes: pronunciationNotes.slice(-40).map((n) => n.slice(0, 400)),
          uiLocale: locale,
        }),
      });
      const rawData = (await res.json().catch(() => null)) as unknown;
      if (
        !mountedRef.current ||
        sessionGenRef.current !== gen ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      if (!res.ok) {
        const errMsg =
          rawData &&
          typeof rawData === "object" &&
          "error" in rawData &&
          typeof (rawData as { error?: unknown }).error === "string"
            ? (rawData as { error: string }).error
            : null;
        throw new Error(
          errMsg ??
            (isPt
              ? "Não foi possível gerar o resumo da conversa."
              : "Unable to generate conversation recap.")
        );
      }
      const grading = parseEssayGradingApiPayload(rawData, language);
      if (!grading) {
        throw new Error(
          isPt
            ? "Não foi possível gerar o resumo da conversa."
            : "Unable to generate conversation recap."
        );
      }
      const formattedTranscript = messages
        .map((m) => `${m.role === "assistant" ? "nook" : isPt ? "Você" : "You"}: ${m.text}`)
        .join("\n");
      const saved = onSaveCompletedChat(
        {
          language,
          prompt: `${CHAT_PROMPT_PREFIX}${activeTopic}`,
          essayText: formattedTranscript,
          grading,
        },
        targetUserId
      );
      if (saved === false) {
        return;
      }
      setRecap(grading);
      clearSavedDraft(targetUserId);
    } catch (err) {
      if (
        !mountedRef.current ||
        sessionGenRef.current !== gen ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      setError(
        localizeClientError(err, isPt ? "pt" : "en", {
          en: "Unable to finish conversation.",
          pt: "Não foi possível finalizar a conversa.",
        })
      );
    } finally {
      if (sessionGenRef.current === gen) {
        wrappingRef.current = false;
      }
      if (
        mountedRef.current &&
        sessionGenRef.current === gen &&
        cloudUserIdRef.current === targetUserId
      ) {
        setWrapping(false);
      }
    }
  };

  if (aiStatusLoaded && !aiAllowed) {
    return (
      <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        <AiInviteNotice
          featureName={isPt ? "Prática de conversação por voz" : "Spoken conversation practice"}
          isSignedIn={isSignedIn}
        />
      </div>
    );
  }

  // Single-prompt lobby view (before starting a chat)
  if (!activeTopic) {
    const prompt = currentChatPrompt;
    const sceneTitle = prompt
      ? isPt
        ? prompt.story.sceneTitlePt
        : prompt.story.sceneTitle
      : "";
    const grammarHeading = prompt ? stripGrammarTagPrefix(prompt.targetGrammar) : null;
    const cardTitle = grammarHeading ?? sceneTitle;
    const showSceneLine = Boolean(grammarHeading) && sceneTitle.trim().length > 0;
    const beats = prompt
      ? isPt
        ? prompt.story.beatsPt
        : prompt.story.beats
      : [];

    return (
      <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-6">
        <div
          className={`flex items-center gap-2 ${
            isBothMode ? "justify-between" : "justify-end"
          }`}
        >
          {isBothMode && (
            <div
              role="group"
              aria-label={isPt ? "Idioma da conversa" : "Conversation language"}
              className="inline-flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium"
            >
              {(["JP", "FR"] as const).map((lang) => {
                const active = language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (language === lang) return;
                      setSelectedLang(lang);
                      setShowUsefulWords(false);
                    }}
                    className={`rounded-md px-2.5 py-0.5 transition-colors ${
                      active
                        ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setPromptIdxByLang((prev) => ({
                ...prev,
                [language]: (prev[language] ?? 0) + 1,
              }));
              setShowUsefulWords(false);
            }}
            className="text-xs text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
          >
            {t.desk.anotherPrompt}
          </button>
        </div>

        {prompt && (
          <>
            <div className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-semibold leading-snug text-[var(--nook-ink)]">
                  {cardTitle}
                </div>
                {prompt.tag && (
                  <span className="shrink-0 font-mono text-[11px] font-medium text-[var(--nook-accent)]">
                    {prompt.tag === "Stretch" ? t.desk.stretchTag : prompt.tag}
                  </span>
                )}
              </div>
              {showSceneLine && (
                <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  {sceneTitle}
                </p>
              )}
            </div>

            {beats.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[var(--nook-ink-muted)]">
                  {isPt ? "Cenário da história" : "Story setup"}
                </div>
                <ul className="space-y-2 text-xs leading-relaxed text-[var(--nook-ink)] sm:text-[13px]">
                  {beats.map((beat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nook-accent)]/75"
                      />
                      <span>{beat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {prompt.story.usefulWords.length > 0 && (
              <div className="space-y-2">
                <button
                  type="button"
                  aria-expanded={showUsefulWords}
                  onClick={() => setShowUsefulWords((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)]"
                >
                  <span>
                    {isPt
                      ? `Palavras úteis (${prompt.story.usefulWords.length})`
                      : `Useful words (${prompt.story.usefulWords.length})`}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--nook-accent)]">
                    {showUsefulWords
                      ? isPt
                        ? "Ocultar ▴"
                        : "Hide ▴"
                      : isPt
                        ? "Mostrar ▾"
                        : "Show ▾"}
                  </span>
                </button>
                {showUsefulWords && (
                  <div className="flex flex-wrap gap-1.5">
                    {prompt.story.usefulWords.map((w, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-baseline gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs"
                      >
                        <span
                          className={`font-medium text-[var(--nook-ink)] ${
                            prompt.language === "JP" ? "leading-[2]" : ""
                          }`}
                        >
                          {prompt.language === "JP" ? (
                            <RubyText text={w.term} studiedKanji={studiedKanji} showAll />
                          ) : (
                            w.term
                          )}
                        </span>
                        <span className="text-[11px] text-[var(--nook-ink-muted)]">
                          {isPt ? w.meaningPt : w.meaning}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={!aiAllowed || sending}
                onClick={() =>
                  void startConversation({
                    title: sceneTitle || cardTitle,
                    category: prompt.category,
                    targetGrammar: prompt.targetGrammar,
                    storyBeats: prompt.story.beats,
                    storyArc: prompt.story,
                    language: prompt.language,
                  })
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--nook-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>{isPt ? "Começar conversa" : "Start conversation"}</span>
              </button>
              <p className="text-center text-[11px] leading-snug text-[var(--nook-ink-subtle)]">
                {isPt
                  ? "O nook fala primeiro. Travou em uma palavra? Pergunte no meio da conversa ou fale em português."
                  : "nook speaks first. Stuck on a word? Ask nook mid-chat or just say it in English."}
              </p>
            </div>
          </>
        )}

        {error && (() => {
          const isOfflineNotice = isOfflineOrNetworkMessage(error);
          return (
            <div
              className={
                isOfflineNotice
                  ? "flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]"
                  : "rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]"
              }
            >
              {isOfflineNotice && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 opacity-80"
                  aria-hidden="true"
                >
                  <line x1="2" y1="2" x2="22" y2="22" />
                  <path d="M8.5 16.5a5 5 0 0 1 7 0" />
                  <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
                  <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
                  <line x1="12" y1="20" x2="12.01" y2="20" />
                </svg>
              )}
              <span>{error}</span>
            </div>
          );
        })()}
      </div>
    );
  }

  // Active conversation or post-chat recap
  const activeDisplayBeats = activeStoryArc
    ? isPt
      ? activeStoryArc.beatsPt
      : activeStoryArc.beats
    : activeStoryBeats;
  const activeUsefulWords = activeStoryArc?.usefulWords ?? [];

  return (
    <div
      className={
        recap
          ? "space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-6"
          : "flex h-[min(78dvh,720px)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
      }
    >
      {/* Pinned Top: Chat Header + Collapsible Story Beats + Useful Words */}
      <div
        className={
          recap
            ? "border-b border-[var(--nook-border)] pb-3"
            : "shrink-0 space-y-2.5 border-b border-[var(--nook-border)] px-4 py-3 sm:px-5"
        }
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={resetChat}
              title={isPt ? "Voltar aos temas" : "Back to topics"}
              aria-label={isPt ? "Voltar aos temas" : "Back to topics"}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="truncate font-semibold text-[var(--nook-ink)]">{activeTopic}</div>
              {activeGrammar && (
                <div className="truncate font-mono text-[10px] text-[var(--nook-accent)]">
                  {activeGrammar}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !autoPlayVoice;
                autoPlayVoiceRef.current = next;
                setAutoPlayVoice(next);
                if (!next) {
                  stopChatVoice();
                  setSpeakingMsgIdx(null);
                }
              }}
              title={
                autoPlayVoice
                  ? isPt
                    ? "Áudio automático: ativado"
                    : "Auto-read replies: on"
                  : isPt
                    ? "Áudio automático: desativado"
                    : "Auto-read replies: off"
              }
              aria-label={
                autoPlayVoice
                  ? isPt
                    ? "Áudio automático ativado"
                    : "Auto-read replies on"
                  : isPt
                    ? "Áudio automático desativado"
                    : "Auto-read replies off"
              }
              aria-pressed={autoPlayVoice}
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition-colors ${
                autoPlayVoice
                  ? "text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {autoPlayVoice ? (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </svg>
              )}
              <span className="hidden sm:inline">{isPt ? "Áudio automático" : "Auto-read"}</span>
            </button>
            {!recap &&
              !recording &&
              !startingMic &&
              !encodingAudio &&
              !shouldWrapUp &&
              userTurnCount >= MAX_TURNS &&
              messages.filter((m) => m.role === "user").length >= MAX_TURNS && (
              <button
                type="button"
                disabled={!aiAllowed || sending || wrapping || recording || startingMic || encodingAudio}
                onClick={() => void handleWrapUp()}
                className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-40"
              >
                {wrapping
                  ? isPt
                    ? "Salvando..."
                    : "Saving..."
                  : isPt
                    ? "Encerrar"
                    : "Wrap up"}
              </button>
            )}
          </div>
        </div>

        {!recap && activeDisplayBeats.length > 0 && (
          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2">
            <button
              type="button"
              aria-expanded={showStoryBeats}
              onClick={() => setShowStoryBeats((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span className="text-[11px] font-medium text-[var(--nook-ink-muted)]">
                {isPt ? "Cenário da história" : "Story setup"}
              </span>
              <span className="text-[11px] font-semibold text-[var(--nook-accent)]">
                {showStoryBeats
                  ? isPt
                    ? "Ocultar ▴"
                    : "Hide ▴"
                  : isPt
                    ? "Mostrar ▾"
                    : "Show ▾"}
              </span>
            </button>
            {showStoryBeats && (
              <ul className="mt-1.5 max-h-36 space-y-1 overflow-y-auto text-[11.5px] leading-snug text-[var(--nook-ink)]">
                {activeDisplayBeats.map((beat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nook-accent)]/75"
                    />
                    <span>{beat}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {!recap && activeUsefulWords.length > 0 && (
          <div className="space-y-1.5">
            <button
              type="button"
              aria-expanded={showUsefulWords}
              onClick={() => setShowUsefulWords((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)]"
            >
              <span>
                {isPt
                  ? `Palavras úteis (${activeUsefulWords.length})`
                  : `Useful words (${activeUsefulWords.length})`}
              </span>
              <span className="text-[11px] font-semibold text-[var(--nook-accent)]">
                {showUsefulWords
                  ? isPt
                    ? "Ocultar ▴"
                    : "Hide ▴"
                  : isPt
                    ? "Mostrar ▾"
                    : "Show ▾"}
              </span>
            </button>
            {showUsefulWords && (
              <div className="flex flex-wrap gap-1.5">
                {activeUsefulWords.map((w, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-baseline gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs"
                  >
                    <span
                      className={`font-medium text-[var(--nook-ink)] ${
                        language === "JP" ? "leading-[2]" : ""
                      }`}
                    >
                      {language === "JP" ? (
                        <RubyText text={w.term} studiedKanji={studiedKanji} showAll />
                      ) : (
                        w.term
                      )}
                    </span>
                    <span className="text-[11px] text-[var(--nook-ink-muted)]">
                      {isPt ? w.meaningPt : w.meaning}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Conversation Bubbles (independently scrollable while active) */}
      <div
        ref={chatScrollRef}
        className={
          recap
            ? "space-y-3"
            : "min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5 sm:px-5"
        }
      >
        {messages.map((msg, idx) => {
          const glossHere = activeGloss?.msgIdx === idx ? activeGloss : null;
          const assistantSegments =
            msg.role === "assistant" ? segmentChatWords(msg.text, language) : null;
          return (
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
                  {assistantSegments ? (
                    assistantSegments.map((seg, sIdx) => {
                      if (!seg.isWord) {
                        return <span key={sIdx}>{seg.text}</span>;
                      }
                      const cleanSeg = (
                        language === "JP" ? stripInlineFurigana(seg.text) : seg.text
                      ).trim();
                      const furiganaHint =
                        language === "JP"
                          ? extractInlineFuriganaReading(seg.text)
                          : undefined;
                      const precedingText = assistantSegments
                        .slice(0, sIdx)
                        .map((s) => s.text)
                        .join("");
                      const isSelected =
                        glossHere !== null && glossHere.segIdx === sIdx;
                      return (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={() =>
                            void handleTapWord(
                              idx,
                              sIdx,
                              cleanSeg,
                              language === "JP" ? stripInlineFurigana(msg.text) : msg.text,
                              furiganaHint,
                              precedingText
                            )
                          }
                          className={`inline rounded px-0.5 text-left transition-colors ${
                            isSelected
                              ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                              : "hover:bg-[var(--nook-surface-2)]"
                          }`}
                        >
                          {language === "JP" ? (
                            <RubyText text={seg.text} studiedKanji={studiedKanji} showAll />
                          ) : (
                            seg.text
                          )}
                        </button>
                      );
                    })
                  ) : language === "JP" ? (
                    <RubyText text={msg.text} studiedKanji={studiedKanji} showAll />
                  ) : (
                    msg.text
                  )}
                </div>

                {glossHere && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1.5 text-xs leading-snug">
                    <div className="min-w-0">
                      <span className="font-medium text-[var(--nook-ink)]">
                        {glossHere.baseWord}
                      </span>
                      {glossHere.reading && glossHere.reading !== glossHere.baseWord && (
                        <span className="ml-1 text-[var(--nook-ink-subtle)]">
                          ({glossHere.reading})
                        </span>
                      )}
                      <span className="mx-1.5 text-[var(--nook-ink-subtle)]">:</span>
                      <span
                        className={
                          glossHere.loading
                            ? "text-[var(--nook-ink-subtle)]"
                            : "text-[var(--nook-ink-muted)]"
                        }
                      >
                        {glossHere.meaning}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        glossGenRef.current += 1;
                        setActiveGloss(null);
                      }}
                      aria-label={t.common.close}
                      className="shrink-0 px-1 text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
                    >
                      ×
                    </button>
                  </div>
                )}

                {msg.role === "assistant" && (
                  <div className="flex items-center gap-2 text-[11px] text-[var(--nook-ink-subtle)]">
                    <span>nook</span>
                    <span>/</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (speakingMsgIdx === idx) {
                          stopChatVoice();
                          setSpeakingMsgIdx(null);
                          return;
                        }
                        setSpeakingMsgIdx(idx);
                        playChatVoice(msg.text, () =>
                          setSpeakingMsgIdx((cur) => (cur === idx ? null : cur))
                        );
                      }}
                      className="underline decoration-dotted hover:text-[var(--nook-ink)]"
                    >
                      {speakingMsgIdx === idx ? t.common.stop : t.common.listen}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {sending && !error && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-sm border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2.5 text-xs text-[var(--nook-ink-muted)]">
              {messages.length === 0
                ? isPt
                  ? "nook está começando a conversa..."
                  : "nook is starting the conversation..."
                : isPt
                  ? "Ouvindo e respondendo..."
                  : "Listening and replying..."}
            </div>
          </div>
        )}
        {error && (
          <div
            className={`flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
              isOfflineOrNetworkMessage(error)
                ? "border-[var(--nook-border)] bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)]"
                : "border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              {isOfflineOrNetworkMessage(error) && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 opacity-80"
                  aria-hidden="true"
                >
                  <line x1="2" y1="2" x2="22" y2="22" />
                  <path d="M8.5 16.5a5 5 0 0 1 7 0" />
                  <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
                  <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
                  <line x1="12" y1="20" x2="12.01" y2="20" />
                </svg>
              )}
              <span>{error}</span>
            </div>
            {lastFailedTurn && (
              <button
                type="button"
                disabled={!aiAllowed || sending || wrapping || recording || startingMic || encodingAudio}
                onClick={() => void submitTurnPayload(lastFailedTurn)}
                className={
                  isOfflineOrNetworkMessage(error)
                    ? "shrink-0 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 font-medium text-[var(--nook-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
                    : "shrink-0 font-semibold underline decoration-dotted underline-offset-2 hover:opacity-80 disabled:opacity-50"
                }
              >
                {sending ? t.common.checking : t.common.retry}
              </button>
            )}
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {/* Post-chat Recap OR Voice Controls */}
      {recap ? (
        <div className="space-y-4 pt-2">
          {renderFeedback(language, recap)}
          <div className="flex justify-start">
            <button
              type="button"
              onClick={resetChat}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
            >
              {isPt ? "← Voltar para Conversa" : "← Back to Chat"}
            </button>
          </div>
        </div>
      ) : (
        <div className="shrink-0 space-y-2 border-t border-[var(--nook-border)] px-4 py-2.5 sm:px-5">
          {shouldWrapUp ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <p className="text-xs text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Ótima conversa! Quer ver o resumo e as sugestões?"
                  : "Nice exchange! Ready to view your feedback recap?"}
              </p>
              <button
                type="button"
                disabled={!aiAllowed || wrapping || sending || recording || startingMic || encodingAudio}
                onClick={() => void handleWrapUp()}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-50"
              >
                {wrapping
                  ? isPt
                    ? "Preparando o resumo..."
                    : "Preparing feedback..."
                  : isPt
                    ? "Ver resumo e salvar"
                    : "View feedback and save"}
              </button>
              {userTurnCount < 40 && (
                <button
                  type="button"
                  disabled={wrapping}
                  onClick={() => {
                    setShouldWrapUp(false);
                    setTurnLimit((prev) => Math.min(40, Math.max(prev, userTurnCount) + 4));
                  }}
                  className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)] disabled:opacity-40"
                >
                  {isPt ? "Continuar a conversa" : "Continue the conversation"}
                </button>
              )}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center gap-1 py-2 text-center">
              <div className="text-xs font-medium text-[var(--nook-ink-muted)]">
                {isPt
                  ? "O nook fala primeiro. Preparando a abertura..."
                  : "nook speaks first. Preparing the opening..."}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Compact single-row voice dock: status on left, mic on right for thumb reach */}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-[var(--nook-ink)]">
                    {sending
                      ? isPt
                        ? "Ouvindo e respondendo..."
                        : "Listening and replying..."
                      : recording
                        ? isPt
                          ? `Gravando (${formatSeconds(recordSeconds)})`
                          : `Listening (${formatSeconds(recordSeconds)})`
                        : speakingMsgIdx !== null
                          ? isPt
                            ? "nook está falando"
                            : "nook is speaking"
                          : isPt
                            ? "Toque para falar"
                            : "Tap to speak"}
                  </div>
                  <div className="truncate text-[11px] text-[var(--nook-ink-subtle)]">
                    {sending
                      ? isPt
                        ? "Só um instante..."
                        : "One moment..."
                      : recording
                        ? isPt
                          ? "Toque no microfone para enviar"
                          : "Tap mic to send"
                        : speakingMsgIdx !== null
                          ? isPt
                            ? "Toque no microfone para responder"
                            : "Tap mic anytime to reply"
                          : isPt
                            ? "Travou? Fale em português ou pergunte ao nook"
                            : "Stuck on a word? Ask nook or say it in English"}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {recording && (
                    <button
                      type="button"
                      onClick={handleCancelRecording}
                      className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    >
                      {isPt ? "Cancelar" : "Cancel"}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={
                      !aiAllowed ||
                      messages.length === 0 ||
                      sending ||
                      wrapping ||
                      encodingAudio ||
                      startingMic
                    }
                    onClick={() => void handleToggleMic()}
                    aria-label={
                      recording
                        ? isPt
                          ? "Parar e enviar gravação"
                          : "Stop and send recording"
                        : isPt
                          ? "Toque para falar"
                          : "Tap to speak"
                    }
                    className={`flex h-11 w-11 items-center justify-center rounded-full shadow-sm transition-all active:scale-95 disabled:opacity-40 ${
                      recording
                        ? "bg-[var(--nook-danger)] text-white ring-4 ring-[var(--nook-danger)]/25"
                        : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] hover:opacity-95"
                    }`}
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="22" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Emergency typing fallback (only shown automatically if mic recording fails/unavailable) */}
              {showTypeFallback && (
                <div className="w-full space-y-1.5 pt-1">
                  <div className="flex w-full items-center gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      maxLength={AI_INPUT_LIMITS.chatMessageChars}
                      value={typedInput}
                      onChange={handleTypedChange}
                      onPaste={replyLimitWarning.handlePaste}
                      onCompositionStart={() => {
                        composingRef.current = true;
                      }}
                      onCompositionEnd={(e) => {
                        composingRef.current = false;
                        const next = e.currentTarget.value.slice(
                          0,
                          AI_INPUT_LIMITS.chatMessageChars
                        );
                        setTypedInput(next);
                        replyLimitWarning.notifyValueLength(next.length);
                      }}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing || e.keyCode === 229 || composingRef.current) return;
                        if (e.key === "Enter" && typedInput.trim()) {
                          e.preventDefault();
                          if (!aiAllowed) return;
                          void handleSendTyped();
                          return;
                        }
                        replyLimitWarning.handleKeyDown(e);
                      }}
                      autoCapitalize="none"
                      autoCorrect="off"
                      placeholder={
                        language === "JP"
                          ? isPt
                            ? "Digite em japonês (romaji → hiragana)..."
                            : "Type in Japanese (romaji → hiragana)..."
                          : isPt
                            ? "Digite sua resposta em francês..."
                            : "Type your reply in French..."
                      }
                      className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={
                        !aiAllowed ||
                        messages.length === 0 ||
                        !typedInput.trim() ||
                        sending ||
                        wrapping ||
                        recording ||
                        startingMic ||
                        encodingAudio
                      }
                      onClick={() => void handleSendTyped()}
                      className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                    >
                      {t.common.send}
                    </button>
                  </div>
                  {replyLimitWarning.reason && (
                    <p className={INPUT_LIMIT_WARNING_CLASS}>
                      {formatInputLimitWarning({
                        reason: replyLimitWarning.reason,
                        maxChars: AI_INPUT_LIMITS.chatMessageChars,
                        isPt,
                      })}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
