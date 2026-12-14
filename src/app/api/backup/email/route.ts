import { connection, NextResponse } from "next/server";
import {
  safeBackupCount,
  sendBackupEmailViaResend,
  type BackupEmailSummary,
} from "@/lib/backup-email";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

  const now = new Date();
  const fallbackFilename = `nook-backup-${now.toISOString().slice(0, 10)}.json`;
  const rawFilename =
    typeof body.filename === "string" && body.filename.trim()
      ? body.filename.trim()
      : fallbackFilename;
  const filename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, "") || fallbackFilename;
  const content = typeof body.content === "string" ? body.content : "";

  const summary: Required<BackupEmailSummary> = {
    studiedLessons: safeBackupCount(body.summary?.studiedLessons),
    studiedCards: safeBackupCount(body.summary?.studiedCards),
    gardenBlooms: safeBackupCount(body.summary?.gardenBlooms),
    essays: safeBackupCount(body.summary?.essays),
    voiceChats: safeBackupCount(body.summary?.voiceChats),
    reads: safeBackupCount(body.summary?.reads),
    watches: safeBackupCount(body.summary?.watches),
  };

  const result = await sendBackupEmailViaResend({
    toEmail: user.email,
    isPt,
    filename,
    content,
    summary,
    now,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true, email: user.email }, { status: 200 });
}
