"use client";

import type { BotanicalSpeciesId } from "@/types/nook";

export function StageBotanicalSvg({
  stage,
  className = "w-20 h-20",
}: {
  stage: 0 | 1 | 2 | 3;
  className?: string;
}) {
  if (stage === 0) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 60h36" stroke="var(--nook-border-strong)" strokeWidth="1.5" />
        <path
          d="M40 52c-4 0-6 3-6 6h12c0-3-2-6-6-6z"
          stroke="var(--nook-accent)"
          strokeWidth="1.5"
          fill="var(--nook-accent-soft)"
        />
      </svg>
    );
  }
  if (stage === 1) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 64h36" stroke="var(--nook-border-strong)" strokeWidth="1.5" />
        <path d="M40 64V44" stroke="var(--nook-ink)" strokeWidth="1.5" />
        <path
          d="M40 50c-8-1-12-6-12-11 7 0 11 4 12 11z"
          stroke="var(--nook-accent)"
          strokeWidth="1.5"
          fill="var(--nook-accent-soft)"
        />
        <path
          d="M40 46c8-1 11-5 11-10-6 0-10 4-11 10z"
          stroke="var(--nook-accent)"
          strokeWidth="1.5"
          fill="var(--nook-accent-soft)"
        />
      </svg>
    );
  }
  if (stage === 2) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 66h40" stroke="var(--nook-border-strong)" strokeWidth="1.5" />
        <path d="M40 66V30" stroke="var(--nook-ink)" strokeWidth="1.5" />
        <path
          d="M40 54c-10-1-15-7-15-14 8 0 14 5 15 14z"
          stroke="var(--nook-accent)"
          strokeWidth="1.5"
          fill="var(--nook-accent-soft)"
        />
        <path
          d="M40 45c10-1 15-7 15-14-8 0-14 5-15 14z"
          stroke="var(--nook-accent)"
          strokeWidth="1.5"
          fill="var(--nook-accent-soft)"
        />
        <path d="M40 30c-3-4-3-8 0-11 3 3 3 7 0 11z" stroke="var(--nook-ink-muted)" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 66h40" stroke="var(--nook-border-strong)" strokeWidth="1.5" />
      <path d="M40 66V36" stroke="var(--nook-ink)" strokeWidth="1.5" />
      <path
        d="M40 54c-10-1-15-7-15-14 8 0 14 5 15 14z"
        stroke="var(--nook-accent)"
        strokeWidth="1.5"
        fill="var(--nook-accent-soft)"
      />
      <path
        d="M40 46c10-1 15-7 15-14-8 0-14 5-15 14z"
        stroke="var(--nook-accent)"
        strokeWidth="1.5"
        fill="var(--nook-accent-soft)"
      />
      <circle
        cx="40"
        cy="27"
        r="6.5"
        stroke="var(--nook-accent)"
        strokeWidth="1.5"
        fill="var(--nook-accent-soft)"
      />
      <path d="M40 16v4M31 21l3 2.5M49 21l-3 2.5" stroke="var(--nook-ink-muted)" strokeWidth="1.3" />
    </svg>
  );
}

export function MysterySeedSvg({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 48h28" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
      <path
        d="M32 40c-4 0-6 3-6 6h12c0-3-2-6-6-6z"
        stroke="var(--nook-accent)"
        strokeWidth="1.4"
        fill="var(--nook-accent-soft)"
      />
      <path
        d="M29 24c0-2.5 1.5-4 3.2-4 1.8 0 3.1 1.2 3.1 3 0 1.6-1 2.4-2.2 3.2-.8.6-1.1 1.1-1.1 2.2M32 33.5h.01"
        stroke="var(--nook-ink-muted)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function SpecimenSvg({
  speciesId,
  condensed = false,
  className = "w-16 h-16",
}: {
  speciesId: BotanicalSpeciesId;
  condensed?: boolean;
  className?: string;
}) {
  if (speciesId === "bamboo") {
    return condensed ? (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 54h40" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M24 54V22M32 54V14M40 54V20" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <path d="M22 42h4M22 32h4M30 40h4M30 28h4M38 38h4M38 28h4" stroke="var(--nook-ink-muted)" strokeWidth="1.2" />
        <path d="M24 27c-6-1-9-4-10-8 5 0 9 3 10 8z" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <path d="M32 20c-6-1-9-4-10-8 5 0 9 3 10 8z" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <path d="M40 25c6-1 9-4 10-8-5 0-9 3-10 8z" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
      </svg>
    ) : (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 54h32" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M32 54V16" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <path d="M30 42h4M30 30h4" stroke="var(--nook-ink-muted)" strokeWidth="1.3" />
        <path d="M32 24c-7-1-11-4-12-9 6 0 10 3 12 9z" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
      </svg>
    );
  }

  if (speciesId === "lavender") {
    return condensed ? (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 52c-2-10-6-22-11-30M32 52c-1-12-1-24 0-35M32 52c2-11 6-22 11-30" stroke="var(--nook-ink)" strokeWidth="1.3" />
        <path d="M27 42h10" stroke="var(--nook-accent)" strokeWidth="1.5" />
        <ellipse cx="21" cy="20" rx="2.3" ry="3.8" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <ellipse cx="32" cy="15" rx="2.5" ry="4.2" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <ellipse cx="43" cy="20" rx="2.3" ry="3.8" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <ellipse cx="27" cy="26" rx="2.1" ry="3.2" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <ellipse cx="37" cy="26" rx="2.1" ry="3.2" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
      </svg>
    ) : (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 54h28" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M32 54V20" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <ellipse cx="32" cy="18" rx="2.5" ry="4" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
        <ellipse cx="29" cy="26" rx="2" ry="3.2" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
        <ellipse cx="35" cy="26" rx="2" ry="3.2" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
      </svg>
    );
  }

  if (speciesId === "olive") {
    return condensed ? (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 54h44" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M20 54V38M32 54V33M44 54V38" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <circle cx="20" cy="32" r="7" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <circle cx="32" cy="25" r="9" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
        <circle cx="44" cy="32" r="7" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
      </svg>
    ) : (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 50c8-12 18-24 28-32" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <path d="M27 39c-6-2-9-6-8-11 5 1 8 5 8 11z" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
        <path d="M35 31c6 1 10-1 12-6-5-1-10 1-12 6z" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
        <circle cx="31" cy="40" r="2.6" stroke="var(--nook-ink-muted)" strokeWidth="1.3" />
      </svg>
    );
  }

  if (speciesId === "moss") {
    return condensed ? (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 52h44" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M14 52c3-11 16-11 19 0M28 52c4-14 20-14 22 0" stroke="var(--nook-accent)" strokeWidth="1.4" fill="var(--nook-accent-soft)" />
        <circle cx="24" cy="48" r="3" stroke="var(--nook-ink-muted)" strokeWidth="1.3" />
      </svg>
    ) : (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 46c0 5 6 8 14 8s14-3 14-8H18z" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <path d="M21 46c2-9 20-9 22 0" stroke="var(--nook-accent)" strokeWidth="1.5" fill="var(--nook-accent-soft)" />
        <path d="M32 39v-8M32 34c-4-1-6-3-6-6 3 0 5 2 6 6z" stroke="var(--nook-accent)" strokeWidth="1.4" />
      </svg>
    );
  }

  if (speciesId === "fig") {
    return condensed ? (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 54h44" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M22 54V38M42 54V36" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <path d="M22 40c-7 0-10-5-8-10 3-2 6 0 8 2 2-2 5-4 8-2 2 5-1 10-8 10z" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
        <path d="M42 38c-8 0-11-5-9-11 3-2 6 0 9 2 3-2 6-4 9-2 2 6-1 11-9 11z" stroke="var(--nook-accent)" strokeWidth="1.3" fill="var(--nook-accent-soft)" />
      </svg>
    ) : (
      <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 54h32" stroke="var(--nook-border-strong)" strokeWidth="1.4" />
        <path d="M32 54V36" stroke="var(--nook-ink)" strokeWidth="1.4" />
        <path
          d="M32 38c-10 0-15-7-11-14 3-1 6 1 7 3-2-5 0-11 4-13 4 2 6 8 4 13 1-2 4-4 7-3 4 7-1 14-11 14z"
          stroke="var(--nook-accent)"
          strokeWidth="1.4"
          fill="var(--nook-accent-soft)"
        />
      </svg>
    );
  }

  // camellia
  return <StageBotanicalSvg stage={3} className={className} />;
}
