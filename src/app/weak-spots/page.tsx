"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import type { StudyItem } from "@/types/nook";

function describeItem(item: StudyItem): { primary: string; secondary: string } {
  switch (item.exerciseType) {
    case "vocab": {
      const p = item.payload as { word: string; meaning: string };
      return { primary: p.word, secondary: p.meaning };
    }
    case "nuance": {
      const p = item.payload as { prompt: string };
      return { primary: p.prompt, secondary: "Nuance" };
    }
    case "reading": {
      const p = item.payload as { translation: string };
      return { primary: p.translation, secondary: "Reading" };
    }
    case "kanji": {
      const p = item.payload as { fullWord: string; promptMeaning: string };
      return { primary: p.fullWord, secondary: p.promptMeaning };
    }
    case "cloze": {
      const p = item.payload as { cue: string; answerDisplay: string };
      return { primary: p.answerDisplay, secondary: p.cue };
    }
    case "transform": {
      const p = item.payload as { cue: string; sourceSentence: string };
      return { primary: p.sourceSentence, secondary: p.cue };
    }
    case "produce": {
      const p = item.payload as { cue: string; patternHint: string };
      return { primary: p.cue, secondary: p.patternHint };
    }
    case "speak": {
      const p = item.payload as { targetText: string; englishGloss: string };
      return { primary: p.targetText, secondary: p.englishGloss };
    }
    case "listen": {
      const p = item.payload as { variants?: Array<{ question: string; transcript: string }> };
      const first = p.variants?.[0];
      return {
        primary: first?.question ?? "Listening comprehension",
        secondary: first?.transcript ?? "Listen",
      };
    }
  }
}

export default function WeakSpotsPage() {
  const router = useRouter();
  const { units, weakSpots, setFocusUnitId } = useNook();
  const unitById = new Map(units.map((u) => [u.id, u]));

  const handleDrill = (unitId: string) => {
    setFocusUnitId(unitId);
    router.push("/");
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/lessons"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← Back to Lessons
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">Weak spots</h1>
        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          Items you’ve missed repeatedly across unlocked lessons. Drill a lesson calmly whenever you feel ready.
        </p>
      </div>

      {weakSpots.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--nook-ink)]">No weak spots right now</p>
          <p className="mt-1 text-xs text-[var(--nook-ink-muted)]">
            Cards you miss twice or more will gather here automatically.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
          {weakSpots.map(({ item, review }) => {
            const unit = unitById.get(item.unitId);
            const { primary, secondary } = describeItem(item);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--nook-ink-muted)]">
                    <span className="font-mono">{unit?.code ?? item.unitId}</span>
                    <span>·</span>
                    <span className="capitalize">{item.exerciseType}</span>
                    <span>·</span>
                    <span className="text-[var(--nook-warn)]">
                      Missed {review.lapseCount}×
                    </span>
                  </div>
                  <div className="truncate text-sm font-medium text-[var(--nook-ink)]">
                    {primary}
                  </div>
                  <div className="truncate text-xs text-[var(--nook-ink-muted)]">
                    {secondary}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDrill(item.unitId)}
                  className="shrink-0 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
                >
                  Drill
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
