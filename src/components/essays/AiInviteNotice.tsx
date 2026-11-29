"use client";

import Link from "next/link";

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
  const requestHref = buildRequestHref(userEmail);

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
      <div className="space-y-1">
        <div className="text-sm font-semibold text-[var(--nook-ink)]">
          {featureName} is invite-only
        </div>
        {isSignedIn ? (
          <p>
            You’re signed in{userEmail ? ` as ${userEmail}` : ""}, but this account isn’t on
            the AI allowlist yet. Ask the host of this nook instance to add your email for AI
            access.{extraNote ? ` ${extraNote}` : ""}
          </p>
        ) : (
          <p>
            Sign in first, then request allowlist access from the host of this nook instance to
            unlock {featureName.toLowerCase()}.{extraNote ? ` ${extraNote}` : ""}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {!isSignedIn && (
          <Link
            href="/settings"
            className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            Sign in
          </Link>
        )}
        {requestHref && (
          <a
            href={requestHref}
            target={requestHref.startsWith("http") ? "_blank" : undefined}
            rel={requestHref.startsWith("http") ? "noreferrer" : undefined}
            className={`inline-flex items-center rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
              isSignedIn
                ? "bg-[var(--nook-accent)] font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                : "border border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
            }`}
          >
            Request allowlist access
          </a>
        )}
      </div>
    </div>
  );
}
