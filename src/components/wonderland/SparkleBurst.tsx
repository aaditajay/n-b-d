import { useEffect, useState } from 'react';

interface SparkleBurstProps {
  triggerKey: number;
  count?: number;
  className?: string;
}

/**
 * Lightweight golden & blush celebratory confetti/sparkle burst triggered
 * on special interactions (blowing out candles, opening gifts, final moment).
 */
export function SparkleBurst({ triggerKey, count = 24, className = '' }: SparkleBurstProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey <= 0) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 2100);
    return () => window.clearTimeout(t);
  }, [triggerKey]);

  if (!visible) return null;

  return (
    <div className={`wl-sparkle-burst ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 70 + (i % 4) * 34;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist - 30;
        const colors = ['#ffe8a8', '#ffbdd1', '#fff5f8', '#f0c47a', '#e85d82'];
        const color = colors[i % colors.length];
        return (
          <span
            key={`${triggerKey}-${i}`}
            className="wl-sparkle-mote"
            style={
              {
                '--tx': `${tx.toFixed(1)}px`,
                '--ty': `${ty.toFixed(1)}px`,
                backgroundColor: color,
                width: i % 3 === 0 ? '7px' : '5px',
                height: i % 3 === 0 ? '7px' : '5px',
                animationDelay: `${(i % 6) * 0.035}s`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
