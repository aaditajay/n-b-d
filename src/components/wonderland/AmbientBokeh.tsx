const BOKEH = [
  { left: '8%', top: '18%', size: 120, color: 'rgba(255, 200, 218, 0.14)', d: '0s', dur: '9s' },
  { left: '78%', top: '14%', size: 160, color: 'rgba(255, 226, 168, 0.12)', d: '1.5s', dur: '11s' },
  { left: '86%', top: '68%', size: 130, color: 'rgba(255, 184, 208, 0.14)', d: '2.8s', dur: '10s' },
  { left: '14%', top: '72%', size: 150, color: 'rgba(245, 218, 178, 0.11)', d: '0.8s', dur: '12s' },
  { left: '46%', top: '52%', size: 180, color: 'rgba(255, 220, 232, 0.08)', d: '2.1s', dur: '13s' },
];

/**
 * Ambient softly drifting warm Christmas light bokeh orbs that keep every
 * section visibly breathing even when the user isn't scrolling.
 */
export function AmbientBokeh({ className = '' }: { className?: string }) {
  return (
    <div className={`wl-bokeh-layer ${className}`} aria-hidden="true">
      {BOKEH.map((b, i) => (
        <span
          key={i}
          className="wl-bokeh-orb"
          style={{
            left: b.left,
            top: b.top,
            width: `${b.size}px`,
            height: `${b.size}px`,
            background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
            animationDelay: b.d,
            animationDuration: b.dur,
          }}
        />
      ))}
    </div>
  );
}
