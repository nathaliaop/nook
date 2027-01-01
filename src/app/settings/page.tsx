"use client";

import { useEffect, useRef, useState } from "react";
import { AiCreditsCard } from "@/components/settings/AiCreditsCard";
import { KoreaderSettingsCard } from "@/components/settings/KoreaderSettingsCard";
import { SettingsToggle } from "@/components/settings/SettingsToggle";
import { buildDefaultState, useNook } from "@/context/NookProvider";
import {
  isBrowserNetworkErrorText,
  localizeKnownSyncError,
  localizeSyncError,
} from "@/i18n/localize";
import { useMessages } from "@/i18n/useMessages";
import {
  createBackupPayload,
  formatBackupFilename,
  parseBackupPayload,
  type BackupSummary,
  type DocSyncCursorBackup,
} from "@/lib/backup";
import { formatDailyCloudBackupLocalTime } from "@/lib/backup-email";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE } from "@/lib/doc-sync-schedule";
import {
  getActiveTimezone,
  isoDateStartMs,
  shiftIsoDateDays,
  todayIsoDate,
  TRIP_MODE_BACKDATE_MAX_DAYS,
} from "@/lib/fsrs";
import {
  listDailyBackupSnapshots,
  type DailyBackupRecord,
} from "@/lib/storage/daily-backups";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchAllAskLogsForBackup,
  fetchCloudDailyBackupPayload,
  fetchDocSyncCursors,
  listCloudDailyBackups,
  type CloudDailyBackupMeta,
} from "@/lib/supabase/sync";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { KoreaderClientCard } from "@/lib/koreader-study";
import type { ReadingProgressState } from "@/lib/reading-progress";
import type { NookStoreState, StudyItem, StudyLanguageMode, UiLocale } from "@/types/nook";

const AUTH_FALLBACK_SEND_LINK = "__auth_send_link_failed__";
const AUTH_FALLBACK_SIGN_IN = "__auth_sign_in_failed__";
const AUTH_FALLBACK_CALLBACK = "__auth_callback_failed__";
const AUTH_FALLBACK_INVITE_ONLY = "__auth_invite_only__";

function localizeAuthError(message: string | null, isPt: boolean): string | null {
  if (!message) return null;
  const trimmed = message.trim();
  if (!trimmed) return null;
  if (trimmed === AUTH_FALLBACK_SEND_LINK) {
    return isPt
      ? "Não foi possível enviar o link agora."
      : "Could not send sign-in link right now.";
  }
  if (trimmed === AUTH_FALLBACK_SIGN_IN) {
    return isPt ? "Não foi possível entrar agora." : "Could not sign in right now.";
  }
  if (trimmed === AUTH_FALLBACK_CALLBACK) {
    return isPt
      ? "Não foi possível concluir o login. Tente novamente."
      : "Sign-in could not be completed. Please try again.";
  }
  const lower = trimmed.toLowerCase();
  if (
    trimmed === AUTH_FALLBACK_INVITE_ONLY ||
    lower.includes("signups not allowed") ||
    lower.includes("signup is disabled")
  ) {
    return isPt
      ? "O acesso à nuvem é apenas por convite. Você pode continuar estudando livremente no modo local neste navegador."
      : "Cloud accounts are invite-only. You can continue studying freely in local mode on this device.";
  }
  if (!isPt) {
    if (isBrowserNetworkErrorText(trimmed)) {
      return "Connection error. Please check your internet and try again.";
    }
    return trimmed;
  }
  const syncMapped = localizeKnownSyncError(trimmed, true);
  if (syncMapped) return syncMapped;
  if (
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("only request this after")
  ) {
    return "Muitas tentativas em sequência. Aguarde um instante e tente novamente.";
  }
  if (lower.includes("invalid email") || lower.includes("unable to validate email")) {
    return "Endereço de e-mail inválido. Verifique e tente novamente.";
  }
  if (lower.includes("not allowed")) {
    return "Não foi possível concluir o acesso com este e-mail.";
  }
  if (lower.includes("provider is not enabled")) {
    return "O login com Google não está habilitado no momento.";
  }
  return "Não foi possível concluir o acesso agora. Tente novamente.";
}

type LocalizedMessage =
  | { en: string; pt: string }
  | { text: string; locale: UiLocale; fallback?: { en: string; pt: string } };

function resolveLocalizedMessage(msg: LocalizedMessage | null, locale: UiLocale): string | null {
  if (!msg) return null;
  if ("en" in msg) return locale === "pt" ? msg.pt : msg.en;
  if (msg.locale === locale) return msg.text;
  return msg.fallback ? (locale === "pt" ? msg.fallback.pt : msg.fallback.en) : null;
}

export default function SettingsPage() {
  const {
    state,
    hydrated,
    nowMs,
    uiLocale,
    setUiLocale,
    units,
    readingProgress,
    customReadings,
    customVideos,
    setStudyLanguages,
    setKoreaderSync,
    setAutoGuidedKanji,
    setAutoPlayAudio,
    setTripMode,
    setTripModeStartDate,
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
    isRestoreBlocked,
    signOutCloud,
  } = useNook();
  const { t } = useMessages();
  const isPt = uiLocale === "pt";

  const [tripDateEditorOpen, setTripDateEditorOpen] = useState(false);
  const [syncingDocs, setSyncingDocs] = useState(false);
  const [syncMessageState, setSyncMessage] = useState<LocalizedMessage | null>(null);
  const [needsGoogleReconnect, setNeedsGoogleReconnect] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [magicLinkSending, setMagicLinkSending] = useState(false);
  const [authNoticeState, setAuthNotice] = useState<LocalizedMessage | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    state: NookStoreState;
    summary: BackupSummary;
    readingProgress?: ReadingProgressState;
    customReadings?: GradedReadingItem[];
    customVideos?: WatchVideoItem[];
    koreaderCards?: KoreaderClientCard[];
    docSyncCursors?: DocSyncCursorBackup[];
    askLogsComplete?: boolean;
  } | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [emailingBackup, setEmailingBackup] = useState(false);
  const [backupNoticeState, setBackupNotice] = useState<LocalizedMessage | null>(null);
  const [backupErrorState, setBackupError] = useState<LocalizedMessage | null>(null);
  const [dailySnapshots, setDailySnapshots] = useState<DailyBackupRecord[]>([]);
  const [cloudSnapshots, setCloudSnapshots] = useState<CloudDailyBackupMeta[]>([]);
  const [snapshotTab, setSnapshotTab] = useState<"cloud" | "local">("cloud");
  const [downloadingCloudSnapshotDate, setDownloadingCloudSnapshotDate] = useState<string | null>(
    null
  );
  const [selectingCloudSnapshotDate, setSelectingCloudSnapshotDate] = useState<string | null>(null);
  const [snapshotsOpen, setSnapshotsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cloudSnapshotReqIdRef = useRef(0);
  const restoreSelectionReqIdRef = useRef(0);
  const downloadBackupReqIdRef = useRef(0);
  const emailBackupReqIdRef = useRef(0);
  const syncDocsReqIdRef = useRef(0);
  const confirmRestoreReqIdRef = useRef(0);
  const authActionReqIdRef = useRef(0);
  const syncDocsAbortRef = useRef<AbortController | null>(null);
  const currentCloudUserId = cloudUser?.id ?? null;
  const cloudUserIdRef = useRef<string | null>(currentCloudUserId);
  const prevCloudUserIdRef = useRef<string | null>(currentCloudUserId);
  const uiLocaleRef = useRef<UiLocale>(uiLocale);

  const syncMessage = resolveLocalizedMessage(syncMessageState, uiLocale);
  const authNotice = resolveLocalizedMessage(authNoticeState, uiLocale);
  const backupNotice = resolveLocalizedMessage(backupNoticeState, uiLocale);
  const backupError = resolveLocalizedMessage(backupErrorState, uiLocale);

  useEffect(() => {
    uiLocaleRef.current = uiLocale;
  }, [uiLocale]);

  useEffect(() => {
    return () => {
      syncDocsAbortRef.current?.abort();
      syncDocsAbortRef.current = null;
      cloudSnapshotReqIdRef.current += 1;
      restoreSelectionReqIdRef.current += 1;
      downloadBackupReqIdRef.current += 1;
      emailBackupReqIdRef.current += 1;
      syncDocsReqIdRef.current += 1;
      confirmRestoreReqIdRef.current += 1;
      authActionReqIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    cloudUserIdRef.current = currentCloudUserId;
    if (prevCloudUserIdRef.current === currentCloudUserId) return;
    prevCloudUserIdRef.current = currentCloudUserId;
    syncDocsAbortRef.current?.abort();
    syncDocsAbortRef.current = null;
    cloudSnapshotReqIdRef.current += 1;
    restoreSelectionReqIdRef.current += 1;
    downloadBackupReqIdRef.current += 1;
    emailBackupReqIdRef.current += 1;
    syncDocsReqIdRef.current += 1;
    confirmRestoreReqIdRef.current += 1;
    authActionReqIdRef.current += 1;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setDailySnapshots([]);
      setCloudSnapshots([]);
      setSnapshotsOpen(false);
      setPendingRestore(null);
      setDownloadingCloudSnapshotDate(null);
      setSelectingCloudSnapshotDate(null);
      setSyncingDocs(false);
      setDownloadingBackup(false);
      setEmailingBackup(false);
      setRestoringBackup(false);
      setBackupNotice(null);
      setBackupError(null);
      setSyncMessage(null);
      setNeedsGoogleReconnect(false);
      setAuthError(null);
      setAuthNotice(null);
      setMagicLinkSending(false);
      setSnapshotTab(currentCloudUserId ? "cloud" : "local");
    });
    return () => {
      cancelled = true;
    };
  }, [currentCloudUserId]);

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
      const authErrorParam = currentParams.get("auth_error");
      if (!authErrorParam) return;
      currentParams.delete("auth_error");
      const nextSearch = currentParams.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", nextUrl);
      setAuthError(
        authErrorParam === "invite_only" ? AUTH_FALLBACK_INVITE_ONLY : AUTH_FALLBACK_CALLBACK
      );
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    void listDailyBackupSnapshots(currentCloudUserId)
      .then((rows) => {
        if (!cancelled) setDailySnapshots(rows);
      })
      .catch(() => {
        if (!cancelled) setDailySnapshots([]);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, state, currentCloudUserId]);

  useEffect(() => {
    if (!hydrated || !supabaseReady || !currentCloudUserId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    void listCloudDailyBackups(supabase, currentCloudUserId)
      .then(({ snapshots }) => {
        if (cancelled) return;
        setCloudSnapshots(snapshots);
        if (snapshots.length === 0) {
          setSnapshotTab("local");
        }
      })
      .catch(() => {
        // Ignore cloud backup list errors when offline or migration not applied yet
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, supabaseReady, currentCloudUserId]);

  const buildFullManualBackupPayload = async (now: Date) => {
    let docSyncCursors: DocSyncCursorBackup[] | undefined;
    let backupKoreaderCards: KoreaderClientCard[] | undefined;
    let askLogsComplete = !cloudUser?.id;
    let mergedState: NookStoreState = state;
    const omittedParts: Array<"cursors" | "askLogs" | "koreaderCards"> = [];

    if (cloudUser?.id && !isRestoreBlocked) {
      const supabase = createSupabaseBrowserClient();
      let cursorsFailed = false;
      let askLogsFailed = false;
      let koreaderFailed = false;

      const [cursorsRes, cloudAskLogsRes, koreaderRes] = await Promise.all([
        supabase
          ? fetchDocSyncCursors(supabase, cloudUser.id).catch(() => {
              cursorsFailed = true;
              return [];
            })
          : Promise.resolve([]),
        supabase
          ? fetchAllAskLogsForBackup(supabase, cloudUser.id).catch(() => {
              askLogsFailed = true;
              return [];
            })
          : Promise.resolve([]),
        isAdmin
          ? fetch("/api/cards", { cache: "no-store" })
              .then(async (res) => {
                if (!res.ok) {
                  koreaderFailed = true;
                  return null;
                }
                const data = (await res.json()) as { cards?: KoreaderClientCard[] };
                if (!Array.isArray(data.cards)) {
                  koreaderFailed = true;
                  return null;
                }
                return data.cards;
              })
              .catch(() => {
                koreaderFailed = true;
                return null;
              })
          : Promise.resolve(null),
      ]);

      if (supabase) {
        if (cursorsFailed) {
          omittedParts.push("cursors");
        } else {
          docSyncCursors = cursorsRes;
        }
        if (askLogsFailed) {
          omittedParts.push("askLogs");
        }
        askLogsComplete = !askLogsFailed;
        if (cloudAskLogsRes.length > 0) {
          const byId = new Map(cloudAskLogsRes.map((entry) => [entry.id, entry]));
          for (const localEntry of state.settings.askLogs ?? []) {
            const existing = byId.get(localEntry.id);
            if (!existing || localEntry.updatedAt >= existing.updatedAt) {
              byId.set(localEntry.id, localEntry);
            }
          }
          const mergedAskLogs = Array.from(byId.values()).sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          mergedState = {
            ...state,
            settings: {
              ...state.settings,
              askLogs: mergedAskLogs,
            },
          };
        }
      }

      if (isAdmin) {
        if (koreaderFailed || koreaderRes === null) {
          omittedParts.push("koreaderCards");
        } else {
          backupKoreaderCards = koreaderRes;
        }
      }
    } else if (cloudUser?.id && isRestoreBlocked) {
      askLogsComplete = false;
      omittedParts.push("cursors", "askLogs");
      if (isAdmin) {
        omittedParts.push("koreaderCards");
      }
    }

    const payload = createBackupPayload(mergedState, now, {
      readingProgress,
      customReadings,
      customVideos,
      ...(backupKoreaderCards !== undefined ? { koreaderCards: backupKoreaderCards } : {}),
      docSyncCursors,
      askLogsComplete,
    });
    return { payload, omittedParts };
  };

  const handleDownloadBackup = async () => {
    if (downloadingBackup || restoringBackup) return;
    const reqId = ++downloadBackupReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
    setDownloadingBackup(true);
    setBackupError(null);
    setBackupNotice(null);
    try {
      const now = new Date();
      const filename = formatBackupFilename(now);
      const { payload, omittedParts } = await buildFullManualBackupPayload(now);
      if (downloadBackupReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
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
      const joinOmitted = (items: string[], conj: string): string => {
        if (items.length <= 1) return items[0] ?? "";
        if (items.length === 2) return `${items[0]} ${conj} ${items[1]}`;
        return `${items.slice(0, -1).join(", ")}, ${conj} ${items[items.length - 1]}`;
      };
      const omittedPartsEn = omittedParts.map((part) =>
        part === "cursors"
          ? "Google Docs sync cursors"
          : part === "koreaderCards"
            ? "synced KOReader cards"
            : "full cloud Ask history"
      );
      const omittedPartsPt = omittedParts.map((part) =>
        part === "cursors"
          ? "cursores do Google Docs"
          : part === "koreaderCards"
            ? "cartões sincronizados do KOReader"
            : "histórico completo do Tutor na nuvem"
      );
      const omittedSuffixEn =
        omittedPartsEn.length > 0
          ? ` (Note: could not include ${joinOmitted(omittedPartsEn, "and")}.)`
          : "";
      const omittedSuffixPt =
        omittedPartsPt.length > 0
          ? ` (Aviso: não foi possível incluir ${joinOmitted(omittedPartsPt, "e")}.)`
          : "";
      setBackupNotice({
        en: `Saved ${filename} to your device.${omittedSuffixEn}`,
        pt: `${filename} salvo no dispositivo.${omittedSuffixPt}`,
      });
    } catch {
      if (downloadBackupReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      setBackupError({
        en: "Could not create your backup file.",
        pt: "Não foi possível gerar o arquivo de backup.",
      });
    } finally {
      if (downloadBackupReqIdRef.current === reqId) {
        setDownloadingBackup(false);
      }
    }
  };

  const handleEmailBackup = async () => {
    if (emailingBackup || restoringBackup || isRestoreBlocked) return;
    const reqId = ++emailBackupReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
    const reqLocale = uiLocaleRef.current;
    setBackupError(null);
    setBackupNotice(null);
    setEmailingBackup(true);
    try {
      const res = await fetch("/api/backup/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uiLocale: reqLocale }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        email?: string;
        filename?: string;
        error?: string;
      };
      if (emailBackupReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      if (!res.ok) {
        const fallback = {
          en: "Could not email your backup.",
          pt: "Não foi possível enviar o backup por e-mail.",
        };
        setBackupError(
          data.error ? { text: data.error, locale: reqLocale, fallback } : fallback
        );
        return;
      }
      const sentFilename = data.filename ?? formatBackupFilename(new Date());
      const targetEmail = data.email ?? cloudUser?.email;
      setBackupNotice({
        en: `Sent ${sentFilename} to ${targetEmail ?? "your email"}.`,
        pt: `${sentFilename} enviado para ${targetEmail ?? "seu e-mail"}.`,
      });
    } catch {
      if (emailBackupReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      setBackupError({
        en: "Network error while emailing your backup.",
        pt: "Erro de conexão ao enviar o backup por e-mail.",
      });
    } finally {
      if (emailBackupReqIdRef.current === reqId) {
        setEmailingBackup(false);
      }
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
    setBackupNotice({
      en: `Saved ${filename} to your device.`,
      pt: `${filename} salvo no dispositivo.`,
    });
  };

  const handleSelectDailySnapshot = (snap: DailyBackupRecord) => {
    restoreSelectionReqIdRef.current += 1;
    setSelectingCloudSnapshotDate(null);
    setPendingRestore(null);
    setBackupError(null);
    setBackupNotice(null);
    const activeLocale = uiLocaleRef.current;
    const parsed = parseBackupPayload(
      JSON.stringify(snap.payload),
      buildDefaultState(new Date()),
      activeLocale
    );
    if (!parsed.ok) {
      setBackupError({
        text: parsed.error,
        locale: activeLocale,
        fallback: {
          en: "Invalid backup snapshot.",
          pt: "Cópia de backup inválida.",
        },
      });
      return;
    }
    setPendingRestore({
      state: parsed.state,
      summary: parsed.summary,
      readingProgress: parsed.readingProgress,
      customReadings: parsed.customReadings,
      customVideos: parsed.customVideos,
      koreaderCards: parsed.koreaderCards,
      docSyncCursors: parsed.docSyncCursors,
      askLogsComplete: parsed.askLogsComplete,
    });
  };

  const handleDownloadCloudSnapshot = async (snap: CloudDailyBackupMeta) => {
    const targetUserId = cloudUser?.id;
    if (!targetUserId || downloadingCloudSnapshotDate) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const reqId = ++cloudSnapshotReqIdRef.current;
    setBackupError(null);
    setBackupNotice(null);
    setDownloadingCloudSnapshotDate(snap.date);
    try {
      const payload = await fetchCloudDailyBackupPayload(supabase, targetUserId, snap.date);
      if (cloudSnapshotReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      if (!payload) {
        setBackupError({
          en: "Could not load that cloud snapshot.",
          pt: "Não foi possível carregar esta cópia na nuvem.",
        });
        return;
      }
      const filename = `nook-backup-${snap.date}.json`;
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
      setBackupNotice({
        en: `Saved ${filename} to your device.`,
        pt: `${filename} salvo no dispositivo.`,
      });
    } catch {
      if (cloudSnapshotReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      setBackupError({
        en: "Could not download that cloud snapshot.",
        pt: "Erro ao baixar esta cópia da nuvem.",
      });
    } finally {
      if (cloudSnapshotReqIdRef.current === reqId) {
        setDownloadingCloudSnapshotDate(null);
      }
    }
  };

  const handleSelectCloudSnapshot = async (snap: CloudDailyBackupMeta) => {
    const targetUserId = cloudUser?.id;
    if (!targetUserId || selectingCloudSnapshotDate) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const reqId = ++restoreSelectionReqIdRef.current;
    setPendingRestore(null);
    setBackupError(null);
    setBackupNotice(null);
    setSelectingCloudSnapshotDate(snap.date);
    try {
      const payload = await fetchCloudDailyBackupPayload(supabase, targetUserId, snap.date);
      if (restoreSelectionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      if (!payload) {
        setBackupError({
          en: "Could not load that cloud snapshot.",
          pt: "Não foi possível carregar esta cópia na nuvem.",
        });
        return;
      }
      const activeLocale = uiLocaleRef.current;
      const parsed = parseBackupPayload(
        JSON.stringify(payload),
        buildDefaultState(new Date()),
        activeLocale
      );
      if (!parsed.ok) {
        setBackupError({
          text: parsed.error,
          locale: activeLocale,
          fallback: {
            en: "Invalid backup snapshot.",
            pt: "Cópia de backup inválida.",
          },
        });
        return;
      }
      setSnapshotsOpen(false);
      setPendingRestore({
        state: parsed.state,
        summary: parsed.summary,
        readingProgress: parsed.readingProgress,
        customReadings: parsed.customReadings,
        customVideos: parsed.customVideos,
        koreaderCards: parsed.koreaderCards,
        docSyncCursors: parsed.docSyncCursors,
        askLogsComplete: parsed.askLogsComplete,
      });
    } catch {
      if (restoreSelectionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      setBackupError({
        en: "Could not load that cloud snapshot.",
        pt: "Erro ao carregar esta cópia da nuvem.",
      });
    } finally {
      if (restoreSelectionReqIdRef.current === reqId) {
        setSelectingCloudSnapshotDate(null);
      }
    }
  };

  const handleSelectBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reqId = ++restoreSelectionReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
    setSelectingCloudSnapshotDate(null);
    setBackupError(null);
    setBackupNotice(null);
    setPendingRestore(null);

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (restoreSelectionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      const isGzip =
        (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) ||
        file.name.toLowerCase().endsWith(".gz");
      let text: string;
      if (isGzip) {
        if (typeof DecompressionStream !== "function") {
          setBackupError({
            en: "This browser cannot decompress .gz files directly. Unzip the file first.",
            pt: "Este navegador não suporta arquivos .gz compactados. Descompacte o arquivo primeiro.",
          });
          return;
        }
        const decompressedStream = new Blob([bytes])
          .stream()
          .pipeThrough(new DecompressionStream("gzip"));
        text = await new Response(decompressedStream).text();
        if (restoreSelectionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
          return;
        }
      } else {
        text = new TextDecoder("utf-8").decode(bytes);
      }

      const activeLocale = uiLocaleRef.current;
      const parsed = parseBackupPayload(text, buildDefaultState(new Date()), activeLocale);
      if (!parsed.ok) {
        setBackupError({
          text: parsed.error,
          locale: activeLocale,
          fallback: {
            en: "Invalid backup file.",
            pt: "Arquivo de backup inválido.",
          },
        });
        return;
      }
      setPendingRestore({
        state: parsed.state,
        summary: parsed.summary,
        readingProgress: parsed.readingProgress,
        customReadings: parsed.customReadings,
        customVideos: parsed.customVideos,
        koreaderCards: parsed.koreaderCards,
        docSyncCursors: parsed.docSyncCursors,
        askLogsComplete: parsed.askLogsComplete,
      });
    } catch {
      if (restoreSelectionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      setBackupError({
        en: "Could not read that file.",
        pt: "Não foi possível ler este arquivo.",
      });
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore || restoringBackup) return;
    syncDocsAbortRef.current?.abort();
    syncDocsAbortRef.current = null;
    syncDocsReqIdRef.current += 1;
    downloadBackupReqIdRef.current += 1;
    emailBackupReqIdRef.current += 1;
    cloudSnapshotReqIdRef.current += 1;
    restoreSelectionReqIdRef.current += 1;
    setSyncingDocs(false);
    setSyncMessage(null);
    setNeedsGoogleReconnect(false);
    setDownloadingBackup(false);
    setEmailingBackup(false);
    setDownloadingCloudSnapshotDate(null);
    setSelectingCloudSnapshotDate(null);
    const reqId = ++confirmRestoreReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
    setRestoringBackup(true);
    setBackupError(null);
    setBackupNotice(null);
    try {
      await restoreBackupState(pendingRestore.state, {
        readingProgress: pendingRestore.readingProgress,
        customReadings: pendingRestore.customReadings,
        customVideos: pendingRestore.customVideos,
        koreaderCards: pendingRestore.koreaderCards,
        docSyncCursors: pendingRestore.docSyncCursors,
        askLogsComplete: pendingRestore.askLogsComplete,
      });
      if (confirmRestoreReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      setBackupNotice(
        targetUserId
          ? {
              en: "Backup restored locally and synced to your cloud account.",
              pt: "Backup restaurado localmente e sincronizado na nuvem.",
            }
          : {
              en: "Backup restored on this device.",
              pt: "Backup restaurado neste dispositivo.",
            }
      );
      setPendingRestore(null);
    } catch (err) {
      if (confirmRestoreReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      const rawMsg = err instanceof Error ? err.message.trim() : "";
      const localizedPtDetail = rawMsg ? localizeKnownSyncError(rawMsg, true) : null;
      setBackupError({
        en: rawMsg
          ? `Restored locally, but cloud sync hit an error: ${rawMsg}`
          : "Restored locally, but cloud sync could not complete.",
        pt: localizedPtDetail
          ? `Restaurado localmente, mas a sincronização na nuvem falhou: ${localizedPtDetail}`
          : "Restaurado localmente, mas não foi possível concluir a sincronização na nuvem.",
      });
      setPendingRestore(null);
    } finally {
      if (confirmRestoreReqIdRef.current === reqId && cloudUserIdRef.current === targetUserId) {
        setRestoringBackup(false);
      }
    }
  };

  const handleSyncDocs = async (reset = false) => {
    if (syncingDocs || restoringBackup || isRestoreBlocked) return;
    syncDocsAbortRef.current?.abort();
    const controller = new AbortController();
    syncDocsAbortRef.current = controller;
    const reqId = ++syncDocsReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
    const isStale = () =>
      controller.signal.aborted ||
      syncDocsReqIdRef.current !== reqId ||
      cloudUserIdRef.current !== targetUserId;
    setSyncingDocs(true);
    setSyncMessage(
      reset
        ? {
            en: "Regenerating notes with Claude… batch 1",
            pt: "Regenerando notas com Claude… lote 1",
          }
        : null
    );
    setNeedsGoogleReconnect(false);
    try {
      const defiContext = {
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      };
      const activeUnitIds = {
        JP: getActiveUnitIdForLanguage(units, state.unitStates, "JP", defiContext),
        FR: getActiveUnitIdForLanguage(units, state.unitStates, "FR", defiContext),
      };

      const MAX_BATCHES = 12;
      const skipFetchSet = new Set<string>();
      const skipResetSet = new Set<string>();
      let priorNewlyAddedCount = 0;

      for (let batch = 1; batch <= MAX_BATCHES; batch += 1) {
        if (isStale()) return;
        if (batch > 1) {
          setSyncMessage(
            reset
              ? {
                  en: `Regenerating notes with Claude… batch ${batch}`,
                  pt: `Regenerando notas com Claude… lote ${batch}`,
                }
              : {
                  en: `Syncing Google Docs… batch ${batch}`,
                  pt: `Sincronizando Google Docs… lote ${batch}`,
                }
          );
        }
        const reqLocale = uiLocaleRef.current;
        const res = await fetch("/api/sync/docs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            activeUnitIds,
            uiLocale: reqLocale,
            ...(reset ? { reset: true } : {}),
            ...(skipFetchSet.size > 0 ? { skipFetchDocIds: Array.from(skipFetchSet) } : {}),
            ...(skipResetSet.size > 0 ? { skipResetDocIds: Array.from(skipResetSet) } : {}),
            ...(priorNewlyAddedCount > 0 ? { priorNewlyAddedCount } : {}),
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          mode?: string;
          syncedAt?: string;
          newItems?: StudyItem[];
          newlyAddedCount?: number;
          hasMore?: boolean;
          fullyPersistedDocIds?: string[];
          partiallyPersistedDocIds?: string[];
          message?: string;
          error?: string;
          needsReconnect?: boolean;
        };
        if (isStale()) {
          return;
        }
        if (!res.ok) {
          const isReconnect = Boolean(data.needsReconnect || res.status === 401);
          const fallback = isReconnect
            ? {
                en: "Your Google Docs connection expired. Reconnect with Google to sync.",
                pt: "Sua conexão com o Google Docs expirou. Reconecte com o Google para sincronizar.",
              }
            : {
                en: `Google Docs sync failed (HTTP ${res.status}).`,
                pt: `Falha ao sincronizar com o Google Docs (HTTP ${res.status}).`,
              };
          setSyncMessage(
            data.error ? { text: data.error, locale: reqLocale, fallback } : fallback
          );
          if (isReconnect) {
            setNeedsGoogleReconnect(true);
          }
          return;
        }

        for (const id of data.fullyPersistedDocIds ?? []) {
          skipFetchSet.add(id);
          skipResetSet.delete(id);
        }
        for (const id of data.partiallyPersistedDocIds ?? []) {
          if (!skipFetchSet.has(id)) skipResetSet.add(id);
        }
        if (typeof data.newlyAddedCount === "number" && Number.isFinite(data.newlyAddedCount)) {
          priorNewlyAddedCount = data.newlyAddedCount;
        }

        if (data.mode === "live") {
          mergeSyncedDocItems(
            data.newItems ?? [],
            data.syncedAt ?? new Date().toISOString(),
            reset ? { replaceDocItems: true } : undefined
          );
        }

        if (!data.hasMore) {
          const fallback = {
            en: "Google Docs checked.",
            pt: "Google Docs verificado.",
          };
          setSyncMessage(
            data.message ? { text: data.message, locale: reqLocale, fallback } : fallback
          );
          return;
        }
      }

      if (isStale()) return;
      setSyncMessage({
        en: "Partial sync saved. Click Sync again to finish any remaining blocks.",
        pt: "Sincronização parcial concluída. Clique em Sincronizar novamente para terminar os blocos restantes.",
      });
    } catch {
      if (isStale()) {
        return;
      }
      setSyncMessage({
        en: "Network error while checking Google Docs.",
        pt: "Erro de rede ao verificar o Google Docs.",
      });
    } finally {
      if (syncDocsAbortRef.current === controller) {
        syncDocsAbortRef.current = null;
      }
      if (!controller.signal.aborted && syncDocsReqIdRef.current === reqId) {
        setSyncingDocs(false);
      }
    }
  };

  const handleEmailMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailInput.trim();
    if (!email) return;
    const reqId = ++authActionReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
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
      if (authActionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      if (error) {
        setAuthError(error.message.trim() || AUTH_FALLBACK_SEND_LINK);
      } else {
        setAuthNotice({
          en: `Magic sign-in link sent to ${email}. Open it on this device to connect cloud sync.`,
          pt: `Link de acesso enviado para ${email}. Abra neste dispositivo para conectar a sincronização na nuvem.`,
        });
        setEmailInput("");
      }
    } catch (err) {
      if (authActionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      const raw = err instanceof Error ? err.message.trim() : "";
      setAuthError(raw || AUTH_FALLBACK_SEND_LINK);
    } finally {
      if (authActionReqIdRef.current === reqId && cloudUserIdRef.current === targetUserId) {
        setMagicLinkSending(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    const reqId = ++authActionReqIdRef.current;
    const targetUserId = cloudUserIdRef.current;
    setMagicLinkSending(false);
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
      if (authActionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      if (error) {
        setAuthError(error.message.trim() || AUTH_FALLBACK_SIGN_IN);
      }
    } catch (err) {
      if (authActionReqIdRef.current !== reqId || cloudUserIdRef.current !== targetUserId) {
        return;
      }
      const raw = err instanceof Error ? err.message.trim() : "";
      setAuthError(raw || AUTH_FALLBACK_SIGN_IN);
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

      {/* Multi-device Cloud Sync + Offline Queue Status */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[var(--nook-ink)]">
                {!supabaseReady
                  ? t.settings.localMode
                  : cloudUser
                    ? t.settings.cloudSync
                    : isPt
                      ? "Entrar"
                      : "Sign in"}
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
                      ? t.settings.offline
                      : syncStatus === "error"
                        ? t.settings.syncIssue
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
            {localizeAuthError(authError, isPt) ?? localizeSyncError(syncError, isPt)}
          </p>
        )}
      </section>

      <div className="space-y-2.5 pt-2">
        <h2 className="px-1 text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Idioma" : "Language"}
        </h2>

        <section className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
          {/* App language: BR | EN */}
          <div className="flex items-center justify-between gap-4 px-5 py-4">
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

          {/* Study languages: JP | FR | Both */}
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="text-sm font-medium text-[var(--nook-ink)]">
              {isPt ? "Idiomas de estudo" : "Study languages"}
            </div>
            <div
              role="group"
              aria-label={isPt ? "Idiomas de estudo" : "Study languages"}
              className="inline-flex shrink-0 items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium"
            >
              {(
                [
                  { key: "JP", label: "JP", title: isPt ? "Japonês" : "Japanese" },
                  { key: "FR", label: "FR", title: isPt ? "Francês" : "French" },
                  { key: "BOTH", label: isPt ? "Ambos" : "Both", title: isPt ? "Ambos" : "Both" },
                ] as Array<{ key: StudyLanguageMode; label: string; title: string }>
              ).map((opt) => {
                const active = (state.settings.studyLanguages ?? "BOTH") === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    title={opt.title}
                    onClick={() => setStudyLanguages(opt.key)}
                    className={`rounded-lg px-3 py-1.5 transition-colors ${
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
      </div>

      <div className="space-y-2.5 pt-2">
        <h2 className="px-1 text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Estudo" : "Study"}
        </h2>

      {/* Study preferences */}
      <section className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        {/* Pause / Trip Mode */}
        {(() => {
          const startedDate =
            tripActive && state.settings.tripModeStartedAt
              ? new Date(state.settings.tripModeStartedAt)
              : null;
          const validStart =
            startedDate && !Number.isNaN(startedDate.getTime()) ? startedDate : null;
          const nowDate = new Date(nowMs);
          const nowIso = todayIsoDate(nowDate);
          const startIso = validStart ? todayIsoDate(validStart) : nowIso;
          const dateLabel = validStart
            ? validStart.toLocaleDateString(isPt ? "pt-BR" : "en-US", {
                month: "short",
                day: "numeric",
              })
            : "";
          const days = validStart
            ? Math.max(
                0,
                Math.round(
                  (isoDateStartMs(nowIso) - isoDateStartMs(startIso)) / (24 * 60 * 60 * 1000)
                )
              )
            : 0;
          const durationLabel = days === 0 ? (isPt ? "hoje" : "today") : `${days}d`;
          const gridMinIso = shiftIsoDateDays(nowIso, -TRIP_MODE_BACKDATE_MAX_DAYS);
          const getUtcWeekday = (iso: string) => {
            const [y, m, d] = iso.split("-").map(Number);
            return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
          };
          const gridStartIso = shiftIsoDateDays(gridMinIso, -getUtcWeekday(gridMinIso));
          const gridEndIso = shiftIsoDateDays(nowIso, 6 - getUtcWeekday(nowIso));
          const calendarCells: string[] = [];
          let cursorIso = gridStartIso;
          for (let i = 0; i < 35 && cursorIso <= gridEndIso; i += 1) {
            calendarCells.push(cursorIso);
            cursorIso = shiftIsoDateDays(cursorIso, 1);
          }
          const formatMonthYear = (iso: string) => {
            const raw = new Date(isoDateStartMs(iso) + 12 * 60 * 60 * 1000).toLocaleDateString(
              isPt ? "pt-BR" : "en-US",
              { month: "short", year: "numeric" }
            );
            const cleaned = raw.replace(/\.\s*de\s+/i, " ").replace(/\.$/, "");
            return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
          };
          const minMonthLabel = formatMonthYear(gridMinIso);
          const maxMonthLabel = formatMonthYear(nowIso);
          const rangeTitle =
            minMonthLabel === maxMonthLabel
              ? maxMonthLabel
              : `${minMonthLabel} – ${maxMonthLabel}`;
          const weekdayHeaders = isPt
            ? ["D", "S", "T", "Q", "Q", "S", "S"]
            : ["S", "M", "T", "W", "T", "F", "S"];
          const handleToggleTripMode = (enabled: boolean) => {
            if (!enabled) setTripDateEditorOpen(false);
            setTripMode(enabled);
          };

          return (
            <div className="px-5 py-4 transition-colors hover:bg-[var(--nook-surface-2)]/60">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => handleToggleTripMode(!tripActive)}
                    className="block cursor-pointer text-left text-sm font-medium text-[var(--nook-ink)]"
                  >
                    {t.settings.tripMode}
                  </button>
                  {validStart && (
                    <button
                      type="button"
                      onClick={() => setTripDateEditorOpen((prev) => !prev)}
                      aria-expanded={tripDateEditorOpen}
                      aria-label={
                        isPt
                          ? "Ajustar data de início do Modo viagem"
                          : "Adjust Trip mode start date"
                      }
                      className={`-ml-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-xs font-medium text-[var(--nook-warn)] transition-colors hover:bg-[var(--nook-warn-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nook-accent)] ${
                        tripDateEditorOpen ? "bg-[var(--nook-warn-soft)]" : ""
                      }`}
                    >
                      <span>
                        {isPt ? `Desde ${dateLabel}` : `Since ${dateLabel}`} ({durationLabel})
                      </span>
                      <svg
                        className="h-3 w-3 shrink-0 opacity-80"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                      </svg>
                    </button>
                  )}
                </div>

                <label className="group inline-flex shrink-0 cursor-pointer items-center">
                  <SettingsToggle checked={tripActive} onChange={handleToggleTripMode} />
                </label>
              </div>

              {validStart && tripDateEditorOpen && (
                <div className="mt-3 space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--nook-ink)]">
                      {rangeTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTripDateEditorOpen(false)}
                      aria-label={isPt ? "Fechar" : "Close"}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {weekdayHeaders.map((hdr, idx) => (
                        <span
                          key={`${hdr}-${idx}`}
                          className="text-[11px] font-medium text-[var(--nook-ink-subtle)]"
                        >
                          {hdr}
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {calendarCells.map((cellIso) => {
                        const disabled = cellIso < gridMinIso || cellIso > nowIso;
                        const selected = startIso === cellIso;
                        const isTodayCell = cellIso === nowIso;
                        const dayNum = Number(cellIso.slice(8));
                        const calRec = state.settings.studyCalendar?.[cellIso];
                        const hasStudy = Boolean(
                          calRec && (calRec.cardsReviewed > 0 || calRec.effortPoints > 0)
                        );
                        const fullStudy = Boolean(calRec?.dailyGoalReached);
                        const ariaDate = new Date(
                          isoDateStartMs(cellIso) + 12 * 60 * 60 * 1000
                        ).toLocaleDateString(isPt ? "pt-BR" : "en-US", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        });
                        return (
                          <button
                            key={cellIso}
                            type="button"
                            disabled={disabled}
                            aria-label={ariaDate}
                            aria-pressed={selected}
                            onClick={() => setTripModeStartDate(cellIso)}
                            className={`flex min-h-[34px] flex-col items-center justify-center rounded-lg border py-1 font-mono text-xs tabular-nums transition-colors ${
                              disabled
                                ? "cursor-not-allowed border-transparent bg-[var(--nook-surface)]/40 text-[var(--nook-ink-subtle)] opacity-35"
                                : selected
                                  ? "cursor-pointer border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] font-semibold text-[var(--nook-warn)]"
                                  : isTodayCell
                                    ? "cursor-pointer border-[var(--nook-border-strong)] bg-[var(--nook-surface)] font-semibold text-[var(--nook-ink)] hover:border-[var(--nook-warn-border)]"
                                    : "cursor-pointer border-transparent bg-[var(--nook-surface)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
                            }`}
                          >
                            <span className={isTodayCell ? "underline underline-offset-2" : undefined}>
                              {dayNum}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 h-1 w-1 rounded-full ${
                                hasStudy
                                  ? fullStudy
                                    ? "bg-[var(--nook-accent)]"
                                    : "bg-[var(--nook-accent)] opacity-45"
                                  : "bg-transparent"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-[var(--nook-ink-subtle)]">
                    <span>
                      {days === 0
                        ? isPt
                          ? "Congela revisões a partir de hoje"
                          : "Freezes reviews starting today"
                        : isPt
                          ? `Congela revisões desde ${dateLabel}`
                          : `Freezes reviews from ${dateLabel}`}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--nook-accent)]"
                      />
                      <span>{isPt ? "Estudado" : "Studied"}</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        <label className="group flex cursor-pointer items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--nook-surface-2)]/60">
          <span className="text-sm font-medium text-[var(--nook-ink)]">
            {t.settings.autoGuidedKanji}
          </span>
          <SettingsToggle
            checked={state.settings.autoGuidedKanji}
            onChange={setAutoGuidedKanji}
          />
        </label>

        <label className="group flex cursor-pointer items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--nook-surface-2)]/60">
          <span className="text-sm font-medium text-[var(--nook-ink)]">
            {t.settings.autoPlayAudio}
          </span>
          <SettingsToggle
            checked={Boolean(state.settings.autoPlayAudio)}
            onChange={setAutoPlayAudio}
          />
        </label>
      </section>
      </div>

      <div className="space-y-2.5 pt-2">
        <h2 className="px-1 text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Dados" : "Data"}
        </h2>

      {isAdmin && (
        <KoreaderSettingsCard
          value={state.settings.koreaderSync}
          uiLocale={uiLocale}
          onChange={setKoreaderSync}
        />
      )}

      {/* Google Docs */}
      {docsSyncAvailable && (
        <section className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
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
                disabled={syncingDocs || restoringBackup || isRestoreBlocked}
                onClick={() => handleSyncDocs(false)}
                className="shrink-0 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
              >
                {syncingDocs ? t.settings.checkingDocs : t.settings.syncDocsBtn}
              </button>
            </div>

            {weeklyDocSyncEligible && (() => {
              const schedule = state.settings.weeklyDocSync ?? DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE;
              const detectedTz = getActiveTimezone();
              const dayLabels = isPt
                ? ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
                : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
              return (
                <div className="space-y-2.5 border-t border-[var(--nook-border)] pt-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <label className="group flex cursor-pointer items-center gap-2.5">
                      <span className="text-xs text-[var(--nook-ink-muted)] group-hover:text-[var(--nook-ink)]">
                        {isPt ? "Sincronização automática" : "Weekly auto-sync"}
                      </span>
                      <SettingsToggle
                        checked={schedule.enabled}
                        onChange={(enabled) =>
                          setWeeklyDocSync({ ...schedule, enabled, timezone: detectedTz })
                        }
                      />
                    </label>
                    {schedule.enabled && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={isPt ? "Dia da sincronização semanal" : "Weekly sync day"}
                          value={String(schedule.dayOfWeek)}
                          onChange={(e) =>
                            setWeeklyDocSync({
                              ...schedule,
                              enabled: true,
                              dayOfWeek: Number(e.target.value),
                              timezone: detectedTz,
                            })
                          }
                          className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                        >
                          {dayLabels.map((label, idx) => (
                            <option key={label} value={String(idx)}>
                              {label}
                            </option>
                          ))}
                        </select>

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
                              {String(h).padStart(2, "0")}:00
                            </option>
                          ))}
                        </select>
                      </div>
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
        </section>
      )}

      {/* JSON Backup */}
      <section className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        <div className="space-y-3 px-5 py-4">
          {(() => {
            const hasAnySnapshots = cloudSnapshots.length > 0 || dailySnapshots.length > 0;
            const latestSavedAt = cloudSnapshots[0]?.savedAt ?? dailySnapshots[0]?.savedAt ?? null;
            const cloudBackupLocalTime = formatDailyCloudBackupLocalTime();
            const activeTab: "cloud" | "local" =
              cloudSnapshots.length > 0 && snapshotTab === "cloud"
                ? "cloud"
                : dailySnapshots.length > 0
                  ? "local"
                  : "cloud";

            return (
              <>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-sm font-medium text-[var(--nook-ink)]">
                      {t.settings.backupTitle}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--nook-ink-subtle)]">
                      {cloudUser?.id
                        ? isPt
                          ? `Backup na nuvem às ${cloudBackupLocalTime} (últimos 30 dias)${isAdmin ? " e e-mail aos domingos" : ""}`
                          : `Daily cloud backup at ${cloudBackupLocalTime} (last 30 days)${isAdmin ? " and Sunday email" : ""}`
                        : isPt
                          ? "Backup diário automático (últimos 7 dias)"
                          : "Auto-saved daily (last 7 days)"}
                    </p>
                    {latestSavedAt && (
                      <p className="text-[11px] text-[var(--nook-ink-subtle)]">
                        {isPt ? "Último: " : "Last: "}
                        {new Date(latestSavedAt).toLocaleString(isPt ? "pt-BR" : "en-US", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.gz,application/json,application/gzip,application/x-gzip"
                      onChange={handleSelectBackupFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={downloadingBackup || restoringBackup}
                      onClick={() => void handleDownloadBackup()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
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
                        disabled={emailingBackup || restoringBackup || isRestoreBlocked}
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
                        if (hasAnySnapshots) {
                          setSnapshotsOpen((o) => !o);
                        } else {
                          fileInputRef.current?.click();
                        }
                      }}
                      aria-expanded={hasAnySnapshots ? snapshotsOpen : undefined}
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

                {snapshotsOpen && hasAnySnapshots && (
                  <div className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--nook-ink)]">
                        {isPt ? "Restaurar uma cópia" : "Choose a backup to restore"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSnapshotsOpen(false)}
                        aria-label={isPt ? "Fechar" : "Close"}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M18 6 6 18" />
                          <path d="m6 6 12 12" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {cloudSnapshots.length > 0 && dailySnapshots.length > 0 && (
                        <div className="inline-flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setSnapshotTab("cloud")}
                            className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                              activeTab === "cloud"
                                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                                : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                            }`}
                          >
                            {isPt ? `Nuvem (${cloudSnapshots.length})` : `Cloud (${cloudSnapshots.length})`}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSnapshotTab("local")}
                            className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                              activeTab === "local"
                                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                                : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                            }`}
                          >
                            {isPt ? `Este aparelho (${dailySnapshots.length})` : `This device (${dailySnapshots.length})`}
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        disabled={restoringBackup}
                        onClick={() => {
                          setSnapshotsOpen(false);
                          fileInputRef.current?.click();
                        }}
                        className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                      >
                        {isPt ? "Escolher arquivo .json / .gz…" : "Upload .json / .gz file…"}
                      </button>
                    </div>

                    <p className="px-0.5 text-[11px] text-[var(--nook-ink-subtle)]">
                      {activeTab === "cloud"
                        ? isPt
                          ? `Salvo diariamente às ${cloudBackupLocalTime} na nuvem (últimos 30 dias).`
                          : `Saved daily at ${cloudBackupLocalTime} in the cloud (last 30 days).`
                        : isPt
                          ? "Salvo diariamente neste navegador (últimos 7 dias)."
                          : "Auto-saved daily in this browser (last 7 days)."}
                    </p>

                    <div className="max-h-72 divide-y divide-[var(--nook-border)] overflow-y-auto rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                      {activeTab === "cloud"
                        ? cloudSnapshots.map((snap) => {
                            const isDownloadingBusy = downloadingCloudSnapshotDate === snap.date;
                            const isSelectingBusy = selectingCloudSnapshotDate === snap.date;
                            return (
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
                                    disabled={
                                      Boolean(downloadingCloudSnapshotDate) || restoringBackup
                                    }
                                    onClick={() => void handleDownloadCloudSnapshot(snap)}
                                    className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                                  >
                                    {isDownloadingBusy
                                      ? isPt
                                        ? "Baixando…"
                                        : "Saving…"
                                      : t.settings.downloadBackup}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={
                                      Boolean(selectingCloudSnapshotDate) || restoringBackup
                                    }
                                    onClick={() => void handleSelectCloudSnapshot(snap)}
                                    className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
                                  >
                                    {isSelectingBusy
                                      ? isPt
                                        ? "Carregando…"
                                        : "Loading…"
                                      : t.settings.restoreBackup}
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        : dailySnapshots.map((snap) => (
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
              </>
            );
          })()}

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
                disabled={restoringBackup || Boolean(selectingCloudSnapshotDate)}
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
                onClick={() => {
                  restoreSelectionReqIdRef.current += 1;
                  setSelectingCloudSnapshotDate(null);
                  setPendingRestore(null);
                }}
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

      {isAdmin && (
        <div className="space-y-2.5 pt-2">
          <h2 className="px-1 text-sm font-semibold text-[var(--nook-ink)]">
            {isPt ? "Uso" : "Usage"}
          </h2>
          <AiCreditsCard />
        </div>
      )}
    </div>
  );
}
