"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { isCounterClozeItem } from "@/data/jp-counters";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { useMessages } from "@/i18n/useMessages";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { extractAskLessonPills } from "@/lib/ask-lesson-links";
import { formatAskLogTitle } from "@/lib/ask-logs";
import { parseStudyThreadKey } from "@/lib/ask-threads";
import {
  isVoiceRecordingSupported,
  localizeClientError,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import {
  inferExerciseVariantForMessages,
  resolveExerciseVariant,
} from "@/lib/exercise-variants";
import {
  mapKoreaderCardToStudyItem,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import { stripInlineRuby } from "@/lib/reading-progress";
import { stripStrayIntrawordAsterisks } from "@/lib/typography";
import type {
  AskLogEntry,
  ClozePayload,
  CurriculumUnit,
  KanjiPayload,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  ReviewState,
  SpeakPayload,
  StudyItem,
  TransformPayload,
  VocabPayload,
} from "@/types/nook";

const MAX_ASK_VOICE_SECONDS = 30;
const DEFAULT_MOBILE_HEIGHT_DVH = 84;
const COMPACT_MOBILE_HEIGHT_DVH = 56;
const MIN_MOBILE_HEIGHT_DVH = 30;
const MAX_MOBILE_HEIGHT_DVH = 88;
const DISMISS_MOBILE_HEIGHT_DVH = 22;

function getActiveFullscreenElement(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  const el = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
  return el instanceof HTMLElement ? el : null;
}

interface HistoryOriginContext {
  badge: string;
  meta: string;
  summary: string;
  detailCue?: string;
  detailPrimary?: string;
  detailCloze?: { before: string; blank: string; after: string };
  detailSecondary?: string;
  detailOptions?: Array<{ text: string; correct: boolean }>;
  href?: string;
  isJp?: boolean;
}

function resolveHistoryOriginContext(params: {
  entry: AskLogEntry;
  allItems: StudyItem[];
  koreaderCards: KoreaderClientCard[];
  reviewStates: Record<string, ReviewState>;
  units: CurriculumUnit[];
  exerciseLabels: Record<StudyItem["exerciseType"], string>;
  isPt: boolean;
}): HistoryOriginContext | null {
  const { entry, allItems, koreaderCards, reviewStates, units, exerciseLabels, isPt } = params;
  const threadKey = entry.threadKey ?? "";

  const parsedStudyKey = parseStudyThreadKey(threadKey);
  if (parsedStudyKey) {
    const matchedKoreader = koreaderCards.find((c) => c.external_id === parsedStudyKey.itemId);
    const baseItem =
      allItems.find((candidate) => candidate.id === parsedStudyKey.itemId) ??
      (parsedStudyKey.variantSlot !== null
        ? allItems.find(
            (candidate) =>
              candidate.id === `${parsedStudyKey.itemId}:v${parsedStudyKey.variantSlot}`
          )
        : undefined) ??
      (matchedKoreader ? mapKoreaderCardToStudyItem(matchedKoreader, isPt ? "pt" : "en") : undefined);
    if (baseItem) {
      const explicitSlot =
        baseItem.id === parsedStudyKey.itemId ? parsedStudyKey.variantSlot : null;
      const item =
        explicitSlot !== null
          ? resolveExerciseVariant(baseItem, undefined, explicitSlot)
          : inferExerciseVariantForMessages(
              baseItem,
              entry.messages,
              reviewStates[baseItem.id]
            );
      const unit = units.find((u) => u.id === item.unitId);
      const unitMeta = item.koreaderMeta
        ? `${item.koreaderMeta.bcp47.toUpperCase()} Kindle`
        : unit
          ? `${item.language} ${unit.code}`
          : item.language;
      const isJp = item.koreaderMeta
        ? item.koreaderMeta.bcp47.toLowerCase().startsWith("ja")
        : item.language === "JP";
      const badge = isCounterClozeItem(item.id)
        ? exerciseLabels.cloze
        : exerciseLabels[item.exerciseType];

      if (item.payload && typeof item.payload === "object") {
        switch (item.exerciseType) {
          case "vocab":
          case "kanji_read": {
            const p = item.payload as Partial<VocabPayload>;
            const overrides =
              !isCounterClozeItem(item.id) && Object.hasOwn(reviewStates, baseItem.id)
                ? reviewStates[baseItem.id]?.customOverrides
                : undefined;
            const baseWord = typeof p.word === "string" ? p.word : "";
            const baseReading = typeof p.reading === "string" ? p.reading : "";
            const baseMeaning =
              item.koreaderMeta?.nativeDefinition?.trim() ||
              (typeof p.meaning === "string" ? p.meaning : "");
            const overrideFront = overrides?.front?.trim();
            const overrideMeaning = overrides?.meaning?.trim();
            const frontChanged = Boolean(overrideFront && overrideFront !== baseWord.trim());
            const word = overrideFront || baseWord;
            const reading = frontChanged ? "" : baseReading;
            const meaning = overrideMeaning || baseMeaning;
            const exampleSentence =
              typeof p.exampleSentence === "string" && p.exampleSentence
                ? p.exampleSentence
                : undefined;
            const head = reading && reading !== word ? `${word} (${reading})` : word;
            return {
              badge,
              meta: unitMeta,
              summary: head || entry.contextLabel,
              detailPrimary: meaning || undefined,
              detailSecondary: exampleSentence,
              isJp,
            };
          }
          case "kanji": {
            const p = item.payload as Partial<KanjiPayload>;
            const promptKana = typeof p.promptKana === "string" ? p.promptKana : "";
            const cleanReading = promptKana.replace(/[\[\]]/g, "").trim();
            const fullWord = typeof p.fullWord === "string" ? p.fullWord : "";
            const targetKanji = typeof p.targetKanji === "string" ? p.targetKanji : "";
            const promptMeaning = typeof p.promptMeaning === "string" ? p.promptMeaning : "";
            const baseWord = fullWord || targetKanji;
            const head =
              cleanReading && cleanReading !== baseWord
                ? baseWord
                  ? `${baseWord} (${cleanReading})`
                  : cleanReading
                : baseWord;
            return {
              badge,
              meta: unitMeta,
              summary: head || entry.contextLabel,
              detailPrimary: promptMeaning || undefined,
              detailSecondary: targetKanji
                ? isPt
                  ? `Escrever ${targetKanji}`
                  : `Write ${targetKanji}`
                : undefined,
              isJp,
            };
          }
          case "cloze": {
            const p = item.payload as Partial<ClozePayload>;
            const before = typeof p.before === "string" ? p.before : "";
            const after = typeof p.after === "string" ? p.after : "";
            const blank = typeof p.baseVerb === "string" && p.baseVerb ? p.baseVerb : "___";
            const answerDisplay = typeof p.answerDisplay === "string" ? p.answerDisplay : "";
            const hasSentence = Boolean(before || after || (typeof p.baseVerb === "string" && p.baseVerb));
            const sentence = `${before}[ ${blank} ]${after}`;
            return {
              badge,
              meta: unitMeta,
              summary: hasSentence ? sentence : entry.contextLabel,
              detailCloze: hasSentence ? { before, blank, after } : undefined,
              detailSecondary: answerDisplay
                ? isPt
                  ? `Resposta: ${answerDisplay}`
                  : `Answer: ${answerDisplay}`
                : undefined,
              isJp,
            };
          }
          case "transform": {
            const p = item.payload as Partial<TransformPayload>;
            const sourceSentence = typeof p.sourceSentence === "string" ? p.sourceSentence : "";
            const cue = typeof p.cue === "string" && p.cue ? p.cue : undefined;
            const sampleAnswer = typeof p.sampleAnswer === "string" ? p.sampleAnswer : "";
            return {
              badge,
              meta: unitMeta,
              summary: sourceSentence || entry.contextLabel,
              detailCue: cue,
              detailPrimary: sourceSentence || undefined,
              detailSecondary: sampleAnswer
                ? isPt
                  ? `Modelo: ${sampleAnswer}`
                  : `Sample: ${sampleAnswer}`
                : undefined,
              isJp,
            };
          }
          case "produce": {
            const p = item.payload as Partial<ProducePayload>;
            const cue = typeof p.cue === "string" ? p.cue : "";
            const sampleAnswer = typeof p.sampleAnswer === "string" ? p.sampleAnswer : "";
            return {
              badge,
              meta: unitMeta,
              summary: cue || entry.contextLabel,
              detailPrimary: cue || undefined,
              detailSecondary: sampleAnswer
                ? isPt
                  ? `Modelo: ${sampleAnswer}`
                  : `Sample: ${sampleAnswer}`
                : undefined,
              isJp,
            };
          }
          case "nuance": {
            const p = item.payload as Partial<NuancePayload>;
            const prompt = typeof p.prompt === "string" ? p.prompt : "";
            const detailOptions = Array.isArray(p.options)
              ? p.options
                  .filter(
                    (o): o is NonNullable<NuancePayload["options"][number]> =>
                      Boolean(o && typeof o === "object" && typeof o.text === "string")
                  )
                  .map((o) => ({ text: o.text, correct: Boolean(o.correct) }))
              : undefined;
            return {
              badge,
              meta: unitMeta,
              summary: prompt || entry.contextLabel,
              detailPrimary: prompt || undefined,
              detailOptions: detailOptions && detailOptions.length > 0 ? detailOptions : undefined,
              isJp,
            };
          }
          case "speak": {
            const p = item.payload as Partial<SpeakPayload>;
            const targetText = typeof p.targetText === "string" ? p.targetText : "";
            return {
              badge,
              meta: unitMeta,
              summary: targetText || entry.contextLabel,
              detailPrimary: targetText || undefined,
              isJp,
            };
          }
          case "listen": {
            const p = item.payload as Partial<ListenPayload>;
            const variants = Array.isArray(p.variants) ? p.variants : [];
            let selected =
              explicitSlot !== null &&
              explicitSlot >= 0 &&
              variants[explicitSlot] &&
              typeof variants[explicitSlot] === "object"
                ? variants[explicitSlot]
                : undefined;
            if (!selected && Array.isArray(entry.messages) && entry.messages.length > 0) {
              const msgCorpus = entry.messages
                .map((m) => (typeof m.text === "string" ? m.text : ""))
                .join("\n")
                .toLowerCase();
              let bestScore = 0;
              for (const candidate of variants) {
                if (!candidate || typeof candidate !== "object") continue;
                let score = 0;
                const checks = [
                  candidate.question,
                  candidate.transcript,
                  candidate.audioText,
                  candidate.correctAnswer,
                  candidate.english,
                ];
                for (const rawField of checks) {
                  if (typeof rawField !== "string") continue;
                  const cleanField = (isJp ? stripInlineRuby(rawField) : rawField)
                    .trim()
                    .toLowerCase();
                  if (cleanField.length >= 4 && msgCorpus.includes(cleanField)) {
                    score += cleanField.length;
                  }
                }
                if (score > bestScore) {
                  bestScore = score;
                  selected = candidate;
                }
              }
            }
            if (!selected && variants.length > 0) {
              const repIdx = reviewStates[baseItem.id]?.fsrsCard?.reps ?? 0;
              const slotIdx =
                typeof repIdx === "number" && Number.isFinite(repIdx)
                  ? Math.abs(Math.floor(repIdx)) % variants.length
                  : 0;
              const repCandidate = variants[slotIdx];
              selected =
                repCandidate && typeof repCandidate === "object"
                  ? repCandidate
                  : variants.find((v) => Boolean(v && typeof v === "object"));
            }
            const rawQuestion = typeof selected?.question === "string" ? selected.question : "";
            const rawTranscript =
              typeof selected?.transcript === "string" ? selected.transcript : undefined;
            const summaryQuestion = rawQuestion
              ? isJp
                ? stripInlineRuby(rawQuestion)
                : rawQuestion
              : entry.contextLabel;
            return {
              badge,
              meta: unitMeta,
              summary: summaryQuestion,
              detailPrimary: rawQuestion || undefined,
              detailSecondary: rawTranscript,
              isJp,
            };
          }
          case "reading": {
            const p = item.payload as Partial<ReadingPayload>;
            const instruction = typeof p.instruction === "string" ? p.instruction : "";
            const translation = typeof p.translation === "string" ? p.translation : undefined;
            return {
              badge,
              meta: unitMeta,
              summary: instruction || entry.contextLabel,
              detailPrimary: instruction || undefined,
              detailSecondary: translation || undefined,
              isJp,
            };
          }
        }
      }
    }
  }

  const label = entry.contextLabel.trim();
  if (!label) return null;
  const lowerKey = threadKey.toLowerCase();

  let href: string | undefined;
  if (threadKey.startsWith("lesson:")) {
    const rest = threadKey.slice("lesson:".length);
    const parts = rest.split(":");
    const unitId = parts[0];
    const defiIdx = parts[1];
    if (unitId) {
      href =
        defiIdx !== undefined && /^\d+$/.test(defiIdx)
          ? `/lessons/${encodeURIComponent(unitId)}?lesson=${defiIdx}`
          : `/lessons/${encodeURIComponent(unitId)}`;
    }
  } else if (lowerKey.startsWith("desk:essays")) {
    href = "/desk?tab=essays";
  } else if (lowerKey.startsWith("desk:read")) {
    href = "/desk?tab=read";
  } else if (lowerKey.startsWith("desk:watch")) {
    href = "/desk?tab=watch";
  } else if (lowerKey.startsWith("desk:chat")) {
    href = "/desk?tab=chat";
  }

  const badge =
    lowerKey.startsWith("study:") || lowerKey.startsWith("practice:")
      ? isPt
        ? "Estudo"
        : "Study"
      : lowerKey.startsWith("desk:essays") || lowerKey.startsWith("/essays")
        ? isPt
          ? "Redação"
          : "Essay"
        : lowerKey.startsWith("desk:read")
          ? isPt
            ? "História"
            : "Story"
          : lowerKey.startsWith("desk:watch")
            ? isPt
              ? "Vídeo"
              : "Watch"
            : lowerKey.startsWith("desk:chat") || lowerKey.startsWith("/chat")
              ? isPt
                ? "Conversa"
                : "Chat"
              : lowerKey.startsWith("lesson:") || lowerKey.startsWith("/lessons")
                ? isPt
                  ? "Lição"
                  : "Lesson"
                : lowerKey.includes("essay")
                  ? isPt
                    ? "Redação"
                    : "Essay"
                  : lowerKey.includes("read") || lowerKey.includes("story")
                    ? isPt
                      ? "História"
                      : "Story"
                    : lowerKey.includes("watch") || lowerKey.includes("video")
                      ? isPt
                        ? "Vídeo"
                        : "Watch"
                      : lowerKey.includes("chat")
                        ? isPt
                          ? "Conversa"
                          : "Chat"
                        : lowerKey.includes("lesson")
                          ? isPt
                            ? "Lição"
                            : "Lesson"
                          : isPt
                            ? "Contexto"
                            : "Context";
  return {
    badge,
    meta: entry.language !== "ALL" ? entry.language : "",
    summary: label,
    href,
  };
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.min(MAX_ASK_VOICE_SECONDS, Math.floor(seconds)));
  return `0:${String(clamped).padStart(2, "0")}`;
}

const ASK_TRAILING_KANA_PAREN_RE = /^\s*[（(][\u3041-\u3096ー]+(?:\s*[,、/・]\s*|\s*[）)])/;
const ASK_PURE_JP_TOKEN_RE = /^[\u3040-\u30FF\u4E00-\u9FFF々ー]+$/;

export function createAskInlineMdRe(): RegExp {
  return /\*\*\*([^*\n]+?)\*\*\*|\*\*((?:[^*\n]*(?:\*[^*\s\n](?:[^*\n]*?[^*\s\n])?\*[^*\n]*)+|(?:(?!\*\*)[^\n])+?))\*\*|`([^`\n]+?)`|\*([^*\s\n](?:[^*\n]*?[^*\s\n])?)\*/g;
}

function AskInlineFormatted({ text, depth = 0 }: { text: string; depth?: number }) {
  const cleanText = depth === 0 ? stripStrayIntrawordAsterisks(text) : text;
  const inlineMdRe = createAskInlineMdRe();
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineMdRe.exec(cleanText)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(
        <RubyText key={`t-${lastIdx}`} text={cleanText.slice(lastIdx, match.index)} showAll />
      );
    }
    const afterToken = cleanText.slice(match.index + match[0].length);
    const hasTrailingReading = ASK_TRAILING_KANA_PAREN_RE.test(afterToken);
    const renderLeaf = (content: string) =>
      hasTrailingReading && ASK_PURE_JP_TOKEN_RE.test(content.trim()) ? (
        content
      ) : (
        <RubyText text={content} showAll />
      );

    if (match[1] !== undefined) {
      nodes.push(
        <strong key={`bi-${match.index}`} className="font-semibold text-[var(--nook-ink)]">
          <em className="italic">{renderLeaf(match[1])}</em>
        </strong>
      );
    } else if (match[2] !== undefined) {
      const skipNestedRuby = hasTrailingReading && ASK_PURE_JP_TOKEN_RE.test(match[2].trim());
      nodes.push(
        <strong key={`b-${match.index}`} className="font-semibold text-[var(--nook-ink)]">
          {skipNestedRuby ? (
            match[2]
          ) : depth < 3 ? (
            <AskInlineFormatted text={match[2]} depth={depth + 1} />
          ) : (
            renderLeaf(match[2])
          )}
        </strong>
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <code
          key={`c-${match.index}`}
          className="rounded bg-[var(--nook-surface-2)] px-1 py-0.5 font-mono text-[0.92em] text-[var(--nook-ink)]"
        >
          {renderLeaf(match[3])}
        </code>
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <em
          key={`i-${match.index}`}
          className={depth > 0 ? "italic" : "italic text-[var(--nook-ink-muted)]"}
        >
          {renderLeaf(match[4])}
        </em>
      );
    }
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < cleanText.length) {
    nodes.push(<RubyText key={`t-${lastIdx}`} text={cleanText.slice(lastIdx)} showAll />);
  }

  return <>{nodes}</>;
}

function AskFormattedText({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) continue;

    // Markdown table separator rows (|---|:---:|) and horizontal rules (---, ***, ___) carry no text
    if (
      /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(trimmed) ||
      /^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)
    ) {
      continue;
    }

    // Markdown table row (| a | b |): render cells side by side instead of raw pipes
    if (trimmed.length > 1 && trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((cell) => cell.trim())
        .filter(Boolean);
      if (cells.length > 0) {
        blocks.push(
          <div key={`tr-${i}`} className="flex flex-wrap gap-x-3 gap-y-0.5 leading-relaxed">
            {cells.map((cell, cellIdx) => (
              <span
                key={cellIdx}
                className={cellIdx === 0 ? "font-medium text-[var(--nook-ink)]" : ""}
              >
                <AskInlineFormatted text={cell} />
              </span>
            ))}
          </div>
        );
      }
      continue;
    }

    // Markdown blockquote (> text)
    const quoteMatch = /^>\s?(.*)$/.exec(trimmed);
    if (quoteMatch) {
      if (quoteMatch[1].trim()) {
        blocks.push(
          <p
            key={`q-${i}`}
            className="border-l-2 border-[var(--nook-border)] pl-2.5 leading-relaxed"
          >
            <AskInlineFormatted text={quoteMatch[1].trim()} />
          </p>
        );
      }
      continue;
    }

    // Markdown heading (#, ##, ###, ####)
    const headingMatch = /^#{1,4}\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push(
        <div
          key={`h-${i}`}
          className="pt-2 text-[13px] font-semibold text-[var(--nook-ink)] first:pt-0 sm:text-sm"
        >
          <AskInlineFormatted text={headingMatch[1].trim()} />
        </div>
      );
      continue;
    }

    // Bullet list item (* or -, including nested indented items)
    const bulletMatch = /^(\s*)[*-]\s+(.+)$/.exec(raw);
    if (bulletMatch) {
      const indentSpaces = bulletMatch[1].replace(/\t/g, "  ").length;
      const isNested = indentSpaces >= 2;
      blocks.push(
        <div
          key={`li-${i}`}
          className={`flex items-start gap-2 leading-relaxed ${isNested ? "pl-3.5" : ""}`}
        >
          <span
            aria-hidden="true"
            className={`mt-[0.58em] shrink-0 rounded-full ${
              isNested
                ? "h-1 w-1 border border-[var(--nook-ink-muted)]"
                : "h-1.5 w-1.5 bg-[var(--nook-ink-muted)]"
            }`}
          />
          <span className="min-w-0 flex-1">
            <AskInlineFormatted text={bulletMatch[2].trim()} />
          </span>
        </div>
      );
      continue;
    }

    // Numbered list item (1. ...)
    const numMatch = /^(\s*)(\d+)\.\s+(.+)$/.exec(raw);
    if (numMatch) {
      const indentSpaces = numMatch[1].replace(/\t/g, "  ").length;
      const isNested = indentSpaces >= 2;
      blocks.push(
        <div
          key={`ol-${i}`}
          className={`flex items-start gap-1.5 leading-relaxed ${isNested ? "pl-3.5" : ""}`}
        >
          <span className="shrink-0 tabular-nums font-medium text-[var(--nook-ink-muted)]">
            {numMatch[2]}.
          </span>
          <span className="min-w-0 flex-1">
            <AskInlineFormatted text={numMatch[3].trim()} />
          </span>
        </div>
      );
      continue;
    }

    // Regular paragraph line
    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed">
        <AskInlineFormatted text={trimmed} />
      </p>
    );
  }

  return <div className="space-y-1.5">{blocks}</div>;
}

function formatLogDate(iso: string, isPt: boolean): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return isPt ? "Hoje" : "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate()
  ) {
    return isPt ? "Ontem" : "Yesterday";
  }
  return d.toLocaleDateString(isPt ? "pt-BR" : "en-US", {
    month: "short",
    day: "numeric",
  });
}

export function AskDrawer() {
  const router = useRouter();
  const {
    askOpen,
    closeAsk,
    pageContext,
    messages,
    loading,
    error,
    errorKind,
    canRetry,
    sendQuestion,
    sendVoiceQuestion,
    retryLastQuestion,
    queueFailedQuestionForOnline,
    flushPendingOfflineAskQueue,
    askLogs,
    activeLogEntry,
    hasMoreOlderLogs,
    loadingOlderLogs,
    loadOlderLogs,
    toggleStarLog,
    renameLog,
    deleteLog,
    markLogAsUnread,
    markLogAsRead,
    openLogEntry,
    startNewChat,
    draft,
    setDraft,
    quotedText,
    setQuotedText,
    pendingFocusMessageId,
    clearPendingFocusMessageId,
    setViewingLogs,
    beginVoiceEncode,
    endVoiceEncode,
    unreadLogIds,
    inFlightLogIds,
    pendingOfflineLogIds,
  } = useAsk();
  const { state, units, allItems, koreaderCards } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const unreadLogIdSet = useMemo(() => new Set(unreadLogIds), [unreadLogIds]);
  const inFlightLogIdSet = useMemo(() => new Set(inFlightLogIds), [inFlightLogIds]);
  const pendingOfflineLogIdSet = useMemo(
    () => new Set(pendingOfflineLogIds),
    [pendingOfflineLogIds]
  );
  const hasOtherUnreadHistoryLog = useMemo(
    () => unreadLogIds.some((id) => id !== activeLogEntry?.id),
    [activeLogEntry?.id, unreadLogIds]
  );
  const hasOtherInFlightHistoryLog = useMemo(
    () => inFlightLogIds.some((id) => id !== activeLogEntry?.id),
    [activeLogEntry?.id, inFlightLogIds]
  );

  const [showLogs, setShowLogs] = useState(false);
  const [logTab, setLogTab] = useState<"recent" | "saved">("recent");
  const [logSearch, setLogSearch] = useState("");
  const [menuLogId, setMenuLogId] = useState<string | null>(null);
  const [renamingLogId, setRenamingLogId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [openedHistoryLogId, setOpenedHistoryLogId] = useState<string | null>(null);
  const [historyContextExpanded, setHistoryContextExpanded] = useState(false);
  const [recording, setRecording] = useState(false);

  const isViewingHistoryLog = Boolean(
    openedHistoryLogId && activeLogEntry && activeLogEntry.id === openedHistoryLogId
  );

  const isCrossOriginActiveLog = Boolean(
    activeLogEntry &&
      activeLogEntry.threadKey &&
      pageContext.threadKey &&
      activeLogEntry.threadKey !== pageContext.threadKey
  );

  const historyOriginContext = useMemo(() => {
    if ((!isViewingHistoryLog && !isCrossOriginActiveLog) || !activeLogEntry) {
      return null;
    }
    return resolveHistoryOriginContext({
      entry: activeLogEntry,
      allItems,
      koreaderCards,
      reviewStates: state.reviewStates,
      units,
      exerciseLabels: t.exerciseTypes,
      isPt,
    });
  }, [
    activeLogEntry,
    allItems,
    isCrossOriginActiveLog,
    isPt,
    isViewingHistoryLog,
    koreaderCards,
    state.reviewStates,
    t.exerciseTypes,
    units,
  ]);
  const historyOriginHasDetails = Boolean(
    historyOriginContext &&
      (historyOriginContext.detailCue ||
        historyOriginContext.detailPrimary ||
        historyOriginContext.detailCloze ||
        historyOriginContext.detailSecondary ||
        (historyOriginContext.detailOptions &&
          historyOriginContext.detailOptions.length > 0))
  );
  const [recordingSec, setRecordingSec] = useState(0);
  const [encodingAudio, setEncodingAudio] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [mobileHeightDvh, setMobileHeightDvh] = useState(DEFAULT_MOBILE_HEIGHT_DVH);
  const [draggingSheet, setDraggingSheet] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const drawerPanelRef = useRef<HTMLElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const recordStartRef = useRef<number>(0);
  const autoStoppingRef = useRef(false);
  const mobileHeightRef = useRef(DEFAULT_MOBILE_HEIGHT_DVH);
  const sheetDragRef = useRef<{
    pointerId: number;
    startY: number;
    startHeightPx: number;
    viewportH: number;
    lastY: number;
    lastTime: number;
    velocityY: number;
    startedOnHandle: boolean;
  } | null>(null);
  const limitWarning = useInputLimitWarning(AI_INPUT_LIMITS.askQuestionChars);
  const clearLimitWarning = limitWarning.clear;

  const [startingMic, setStartingMic] = useState(false);
  const startingMicRef = useRef(false);
  const stoppingRef = useRef(false);
  const recordingGenRef = useRef(0);
  const committedVoiceGenRef = useRef(0);
  const [fullscreenHost, setFullscreenHost] = useState<HTMLElement | null>(null);
  const askOpenRef = useRef(askOpen);
  const mountedRef = useRef(true);
  useEffect(() => {
    askOpenRef.current = askOpen;
  }, [askOpen]);
  useEffect(() => {
    setViewingLogs(askOpen && showLogs);
  }, [askOpen, setViewingLogs, showLogs]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const syncFullscreenHost = () => {
      setFullscreenHost(getActiveFullscreenElement());
    };
    syncFullscreenHost();
    document.addEventListener("fullscreenchange", syncFullscreenHost);
    document.addEventListener("webkitfullscreenchange", syncFullscreenHost);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreenHost);
      document.removeEventListener("webkitfullscreenchange", syncFullscreenHost);
    };
  }, [askOpen]);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const cancelActiveRecording = useCallback((options?: { cancelCommitted?: boolean }) => {
    recordingGenRef.current += 1;
    if (options?.cancelCommitted) {
      committedVoiceGenRef.current += 1;
    }
    if (recorderRef.current) {
      const handle = recorderRef.current;
      recorderRef.current = null;
      handle.cancel();
    }
    autoStoppingRef.current = false;
    stoppingRef.current = false;
    startingMicRef.current = false;
    setStartingMic(false);
    setRecording(false);
    setRecordingSec(0);
    setEncodingAudio(false);
  }, []);

  const stopAndSendRecording = useCallback(async () => {
    const handle = recorderRef.current;
    if (!handle || autoStoppingRef.current || stoppingRef.current) return;
    // Detach recorderRef immediately so closing the drawer while WAV is encoding
    // does not cancel this already-committed voice question.
    recorderRef.current = null;
    const gen = recordingGenRef.current;
    const commitGen = ++committedVoiceGenRef.current;
    const {
      token: encodeToken,
      threadKey: capturedThreadKey,
      quote: capturedQuote,
    } = beginVoiceEncode();
    autoStoppingRef.current = true;
    stoppingRef.current = true;
    setRecording(false);
    setRecordingSec(0);
    setEncodingAudio(true);
    setMicError(null);
    let base64Wav: string;
    try {
      const result = await handle.stop();
      base64Wav = result.base64Wav;
    } catch (err) {
      endVoiceEncode(encodeToken);
      if (recordingGenRef.current === gen) {
        autoStoppingRef.current = false;
        stoppingRef.current = false;
      }
      if (!mountedRef.current || !askOpenRef.current || recordingGenRef.current !== gen) return;
      setEncodingAudio(false);
      setMicError(
        localizeClientError(
          err,
          isPt ? "pt" : "en",
          {
            en: "Could not capture audio. Please try again.",
            pt: "Não foi possível gravar o áudio. Tente novamente.",
          },
          { isRecorder: true }
        )
      );
      return;
    }
    if (recordingGenRef.current === gen) {
      autoStoppingRef.current = false;
      stoppingRef.current = false;
    }
    if (mountedRef.current) {
      setEncodingAudio(false);
    }
    if (!mountedRef.current || committedVoiceGenRef.current !== commitGen) {
      endVoiceEncode(encodeToken);
      return;
    }
    // Invoke sendVoiceQuestion before endVoiceEncode so AskProvider's inFlightRecordsRef
    // registers the request synchronously with zero gap.
    const sendPromise = sendVoiceQuestion(base64Wav, capturedQuote, capturedThreadKey);
    endVoiceEncode(encodeToken);
    await sendPromise;
  }, [beginVoiceEncode, endVoiceEncode, isPt, sendVoiceQuestion]);

  const startRecording = useCallback(async () => {
    if (loading || recording || encodingAudio || startingMicRef.current || stoppingRef.current) {
      return;
    }
    clearLimitWarning();
    setMicError(null);
    if (!isVoiceRecordingSupported()) {
      setMicError(
        isPt
          ? "Gravação pelo microfone não é suportada neste navegador."
          : "Microphone recording is not supported in this browser."
      );
      return;
    }
    const gen = ++recordingGenRef.current;
    startingMicRef.current = true;
    setStartingMic(true);
    try {
      const handle = await startVoiceRecording({
        onError: (err) => {
          if (recordingGenRef.current !== gen) return;
          if (recorderRef.current === handle) recorderRef.current = null;
          if (!mountedRef.current || !askOpenRef.current) return;
          setRecording(false);
          setRecordingSec(0);
          setMicError(
            localizeClientError(
              err,
              isPt ? "pt" : "en",
              {
                en: "Recording failed. Please check microphone permissions.",
                pt: "Falha na gravação. Verifique as permissões do microfone.",
              },
              { isRecorder: true }
            )
          );
        },
      });
      if (!mountedRef.current || !askOpenRef.current || recordingGenRef.current !== gen) {
        handle.cancel();
        return;
      }
      recorderRef.current?.cancel();
      recorderRef.current = handle;
      recordStartRef.current = Date.now();
      autoStoppingRef.current = false;
      stoppingRef.current = false;
      setRecordingSec(0);
      setRecording(true);
    } catch (err) {
      if (!mountedRef.current || !askOpenRef.current || recordingGenRef.current !== gen) return;
      setMicError(
        localizeClientError(
          err,
          isPt ? "pt" : "en",
          {
            en: "Could not access microphone. Please check browser permissions.",
            pt: "Não foi possível acessar o microfone. Verifique a permissão do navegador.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      if (recordingGenRef.current === gen) {
        startingMicRef.current = false;
        if (mountedRef.current) {
          setStartingMic(false);
        }
      }
    }
  }, [clearLimitWarning, encodingAudio, isPt, loading, recording]);

  // Live timer + automatic stop at the 30-second cap
  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - recordStartRef.current) / 1000);
      setRecordingSec(Math.min(MAX_ASK_VOICE_SECONDS, elapsed));
      if (elapsed >= MAX_ASK_VOICE_SECONDS) {
        window.clearInterval(id);
        void stopAndSendRecording();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [recording, stopAndSendRecording]);

  // Ensure mic is released and history view resets if the drawer closes or unmounts
  useEffect(() => {
    if (!askOpen) {
      recordingGenRef.current += 1;
      if (recorderRef.current) {
        const handle = recorderRef.current;
        recorderRef.current = null;
        handle.cancel();
      }
      autoStoppingRef.current = false;
      stoppingRef.current = false;
      startingMicRef.current = false;
      sheetDragRef.current = null;
      mobileHeightRef.current = DEFAULT_MOBILE_HEIGHT_DVH;
      queueMicrotask(() => {
        clearLimitWarning();
        setRecording(false);
        setRecordingSec(0);
        setEncodingAudio(false);
        setStartingMic(false);
        setMicError(null);
        setDraggingSheet(false);
        setMobileHeightDvh(DEFAULT_MOBILE_HEIGHT_DVH);
        setShowLogs(false);
        setLogSearch("");
        setMenuLogId(null);
        setRenamingLogId(null);
        setOpenedHistoryLogId(null);
        setHistoryContextExpanded(false);
      });
    }
    return () => {
      recordingGenRef.current += 1;
      if (recorderRef.current) {
        const handle = recorderRef.current;
        recorderRef.current = null;
        handle.cancel();
      }
    };
  }, [askOpen, clearLimitWarning]);

  const handleClose = useCallback(() => {
    closeAsk();
    cancelActiveRecording();
    clearLimitWarning();
    setMicError(null);
    setShowLogs(false);
    setLogSearch("");
    setMenuLogId(null);
    setRenamingLogId(null);
    setOpenedHistoryLogId(null);
    setHistoryContextExpanded(false);
    sheetDragRef.current = null;
    setDraggingSheet(false);
    mobileHeightRef.current = DEFAULT_MOBILE_HEIGHT_DVH;
    setMobileHeightDvh(DEFAULT_MOBILE_HEIGHT_DVH);
  }, [cancelActiveRecording, clearLimitWarning, closeAsk]);

  const navigateAndClose = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      if (getActiveFullscreenElement()) {
        const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
        if (typeof doc.exitFullscreen === "function") {
          void doc.exitFullscreen().catch(() => {});
        } else if (typeof doc.webkitExitFullscreen === "function") {
          void Promise.resolve(doc.webkitExitFullscreen()).catch(() => {});
        }
      }
      handleClose();
      router.push(href);
    },
    [handleClose, router]
  );

  const handleSheetPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(min-width: 640px)").matches) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button")) return;
    const viewportH = window.visualViewport?.height || window.innerHeight || 700;
    const startedOnHandle = Boolean(target?.closest("[data-ask-handle]"));
    sheetDragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startHeightPx: (mobileHeightRef.current / 100) * viewportH,
      viewportH,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocityY: 0,
      startedOnHandle,
    };
    setDraggingSheet(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = sheetDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    drag.velocityY = (e.clientY - drag.lastY) / dt;
    drag.lastY = e.clientY;
    drag.lastTime = now;

    const deltaY = e.clientY - drag.startY;
    const nextPx = drag.startHeightPx - deltaY;
    const nextDvh = Math.max(
      14,
      Math.min(MAX_MOBILE_HEIGHT_DVH, (nextPx / drag.viewportH) * 100)
    );
    mobileHeightRef.current = nextDvh;
    setMobileHeightDvh(nextDvh);
  };

  const handleSheetPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = sheetDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    sheetDragRef.current = null;
    setDraggingSheet(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const deltaY = e.clientY - drag.startY;
    const currentDvh = mobileHeightRef.current;

    if (
      currentDvh < DISMISS_MOBILE_HEIGHT_DVH ||
      (drag.velocityY > 0.65 && deltaY > 48)
    ) {
      handleClose();
      return;
    }

    if (Math.abs(deltaY) < 6 && drag.startedOnHandle) {
      const toggled =
        currentDvh >= 72 ? COMPACT_MOBILE_HEIGHT_DVH : DEFAULT_MOBILE_HEIGHT_DVH;
      mobileHeightRef.current = toggled;
      setMobileHeightDvh(toggled);
      return;
    }

    const clamped = Math.max(
      MIN_MOBILE_HEIGHT_DVH,
      Math.min(MAX_MOBILE_HEIGHT_DVH, currentDvh)
    );
    mobileHeightRef.current = clamped;
    setMobileHeightDvh(clamped);
  };

  useEffect(() => {
    if (!askOpen) return;
    const active = document.activeElement;
    previouslyFocusedRef.current = active instanceof HTMLElement ? active : null;
    const timer = window.setTimeout(() => {
      if (
        window.matchMedia("(min-width: 640px)").matches &&
        !window.matchMedia("(pointer: coarse)").matches
      ) {
        inputRef.current?.focus({ preventScroll: true });
      }
    }, 60);
    return () => {
      window.clearTimeout(timer);
      const prev = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (prev && prev.isConnected) {
        prev.focus({ preventScroll: true });
      }
    };
  }, [askOpen]);

  useEffect(() => {
    if (!askOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Tab") {
        const panel = drawerPanelRef.current;
        if (!panel) return;
        const focusable = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const current = document.activeElement;
        if (e.shiftKey) {
          if (!panel.contains(current) || current === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (!panel.contains(current) || current === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key !== "Escape") return;
      if (renamingLogId !== null) {
        e.preventDefault();
        setRenamingLogId(null);
        return;
      }
      if (menuLogId !== null) {
        e.preventDefault();
        setMenuLogId(null);
        return;
      }
      handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [askOpen, handleClose, menuLogId, renamingLogId]);

  // Freeze the underlying page at its exact reading scroll position while Ask nook is open
  // so mobile keyboard opening or sheet scrolling never nudges the text behind it.
  // Skip when portaled into a native fullscreen element so we do not disturb fullscreen layout.
  useEffect(() => {
    if (!askOpen || typeof window === "undefined" || fullscreenHost) return;
    const body = document.body;
    const savedScrollY = window.scrollY;
    const lockedUrl = `${window.location.pathname}${window.location.search}`;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prev = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };

    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = prev.overflow;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      body.style.paddingRight = prev.paddingRight;
      if (`${window.location.pathname}${window.location.search}` === lockedUrl) {
        window.scrollTo(0, savedScrollY);
      }
    };
  }, [askOpen, fullscreenHost]);

  const prevThreadVisibleRef = useRef(false);

  useEffect(() => {
    const threadVisible = askOpen && !showLogs;
    const justBecameVisible = threadVisible && !prevThreadVisibleRef.current;
    prevThreadVisibleRef.current = threadVisible;
    if (!threadVisible) return;

    const el = scrollRef.current;
    if (!el) return;

    if (pendingFocusMessageId) {
      const nodes = el.querySelectorAll<HTMLElement>("[data-ask-msg-id]");
      let target: HTMLElement | null = null;
      for (const node of nodes) {
        if (node.dataset.askMsgId === pendingFocusMessageId) {
          target = node;
          break;
        }
      }
      if (target) {
        const containerRect = el.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        el.scrollTop = Math.max(0, el.scrollTop + (targetRect.top - containerRect.top) - 12);
        const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        isNearBottomRef.current = distanceFromBottom <= 64;
        clearPendingFocusMessageId();
        return;
      }
    }

    if (justBecameVisible) {
      isNearBottomRef.current = true;
      el.scrollTop = el.scrollHeight;
      return;
    }

    if (isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [askOpen, showLogs, messages, loading, pendingFocusMessageId, clearPendingFocusMessageId]);

  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    const isDesktop =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(min-width: 640px)").matches;
    const maxHeight = isDesktop ? 192 : 128;
    const nextHeight = Math.min(ta.scrollHeight, maxHeight);
    ta.style.height = `${nextHeight}px`;
    ta.style.overflowY = ta.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [draft, askOpen, showLogs, recording]);

  if (!askOpen) return null;

  const handleSubmit = () => {
    const q = draft.trim().slice(0, AI_INPUT_LIMITS.askQuestionChars);
    if ((!q && !quotedText) || loading || recording || encodingAudio || startingMic) return;
    isNearBottomRef.current = true;
    setDraft("");
    setMicError(null);
    limitWarning.clear();
    void sendQuestion(q);
  };

  const quickPrompts =
    pageContext.quickPrompts && pageContext.quickPrompts.length > 0
      ? pageContext.quickPrompts
      : isPt
        ? [
            "Explique um ponto de gramática",
            "Compare duas palavras parecidas",
            "Como digo isso de forma natural?",
          ]
        : [
            "Explain a grammar point",
            "Compare two similar words",
            "How do I say this naturally?",
          ];

  const isNearCap = recordingSec >= MAX_ASK_VOICE_SECONDS - 5;
  const recordingPct = Math.min(100, (recordingSec / MAX_ASK_VOICE_SECONDS) * 100);
  const busy = loading || encodingAudio || startingMic;
  const portalHost =
    fullscreenHost && fullscreenHost.isConnected
      ? fullscreenHost
      : getActiveFullscreenElement();
  const inFullscreenPortal = Boolean(portalHost);

  const drawerContent = (
    <div
      className={`${
        inFullscreenPortal ? "absolute" : "fixed"
      } inset-0 z-[60] flex items-end justify-end px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-stretch sm:p-0`}
      role="dialog"
      aria-modal="true"
      aria-label={t.study.askNookTitle}
    >
      {/* Subtle backdrop (no blur so the Study card or article above stays crisp) */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={t.common.close}
        onClick={handleClose}
        className={`${
          inFullscreenPortal ? "absolute" : "fixed"
        } inset-0 bg-black/20 transition-opacity sm:bg-black/35`}
      />

      {/* Mobile draggable floating card / Desktop right slide-over panel */}
      <aside
        ref={drawerPanelRef}
        style={{ ["--ask-mobile-h" as string]: `${mobileHeightDvh}dvh` }}
        className={`relative z-10 flex h-[var(--ask-mobile-h,56dvh)] max-h-[88dvh] w-full flex-col overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] shadow-2xl sm:h-full sm:max-h-none sm:max-w-[min(28rem,88vw)] sm:rounded-none sm:border-0 sm:border-l ${
          draggingSheet ? "" : "transition-[height] duration-150 ease-out"
        }`}
      >
        {/* Draggable mobile grab handle + header */}
        <div
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={handleSheetPointerEnd}
          onPointerCancel={handleSheetPointerEnd}
          className="touch-none select-none border-b border-[var(--nook-border)] sm:touch-auto"
        >
          <div
            data-ask-handle
            className="flex cursor-grab justify-center pt-2 pb-1 active:cursor-grabbing sm:hidden"
          >
            <span className="h-1 w-9 rounded-full bg-[var(--nook-border-strong)]" />
          </div>

          <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-0.5 sm:px-5 sm:py-3.5 [@media(max-height:500px)]:py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {showLogs ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      cancelActiveRecording();
                      setMenuLogId(null);
                      setRenamingLogId(null);
                      setShowLogs(false);
                    }}
                    aria-label={isPt ? "Voltar para a conversa" : "Back to chat"}
                    title={isPt ? "Voltar" : "Back"}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-accent)]"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M19 12H5" />
                      <path d="m12 19-7-7 7-7" />
                    </svg>
                  </button>
                  <span className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                    {isPt ? "Histórico" : "History"}
                  </span>
                </>
              ) : isViewingHistoryLog ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      cancelActiveRecording();
                      clearLimitWarning();
                      setMenuLogId(null);
                      setRenamingLogId(null);
                      setShowLogs(true);
                    }}
                    aria-label={isPt ? "Voltar ao histórico" : "Back to history"}
                    title={isPt ? "Histórico" : "History"}
                    className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-accent)]"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M19 12H5" />
                      <path d="m12 19-7-7 7-7" />
                    </svg>
                    {(hasOtherUnreadHistoryLog || hasOtherInFlightHistoryLog) && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--nook-accent)] ring-2 ring-[var(--nook-surface)] ${
                          hasOtherUnreadHistoryLog ? "" : "animate-pulse opacity-80"
                        }`}
                      />
                    )}
                  </button>
                  <span className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                    {t.study.askNookTitle}
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-[var(--nook-ink)]">
                  {t.study.askNookTitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {!showLogs && activeLogEntry && (
                <button
                  type="button"
                  onClick={() => toggleStarLog(activeLogEntry.id)}
                  aria-label={
                    activeLogEntry.starred
                      ? isPt
                        ? "Remover dos salvos"
                        : "Remove from saved"
                      : isPt
                        ? "Salvar conversa"
                        : "Save chat"
                  }
                  title={
                    activeLogEntry.starred
                      ? isPt
                        ? "Salvo"
                        : "Saved"
                      : isPt
                        ? "Salvar"
                        : "Save"
                  }
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--nook-bg)] ${
                    activeLogEntry.starred
                      ? "text-[var(--nook-accent)]"
                      : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                  }`}
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill={activeLogEntry.starred ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              )}

              {!showLogs && messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    cancelActiveRecording({ cancelCommitted: true });
                    clearLimitWarning();
                    setMicError(null);
                    setOpenedHistoryLogId(null);
                    setHistoryContextExpanded(false);
                    startNewChat();
                    setDraft("");
                  }}
                  aria-label={isPt ? "Nova conversa" : "New chat"}
                  title={isPt ? "Nova conversa" : "New chat"}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
                  </svg>
                </button>
              )}

              {!showLogs && !isViewingHistoryLog && (askLogs.length > 0 || hasMoreOlderLogs) && (
                <button
                  type="button"
                  onClick={() => {
                    cancelActiveRecording();
                    clearLimitWarning();
                    setLogTab("recent");
                    setMenuLogId(null);
                    setRenamingLogId(null);
                    setShowLogs(true);
                  }}
                  aria-label={isPt ? "Ver histórico de conversas" : "View chat history"}
                  title={isPt ? "Histórico" : "History"}
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  {(hasOtherUnreadHistoryLog || hasOtherInFlightHistoryLog) && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-[var(--nook-accent)] ring-2 ring-[var(--nook-surface)] ${
                        hasOtherUnreadHistoryLog ? "" : "animate-pulse opacity-80"
                      }`}
                    />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleClose}
                aria-label={t.common.close}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Origin context strip for chats opened from History */}
        {!showLogs && historyOriginContext && (
          <div className="border-b border-[var(--nook-border)] bg-[var(--nook-bg)]/70">
            {historyOriginHasDetails ? (
                <button
                  type="button"
                  onClick={() => setHistoryContextExpanded((prev) => !prev)}
                  aria-expanded={historyContextExpanded}
                  className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left text-xs transition-colors hover:bg-[var(--nook-bg)] sm:px-5"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--nook-accent)]">
                      {historyOriginContext.badge}
                    </span>
                    {historyOriginContext.meta && (
                      <span className="shrink-0 font-mono text-[11px] text-[var(--nook-ink-muted)]">
                        {historyOriginContext.meta}
                      </span>
                    )}
                    <span className="truncate text-[var(--nook-ink)]">
                      {historyOriginContext.summary}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[var(--nook-ink-subtle)]"
                  >
                    {historyContextExpanded ? "▴" : "▾"}
                  </span>
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 px-4 py-2 text-xs sm:px-5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--nook-accent)]">
                      {historyOriginContext.badge}
                    </span>
                    {historyOriginContext.meta && (
                      <span className="shrink-0 font-mono text-[11px] text-[var(--nook-ink-muted)]">
                        {historyOriginContext.meta}
                      </span>
                    )}
                    <span className="truncate text-[var(--nook-ink)]">
                      {historyOriginContext.summary}
                    </span>
                  </div>
                  {historyOriginContext.href && (
                    <Link
                      href={historyOriginContext.href}
                      onClick={(e) => navigateAndClose(e, historyOriginContext.href!)}
                      className="shrink-0 rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                    >
                      {isPt ? "Abrir" : "Open"}
                    </Link>
                  )}
                </div>
              )}

              {historyOriginHasDetails && historyContextExpanded && (
                <div className="space-y-1.5 border-t border-[var(--nook-border)]/70 px-4 py-2.5 text-xs leading-relaxed sm:px-5">
                  {historyOriginContext.detailCue && (
                    <div className="text-[11px] text-[var(--nook-ink-muted)]">
                      {historyOriginContext.detailCue}
                    </div>
                  )}
                  {historyOriginContext.detailPrimary && (
                    <div
                      className={`text-[var(--nook-ink)] ${
                        historyOriginContext.isJp ? "leading-[2]" : ""
                      }`}
                    >
                      {historyOriginContext.isJp ? (
                        <RubyText text={historyOriginContext.detailPrimary} showAll />
                      ) : (
                        historyOriginContext.detailPrimary
                      )}
                    </div>
                  )}
                  {historyOriginContext.detailCloze && (
                    <div
                      className={`text-[var(--nook-ink)] ${
                        historyOriginContext.isJp ? "leading-[2]" : ""
                      }`}
                    >
                      {historyOriginContext.isJp ? (
                        <>
                          {historyOriginContext.detailCloze.before && (
                            <RubyText text={historyOriginContext.detailCloze.before} showAll />
                          )}
                          <span>[ </span>
                          <RubyText text={historyOriginContext.detailCloze.blank} showAll />
                          <span> ]</span>
                          {historyOriginContext.detailCloze.after && (
                            <RubyText text={historyOriginContext.detailCloze.after} showAll />
                          )}
                        </>
                      ) : (
                        `${historyOriginContext.detailCloze.before}[ ${historyOriginContext.detailCloze.blank} ]${historyOriginContext.detailCloze.after}`
                      )}
                    </div>
                  )}
                  {historyOriginContext.detailOptions &&
                    historyOriginContext.detailOptions.length > 0 && (
                      <div className="space-y-1 pt-0.5">
                        {historyOriginContext.detailOptions.map((opt, idx) => (
                          <div
                            key={idx}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-[11.5px] ${
                              opt.correct
                                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-medium text-[var(--nook-accent)]"
                                : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)]"
                            } ${historyOriginContext.isJp ? "leading-[1.9]" : ""}`}
                          >
                            <span>
                              {historyOriginContext.isJp ? (
                                <RubyText text={opt.text} showAll />
                              ) : (
                                opt.text
                              )}
                            </span>
                            {opt.correct && <span aria-hidden="true">✓</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  {historyOriginContext.detailSecondary && (
                    <div
                      className={`text-[var(--nook-accent)] ${
                        historyOriginContext.isJp ? "leading-[2]" : ""
                      }`}
                    >
                      {historyOriginContext.isJp ? (
                        <RubyText text={historyOriginContext.detailSecondary} showAll />
                      ) : (
                        historyOriginContext.detailSecondary
                      )}
                    </div>
                  )}
                </div>
              )}
          </div>
        )}

        {/* Saved and recent logs view OR active conversation thread */}
        {showLogs ? (
          <div
            key={`ask-history-list-${logTab}`}
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5 sm:py-4"
          >
            {(() => {
              const savedLogs = askLogs.filter((l) => l.starred);
              const tabLogs = logTab === "saved" ? savedLogs : askLogs;
              const q = logSearch.trim().toLowerCase();
              const visibleLogs = q
                ? tabLogs.filter(
                    (l) =>
                      formatAskLogTitle(l.title, locale).toLowerCase().includes(q) ||
                      l.contextLabel.toLowerCase().includes(q) ||
                      l.language.toLowerCase().includes(q) ||
                      l.messages.some((m) => m.text.toLowerCase().includes(q))
                  )
                : tabLogs;
              return (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setLogTab("recent");
                          setLogSearch("");
                          setMenuLogId(null);
                          setRenamingLogId(null);
                        }}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          logTab === "recent"
                            ? "bg-[var(--nook-surface)] text-[var(--nook-ink)] shadow-sm"
                            : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                        }`}
                      >
                        {isPt ? `Recentes (${askLogs.length})` : `Recent (${askLogs.length})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLogTab("saved");
                          setLogSearch("");
                          setMenuLogId(null);
                          setRenamingLogId(null);
                        }}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          logTab === "saved"
                            ? "bg-[var(--nook-surface)] text-[var(--nook-ink)] shadow-sm"
                            : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                        }`}
                      >
                        {isPt ? `Salvos (${savedLogs.length})` : `Saved (${savedLogs.length})`}
                      </button>
                    </div>
                  </div>

                  {(tabLogs.length >= 8 || logSearch.trim().length > 0) && (
                    <div className="relative">
                      <svg
                        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nook-ink-subtle)]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <input
                        type="text"
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                        placeholder={isPt ? "Buscar conversas..." : "Search chats..."}
                        aria-label={isPt ? "Buscar conversas" : "Search chats"}
                        className="w-full rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] py-1.5 pl-8 pr-7 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                      />
                      {logSearch && (
                        <button
                          type="button"
                          onClick={() => setLogSearch("")}
                          aria-label={isPt ? "Limpar busca" : "Clear search"}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  )}

                  {visibleLogs.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[var(--nook-ink-muted)]">
                      {q
                        ? isPt
                          ? "Nenhuma conversa encontrada."
                          : "No matching chats found."
                        : logTab === "saved"
                          ? isPt
                            ? "Toque na estrela em qualquer conversa para mantê-la salva aqui."
                            : "Tap the star on any chat to keep it saved here."
                          : isPt
                            ? "Suas conversas recentes no Tutor aparecem aqui."
                            : "Your recent Ask nook chats appear here."}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {visibleLogs.map((entry, idx) => {
                        const hasUnreadReply = unreadLogIdSet.has(entry.id);
                        const isLogThinking = inFlightLogIdSet.has(entry.id);
                        const isLogPendingOffline = pendingOfflineLogIdSet.has(entry.id);
                        return (
                        <div
                          key={entry.id}
                          className="relative rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5 transition-colors hover:border-[var(--nook-border-strong)]"
                        >
                          {(hasUnreadReply || isLogThinking) && (
                            <span
                              aria-label={
                                hasUnreadReply
                                  ? isPt
                                    ? "Nova resposta não lida"
                                    : "Unread reply ready"
                                  : t.study.thinking
                              }
                              className={`pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--nook-accent)] ring-2 ring-[var(--nook-surface)] ${
                                hasUnreadReply ? "" : "animate-pulse opacity-80"
                              }`}
                            />
                          )}
                          {renamingLogId === entry.id ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const trimmed = renameDraft.trim();
                                if (trimmed) {
                                  renameLog(entry.id, trimmed);
                                }
                                setRenamingLogId(null);
                              }}
                              className="space-y-2"
                            >
                              <input
                                type="text"
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                                  if (e.key === "Escape") {
                                    e.stopPropagation();
                                    setRenamingLogId(null);
                                  }
                                }}
                                maxLength={120}
                                autoFocus
                                aria-label={isPt ? "Novo título da conversa" : "New chat title"}
                                className="w-full rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-2.5 py-1.5 text-xs text-[var(--nook-ink)] focus:border-[var(--nook-accent)] focus:outline-none sm:text-[13px]"
                              />
                              <div className="flex items-center justify-end gap-1.5 text-[11px]">
                                <button
                                  type="button"
                                  onClick={() => setRenamingLogId(null)}
                                  className="rounded-md border border-[var(--nook-border)] px-2.5 py-1 font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                                >
                                  {isPt ? "Cancelar" : "Cancel"}
                                </button>
                                <button
                                  type="submit"
                                  disabled={!renameDraft.trim()}
                                  className="rounded-md bg-[var(--nook-accent)] px-2.5 py-1 font-medium text-[var(--nook-bg)] transition-opacity disabled:opacity-40"
                                >
                                  {isPt ? "Salvar" : "Save"}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  cancelActiveRecording();
                                  clearLimitWarning();
                                  setMicError(null);
                                  setMenuLogId(null);
                                  setOpenedHistoryLogId(entry.id);
                                  setHistoryContextExpanded(false);
                                  openLogEntry(entry.id);
                                  setShowLogs(false);
                                }}
                                className="min-w-0 flex-1 text-left"
                              >
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <span
                                    className={`truncate text-xs text-[var(--nook-ink)] sm:text-[13px] ${
                                      hasUnreadReply ? "font-semibold" : "font-medium"
                                    }`}
                                  >
                                    {formatAskLogTitle(entry.title, locale)}
                                  </span>
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--nook-ink-muted)]">
                                  {isLogThinking ? (
                                    <span className="font-medium text-[var(--nook-accent)]">
                                      {t.study.thinking}
                                    </span>
                                  ) : isLogPendingOffline ? (
                                    <span className="inline-flex items-center gap-1 font-medium text-[var(--nook-warn)]">
                                      <svg
                                        className="h-3 w-3 shrink-0"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                      >
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                      </svg>
                                      <span>
                                        {isPt ? "Aguardando conexão" : "Waiting for connection"}
                                      </span>
                                    </span>
                                  ) : null}
                                  {entry.language !== "ALL" && (
                                    <span className="font-mono font-medium text-[var(--nook-ink-subtle)]">
                                      {entry.language}
                                    </span>
                                  )}
                                  {entry.contextLabel && (
                                    <span className="truncate">{entry.contextLabel}</span>
                                  )}
                                  <span>{formatLogDate(entry.updatedAt, isPt)}</span>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setMenuLogId(null);
                                  toggleStarLog(entry.id);
                                }}
                                aria-label={
                                  entry.starred
                                    ? isPt
                                      ? "Remover dos salvos"
                                      : "Remove from saved"
                                    : isPt
                                      ? "Salvar conversa"
                                      : "Save chat"
                                }
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-[var(--nook-surface)] ${
                                  entry.starred
                                    ? "text-[var(--nook-accent)]"
                                    : "text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
                                }`}
                              >
                                <svg
                                  className="h-3.5 w-3.5"
                                  viewBox="0 0 24 24"
                                  fill={entry.starred ? "currentColor" : "none"}
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                              </button>

                              <div className="relative shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMenuLogId((prev) => (prev === entry.id ? null : entry.id))
                                  }
                                  aria-label={isPt ? "Mais opções" : "More options"}
                                  aria-expanded={menuLogId === entry.id}
                                  className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
                                >
                                  <svg
                                    className="h-3.5 w-3.5"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    aria-hidden="true"
                                  >
                                    <circle cx="5" cy="12" r="2" />
                                    <circle cx="12" cy="12" r="2" />
                                    <circle cx="19" cy="12" r="2" />
                                  </svg>
                                </button>

                                {menuLogId === entry.id && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-10"
                                      onClick={() => setMenuLogId(null)}
                                      aria-hidden="true"
                                    />
                                    <div
                                      role="menu"
                                      className={`absolute right-0 z-20 w-48 rounded-lg border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-1 shadow-lg ${
                                        visibleLogs.length > 1 && idx === visibleLogs.length - 1
                                          ? "bottom-8"
                                          : "top-8"
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                          setMenuLogId(null);
                                          if (hasUnreadReply) {
                                            markLogAsRead(entry.id);
                                          } else {
                                            if (openedHistoryLogId === entry.id) {
                                              setOpenedHistoryLogId(null);
                                              setHistoryContextExpanded(false);
                                            }
                                            markLogAsUnread(entry.id);
                                          }
                                        }}
                                        className="flex w-full items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                      >
                                        {hasUnreadReply ? (
                                          <svg
                                            className="h-3.5 w-3.5 shrink-0 text-[var(--nook-ink-muted)]"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                          >
                                            <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
                                            <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
                                          </svg>
                                        ) : (
                                          <svg
                                            className="h-3.5 w-3.5 shrink-0 text-[var(--nook-ink-muted)]"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                          >
                                            <path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9" />
                                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                            <circle
                                              cx="19"
                                              cy="18"
                                              r="3"
                                              fill="currentColor"
                                              stroke="none"
                                            />
                                          </svg>
                                        )}
                                        <span>
                                          {hasUnreadReply
                                            ? isPt
                                              ? "Marcar como lida"
                                              : "Mark as read"
                                            : isPt
                                              ? "Marcar como não lida"
                                              : "Mark as unread"}
                                        </span>
                                      </button>
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                          setMenuLogId(null);
                                          setRenamingLogId(entry.id);
                                          setRenameDraft(formatAskLogTitle(entry.title, locale));
                                        }}
                                        className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                      >
                                        <svg
                                          className="h-3.5 w-3.5 shrink-0 text-[var(--nook-ink-muted)]"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          aria-hidden="true"
                                        >
                                          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                        </svg>
                                        <span>{isPt ? "Renomear" : "Rename"}</span>
                                      </button>
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                          setMenuLogId(null);
                                          if (openedHistoryLogId === entry.id) {
                                            setOpenedHistoryLogId(null);
                                            setHistoryContextExpanded(false);
                                          }
                                          deleteLog(entry.id);
                                        }}
                                        className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-danger)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                      >
                                        <svg
                                          className="h-3.5 w-3.5 shrink-0"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          aria-hidden="true"
                                        >
                                          <path d="M3 6h18" />
                                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                        </svg>
                                        <span>{isPt ? "Excluir" : "Delete"}</span>
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        );
                      })}
                    </div>
                  )}

                  {logTab === "recent" && hasMoreOlderLogs && (
                    <div className="pt-1 text-center">
                      <button
                        type="button"
                        onClick={() => void loadOlderLogs()}
                        disabled={loadingOlderLogs}
                        className="inline-flex items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] disabled:opacity-50"
                      >
                        {loadingOlderLogs
                          ? isPt
                            ? "Carregando..."
                            : "Loading..."
                          : isPt
                            ? "Carregar conversas antigas"
                            : "Load older chats"}
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        ) : (
        <div
          key="ask-chat-thread"
          ref={scrollRef}
          onScroll={() => {
            const el = scrollRef.current;
            if (!el) return;
            const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
            isNearBottomRef.current = distanceFromBottom <= 64;
          }}
          className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-3.5 sm:py-4"
        >
          {messages.length === 0 ? (
            <div className="space-y-4 py-2">
              <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Tire dúvidas de gramática, nuance, vocabulário ou exemplos sobre o que você está estudando."
                  : "Ask about grammar, nuance, vocabulary, or examples for whatever you’re working on."}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={busy || recording}
                    onClick={() => {
                      if (busy || recording) return;
                      setMicError(null);
                      isNearBottomRef.current = true;
                      void sendQuestion(prompt);
                    }}
                    className="rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)] disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const lessonPills =
                msg.role === "assistant" && !msg.transcribing
                  ? extractAskLessonPills(msg.text, units)
                  : [];
              return (
                <div
                  key={msg.id}
                  data-ask-msg-id={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                      msg.role === "user"
                        ? "whitespace-pre-wrap border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                        : "border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)]"
                    }`}
                  >
                    {msg.transcribing ? (
                      <div className="whitespace-pre-wrap text-[var(--nook-ink-muted)]">
                        {msg.text}
                      </div>
                    ) : msg.role === "assistant" ? (
                      <AskFormattedText text={msg.text} />
                    ) : msg.text.startsWith("> ") ? (
                      (() => {
                        const splitIdx = msg.text.indexOf("\n\n");
                        const quoteBody =
                          splitIdx >= 0
                            ? msg.text.slice(2, splitIdx)
                            : msg.text.slice(2);
                        const questionBody =
                          splitIdx >= 0 ? msg.text.slice(splitIdx + 2) : "";
                        return (
                          <div className="space-y-1.5">
                            <div className="border-l-2 border-[var(--nook-accent)]/70 pl-2.5 text-[11px] leading-relaxed text-[var(--nook-ink-muted)] sm:text-xs">
                              {quoteBody}
                            </div>
                            {questionBody && (
                              <div className="whitespace-pre-wrap">{questionBody}</div>
                            )}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                    )}
                    {lessonPills.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--nook-border)] pt-2">
                        {lessonPills.map((pill) => (
                          <Link
                            key={`${pill.unitId}-${pill.href}`}
                            href={pill.href}
                            onClick={(e) => navigateAndClose(e, pill.href)}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs transition-colors hover:border-[var(--nook-border-strong)]"
                          >
                            <span className="truncate font-medium text-[var(--nook-ink)]">
                              {pill.title}
                            </span>
                            <span className="shrink-0 text-[11px] text-[var(--nook-ink-muted)]">
                              {pill.code}
                            </span>
                            <span
                              aria-hidden="true"
                              className="shrink-0 text-[var(--nook-ink-subtle)]"
                            >
                              →
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && !error && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                {t.study.thinking}
              </div>
            </div>
          )}

          {!loading &&
            !error &&
            !micError &&
            activeLogEntry &&
            pendingOfflineLogIdSet.has(activeLogEntry.id) &&
            (inFlightLogIdSet.has(activeLogEntry.id) ? (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                  {t.study.thinking}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                <div className="flex min-w-0 items-center gap-2">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0 text-[var(--nook-warn)]"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>
                    {isPt
                      ? "Salvo no histórico. Será enviado automaticamente quando a conexão voltar."
                      : "Saved to history. Will send automatically when back online."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void flushPendingOfflineAskQueue({ targetLogId: activeLogEntry.id })}
                  className="shrink-0 rounded-lg border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                >
                  {isPt ? "Enviar agora" : "Send now"}
                </button>
              </div>
            ))}

          {(error || micError) && (() => {
            const isOfflineNotice = Boolean(error && !micError && errorKind === "offline");
            return (
              <div className="flex items-end gap-1.5">
                <div
                  className={
                    isOfflineNotice
                      ? "min-w-0 flex-1 space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]"
                      : "min-w-0 flex-1 rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]"
                  }
                >
                  <div className={isOfflineNotice ? "flex items-center gap-2" : ""}>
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
                        <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
                        <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
                        <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
                        <path d="M5 13a10 10 0 0 1 5.24-2.76" />
                        <line x1="12" y1="20" x2="12.01" y2="20" />
                      </svg>
                    )}
                    <span>{micError ?? error}</span>
                  </div>
                  {isOfflineNotice && canRetry && (
                    <div>
                      <button
                        type="button"
                        disabled={busy || loading || recording}
                        onClick={() => {
                          if (busy || loading || recording) return;
                          queueFailedQuestionForOnline();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent)] hover:text-[var(--nook-bg)] disabled:opacity-50"
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>
                          {isPt ? "Salvar e enviar quando voltar" : "Save & send when online"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
                {error && !micError && canRetry && (
                  <button
                    type="button"
                    disabled={busy || loading || recording}
                    onClick={() => {
                      if (busy || loading || recording) return;
                      void retryLastQuestion();
                    }}
                    title={isPt ? "Tentar novamente" : "Retry"}
                    aria-label={isPt ? "Tentar novamente" : "Retry"}
                    className="inline-flex h-6 w-6 -mb-1.5 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)] disabled:opacity-50"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={loading ? "animate-spin" : undefined}
                      aria-hidden="true"
                    >
                      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                      <polyline points="21 3 21 9 15 9" />
                    </svg>
                  </button>
                )}
              </div>
            );
          })()}
        </div>
        )}

        {/* Footer input */}
        {!showLogs && (
        <div className="space-y-1.5 border-t border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5">
          {quotedText && (
            <div className="flex items-start justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-2">
              <div className="min-w-0 flex-1 border-l-2 border-[var(--nook-accent)] pl-2.5">
                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--nook-ink)]">
                  {quotedText}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuotedText(null)}
                aria-label={isPt ? "Remover citação" : "Remove quote"}
                className="shrink-0 rounded-md p-0.5 text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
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
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          )}
          {recording ? (
            <div className="overflow-hidden rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)]">
              <div className="h-0.5 w-full bg-[var(--nook-border)]">
                <div
                  className={`h-full transition-all duration-200 ${
                    isNearCap ? "bg-[var(--nook-warn)]" : "bg-[var(--nook-accent)]"
                  }`}
                  style={{ width: `${recordingPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full bg-[var(--nook-danger)]" />
                  <span className="font-medium text-[var(--nook-ink)]">
                    {isPt ? "Gravando" : "Recording"}
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      isNearCap
                        ? "font-semibold text-[var(--nook-warn)]"
                        : "text-[var(--nook-ink-muted)]"
                    }`}
                  >
                    {formatTimer(recordingSec)} / 0:30
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => cancelActiveRecording({ cancelCommitted: true })}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                  >
                    {isPt ? "Cancelar" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void stopAndSendRecording()}
                    className="rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                  >
                    {isPt ? "Enviar" : "Send"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                maxLength={AI_INPUT_LIMITS.askQuestionChars}
                value={draft}
                onChange={(e) => {
                  const next = e.target.value.slice(0, AI_INPUT_LIMITS.askQuestionChars);
                  setDraft(next);
                  limitWarning.notifyValueLength(next.length);
                }}
                onPaste={limitWarning.handlePaste}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === "Enter") {
                    const isTouchDevice =
                      typeof window !== "undefined" &&
                      typeof window.matchMedia === "function" &&
                      window.matchMedia("(pointer: coarse)").matches;
                    const shouldSend =
                      e.metaKey || e.ctrlKey || (!isTouchDevice && !e.shiftKey);
                    if (shouldSend) {
                      e.preventDefault();
                      if (!busy && (draft.trim() || quotedText)) {
                        handleSubmit();
                      }
                      return;
                    }
                  }
                  limitWarning.handleKeyDown(e);
                }}
                placeholder={
                  quotedText
                    ? isPt
                      ? "Pergunte sobre este trecho (ou envie direto)..."
                      : "Ask about this excerpt (or just send)…"
                    : messages.length > 0
                      ? isPt
                        ? "Faça outra pergunta..."
                        : "Ask a follow-up question…"
                      : t.study.askPlaceholder
                }
                className="max-h-32 min-h-[48px] flex-1 resize-none rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none disabled:opacity-50 sm:max-h-48"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => void startRecording()}
                aria-label={isPt ? "Perguntar por voz (máx. 30s)" : "Ask by voice (30s max)"}
                title={isPt ? "Perguntar por voz (máx. 30s)" : "Ask by voice (30s max)"}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)] disabled:opacity-40"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </button>
              <button
                type="button"
                disabled={busy || (!draft.trim() && !quotedText)}
                onClick={handleSubmit}
                className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {busy ? t.common.asking : t.common.send}
              </button>
            </div>
          )}
          {!recording && limitWarning.reason && (
            <p className={INPUT_LIMIT_WARNING_CLASS}>
              {formatInputLimitWarning({
                reason: limitWarning.reason,
                maxChars: AI_INPUT_LIMITS.askQuestionChars,
                isPt,
              })}
            </p>
          )}
        </div>
        )}
      </aside>
    </div>
  );

  return portalHost ? createPortal(drawerContent, portalHost) : drawerContent;
}
