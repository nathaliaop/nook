import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { formatBackupFilename } from "@/lib/backup";
import {
  computeBackupContentHash,
  computeBackupEmailSummary,
  isWeeklyEmailBackupDay,
  sendBackupEmailViaResend,
  sendBackupFailureAlertEmail,
} from "@/lib/backup-email";
import { NOOK_TIMEZONE, todayIsoDate } from "@/lib/fsrs";
import { isEssayEntry } from "@/lib/garden";
import { isEmailAdmin, isEmailAllowedForCloud } from "@/lib/supabase/ai-auth";
import {
  fetchCloudBackupPayload,
  fetchLatestCloudDailyBackupMeta,
  markCloudDailyBackupEmailed,
  upsertCloudDailyBackup,
  type CloudDailyBackupSummary,
} from "@/lib/supabase/sync";

export const maxDuration = 60;

function verifyCronSecret(
  req: Request
): { ok: true } | { ok: false; status: number; error: string } {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) {
    return { ok: false, status: 503, error: "CRON_SECRET is not configured." };
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  const provided = authHeader.slice(prefix.length).trim();
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (
    expectedBuf.length !== providedBuf.length ||
    !timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  return { ok: true };
}

export async function GET(req: Request) {
  const auth = verifyCronSecret(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Supabase service-role credentials are not configured." },
      { status: 503 }
    );
  }

  const reqUrl = new URL(req.url);
  const forceEmail = reqUrl.searchParams.get("email") === "1";
  const now = new Date();
  const backupDate = todayIsoDate(now, NOOK_TIMEZONE);
  const shouldEmailAdmins = forceEmail || isWeeklyEmailBackupDay(now);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const users: Array<{ id: string; email: string | null }> = [];
  let page = 1;
  const perPage = 200;
  try {
    while (page <= 25) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
      if (error) throw error;
      const batch = data?.users ?? [];
      for (const u of batch) {
        users.push({ id: u.id, email: u.email?.trim() ?? null });
      }
      if (batch.length < perPage) break;
      page += 1;
    }
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to list users for daily backup.",
      },
      { status: 502 }
    );
  }

  let backedUpCount = 0;
  let skippedUnchangedCount = 0;
  let emailedCount = 0;
  let skippedEmailCount = 0;
  const errors: Array<{ userId: string; step: string; error: string }> = [];

  for (const user of users) {
    if (
      !isEmailAllowedForCloud(
        user.email,
        process.env.ADMIN_EMAILS,
        process.env.ALLOWED_AI_EMAILS
      )
    ) {
      continue;
    }
    const isAdminUser = Boolean(
      user.email && isEmailAdmin(user.email, process.env.ADMIN_EMAILS)
    );
    let isPt = false;
    try {
      const payload = await fetchCloudBackupPayload(admin, user.id, now);
      if (!payload) continue;
      isPt = payload.state.settings.uiLocale === "pt";

      const contentHash = computeBackupContentHash(payload);
      const latestMeta = await fetchLatestCloudDailyBackupMeta(admin, user.id);

      let snapshotDateForEmailMeta: string;
      let snapshotSummaryForEmailMeta: Record<string, unknown>;

      if (!latestMeta || latestMeta.contentHash !== contentHash) {
        const summary: CloudDailyBackupSummary = {
          exportedAt: payload.exportedAt,
          studiedUnitCount: Object.values(payload.state.unitStates).filter(
            (s) => s !== "locked"
          ).length,
          reviewCount: Object.keys(payload.state.reviewStates).length,
          bloomCount: payload.state.gardenBlooms.length,
          essayCount: payload.state.compositions.filter((c) => isEssayEntry(c)).length,
          contentHash,
          ...(latestMeta?.lastEmailedHash
            ? { lastEmailedHash: latestMeta.lastEmailedHash }
            : {}),
        };

        await upsertCloudDailyBackup(admin, user.id, backupDate, payload, summary, now);
        backedUpCount += 1;
        snapshotDateForEmailMeta = backupDate;
        snapshotSummaryForEmailMeta = { ...summary };
      } else {
        skippedUnchangedCount += 1;
        snapshotDateForEmailMeta = latestMeta.backupDate;
        snapshotSummaryForEmailMeta = latestMeta.summary;
      }

      if (shouldEmailAdmins && isAdminUser && user.email) {
        const alreadyEmailedSameContent =
          !forceEmail && latestMeta?.lastEmailedHash === contentHash;
        if (alreadyEmailedSameContent) {
          skippedEmailCount += 1;
        } else {
          const emailRes = await sendBackupEmailViaResend({
            toEmail: user.email,
            isPt,
            filename: formatBackupFilename(now),
            content: JSON.stringify(payload, null, 2),
            summary: computeBackupEmailSummary(payload),
            now,
          });
          if (emailRes.ok) {
            emailedCount += 1;
            await markCloudDailyBackupEmailed(
              admin,
              user.id,
              snapshotDateForEmailMeta,
              snapshotSummaryForEmailMeta,
              contentHash,
              now
            ).catch(() => {});
          } else {
            errors.push({ userId: user.id, step: "email", error: emailRes.error });
            await sendBackupFailureAlertEmail({
              toEmail: user.email,
              isPt,
              step: "email",
              reason: emailRes.error,
              failureKind: emailRes.failureKind,
              now,
            }).catch(() => {});
          }
        }
      }
    } catch (err) {
      const extracted =
        err instanceof Error
          ? err.message.trim()
          : typeof err === "object" &&
              err !== null &&
              "message" in err &&
              typeof (err as { message?: unknown }).message === "string"
            ? (err as { message: string }).message.trim()
            : "";
      const reason = extracted || "Unknown backup error";
      const emailReason =
        extracted || (isPt ? "Erro desconhecido no backup" : "Unknown backup error");
      errors.push({
        userId: user.id,
        step: "snapshot",
        error: reason,
      });
      if (shouldEmailAdmins && isAdminUser && user.email) {
        await sendBackupFailureAlertEmail({
          toEmail: user.email,
          isPt,
          step: "snapshot",
          reason: emailReason,
          failureKind: "cloud",
          now,
        }).catch(() => {});
      }
    }
  }

  return NextResponse.json(
    {
      ok: errors.length === 0,
      ranAt: now.toISOString(),
      backupDate,
      isSundayEmailDay: shouldEmailAdmins,
      backedUpCount,
      skippedUnchangedCount,
      emailedCount,
      skippedEmailCount,
      ...(errors.length > 0 ? { errors } : {}),
    },
    { status: errors.length > 0 ? 500 : 200, headers: { "Cache-Control": "no-store" } }
  );
}
