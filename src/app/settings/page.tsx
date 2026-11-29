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
    cloudUser,
    syncStatus,
    syncError,
    pendingOfflineCount,
    refreshFromCloud,
    signOutCloud,
    clearDemoDataKeepLessons,
  } = useNook();

  const [syncingDocs, setSyncingDocs] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [needsGoogleReconnect, setNeedsGoogleReconnect] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [magicLinkSending, setMagicLinkSending] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [clearingDemo, setClearingDemo] = useState(false);
  const [clearNotice, setClearNotice] = useState<string | null>(null);

  const tripActive = Boolean(state.settings.tripModeStartedAt);
  const supabaseReady = isSupabaseConfigured();

  const handleSyncDocs = async () => {
    setSyncingDocs(true);
    setSyncMessage(null);
    setNeedsGoogleReconnect(false);
    try {
      const res = await fetch("/api/sync/docs", { method: "POST" });
      const data = (await res.json()) as {
        syncedAt?: string;
        newItems?: StudyItem[];
        message?: string;
        error?: string;
        needsReconnect?: boolean;
      };
      if (!res.ok) {
        setSyncMessage(data.error ?? "Google Docs sync failed.");
        if (data.needsReconnect || res.status === 401) {
          setNeedsGoogleReconnect(true);
        }
      } else {
        mergeSyncedDocItems(data.newItems ?? [], data.syncedAt ?? new Date().toISOString());
        setSyncMessage(data.message ?? "Google Docs checked.");
      }
    } catch {
      setSyncMessage("Network error while checking Google Docs.");
    } finally {
      setSyncingDocs(false);
    }
  };

  const handleEmailMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailInput.trim();
    if (!email) return;
    setAuthError(null);
    setAuthNotice(null);
    setMagicLinkSending(true);
    try {
      const client = createSupabaseBrowserClient();
      if (!client) return;
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setAuthError(error.message);
      } else {
        setAuthNotice(
          `Magic sign-in link sent to ${email}. Open it on this device to connect cloud sync.`
        );
        setEmailInput("");
      }
    } finally {
      setMagicLinkSending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthNotice(null);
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

  const handleClearDemoData = async () => {
    setClearingDemo(true);
    setClearNotice(null);
    try {
      await clearDemoDataKeepLessons();
      setClearNotice(
        "Cleared garden blooms, weak spots, and sample essays — all your checked lessons were kept intact."
      );
    } finally {
      setClearingDemo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">Settings</h1>
        <p className="text-xs text-[var(--nook-ink-muted)]">
          Calm defaults that stay out of your way.
        </p>
      </div>

      {/* Multi-device Cloud Sync + Offline Queue Status */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[var(--nook-ink)]">
                {supabaseReady ? "Multi-device cloud sync" : "Local mode"}
              </span>
              {cloudUser && (
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    syncStatus === "error"
                      ? "bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
                      : syncStatus === "offline"
                        ? "bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
                        : "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  }`}
                >
                  {syncStatus === "syncing"
                    ? "Syncing..."
                    : syncStatus === "offline"
                      ? pendingOfflineCount > 0
                        ? `Offline (${pendingOfflineCount} queued)`
                        : "Offline"
                      : syncStatus === "error"
                        ? pendingOfflineCount > 0
                          ? `Retry queued (${pendingOfflineCount})`
                          : "Sync issue"
                        : "Synced"}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {cloudUser
                ? `Signed in as ${cloudUser.email ?? "your account"}. Every rep, lesson state, garden bloom, and essay syncs across your phone and laptop — and queues offline automatically when disconnected.`
                : supabaseReady
                  ? "Sign in with the same account on your phone and laptop to sync your FSRS progress, lessons, garden, and essays automatically."
                  : "Running with local browser storage. Add Supabase keys in your environment to enable multi-device cloud sync."}
            </p>
          </div>

          {cloudUser && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                disabled={syncStatus === "syncing"}
                onClick={() => void refreshFromCloud()}
                className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
              >
                {syncStatus === "syncing" ? "Syncing..." : "Refresh"}
              </button>
              <button
                type="button"
                onClick={() => void signOutCloud()}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
              >
                Sign out
              </button>
            </div>
          )}
        </div>

        {supabaseReady && !cloudUser && (
          <div className="space-y-3 border-t border-[var(--nook-border)] pt-4">
            <form onSubmit={handleEmailMagicLink} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={magicLinkSending || !emailInput.trim()}
                className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity disabled:opacity-50"
              >
                {magicLinkSending ? "Sending..." : "Email magic link"}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-[var(--nook-ink-subtle)]">
                Or connect Google (also enables read-only Google Docs sync)
              </span>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="shrink-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)]"
              >
                Sign in with Google
              </button>
            </div>
          </div>
        )}

        {authNotice && (
          <div className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-accent)]">
            {authNotice}
          </div>
        )}

        {(authError || syncError) && (
          <p className="text-xs text-[var(--nook-danger)]">{authError ?? syncError}</p>
        )}
      </section>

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
              After a Freestyle miss, immediately show stroke-order ghost guides so you reinforce muscle memory.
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

      {/* Google Docs Sync with 1-click Reconnect Google */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              Google Docs sync
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              Incrementally pulls new blocks from your French & Japanese teacher docs and personal notes into Sprint using OpenRouter without duplicating previous cards.
            </p>
            {state.settings.lastDocsSyncedAt && (
              <p className="text-xs text-[var(--nook-ink-subtle)]">
                Last checked:{" "}
                {new Date(state.settings.lastDocsSyncedAt).toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {supabaseReady && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  needsGoogleReconnect
                    ? "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                Reconnect Google
              </button>
            )}
            <button
              type="button"
              disabled={syncingDocs}
              onClick={handleSyncDocs}
              className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
            >
              {syncingDocs ? "Syncing..." : "Sync now"}
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
            {syncMessage}
          </div>
        )}
      </section>

      {/* Clean Reset (clears demo garden/weak spots/essays while keeping checked lessons) */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              Fresh start (keep lessons)
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              Clears your Garden blooms, resets your sprout to Seed, and clears Weak Spots &amp; Essays — while keeping every checked lesson intact.
            </p>
          </div>

          <button
            type="button"
            disabled={clearingDemo}
            onClick={() => void handleClearDemoData()}
            className="shrink-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-danger)] hover:text-[var(--nook-danger)] disabled:opacity-50"
          >
            {clearingDemo ? "Clearing..." : "Clear garden & weak spots"}
          </button>
        </div>

        {clearNotice && (
          <div className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-accent)]">
            {clearNotice}
          </div>
        )}
      </section>
    </div>
  );
}
