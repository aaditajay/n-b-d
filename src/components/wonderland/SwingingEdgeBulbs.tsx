interface SwingingEdgeBulbsProps {
  className?: string;
  tone?: 'gold' | 'rose';
}

const HANGING_BULBS = [
  { left: '5%', len: 52, size: 22, variant: 'rose', delay: '0s' },
  { left: '12%', len: 86, size: 28, variant: 'gold', delay: '0.8s' },
  { left: '88%', len: 76, size: 26, variant: 'berry', delay: '1.3s' },
  { left: '95%', len: 48, size: 20, variant: 'gold', delay: '0.4s' },
];

/**
 * Delicate glass Christmas bulbs hanging lazily along section top corners,
 * swaying softly like they caught a winter breeze.
 */
export function SwingingEdgeBulbs({ className = '', tone = 'gold' }: SwingingEdgeBulbsProps) {
  return (
    <div className={`wl-edge-bulbs wl-edge-bulbs--${tone} ${className}`} aria-hidden="true">
      {HANGING_BULBS.map((b, i) => (
        <div
          key={i}
          className="wl-edge-bulb"
          style={{
            left: b.left,
            animationDelay: b.delay,
          }}
        >
          <span className="wl-edge-bulb__wire" style={{ height: `${b.len}px` }} />
          <span className="wl-edge-bulb__cap" />
          <span
            className={`wl-edge-bulb__ball is-${b.variant}`}
            style={{ width: `${b.size}px`, height: `${b.size}px` }}
          />
        </div>
      ))}
    </div>
  );
}
