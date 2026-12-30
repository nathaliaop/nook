import { connection, NextResponse } from "next/server";
import { formatBackupFilename } from "@/lib/backup";
import {
  computeBackupContentHash,
  computeBackupEmailSummary,
  safeBackupCount,
  sendBackupEmailViaResend,
  type BackupEmailSummary,
} from "@/lib/backup-email";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  fetchCloudBackupPayload,
  fetchLatestCloudDailyBackupMeta,
  markCloudDailyBackupEmailed,
} from "@/lib/supabase/sync";

export async function POST(req: Request) {
  await connection();

  let body: {
    filename?: unknown;
    content?: unknown;
    uiLocale?: unknown;
    summary?: BackupEmailSummary;
  } = {};
  try {
    const raw = await req.json();
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      body = raw as {
        filename?: unknown;
        content?: unknown;
        uiLocale?: unknown;
        summary?: BackupEmailSummary;
      };
    }
  } catch {
    // Allow empty JSON body; server builds backup directly from Supabase.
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
  const fallbackFilename = formatBackupFilename(now);

  // Build directly from Supabase on the server (same as Sunday cron): avoids browser
  // 4.5 MB request-body limits and guarantees 100% of Ask logs, KOReader cards & doc cursors.
  let filename = fallbackFilename;
  let content = "";
  let summary: Required<BackupEmailSummary>;

  let cloudFetchFailed = false;
  const cloudPayload = await fetchCloudBackupPayload(supabase, user.id, now).catch((err) => {
    console.error("[backup/email] Failed to read cloud backup payload:", err);
    cloudFetchFailed = true;
    return null;
  });
  if (cloudPayload) {
    content = JSON.stringify(cloudPayload, null, 2);
    summary = computeBackupEmailSummary(cloudPayload);
  } else if (typeof body.content === "string" && body.content.trim()) {
    const rawFilename =
      typeof body.filename === "string" && body.filename.trim()
        ? body.filename.trim()
        : fallbackFilename;
    filename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, "") || fallbackFilename;
    content = body.content;
    summary = {
      studiedLessons: safeBackupCount(body.summary?.studiedLessons),
      studiedCards: safeBackupCount(body.summary?.studiedCards),
      gardenBlooms: safeBackupCount(body.summary?.gardenBlooms),
      essays: safeBackupCount(body.summary?.essays),
      voiceChats: safeBackupCount(body.summary?.voiceChats),
      reads: safeBackupCount(body.summary?.reads),
      watches: safeBackupCount(body.summary?.watches),
    };
  } else if (cloudFetchFailed) {
    return NextResponse.json(
      {
        error: isPt
          ? "Não foi possível ler seus dados na nuvem agora. Tente novamente."
          : "Could not read your cloud study data right now. Please try again.",
      },
      { status: 503 }
    );
  } else {
    return NextResponse.json(
      {
        error: isPt
          ? "Nenhum dado encontrado na nuvem para enviar por e-mail."
          : "No cloud study data found to email yet.",
      },
      { status: 400 }
    );
  }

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

  if (cloudPayload) {
    const contentHash = computeBackupContentHash(cloudPayload);
    await fetchLatestCloudDailyBackupMeta(supabase, user.id)
      .then((latestMeta) => {
        if (!latestMeta) return;
        return markCloudDailyBackupEmailed(
          supabase,
          user.id,
          latestMeta.backupDate,
          latestMeta.summary,
          contentHash,
          now
        );
      })
      .catch(() => {});
  }

  return NextResponse.json(
    { ok: true, email: user.email, filename: result.filename },
    { status: 200 }
  );
}
