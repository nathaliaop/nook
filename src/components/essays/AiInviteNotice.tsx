"use client";

import Link from "next/link";
import { useMessages } from "@/i18n/useMessages";

interface AiInviteNoticeProps {
  featureName: string;
  isSignedIn: boolean;
  extraNote?: string;
}

export function AiInviteNotice({
  featureName,
  isSignedIn,
  extraNote,
}: AiInviteNoticeProps) {
  const { locale } = useMessages();
  const isPt = locale === "pt";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3.5 text-xs text-[var(--nook-ink-muted)]">
      <div className="min-w-0 space-y-0.5">
        <div className="text-sm font-medium text-[var(--nook-ink)]">
          {isPt ? `${featureName} (por convite)` : `${featureName} (invite-only)`}
        </div>
        {extraNote && <p className="text-xs text-[var(--nook-ink-subtle)]">{extraNote}</p>}
      </div>

      {!isSignedIn && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href="/settings"
            className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {isPt ? "Entrar" : "Sign in"}
          </Link>
        </div>
      )}
    </div>
  );
}
