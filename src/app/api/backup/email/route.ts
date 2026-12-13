import { connection, NextResponse } from "next/server";
import { NOOK_EMAIL_ICON_BASE64 } from "@/lib/email-icon-base64";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_BACKUP_BYTES = 5 * 1024 * 1024; // 5 MB safety cap

interface BackupEmailSummary {
  studiedLessons?: number;
  studiedCards?: number;
  gardenBlooms?: number;
  essays?: number;
  voiceChats?: number;
  reads?: number;
  watches?: number;
}

function safeCount(val: unknown): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0
    ? Math.round(val)
    : 0;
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

function buildBackupEmailHtml(params: {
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

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8f7f3;border:1px solid #e8e6de;border-radius:12px;padding:12px 16px;margin-bottom:18px;">
          ${rowsHtml}
        </table>

        <p style="margin:0;font-size:12px;line-height:1.5;color:#6f7872;">
          ${escapeHtml(restoreNote)}
        </p>
        <p style="margin:8px 0 0 0;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#8c958f;">
          ${escapeHtml(filename)}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function POST(req: Request) {
  await connection();

  let body: {
    filename?: unknown;
    content?: unknown;
    uiLocale?: unknown;
    summary?: BackupEmailSummary;
  };
  try {
    const raw = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    body = raw as {
      filename?: unknown;
      content?: unknown;
      uiLocale?: unknown;
      summary?: BackupEmailSummary;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const isPt = body.uiLocale === "pt";
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: isPt
          ? "Sincronização na nuvem não configurada."
          : "Cloud sync is not configured.",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user?.email) {
    return NextResponse.json(
      {
        error: isPt
          ? "Entre na sincronização na nuvem para enviar seu backup por e-mail."
          : "Sign in to Cloud Sync to email your backup.",
      },
      { status: 401 }
    );
  }

  if (!isEmailAdmin(user.email, process.env.ADMIN_EMAILS)) {
    return NextResponse.json(
      {
        error: isPt
          ? "Acesso de administrador necessário."
          : "Admin access required.",
      },
      { status: 403 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return NextResponse.json(
      {
        error: isPt
          ? "Adicione RESEND_API_KEY nas variáveis de ambiente da Vercel para ativar o envio por e-mail."
          : "Add RESEND_API_KEY to your Vercel Environment Variables to enable email backups.",
      },
      { status: 503 }
    );
  }

  const now = new Date();
  const fallbackFilename = `nook-backup-${now.toISOString().slice(0, 10)}.json`;
  const rawFilename =
    typeof body.filename === "string" && body.filename.trim()
      ? body.filename.trim()
      : fallbackFilename;
  const filename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, "") || fallbackFilename;
  const content = typeof body.content === "string" ? body.content : "";

  if (!content || Buffer.byteLength(content, "utf-8") > MAX_BACKUP_BYTES) {
    return NextResponse.json(
      {
        error: isPt
          ? "Arquivo de backup inválido ou grande demais."
          : "Backup payload is empty or too large.",
      },
      { status: 400 }
    );
  }

  const summary: Required<BackupEmailSummary> = {
    studiedLessons: safeCount(body.summary?.studiedLessons),
    studiedCards: safeCount(body.summary?.studiedCards),
    gardenBlooms: safeCount(body.summary?.gardenBlooms),
    essays: safeCount(body.summary?.essays),
    voiceChats: safeCount(body.summary?.voiceChats),
    reads: safeCount(body.summary?.reads),
    watches: safeCount(body.summary?.watches),
  };

  const dateLabel = new Intl.DateTimeFormat(isPt ? "pt-BR" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(now);

  const subject = isPt
    ? `Backup do nook: ${dateLabel}`
    : `nook backup: ${dateLabel}`;

  const text = isPt
    ? `Seu backup de progresso do nook (${dateLabel}) está em anexo.\n\nLições estudadas: ${summary.studiedLessons}\nCartões estudados: ${summary.studiedCards}\nFlorações no jardim: ${summary.gardenBlooms}\nRedações: ${summary.essays}\nConversas por voz: ${summary.voiceChats}\nLeituras: ${summary.reads}\nVídeos: ${summary.watches}\n\nPara restaurar quando quiser, abra nook -> Configurações -> Backup -> Restaurar.`
    : `Your nook progress backup (${dateLabel}) is attached.\n\nStudied lessons: ${summary.studiedLessons}\nStudied cards: ${summary.studiedCards}\nGarden blooms: ${summary.gardenBlooms}\nEssays: ${summary.essays}\nVoice chats: ${summary.voiceChats}\nReadings: ${summary.reads}\nVideos: ${summary.watches}\n\nTo restore anytime, open nook -> Settings -> Backup -> Restore.`;

  const html = buildBackupEmailHtml({ isPt, dateLabel, filename, summary });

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
        to: [user.email],
        subject,
        text,
        html,
        attachments: [
          {
            filename,
            content: Buffer.from(content, "utf-8").toString("base64"),
            content_type: "application/json",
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
      return NextResponse.json(
        {
          error: isPt
            ? "Não foi possível enviar o e-mail agora. Tente baixar o arquivo."
            : "Could not send the email right now. Try downloading the file instead.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, email: user.email }, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        error: isPt
          ? "Erro de conexão ao enviar o e-mail. Tente novamente."
          : "Network error while sending the email. Please try again.",
      },
      { status: 502 }
    );
  }
}
