// The Ledgerpad mark.
//
// A ledger sheet: ruled horizontal lines with a margin rule down the left, inside the app's tile.
// It is a real, nameable object rather than an abstraction, it reads at 16px and holds up at 200px,
// and it survives a rename — the brand comes from the ledger idea, not from any letterform, so
// changing LITE_BRAND_NAME never dates the glyph.
//
// Drawn rather than imported, so it inherits the theme instead of shipping two PNGs. The identical
// shape is in `web/public/favicon.svg` for the browser tab — the only place it cannot be a
// component. If one changes, change both.

interface Props {
  size?: number;
  /** Filled brand tile (the app bar) versus an outlined one (on a coloured surface). */
  variant?: "solid" | "outline";
  className?: string;
}

export function Mark({ size = 22, variant = "solid", className }: Props) {
  const solid = variant === "solid";
  const ink = solid ? "var(--on-primary)" : "currentColor";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      role="img"
      aria-label="Ledger"
    >
      <rect
        x={solid ? 0 : 0.9}
        y={solid ? 0 : 0.9}
        width={solid ? 32 : 30.2}
        height={solid ? 32 : 30.2}
        rx="5"
        fill={solid ? "var(--primary)" : "none"}
        stroke={solid ? "none" : "currentColor"}
        strokeWidth="1.8"
      />
      {/* The margin rule: standing where a ledger page prints its vertical divider. */}
      <line
        x1="10.5"
        y1={solid ? 8 : 9}
        x2="10.5"
        y2={solid ? 24 : 23}
        stroke={ink}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      {/* The ruled lines, evenly spaced the way the real page is. */}
      <line x1="14" y1="12" x2={solid ? 24 : 23} y2="12" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="14" y1="18.5" x2={solid ? 24 : 23} y2="18.5" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
