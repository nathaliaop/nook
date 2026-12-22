"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dispatchDeskActivity } from "@/components/ActiveStudyTimeTracker";
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { AnnotatedEssayText } from "@/components/essays/AnnotatedEssayText";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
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
import {
  isOfflineOrNetworkMessage,
  isVoiceRecordingSupported,
  localizeClientError,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import { isTtsSupported, speakText, stopSpeaking } from "@/lib/audio/tts";
import { buildUnlockedChatGrammarTopics } from "@/lib/curriculum-context";
import { getNextAlternatingLanguage, SPEAK_PROMPT_PREFIX } from "@/lib/garden";
import { normalizeCardDefinition } from "@/lib/typography";
import { findMatchingStudyItem } from "@/lib/watch-subtitles";
import type {
  MonologueVocabSuggestion,
  VoiceMonologueGradingResult,
} from "@/lib/ai/openrouter";
import type {
  CurriculumUnit,
  EssayGradingResult,
  Language,
  LanguageFilter,
  StudyItem,
  UnitStatus,
} from "@/types/nook";

const MAX_MONOLOGUE_SECONDS = 180;
const MAX_FOLLOWUP_SECONDS = 90;

interface MonologueApiPayload extends Partial<VoiceMonologueGradingResult> {
  error?: string;
}

interface MonologueTopic {
  id: string;
  title: string;
  titlePt: string;
  subtitle: string;
  subtitlePt: string;
  targetGrammar?: string;
  unitIds?: string[];
  beats?: string[];
  beatsPt?: string[];
  usefulWords?: Array<{ term: string; meaning: string; meaningPt: string }>;
}

const DELF_AND_MONOLOGUE_PROMPTS: Record<Language, MonologueTopic[]> = {
  FR: [
    {
      id: "fr-pub-enfants",
      title: "La publicité et les enfants",
      titlePt: "A publicidade e as crianças",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Say whether advertising only has negative effects on children.",
        "Give one concrete example and contrast two viewpoints with a connector.",
        "Conclude with what parents or schools should do.",
      ],
      beatsPt: [
        "Diga se a publicidade tem só efeitos negativos sobre as crianças.",
        "Dê um exemplo concreto e contraste dois pontos de vista com um conector.",
        "Conclua dizendo o que pais ou escolas deveriam fazer.",
      ],
      usefulWords: [
        { term: "je tiens à souligner", meaning: "I want to emphasize", meaningPt: "faço questão de destacar" },
        { term: "en revanche", meaning: "on the other hand", meaningPt: "por outro lado" },
        { term: "en effet", meaning: "indeed, in fact", meaningPt: "de fato" },
        { term: "pourtant", meaning: "however, yet", meaningPt: "porém" },
      ],
    },
    {
      id: "fr-teletravail",
      title: "Le télétravail au quotidien",
      titlePt: "O trabalho remoto no dia a dia",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Explain what works well about working from home.",
        "Mention one real downside (isolation, boundaries, or teamwork).",
        "Say what ideal rhythm you would recommend and why.",
      ],
      beatsPt: [
        "Explique o que funciona bem no trabalho remoto.",
        "Mencione uma desvantagem real (isolamento, limites ou trabalho em equipe).",
        "Diga qual ritmo ideal você recomendaria e por quê.",
      ],
      usefulWords: [
        { term: "d'un côté ... de l'autre", meaning: "on one hand ... on the other", meaningPt: "por um lado ... por outro" },
        { term: "prendre du recul", meaning: "to step back", meaningPt: "dar um passo atrás" },
        { term: "à mon avis", meaning: "in my opinion", meaningPt: "na minha opinião" },
        { term: "il faut que", meaning: "it is necessary that", meaningPt: "é preciso que" },
      ],
    },
    {
      id: "fr-ecrans-reseaux",
      title: "Les écrans et l'attention",
      titlePt: "As telas e a nossa atenção",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Describe how phones or short videos change how we focus or relax.",
        "Mention one habit that helps you disconnect without giving up technology.",
        "Give your opinion on whether digital detoxes really work.",
      ],
      beatsPt: [
        "Descreva como o celular ou vídeos curtos mudam nosso foco ou descanso.",
        "Mencione um hábito que ajuda você a desconectar sem abrir mão da tecnologia.",
        "Dê sua opinião sobre se pausas digitais realmente funcionam.",
      ],
      usefulWords: [
        { term: "avoir tendance à", meaning: "to tend to", meaningPt: "ter tendência a" },
        { term: "se déconnecter", meaning: "to unplug", meaningPt: "desconectar-se" },
        { term: "malgré tout", meaning: "despite everything", meaningPt: "apesar de tudo" },
      ],
    },
    {
      id: "fr-voyager-seul",
      title: "Voyager seul ou en groupe",
      titlePt: "Viajar sozinho ou em grupo",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Compare the freedom of solo travel with sharing a trip with friends or family.",
        "Mention a destination or type of trip where one works better than the other.",
        "Explain which one suits you best right now and why.",
      ],
      beatsPt: [
        "Compare a liberdade de viajar sozinho com viajar com amigos ou família.",
        "Cite um destino ou tipo de viagem em que um funciona melhor que o outro.",
        "Explique qual combina mais com você hoje e por quê.",
      ],
      usefulWords: [
        { term: "à son propre rythme", meaning: "at one's own pace", meaningPt: "no próprio ritmo" },
        { term: "faire des compromis", meaning: "to compromise", meaningPt: "fazer concessões" },
        { term: "tandis que", meaning: "whereas", meaningPt: "enquanto que" },
      ],
    },
    {
      id: "fr-ville-nature",
      title: "Vivre en grande ville ou près de la nature",
      titlePt: "Morar em cidade grande ou perto da natureza",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Explain what attracts people to big cities (culture, convenience, opportunities).",
        "Contrast that with the appeal of a quieter town or countryside.",
        "Describe what your ideal balance would look like.",
      ],
      beatsPt: [
        "Explique o que atrai as pessoas para as cidades grandes (cultura, praticidade, oportunidades).",
        "Contraste isso com o apelo de uma cidade menor ou mais perto da natureza.",
        "Descreva como seria o seu equilíbrio ideal.",
      ],
      usefulWords: [
        { term: "la qualité de vie", meaning: "quality of life", meaningPt: "qualidade de vida" },
        { term: "être entouré de", meaning: "to be surrounded by", meaningPt: "estar cercado de" },
        { term: "au bout du compte", meaning: "in the end", meaningPt: "no fim das contas" },
      ],
    },
    {
      id: "fr-ia-travail",
      title: "L'intelligence artificielle dans nos métiers",
      titlePt: "A inteligência artificial no trabalho",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Give one concrete example of how AI genuinely saves time or helps people.",
        "Mention one concern you think deserves more attention.",
        "Conclude with how people should adapt to these tools.",
      ],
      beatsPt: [
        "Dê um exemplo concreto de como a IA realmente economiza tempo ou ajuda.",
        "Mencione uma preocupação que merece mais atenção.",
        "Conclua dizendo como as pessoas deveriam se adaptar a essas ferramentas.",
      ],
      usefulWords: [
        { term: "gagner du temps", meaning: "to save time", meaningPt: "ganhar tempo" },
        { term: "rester vigilant", meaning: "to stay careful", meaningPt: "continuar atento" },
        { term: "d'autant plus que", meaning: "especially since", meaningPt: "ainda mais porque" },
      ],
    },
    {
      id: "fr-livres-videos",
      title: "Apprendre avec des livres ou des vidéos",
      titlePt: "Aprender com livros ou com vídeos",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Compare reading books or articles with watching videos and podcasts.",
        "Share which format helps you remember things better and why.",
        "Explain how combining both works in your own routine.",
      ],
      beatsPt: [
        "Compare ler livros ou artigos com assistir a vídeos e podcasts.",
        "Conte qual formato ajuda você a memorizar melhor e por quê.",
        "Explique como combinar os dois funciona na sua rotina.",
      ],
      usefulWords: [
        { term: "retenir", meaning: "to retain, remember", meaningPt: "reter, memorizar" },
        { term: "se compléter", meaning: "to complement each other", meaningPt: "complementar-se" },
        { term: "selon le moment", meaning: "depending on the moment", meaningPt: "conforme o momento" },
      ],
    },
    {
      id: "fr-commerces-ligne",
      title: "Achats en ligne ou petits commerces de quartier",
      titlePt: "Compras online ou comércios de bairro",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Explain why online shopping has become so convenient.",
        "Describe what a neighborhood loses when small shops disappear.",
        "Say how you personally decide between the two.",
      ],
      beatsPt: [
        "Explique por que comprar online ficou tão prático.",
        "Descreva o que um bairro perde quando as lojinhas desaparecem.",
        "Conte como você decide entre os dois no dia a dia.",
      ],
      usefulWords: [
        { term: "le commerce de proximité", meaning: "local neighborhood shop", meaningPt: "comércio de bairro" },
        { term: "pratique", meaning: "convenient", meaningPt: "prático" },
        { term: "cependant", meaning: "however", meaningPt: "no entanto" },
      ],
    },
    {
      id: "fr-langues-culture",
      title: "Pourquoi apprendre une langue étrangère aujourd'hui",
      titlePt: "Por que aprender um idioma estrangeiro hoje",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Respond to people who say instant translation apps make learning languages unnecessary.",
        "Share what learning a language gives you beyond pure translation.",
        "Mention one small moment when understanding another language felt rewarding.",
      ],
      beatsPt: [
        "Responda a quem diz que tradutores automáticos tornam aprender idiomas desnecessário.",
        "Conte o que aprender um idioma traz além da tradução literal.",
        "Cite um pequeno momento em que entender outro idioma foi gratificante.",
      ],
      usefulWords: [
        { term: "au-delà de", meaning: "beyond", meaningPt: "além de" },
        { term: "saisir les nuances", meaning: "to catch nuances", meaningPt: "captar as nuances" },
        { term: "valoir la peine", meaning: "to be worth the effort", meaningPt: "valer a pena" },
      ],
    },
    {
      id: "fr-journal-semaine",
      title: "Mon journal vocal de la semaine",
      titlePt: "Meu diário de voz da semana",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Share one highlight or small moment from your week.",
        "Talk about something you watched, read, or learned recently.",
        "Mention one thing you are looking forward to next week.",
      ],
      beatsPt: [
        "Conte um destaque ou pequeno momento da sua semana.",
        "Fale sobre algo que você assistiu, leu ou aprendeu recentemente.",
        "Mencione uma coisa que você quer fazer na semana que vem.",
      ],
      usefulWords: [
        { term: "récemment", meaning: "recently", meaningPt: "recentemente" },
        { term: "du coup", meaning: "so, as a result", meaningPt: "então, por isso" },
        { term: "ce qui m'a marqué", meaning: "what stood out to me", meaningPt: "o que me marcou" },
      ],
    },
  ],
  JP: [
    {
      id: "jp-weekly-diary",
      title: "今週[こんしゅう]のボイス日記[にっき]",
      titlePt: "Diário de voz da semana",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Share one thing that happened this week.",
        "Describe how you felt or what surprised you.",
        "Mention one plan you have for the weekend or next week.",
      ],
      beatsPt: [
        "Conte uma coisa que aconteceu nesta semana.",
        "Descreva como você se sentiu ou o que chamou sua atenção.",
        "Mencione um plano para o fim de semana ou a semana que vem.",
      ],
      usefulWords: [
        { term: "最近[さいきん]", meaning: "recently", meaningPt: "recentemente" },
        { term: "それで", meaning: "so, because of that", meaningPt: "então, por isso" },
        { term: "〜と思[おも]います", meaning: "I think that...", meaningPt: "eu acho que..." },
      ],
    },
    {
      id: "jp-work-rest",
      title: "理想[りそう]の休日[きゅうじつ]の過[す]ごし方[かた]",
      titlePt: "Como passar um dia de folga ideal",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Say whether you prefer staying home or going out on days off.",
        "Give two concrete examples of what helps you recharge.",
        "Explain what happens when you get too busy to rest.",
      ],
      beatsPt: [
        "Diga se você prefere ficar em casa ou sair nos dias de folga.",
        "Dê dois exemplos concretos do que ajuda você a recarregar as energias.",
        "Explique o que acontece quando a rotina fica corrida demais.",
      ],
      usefulWords: [
        { term: "たとえば", meaning: "for example", meaningPt: "por exemplo" },
        { term: "〜ほうが好[す]き", meaning: "prefer doing...", meaningPt: "prefiro..." },
        { term: "リラックスする", meaning: "to relax", meaningPt: "relaxar" },
      ],
    },
    {
      id: "jp-morning-night",
      title: "朝型[あさがた]と夜型[よるがた]",
      titlePt: "Pessoa diurna ou noturna",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Say whether you are more of a morning person or a night owl.",
        "Describe what your typical morning or evening routine looks like.",
        "Mention one habit you would like to change or keep.",
      ],
      beatsPt: [
        "Diga se você funciona melhor de manhã ou à noite.",
        "Descreva como costuma ser sua rotina matinal ou noturna.",
        "Mencione um hábito que você gostaria de mudar ou manter.",
      ],
      usefulWords: [
        { term: "習慣[しゅうかん]", meaning: "habit", meaningPt: "hábito" },
        { term: "集中[しゅうちゅう]できる", meaning: "can focus", meaningPt: "consigo focar" },
        { term: "なるべく", meaning: "as much as possible", meaningPt: "o máximo possível" },
      ],
    },
    {
      id: "jp-solo-travel",
      title: "一人旅[ひとりたび]とグループ旅行[りょこう]",
      titlePt: "Viajar sozinho ou em grupo",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Compare traveling alone with traveling with friends or family.",
        "Mention a place in Japan or abroad you want to visit.",
        "Say what you enjoy most about trips (food, walking, museums, nature).",
      ],
      beatsPt: [
        "Compare viajar sozinho com viajar com amigos ou família.",
        "Cite um lugar no Japão ou fora que você quer visitar.",
        "Diga o que você mais gosta em viagens (comida, caminhar, museus, natureza).",
      ],
      usefulWords: [
        { term: "自由[じゆう]に", meaning: "freely", meaningPt: "livremente" },
        { term: "〜てみたい", meaning: "want to try doing", meaningPt: "quero experimentar" },
        { term: "思[おも]い出[で]", meaning: "memory", meaningPt: "lembrança" },
      ],
    },
    {
      id: "jp-smartphone-habits",
      title: "スマホとの付[つ]き合[あ]い方[かた]",
      titlePt: "Como lidar com o celular",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Talk about what you use your smartphone for the most each day.",
        "Mention one downside of checking your phone too often.",
        "Explain one simple rule that helps you use it mindfully.",
      ],
      beatsPt: [
        "Fale para o que você mais usa o celular todos os dias.",
        "Mencione uma desvantagem de olhar o celular o tempo todo.",
        "Explique uma regra simples para usar o celular com equilíbrio.",
      ],
      usefulWords: [
        { term: "便利[べんり]だけど", meaning: "convenient, but...", meaningPt: "prático, mas..." },
        { term: "つい〜てしまう", meaning: "end up doing without meaning to", meaningPt: "acabo fazendo sem querer" },
        { term: "気[き]をつける", meaning: "to be careful", meaningPt: "tomar cuidado" },
      ],
    },
    {
      id: "jp-food-cooking",
      title: "自炊[じすい]と外食[がいしょく]",
      titlePt: "Cozinhar em casa ou comer fora",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Compare cooking at home with eating out or ordering delivery.",
        "Mention one dish you enjoy making or eating.",
        "Say how your food habits change on busy weekdays vs weekends.",
      ],
      beatsPt: [
        "Compare cozinhar em casa com comer fora ou pedir delivery.",
        "Cite um prato que você gosta de fazer ou comer.",
        "Diga como seus hábitos mudam entre dias corridos e fins de semana.",
      ],
      usefulWords: [
        { term: "時間[じかん]がないとき", meaning: "when there is no time", meaningPt: "quando falta tempo" },
        { term: "健康[けんこう]のために", meaning: "for one's health", meaningPt: "pela saúde" },
        { term: "たまには", meaning: "once in a while", meaningPt: "de vez em quando" },
      ],
    },
    {
      id: "jp-learning-languages",
      title: "外国語[がいこくご]を勉強[べんきょう]する楽[たの]しさ",
      titlePt: "O prazer de estudar idiomas",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Share what motivates you to keep studying Japanese or French.",
        "Mention what feels hardest and what feels most rewarding.",
        "Describe one thing you want to be able to do in the language.",
      ],
      beatsPt: [
        "Conte o que motiva você a continuar estudando japonês ou francês.",
        "Mencione o que parece mais difícil e o que dá mais satisfação.",
        "Descreva uma coisa que você quer conseguir fazer no idioma.",
      ],
      usefulWords: [
        { term: "続[つづ]ける", meaning: "to keep going", meaningPt: "continuar" },
        { term: "難[むずか]しいけれど", meaning: "difficult, yet...", meaningPt: "difícil, porém..." },
        { term: "〜ようになりたい", meaning: "want to become able to", meaningPt: "quero conseguir" },
      ],
    },
    {
      id: "jp-recent-watch-read",
      title: "最近[さいきん]見[み]た動画[どうが]や本[ほん]",
      titlePt: "Um vídeo ou livro recente",
      subtitle: "",
      subtitlePt: "",
      beats: [
        "Summarize a video, show, or story you watched or read recently.",
        "Explain one part you found interesting or memorable.",
        "Say whether you would recommend it to a friend and why.",
      ],
      beatsPt: [
        "Resuma um vídeo, série ou história que você viu ou leu recentemente.",
        "Explique uma parte que você achou interessante ou marcante.",
        "Diga se você recomendaria para um amigo e por quê.",
      ],
      usefulWords: [
        { term: "印象[いんしょう]に残[のこ]る", meaning: "leave an impression", meaningPt: "marcar, ficar na memória" },
        { term: "おすすめ", meaning: "recommendation", meaningPt: "recomendação" },
        { term: "とくに", meaning: "especially", meaningPt: "especialmente" },
      ],
    },
  ],
};

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function shortGrammarTag(targetGrammar?: string): string | null {
  if (!targetGrammar) return null;
  const part = targetGrammar.split(":")[0]?.trim();
  return part || null;
}

interface VoiceMonologuePanelProps {
  languageFilter: LanguageFilter;
  allItems: StudyItem[];
  studiedKanji: Set<string>;
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  unlockedBoundaries: Record<Language, string>;
  aiAllowed: boolean;
  aiStatusLoaded: boolean;
  isSignedIn: boolean;
  onSaveCompletedMonologue: (
    entry: {
      language: Language;
      prompt: string;
      essayText: string;
      grading: EssayGradingResult;
    },
    expectedUserId?: string | null
  ) => void;
  renderFeedback: (
    lang: Language,
    grading: EssayGradingResult,
    essayText?: string
  ) => React.ReactNode;
}

export function VoiceMonologuePanel({
  languageFilter,
  allItems,
  studiedKanji,
  units,
  unitStates,
  unlockedBoundaries,
  aiAllowed,
  aiStatusLoaded,
  isSignedIn,
  onSaveCompletedMonologue,
  renderFeedback,
}: VoiceMonologuePanelProps) {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const { setPageContext } = useAsk();
  const { state, cloudUser, addCustomVocabItem, removeCustomVocabItem } = useNook();

  const isBothMode = languageFilter === "ALL";
  const defaultBothLang = useMemo(
    () => getNextAlternatingLanguage(state.compositions, "chat"),
    [state.compositions]
  );
  const [selectedLang, setSelectedLang] = useState<Language>(
    languageFilter === "ALL" ? defaultBothLang : languageFilter
  );
  const language: Language = languageFilter === "ALL" ? selectedLang : languageFilter;

  const [mode, setMode] = useState<"prompt" | "free">("prompt");
  const [promptIdxByLang, setPromptIdxByLang] = useState<Record<Language, number>>({
    JP: 0,
    FR: 0,
  });
  const [customTopic, setCustomTopic] = useState("");
  const customTopicWarning = useInputLimitWarning(AI_INPUT_LIMITS.chatTopicChars);

  // Recorder state (main monologue)
  const [recState, setRecState] = useState<"idle" | "recording" | "paused">("idle");
  const [startingMic, setStartingMic] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmission, setLastSubmission] = useState<{
    base64Wav: string;
    durationSec: number;
  } | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [result, setResult] = useState<VoiceMonologueGradingResult | null>(null);
  const [activePromptTitle, setActivePromptTitle] = useState<string>("");
  const [savedVocabMap, setSavedVocabMap] = useState<Record<string, string>>({});
  const [showFollowUpTranslation, setShowFollowUpTranslation] = useState(false);
  const [speakingTtsKey, setSpeakingTtsKey] = useState<string | null>(null);

  // Optional 1-shot follow-up recorder state
  const [fuRecState, setFuRecState] = useState<"idle" | "recording" | "paused">("idle");
  const [fuStartingMic, setFuStartingMic] = useState(false);
  const [fuSeconds, setFuSeconds] = useState(0);
  const [fuSubmitting, setFuSubmitting] = useState(false);
  const [fuError, setFuError] = useState<string | null>(null);
  const [fuLastSubmission, setFuLastSubmission] = useState<{
    base64Wav: string;
    durationSec: number;
  } | null>(null);
  const [fuAudioUrl, setFuAudioUrl] = useState<string | null>(null);
  const [fuResult, setFuResult] = useState<VoiceMonologueGradingResult | null>(null);

  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
  }, [cloudUser?.id]);

  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef(0);
  const fuRecorderRef = useRef<VoiceRecordingHandle | null>(null);
  const fuTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fuSecondsRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const fuAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const audioUrlRef = useRef<string | null>(null);
  const fuAudioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      fuAbortRef.current?.abort();
      if (timerRef.current) clearInterval(timerRef.current);
      if (fuTimerRef.current) clearInterval(fuTimerRef.current);
      recorderRef.current?.cancel();
      fuRecorderRef.current?.cancel();
      stopSpeaking();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (fuAudioUrlRef.current) URL.revokeObjectURL(fuAudioUrlRef.current);
      dispatchDeskActivity(null);
    };
  }, []);

  useEffect(() => {
    dispatchDeskActivity(recState !== "idle" || Boolean(result) ? "chat" : null);
    return () => dispatchDeskActivity(null);
  }, [recState, result]);

  const unitCodeMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of units) map.set(u.id, u.code);
    return map;
  }, [units]);

  // Real-life / DELF-style monologue topics lightly paired with optional grammar nudges
  // from unlocked curriculum units so topics stay engaging without repeating textbook plots.
  const promptDeck = useMemo<MonologueTopic[]>(() => {
    const unlocked = buildUnlockedChatGrammarTopics({
      units,
      unitStates,
      language,
      maxCount: 6,
      locale,
      defiUnlockedLessons: state.settings.defiUnlockedLessons,
      defiSprintLessons: state.settings.defiSprintLessons,
      defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
    });
    return DELF_AND_MONOLOGUE_PROMPTS[language].map((topic, idx) => {
      const nudge = unlocked.length > 0 ? unlocked[idx % unlocked.length] : null;
      return nudge?.targetGrammar
        ? { ...topic, targetGrammar: nudge.targetGrammar }
        : topic;
    });
  }, [
    language,
    locale,
    state.settings.defiSprintLessons,
    state.settings.defiUnlockedLessons,
    state.settings.defiVocabPrepLessons,
    unitStates,
    units,
  ]);

  const activeIndex = promptDeck.length > 0 ? promptIdxByLang[language] % promptDeck.length : 0;
  const currentPrompt = promptDeck[activeIndex] ?? DELF_AND_MONOLOGUE_PROMPTS[language][0];

  const resolvedTitle =
    mode === "free"
      ? customTopic.trim() ||
        (isPt
          ? "Diário de voz livre (1 a 3 min)"
          : "Free voice diary (1 to 3 min)")
      : isPt
        ? currentPrompt.titlePt
        : currentPrompt.title;

  const resolvedBeats =
    mode === "free"
      ? isPt
        ? [
            "Fale livremente por 45 segundos a 3 minutos sobre o tema escolhido.",
            "Pause quando precisar pensar e retome sem pressa.",
          ]
        : [
            "Speak freely for 45 seconds to 3 minutes on your chosen topic.",
            "Pause whenever you need a moment to organize your next point.",
          ]
      : (isPt ? currentPrompt.beatsPt : currentPrompt.beats) ?? [];

  const resolvedUsefulWords = mode === "free" ? [] : (currentPrompt.usefulWords ?? []);
  const resolvedGrammar = mode === "free" ? undefined : currentPrompt.targetGrammar;

  // Register Ask Nook context
  useEffect(() => {
    if (!result) {
      setPageContext({
        label: `${t.nav.desk}: ${t.desk.chat}`,
        threadKey: getDeskChatLobbyThreadKey(language),
        contextText: `Desk -> Voice Monologue (${language}). Topic: "${resolvedTitle}".${resolvedGrammar ? ` Target grammar: ${resolvedGrammar}.` : ""}`,
        language,
        quickPrompts: isPt
          ? [
              "Que conectores posso usar neste monólogo?",
              "Como estruturar a introdução e a conclusão?",
              "Me dê 3 expressões naturais para este tema",
            ]
          : [
              "What connectors fit this monologue?",
              "How should I structure my intro and conclusion?",
              "Give me 3 natural expressions for this topic",
            ],
      });
      return () => setPageContext(null);
    }

    setPageContext({
      label: `${t.desk.chat}: ${activePromptTitle || resolvedTitle}`,
      threadKey: getDeskChatTopicThreadKey(language, activePromptTitle || resolvedTitle),
      contextText: [
        `Desk -> Voice Monologue (${language})`,
        `Topic: ${activePromptTitle || resolvedTitle}`,
        `Transcript: ${result.transcript.slice(0, 1200)}`,
        `Feedback: ${result.grading.naturalnessSummary.slice(0, 400)}`,
      ].join("\n"),
      language,
      quickPrompts: isPt
        ? [
            "Explique uma das correções do meu monólogo",
            "Como responder à pergunta de acompanhamento?",
            "Como deixar minha fala ainda mais natural?",
          ]
        : [
            "Explain one of the corrections in my monologue",
            "How could I answer the examiner follow-up question?",
            "How can I make my spoken phrasing sound more natural?",
          ],
    });
    return () => setPageContext(null);
  }, [activePromptTitle, isPt, language, resolvedGrammar, resolvedTitle, result, setPageContext, t.desk.chat, t.nav.desk]);

  const clearMainTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearFuTimer = useCallback(() => {
    if (fuTimerRef.current) {
      clearInterval(fuTimerRef.current);
      fuTimerRef.current = null;
    }
  }, []);

  const resetAll = useCallback(() => {
    abortRef.current?.abort();
    fuAbortRef.current?.abort();
    clearMainTimer();
    clearFuTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    fuRecorderRef.current?.cancel();
    fuRecorderRef.current = null;
    stopSpeaking();
    setSpeakingTtsKey(null);
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (fuAudioUrlRef.current) {
      URL.revokeObjectURL(fuAudioUrlRef.current);
      fuAudioUrlRef.current = null;
    }
    secondsRef.current = 0;
    fuSecondsRef.current = 0;
    setRecState("idle");
    setRecordSeconds(0);
    setSubmitting(false);
    setError(null);
    setLastSubmission(null);
    setAudioUrl(null);
    setResult(null);
    setSavedVocabMap({});
    setShowFollowUpTranslation(false);
    setFuRecState("idle");
    setFuSeconds(0);
    setFuSubmitting(false);
    setFuError(null);
    setFuLastSubmission(null);
    setFuAudioUrl(null);
    setFuResult(null);
  }, [clearFuTimer, clearMainTimer]);

  const submitMonologueAudio = useCallback(
    async (base64Wav: string, durationSec: number) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setError(
          localizeClientError(new TypeError("offline"), locale, {
            en: "Connection error. Please check your internet and try again.",
            pt: "Erro de conexão. Verifique sua internet e tente novamente.",
          })
        );
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setSubmitting(true);
      setError(null);

      const topicLabel = resolvedTitle;
      const expectedUserId = cloudUserIdRef.current;

      try {
        const res = await fetch("/api/ai/grade-monologue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            language,
            topic: topicLabel,
            targetGrammar: resolvedGrammar,
            storyBeats: resolvedBeats,
            unlockedBoundary: unlockedBoundaries[language],
            audioBase64Wav: base64Wav,
            durationSec,
            uiLocale: locale,
          }),
        });
        if (controller.signal.aborted || !mountedRef.current) return;
        const rawText = await res.text();
        if (controller.signal.aborted || !mountedRef.current) return;
        let data: MonologueApiPayload = {};
        try {
          const parsed = JSON.parse(rawText) as unknown;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            data = parsed as typeof data;
          }
        } catch {
          data = {};
        }
        if (!res.ok || !data.transcript || !data.grading) {
          throw new Error(
            typeof data.error === "string" && data.error.trim()
              ? data.error.trim()
              : isPt
                ? "Não foi possível avaliar seu monólogo agora. Tente novamente."
                : "Unable to evaluate your monologue right now. Please try again."
          );
        }

        const finalResult: VoiceMonologueGradingResult = {
          transcript: data.transcript,
          grading: data.grading,
          pronunciationNote: data.pronunciationNote,
          naturalVersion: data.naturalVersion,
          suggestedVocab: Array.isArray(data.suggestedVocab) ? data.suggestedVocab : [],
          followUpQuestion: data.followUpQuestion,
          followUpQuestionTranslation: data.followUpQuestionTranslation,
        };
        setActivePromptTitle(topicLabel);
        setResult(finalResult);
        setLastSubmission(null);

        onSaveCompletedMonologue(
          {
            language,
            prompt: `${SPEAK_PROMPT_PREFIX}${topicLabel}`,
            essayText: finalResult.transcript,
            grading: finalResult.grading,
          },
          expectedUserId
        );
      } catch (err) {
        if (controller.signal.aborted || !mountedRef.current) return;
        setError(
          localizeClientError(err, locale, {
            en: "Could not grade your monologue right now. Tap Retry to try again.",
            pt: "Não foi possível corrigir seu monólogo agora. Toque em Tentar novamente.",
          })
        );
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        if (mountedRef.current && !controller.signal.aborted) {
          setSubmitting(false);
        }
      }
    },
    [
      isPt,
      language,
      locale,
      onSaveCompletedMonologue,
      resolvedBeats,
      resolvedGrammar,
      resolvedTitle,
      unlockedBoundaries,
    ]
  );

  const handleStopAndSubmit = useCallback(async () => {
    const handle = recorderRef.current;
    if (!handle) return;
    clearMainTimer();
    recorderRef.current = null;
    setRecState("idle");
    setSubmitting(true);
    setError(null);

    try {
      const { base64Wav, durationSec, audioBlob } = await handle.stop();
      if (!mountedRef.current) return;
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(audioBlob);
      audioUrlRef.current = url;
      setAudioUrl(url);
      setLastSubmission({ base64Wav, durationSec });
      await submitMonologueAudio(base64Wav, durationSec);
    } catch (err) {
      if (!mountedRef.current) return;
      setSubmitting(false);
      setError(
        localizeClientError(
          err,
          locale,
          {
            en: "Could not process your recording. Please try again.",
            pt: "Não foi possível processar sua gravação. Tente novamente.",
          },
          { isRecorder: true }
        )
      );
    }
  }, [clearMainTimer, locale, submitMonologueAudio]);

  const handleStartOrTogglePause = async () => {
    if (!aiAllowed || submitting || startingMic) return;

    if (recState === "recording" && recorderRef.current) {
      recorderRef.current.pause();
      clearMainTimer();
      setRecState("paused");
      return;
    }

    if (recState === "paused" && recorderRef.current) {
      recorderRef.current.resume();
      setRecState("recording");
      clearMainTimer();
      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        setRecordSeconds(secondsRef.current);
        if (secondsRef.current >= MAX_MONOLOGUE_SECONDS) {
          void handleStopAndSubmit();
        }
      }, 1000);
      return;
    }

    if (!isVoiceRecordingSupported()) {
      setError(
        isPt
          ? "A gravação pelo microfone não é suportada neste navegador."
          : "Microphone recording is not supported in this browser."
      );
      return;
    }

    setStartingMic(true);
    setError(null);
    stopSpeaking();
    setSpeakingTtsKey(null);
    try {
      const handle = await startVoiceRecording({
        onError: (err) => {
          clearMainTimer();
          if (recorderRef.current === handle) recorderRef.current = null;
          if (!mountedRef.current) return;
          setRecState("idle");
          setError(
            localizeClientError(
              err,
              locale,
              {
                en: "Recording failed. Please check microphone permissions.",
                pt: "Falha na gravação. Verifique as permissões do microfone.",
              },
              { isRecorder: true }
            )
          );
        },
      });
      if (!mountedRef.current) {
        handle.cancel();
        return;
      }
      recorderRef.current = handle;
      secondsRef.current = 0;
      setRecordSeconds(0);
      setRecState("recording");
      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        setRecordSeconds(secondsRef.current);
        if (secondsRef.current >= MAX_MONOLOGUE_SECONDS) {
          void handleStopAndSubmit();
        }
      }, 1000);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(
        localizeClientError(
          err,
          locale,
          {
            en: "Could not start the microphone. Check permissions and try again.",
            pt: "Não foi possível ativar o microfone. Verifique as permissões e tente novamente.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      if (mountedRef.current) setStartingMic(false);
    }
  };

  const handleRestartRecording = () => {
    clearMainTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    secondsRef.current = 0;
    setRecordSeconds(0);
    setRecState("idle");
    setError(null);
  };

  // Optional 1-shot examiner follow-up
  const submitFollowUpAudio = useCallback(
    async (base64Wav: string, durationSec: number) => {
      if (!result?.followUpQuestion) return;
      fuAbortRef.current?.abort();
      const controller = new AbortController();
      fuAbortRef.current = controller;
      setFuSubmitting(true);
      setFuError(null);

      try {
        const res = await fetch("/api/ai/grade-monologue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            language,
            topic: activePromptTitle || resolvedTitle,
            unlockedBoundary: unlockedBoundaries[language],
            audioBase64Wav: base64Wav,
            durationSec,
            followUpQuestion: result.followUpQuestion,
            priorTranscript: result.transcript,
            uiLocale: locale,
          }),
        });
        if (controller.signal.aborted || !mountedRef.current) return;
        const rawText = await res.text();
        if (controller.signal.aborted || !mountedRef.current) return;
        let data: MonologueApiPayload = {};
        try {
          const parsed = JSON.parse(rawText) as unknown;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            data = parsed as typeof data;
          }
        } catch {
          data = {};
        }
        if (!res.ok || !data.transcript || !data.grading) {
          throw new Error(
            typeof data.error === "string" && data.error.trim()
              ? data.error.trim()
              : isPt
                ? "Não foi possível avaliar sua resposta agora."
                : "Could not evaluate your follow-up reply right now."
          );
        }
        setFuResult({
          transcript: data.transcript,
          grading: data.grading,
          pronunciationNote: data.pronunciationNote,
          naturalVersion: data.naturalVersion,
          suggestedVocab: Array.isArray(data.suggestedVocab) ? data.suggestedVocab : [],
        });
        setFuLastSubmission(null);
      } catch (err) {
        if (controller.signal.aborted || !mountedRef.current) return;
        setFuError(
          localizeClientError(err, locale, {
            en: "Could not grade your follow-up reply right now.",
            pt: "Não foi possível corrigir sua resposta agora.",
          })
        );
      } finally {
        if (fuAbortRef.current === controller) fuAbortRef.current = null;
        if (mountedRef.current && !controller.signal.aborted) {
          setFuSubmitting(false);
        }
      }
    },
    [activePromptTitle, isPt, language, locale, resolvedTitle, result, unlockedBoundaries]
  );

  const handleStopFollowUp = useCallback(async () => {
    const handle = fuRecorderRef.current;
    if (!handle) return;
    clearFuTimer();
    fuRecorderRef.current = null;
    setFuRecState("idle");
    setFuSubmitting(true);
    setFuError(null);
    try {
      const { base64Wav, durationSec, audioBlob } = await handle.stop();
      if (!mountedRef.current) return;
      if (fuAudioUrlRef.current) URL.revokeObjectURL(fuAudioUrlRef.current);
      const url = URL.createObjectURL(audioBlob);
      fuAudioUrlRef.current = url;
      setFuAudioUrl(url);
      setFuLastSubmission({ base64Wav, durationSec });
      await submitFollowUpAudio(base64Wav, durationSec);
    } catch (err) {
      if (!mountedRef.current) return;
      setFuSubmitting(false);
      setFuError(
        localizeClientError(
          err,
          locale,
          {
            en: "Could not process your follow-up recording.",
            pt: "Não foi possível processar a gravação da resposta.",
          },
          { isRecorder: true }
        )
      );
    }
  }, [clearFuTimer, locale, submitFollowUpAudio]);

  const handleToggleFollowUpMic = async () => {
    if (!aiAllowed || fuSubmitting || fuStartingMic) return;
    if (fuRecState === "recording") {
      await handleStopFollowUp();
      return;
    }
    if (!isVoiceRecordingSupported()) {
      setFuError(
        isPt
          ? "A gravação pelo microfone não é suportada neste navegador."
          : "Microphone recording is not supported in this browser."
      );
      return;
    }
    setFuStartingMic(true);
    setFuError(null);
    stopSpeaking();
    setSpeakingTtsKey(null);
    try {
      const handle = await startVoiceRecording({
        onError: (err) => {
          clearFuTimer();
          if (fuRecorderRef.current === handle) fuRecorderRef.current = null;
          if (!mountedRef.current) return;
          setFuRecState("idle");
          setFuError(
            localizeClientError(
              err,
              locale,
              {
                en: "Recording failed. Please check microphone permissions.",
                pt: "Falha na gravação. Verifique as permissões do microfone.",
              },
              { isRecorder: true }
            )
          );
        },
      });
      if (!mountedRef.current) {
        handle.cancel();
        return;
      }
      fuRecorderRef.current = handle;
      fuSecondsRef.current = 0;
      setFuSeconds(0);
      setFuRecState("recording");
      fuTimerRef.current = setInterval(() => {
        fuSecondsRef.current += 1;
        setFuSeconds(fuSecondsRef.current);
        if (fuSecondsRef.current >= MAX_FOLLOWUP_SECONDS) {
          void handleStopFollowUp();
        }
      }, 1000);
    } catch (err) {
      if (!mountedRef.current) return;
      setFuError(
        localizeClientError(
          err,
          locale,
          {
            en: "Could not start the microphone.",
            pt: "Não foi possível ativar o microfone.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      if (mountedRef.current) setFuStartingMic(false);
    }
  };

  const handlePlayTts = (key: string, text: string) => {
    if (!isTtsSupported() || !text.trim()) return;
    if (speakingTtsKey === key) {
      stopSpeaking();
      setSpeakingTtsKey(null);
      return;
    }
    stopSpeaking();
    speakText(text, language, {
      onStart: () => setSpeakingTtsKey(key),
      onEnd: () => setSpeakingTtsKey(null),
    });
  };

  const handleToggleSaveVocab = (item: MonologueVocabSuggestion) => {
    const key = item.word.toLowerCase();
    const existingId = savedVocabMap[key];
    if (existingId) {
      removeCustomVocabItem(existingId);
      setSavedVocabMap((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      return;
    }
    const created = addCustomVocabItem({
      language,
      word: item.word,
      reading: item.reading,
      meaning: normalizeCardDefinition(item.meaning),
      contextSentence: item.exampleSentence || result?.transcript.slice(0, 180) || "",
      sourceTitle: activePromptTitle || resolvedTitle,
    });
    setSavedVocabMap((prev) => ({ ...prev, [key]: created.id }));
  };

  const handleCyclePrompt = () => {
    if (promptDeck.length <= 1) return;
    setPromptIdxByLang((prev) => ({
      ...prev,
      [language]: (prev[language] + 1) % promptDeck.length,
    }));
  };

  // ==================== FEEDBACK VIEW ====================
  if (result) {
    const allSuggestedVocab = [
      ...result.suggestedVocab,
      ...(fuResult?.suggestedVocab ?? []),
    ].filter((v, idx, arr) => arr.findIndex((x) => x.word.toLowerCase() === v.word.toLowerCase()) === idx);

    return (
      <div className="space-y-4">
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nook-border)] pb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--nook-accent)]">
                  {language}
                </span>
                {recordSeconds > 0 && (
                  <span className="text-[11px] text-[var(--nook-ink-muted)] tabular-nums">
                    {formatSeconds(recordSeconds)}
                  </span>
                )}
                <span className="text-[11px] text-[var(--nook-ink-subtle)]">
                  {isPt ? "Salvo no Arquivo" : "Saved to Archive"}
                </span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-[var(--nook-ink)]">
                {language === "JP" ? (
                  <RubyText text={activePromptTitle || resolvedTitle} studiedKanji={studiedKanji} showAll />
                ) : (
                  activePromptTitle || resolvedTitle
                )}
              </h3>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)]"
            >
              {isPt ? "Novo monólogo" : "New monologue"}
            </button>
          </div>

          {/* Purely in-session playback */}
          {audioUrl && (
            <div className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
              <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Sua gravação (reprodução apenas nesta sessão)"
                  : "Your recording (in-session playback only)"}
              </div>
              <audio controls src={audioUrl} className="h-9 w-full" preload="metadata" />
            </div>
          )}

          {/* Transcript with inline red/green corrections */}
          <AnnotatedEssayText
            essayText={result.transcript}
            corrections={result.grading.corrections}
            language={language}
            heading={
              isPt
                ? "Transcrição e correções inline"
                : "Your transcript and inline corrections"
            }
            framed
          />

          {/* Pronunciation & spoken delivery */}
          {result.pronunciationNote && (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              <span className="font-semibold text-[var(--nook-ink)]">
                {isPt ? "Pronúncia e ritmo:" : "Delivery and pronunciation:"}
              </span>{" "}
              {result.pronunciationNote}
            </div>
          )}

          {/* More natural spoken version + Listen */}
          {result.naturalVersion && (
            <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--nook-ink)]">
                  {isPt ? "Versão mais natural falada" : "More natural spoken version"}
                </span>
                {isTtsSupported() && (
                  <button
                    type="button"
                    onClick={() => handlePlayTts("natural", result.naturalVersion!)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                  >
                    {speakingTtsKey === "natural"
                      ? isPt
                        ? "Parar"
                        : "Stop"
                      : t.common.listen}
                  </button>
                )}
              </div>
              <p
                className={`text-xs text-[var(--nook-ink)] ${
                  language === "JP" ? "leading-[2]" : "leading-relaxed"
                }`}
              >
                {language === "JP" ? (
                  <RubyText text={result.naturalVersion} studiedKanji={studiedKanji} showAll />
                ) : (
                  result.naturalVersion
                )}
              </p>
            </div>
          )}

          {/* 1-tap Save to Study vocabulary */}
          {allSuggestedVocab.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--nook-ink)]">
                {isPt ? "Vocabulário útil para salvar no Estudar" : "Useful words to save to Study"}
              </div>
              <div className="flex flex-wrap gap-2">
                {allSuggestedVocab.map((v) => {
                  const key = v.word.toLowerCase();
                  const justSavedId = savedVocabMap[key];
                  const matchedExisting = !justSavedId
                    ? findMatchingStudyItem(allItems, language, v.word, v.reading)
                    : null;
                  const unitBadge = matchedExisting
                    ? unitCodeMap.get(matchedExisting.unitId)
                    : undefined;

                  if (matchedExisting) {
                    return (
                      <div
                        key={v.word}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1.5 text-xs text-[var(--nook-accent)]"
                      >
                        <span className="font-semibold">{v.word}</span>
                        <span className="text-[11px] opacity-85">
                          {isPt ? "Já no Estudar ✓" : "In Study ✓"}
                          {unitBadge ? ` (${unitBadge})` : ""}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={v.word}
                      type="button"
                      onClick={() => handleToggleSaveVocab(v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                        justSavedId
                          ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                          : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-accent-border)]"
                      }`}
                    >
                      <span className="font-semibold">
                        {justSavedId ? "✓" : "+"} {v.word}
                      </span>
                      <span className="text-[11px] text-[var(--nook-ink-muted)]">
                        {justSavedId ? (isPt ? "Salvo (Desfazer)" : "Saved (Undo)") : v.meaning}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Structured feedback card (reusing GradingFeedback) */}
          {renderFeedback(language, result.grading, result.transcript)}

          {/* Optional 1-shot DELF-style examiner follow-up */}
          {result.followUpQuestion && (
            <div className="space-y-3 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nook-accent)]">
                  {isPt
                    ? "Pergunta opcional do examinador (estilo DELF)"
                    : "Optional examiner follow-up (DELF style)"}
                </span>
                {isTtsSupported() && (
                  <button
                    type="button"
                    onClick={() => handlePlayTts("followup", result.followUpQuestion!)}
                    className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-accent)]"
                  >
                    {speakingTtsKey === "followup"
                      ? isPt
                        ? "Parar"
                        : "Stop"
                      : t.common.listen}
                  </button>
                )}
              </div>

              <p
                className={`text-sm font-medium text-[var(--nook-ink)] ${
                  language === "JP" ? "leading-[2]" : "leading-relaxed"
                }`}
              >
                {language === "JP" ? (
                  <RubyText text={result.followUpQuestion} studiedKanji={studiedKanji} showAll />
                ) : (
                  `« ${result.followUpQuestion} »`
                )}
              </p>

              {result.followUpQuestionTranslation && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowFollowUpTranslation((v) => !v)}
                    className="text-[11px] text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 hover:text-[var(--nook-ink)]"
                  >
                    {showFollowUpTranslation
                      ? isPt
                        ? "Ocultar tradução"
                        : "Hide translation"
                      : isPt
                        ? "Mostrar tradução"
                        : "Show translation"}
                  </button>
                  {showFollowUpTranslation && (
                    <p className="mt-1 text-xs text-[var(--nook-ink-muted)]">
                      {result.followUpQuestionTranslation}
                    </p>
                  )}
                </div>
              )}

              {!fuResult ? (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!aiAllowed || fuSubmitting || fuStartingMic}
                      onClick={() => void handleToggleFollowUpMic()}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-40 ${
                        fuRecState === "recording"
                          ? "bg-[var(--nook-danger)] text-white"
                          : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
                      }`}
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
                        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <line x1="12" y1="19" x2="12" y2="22" />
                      </svg>
                      {fuSubmitting
                        ? isPt
                          ? "Avaliando resposta..."
                          : "Grading reply..."
                        : fuRecState === "recording"
                          ? isPt
                            ? `Parar e enviar (${formatSeconds(fuSeconds)})`
                            : `Stop and submit (${formatSeconds(fuSeconds)})`
                          : isPt
                            ? "Gravar resposta curta (30 a 60s)"
                            : "Record a quick reply (30 to 60s)"}
                    </button>
                    {fuRecState === "recording" && (
                      <button
                        type="button"
                        onClick={() => {
                          clearFuTimer();
                          fuRecorderRef.current?.cancel();
                          fuRecorderRef.current = null;
                          setFuRecState("idle");
                          setFuSeconds(0);
                        }}
                        className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-2 text-xs text-[var(--nook-ink-muted)]"
                      >
                        {isPt ? "Cancelar" : "Cancel"}
                      </button>
                    )}
                  </div>
                  {fuError && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-surface)] px-3 py-2 text-xs text-[var(--nook-danger)]">
                      <span>{fuError}</span>
                      {fuLastSubmission && (
                        <button
                          type="button"
                          disabled={fuSubmitting}
                          onClick={() =>
                            void submitFollowUpAudio(
                              fuLastSubmission.base64Wav,
                              fuLastSubmission.durationSec
                            )
                          }
                          className="shrink-0 font-semibold underline"
                        >
                          {t.common.retry}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5">
                  {fuAudioUrl && (
                    <audio controls src={fuAudioUrl} className="h-8 w-full" preload="metadata" />
                  )}
                  <AnnotatedEssayText
                    essayText={fuResult.transcript}
                    corrections={fuResult.grading.corrections}
                    language={language}
                    heading={isPt ? "Sua resposta" : "Your follow-up reply"}
                    framed
                  />
                  <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    {fuResult.grading.naturalnessSummary}
                  </p>
                  {fuResult.pronunciationNote && (
                    <p className="text-xs text-[var(--nook-ink-muted)]">
                      <span className="font-semibold text-[var(--nook-ink)]">
                        {isPt ? "Pronúncia:" : "Delivery:"}
                      </span>{" "}
                      {fuResult.pronunciationNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== PROMPT & RECORD VIEW ====================
  const grammarBadge = shortGrammarTag(resolvedGrammar);

  return (
    <div className="space-y-4">
      {aiStatusLoaded && !aiAllowed && (
        <AiInviteNotice
          isSignedIn={isSignedIn}
          featureName={isPt ? "Prática de fala" : "Voice monologue"}
        />
      )}

      <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
        {/* Top bar: mode toggle + language toggle (Both mode) + Next prompt */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs">
            <button
              type="button"
              disabled={recState !== "idle" || submitting}
              onClick={() => setMode("prompt")}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 ${
                mode === "prompt"
                  ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {isPt ? "Tema guiado" : "Guided prompt"}
            </button>
            <button
              type="button"
              disabled={recState !== "idle" || submitting}
              onClick={() => setMode("free")}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 ${
                mode === "free"
                  ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {isPt ? "Tema livre" : "Free topic"}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isBothMode && (
              <div className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs">
                {(["FR", "JP"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    disabled={recState !== "idle" || submitting}
                    onClick={() => setSelectedLang(lang)}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 ${
                      language === lang
                        ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}

            {mode === "prompt" && promptDeck.length > 1 && (
              <button
                type="button"
                disabled={recState !== "idle" || submitting}
                onClick={handleCyclePrompt}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                {isPt ? "Outro tema" : "Next prompt"}
              </button>
            )}
          </div>
        </div>

        {/* Prompt content */}
        {mode === "free" ? (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--nook-ink)]">
              {isPt
                ? "Sobre o que você quer falar hoje? (opcional)"
                : "What do you want to talk about today? (optional)"}
            </label>
            <input
              type="text"
              maxLength={AI_INPUT_LIMITS.chatTopicChars}
              value={customTopic}
              disabled={recState !== "idle" || submitting}
              onChange={(e) => {
                const next = e.target.value.slice(0, AI_INPUT_LIMITS.chatTopicChars);
                setCustomTopic(next);
                customTopicWarning.notifyValueLength(next.length);
              }}
              onPaste={customTopicWarning.handlePaste}
              onKeyDown={customTopicWarning.handleKeyDown}
              placeholder={
                isPt
                  ? "Ex.: o que fiz esta semana, um vídeo que assisti, planos de viagem..."
                  : "e.g. my week so far, a video I watched, weekend plans..."
              }
              className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none disabled:opacity-50"
            />
            {customTopicWarning.reason && (
              <p className={INPUT_LIMIT_WARNING_CLASS}>
                {formatInputLimitWarning({
                  reason: customTopicWarning.reason,
                  maxChars: AI_INPUT_LIMITS.chatTopicChars,
                  isPt,
                })}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1">
              {grammarBadge && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--nook-accent)]">
                    {grammarBadge}
                  </span>
                </div>
              )}
              <h3 className="text-base font-semibold text-[var(--nook-ink)]">
                {language === "JP" && !isPt ? (
                  <RubyText text={resolvedTitle} studiedKanji={studiedKanji} showAll />
                ) : (
                  resolvedTitle
                )}
              </h3>
              {currentPrompt.targetGrammar && (
                <p className="text-xs text-[var(--nook-ink-muted)]">
                  {currentPrompt.targetGrammar}
                </p>
              )}
            </div>

            {resolvedBeats.length > 0 && (
              <ul className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3 text-xs leading-relaxed text-[var(--nook-ink)]">
                {resolvedBeats.map((beat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nook-accent)]"
                    />
                    <span>{beat}</span>
                  </li>
                ))}
              </ul>
            )}

            {resolvedUsefulWords.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {resolvedUsefulWords.map((w, idx) => (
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

        {/* Uninterrupted voice recorder dock */}
        <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div
                className={`text-xl font-bold tabular-nums tracking-tight ${
                  recState === "recording"
                    ? "text-[var(--nook-danger)]"
                    : recState === "paused"
                      ? "text-[var(--nook-warn)]"
                      : "text-[var(--nook-ink)]"
                }`}
              >
                {formatSeconds(recordSeconds)}
                {recState === "paused" && (
                  <span className="ml-2 text-xs font-medium text-[var(--nook-warn)]">
                    {isPt ? "pausado" : "paused"}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11.5px] text-[var(--nook-ink-subtle)]">
                {submitting
                  ? isPt
                    ? "Transcrevendo e preparando suas correções..."
                    : "Transcribing and preparing your feedback..."
                  : recState === "recording"
                    ? isPt
                      ? "Fale sem pressa. Pause quando quiser pensar."
                      : "Speak freely. Pause anytime to gather your thoughts."
                    : recState === "paused"
                      ? isPt
                        ? "Toque no microfone para continuar ou envie agora."
                        : "Tap the mic to keep going or submit now."
                      : isPt
                        ? "Gravação única de 45s a 3 min. Só a transcrição é salva."
                        : "One recording from 45s to 3 min. Only the transcript is saved."}
              </p>
            </div>

            <button
              type="button"
              disabled={!aiAllowed || submitting || startingMic}
              onClick={() => void handleStartOrTogglePause()}
              aria-label={
                recState === "recording"
                  ? isPt
                    ? "Pausar gravação"
                    : "Pause recording"
                  : recState === "paused"
                    ? isPt
                      ? "Retomar gravação"
                      : "Resume recording"
                    : isPt
                      ? "Começar a gravar"
                      : "Start recording"
              }
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm transition-all active:scale-95 disabled:opacity-40 ${
                recState === "recording"
                  ? "bg-[var(--nook-danger)] text-white ring-4 ring-[var(--nook-danger)]/25"
                  : recState === "paused"
                    ? "bg-[var(--nook-warn)] text-[var(--nook-accent-ink)]"
                    : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] hover:opacity-95"
              }`}
            >
              {recState === "recording" ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              )}
            </button>
          </div>

          {recState !== "idle" && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-3">
              <button
                type="button"
                disabled={submitting}
                onClick={handleRestartRecording}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                {isPt ? "Recomeçar" : "Restart"}
              </button>
              <button
                type="button"
                disabled={submitting || recordSeconds < 2}
                onClick={() => void handleStopAndSubmit()}
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-95 disabled:opacity-40"
              >
                {isPt ? "Finalizar e corrigir" : "Finish and get feedback"}
              </button>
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
              <span>{error}</span>
              {lastSubmission && aiAllowed && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    void submitMonologueAudio(lastSubmission.base64Wav, lastSubmission.durationSec)
                  }
                  className="shrink-0 font-semibold underline decoration-dotted underline-offset-2"
                >
                  {submitting ? t.common.checking : t.common.retry}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
