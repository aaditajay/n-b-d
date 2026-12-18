interface PineGarlandFrameProps {
  className?: string;
  showBows?: boolean;
  tone?: 'dark' | 'light';
}

/**
 * Curved snow-dusted pine bough garland with holly berries, optional blush
 * ribbon bows, and glowing mini Christmas bulbs draped along a section top.
 */
export function PineGarlandFrame({
  className = '',
  showBows = true,
  tone = 'dark',
}: PineGarlandFrameProps) {
  const leafColor = tone === 'dark' ? '#1f4d3b' : '#2f6850';
  const leafHighlight = tone === 'dark' ? '#36755a' : '#4a8a6e';

  return (
    <div className={`wl-garland ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 84" preserveAspectRatio="none" className="wl-garland__svg">
        {/* Main draped evergreen swag */}
        <path
          d="M-10,12 Q150,58 300,18 Q450,62 600,20 Q750,62 900,18 Q1050,58 1210,12"
          fill="none"
          stroke={leafColor}
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M-10,10 Q150,52 300,14 Q450,56 600,16 Q750,56 900,14 Q1050,52 1210,10"
          fill="none"
          stroke={leafHighlight}
          strokeWidth="10"
          strokeDasharray="16 8"
          strokeLinecap="round"
        />
        {/* Delicate snow dust */}
        <path
          d="M-10,6 Q150,46 300,8 Q450,50 600,10 Q750,50 900,8 Q1050,46 1210,6"
          fill="none"
          stroke="rgba(255,248,251,0.5)"
          strokeWidth="3"
          strokeDasharray="10 18"
          strokeLinecap="round"
        />

        {/* Holly Berry Clusters */}
        {[150, 450, 750, 1050].map((x) => (
          <g key={x} transform={`translate(${x}, 42)`}>
            <circle cx="-5" cy="2" r="3.4" fill="#c92e54" />
            <circle cx="5" cy="2" r="3.4" fill="#d93860" />
            <circle cx="0" cy="-3" r="3.8" fill="#a81d40" />
          </g>
        ))}

        {/* Twinkling Warm Bulbs tucked inside the pine */}
        {[75, 225, 375, 525, 675, 825, 975, 1125].map((x, idx) => (
          <circle
            key={x}
            cx={x}
            cy={idx % 2 === 0 ? 34 : 38}
            r="3.8"
            fill={idx % 3 === 0 ? '#ffc4d5' : '#ffe6a6'}
            className="wl-tree-light"
            style={{ animationDelay: `${idx * 0.35}s` }}
          />
        ))}

        {/* Satin Blush Ribbon Bows */}
        {showBows &&
          [300, 600, 900].map((x) => (
            <g key={x} transform={`translate(${x}, 20)`}>
              <path d="M0 0 C-18 -14 -24 6 -2 4 Z" fill="#f5b0c4" />
              <path d="M0 0 C18 -14 24 6 2 4 Z" fill="#f5b0c4" />
              <path d="M-2 3 L-9 22 M2 3 L9 22" stroke="#f5b0c4" strokeWidth="4" strokeLinecap="round" />
              <circle cx="0" cy="2" r="4.5" fill="#fff0d6" />
            </g>
          ))}
      </svg>
    </div>
  );
}
