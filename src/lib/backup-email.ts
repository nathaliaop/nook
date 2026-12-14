import { gzipSync } from "node:zlib";
import type { NookBackupFile } from "@/lib/backup";
import { NOOK_EMAIL_ICON_BASE64 } from "@/lib/email-icon-base64";
import { getLocalDayOfWeek } from "@/lib/doc-sync-schedule";
import { NOOK_TIMEZONE } from "@/lib/fsrs";

export const MAX_BACKUP_EMAIL_BYTES = 5 * 1024 * 1024; // 5 MB safety cap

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

  return {
    ok: false,
    status: 400,
    error: isPt
      ? "Arquivo de backup grande demais mesmo compactado."
      : "Backup payload is too large even after compression.",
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
  const essays = state.compositions.length;

  let voiceChats = 0;
  let readsFromCal = 0;
  let watches = 0;
  for (const day of Object.values(state.settings.studyCalendar ?? {})) {
    if ((day.timeSeconds?.chat ?? 0) > 0) voiceChats += 1;
    for (const act of day.activities ?? []) {
      if (act.kind === "read") readsFromCal += 1;
      else if (act.kind === "watch") watches += 1;
    }
  }
  const reads = Math.max(readsFromCal, readingProgress?.completedIds?.length ?? 0);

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
    [isPt ? "Conversas por voz" : "Voice chats", fmt(summary.voiceChats)],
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

export async function sendBackupEmailViaResend(params: {
  toEmail: string;
  isPt: boolean;
  filename: string;
  content: string;
  summary: Required<BackupEmailSummary>;
  now?: Date;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const { toEmail, isPt, filename, content, summary } = params;
  const now = params.now ?? new Date();

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return {
      ok: false,
      status: 503,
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

  const subject = isPt
    ? `Backup do nook: ${dateLabel}`
    : `nook backup: ${dateLabel}`;

  const text = isPt
    ? `Seu backup de progresso do nook (${dateLabel}) está em anexo.\n\nLições estudadas: ${summary.studiedLessons}\nCartões estudados: ${summary.studiedCards}\nFlorações no jardim: ${summary.gardenBlooms}\nRedações: ${summary.essays}\nConversas por voz: ${summary.voiceChats}\nLeituras: ${summary.reads}\nVídeos: ${summary.watches}\n\nPara restaurar quando quiser, abra nook -> Configurações -> Backup -> Restaurar.`
    : `Your nook progress backup (${dateLabel}) is attached.\n\nStudied lessons: ${summary.studiedLessons}\nStudied cards: ${summary.studiedCards}\nGarden blooms: ${summary.gardenBlooms}\nEssays: ${summary.essays}\nVoice chats: ${summary.voiceChats}\nReadings: ${summary.reads}\nVideos: ${summary.watches}\n\nTo restore anytime, open nook -> Settings -> Backup -> Restore.`;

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
      console.error("[backup/email] Resend upstream error", {
        status: res.status,
        body: errText.slice(0, 300),
      });
      return {
        ok: false,
        status: 502,
        error: isPt
          ? "Não foi possível enviar o e-mail agora. Tente baixar o arquivo."
          : "Could not send the email right now. Try downloading the file instead.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 502,
      error: isPt
        ? "Erro de conexão ao enviar o e-mail. Tente novamente."
        : "Network error while sending the email. Please try again.",
    };
  }
}

/**
 * Intentionally avoids the words "nook backup" / "Backup do nook" (and even "backup")
 * so failure alerts always land in the primary Gmail inbox even if a user's filter
 * was saved without quotes.
 */
export function buildBackupFailureAlertSubject(isPt: boolean, dateLabel: string): string {
  return isPt
    ? `Ação necessária: falha no envio semanal do nook (${dateLabel})`
    : `Action needed: nook weekly snapshot failed (${dateLabel})`;
}

export async function sendBackupFailureAlertEmail(params: {
  toEmail: string;
  isPt: boolean;
  step: "snapshot" | "email";
  reason: string;
  now?: Date;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const { toEmail, isPt, step, reason } = params;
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
  const stepLabel =
    step === "snapshot"
      ? isPt
        ? "cópia na nuvem"
        : "cloud snapshot"
      : isPt
        ? "envio semanal por e-mail"
        : "weekly email delivery";
  const safeReason = reason.trim().slice(0, 400) || (isPt ? "Erro desconhecido" : "Unknown error");

  const text = isPt
    ? `O envio semanal automático do nook (${dateLabel}) falhou na etapa de ${stepLabel}.\n\nDetalhes: ${safeReason}\n\nVocê pode exportar uma cópia manualmente em nook -> Configurações -> Backup -> Exportar.`
    : `Your automated weekly nook snapshot (${dateLabel}) failed during the ${stepLabel} step.\n\nDetails: ${safeReason}\n\nYou can export a copy manually in nook -> Settings -> Backup -> Export.`;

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
        <div style="font-size:15px;font-weight:600;color:#991b1b;margin-bottom:8px;">
          ${escapeHtml(subject)}
        </div>
        <p style="margin:0 0 14px 0;font-size:13px;line-height:1.55;color:#5c655f;">
          ${escapeHtml(
            isPt
              ? `A rotina semanal do nook falhou na etapa de ${stepLabel}.`
              : `The weekly nook job failed during the ${stepLabel} step.`
          )}
        </p>
        <div style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;margin-bottom:14px;font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#7f1d1d;word-break:break-word;">
          ${escapeHtml(safeReason)}
        </div>
        <div style="font-size:12px;color:#6f7872;line-height:1.5;">
          ${escapeHtml(
            isPt
              ? "Abra nook -> Configurações -> Backup -> Exportar para salvar uma cópia manualmente."
              : "Open nook -> Settings -> Backup -> Export to save a copy manually."
          )}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const fromEmail =
    process.env.BACKUP_FROM_EMAIL?.trim() || "nook <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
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
