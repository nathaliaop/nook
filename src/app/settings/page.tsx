"use client";

import { useRef, useState } from "react";
import { buildDefaultState, useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  createBackupPayload,
  formatBackupFilename,
  parseBackupPayload,
  type BackupSummary,
} from "@/lib/backup";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { ReadingProgressState } from "@/lib/reading-progress";
import type { NookStoreState, StudyItem, UiLocale } from "@/types/nook";

export default function SettingsPage() {
  const {
    state,
    uiLocale,
    setUiLocale,
    units,
    readingProgress,
    customReadings,
    setShowAllLang,
    setAutoGuidedKanji,
    setTripMode,
    mergeSyncedDocItems,
    restoreBackupState,
    cloudUser,
    syncStatus,
    syncError,
    pendingOfflineCount,
    refreshFromCloud,
    signOutCloud,
  } = useNook();
  const { t } = useMessages();

  const [syncingDocs, setSyncingDocs] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [needsGoogleReconnect, setNeedsGoogleReconnect] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [magicLinkSending, setMagicLinkSending] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    state: NookStoreState;
    summary: BackupSummary;
    readingProgress?: ReadingProgressState;
    customReadings?: GradedReadingItem[];
  } | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const tripActive = Boolean(state.settings.tripModeStartedAt);
  const supabaseReady = isSupabaseConfigured();

  const handleDownloadBackup = () => {
    setBackupError(null);
    setBackupNotice(null);
    const now = new Date();
    const payload = createBackupPayload(state, now, {
      readingProgress,
      customReadings,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = formatBackupFilename(now);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupNotice(`Saved ${formatBackupFilename(now)} to your device.`);
  };

  const handleSelectBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBackupError(null);
    setBackupNotice(null);
    setPendingRestore(null);

    try {
      const text = await file.text();
      const parsed = parseBackupPayload(text, buildDefaultState(new Date()));
      if (!parsed.ok) {
        setBackupError(parsed.error);
        return;
      }
      setPendingRestore({
        state: parsed.state,
        summary: parsed.summary,
        readingProgress: parsed.readingProgress,
        customReadings: parsed.customReadings,
      });
    } catch {
      setBackupError("Could not read that file.");
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;
    setRestoringBackup(true);
    setBackupError(null);
    setBackupNotice(null);
    try {
      await restoreBackupState(pendingRestore.state, {
        readingProgress: pendingRestore.readingProgress,
        customReadings: pendingRestore.customReadings,
      });
      setBackupNotice(
        cloudUser
          ? "Backup restored locally and synced to your cloud account."
          : "Backup restored on this device."
      );
      setPendingRestore(null);
    } catch (err) {
      setBackupError(
        err instanceof Error
          ? `Restored locally, but cloud sync hit an error: ${err.message}`
          : "Restored locally, but cloud sync could not complete."
      );
      setPendingRestore(null);
    } finally {
      setRestoringBackup(false);
    }
  };

  const handleSyncDocs = async () => {
    setSyncingDocs(true);
    setSyncMessage(null);
    setNeedsGoogleReconnect(false);
    try {
      const activeUnitIds = {
        JP: getActiveUnitIdForLanguage(units, state.unitStates, "JP"),
        FR: getActiveUnitIdForLanguage(units, state.unitStates, "FR"),
      };
      const res = await fetch("/api/sync/docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activeUnitIds }),
      });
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

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">{t.settings.title}</h1>
        <p className="text-xs text-[var(--nook-ink-muted)]">{t.settings.subtitle}</p>
      </div>

      {/* Interface & Explanations Language: English | Português */}
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              {t.settings.interfaceLanguage}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {t.settings.interfaceLanguageDesc}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.settings.interfaceLanguage}
            className="inline-flex shrink-0 items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium"
          >
            {(
              [
                { key: "pt" as UiLocale, label: t.settings.portugueseOption },
                { key: "en" as UiLocale, label: t.settings.englishOption },
              ] as const
            ).map((opt) => {
              const active = uiLocale === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setUiLocale(opt.key)}
                  className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                    active
                      ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                      : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multi-device Cloud Sync + Offline Queue Status */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[var(--nook-ink)]">
                {supabaseReady ? t.settings.cloudSync : t.settings.localMode}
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
              {t.settings.tripMode}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {t.settings.tripModeDesc}
            </p>
            {tripActive && state.settings.tripModeStartedAt && (
              <p className="pt-1 text-xs font-medium text-[var(--nook-warn)]">
                {t.settings.tripActive} ·{" "}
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
            {tripActive ? t.settings.resumeReviews : t.settings.pauseReviews}
          </button>
        </div>
      </section>

      {/* Study preferences */}
      <section className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        <label className="flex cursor-pointer items-start justify-between gap-4 p-5">
          <div className="space-y-1">
            <div className="text-sm font-medium text-[var(--nook-ink)]">
              {t.settings.showAllLang}
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {t.settings.showAllLangDesc}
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
              {t.settings.autoGuidedKanji}
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {t.settings.autoGuidedKanjiDesc}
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
              {t.settings.docsSyncTitle}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {t.settings.docsSyncDesc}
            </p>
            {state.settings.lastDocsSyncedAt && (
              <p className="text-xs text-[var(--nook-ink-subtle)]">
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
                Google
              </button>
            )}
            <button
              type="button"
              disabled={syncingDocs}
              onClick={handleSyncDocs}
              className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
            >
              {syncingDocs ? t.settings.checkingDocs : t.settings.syncDocsBtn}
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
            {syncMessage}
          </div>
        )}
      </section>

      {/* Quiet JSON Backup & Restore */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              {t.settings.backupTitle}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {t.settings.backupDesc}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleSelectBackupFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
            >
              {t.settings.downloadBackup}
            </button>
            <button
              type="button"
              disabled={restoringBackup}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
            >
              {t.settings.restoreBackup}
            </button>
          </div>
        </div>

        {pendingRestore && (
          <div className="space-y-3 rounded-xl border border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] p-3.5 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--nook-ink)]">
                Restore snapshot from{" "}
                {new Date(pendingRestore.summary.exportedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
                ?
              </div>
              <div className="text-[var(--nook-ink-muted)]">
                {pendingRestore.summary.studiedUnitCount} studied lessons ·{" "}
                {pendingRestore.summary.reviewCount} reviews ·{" "}
                {pendingRestore.summary.bloomCount} garden blooms ·{" "}
                {pendingRestore.summary.essayCount} essays
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={restoringBackup}
                onClick={() => void handleConfirmRestore()}
                className="rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-50"
              >
                {restoringBackup ? "Restoring..." : "Confirm restore"}
              </button>
              <button
                type="button"
                disabled={restoringBackup}
                onClick={() => setPendingRestore(null)}
                className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {backupNotice && (
          <div className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-accent)]">
            {backupNotice}
          </div>
        )}

        {backupError && (
          <p className="text-xs text-[var(--nook-danger)]">{backupError}</p>
        )}
      </section>
    </div>
  );
}
