"use client";

import { useState } from "react";
import { useNook } from "@/context/NookProvider";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { StudyItem } from "@/types/nook";

export default function SettingsPage() {
  const {
    state,
    setShowAllLang,
    setAutoGuidedKanji,
    setTripMode,
    mergeSyncedDocItems,
  } = useNook();

  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const tripActive = Boolean(state.settings.tripModeStartedAt);
  const supabaseReady = isSupabaseConfigured();

  const handleSyncDocs = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/sync/docs", { method: "POST" });
      const data = (await res.json()) as {
        syncedAt?: string;
        newItems?: StudyItem[];
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setSyncMessage(data.error ?? "Google Docs sync failed.");
      } else {
        mergeSyncedDocItems(data.newItems ?? [], data.syncedAt ?? new Date().toISOString());
        setSyncMessage(data.message ?? "Google Docs checked.");
      }
    } catch {
      setSyncMessage("Network error while checking Google Docs.");
    } finally {
      setSyncing(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    const client = createSupabaseBrowserClient();
    if (!client) return;
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        scopes: "https://www.googleapis.com/auth/documents.readonly",
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) setAuthError(error.message);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">Settings</h1>
        <p className="text-xs text-[var(--nook-ink-muted)]">
          Calm defaults that stay out of your way.
        </p>
      </div>

      {/* Pause / Trip Mode */}
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              Pause / Trip mode
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              Going on vacation or taking a break? Freeze all FSRS due dates so you come back to zero overdue backlog.
            </p>
            {tripActive && state.settings.tripModeStartedAt && (
              <p className="pt-1 text-xs font-medium text-[var(--nook-warn)]">
                Paused since{" "}
                {new Date(state.settings.tripModeStartedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTripMode(!tripActive)}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
              tripActive
                ? "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
            }`}
          >
            {tripActive ? "Resume study" : "Pause reviews"}
          </button>
        </div>
      </section>

      {/* Study preferences */}
      <section className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        <label className="flex cursor-pointer items-start justify-between gap-4 p-5">
          <div className="space-y-1">
            <div className="text-sm font-medium text-[var(--nook-ink)]">
              Show “All” mixed language toggle
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              Include an interleaved JP + FR stream in the top bar alongside individual JP and FR filters.
            </p>
          </div>
          <input
            type="checkbox"
            className="nook-check mt-0.5"
            checked={state.settings.showAllLang}
            onChange={(e) => setShowAllLang(e.target.checked)}
          />
        </label>

        <label className="flex cursor-pointer items-start justify-between gap-4 p-5">
          <div className="space-y-1">
            <div className="text-sm font-medium text-[var(--nook-ink)]">
              Auto-fallback to Guided on Kanji miss
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              After a Freestyle miss, immediately show stroke-order ghost guides so you reinforce muscle memory (Guided never counts as Right).
            </p>
          </div>
          <input
            type="checkbox"
            className="nook-check mt-0.5"
            checked={state.settings.autoGuidedKanji}
            onChange={(e) => setAutoGuidedKanji(e.target.checked)}
          />
        </label>
      </section>

      {/* Google Docs Sync */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              Google Docs sync
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              Incrementally pulls new blocks from your French & Japanese teacher docs and personal notes into Sprint without duplicating previous cards.
            </p>
            {state.settings.lastDocsSyncedAt && (
              <p className="text-xs text-[var(--nook-ink-subtle)]">
                Last checked:{" "}
                {new Date(state.settings.lastDocsSyncedAt).toLocaleString()}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncDocs}
            className="shrink-0 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
          >
            {syncing ? "Syncing..." : "Sync now"}
          </button>
        </div>

        {syncMessage && (
          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
            {syncMessage}
          </div>
        )}
      </section>

      {/* Cloud Sync / Local Mode */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              {supabaseReady ? "Cloud account" : "Local development mode"}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {supabaseReady
                ? "Sign in with Google to sync FSRS progress across devices and authorize read-only Google Docs access."
                : "Running cleanly with local browser persistence and deterministic offline grading. Add Supabase & OpenRouter keys in .env.local whenever you’re ready for multi-device sync."}
            </p>
          </div>

          {supabaseReady && (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
            >
              Sign in with Google
            </button>
          )}
        </div>

        {authError && (
          <p className="text-xs text-[var(--nook-danger)]">{authError}</p>
        )}
      </section>
    </div>
  );
}
