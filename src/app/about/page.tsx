"use client";

import { useState } from "react";
import type { ExerciseType } from "@/types/nook";

interface ExercisePreview {
  type: ExerciseType;
  label: string;
  quickEligible: boolean;
  aiOnly?: boolean;
  summary: string;
  exampleTag: string;
  exampleFront: string;
  exampleDetail: string;
}

const EXERCISE_PREVIEWS: ExercisePreview[] = [
  {
    type: "vocab",
    label: "Vocab",
    quickEligible: true,
    summary: "Contextual sentence recall — tap to flip, then mark Wrong or Right.",
    exampleTag: "MNN L33 · Vocab",
    exampleFront: "伝える (つたえる)",
    exampleDetail: "to convey, to pass on a message — 田中さんに伝えていただけませんか。",
  },
  {
    type: "nuance",
    label: "Nuance",
    quickEligible: true,
    summary: "Pick the natural phrasing between close textbook cousins with instant explanation.",
    exampleTag: "MNN L33 · Nuance",
    exampleFront: "Politely ask a colleague to pass along a message:",
    exampleDetail: "「伝えていただけませんか」 vs 「伝えなさい」 (commanding)",
  },
  {
    type: "reading",
    label: "Reading",
    quickEligible: true,
    summary: "Natural sentence with tap-to-reveal furigana only when you actually need a hint.",
    exampleTag: "MNN L32 · Reading",
    exampleFront: "明日は雨が降るかもしれません。",
    exampleDetail: "Tap any kanji to peek at its reading, then flip to check meaning.",
  },
  {
    type: "kanji",
    label: "Kanji",
    quickEligible: true,
    summary: "Generous stylus-friendly Freestyle canvas with automatic stroke order checks and Guided stroke overlays.",
    exampleTag: "BKB L16 · Kanji",
    exampleFront: "[と]める — to stop",
    exampleDetail: "Draw 止 — stroke order and direction are checked automatically.",
  },
  {
    type: "cloze",
    label: "Cloze",
    quickEligible: false,
    summary: "Fill the exact conjugated form in context (auto-checked); paused during Quick only.",
    exampleTag: "Défi 3 U5 · Cloze",
    exampleFront: "Bien qu’il _____ (pleuvoir), nous sortons marcher.",
    exampleDetail: "Target: pleuve (subjonctif présent after bien que).",
  },
  {
    type: "transform",
    label: "Transform",
    quickEligible: false,
    aiOnly: true,
    summary: "Rewrite a sentence into a target grammar structure with automatic AI naturalness check. Included on AI-enabled accounts only (hidden otherwise).",
    exampleTag: "MNN L32 · Transform",
    exampleFront: "Rewrite as gentle advice: 毎日少し運動します。",
    exampleDetail: "毎日少し運動したほうがいいですよ。",
  },
  {
    type: "produce",
    label: "Produce",
    quickEligible: false,
    aiOnly: true,
    summary: "Write your own original sentence using a target pattern — checked by AI for naturalness. Included on AI-enabled accounts only (hidden otherwise).",
    exampleTag: "Défi 3 U4 · Produce",
    exampleFront: "Write one sentence using en + gérondif.",
    exampleDetail: "J’apprends beaucoup en lisant un peu chaque matin.",
  },
  {
    type: "speak",
    label: "Speak",
    quickEligible: true,
    summary: "Speak target phrases aloud with TTS audio — uses browser speech recognition for everyone (no AI required), or native AI audio pronunciation checks on AI-enabled accounts. Paused when Can speak is unchecked.",
    exampleTag: "MNN L33 · Speak",
    exampleFront: "田中さんは今席を外しています。",
    exampleDetail: "Listen to the model phrase, tap to speak, and verify your phrasing.",
  },
  {
    type: "listen",
    label: "Listen",
    quickEligible: true,
    summary: "Audio-first comprehension with rotating clips, shuffled choices, and an understated Play slowly option — works for everyone using browser audio (no AI required). Paused when Can listen is unchecked.",
    exampleTag: "MNN L32 · Listen",
    exampleFront: "What is the speaker suggesting?",
    exampleDetail: "Listen first, pick the best match, then reveal the transcript and grammar note.",
  },
];

export default function AboutPage() {
  const [activeType, setActiveType] = useState<ExerciseType>("vocab");
  const current =
    EXERCISE_PREVIEWS.find((e) => e.type === activeType) ?? EXERCISE_PREVIEWS[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">About nook</h1>
        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          A quiet study corner built for real textbook progress — without streaks, overdue anxiety, or clutter.
        </p>
      </div>

      {/* 3 short principle tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--nook-accent)]">
            Smart recall
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Typed, drawn, choice, listening, and spoken answers check automatically; recognition cards use simple Wrong or Right. JP leans 40% vocab / 40% kanji / 20% grammar and listening; FR balances every format equally.
          </p>
        </div>

        <div className="space-y-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--nook-accent)]">
            Zero guilt
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            No streaks, no red overdue counters, and plants never wilt when life gets busy.
          </p>
        </div>

        <div className="space-y-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--nook-accent)]">
            Your textbooks
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Grounded in Minna no Nihongo, Basic Kanji Book, Défi, and your own class Google Docs.
          </p>
        </div>
      </div>

      {/* Interactive visual Exercise Types pill switcher */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--nook-ink)]">Exercise types</h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            Tap any format to preview
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EXERCISE_PREVIEWS.map((ex) => {
            const selected = ex.type === activeType;
            return (
              <button
                key={ex.type}
                type="button"
                onClick={() => setActiveType(ex.type)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {ex.label}
              </button>
            );
          })}
        </div>

        {/* Miniature live card preview */}
        <div className="space-y-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[var(--nook-ink-muted)]">
              {current.exampleTag}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {current.aiOnly ? (
                <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
                  AI · Invite-only
                </span>
              ) : (
                <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-subtle)]">
                  Works without AI
                </span>
              )}
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                  current.quickEligible
                    ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "bg-[var(--nook-surface-2)] text-[var(--nook-ink-subtle)]"
                }`}
              >
                {current.quickEligible ? "Included in Quick only" : "Full session"}
              </span>
            </div>
          </div>
          <div className="text-base font-medium text-[var(--nook-ink)]">
            {current.exampleFront}
          </div>
          <div className="text-xs text-[var(--nook-ink-muted)]">
            {current.exampleDetail}
          </div>
          <div className="border-t border-[var(--nook-border)] pt-2.5 text-xs text-[var(--nook-ink-subtle)]">
            {current.summary}
          </div>
        </div>
      </section>

      {/* Open visual reference cards (no accordions, no ··· bullet, no Weak spots Open link) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            Sprint and Maintenance
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Active lessons sit in Sprint until every item reaches 4× Right, then automatically graduate to calm FSRS Maintenance. Older completed lessons trickle in reverse-chronologically and jump 30+ days out on first-sight Right.
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            Weak spots
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Cards you miss twice or more gather quietly at the top of Lessons so you can revisit tricky grammar or kanji intentionally whenever you want.
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
              Desk: Read, Essays, and Chat
            </h3>
            <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
              Read works offline · Essays &amp; Chat AI
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Desk gathers longer immersion in one calm tab: graded Short Reads and Tadoku-style Mini-Books with smart furigana and audio (no AI needed), weekly Essays (1 shared credit/week across JP and FR), and voice-first Chat with automatic topic mixes and calm end-of-chat feedback.
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            Living garden
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Study cards water the matching language’s active plant (JP cards water your Japanese plant and FR cards water your French plant; 6 full days of effort from Seed to Full Bloom, capped at 1 daily goal/day). Graduating lessons, finishing weekly essays, completing 2 full chats in a week, and finishing a Mini-Book (Wisteria for JP, Rose for FR) add botanical specimens that evolve at 3, 6, and 12 of a kind.
          </p>
          <p className="pt-0.5 text-[11px] leading-relaxed text-[var(--nook-ink-subtle)]">
            Daily goal: 220 effort pts (5 pts for Vocab, Nuance, Reading, Listen · 10 pts for Kanji, Cloze, Transform, Produce, Speak · +44 pts / +1 pip for your first Short Read of the day).
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            Quick only, Can speak, and Can listen
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Toggle Quick only on the Study page when you’re on the go (keeps Vocab, Nuance, Reading, Listen, Speak, and Kanji; pauses longer typed exercises). Uncheck Can speak or Can listen whenever you’re studying somewhere quiet.
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            Pause / Trip mode
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            Heading out of town? Flip Pause / Trip mode in Settings and all FSRS review timestamps shift cleanly forward when you return.
          </p>
        </div>
      </div>
    </div>
  );
}
