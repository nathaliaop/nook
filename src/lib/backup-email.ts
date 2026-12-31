import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import type { NookBackupFile } from "@/lib/backup";
import { WATCH_COMPLETED_PREFIX } from "@/lib/custom-videos";
import { NOOK_EMAIL_ICON_BASE64 } from "@/lib/email-icon-base64";
import { getLocalDayOfWeek } from "@/lib/doc-sync-schedule";
import { isCompletedChatEntry, isEssayEntry } from "@/lib/garden";
import { NOOK_TIMEZONE } from "@/lib/fsrs";

export const MAX_BACKUP_EMAIL_BYTES = 18 * 1024 * 1024; // 18 MB raw/gzip cap (~24 MB after base64, safely under Gmail's 25 MB limit)

export type BackupFailureKind = "too_large" | "email" | "cloud";

export type PreparedBackupAttachment =
  | {
      ok: true;
      filename: string;
      contentType: "application/json" | "application/gzip";
      base64: string;
      byteLength: number;
      mode: "raw" | "compact" | "gzip";
    }
  | {
      ok: false;
      status: 400;
      error: string;
      failureKind?: BackupFailureKind;
    };

/**
 * Prepare a backup payload for email attachment:
 * 1. Keep raw JSON if <= maxBytes.
 * 2. Otherwise try compact JSON (no indentation) if it fits <= maxBytes.
 * 3. Otherwise gzip-compress to .json.gz if <= maxBytes.
 */
export function prepareBackupEmailAttachment(params: {
  filename: string;
  content: string;
  isPt: boolean;
  maxBytes?: number;
}): PreparedBackupAttachment {
  const { filename, content, isPt } = params;
  const maxBytes = params.maxBytes ?? MAX_BACKUP_EMAIL_BYTES;

  if (!content) {
    return {
      ok: false,
      status: 400,
      error: isPt
        ? "Arquivo de backup inválido ou vazio."
        : "Backup payload is empty or invalid.",
    };
  }

  const rawBuf = Buffer.from(content, "utf-8");
  if (rawBuf.byteLength <= maxBytes) {
    return {
      ok: true,
      filename,
      contentType: "application/json",
      base64: rawBuf.toString("base64"),
      byteLength: rawBuf.byteLength,
      mode: "raw",
    };
  }

  let compactStr = content;
  try {
    compactStr = JSON.stringify(JSON.parse(content));
    const compactBuf = Buffer.from(compactStr, "utf-8");
    if (compactBuf.byteLength <= maxBytes) {
      return {
        ok: true,
        filename,
        contentType: "application/json",
        base64: compactBuf.toString("base64"),
        byteLength: compactBuf.byteLength,
        mode: "compact",
      };
    }
  } catch {
    // Not valid JSON; fall through to gzip of raw string.
  }

  const gzipped = gzipSync(Buffer.from(compactStr, "utf-8"), { level: 9 });
  if (gzipped.byteLength <= maxBytes) {
    const gzFilename = filename.endsWith(".gz") ? filename : `${filename}.gz`;
    return {
      ok: true,
      filename: gzFilename,
      contentType: "application/gzip",
      base64: gzipped.toString("base64"),
      byteLength: gzipped.byteLength,
      mode: "gzip",
    };
  }

  const gzMb = (gzipped.byteLength / (1024 * 1024)).toFixed(1);
  const rawMb = (rawBuf.byteLength / (1024 * 1024)).toFixed(1);
  const limitMb = (maxBytes / (1024 * 1024)).toFixed(1);

  return {
    ok: false,
    status: 400,
    failureKind: "too_large" as const,
    error: isPt
      ? `O anexo do backup tem ${gzMb} MB compactado (${rawMb} MB em JSON), acima do limite de ${limitMb} MB por e-mail. Use Exportar.`
      : `Backup attachment is ${gzMb} MB gzipped (${rawMb} MB raw JSON), above the ${limitMb} MB email limit. Use Export instead.`,
  };
}

/** Fixed daily cloud backup UTC hour (06:00 UTC = 03:00 BRT). */
export const DAILY_CLOUD_BACKUP_UTC_HOUR = 6;
export const DAILY_CLOUD_BACKUP_RETENTION_DAYS = 30;

export interface BackupEmailSummary {
  studiedLessons?: number;
  studiedCards?: number;
  gardenBlooms?: number;
  essays?: number;
  voiceChats?: number;
  reads?: number;
  watches?: number;
}

export function safeBackupCount(val: unknown): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0
    ? Math.round(val)
    : 0;
}

export function computeBackupEmailSummary(
  payload: NookBackupFile
): Required<BackupEmailSummary> {
  const { state, readingProgress } = payload;
  const studiedLessons = Object.values(state.unitStates).filter(
    (s) => s !== "locked"
  ).length;
  const studiedCards = Object.values(state.reviewStates).filter(
    (r) => (r.fsrsCard?.reps ?? 0) > 0 || r.sprintRightCount > 0 || r.lapseCount > 0
  ).length;
  const gardenBlooms = state.gardenBlooms.length;
  const essays = state.compositions.filter((c) => isEssayEntry(c)).length;
  const completedChats = state.compositions.filter((c) => isCompletedChatEntry(c)).length;

  let voiceChatDays = 0;
  let readsFromCal = 0;
  let watchesFromCal = 0;
  for (const day of Object.values(state.settings.studyCalendar ?? {})) {
    if ((day.timeSeconds?.chat ?? 0) > 0) voiceChatDays += 1;
    for (const act of day.activities ?? []) {
      if (act.kind === "read") readsFromCal += 1;
      else if (act.kind === "watch") watchesFromCal += 1;
    }
  }
  const completedIds = readingProgress?.completedIds ?? [];
  const completedReads = completedIds.filter((id) => !id.startsWith(WATCH_COMPLETED_PREFIX)).length;
  const completedWatches = completedIds.filter((id) => id.startsWith(WATCH_COMPLETED_PREFIX)).length;
  const voiceChats = Math.max(voiceChatDays, completedChats);
  const reads = Math.max(readsFromCal, completedReads);
  const watches = Math.max(watchesFromCal, completedWatches);

  return {
    studiedLessons,
    studiedCards,
    gardenBlooms,
    essays,
    voiceChats,
    reads,
    watches,
  };
}

function canonicalizeForHash(value: unknown): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(canonicalizeForHash);
  }
  const obj = value as Record<string, unknown>;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(obj).sort()) {
    const v = obj[key];
    if (v !== undefined) {
      sorted[key] = canonicalizeForHash(v);
    }
  }
  return sorted;
}

/**
 * Deterministic SHA-256 fingerprint of a backup payload's meaningful user data.
 * Strips purely clock/cron-driven metadata (`exportedAt`, rolling `dailyEffort`,
 * `lastDocsSyncedAt`, `docSyncCursors[*].last_synced_at`, and fallback `essayNextCreditAt`)
 * so idle days/weeks produce the exact same hash while any study/content change produces a new one.
 */
export function computeBackupContentHash(payload: NookBackupFile): string {
  const { exportedAt, state, docSyncCursors, ...restTop } = payload;
  const { dailyEffort: _ignoredDailyEffort, settings, ...restState } = state;
  const { lastDocsSyncedAt: _ignoredLastDocsSyncedAt, essayNextCreditAt, ...restSettings } =
    settings;

  const normalizedSettings =
    essayNextCreditAt && essayNextCreditAt !== exportedAt
      ? { ...restSettings, essayNextCreditAt }
      : restSettings;

  const normalizedDocCursors = docSyncCursors?.map(
    ({ last_synced_at: _ignoredLastSyncedAt, ...cursorRest }) => cursorRest
  );

  const canonical = canonicalizeForHash({
    ...restTop,
    state: {
      ...restState,
      settings: normalizedSettings,
    },
    ...(normalizedDocCursors !== undefined ? { docSyncCursors: normalizedDocCursors } : {}),
  });

  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

/** Weekly Gmail backup runs on Sundays in Brasília time. */
export function isWeeklyEmailBackupDay(now: Date = new Date()): boolean {
  return getLocalDayOfWeek(now, NOOK_TIMEZONE) === 0;
}

/**
 * Format the fixed 06:00 UTC daily cloud backup instant in the user's current local clock
 * (e.g. "03:00" in Brazil, "15:00" in Japan) with no hardcoded timezone suffix.
 */
export function formatDailyCloudBackupLocalTime(
  now: Date = new Date(),
  timeZone?: string
): string {
  const utcInstant = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      DAILY_CLOUD_BACKUP_UTC_HOUR,
      0,
      0
    )
  );
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      ...(timeZone ? { timeZone } : {}),
    }).formatToParts(utcInstant);
    const hour = parts.find((p) => p.type === "hour")?.value ?? "03";
    const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
    return `${hour === "24" ? "00" : hour}:${minute}`;
  } catch {
    return "03:00";
  }
}

const AMP = String.fromCharCode(38);
const SEMI = String.fromCharCode(59);

function escapeHtml(text: string): string {
  return text
    .replaceAll(AMP, `${AMP}amp${SEMI}`)
    .replaceAll("<", `${AMP}lt${SEMI}`)
    .replaceAll(">", `${AMP}gt${SEMI}`)
    .replaceAll('"', `${AMP}quot${SEMI}`);
}

export function buildBackupEmailHtml(params: {
  isPt: boolean;
  dateLabel: string;
  filename: string;
  summary: Required<BackupEmailSummary>;
}): string {
  const { isPt, dateLabel, filename, summary } = params;
  const fmt = (n: number) => n.toLocaleString(isPt ? "pt-BR" : "en-US");

  const rows: Array<[string, string]> = [
    [isPt ? "Lições estudadas" : "Studied lessons", fmt(summary.studiedLessons)],
    [isPt ? "Cartões estudados" : "Studied cards", fmt(summary.studiedCards)],
    [isPt ? "Florações no jardim" : "Garden blooms", fmt(summary.gardenBlooms)],
    [isPt ? "Redações" : "Essays", fmt(summary.essays)],
    [isPt ? "Fala" : "Speaking", fmt(summary.voiceChats)],
    [isPt ? "Leituras" : "Readings", fmt(summary.reads)],
    [isPt ? "Vídeos" : "Videos", fmt(summary.watches)],
  ];

  const rowsHtml = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:4px 0;font-size:13px;color:#6f7872;">${escapeHtml(label)}</td>
          <td align="right" style="padding:4px 0;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#1f2922;font-variant-numeric:tabular-nums;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join("");

  const headline = isPt
    ? "Seu backup de progresso está em anexo"
    : "Your progress backup is attached";
  const intro = isPt
    ? "Guarde este arquivo com segurança. Ele contém todo o seu agendamento FSRS, lições marcadas como estudadas, florações do jardim, atividades e configurações."
    : "Keep this file safe. It holds your full FSRS schedule, lessons marked as studied, garden blooms, activities and settings.";
  const restoreNote = isPt
    ? "Para restaurar quando quiser, abra nook -> Configurações -> Backup -> Restaurar."
    : "To restore anytime, open nook -> Settings -> Backup -> Restore.";

  return `<!DOCTYPE html>
<html lang="${isPt ? "pt-BR" : "en"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px 12px;background-color:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2922;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:460px;margin:0 auto;">
    <tr>
      <td style="background-color:#ffffff;border:1px solid #e4e2da;border-radius:16px;padding:24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:16px">
          <tr>
            <td style="font-size:15px;font-weight:600;color:#1f2922;">
              <img src="cid:nook-icon" alt="nook" width="20" height="20" style="display:inline-block;width:20px;height:20px;vertical-align:middle;margin-right:8px;" />nook
            </td>
            <td align="right" style="font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#6f7872;">
              ${escapeHtml(dateLabel)}
            </td>
          </tr>
        </table>

        <div style="font-size:15px;font-weight:600;color:#1f2922;margin-bottom:6px;">
          ${escapeHtml(headline)}
        </div>
        <p style="margin:0 0 18px 0;font-size:13px;line-height:1.55;color:#5c655f;">
          ${escapeHtml(intro)}
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8f7f3;border:1px solid #eceae2;border-radius:12px;padding:12px 14px;margin-bottom:18px;">
          ${rowsHtml}
        </table>

        <div style="font-size:12px;color:#6f7872;line-height:1.5;">
          ${escapeHtml(restoreNote)}
        </div>
        <div style="margin-top:10px;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#8e9690;">
          ${escapeHtml(filename)}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function extractResendErrorDetail(status: number, bodyText: string): string {
  const trimmed = bodyText.trim();
  if (trimmed) {
    try {
      const parsed = JSON.parse(trimmed) as { message?: unknown; error?: unknown };
      const msg =
        typeof parsed.message === "string"
          ? parsed.message.trim()
          : typeof parsed.error === "string"
            ? parsed.error.trim()
            : "";
      if (msg) {
        return `Resend (${status}): ${msg.slice(0, 180)}`;
      }
    } catch {
      const plain = trimmed.replace(/\s+/g, " ").slice(0, 140);
      if (plain && !plain.startsWith("<")) {
        return `Resend (${status}): ${plain}`;
      }
    }
  }
  return `Resend (${status})`;
}

export async function sendBackupEmailViaResend(params: {
  toEmail: string;
  isPt: boolean;
  filename: string;
  content: string;
  summary: Required<BackupEmailSummary>;
  now?: Date;
}): Promise<
  { ok: true; filename: string } | { ok: false; status: number; error: string; failureKind?: BackupFailureKind }
> {
  const { toEmail, isPt, filename, content, summary } = params;
  const now = params.now ?? new Date();

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return {
      ok: false,
      status: 503,
      failureKind: "email",
      error: isPt
        ? "Adicione RESEND_API_KEY nas variáveis de ambiente da Vercel para ativar o envio por e-mail."
        : "Add RESEND_API_KEY to your Vercel Environment Variables to enable email backups.",
    };
  }

  const prepared = prepareBackupEmailAttachment({ filename, content, isPt });
  if (!prepared.ok) {
    return prepared;
  }

  const dateLabel = new Intl.DateTimeFormat(isPt ? "pt-BR" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: NOOK_TIMEZONE,
  }).format(now);

  const dateIso = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: NOOK_TIMEZONE,
  }).format(now);

  const subject = `nook, backup ${dateIso}`;

  const text = isPt
    ? `Seu backup de progresso do nook (${dateLabel}) está em anexo.\n\nLições estudadas: ${summary.studiedLessons}\nCartões estudados: ${summary.studiedCards}\nFlorações no jardim: ${summary.gardenBlooms}\nRedações: ${summary.essays}\nFala: ${summary.voiceChats}\nLeituras: ${summary.reads}\nVídeos: ${summary.watches}\n\nPara restaurar quando quiser, abra nook -> Configurações -> Backup -> Restaurar.`
    : `Your nook progress backup (${dateLabel}) is attached.\n\nStudied lessons: ${summary.studiedLessons}\nStudied cards: ${summary.studiedCards}\nGarden blooms: ${summary.gardenBlooms}\nEssays: ${summary.essays}\nSpeaking: ${summary.voiceChats}\nReadings: ${summary.reads}\nVideos: ${summary.watches}\n\nTo restore anytime, open nook -> Settings -> Backup -> Restore.`;

  const html = buildBackupEmailHtml({
    isPt,
    dateLabel,
    filename: prepared.filename,
    summary,
  });
  const fromEmail =
    process.env.BACKUP_FROM_EMAIL?.trim() || "nook <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(15_000),
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text,
        html,
        attachments: [
          {
            filename: prepared.filename,
            content: prepared.base64,
            content_type: prepared.contentType,
          },
          {
            filename: "nook-icon.png",
            content: NOOK_EMAIL_ICON_BASE64,
            content_type: "image/png",
            content_id: "nook-icon",
          },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      const detail = extractResendErrorDetail(res.status, errText);
      console.error("[backup/email] Resend upstream error", {
        status: res.status,
        body: errText.slice(0, 300),
      });
      return {
        ok: false,
        status: 502,
        failureKind: "email",
        error: isPt
          ? `Não foi possível enviar o e-mail (erro ${res.status}). Tente baixar o arquivo.`
          : `Could not send the email (${detail}). Try downloading the file instead.`,
      };
    }

    return { ok: true, filename: prepared.filename };
  } catch (err) {
    const netDetail =
      err instanceof Error && err.message.trim()
        ? err.message.trim().slice(0, 140)
        : "";
    return {
      ok: false,
      status: 502,
      failureKind: "email",
      error: isPt
        ? "Erro de conexão ao enviar o e-mail. Tente novamente."
        : netDetail
          ? `Network error while sending the email (${netDetail}). Please try again.`
          : "Network error while sending the email. Please try again.",
    };
  }
}

/**
 * Intentionally avoids the exact phrases "nook, backup", "nook backup", and "Backup do nook"
 * so failure alerts bypass the quoted Gmail filter and land in the primary inbox.
 */
export function buildBackupFailureAlertSubject(isPt: boolean, dateLabel: string): string {
  return isPt
    ? `Ação necessária: falha no backup semanal do nook (${dateLabel})`
    : `Action needed: nook weekly backup failed (${dateLabel})`;
}

export function classifyBackupFailureKind(params: {
  step: "snapshot" | "email";
  reason: string;
  failureKind?: BackupFailureKind;
}): BackupFailureKind {
  if (params.failureKind) return params.failureKind;
  if (params.step === "snapshot") return "cloud";
  const lower = params.reason.toLowerCase();
  if (
    lower.includes("too large") ||
    lower.includes("email limit") ||
    lower.includes("grande demais") ||
    lower.includes("limite de")
  ) {
    return "too_large";
  }
  return "email";
}

export function buildBackupFailureAlertContent(params: {
  isPt: boolean;
  dateLabel: string;
  kind: BackupFailureKind;
  reason: string;
}): { html: string; text: string } {
  const { isPt, dateLabel, kind, reason } = params;
  const safeReason =
    reason.trim().slice(0, 400) || (isPt ? "Erro desconhecido" : "Unknown error");

  let headline: string;
  let intro: string;
  let steps: string[];
  let statusNote: string;
  let statusWarn = false;

  if (kind === "too_large") {
    headline = isPt
      ? "O backup semanal passou do limite de 18 MB por e-mail"
      : "Weekly backup exceeded the 18 MB email limit";
    intro = isPt
      ? "Mesmo compactado em gzip, o backup ficou grande demais para caber no limite de 25 MB do Gmail."
      : "Even after gzip compression, your backup was too large to fit inside Gmail’s 25 MB limit.";
    steps = isPt
      ? [
          "Baixe uma cópia local completa quando quiser em nook -> Configurações -> Backup -> Exportar (sem limite de tamanho).",
          "Para reduzir futuros backups por e-mail, remova conversas antigas do Tutor ou histórias longas coladas.",
        ]
      : [
          "Download a full local copy anytime via nook -> Settings -> Backup -> Export (no size limit).",
          "To shrink future email backups, remove older Ask nook threads or large custom pasted stories.",
        ];
    statusNote = isPt
      ? "Seu backup diário na nuvem foi salvo normalmente hoje."
      : "Your daily cloud snapshot succeeded today.";
  } else if (kind === "cloud") {
    headline = isPt
      ? "Falha no backup diário na nuvem"
      : "Daily cloud snapshot failed";
    intro = isPt
      ? "O nook não conseguiu ler ou salvar a cópia de hoje no banco de dados."
      : "Nook could not read or save today’s snapshot in the database.";
    steps = isPt
      ? [
          "Exporte uma cópia local em nook -> Configurações -> Backup -> Exportar por segurança.",
          "Verifique o painel do banco de dados (saúde e uso dos 500 MB de espaço).",
        ]
      : [
          "Export a local copy via nook -> Settings -> Backup -> Export as a safety net.",
          "Check your database dashboard (health and 500 MB storage usage).",
        ];
    statusNote = isPt
      ? "Nenhuma cópia na nuvem foi salva hoje. Seus dados ativos de estudo não foram afetados."
      : "No cloud snapshot was saved today. Your live study tables are unaffected.";
    statusWarn = true;
  } else {
    headline = isPt
      ? "Não foi possível entregar o e-mail do backup semanal"
      : "Weekly backup email could not be delivered";
    intro = isPt
      ? "O provedor de e-mail retornou um erro ao enviar seu anexo de domingo."
      : "The email provider returned an error while sending your Sunday attachment.";
    steps = isPt
      ? [
          "Tente enviar manualmente em nook -> Configurações -> Backup -> E-mail.",
          "Se isso se repetir no próximo domingo, verifique os logs da Vercel.",
        ]
      : [
          "Try sending it manually via nook -> Settings -> Backup -> Email.",
          "If this repeats next Sunday, check your Vercel function logs.",
        ];
    statusNote = isPt
      ? "Seu backup diário na nuvem foi salvo normalmente hoje."
      : "Your daily cloud snapshot succeeded today.";
  }

  const stepsTitle = isPt ? "O que você pode fazer" : "What you can do";
  const stepsHtml = steps
    .map((s) => `<li style="margin-bottom:4px">${escapeHtml(s)}</li>`)
    .join("");
  const statusColor = statusWarn ? "#991b1b" : "#3f6e54";

  const text = `${headline} (${dateLabel})\n\n${intro}\n\n${safeReason}\n\n${stepsTitle}:\n${steps.map((s) => `- ${s}`).join("\n")}\n\n${statusNote}`;

  const html = `<!DOCTYPE html>
<html lang="${isPt ? "pt-BR" : "en"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px 12px;background-color:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2922;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:460px;margin:0 auto;">
    <tr>
      <td style="background-color:#ffffff;border:1px solid #e4e2da;border-radius:16px;padding:24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:16px">
          <tr>
            <td style="font-size:15px;font-weight:600;color:#1f2922;">
              <img src="cid:nook-icon" alt="nook" width="20" height="20" style="display:inline-block;width:20px;height:20px;vertical-align:middle;margin-right:8px;" />nook
            </td>
            <td align="right" style="font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#6f7872;">
              ${escapeHtml(dateLabel)}
            </td>
          </tr>
        </table>

        <div style="font-size:15px;font-weight:600;color:#1f2922;margin-bottom:6px;">
          <span style="display:inline-block;width:8px;height:8px;border-radius:99px;background-color:#dc2626;vertical-align:middle;margin-right:7px;"></span>${escapeHtml(headline)}
        </div>
        <p style="margin:0 0 14px 0;font-size:13px;line-height:1.55;color:#5c655f;">
          ${escapeHtml(intro)}
        </p>

        <div style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#991b1b;line-height:1.5;word-break:break-word;">
          ${escapeHtml(safeReason)}
        </div>

        <div style="background-color:#f8f7f3;border:1px solid #eceae2;border-radius:12px;padding:12px 14px;margin-bottom:14px;">
          <div style="font-size:12px;font-weight:600;color:#1f2922;margin-bottom:6px;">
            ${escapeHtml(stepsTitle)}
          </div>
          <ul style="margin:0 0 0 16px;padding:0;font-size:12.5px;line-height:1.55;color:#5c655f;">
            ${stepsHtml}
          </ul>
        </div>

        <div style="font-size:12px;color:${statusColor};line-height:1.5;">
          ${escapeHtml(statusNote)}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { html, text };
}

export async function sendBackupFailureAlertEmail(params: {
  toEmail: string;
  isPt: boolean;
  step: "snapshot" | "email";
  reason: string;
  failureKind?: BackupFailureKind;
  now?: Date;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const { toEmail, isPt, step, reason, failureKind } = params;
  const now = params.now ?? new Date();

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return { ok: false, status: 503, error: "RESEND_API_KEY is not configured." };
  }

  const dateLabel = new Intl.DateTimeFormat(isPt ? "pt-BR" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: NOOK_TIMEZONE,
  }).format(now);

  const subject = buildBackupFailureAlertSubject(isPt, dateLabel);
  const kind = classifyBackupFailureKind({ step, reason, failureKind });
  const { html, text } = buildBackupFailureAlertContent({
    isPt,
    dateLabel,
    kind,
    reason,
  });

  const fromEmail =
    process.env.BACKUP_FROM_EMAIL?.trim() || "nook <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(15_000),
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text,
        html,
        attachments: [
          {
            filename: "nook-icon.png",
            content: NOOK_EMAIL_ICON_BASE64,
            content_type: "image/png",
            content_id: "nook-icon",
          },
        ],
      }),
    });
    if (!res.ok) {
      return { ok: false, status: 502, error: `Alert email failed (${res.status})` };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 502, error: "Network error while sending alert email." };
  }
}
