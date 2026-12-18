import type { CakePhase } from './BirthdayCakeCanvas';

interface CakeFallbackProps {
  phase: CakePhase;
}

/**
 * Refined SVG/CSS layered birthday cake fallback in case WebGL is unavailable.
 */
export function CakeFallback({ phase }: CakeFallbackProps) {
  const blown = phase === 'blowing' || phase === 'extinguished' || phase === 'sliced' || phase === 'reveal';
  const sliced = phase === 'sliced' || phase === 'reveal';

  return (
    <div className={`cake-fallback cake-fallback--${phase}`} aria-hidden="true">
      <div className="cake-fallback__ambient" />
      <div className="cake-fallback__stage">
        <div className="cake-fallback__candles">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div className="cake-fallback__candle" key={idx} style={{ animationDelay: `${idx * 0.12}s` }}>
              <span
                className={`cake-fallback__flame ${blown ? 'is-blowing' : ''}`}
                style={{ transitionDelay: `${idx * 80}ms` }}
              />
              <span className={`cake-fallback__smoke ${blown ? 'is-rising' : ''}`} />
              <span className="cake-fallback__stick" />
            </div>
          ))}
        </div>
        <div className="cake-fallback__tier cake-fallback__tier--top" />
        <div className="cake-fallback__tier cake-fallback__tier--base">
          <div className={`cake-fallback__slice ${sliced ? 'is-out' : ''}`} />
        </div>
        <div className="cake-fallback__stand" />
      </div>
    </div>
  );
}
