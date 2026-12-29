import React from 'react';

/**
 * Subtle geometric frieze inspired by traditional Santal Sohrai courtyard wall art.
 * Renders cleanly in both light and dark modes via CSS currentColor / theme variables.
 */
export function SohraiFrieze() {
  return (
    <div className="sohrai-frieze" aria-hidden="true">
      <svg
        width="100%"
        height="8"
        xmlns="http://www.w3.org/2000/svg"
        className="sohrai-frieze-svg"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="sohrai-band"
            width="48"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            {/* Base terracotta hairline */}
            <line x1="0" y1="7" x2="48" y2="7" className="frieze-stroke-primary" strokeWidth="1" />
            {/* Alternating step diamonds inspired by Santal wall motifs */}
            <polygon points="12,1 17,4 12,7 7,4" className="frieze-fill-primary" />
            <circle cx="24" cy="4" r="1.4" className="frieze-fill-ochre" />
            <polygon points="36,1 41,4 36,7 31,4" className="frieze-fill-forest" />
            <path d="M0,4 L4,1 L4,7 Z" className="frieze-fill-forest" opacity="0.65" />
            <path d="M48,4 L44,1 L44,7 Z" className="frieze-fill-forest" opacity="0.65" />
          </pattern>
        </defs>
        <rect width="100%" height="8" fill="url(#sohrai-band)" />
      </svg>
    </div>
  );
}

/**
 * Minimal geometric emblem combining a Sal-blossom/sun diamond with Santal symmetry.
 */
export function SantalEmblem({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        className="emblem-bg"
      />
      {/* Outer diamond */}
      <path
        d="M32 11 L53 32 L32 53 L11 32 Z"
        className="emblem-stroke-outer"
        strokeWidth="2.2"
      />
      {/* Subtle diagonal petals */}
      <path
        d="M17 17 L47 47 M47 17 L17 47"
        className="emblem-stroke-petals"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Inner forest green lozenge */}
      <path
        d="M32 19 L45 32 L32 45 L19 32 Z"
        className="emblem-fill-inner"
      />
      {/* Center ochre seed dot */}
      <circle cx="32" cy="32" r="4.5" className="emblem-fill-center" />
    </svg>
  );
}

/**
 * Subtle geometric divider placed between Ol Chiki and Roman blocks in dual-script replies.
 */
export function DiamondDivider() {
  return (
    <div className="diamond-divider" aria-hidden="true">
      <span className="diamond-divider-line" />
      <svg width="24" height="10" viewBox="0 0 24 10" fill="none">
        <circle cx="3" cy="5" r="1.2" className="divider-dot" />
        <path d="M12 1 L16 5 L12 9 L8 5 Z" className="divider-diamond" />
        <circle cx="21" cy="5" r="1.2" className="divider-dot" />
      </svg>
      <span className="diamond-divider-line" />
    </div>
  );
}

/**
 * Compact rhythmic diamond loading indicator for assistant responses.
 */
export function ThinkingGlyphs() {
  return (
    <span className="thinking-glyphs" aria-hidden="true">
      <span className="thinking-diamond d1" />
      <span className="thinking-diamond d2" />
      <span className="thinking-diamond d3" />
    </span>
  );
}
