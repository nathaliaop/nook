"use client";

import type { CondenseTier } from "@/lib/garden";
import type { BotanicalSpeciesId, PlantStage } from "@/types/nook";

const INK = "var(--nook-ink)";
const MUTED = "var(--nook-ink-muted)";
const ACCENT = "var(--nook-accent)";
const SOFT = "var(--nook-accent-soft)";
const LINE = "var(--nook-border-strong)";

/**
 * 7-stage active plant progression (6 study days from Seed to Full Bloom):
 * 0: Seed -> 1: Sprout -> 2: Seedling -> 3: Leaves -> 4: Budding -> 5: Opening -> 6: Full Bloom
 */
export function StageBotanicalSvg({
  stage,
  className = "w-20 h-20",
  freshlyPlanted = false,
}: {
  stage: PlantStage;
  className?: string;
  freshlyPlanted?: boolean;
}) {
  // 0: Seed
  if (stage === 0) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 66h36" stroke={LINE} strokeWidth="1.5" />
        <path d="M40 58c-4 0-6 3-6 6h12c0-3-2-6-6-6z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M34 70c4 1 8 1 12 0" stroke={MUTED} strokeWidth="1.2" opacity={freshlyPlanted ? "0.85" : "0.6"} />
        {freshlyPlanted && (
          <g className="nook-seed-spark" aria-hidden="true">
            <path d="M40 50.5v-3.5" stroke={ACCENT} strokeWidth="1.3" />
            <path d="M32.5 53l-2.2-2.2" stroke={ACCENT} strokeWidth="1.3" />
            <path d="M47.5 53l2.2-2.2" stroke={ACCENT} strokeWidth="1.3" />
          </g>
        )}
      </svg>
    );
  }

  // 1: Sprout
  if (stage === 1) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 66h36" stroke={LINE} strokeWidth="1.5" />
        <path d="M40 66V52" stroke={INK} strokeWidth="1.5" />
        <path d="M40 55c-6-1-9-4-9-8 5 0 8 3 9 8z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 53c6-1 9-4 9-8-5 0-8 3-9 8z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
      </svg>
    );
  }

  // 2: Seedling
  if (stage === 2) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 66h36" stroke={LINE} strokeWidth="1.5" />
        <path d="M40 66V41" stroke={INK} strokeWidth="1.5" />
        <path d="M40 56c-8-1-12-6-12-11 7 0 11 4 12 11z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 49c8-1 11-5 11-10-6 0-10 4-11 10z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 41c-2.5-3-2.5-6 0-8 2.5 2 2.5 5 0 8z" stroke={MUTED} strokeWidth="1.3" />
      </svg>
    );
  }

  // 3: Leaves
  if (stage === 3) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 66h40" stroke={LINE} strokeWidth="1.5" />
        <path d="M40 66V30" stroke={INK} strokeWidth="1.5" />
        <path d="M40 58c-10-1-15-6-15-13 8 0 14 5 15 13z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 50c10-1 15-6 15-13-8 0-14 5-15 13z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 41c-9-1-13-5-13-11 7 0 12 4 13 11z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 34c8-1 12-5 12-10-6 0-11 4-12 10z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
      </svg>
    );
  }

  // 4: Budding
  if (stage === 4) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 66h40" stroke={LINE} strokeWidth="1.5" />
        <path d="M40 66V31" stroke={INK} strokeWidth="1.5" />
        <path d="M40 56c-10-1-15-7-15-14 8 0 14 5 15 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 47c10-1 15-7 15-14-8 0-14 5-15 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        {/* Closed bud + sepals */}
        <path d="M40 32c-4.5-2.5-5.5-8.5 0-14 5.5 5.5 4.5 11.5 0 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M36 32c1-3 2.5-4.5 4-5.5M44 32c-1-3-2.5-4.5-4-5.5" stroke={INK} strokeWidth="1.3" />
      </svg>
    );
  }

  // 5: Opening
  if (stage === 5) {
    return (
      <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 66h40" stroke={LINE} strokeWidth="1.5" />
        <path d="M40 66V35" stroke={INK} strokeWidth="1.5" />
        <path d="M40 56c-10-1-15-7-15-14 8 0 14 5 15 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 47c10-1 15-7 15-14-8 0-14 5-15 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        {/* Cupped half-open blossom */}
        <path d="M40 35c-8-1-11-8-8-15 4 2 6.5 6 8 10 1.5-4 4-8 8-10 3 7 0 14-8 15z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
        <path d="M40 33c-3-4-3-10 0-14 3 4 3 10 0 14z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
      </svg>
    );
  }

  // 6: Full Bloom
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 66h40" stroke={LINE} strokeWidth="1.5" />
      <path d="M40 66V38" stroke={INK} strokeWidth="1.5" />
      <path d="M40 56c-10-1-15-7-15-14 8 0 14 5 15 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
      <path d="M40 48c10-1 15-7 15-14-8 0-14 5-15 14z" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
      {/* Open 5-petal blossom */}
      <circle cx="40" cy="20" r="5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
      <circle cx="32.5" cy="25.5" r="5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
      <circle cx="47.5" cy="25.5" r="5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
      <circle cx="35.5" cy="33" r="4.8" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
      <circle cx="44.5" cy="33" r="4.8" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
      <circle cx="40" cy="27" r="3.6" stroke={INK} strokeWidth="1.4" fill="var(--nook-bg)" />
      <path d="M40 11v2.5M26 20l2 1.5M54 20l-2 1.5" stroke={MUTED} strokeWidth="1.2" />
    </svg>
  );
}

/**
 * 16 bespoke Japanese & French botanical specimens across 4 condensing tiers:
 * Tier 1 (1-2): single plant | Tier 2 (3-5): bouquet/cluster | Tier 3 (6-11): bed/grove | Tier 4 (12+): sanctuary/field
 */
export function SpecimenSvg({
  speciesId,
  tier = 1,
  className = "w-16 h-16",
}: {
  speciesId: BotanicalSpeciesId;
  tier?: CondenseTier;
  className?: string;
}) {
  const t: CondenseTier = tier;

  switch (speciesId) {
    // ==================== JAPANESE FLORA ====================

    case "camellia":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V32" stroke={INK} strokeWidth="1.4" />
              <path d="M32 45c-8-1-12-5-12-10 6 0 11 4 12 10z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M32 42c8-1 11-5 11-9-6 0-10 4-11 9z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="24" r="8" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="32" cy="24" r="4.2" stroke={ACCENT} strokeWidth="1.2" />
              <circle cx="32" cy="24" r="1.5" fill={INK} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M32 52c-2-9-6-17-10-23M32 52V22M32 52c2-9 6-17 10-23" stroke={INK} strokeWidth="1.3" />
              <path d="M27 44h10" stroke={MUTED} strokeWidth="1.4" />
              <circle cx="21" cy="27" r="6" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="19" r="7" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="43" cy="27" r="6" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="19" r="3" stroke={ACCENT} strokeWidth="1.1" />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M16 54V36M26 54V30M38 54V30M48 54V36" stroke={INK} strokeWidth="1.2" />
              <path d="M14 48c6-5 30-5 36 0" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <circle cx="16" cy="34" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="26" cy="27" r="6.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="38" cy="27" r="6.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="48" cy="34" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              {/* Arched Camellia Garden sanctuary */}
              <path d="M12 54c0-28 40-28 40 0" stroke={MUTED} strokeWidth="1.2" strokeDasharray="2 2.5" />
              <path d="M26 54c3-6 9-6 12 0" stroke={LINE} strokeWidth="1.2" />
              <circle cx="16" cy="40" r="5.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="21" cy="27" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="20" r="6.5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="32" cy="20" r="3" stroke={ACCENT} strokeWidth="1.1" />
              <circle cx="43" cy="27" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="48" cy="40" r="5.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="36" r="4.5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
        </svg>
      );

    case "bamboo":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V16" stroke={INK} strokeWidth="1.5" />
              <path d="M30 42h4M30 30h4" stroke={MUTED} strokeWidth="1.3" />
              <path d="M32 24c-7-1-11-4-12-9 6 0 10 3 12 9z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M32 34c6-1 9-3 10-7-5 0-8 2-10 7z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M24 54V22M32 54V14M40 54V20" stroke={INK} strokeWidth="1.4" />
              <path d="M22 42h4M22 32h4M30 40h4M30 28h4M38 38h4M38 28h4" stroke={MUTED} strokeWidth="1.2" />
              <path d="M24 27c-6-1-9-4-10-8 5 0 9 3 10 8z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M32 20c-6-1-9-4-10-8 5 0 9 3 10 8z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M40 25c6-1 9-4 10-8-5 0-9 3-10 8z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M17 54V24M24 54V16M32 54V12M40 54V17M47 54V25" stroke={INK} strokeWidth="1.3" />
              <path d="M15 40h4M22 34h4M30 38h4M30 26h4M38 34h4M45 40h4" stroke={MUTED} strokeWidth="1.1" />
              <path d="M17 28c-5-1-8-3-9-6 4 0 7 2 9 6zM24 21c-5-1-8-3-9-6 4 0 7 2 9 6z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <path d="M32 17c6-1 9-3 10-6-4 0-8 2-10 6zM47 29c5-1 8-3 9-6-4 0-7 2-9 6z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              <path d="M12 54V22M18 54V14M25 54V10M32 54V12M39 54V10M46 54V15M52 54V23" stroke={INK} strokeWidth="1.2" />
              <path d="M16 36h4M23 28h4M30 40h4M37 30h4M44 38h4" stroke={MUTED} strokeWidth="1.1" />
              <path d="M10 18c8-5 16-4 22 0 7-4 15-5 22 0" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M14 26c6-3 12-3 18 0 6-3 12-3 18 0" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <path d="M12 48c10-2 30-2 40 0" stroke={MUTED} strokeWidth="1" opacity="0.6" />
            </>
          )}
        </svg>
      );

    case "moss":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M18 46c0 5 6 8 14 8s14-3 14-8H18z" stroke={INK} strokeWidth="1.4" />
              <path d="M21 46c2-9 20-9 22 0" stroke={ACCENT} strokeWidth="1.5" fill={SOFT} />
              <path d="M32 39v-8M32 34c-4-1-6-3-6-6 3 0 5 2 6 6z" stroke={ACCENT} strokeWidth="1.4" />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M10 52h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M13 46c0 4 4 6 9 6s9-2 9-6H13zM33 46c0 4 4 6 9 6s9-2 9-6H33z" stroke={INK} strokeWidth="1.2" />
              <path d="M15 46c1.5-6 12.5-6 14 0M35 46c1.5-6 12.5-6 14 0" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M23 36c0 4 4 6 9 6s9-2 9-6H23z" stroke={INK} strokeWidth="1.3" />
              <path d="M25 36c2-7 12-7 14 0" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 52h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M12 52c4-12 18-12 21 0M28 52c5-15 22-15 24 0" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="22" cy="48" rx="4" ry="2.8" stroke={INK} strokeWidth="1.2" />
              <path d="M14 56c12-1.5 24 1.5 36 0" stroke={MUTED} strokeWidth="1.1" />
            </>
          )}
          {t === 4 && (
            <>
              {/* Full Zen Moss Garden with raked sand waves & stone lantern */}
              <rect x="8" y="34" width="48" height="22" rx="4" stroke={LINE} strokeWidth="1.2" />
              <path d="M12 46c4-11 16-11 19 0M31 46c5-14 19-14 21 0" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="24" cy="44" rx="3.5" ry="2.4" stroke={INK} strokeWidth="1.2" />
              <ellipse cx="42" cy="43" rx="4.2" ry="2.8" stroke={INK} strokeWidth="1.2" />
              {/* Stone lantern */}
              <path d="M32 34v-8M28 26h8l-4-4-4 4zM29 29h6" stroke={INK} strokeWidth="1.2" />
              {/* Raked sand ripples */}
              <path d="M12 50c8-1.5 16 1.5 24 0 6-1 11 0 16 0M12 53.5c10-1 20 1 30 0 4-.5 7 0 10 0" stroke={MUTED} strokeWidth="1" />
            </>
          )}
        </svg>
      );

    case "sakura":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M14 48c10-10 22-18 36-26" stroke={INK} strokeWidth="1.4" />
              <path d="M30 35l4-9" stroke={INK} strokeWidth="1.2" />
              {/* 5-petal blossom */}
              <circle cx="34" cy="23" r="6" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="34" cy="23" r="1.8" fill={INK} />
              <circle cx="44" cy="30" r="4.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="44" cy="30" r="1.4" fill={INK} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M12 50c12-14 26-22 40-30M26 36l-4-12M36 28l8 6" stroke={INK} strokeWidth="1.3" />
              <circle cx="22" cy="22" r="5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="36" cy="21" r="5.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="46" cy="34" r="4.6" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="29" cy="34" r="4" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M18 54V36M32 54V32M46 54V36" stroke={INK} strokeWidth="1.3" />
              <path d="M11 36c0-7 14-7 14 0z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="18" cy="30" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="25" r="8" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="46" cy="30" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              <path d="M8 54h48" stroke={LINE} strokeWidth="1.3" />
              <path d="M16 54V34M27 54V30M39 54V30M49 54V35" stroke={INK} strokeWidth="1.2" />
              <path d="M10 34c2-13 15-16 22-11 7-6 20-3 22 11-8 3-36 3-44 0z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              {/* Drifting petals */}
              <path d="M16 44l2-1.5M26 42l2 1.5M40 44l2-1.5M34 48l2 1" stroke={ACCENT} strokeWidth="1.3" />
            </>
          )}
        </svg>
      );

    case "maple":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V32" stroke={INK} strokeWidth="1.4" />
              {/* Palmate 5-point maple leaf */}
              <path
                d="M32 34l-11 2 4-7-8-5 9-1 6-10 6 10 9 1-8 5 4 7-11-2z"
                stroke={ACCENT}
                strokeWidth="1.4"
                fill={SOFT}
              />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M20 54V38M32 54V30M44 54V38" stroke={INK} strokeWidth="1.3" />
              <path d="M20 39l-6 1 2-4-4-3 5-1 3-6 3 6 5 1-4 3 2 4-6-1z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <path d="M32 32l-8 1.5 3-5-6-3.5 6.5-1 4.5-8 4.5 8 6.5 1-6 3.5 3 5-8-1.5z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M44 39l-6 1 2-4-4-3 5-1 3-6 3 6 5 1-4 3 2 4-6-1z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 54c14-10 30-14 44-16" stroke={MUTED} strokeWidth="1.2" />
              <path d="M20 48V34M33 43V26M45 40V23" stroke={INK} strokeWidth="1.3" />
              <path d="M20 34l-7-3 4-5 3-5 3 5 4 5-7 3z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M33 27l-9-3 4-6 5-6 5 6 4 6-9 3z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M45 24l-8-3 3-5 5-5 5 5 3 5-8 3z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              {/* Temple Maple Garden */}
              <path d="M26 54c3-7 9-7 12 0" stroke={MUTED} strokeWidth="1.2" />
              <path d="M16 54V34M28 54V30M40 54V30M49 54V35" stroke={INK} strokeWidth="1.2" />
              <path d="M9 36l6-12 7 3 10-13 10 13 7-3 6 12c-10 4-36 4-46 0z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M18 46l2 1M44 45l-2 1.5M32 43l1.5 1" stroke={ACCENT} strokeWidth="1.2" />
            </>
          )}
        </svg>
      );

    case "wisteria":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M16 18c10-4 22-4 32 0" stroke={INK} strokeWidth="1.4" />
              <path d="M32 16v30" stroke={MUTED} strokeWidth="1.1" />
              <ellipse cx="32" cy="24" rx="5.5" ry="4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="32" cy="33" rx="4.5" ry="3.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="32" cy="41" rx="3.2" ry="3.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="48" r="2" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M12 16c12-4 28-4 40 0" stroke={INK} strokeWidth="1.4" />
              {[20, 32, 44].map((x, idx) => (
                <g key={x}>
                  <ellipse cx={x} cy={23} rx={4.2} ry={3.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <ellipse cx={x} cy={31} rx={3.4} ry={3} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <ellipse cx={x} cy={38 + (idx === 1 ? 2 : 0)} rx={2.4} ry={2.4} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  {idx === 1 && <circle cx={x} cy={46} r={1.8} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />}
                </g>
              ))}
            </>
          )}
          {t === 3 && (
            <>
              {/* Wisteria Trellis */}
              <path d="M12 54V16M52 54V16M8 16h48M10 21h44" stroke={INK} strokeWidth="1.3" />
              {[19, 28, 36, 45].map((x, i) => (
                <g key={x}>
                  <ellipse cx={x} cy={26} rx={3.6} ry={3} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <ellipse cx={x} cy={33} rx={2.8} ry={2.6} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x} cy={39 + (i % 2) * 3} r={2} stroke={ACCENT} strokeWidth="1.1" fill={SOFT} />
                </g>
              ))}
            </>
          )}
          {t === 4 && (
            <>
              {/* Wisteria Tunnel */}
              <path d="M10 54V32a22 22 0 0 1 44 0v22" stroke={INK} strokeWidth="1.4" />
              <path d="M18 54V34a14 14 0 0 1 28 0v20" stroke={MUTED} strokeWidth="1.1" />
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.2" />
              {[16, 24, 32, 40, 48].map((x, i) => (
                <g key={x}>
                  <ellipse cx={x} cy={22 + Math.abs(i - 2) * 3} rx={3.2} ry={3} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <ellipse cx={x} cy={29 + Math.abs(i - 2) * 3} rx={2.4} ry={2.4} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x} cy={35 + Math.abs(i - 2) * 3} r={1.6} stroke={ACCENT} strokeWidth="1.1" fill={SOFT} />
                </g>
              ))}
            </>
          )}
        </svg>
      );

    case "hydrangea":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V34" stroke={INK} strokeWidth="1.4" />
              <path d="M32 46c-8-1-12-5-12-10 6 0 11 4 12 10z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M32 46c8-1 12-5 12-10-6 0-11 4-12 10z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              {/* Hydrangea cluster */}
              <circle cx="32" cy="24" r="9.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="28" cy="21" r="2.6" stroke={ACCENT} strokeWidth="1.1" />
              <circle cx="36" cy="21" r="2.6" stroke={ACCENT} strokeWidth="1.1" />
              <circle cx="29" cy="27" r="2.6" stroke={ACCENT} strokeWidth="1.1" />
              <circle cx="35" cy="27" r="2.6" stroke={ACCENT} strokeWidth="1.1" />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M22 54V34M32 54V28M42 54V34" stroke={INK} strokeWidth="1.3" />
              <circle cx="21" cy="30" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="22" r="7.5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="43" cy="30" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="22" r="2.5" stroke={ACCENT} strokeWidth="1.1" />
            </>
          )}
          {t === 3 && (
            <>
              {/* Rainy Hedge */}
              <path d="M12 54c0-10 40-10 40 0" stroke={INK} strokeWidth="1.2" />
              <circle cx="16" cy="40" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="26" cy="34" r="7" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="38" cy="34" r="7" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="48" cy="40" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              {/* Gentle raindrops */}
              <path d="M18 16l-1 4M32 14l-1 4M46 16l-1 4" stroke={MUTED} strokeWidth="1.1" />
            </>
          )}
          {t === 4 && (
            <>
              {/* Temple Hydrangea Path */}
              <path d="M25 54c2-12 5-20 7-26M39 54c-2-12-5-20-7-26" stroke={MUTED} strokeWidth="1.2" />
              <circle cx="15" cy="44" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="49" cy="44" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="19" cy="32" r="6" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="45" cy="32" r="6" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="25" cy="22" r="5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <circle cx="39" cy="22" r="5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <circle cx="32" cy="18" r="4.5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
        </svg>
      );

    case "bonsai":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              {/* Shallow bonsai tray + windswept trunk + cloud pads */}
              <path d="M18 46h28l-3 7H21l-3-7z" stroke={INK} strokeWidth="1.4" />
              <path d="M32 46c-1-7-5-10-4-16 1-4 5-6 8-10" stroke={INK} strokeWidth="1.6" />
              <ellipse cx="23" cy="32" rx="7" ry="4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="38" cy="21" rx="8.5" ry="4.5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="42" cy="33" rx="6" ry="3.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M18 54V38M32 54V28M46 54V38" stroke={INK} strokeWidth="1.4" />
              <ellipse cx="18" cy="35" rx="7" ry="4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="32" cy="24" rx="9" ry="5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="46" cy="35" rx="7" ry="4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M18 54c0-10-2-14 2-20M33 54c1-12-2-18 1-28M47 54c-1-10 1-14-2-20" stroke={INK} strokeWidth="1.3" />
              <ellipse cx="18" cy="32" rx="7.5" ry="4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="33" cy="22" rx="10" ry="5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="28" cy="33" rx="6.5" ry="3.5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <ellipse cx="46" cy="31" rx="7.5" ry="4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              {/* Sanctuary Pine Grove */}
              <path d="M8 54h48" stroke={LINE} strokeWidth="1.3" />
              <path d="M15 54V36M25 54V28M36 54V24M48 54V34" stroke={INK} strokeWidth="1.3" />
              <ellipse cx="15" cy="33" rx="7" ry="3.8" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <ellipse cx="25" cy="24" rx="8.5" ry="4.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="36" cy="19" rx="10" ry="5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="48" cy="31" rx="7.5" ry="4" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <ellipse cx="39" cy="33" rx="7" ry="3.6" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
        </svg>
      );

    // ==================== FRENCH FLORA ====================

    case "lavender":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M16 54h32" stroke={LINE} strokeWidth="1.3" />
              <path d="M32 54V20" stroke={INK} strokeWidth="1.4" />
              <ellipse cx="32" cy="17" rx="2.5" ry="4" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <ellipse cx="29" cy="25" rx="2" ry="3.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="35" cy="25" rx="2" ry="3.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="29" cy="33" rx="1.9" ry="2.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="35" cy="33" rx="1.9" ry="2.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M32 52c-2-10-6-22-11-30M32 52c0-12 0-24 0-35M32 52c2-11 6-22 11-30" stroke={INK} strokeWidth="1.3" />
              <path d="M27 42h10" stroke={ACCENT} strokeWidth="1.5" />
              <ellipse cx="21" cy="20" rx="2.3" ry="3.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="32" cy="15" rx="2.5" ry="4.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="43" cy="20" rx="2.3" ry="3.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="27" cy="26" rx="2.1" ry="3.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <ellipse cx="37" cy="26" rx="2.1" ry="3.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              {[16, 24, 32, 40, 48].map((x) => (
                <g key={x}>
                  <path d={`M${x} 54V26`} stroke={INK} strokeWidth="1.2" />
                  <ellipse cx={x} cy={22} rx={2.3} ry={4.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <ellipse cx={x} cy={31} rx={2} ry={3.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                </g>
              ))}
            </>
          )}
          {t === 4 && (
            <>
              {/* Provence Field perspective rows + gentle hills */}
              <path d="M8 26c12-6 22-4 30 0 8 4 14 2 18-1" stroke={MUTED} strokeWidth="1.1" />
              <path d="M8 54L24 28M22 54L30 28M42 54L34 28M56 54L40 28" stroke={ACCENT} strokeWidth="1.3" />
              <path d="M13 50c4-10 7-15 11-22h4c-3 8-5 14-8 22H13z" fill={SOFT} />
              <path d="M35 50c-2-8-4-14-6-22h4c4 7 7 12 11 22h-9z" fill={SOFT} />
              <path d="M8 54h48" stroke={LINE} strokeWidth="1.3" />
            </>
          )}
        </svg>
      );

    case "olive":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M18 50c8-12 18-24 28-32" stroke={INK} strokeWidth="1.4" />
              <path d="M27 39c-6-2-9-6-8-11 5 1 8 5 8 11z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M35 31c6 1 10-1 12-6-5-1-10 1-12 6z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="31" cy="40" r="2.8" stroke={MUTED} strokeWidth="1.3" />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M20 54V38M32 54V33M44 54V38" stroke={INK} strokeWidth="1.4" />
              <circle cx="20" cy="32" r="7" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="25" r="9" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="44" cy="32" r="7" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M8 54h48" stroke={LINE} strokeWidth="1.3" />
              <path d="M15 54V39M26 54V34M38 54V34M49 54V39" stroke={INK} strokeWidth="1.3" />
              <circle cx="15" cy="33" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="26" cy="26" r="8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="38" cy="26" r="8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="49" cy="33" r="6.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              {/* Terraced Provençal Olive Orchard */}
              <path d="M8 46c16-5 32-5 48 0M8 54c16-4 32-4 48 0" stroke={MUTED} strokeWidth="1.1" />
              <path d="M17 44V34M32 42V29M47 44V34" stroke={INK} strokeWidth="1.3" />
              <path d="M24 52V44M40 52V44" stroke={INK} strokeWidth="1.2" />
              <circle cx="17" cy="29" r="6.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="23" r="7.5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="47" cy="29" r="6.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="24" cy="40" r="5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <circle cx="40" cy="40" r="5" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
        </svg>
      );

    case "fig":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V36" stroke={INK} strokeWidth="1.4" />
              <path
                d="M32 38c-10 0-15-7-11-14 3-1 6 1 7 3-2-5 0-11 4-13 4 2 6 8 4 13 1-2 4-4 7-3 4 7-1 14-11 14z"
                stroke={ACCENT}
                strokeWidth="1.4"
                fill={SOFT}
              />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M20 54V39M32 54V34M44 54V39" stroke={INK} strokeWidth="1.3" />
              <path d="M20 40c-6 0-9-4-7-9 2-2 5 0 7 2 2-2 5-4 7-2 2 5-1 9-7 9z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <path d="M32 35c-7 0-11-5-8-10 3-2 6 0 8 2 2-2 5-4 8-2 3 5-1 10-8 10z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M44 40c-6 0-9-4-7-9 2-2 5 0 7 2 2-2 5-4 7-2 2 5-1 9-7 9z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              <path d="M16 54V39M32 54V34M48 54V39" stroke={INK} strokeWidth="1.3" />
              <path d="M16 40c-7 0-10-5-8-10 3-2 6 0 8 2 2-2 5-4 8-2 2 5-1 10-8 10z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M32 35c-9 0-12-6-9-12 3-2 6 0 9 2 3-2 6-4 9-2 3 6 0 12-9 12z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M48 40c-7 0-10-5-8-10 3-2 6 0 8 2 2-2 5-4 8-2 2 5-1 10-8 10z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              {/* Hanging figs */}
              <circle cx="28" cy="36" r="2" stroke={MUTED} strokeWidth="1.1" />
              <circle cx="36" cy="36" r="2" stroke={MUTED} strokeWidth="1.1" />
            </>
          )}
          {t === 4 && (
            <>
              {/* Abundant Mediterranean Fig Orchard */}
              <path d="M14 54V37M26 54V32M38 54V32M50 54V37" stroke={INK} strokeWidth="1.3" />
              <path d="M8 36c3-13 13-16 18-12 4-6 10-6 14 0 5-4 15-1 18 12-7 4-43 4-50 0z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="20" cy="37" r="2" stroke={MUTED} strokeWidth="1.1" />
              <circle cx="32" cy="35" r="2.2" stroke={MUTED} strokeWidth="1.1" />
              <circle cx="44" cy="37" r="2" stroke={MUTED} strokeWidth="1.1" />
            </>
          )}
        </svg>
      );

    case "poppy":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54c0-10 1-16-2-24" stroke={INK} strokeWidth="1.4" />
              {/* Cupped ruffled poppy */}
              <path d="M21 25c0-6 5-10 9-7 4-3 10 1 10 7 0 6-4 9-9.5 9S21 31 21 25z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="30.5" cy="27" r="2.5" fill={INK} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M32 54c-3-10-8-18-11-24M32 54V22M32 54c3-10 8-18 11-24" stroke={INK} strokeWidth="1.3" />
              <circle cx="20" cy="27" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="20" cy="27" r="1.6" fill={INK} />
              <circle cx="32" cy="19" r="6.5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="32" cy="19" r="2" fill={INK} />
              <circle cx="44" cy="27" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="44" cy="27" r="1.6" fill={INK} />
            </>
          )}
          {t === 3 && (
            <>
              {[16, 25, 34, 43, 49].map((x, idx) => (
                <g key={x}>
                  <path d={`M${x} 54V${30 + (idx % 2) * 5}`} stroke={INK} strokeWidth="1.2" />
                  <circle cx={x} cy={27 + (idx % 2) * 5} r={5} stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
                  <circle cx={x} cy={27 + (idx % 2) * 5} r={1.5} fill={INK} />
                </g>
              ))}
            </>
          )}
          {t === 4 && (
            <>
              {/* Normandy Poppy Meadow */}
              <path d="M8 38c14-6 34-6 48 0" stroke={MUTED} strokeWidth="1.1" />
              {[14, 22, 31, 40, 48, 26, 36].map((x, idx) => {
                const y = idx < 5 ? 36 + (idx % 2) * 4 : 26;
                return (
                  <g key={`${x}-${y}`}>
                    <path d={`M${x} 54V${y + 4}`} stroke={INK} strokeWidth="1.1" />
                    <circle cx={x} cy={y} r={4.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                    <circle cx={x} cy={y} r={1.3} fill={INK} />
                  </g>
                );
              })}
            </>
          )}
        </svg>
      );

    case "grapevine":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M16 18c10 0 22 0 32 4" stroke={INK} strokeWidth="1.4" />
              <path d="M32 19v6" stroke={INK} strokeWidth="1.3" />
              {/* Grape cluster */}
              <circle cx="29" cy="29" r="3" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="35" cy="29" r="3" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="27" cy="35" r="3" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="35" r="3" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="37" cy="35" r="3" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="30" cy="41" r="2.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="34" cy="41" r="2.8" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="46" r="2.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M14 54V18M50 54V18M12 22h40M12 34h40" stroke={INK} strokeWidth="1.3" />
              {[24, 40].map((x) => (
                <g key={x}>
                  <circle cx={x - 2.5} cy={28} r={2.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x + 2.5} cy={28} r={2.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x} cy={33} r={2.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x} cy={38} r={2.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                </g>
              ))}
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 54h44M14 54V22M32 54V22M50 54V22M12 26h40M12 36h40" stroke={INK} strokeWidth="1.2" />
              {[20, 32, 44].map((x) => (
                <g key={x}>
                  <path d={`M${x - 5} 26c3-4 7-4 10 0`} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x - 2} cy={31} r={2.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x + 2} cy={31} r={2.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x} cy={36} r={2.2} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                </g>
              ))}
            </>
          )}
          {t === 4 && (
            <>
              {/* Hillside Vineyard */}
              <path d="M8 30c14-6 34-6 48 0" stroke={MUTED} strokeWidth="1.2" />
              <path d="M8 40c16-5 32-5 48 0M8 49c16-4 32-4 48 0" stroke={ACCENT} strokeWidth="1.3" />
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              {[18, 32, 46].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={34} r={3.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x - 4} cy={45} r={3.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                </g>
              ))}
            </>
          )}
        </svg>
      );

    case "sunflower":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V31" stroke={INK} strokeWidth="1.5" />
              <path d="M32 45c-8-1-11-5-11-9 6 0 10 3 11 9z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="23" r="9.5" stroke={ACCENT} strokeWidth="1.4" strokeDasharray="3.2 2" fill={SOFT} />
              <circle cx="32" cy="23" r="4.8" stroke={INK} strokeWidth="1.4" />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M20 54V34M32 54V26M44 54V34" stroke={INK} strokeWidth="1.4" />
              <circle cx="20" cy="29" r="6.5" stroke={ACCENT} strokeWidth="1.3" strokeDasharray="2.5 1.8" fill={SOFT} />
              <circle cx="20" cy="29" r="3" stroke={INK} strokeWidth="1.2" />
              <circle cx="32" cy="20" r="8" stroke={ACCENT} strokeWidth="1.4" strokeDasharray="3 1.8" fill={SOFT} />
              <circle cx="32" cy="20" r="3.8" stroke={INK} strokeWidth="1.3" />
              <circle cx="44" cy="29" r="6.5" stroke={ACCENT} strokeWidth="1.3" strokeDasharray="2.5 1.8" fill={SOFT} />
              <circle cx="44" cy="29" r="3" stroke={INK} strokeWidth="1.2" />
            </>
          )}
          {t === 3 && (
            <>
              {[15, 24, 33, 42, 49].map((x, i) => {
                const y = i % 2 === 0 ? 29 : 23;
                return (
                  <g key={x}>
                    <path d={`M${x} 54V${y + 5}`} stroke={INK} strokeWidth="1.2" />
                    <circle cx={x} cy={y} r={5.8} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="2.4 1.6" fill={SOFT} />
                    <circle cx={x} cy={y} r={2.5} stroke={INK} strokeWidth="1.1" />
                  </g>
                );
              })}
            </>
          )}
          {t === 4 && (
            <>
              {/* Sunlit Sunflower Field */}
              <path d="M8 22h48" stroke={MUTED} strokeWidth="1" opacity="0.5" />
              {[14, 24, 34, 44, 52].map((x, i) => (
                <g key={x}>
                  <path d={`M${x} 54V${34 + (i % 2) * 3}`} stroke={INK} strokeWidth="1.2" />
                  <circle cx={x} cy={31 + (i % 2) * 3} r={5.2} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="2.2 1.5" fill={SOFT} />
                  <circle cx={x} cy={31 + (i % 2) * 3} r={2.2} stroke={INK} strokeWidth="1.1" />
                </g>
              ))}
              {[19, 30, 41].map((x) => (
                <g key={`bg-${x}`}>
                  <circle cx={x} cy={22} r={3.8} stroke={ACCENT} strokeWidth="1.1" fill={SOFT} />
                  <circle cx={x} cy={22} r={1.5} stroke={INK} strokeWidth="1" />
                </g>
              ))}
            </>
          )}
        </svg>
      );

    case "rose":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              <path d="M32 54V31" stroke={INK} strokeWidth="1.4" />
              <path d="M32 45c-7-1-10-4-10-8 5 0 9 3 10 8z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M24 25c0-6 3.5-10 8-10s8 4 8 10c0 5-3.5 8-8 8s-8-3-8-8z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M28 24c0-2.5 2-4 4-4s3.5 1.5 3.5 3.5-1.8 3.5-4 3.5-2.5-1.2-2.5-2.5" stroke={INK} strokeWidth="1.2" />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M32 52c-2-10-6-17-10-22M32 52V24M32 52c2-10 6-17 10-22" stroke={INK} strokeWidth="1.3" />
              <path d="M27 44h10" stroke={MUTED} strokeWidth="1.3" />
              <circle cx="21" cy="27" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="32" cy="20" r="6.5" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="43" cy="27" r="5.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M30 20c0-1.5 1-2.5 2-2.5s2 1 2 2-1 2-2 2" stroke={INK} strokeWidth="1.1" />
            </>
          )}
          {t === 3 && (
            <>
              {[17, 27, 37, 47].map((x, i) => (
                <g key={x}>
                  <path d={`M${x} 54V${33 - (i % 2) * 3}`} stroke={INK} strokeWidth="1.2" />
                  <circle cx={x} cy={29 - (i % 2) * 3} r={5.4} stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
                  <path d={`M${x - 1.5} ${29 - (i % 2) * 3}a1.8 1.8 0 1 1 2 1.8`} stroke={INK} strokeWidth="1.1" />
                </g>
              ))}
            </>
          )}
          {t === 4 && (
            <>
              {/* French Roseraie pergola arch */}
              <path d="M13 54V32a19 19 0 0 1 38 0v22" stroke={INK} strokeWidth="1.4" />
              {[
                [15, 36],
                [21, 22],
                [32, 16],
                [43, 22],
                [49, 36],
                [24, 44],
                [40, 44],
              ].map(([x, y]) => (
                <g key={`${x}-${y}`}>
                  <circle cx={x} cy={y} r={4.5} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
                  <circle cx={x} cy={y} r={1.3} stroke={INK} strokeWidth="1" />
                </g>
              ))}
            </>
          )}
        </svg>
      );

    case "mimosa":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {t === 1 && (
            <>
              <path d="M18 52c8-14 18-24 28-34" stroke={INK} strokeWidth="1.4" />
              {/* Feathery frond + fluffy mimosa puffs */}
              <path d="M24 44l-6-4M29 38l-6-4" stroke={MUTED} strokeWidth="1.2" />
              <circle cx="37" cy="24" r="3.4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="44" cy="22" r="3.2" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="42" cy="30" r="3.5" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="33" cy="32" r="3" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <circle cx="48" cy="28" r="2.8" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 2 && (
            <>
              <path d="M28 54c-4-14-10-24-14-32M32 54V18M36 54c4-14 10-24 14-32" stroke={INK} strokeWidth="1.3" />
              {[
                [17, 25],
                [23, 22],
                [32, 18],
                [28, 28],
                [36, 26],
                [44, 23],
                [48, 30],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={3.3} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              ))}
            </>
          )}
          {t === 3 && (
            <>
              <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
              <path d="M20 54V36M32 54V30M44 54V36" stroke={INK} strokeWidth="1.3" />
              {[
                [16, 33],
                [23, 30],
                [20, 24],
                [32, 22],
                [27, 27],
                [37, 27],
                [41, 31],
                [47, 33],
                [44, 25],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={3.6} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              ))}
            </>
          )}
          {t === 4 && (
            <>
              {/* Riviera Mimosa Slope */}
              <path d="M8 54c16-14 32-18 48-20" stroke={MUTED} strokeWidth="1.2" />
              <path d="M8 54h48" stroke={LINE} strokeWidth="1.2" />
              {[
                [14, 46],
                [20, 41],
                [26, 36],
                [33, 33],
                [40, 29],
                [47, 26],
                [29, 44],
                [39, 40],
                [49, 36],
                [34, 24],
                [45, 20],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={3.6} stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              ))}
            </>
          )}
        </svg>
      );

    case "ginkgo":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              {/* Single fan-shaped Ginkgo leaf on delicate stem */}
              <path d="M32 54V35" stroke={INK} strokeWidth="1.5" />
              <path
                d="M32 36C22 33 17 25 20 17c4 2 8 3 12 6 4-3 8-4 12-6 3 8-2 16-12 19z"
                stroke={ACCENT}
                strokeWidth="1.5"
                fill={SOFT}
              />
              <path d="M32 35v-10M32 35l-6-9M32 35l6-9" stroke={MUTED} strokeWidth="1.1" />
            </>
          )}
          {t === 2 && (
            <>
              {/* Ginkgo Branch */}
              <path d="M18 54c6-8 14-14 26-18" stroke={INK} strokeWidth="1.5" />
              <path d="M26 45V34M35 40V28M42 36V25" stroke={INK} strokeWidth="1.2" />
              <path d="M26 34c-6-2-9-7-7-12 3 1 5 2 7 4 2-2 4-3 7-4 2 5-1 10-7 12z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M35 28c-6-2-9-7-7-12 3 1 5 2 7 4 2-2 4-3 7-4 2 5-1 10-7 12z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M44 26c-5-2-7-6-5-10 2 1 4 1.5 5 3 1-1.5 3-2 5-3 2 4 0 8-5 10z" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              {/* Golden Ginkgo Grove */}
              <path d="M22 54V34M32 54V28M42 54V35" stroke={INK} strokeWidth="1.4" />
              <path d="M22 36c-7-2-10-8-8-14 3 1 6 2 8 4 2-2 5-3 8-4 2 6-1 12-8 14z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M32 30c-8-2-11-9-9-16 4 1.5 7 2.5 9 5 2-2.5 5-3.5 9-5 2 7-1 14-9 16z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M42 37c-7-2-10-8-8-14 3 1 6 2 8 4 2-2 5-3 8-4 2 6-1 12-8 14z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              {/* Ancient Ginkgo Avenue */}
              <path d="M16 54V30M26 54V24M38 54V24M48 54V30" stroke={INK} strokeWidth="1.3" />
              <path d="M10 30c5-12 14-14 22-8 8-6 17-4 22 8-7 3-14 3-22 1-8 2-15 2-22-1z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M16 20c5-8 12-9 16-4 4-5 11-4 16 4" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M14 50c10-2 26-2 36 0" stroke={MUTED} strokeWidth="1" opacity="0.65" />
            </>
          )}
        </svg>
      );

    case "oak":
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 54h44" stroke={LINE} strokeWidth="1.3" />
          {t === 1 && (
            <>
              {/* Single Oak leaf + acorn */}
              <path d="M29 54V22" stroke={INK} strokeWidth="1.5" />
              <path
                d="M29 44c-6-1-9-5-7-9-3-3-2-8 2-10-1-5 2-9 5-10 3 1 6 5 5 10 4 2 5 7 2 10 2 4-1 8-7 9z"
                stroke={ACCENT}
                strokeWidth="1.4"
                fill={SOFT}
              />
              {/* Acorn */}
              <path d="M36 42c3 0 6 1.5 6 4.5 0 3.5-2.5 5.5-4.5 5.5s-4.5-2-4.5-5.5c0-3 1.5-4.5 3-4.5z" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
              <path d="M33 44h9" stroke={INK} strokeWidth="1.4" />
              <path d="M37.5 42v-2.5" stroke={INK} strokeWidth="1.2" />
            </>
          )}
          {t === 2 && (
            <>
              {/* Young Oak Tree */}
              <path d="M32 54V33M32 41l-7-5M32 39l7-5" stroke={INK} strokeWidth="1.6" />
              <path d="M18 35c-4-5-2-12 4-14 2-6 10-9 16-6 6-1 12 4 10 11 4 4 2 10-4 11-5 2-10 1-12-1-3 2-10 2-14-1z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <circle cx="24" cy="48" r="2.2" stroke={MUTED} strokeWidth="1.1" fill={SOFT} />
              <circle cx="40" cy="49" r="2.2" stroke={MUTED} strokeWidth="1.1" fill={SOFT} />
            </>
          )}
          {t === 3 && (
            <>
              {/* Oak Grove */}
              <path d="M21 54V36M32 54V30M43 54V37" stroke={INK} strokeWidth="1.5" />
              <path d="M12 37c-2-5 1-10 6-11 2-5 9-6 12-2 4-5 12-5 15 1 5 1 8 6 6 11-4 3-10 3-14 1-4 2-10 2-14 0-4 2-8 2-11 0z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M25 22c3-5 11-5 14 0" stroke={ACCENT} strokeWidth="1.3" fill={SOFT} />
            </>
          )}
          {t === 4 && (
            <>
              {/* Ancient Oak Forest */}
              <path d="M14 54V36M24 54V28M34 54V26M44 54V30M52 54V37" stroke={INK} strokeWidth="1.4" />
              <path d="M8 36c-1-7 4-13 10-13 3-7 11-10 17-7 6-4 15-1 17 7 5 1 8 7 5 13-6 3-13 3-18 1-5 2-12 2-17 0-5 2-10 2-14-1z" stroke={ACCENT} strokeWidth="1.4" fill={SOFT} />
              <path d="M18 22c5-7 14-8 20-3 5-3 11-1 13 4" stroke={ACCENT} strokeWidth="1.2" fill={SOFT} />
              <path d="M12 50c12-2 28-2 40 0" stroke={MUTED} strokeWidth="1" opacity="0.65" />
            </>
          )}
        </svg>
      );
  }
}
