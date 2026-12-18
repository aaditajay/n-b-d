const STARS = [
  { left: '6%', top: '12%', s: 3, d: '0.2s' },
  { left: '14%', top: '28%', s: 2, d: '1.4s' },
  { left: '22%', top: '10%', s: 3.5, d: '0.8s' },
  { left: '31%', top: '22%', s: 2, d: '2.1s' },
  { left: '42%', top: '14%', s: 2.8, d: '0.5s' },
  { left: '53%', top: '8%', s: 3.2, d: '1.7s' },
  { left: '62%', top: '24%', s: 2.2, d: '0.9s' },
  { left: '72%', top: '12%', s: 2.8, d: '1.3s' },
  { left: '84%', top: '28%', s: 2.4, d: '0.4s' },
  { left: '92%', top: '15%', s: 3.5, d: '1.9s' },
  { left: '18%', top: '42%', s: 2, d: '1.1s' },
  { left: '46%', top: '36%', s: 2, d: '2.3s' },
  { left: '68%', top: '38%', s: 2.4, d: '0.7s' },
  { left: '79%', top: '44%', s: 1.8, d: '1.6s' },
];

interface SantaSleighSkyProps {
  showMoon?: boolean;
  showSanta?: boolean;
  className?: string;
}

/**
 * Dreamy starry night sky with glowing crescent moon and Santa's sleigh
 * pulled by reindeer gliding gently across the distance with golden sparkles.
 */
export function SantaSleighSky({
  showMoon = true,
  showSanta = true,
  className = '',
}: SantaSleighSkyProps) {
  return (
    <div className={`wl-sky ${className}`} aria-hidden="true">
      {/* Twinkling stars */}
      {STARS.map((st, idx) => (
        <span
          key={idx}
          className="wl-star"
          style={{
            left: st.left,
            top: st.top,
            width: `${st.s}px`,
            height: `${st.s}px`,
            animationDelay: st.d,
          }}
        />
      ))}

      {/* Glowing Crescent Moon */}
      {showMoon && (
        <div className="wl-moon-wrap">
          <div className="wl-moon-halo" />
          <svg className="wl-moon" viewBox="0 0 80 80" fill="none">
            <path
              d="M52 10 A32 32 0 1 0 68 58 A25 25 0 1 1 52 10 Z"
              fill="#fff3cf"
            />
          </svg>
        </div>
      )}

      {/* Illustrated Santa's Sleigh & Reindeer Gliding Across the Starry Sky */}
      {showSanta && (
        <div className="wl-sleigh-track">
          <div className="wl-sleigh-flight">
            <img
              src="/illustrations/santa-sleigh.jpg"
              alt=""
              className="wl-sleigh-img wl-illus-sleigh"
              loading="lazy"
            />
          </div>
        </div>
      )}
    </div>
  );
}
