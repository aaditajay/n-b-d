interface SnowDriftDividerProps {
  color?: string;
  position?: 'top' | 'bottom';
  className?: string;
}

/**
 * Organic snow-covered drift edge so sections flow into one another like
 * layered winter landscapes rather than flat horizontal webpage cuts.
 */
export function SnowDriftDivider({
  color = 'rgba(255, 245, 248, 0.22)',
  position = 'bottom',
  className = '',
}: SnowDriftDividerProps) {
  return (
    <svg
      className={`wl-snow-drift wl-snow-drift--${position} ${className}`}
      viewBox="0 0 1440 72"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 36 Q180 4 360 34 T720 30 T1080 38 T1440 24 L1440 72 L0 72 Z"
        fill={color}
      />
      <path
        d="M0 50 Q240 26 480 48 T960 44 T1440 48 L1440 72 L0 72 Z"
        fill={color}
        opacity="0.7"
      />
    </svg>
  );
}
