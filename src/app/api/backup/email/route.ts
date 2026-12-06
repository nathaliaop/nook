import { connection, NextResponse } from "next/server";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_BACKUP_BYTES = 5 * 1024 * 1024; // 5 MB safety cap

export async function POST(req: Request) {
  await connection();

  let body: { filename?: unknown; content?: unknown; uiLocale?: unknown };
  try {
    body = (await req.json()) as {
      filename?: unknown;
      content?: unknown;
      uiLocale?: unknown;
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

  const rawFilename =
    typeof body.filename === "string" && body.filename.trim()
      ? body.filename.trim()
      : `nook-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const filename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, "");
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
        subject: isPt ? `Backup do nook (${filename})` : `Your nook backup (${filename})`,
        text: isPt
          ? `Aqui está o seu backup completo do nook (${filename}). Guarde este arquivo com segurança. Você pode restaurá-lo a qualquer momento em Configurações -> Backup -> Restaurar.`
          : `Here is your full nook progress backup (${filename}). Keep this file safe. You can restore it anytime under Settings -> Backup -> Restore.`,
        attachments: [
          {
            filename,
            content: Buffer.from(content, "utf-8").toString("base64"),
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
