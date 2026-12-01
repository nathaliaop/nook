"use client";

import Link from "next/link";
import { useMessages } from "@/i18n/useMessages";

interface AiInviteNoticeProps {
  featureName: string;
  isSignedIn: boolean;
  userEmail?: string | null;
  extraNote?: string;
}

const CONTACT_TARGET = (process.env.NEXT_PUBLIC_ALLOWLIST_CONTACT ?? "").trim();

function buildRequestHref(userEmail?: string | null): string | null {
  if (!CONTACT_TARGET) return null;
  if (CONTACT_TARGET.startsWith("http://") || CONTACT_TARGET.startsWith("https://")) {
    return CONTACT_TARGET;
  }
  const subject = encodeURIComponent("nook AI allowlist request");
  const body = encodeURIComponent(
    userEmail
      ? `Hi! Could you please add ${userEmail} to the nook AI allowlist?`
      : "Hi! Could you please add my account to the nook AI allowlist?"
  );
  const email = CONTACT_TARGET.replace(/^mailto:/i, "");
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

export function AiInviteNotice({
  featureName,
  isSignedIn,
  userEmail,
  extraNote,
}: AiInviteNoticeProps) {
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const requestHref = buildRequestHref(userEmail);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3.5 text-xs text-[var(--nook-ink-muted)]">
      <div className="min-w-0 space-y-0.5">
        <div className="text-sm font-medium text-[var(--nook-ink)]">
          {isPt ? `${featureName} (por convite)` : `${featureName} (invite-only)`}
        </div>
        {extraNote && <p className="text-xs text-[var(--nook-ink-subtle)]">{extraNote}</p>}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {!isSignedIn && (
          <Link
            href="/settings"
            className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {isPt ? "Entrar" : "Sign in"}
          </Link>
        )}
        {requestHref && (
          <a
            href={requestHref}
            target={requestHref.startsWith("http") ? "_blank" : undefined}
            rel={requestHref.startsWith("http") ? "noreferrer" : undefined}
            className={`inline-flex items-center rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isSignedIn
                ? "bg-[var(--nook-accent)] font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                : "border border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
            }`}
          >
            {isPt ? "Solicitar acesso" : "Request access"}
          </a>
        )}
      </div>
    </div>
  );
}
