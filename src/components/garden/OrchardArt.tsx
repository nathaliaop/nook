"use client";

import type { CondenseTier } from "@/lib/garden";
import { ORCHARD_SPECIES, type OrchardAccentTone } from "@/lib/orchard";
import type { OrchardSpeciesId, OrchardStage } from "@/types/nook";

const TONE_HEX: Record<OrchardAccentTone, { stroke: string; fill: string }> = {
  plum: { stroke: "#9b72b0", fill: "rgba(155, 114, 176, 0.58)" },
  amber: { stroke: "#c9964c", fill: "rgba(201, 150, 76, 0.45)" },
  berry: { stroke: "#b86774", fill: "rgba(184, 103, 116, 0.56)" },
  coral: { stroke: "#c7745c", fill: "rgba(199, 116, 92, 0.48)" },
};

function renderFruitCluster(
  speciesId: OrchardSpeciesId,
  scale: number,
  ripe: boolean
) {
  const tone = TONE_HEX[ORCHARD_SPECIES[speciesId].accentTone];
  const stroke = ripe ? tone.stroke : "var(--nook-accent)";
  const fill = ripe ? tone.fill : "var(--nook-accent-soft)";

  switch (speciesId) {
    case "jabuticaba":
      return (
        <g transform={`translate(24,29) scale(${scale}) translate(-24,-29)`}>
          <circle cx="21.5" cy="27.5" r="2.7" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <circle cx="26.5" cy="30" r="2.5" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <circle cx="22" cy="33" r="2.4" fill={fill} stroke={stroke} strokeWidth="1.2" />
          {ripe && (
            <circle cx="26" cy="25" r="2.2" fill={fill} stroke={stroke} strokeWidth="1.1" />
          )}
        </g>
      );
    case "maracuja":
      return (
        <g transform={`translate(28,26) scale(${scale}) translate(-28,-26)`}>
          <ellipse cx="28.5" cy="27" rx="4.8" ry="5.3" fill={fill} stroke={stroke} strokeWidth="1.35" />
          {ripe && (
            <>
              <path d="M26.5 25c1.2-.8 2.8-.8 4 0" stroke={stroke} strokeWidth="0.9" opacity="0.7" />
              <circle cx="27.8" cy="28" r="0.8" fill={stroke} opacity="0.7" />
              <circle cx="29.8" cy="28.5" r="0.8" fill={stroke} opacity="0.7" />
            </>
          )}
        </g>
      );
    case "caju":
      return (
        <g transform={`translate(28,27) scale(${scale}) translate(-28,-27)`}>
          {/* Swollen cashew apple */}
          <path
            d="M28 21c3.2 0 4.6 2.8 4.2 6.2-.3 2.5-1.8 4.2-4.2 4.2s-3.9-1.7-4.2-4.2C23.4 23.8 24.8 21 28 21Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.3"
          />
          {/* Iconic curved cashew nut underneath */}
          <path
            d="M27.6 31.4c-.4 2.4 1.2 4 3.2 3.2 1.1-.4 1.2-1.8.2-2.2-.8-.3-1.4.2-1.8-.8"
            fill="none"
            stroke={stroke}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>
      );
    case "pitanga":
      return (
        <g transform={`translate(28,27) scale(${scale}) translate(-28,-27)`}>
          {/* Ribbed lantern-shaped pitanga */}
          <ellipse cx="28" cy="27.5" rx="4.7" ry="4.1" fill={fill} stroke={stroke} strokeWidth="1.3" />
          <path
            d="M28 23.4v8.2M25.6 24.2c-.8 2-.8 4.6 0 6.6M30.4 24.2c.8 2 .8 4.6 0 6.6"
            stroke={stroke}
            strokeWidth="0.9"
            opacity="0.75"
          />
        </g>
      );
    case "blackberry":
      return (
        <g transform={`translate(29,28) scale(${scale}) translate(-29,-28)`}>
          <circle cx="27.4" cy="26.2" r="2.1" fill={fill} stroke={stroke} strokeWidth="1" />
          <circle cx="31.2" cy="26.6" r="2.1" fill={fill} stroke={stroke} strokeWidth="1" />
          <circle cx="29.3" cy="29.4" r="2.2" fill={fill} stroke={stroke} strokeWidth="1" />
          <circle cx="27.1" cy="29.2" r="1.9" fill={fill} stroke={stroke} strokeWidth="1" />
          <circle cx="31.5" cy="29.5" r="1.9" fill={fill} stroke={stroke} strokeWidth="1" />
          <circle cx="29.3" cy="32.2" r="1.9" fill={fill} stroke={stroke} strokeWidth="1" />
        </g>
      );
    case "apple":
      return (
        <g transform={`translate(28,27) scale(${scale}) translate(-28,-27)`}>
          <path
            d="M28 23.2c-1.8-1.4-5.2-.6-5.2 3.1 0 3.4 2.4 6 4.4 6 .5 0 .8-.3.8-.3s.3.3.8.3c2 0 4.4-2.6 4.4-6 0-3.7-3.4-4.5-5.2-3.1Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.35"
          />
          <path d="M28 23.2c.2-1.4.8-2.4 1.6-2.9" stroke="var(--nook-accent)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case "pear":
      return (
        <g transform={`translate(28,27) scale(${scale}) translate(-28,-27)`}>
          <path
            d="M28 21.4c1.6 0 2.3 1.6 2.8 3.6.5 1.9 2.2 3 2.2 5.1 0 2.4-2 4.1-5 4.1s-5-1.7-5-4.1c0-2.1 1.7-3.2 2.2-5.1.5-2 1.2-3.6 2.8-3.6Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.35"
          />
          <path d="M28 21.4c.2-1.3.7-2.2 1.4-2.7" stroke="var(--nook-accent)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case "strawberry":
      return (
        <g transform={`translate(28,28) scale(${scale}) translate(-28,-28)`}>
          <path
            d="M28 33.4c-3.3-1.4-4.8-4.7-4.4-7.6.3-2 2.1-3.1 4.4-3.1s4.1 1.1 4.4 3.1c.4 2.9-1.1 6.2-4.4 7.6Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.3"
          />
          {/* Calyx */}
          <path
            d="M25.2 23.2l2.8 1.2 2.8-1.2"
            stroke="var(--nook-accent)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {ripe && (
            <>
              <circle cx="26.8" cy="27.2" r="0.65" fill="var(--nook-bg)" />
              <circle cx="29.4" cy="27.4" r="0.65" fill="var(--nook-bg)" />
              <circle cx="28" cy="29.8" r="0.65" fill="var(--nook-bg)" />
            </>
          )}
        </g>
      );
  }
}

/**
 * Compact Orchard pot illustration across 5 stages:
 * 0 = Seed, 1 = Sprout, 2 = Flowering, 3 = Ripening, 4 = Harvest.
 */
export function OrchardPotSvg({
  speciesId,
  stage,
  className = "h-12 w-12",
}: {
  speciesId: OrchardSpeciesId;
  stage: OrchardStage;
  className?: string;
}) {
  const tone = TONE_HEX[ORCHARD_SPECIES[speciesId].accentTone];

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Ground / pot rim */}
      <path
        d="M12 39h24"
        stroke="var(--nook-border-strong)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {stage === 0 && (
        /* Stage 0: Seed tucked in soil */
        <g>
          <path
            d="M18 39c1.5-2.6 10.5-2.6 12 0"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-accent)"
            strokeWidth="1.3"
          />
          <ellipse
            cx="24"
            cy="35.5"
            rx="3.2"
            ry="2.2"
            transform="rotate(-18 24 35.5)"
            fill={tone.fill}
            stroke={tone.stroke}
            strokeWidth="1.2"
          />
        </g>
      )}

      {stage === 1 && (
        /* Stage 1: Tender sprout */
        <g>
          <path
            d="M24 39V26"
            stroke="var(--nook-accent)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M24 31c-4-.6-6.2-2.6-6.2-5.2 3.4 0 5.6 2 6.2 5.2Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-accent)"
            strokeWidth="1.35"
          />
          <path
            d="M24 28.5c3.8-.6 5.8-2.4 5.8-4.8-3.2 0-5.2 1.8-5.8 4.8Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-accent)"
            strokeWidth="1.35"
          />
        </g>
      )}

      {stage >= 2 && (
        /* Stage 2..4: Woody/arching stem + foliage */
        <g>
          <path
            d="M24 39V17"
            stroke="var(--nook-accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M24 25l-7-5.5M24 21.5l6.5-4.5"
            stroke="var(--nook-accent)"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M17 19.5c-3.4-.9-4.8-3.2-4.4-5.6 2.7.2 4.7 2.2 4.4 5.6Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-accent)"
            strokeWidth="1.3"
          />
          <path
            d="M30.5 17c3.3-.8 4.9-2.9 4.5-5.2-2.6.2-4.6 2.1-4.5 5.2Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-accent)"
            strokeWidth="1.3"
          />
          <path
            d="M24 17c-2.2-2.8-1.6-5.8 0-7.5 1.6 1.7 2.2 4.7 0 7.5Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-accent)"
            strokeWidth="1.3"
          />
        </g>
      )}

      {stage === 2 && (
        /* Stage 2: Flowering blossoms */
        <g>
          <circle cx="19" cy="22.5" r="2.2" fill="var(--nook-surface)" stroke={tone.stroke} strokeWidth="1.2" />
          <circle cx="19" cy="22.5" r="0.7" fill={tone.stroke} />
          <circle cx="29" cy="20.5" r="2.4" fill="var(--nook-surface)" stroke={tone.stroke} strokeWidth="1.2" />
          <circle cx="29" cy="20.5" r="0.75" fill={tone.stroke} />
          <circle cx="24" cy="27.5" r="2" fill="var(--nook-surface)" stroke={tone.stroke} strokeWidth="1.1" />
          <circle cx="24" cy="27.5" r="0.65" fill={tone.stroke} />
        </g>
      )}

      {stage === 3 && renderFruitCluster(speciesId, 0.82, false)}
      {stage === 4 && renderFruitCluster(speciesId, 1.05, true)}
    </svg>
  );
}

const ORCHARD_FRUIT_CENTERS: Record<OrchardSpeciesId, { cx: number; cy: number }> = {
  jabuticaba: { cx: 24.0, cy: 29.0 },
  maracuja: { cx: 28.5, cy: 27.0 },
  caju: { cx: 28.0, cy: 28.0 },
  pitanga: { cx: 28.0, cy: 27.5 },
  blackberry: { cx: 29.3, cy: 29.1 },
  apple: { cx: 28.0, cy: 26.8 },
  pear: { cx: 28.0, cy: 27.0 },
  strawberry: { cx: 28.0, cy: 28.0 },
};

/**
 * Greenhouse specimen icon for harvested Orchard fruits across Tiers 1..4.
 */
export function OrchardSpecimenSvg({
  speciesId,
  tier,
  className = "h-14 w-14",
}: {
  speciesId: OrchardSpeciesId;
  tier: CondenseTier;
  className?: string;
}) {
  const tone = TONE_HEX[ORCHARD_SPECIES[speciesId].accentTone];
  const { cx, cy } = ORCHARD_FRUIT_CENTERS[speciesId];
  const placeFruit = (targetX: number, targetY: number, scale: number) =>
    `translate(${targetX}, ${targetY}) scale(${scale}) translate(${-cx}, ${-cy})`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Tier 1: Single centered ripe fruit */}
      {tier === 1 && (
        <g transform={placeFruit(24, 24, 1.65)}>
          {renderFruitCluster(speciesId, 1, true)}
        </g>
      )}

      {/* Tier 2: Ceramic harvest bowl with two fruits */}
      {tier === 2 && (
        <g>
          <g transform={placeFruit(19.5, 24, 0.92)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(28.5, 23, 1.08)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <path
            d="M12 28.5h24c-.9 5.8-5.1 9-12 9s-11.1-3.2-12-9Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-border-strong)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 39h11"
            stroke="var(--nook-border-strong)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Tier 3: Woven harvest basket with arched handle */}
      {tier === 3 && (
        <g>
          <path
            d="M15 24c0-7.5 4-12 9-12s9 4.5 9 12"
            stroke="var(--nook-border-strong)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <g transform={placeFruit(17.5, 23.5, 0.85)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(30.5, 23.5, 0.85)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(24, 21.5, 1.0)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <path
            d="M11.5 25.5h25l-2.3 12c-.4 1.6-1.7 2.5-3.4 2.5H17.2c-1.7 0-3-.9-3.4-2.5l-2.3-12Z"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-border-strong)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M13 30.5h22M14.2 35h19.6"
            stroke="var(--nook-border-strong)"
            strokeWidth="1"
            opacity="0.65"
          />
        </g>
      )}

      {/* Tier 4: Wooden harvest crate brimming with fruit + gentle aura */}
      {tier === 4 && (
        <g>
          <circle
            cx="24"
            cy="24"
            r="20.5"
            fill={tone.fill}
            fillOpacity="0.14"
            stroke={tone.stroke}
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <g transform={placeFruit(16, 20.5, 0.82)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(32, 20.5, 0.82)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(24, 18.5, 0.96)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(20, 23, 0.82)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <g transform={placeFruit(28, 23, 0.82)}>
            {renderFruitCluster(speciesId, 1, true)}
          </g>
          <rect
            x="11"
            y="24.5"
            width="26"
            height="14"
            rx="2.5"
            fill="var(--nook-accent-soft)"
            stroke="var(--nook-border-strong)"
            strokeWidth="1.45"
          />
          <path
            d="M11 29.2h26M11 33.8h26M18 24.5v14M30 24.5v14"
            stroke="var(--nook-border-strong)"
            strokeWidth="1"
            opacity="0.65"
          />
        </g>
      )}
    </svg>
  );
}
