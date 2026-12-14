"use client";

import { useEffect, useRef, useState } from "react";
import { AiCreditsCard } from "@/components/settings/AiCreditsCard";
import { KoreaderSettingsCard } from "@/components/settings/KoreaderSettingsCard";
import { buildDefaultState, useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  createBackupPayload,
  formatBackupFilename,
  parseBackupPayload,
  type BackupSummary,
} from "@/lib/backup";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE } from "@/lib/doc-sync-schedule";
import { getActiveTimezone, getTimezoneShortLabel } from "@/lib/fsrs";
import { setStudyTimePaused, useStudyTimePaused } from "@/lib/study-time-pause";
import {
  listDailyBackupSnapshots,
  type DailyBackupRecord,
} from "@/lib/storage/daily-backups";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { ReadingProgressState } from "@/lib/reading-progress";
import type { NookStoreState, StudyItem, StudyLanguageMode, UiLocale } from "@/types/nook";

function localizeSyncError(message: string | null, isPt: boolean): string | null {
  if (!message || !isPt) return message;
  switch (message) {
    case "Queued offline for retry":
      return "Salvo na fila offline para tentar novamente";
    case "Unable to sync with cloud":
      return "Não foi possível sincronizar com a nuvem";
    case "Unable to sync restored backup":
      return "Não foi possível sincronizar o backup restaurado";
    default:
      return message;
  }
}

function SettingsToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`h-6 w-11 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--nook-accent)] ${
          checked ? "bg-[var(--nook-accent)]" : "bg-[var(--nook-border-strong)]"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </span>
  );
}

export default function SettingsPage() {
  const {
    state,
    hydrated,
    uiLocale,
    setUiLocale,
    units,
    readingProgress,
    customReadings,
    customVideos,
    setStudyLanguages,
    setShowAllLang,
    setKoreaderSync,
    setAutoGuidedKanji,
    setAutoPlayAudio,
    setTripMode,
    setWeeklyDocSync,
    mergeSyncedDocItems,
    restoreBackupState,
    cloudUser,
    cloudSyncReady,
    isAdmin,
    docsSyncAvailable,
    weeklyDocSyncEligible,
    syncStatus,
    syncError,
    pendingOfflineCount,
    signOutCloud,
  } = useNook();
  const { t } = useMessages();
  const studyTimePaused = useStudyTimePaused();
  const isPt = uiLocale === "pt";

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
    customVideos?: WatchVideoItem[];
  } | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [emailingBackup, setEmailingBackup] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [dailySnapshots, setDailySnapshots] = useState<DailyBackupRecord[]>([]);
  const [snapshotsOpen, setSnapshotsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const tripActive = Boolean(state.settings.tripModeStartedAt);
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.get("auth_error")) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const currentParams = new URLSearchParams(window.location.search);
      if (!currentParams.get("auth_error")) return;
      currentParams.delete("auth_error");
      const nextSearch = currentParams.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", nextUrl);
      setAuthError(
        isPt
          ? "Não foi possível concluir o login. Tente novamente."
          : "Sign-in could not be completed. Please try again."
      );
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, isPt]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    void listDailyBackupSnapshots()
      .then((rows) => {
        if (!cancelled) setDailySnapshots(rows);
      })
      .catch(() => {
        // Ignore IndexedDB access errors
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, state]);

  const handleDownloadBackup = () => {
    setBackupError(null);
    setBackupNotice(null);
    const now = new Date();
    const filename = formatBackupFilename(now);
    const payload = createBackupPayload(state, now, {
      readingProgress,
      customReadings,
      customVideos,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupNotice(
      isPt ? `${filename} salvo no dispositivo.` : `Saved ${filename} to your device.`
    );
  };

  const handleEmailBackup = async () => {
    setBackupError(null);
    setBackupNotice(null);
    setEmailingBackup(true);
    try {
      const now = new Date();
      const filename = formatBackupFilename(now);
      const payload = createBackupPayload(state, now, {
        readingProgress,
        customReadings,
        customVideos,
      });
      let calendarReads = 0;
      let calendarWatches = 0;
      for (const day of Object.values(state.settings.studyCalendar ?? {})) {
        for (const act of day.activities ?? []) {
          if (act.kind === "read") calendarReads += 1;
          else if (act.kind === "watch") calendarWatches += 1;
        }
      }
      const completedReadIds = readingProgress.completedIds.filter(
        (id) => !id.startsWith("watch:")
      );
      const completedWatchCount =
        readingProgress.completedIds.length - completedReadIds.length;
      const completedReadingCount =
        completedReadIds.length +
        Object.entries(readingProgress.completedChapters).reduce(
          (sum, [id, chapters]) =>
            completedReadIds.includes(id) ? sum : sum + chapters.length,
          0
        );
      const summary = {
        studiedLessons: Object.values(state.unitStates).filter((s) => s !== "locked").length,
        studiedCards: Object.keys(state.reviewStates).length,
        gardenBlooms: state.gardenBlooms.length,
        essays: state.compositions.filter((c) => !c.prompt.startsWith("[Chat] ")).length,
        voiceChats: state.compositions.filter((c) => c.prompt.startsWith("[Chat] ")).length,
        reads: Math.max(completedReadingCount, calendarReads),
        watches: Math.max(completedWatchCount, calendarWatches),
      };
      const res = await fetch("/api/backup/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename,
          content: JSON.stringify(payload, null, 2),
          uiLocale,
          summary,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok) {
        setBackupError(
          data.error ??
            (isPt
              ? "Não foi possível enviar o backup por e-mail."
              : "Could not email your backup.")
        );
        return;
      }
      setBackupNotice(
        isPt
          ? `${filename} enviado para ${data.email ?? cloudUser?.email ?? "seu e-mail"}.`
          : `Sent ${filename} to ${data.email ?? cloudUser?.email ?? "your email"}.`
      );
    } catch {
      setBackupError(
        isPt
          ? "Erro de conexão ao enviar o backup por e-mail."
          : "Network error while emailing your backup."
      );
    } finally {
      setEmailingBackup(false);
    }
  };

  const handleDownloadDailySnapshot = (snap: DailyBackupRecord) => {
    setBackupError(null);
    setBackupNotice(null);
    const filename = `nook-backup-${snap.date}.json`;
    const blob = new Blob([JSON.stringify(snap.payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupNotice(
      isPt ? `${filename} salvo no dispositivo.` : `Saved ${filename} to your device.`
    );
  };

  const handleSelectDailySnapshot = (snap: DailyBackupRecord) => {
    setBackupError(null);
    setBackupNotice(null);
    const parsed = parseBackupPayload(
      JSON.stringify(snap.payload),
      buildDefaultState(new Date()),
      uiLocale
    );
    if (!parsed.ok) {
      setBackupError(parsed.error);
      return;
    }
    setPendingRestore({
      state: parsed.state,
      summary: parsed.summary,
      readingProgress: parsed.readingProgress,
      customReadings: parsed.customReadings,
      customVideos: parsed.customVideos,
    });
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
      const parsed = parseBackupPayload(text, buildDefaultState(new Date()), uiLocale);
      if (!parsed.ok) {
        setBackupError(parsed.error);
        return;
      }
      setPendingRestore({
        state: parsed.state,
        summary: parsed.summary,
        readingProgress: parsed.readingProgress,
        customReadings: parsed.customReadings,
        customVideos: parsed.customVideos,
      });
    } catch {
      setBackupError(isPt ? "Não foi possível ler este arquivo." : "Could not read that file.");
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
        customVideos: pendingRestore.customVideos,
      });
      setBackupNotice(
        cloudUser
          ? isPt
            ? "Backup restaurado localmente e sincronizado na nuvem."
            : "Backup restored locally and synced to your cloud account."
          : isPt
            ? "Backup restaurado neste dispositivo."
            : "Backup restored on this device."
      );
      setPendingRestore(null);
    } catch (err) {
      setBackupError(
        err instanceof Error
          ? isPt
            ? `Restaurado localmente, mas a sincronização na nuvem falhou: ${err.message}`
            : `Restored locally, but cloud sync hit an error: ${err.message}`
          : isPt
            ? "Restaurado localmente, mas não foi possível concluir a sincronização na nuvem."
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
        setSyncMessage(
          data.error ?? (isPt ? "Falha ao sincronizar com o Google Docs." : "Google Docs sync failed.")
        );
        if (data.needsReconnect || res.status === 401) {
          setNeedsGoogleReconnect(true);
        }
      } else {
        mergeSyncedDocItems(data.newItems ?? [], data.syncedAt ?? new Date().toISOString());
        setSyncMessage(
          data.message ?? (isPt ? "Google Docs verificado." : "Google Docs checked.")
        );
      }
    } catch {
      setSyncMessage(
        isPt
          ? "Erro de rede ao verificar o Google Docs."
          : "Network error while checking Google Docs."
      );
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
          isPt
            ? `Link de acesso enviado para ${email}. Abra neste dispositivo para conectar a sincronização na nuvem.`
            : `Magic sign-in link sent to ${email}. Open it on this device to connect cloud sync.`
        );
        setEmailInput("");
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível enviar o link agora."
            : "Could not send sign-in link right now."
      );
    } finally {
      setMagicLinkSending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthNotice(null);
    try {
      const client = createSupabaseBrowserClient();
      if (!client) return;
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          scopes:
            "https://www.googleapis.com/auth/documents.readonly https://www.googleapis.com/auth/user.birthday.read",
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) setAuthError(error.message);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível entrar agora."
            : "Could not sign in right now."
      );
    }
  };

  if (!hydrated) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="h-7 w-28 rounded-lg bg-[var(--nook-surface)]" />
        <div className="h-16 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="h-48 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="h-24 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-[var(--nook-ink)]">{t.settings.title}</h1>

      {/* Language: BR | EN */}
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-[var(--nook-ink)]">
            {t.settings.interfaceLanguage}
          </div>

          <div
            role="group"
            aria-label={t.settings.interfaceLanguage}
            className="inline-flex shrink-0 items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium"
          >
            {(
              [
                { key: "pt" as UiLocale, label: t.settings.portugueseOption, title: "Português (BR)" },
                { key: "en" as UiLocale, label: t.settings.englishOption, title: "English" },
              ] as const
            ).map((opt) => {
              const active = uiLocale === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  title={opt.title}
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

      {/* Study preferences */}
      <section className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        {/* Study languages (Japanese / French / Both) */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-medium text-[var(--nook-ink)]">
              {isPt ? "Idiomas de estudo" : "Study languages"}
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {isPt
                ? "Escolha quais idiomas aparecem no app"
                : "Choose which languages appear across the app"}
            </p>
          </div>
          <div className="inline-flex shrink-0 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs">
            {(
              [
                { key: "JP", label: isPt ? "Japonês" : "Japanese" },
                { key: "FR", label: isPt ? "Francês" : "French" },
                { key: "BOTH", label: isPt ? "Ambos" : "Both" },
              ] as Array<{ key: StudyLanguageMode; label: string }>
            ).map((opt) => {
              const active = (state.settings.studyLanguages ?? "BOTH") === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStudyLanguages(opt.key)}
                  className={`rounded-md px-3 py-1.5 transition-colors ${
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

        {(state.settings.studyLanguages ?? "BOTH") === "BOTH" && (
          <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
            <span className="text-sm font-medium text-[var(--nook-ink)]">
              {t.settings.showAllLang}
            </span>
            <SettingsToggle
              checked={state.settings.showAllLang}
              onChange={setShowAllLang}
            />
          </label>
        )}

        <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
          <span className="text-sm font-medium text-[var(--nook-ink)]">
            {t.settings.autoGuidedKanji}
          </span>
          <SettingsToggle
            checked={state.settings.autoGuidedKanji}
            onChange={setAutoGuidedKanji}
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
          <span className="text-sm font-medium text-[var(--nook-ink)]">
            {t.settings.autoPlayAudio}
          </span>
          <SettingsToggle
            checked={Boolean(state.settings.autoPlayAudio)}
            onChange={setAutoPlayAudio}
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
          <span className="min-w-0 space-y-0.5">
            <span className="block text-sm font-medium text-[var(--nook-ink)]">
              {t.settings.pauseStudyTime}
            </span>
            <span
              className={`block text-xs ${
                studyTimePaused
                  ? "font-medium text-[var(--nook-warn)]"
                  : "text-[var(--nook-ink-muted)]"
              }`}
            >
              {studyTimePaused ? t.settings.studyTimePausedHint : t.settings.pauseStudyTimeHint}
            </span>
          </span>
          <SettingsToggle
            checked={studyTimePaused}
            onChange={setStudyTimePaused}
          />
        </label>

        {/* Pause / Trip Mode */}
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-medium text-[var(--nook-ink)]">
              {t.settings.tripMode}
            </div>
            {tripActive && state.settings.tripModeStartedAt && (
              <p className="text-xs font-medium text-[var(--nook-warn)]">
                {t.settings.tripActive} (
                {new Date(state.settings.tripModeStartedAt).toLocaleDateString(
                  isPt ? "pt-BR" : "en-US",
                  {
                    month: "short",
                    day: "numeric",
                  }
                )}
                )
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTripMode(!tripActive)}
            className={`shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tripActive
                ? "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
            }`}
          >
            {tripActive ? t.settings.resumeReviews : t.settings.pauseReviews}
          </button>
        </div>

      </section>

      {isAdmin && (
        <KoreaderSettingsCard
          value={state.settings.koreaderSync}
          uiLocale={uiLocale}
          onChange={setKoreaderSync}
        />
      )}

      {/* Multi-device Cloud Sync + Offline Queue Status */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[var(--nook-ink)]">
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
                    ? t.settings.syncing
                    : syncStatus === "offline"
                      ? pendingOfflineCount > 0
                        ? `${t.settings.offline} (${pendingOfflineCount})`
                        : t.settings.offline
                      : syncStatus === "error"
                        ? pendingOfflineCount > 0
                          ? `${t.settings.syncIssue} (${pendingOfflineCount})`
                          : t.settings.syncIssue
                        : t.settings.synced}
                </span>
              )}
            </div>
            {cloudUser?.email && (
              <p className="truncate text-xs text-[var(--nook-ink-muted)]">{cloudUser.email}</p>
            )}
          </div>

          {cloudUser && (
            <button
              type="button"
              onClick={() => void signOutCloud()}
              className="shrink-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
            >
              {t.settings.signOut}
            </button>
          )}
        </div>

        {supabaseReady && !cloudUser && !cloudSyncReady && (
          <div className="border-t border-[var(--nook-border)] pt-3" aria-hidden="true">
            <div className="h-9 rounded-xl bg-[var(--nook-bg)]" />
          </div>
        )}

        {supabaseReady && !cloudUser && cloudSyncReady && (
          <div className="space-y-2.5 border-t border-[var(--nook-border)] pt-3">
            <form onSubmit={handleEmailMagicLink} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={isPt ? "voce@exemplo.com" : "you@example.com"}
                className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={magicLinkSending || !emailInput.trim()}
                className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity disabled:opacity-50"
              >
                {magicLinkSending ? "..." : isPt ? "Enviar link" : "Magic link"}
              </button>
            </form>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>{isPt ? "Entrar com Google" : "Log in with Google"}</span>
            </button>
          </div>
        )}

        {authNotice && (
          <div className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs text-[var(--nook-accent)]">
            {authNotice}
          </div>
        )}

        {(authError || syncError) && (
          <p className="text-xs text-[var(--nook-danger)]">
            {authError ?? localizeSyncError(syncError, isPt)}
          </p>
        )}
      </section>

      {isAdmin && <AiCreditsCard />}

      {/* Google Docs & JSON Backup */}
      <section className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        {docsSyncAvailable && (
          <div className="space-y-2.5 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm font-medium text-[var(--nook-ink)]">
                  {t.settings.docsSyncTitle}
                </div>
                {state.settings.lastDocsSyncedAt && (
                  <p className="text-xs text-[var(--nook-ink-subtle)]">
                    {new Date(state.settings.lastDocsSyncedAt).toLocaleString(
                      isPt ? "pt-BR" : "en-US"
                    )}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={syncingDocs}
                onClick={handleSyncDocs}
                className="shrink-0 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
              >
                {syncingDocs ? t.settings.checkingDocs : t.settings.syncDocsBtn}
              </button>
            </div>

            {weeklyDocSyncEligible && (() => {
              const schedule = state.settings.weeklyDocSync ?? DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE;
              const detectedTz = getActiveTimezone();
              const tzShort = getTimezoneShortLabel(new Date(), detectedTz);
              const dayLabels = isPt
                ? ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
                : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
              return (
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--nook-border)] pt-2.5">
                  <span className="text-xs text-[var(--nook-ink-muted)]">
                    {isPt ? "Sincronização automática" : "Weekly auto-sync"}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={isPt ? "Dia da sincronização semanal" : "Weekly sync day"}
                      value={schedule.enabled ? String(schedule.dayOfWeek) : "off"}
                      onChange={(e) => {
                        if (e.target.value === "off") {
                          setWeeklyDocSync({ ...schedule, enabled: false, timezone: detectedTz });
                        } else {
                          setWeeklyDocSync({
                            ...schedule,
                            enabled: true,
                            dayOfWeek: Number(e.target.value),
                            timezone: detectedTz,
                          });
                        }
                      }}
                      className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                    >
                      <option value="off">{isPt ? "Desativado" : "Off"}</option>
                      {dayLabels.map((label, idx) => (
                        <option key={label} value={String(idx)}>
                          {label}
                        </option>
                      ))}
                    </select>

                    {schedule.enabled && (
                      <select
                        aria-label={
                          isPt ? "Horário da sincronização semanal" : "Weekly sync time"
                        }
                        value={String(schedule.hourBrt)}
                        onChange={(e) =>
                          setWeeklyDocSync({
                            ...schedule,
                            enabled: true,
                            hourBrt: Number(e.target.value),
                            timezone: detectedTz,
                          })
                        }
                        className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                      >
                        {Array.from({ length: 24 }, (_, h) => (
                          <option key={h} value={String(h)}>
                            {String(h).padStart(2, "0")}:00 {tzShort}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              );
            })()}

            {syncMessage && (
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${
                  needsGoogleReconnect
                    ? "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)]"
                }`}
              >
                <span>{syncMessage}</span>
                {needsGoogleReconnect && supabaseReady && (
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="shrink-0 rounded-lg border border-[var(--nook-warn)]/40 bg-[var(--nook-surface)] px-3 py-1 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)]"
                  >
                    {isPt ? "Reconectar com Google" : "Reconnect with Google"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="space-y-3 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="text-sm font-medium text-[var(--nook-ink)]">
                {t.settings.backupTitle}
              </div>
              <p className="text-xs text-[var(--nook-ink-subtle)]">
                {dailySnapshots.length > 0
                  ? isPt
                    ? `Backup diário automático. Último: ${new Date(dailySnapshots[0].savedAt).toLocaleString("pt-BR")}`
                    : `Auto-saved daily. Last: ${new Date(dailySnapshots[0].savedAt).toLocaleString("en-US")}`
                  : isPt
                    ? "Backup diário automático (últimos 7 dias)"
                    : "Auto-saved daily (last 7 days)"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                <span>{t.settings.downloadBackup}</span>
              </button>
              {isAdmin && cloudUser?.email && (
                <button
                  type="button"
                  disabled={emailingBackup}
                  onClick={() => void handleEmailBackup()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>
                    {emailingBackup
                      ? isPt
                        ? "Enviando…"
                        : "Sending…"
                      : isPt
                        ? "E-mail"
                        : "Email"}
                  </span>
                </button>
              )}
              <button
                type="button"
                disabled={restoringBackup}
                onClick={() => {
                  if (dailySnapshots.length > 0) {
                    setSnapshotsOpen((o) => !o);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                aria-expanded={dailySnapshots.length > 0 ? snapshotsOpen : undefined}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>{t.settings.restoreBackup}</span>
              </button>
            </div>
          </div>

          {snapshotsOpen && dailySnapshots.length > 0 && (
            <div className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--nook-ink)]">
                  {isPt ? "Restaurar uma cópia" : "Choose a backup to restore"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={restoringBackup}
                    onClick={() => {
                      setSnapshotsOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                  >
                    {isPt ? "Escolher arquivo .json…" : "Upload .json file…"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnapshotsOpen(false)}
                    className="text-[11px] text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
                  >
                    {isPt ? "Fechar" : "Close"}
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                {dailySnapshots.map((snap) => (
                  <div
                    key={snap.date}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-mono font-medium text-[var(--nook-ink)]">
                        {snap.date}
                      </div>
                      <div className="text-[11px] text-[var(--nook-ink-subtle)]">
                        {snap.summary.studiedUnitCount}{" "}
                        {isPt
                          ? snap.summary.studiedUnitCount === 1
                            ? "lição"
                            : "lições"
                          : snap.summary.studiedUnitCount === 1
                            ? "lesson"
                            : "lessons"}
                        , {snap.summary.reviewCount}{" "}
                        {isPt
                          ? snap.summary.reviewCount === 1
                            ? "revisão"
                            : "revisões"
                          : snap.summary.reviewCount === 1
                            ? "review"
                            : "reviews"}
                        , {snap.summary.bloomCount}{" "}
                        {isPt
                          ? snap.summary.bloomCount === 1
                            ? "flor"
                            : "flores"
                          : snap.summary.bloomCount === 1
                            ? "bloom"
                            : "blooms"}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDownloadDailySnapshot(snap)}
                        className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
                      >
                        {t.settings.downloadBackup}
                      </button>
                      <button
                        type="button"
                        disabled={restoringBackup}
                        onClick={() => {
                          setSnapshotsOpen(false);
                          handleSelectDailySnapshot(snap);
                        }}
                        className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
                      >
                        {t.settings.restoreBackup}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        {pendingRestore && (
          <div className="space-y-3 rounded-xl border border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] p-3.5 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--nook-ink)]">
                {isPt ? "Restaurar cópia de " : "Restore snapshot from "}
                {new Date(pendingRestore.summary.exportedAt).toLocaleDateString(
                  isPt ? "pt-BR" : "en-US",
                  {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }
                )}
                ?
              </div>
              <div className="text-[var(--nook-ink-muted)]">
                {pendingRestore.summary.studiedUnitCount}{" "}
                {isPt
                  ? pendingRestore.summary.studiedUnitCount === 1
                    ? "lição estudada"
                    : "lições estudadas"
                  : pendingRestore.summary.studiedUnitCount === 1
                    ? "studied lesson"
                    : "studied lessons"}
                , {pendingRestore.summary.reviewCount}{" "}
                {isPt
                  ? pendingRestore.summary.reviewCount === 1
                    ? "revisão"
                    : "revisões"
                  : pendingRestore.summary.reviewCount === 1
                    ? "review"
                    : "reviews"}
                , {pendingRestore.summary.bloomCount}{" "}
                {isPt
                  ? pendingRestore.summary.bloomCount === 1
                    ? "flor no jardim"
                    : "flores no jardim"
                  : pendingRestore.summary.bloomCount === 1
                    ? "garden bloom"
                    : "garden blooms"}
                , {pendingRestore.summary.essayCount}{" "}
                {isPt
                  ? pendingRestore.summary.essayCount === 1
                    ? "redação"
                    : "redações"
                  : pendingRestore.summary.essayCount === 1
                    ? "essay"
                    : "essays"}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={restoringBackup}
                onClick={() => void handleConfirmRestore()}
                className="rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-50"
              >
                {restoringBackup
                  ? isPt
                    ? "Restaurando..."
                    : "Restoring..."
                  : isPt
                    ? "Confirmar restauração"
                    : "Confirm restore"}
              </button>
              <button
                type="button"
                disabled={restoringBackup}
                onClick={() => setPendingRestore(null)}
                className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Cancelar" : "Cancel"}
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
        </div>
      </section>
    </div>
  );
}
