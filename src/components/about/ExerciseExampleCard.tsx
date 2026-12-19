"use client";

import { useEffect, useRef, useState } from "react";
import { KanjiCanvas } from "@/components/study/KanjiCanvas";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import { speakText, stopSpeaking } from "@/lib/audio/tts";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";
import type { ExerciseType, KanjiPayload } from "@/types/nook";

const EMPTY_STUDIED_KANJI = new Set<string>();

const SAMPLE_KANJI_PAYLOAD: Record<"en" | "pt", KanjiPayload> = {
  en: {
    targetKanji: "止",
    promptKana: "[と]める",
    promptMeaning: "to stop",
    fullWord: "止める",
    strokeCount: 4,
  },
  pt: {
    targetKanji: "止",
    promptKana: "[と]める",
    promptMeaning: "parar",
    fullWord: "止める",
    strokeCount: 4,
  },
};

function CardMetaHeader({
  badge,
  unitMeta,
  locale,
}: {
  badge: string;
  unitMeta: string;
  locale: "en" | "pt";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--nook-accent)]">
          {badge}
        </span>
        <span className="truncate rounded-md px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
          {unitMeta}
        </span>
      </div>

      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label={locale === "pt" ? "Opções do cartão" : "Card options"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full z-10 mt-1.5 min-w-[180px] rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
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
                aria-hidden="true"
                className="shrink-0 text-[var(--nook-accent)]"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <span>{locale === "pt" ? "Salvar para depois" : "Save for later"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function SpeakerIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}

function ExampleGradeRow({
  onReset,
  wrongLabel,
  rightLabel,
}: {
  onReset: () => void;
  wrongLabel: string;
  rightLabel: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 pt-1">
      <button
        type="button"
        onClick={onReset}
        className="rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] py-3 text-sm font-medium text-[var(--nook-danger)] transition-colors hover:opacity-90"
      >
        {wrongLabel}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
      >
        {rightLabel}
      </button>
    </div>
  );
}

export function ExerciseExampleCard({ type }: { type: ExerciseType }) {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [revealed, setRevealed] = useState(false);
  const [contextPeeked, setContextPeeked] = useState(false);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [shownFuri, setShownFuri] = useState<Record<number, boolean>>({});
  const [clozeInput, setClozeInput] = useState("");
  const [clozeChecked, setClozeChecked] = useState<{ passed: boolean; feedback: string } | null>(
    null
  );
  const [textInput, setTextInput] = useState("");
  const [kanjiResetKey, setKanjiResetKey] = useState(0);
  const [kanjiNotice, setKanjiNotice] = useState<string | null>(null);
  const [speakDemoMsg, setSpeakDemoMsg] = useState<string | null>(null);
  const romajiCaretRafRef = useRef<number | null>(null);
  const cancelRomajiCaretRaf = () => {
    if (romajiCaretRafRef.current !== null) {
      cancelAnimationFrame(romajiCaretRafRef.current);
      romajiCaretRafRef.current = null;
    }
  };

  useEffect(
    () => () => {
      cancelRomajiCaretRaf();
      stopSpeaking();
    },
    []
  );

  const resetPreview = () => {
    cancelRomajiCaretRaf();
    setRevealed(false);
    setContextPeeked(false);
    setPickedChoice(null);
    setShownFuri({});
    setClozeInput("");
    setClozeChecked(null);
    setTextInput("");
    setKanjiNotice(null);
    setSpeakDemoMsg(null);
  };

  const handleCheckCloze = () => {
    const finalized = finalizeJapaneseRomaji(clozeInput);
    if (finalized !== clozeInput) setClozeInput(finalized);
    const res = checkClozeAnswer({
      userInput: finalized,
      acceptedAnswers: ["行こう", "いこう"],
      language: "JP",
      answerDisplay: "行こう（いこう）",
    });
    setClozeChecked({
      passed: res.passed,
      feedback: res.passed
        ? isPt
          ? "行く → 行こう（いこう）antes de と思っています."
          : "行く → 行こう（いこう）before と思っています."
        : isPt
          ? "O verbo do grupo I 行く muda く → こう na forma volitiva."
          : "Group I verb 行く changes く → こう for the volitional form.",
    });
  };

  const unitMetaByType: Record<ExerciseType, string> = {
    vocab: `JP / MNN L33 / ${t.lessons.sprint}`,
    kanji_read: `JP / BKB L16 / ${t.lessons.sprint}`,
    nuance: `JP / MNN L33 / ${t.lessons.sprint}`,
    reading: `JP / MNN L32 / ${t.lessons.sprint}`,
    kanji: `JP / BKB L16 / ${t.lessons.sprint}`,
    speak: `JP / MNN L33 / ${t.lessons.sprint}`,
    listen: `JP / MNN L32 / ${t.lessons.sprint}`,
    cloze: `JP / MNN L31 / ${t.lessons.sprint}`,
    transform: `JP / MNN L32 / ${t.lessons.sprint}`,
    produce: `JP / MNN L31 / ${t.lessons.sprint}`,
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-5 sm:p-6">
      <CardMetaHeader
        badge={t.exerciseTypes[type]}
        unitMeta={unitMetaByType[type]}
        locale={locale}
      />

      {type === "kanji_read" && (
        <div className="space-y-4">
          <div className="space-y-3 py-4 text-center">
            <div className="text-4xl font-semibold leading-snug tracking-tight text-[var(--nook-ink)] sm:text-5xl">
              <RubyText
                text="天気"
                reading="てんき"
                kanjiRuby="天[てん]気[き]"
                kanjiReadMode
                studiedKanji={new Set(["気"])}
                scale="display"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {revealed && (
                <button
                  type="button"
                  onClick={() => speakText("天気", "JP")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                >
                  <SpeakerIcon />
                  <span>{t.common.listen}</span>
                </button>
              )}

              {!revealed && (
                <button
                  type="button"
                  onClick={() => setContextPeeked((v) => !v)}
                  aria-expanded={contextPeeked}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                    contextPeeked
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                  }`}
                >
                  {contextPeeked ? t.common.hide : isPt ? "Contexto" : "Context"}
                </button>
              )}
            </div>

            {!revealed && contextPeeked && (
              <p className="mx-auto max-w-md pt-1 text-sm leading-loose text-[var(--nook-ink-muted)]">
                <RubyText
                  text="今日はいい天[てん]気ですね。"
                  studiedKanji={new Set(["今", "日", "気"])}
                />
              </p>
            )}

            {revealed && (
              <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                <div className="text-base font-medium text-[var(--nook-accent)]">てんき</div>
                <div className="text-base font-medium text-[var(--nook-ink)]">
                  {isPt ? "tempo, clima" : "weather"}
                </div>
                <div className="space-y-1 pt-2 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  <div className="flex items-center justify-center gap-1.5 leading-loose text-[var(--nook-ink)]">
                    <RubyText
                      text="今日はいい天[てん]気ですね。"
                      studiedKanji={new Set(["今", "日", "気"])}
                    />
                  </div>
                  <div>{isPt ? "O tempo está bom hoje, né." : "The weather is nice today, isn’t it."}</div>
                </div>
              </div>
            )}
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.reveal}
            </button>
          ) : (
            <ExampleGradeRow
              onReset={resetPreview}
              wrongLabel={t.common.wrong}
              rightLabel={t.common.right}
            />
          )}
        </div>
      )}

      {type === "vocab" && (
        <div className="space-y-4">
          <div className="space-y-3 py-4 text-center">
            <div className="text-4xl font-semibold leading-snug tracking-tight text-[var(--nook-ink)] sm:text-5xl">
              <RubyText
                text="伝える"
                reading="つたえる"
                studiedKanji={EMPTY_STUDIED_KANJI}
                scale="display"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {revealed && (
                <button
                  type="button"
                  onClick={() => speakText("伝える", "JP")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                >
                  <SpeakerIcon />
                  <span>{t.common.listen}</span>
                </button>
              )}

              {!revealed && (
                <button
                  type="button"
                  onClick={() => setContextPeeked((v) => !v)}
                  aria-expanded={contextPeeked}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                    contextPeeked
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                  }`}
                >
                  {contextPeeked ? t.common.hide : isPt ? "Contexto" : "Context"}
                </button>
              )}
            </div>

            {!revealed && contextPeeked && (
              <p className="mx-auto max-w-md pt-1 text-sm leading-loose text-[var(--nook-ink-muted)]">
                <RubyText
                  text="田中さんに伝えていただけませんか。"
                  studiedKanji={EMPTY_STUDIED_KANJI}
                />
              </p>
            )}

            {revealed && (
              <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                <div className="text-base font-medium text-[var(--nook-accent)]">つたえる</div>
                <div className="text-base font-medium text-[var(--nook-ink)]">
                  {isPt ? "transmitir, dar um recado" : "to convey, to pass on a message"}
                </div>
                <div className="space-y-1 pt-2 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  <div className="flex items-center justify-center gap-1.5 leading-loose text-[var(--nook-ink)]">
                    <RubyText
                      text="田中さんに伝えていただけませんか。"
                      studiedKanji={EMPTY_STUDIED_KANJI}
                    />
                    <button
                      type="button"
                      onClick={() => speakText("田中さんに伝えていただけませんか。", "JP")}
                      aria-label={t.common.listen}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--nook-ink-subtle)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-accent)]"
                    >
                      <SpeakerIcon />
                    </button>
                  </div>
                  <div className="text-[var(--nook-ink-subtle)]">
                    {isPt
                      ? "Você poderia passar um recado para o Sr. Tanaka?"
                      : "Could you please pass a message to Mr. Tanaka?"}
                  </div>
                </div>
              </div>
            )}
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.reveal}
            </button>
          ) : (
            <ExampleGradeRow
              onReset={resetPreview}
              wrongLabel={t.common.wrong}
              rightLabel={t.common.right}
            />
          )}
        </div>
      )}

      {type === "nuance" && (() => {
        const options = [
          {
            label: "田中さんに伝えていただけませんか。",
            correct: true,
          },
          {
            label: "田中さんに伝えなさい。",
            correct: false,
          },
          {
            label: "田中さんに伝えるな。",
            correct: false,
          },
        ];
        return (
          <div className="space-y-4">
            <p className="text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
              {isPt
                ? "Qual forma soa mais educada e natural para pedir a um colega que passe um recado?"
                : "Which phrasing sounds polite and natural when asking a colleague to pass along a message?"}
            </p>
            <div className="space-y-2.5">
              {options.map((opt, idx) => {
                let cls =
                  "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]";
                if (pickedChoice !== null) {
                  if (opt.correct) {
                    cls =
                      "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
                  } else if (idx === pickedChoice) {
                    cls =
                      "border-[var(--nook-danger)] bg-[var(--nook-danger-soft)] text-[var(--nook-ink)]";
                  } else {
                    cls =
                      "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] opacity-55";
                  }
                }
                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={pickedChoice !== null}
                    onClick={() => setPickedChoice(idx)}
                    className={`w-full rounded-xl border p-3.5 text-left text-sm transition-colors ${cls}`}
                  >
                    <RubyText text={opt.label} studiedKanji={EMPTY_STUDIED_KANJI} />
                  </button>
                );
              })}
            </div>

            {pickedChoice !== null && (
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  {isPt
                    ? "〜ていただけませんか é um pedido respeitoso entre colegas. 〜なさい soa como ordem de superior/pais, e 〜な é proibição ríspida."
                    : "〜ていただけませんか is a polite request. 〜なさい sounds like a command from a parent/teacher, and 〜な is a blunt prohibition."}
                </div>
                <button
                  type="button"
                  onClick={resetPreview}
                  className="w-full rounded-xl bg-[var(--nook-accent)] py-2.5 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  {t.common.continue}
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {type === "reading" && (() => {
        const segments = [
          { kanji: "明日", furigana: "あした" },
          { text: "は" },
          { kanji: "雨", furigana: "あめ" },
          { text: "が" },
          { kanji: "降", furigana: "ふ" },
          { text: "るかもしれません。" },
        ];
        return (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => speakText("明日は雨が降るかもしれません。", "JP")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
              >
                <SpeakerIcon />
                <span>{t.common.listen}</span>
              </button>
            </div>
            <p className="text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
              {segments.map((seg, idx) =>
                seg.kanji ? (
                  <ruby
                    key={idx}
                    onClick={() => setShownFuri((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    className={`furi-word ${shownFuri[idx] ? "shown" : ""}`}
                  >
                    {seg.kanji}
                    <rt>{seg.furigana}</rt>
                  </ruby>
                ) : (
                  <span key={idx}>{seg.text}</span>
                )
              )}
            </p>
            <p className="text-[11px] text-[var(--nook-ink-subtle)]">
              {isPt
                ? "Toque em qualquer kanji acima para revelar o furigana."
                : "Tap any kanji above to peek at its furigana."}
            </p>
            {revealed && (
              <div className="border-t border-[var(--nook-border)] pt-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                {isPt ? "Pode ser que chova amanhã." : "It might rain tomorrow."}
              </div>
            )}
            {!revealed ? (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="w-full rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {t.common.reveal}
              </button>
            ) : (
              <ExampleGradeRow
                onReset={resetPreview}
                wrongLabel={t.common.wrong}
                rightLabel={t.common.right}
              />
            )}
          </div>
        );
      })()}

      {type === "kanji" && (
        <div className="space-y-3">
          <KanjiCanvas
            key={`${locale}-${kanjiResetKey}`}
            payload={SAMPLE_KANJI_PAYLOAD[locale]}
            autoGuided={false}
            onGrade={(isRight) => {
              setKanjiNotice(
                isRight
                  ? isPt
                    ? "Boa! No estudo real, isso avança o cartão automaticamente."
                    : "Nice! In real Study, that advances the card automatically."
                  : isPt
                    ? "Sem problema. No estudo real, o cartão volta logo para reforçar."
                    : "No worries. In real Study, it comes right back for another try."
              );
              setKanjiResetKey((k) => k + 1);
            }}
          />
          {kanjiNotice && (
            <div className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs text-[var(--nook-accent)]">
              {kanjiNotice}
            </div>
          )}
        </div>
      )}

      {type === "speak" && (
        <div className="space-y-5">
          <div className="space-y-2 py-2 text-center">
            <div className="text-lg font-medium leading-loose text-[var(--nook-ink)] sm:text-xl">
              <RubyText
                text="田中さんは今席を外しています。"
                studiedKanji={EMPTY_STUDIED_KANJI}
              />
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {isPt
                ? "O Sr. Tanaka não está na mesa agora."
                : "Mr. Tanaka has stepped away from his desk right now."}
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setSpeakDemoMsg(
                    isPt
                      ? "No estudo real, o microfone ouve sua pronúncia e avalia na hora."
                      : "In real Study, the mic listens to your voice and gives instant feedback."
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
                <span>{isPt ? "Toque para falar" : "Tap to speak"}</span>
              </button>

              <button
                type="button"
                onClick={() => speakText("田中さんは今席を外しています。", "JP")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
              >
                <SpeakerIcon className="h-4 w-4" />
                <span>{t.common.listen}</span>
              </button>
            </div>

            {speakDemoMsg && (
              <div className="w-full space-y-2.5">
                <div className="rounded-xl bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs text-[var(--nook-accent)]">
                  {speakDemoMsg}
                </div>
                <button
                  type="button"
                  onClick={resetPreview}
                  className="w-full rounded-xl bg-[var(--nook-accent)] py-2.5 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  {t.common.continue}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {type === "listen" && (() => {
        const audioSentence = "雨が降りそうだから、傘を持って行ったほうがいいですよ。";
        const question = "話している人は何をすすめていますか。";
        const options = [
          { label: "雨が降りそうなので、傘を持って行くこと", correct: true },
          { label: "もう雪が降っているので、出かけるのをやめること", correct: false },
          { label: "途中で新しい傘を買うこと", correct: false },
        ];
        return (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-4 py-5 text-center">
              <button
                type="button"
                onClick={() => speakText(audioSentence, "JP", { rate: 0.96 })}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                <SpeakerIcon className="h-4 w-4" />
                <span>{t.common.listen}</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(audioSentence, "JP", { rate: 0.78 })}
                className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
              >
                {t.common.playSlowly}
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-medium leading-[2.1] text-[var(--nook-ink)] sm:text-sm">
                <RubyText text={question} studiedKanji={EMPTY_STUDIED_KANJI} />
              </div>
              <div className="space-y-2">
                {options.map((opt, idx) => {
                  let cls =
                    "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]";
                  if (pickedChoice !== null) {
                    if (opt.correct) {
                      cls =
                        "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
                    } else if (idx === pickedChoice) {
                      cls =
                        "border-[var(--nook-danger)] bg-[var(--nook-danger-soft)] text-[var(--nook-ink)]";
                    } else {
                      cls =
                        "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] opacity-55";
                    }
                  }
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={pickedChoice !== null}
                      onClick={() => setPickedChoice(idx)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs leading-[2] transition-colors sm:text-sm ${cls}`}
                    >
                      <RubyText text={opt.label} studiedKanji={EMPTY_STUDIED_KANJI} />
                    </button>
                  );
                })}
              </div>
            </div>

            {pickedChoice !== null && (
              <div className="space-y-3">
                <div className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 text-xs">
                  <div className="text-sm font-medium leading-loose text-[var(--nook-ink)]">
                    <RubyText text={audioSentence} studiedKanji={EMPTY_STUDIED_KANJI} />
                  </div>
                  <div className="leading-relaxed text-[var(--nook-ink-muted)]">
                    {isPt
                      ? "Parece que vai chover, então é melhor levar um guarda-chuva."
                      : "It looks like it’s going to rain, so you’d better take an umbrella."}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetPreview}
                  className="w-full rounded-xl bg-[var(--nook-accent)] py-2.5 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  {t.common.continue}
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {type === "cloze" && (
        <div className="space-y-4">
          <div className="text-xs text-[var(--nook-ink-muted)]">
            {isPt
              ? "Forma volitiva (〜ようと思っています: planejo)"
              : "Volitional form (〜ようと思っています: planning to)"}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
            <span>
              <RubyText text="来年、日本へ" studiedKanji={EMPTY_STUDIED_KANJI} />
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-sm">
              <span className="text-xs text-[var(--nook-ink-muted)]">
                <RubyText text="行く" reading="いく" studiedKanji={EMPTY_STUDIED_KANJI} /> →
              </span>
              <input
                type="text"
                value={clozeInput}
                onChange={(e) => {
                  cancelRomajiCaretRaf();
                  const raw = e.target.value;
                  setClozeChecked(null);
                  const isComposing = Boolean(
                    (e.nativeEvent as InputEvent | undefined)?.isComposing
                  );
                  if (isComposing) {
                    setClozeInput(raw);
                    return;
                  }
                  const target = e.currentTarget;
                  const caret = target.selectionStart ?? raw.length;
                  const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
                  setClozeInput(value);
                  if (value !== raw) {
                    romajiCaretRafRef.current = requestAnimationFrame(() => {
                      romajiCaretRafRef.current = null;
                      try {
                        if (document.activeElement === target && target.value === value) {
                          const pos = Math.min(nextCaret, value.length);
                          target.setSelectionRange(pos, pos);
                        }
                      } catch {
                        // Ignore selection errors
                      }
                    });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === "Enter" && !clozeChecked) {
                    e.preventDefault();
                    handleCheckCloze();
                  }
                }}
                placeholder={t.study.typePlaceholder}
                className="w-28 bg-transparent text-base font-medium text-[var(--nook-ink)] focus:outline-none sm:w-36"
              />
            </span>
            <span>
              <RubyText text="と思っています。" studiedKanji={EMPTY_STUDIED_KANJI} />
            </span>
          </div>

          {clozeChecked && (
            <div
              className={`space-y-1 rounded-xl border p-3.5 text-xs ${
                clozeChecked.passed
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                  : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
              }`}
            >
              <div
                className={`font-semibold ${
                  clozeChecked.passed
                    ? "text-[var(--nook-accent)]"
                    : "text-[var(--nook-warn)]"
                }`}
              >
                {clozeChecked.passed
                  ? t.study.correct
                  : `${t.study.expected}: 行こう（いこう）`}
              </div>
              <div className="leading-relaxed text-[var(--nook-ink)]">
                {clozeChecked.feedback}
              </div>
            </div>
          )}

          {!clozeChecked ? (
            <button
              type="button"
              onClick={handleCheckCloze}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.check}
            </button>
          ) : (
            <button
              type="button"
              onClick={resetPreview}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-2.5 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.continue}
            </button>
          )}
        </div>
      )}

      {type === "transform" && (
        <div className="space-y-3.5">
          <div className="text-sm font-medium text-[var(--nook-ink)]">
            {isPt
              ? "Reescreva como um conselho amigável usando 〜たほうがいいですよ:"
              : "Rewrite as gentle advice using 〜たほうがいいですよ:"}
          </div>
          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 text-sm italic leading-loose text-[var(--nook-ink-muted)]">
            “
            <RubyText text="毎日少し運動します。" studiedKanji={EMPTY_STUDIED_KANJI} />”
          </div>
          <textarea
            rows={3}
            value={textInput}
            onChange={(e) => {
              cancelRomajiCaretRaf();
              const raw = e.target.value;
              const isComposing = Boolean((e.nativeEvent as InputEvent | undefined)?.isComposing);
              if (isComposing) {
                setTextInput(raw);
                return;
              }
              const target = e.currentTarget;
              const caret = target.selectionStart ?? raw.length;
              const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
              setTextInput(value);
              if (value !== raw) {
                romajiCaretRafRef.current = requestAnimationFrame(() => {
                  romajiCaretRafRef.current = null;
                  try {
                    if (document.activeElement === target && target.value === value) {
                      const pos = Math.min(nextCaret, value.length);
                      target.setSelectionRange(pos, pos);
                    }
                  } catch {
                    // Ignore selection errors
                  }
                });
              }
            }}
            placeholder={
              isPt ? "Digite a frase reescrita..." : "Write the rewritten sentence..."
            }
            className="min-h-[96px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />
          {revealed && (
            <div className="space-y-1 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] p-3.5 text-xs">
              <div className="font-semibold text-[var(--nook-accent)]">
                {isPt ? "Exemplo natural:" : "Model answer:"}
              </div>
              <div className="text-sm text-[var(--nook-ink)]">
                <RubyText
                  text="毎日少し運動したほうがいいですよ。"
                  studiedKanji={EMPTY_STUDIED_KANJI}
                />
              </div>
            </div>
          )}
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setTextInput((prev) => finalizeJapaneseRomaji(prev));
                setRevealed(true);
              }}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.check}
            </button>
          ) : (
            <button
              type="button"
              onClick={resetPreview}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-2.5 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.continue}
            </button>
          )}
        </div>
      )}

      {type === "produce" && (
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-accent)]">
              {isPt ? "Expresse em japonês" : "Express in Japanese"}
            </div>
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-3 text-sm font-medium leading-relaxed text-[var(--nook-ink)]">
              {isPt
                ? "Pretendo ficar em casa e ler livros com calma no fim de semana."
                : "I plan to stay home and read calmly this weekend."}
            </div>
          </div>
          <textarea
            rows={3}
            value={textInput}
            onChange={(e) => {
              cancelRomajiCaretRaf();
              const raw = e.target.value;
              const isComposing = Boolean((e.nativeEvent as InputEvent | undefined)?.isComposing);
              if (isComposing) {
                setTextInput(raw);
                return;
              }
              const target = e.currentTarget;
              const caret = target.selectionStart ?? raw.length;
              const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
              setTextInput(value);
              if (value !== raw) {
                romajiCaretRafRef.current = requestAnimationFrame(() => {
                  romajiCaretRafRef.current = null;
                  try {
                    if (document.activeElement === target && target.value === value) {
                      const pos = Math.min(nextCaret, value.length);
                      target.setSelectionRange(pos, pos);
                    }
                  } catch {
                    // Ignore selection errors
                  }
                });
              }
            }}
            placeholder={isPt ? "Escreva em japonês..." : "Write in Japanese..."}
            className="min-h-[96px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />
          {revealed && (
            <div className="space-y-1.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] p-3.5 text-xs">
              <div className="font-semibold text-[var(--nook-accent)]">
                {t.study.correct}
              </div>
              <div className="text-sm leading-loose text-[var(--nook-ink)]">
                <RubyText
                  text="週末は家でゆっくり本を読むつもりです。"
                  studiedKanji={EMPTY_STUDIED_KANJI}
                />
              </div>
              <div className="text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Qualquer frase natural em japonês que passe a mesma ideia é aceita."
                  : "Any natural Japanese phrasing that expresses this idea is accepted."}
              </div>
            </div>
          )}
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setTextInput((prev) => finalizeJapaneseRomaji(prev));
                setRevealed(true);
              }}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-3 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.check}
            </button>
          ) : (
            <button
              type="button"
              onClick={resetPreview}
              className="w-full rounded-xl bg-[var(--nook-accent)] py-2.5 text-sm font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.common.continue}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
