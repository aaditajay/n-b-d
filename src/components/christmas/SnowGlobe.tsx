import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface SnowGlobeProps {
  hint: string;
  shakeLabel: string;
  message: string;
}

export function SnowGlobe({ hint, shakeLabel, message }: SnowGlobeProps) {
  const [shakeCount, setShakeCount] = useState(0);
  const [shaking, setShaking] = useState(false);

  const flakes = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${10 + ((i * 29) % 80)}%`,
        top: `${12 + ((i * 19) % 68)}%`,
        size: i % 5 === 0 ? 5.5 : i % 3 === 0 ? 3.8 : 2.5,
        color: i % 4 === 0 ? '#ffd8e4' : i % 3 === 0 ? '#ffe9be' : '#ffffff',
        dx: ((i % 7) - 3) * 14,
        dy: -24 - (i % 5) * 12,
        delay: (i % 8) * 0.06,
      })),
    []
  );

  const handleShake = () => {
    setShaking(true);
    setShakeCount((c) => c + 1);
    window.setTimeout(() => setShaking(false), 1150);
  };

  return (
    <div className="snowglobe-wrap">
      <motion.button
        type="button"
        className="snowglobe-btn"
        onClick={handleShake}
        animate={
          shaking
            ? { rotate: [0, -7, 7, -5, 4, -2, 0], scale: [1, 1.03, 1] }
            : { rotate: 0, scale: 1 }
        }
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        aria-label="Shake the Christmas Eve snow globe"
      >
        <div className="snowglobe__dome">
          {/* Specular glass reflections */}
          <div className="snowglobe__gloss" aria-hidden="true" />
          <div className="snowglobe__rim" aria-hidden="true" />

          {/* Tiny dreamy pink & pine Christmas tree inside */}
          <svg className="snowglobe__scene" viewBox="0 0 200 175" aria-hidden="true">
            <defs>
              <linearGradient id="sgTree" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#356651" />
                <stop offset="100%" stopColor="#162e24" />
              </linearGradient>
              <radialGradient id="sgGlow" cx="50%" cy="22%" r="50%">
                <stop offset="0%" stopColor="#ffe7b5" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ffe7b5" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="100" cy="40" r="32" fill="url(#sgGlow)" />
            {/* Snow mound */}
            <ellipse cx="100" cy="158" rx="88" ry="26" fill="#fff4f7" />
            <ellipse cx="100" cy="158" rx="88" ry="22" fill="#ffffff" opacity="0.7" />
            {/* Trunk */}
            <rect x="93" y="132" width="14" height="22" rx="3" fill="#5e3228" />
            {/* Tree tiers */}
            <polygon points="100,42 64,92 136,92" fill="url(#sgTree)" />
            <polygon points="100,66 56,116 144,116" fill="url(#sgTree)" />
            <polygon points="100,90 48,139 152,139" fill="url(#sgTree)" />
            {/* Pink & Gold ornaments */}
            <circle cx="88" cy="84" r="4.5" fill="#f7a8be" />
            <circle cx="114" cy="96" r="4" fill="#f5dfb8" />
            <circle cx="78" cy="112" r="4.5" fill="#e85b81" />
            <circle cx="104" cy="118" r="4" fill="#f7a8be" />
            <circle cx="126" cy="126" r="4.8" fill="#ffe1a8" />
            <circle cx="72" cy="130" r="4.2" fill="#f5dfb8" />
            <circle cx="98" cy="70" r="3.2" fill="#ffd9a0" />
            {/* Glowing star */}
            <path
              d="M100,28 L103.5,37 L113,37.5 L105.5,43.5 L108,52.5 L100,47 L92,52.5 L94.5,43.5 L87,37.5 L96.5,37 Z"
              fill="#ffe9b0"
            />
          </svg>

          {/* Swirling glitter & snow particles */}
          <div className="snowglobe__particles" aria-hidden="true">
            {flakes.map((f) => (
              <motion.span
                key={`${shakeCount}-${f.id}`}
                className="snowglobe__flake"
                style={{
                  left: f.left,
                  top: f.top,
                  width: f.size,
                  height: f.size,
                  backgroundColor: f.color,
                }}
                initial={{ x: 0, y: 0, opacity: shakeCount > 0 ? 0.95 : 0.45 }}
                animate={
                  shakeCount > 0
                    ? {
                        x: [0, f.dx, -f.dx * 0.6, f.dx * 0.3, 0],
                        y: [0, f.dy, 12, 34, 62],
                        opacity: [0.95, 1, 0.9, 0.6, 0.2],
                      }
                    : {
                        y: [0, 12, 0],
                        opacity: [0.35, 0.65, 0.35],
                      }
                }
                transition={
                  shakeCount > 0
                    ? { duration: 2.8, delay: f.delay, ease: 'easeOut' }
                    : { duration: 4 + (f.id % 3), repeat: Infinity, ease: 'easeInOut' }
                }
              />
            ))}
          </div>
        </div>

        {/* Rose-gold & burgundy wooden pedestal */}
        <div className="snowglobe__base" aria-hidden="true">
          <span className="snowglobe__plaque">24 · Dec</span>
        </div>
      </motion.button>

      <p className="snowglobe__hint">
        <Sparkles size={13} strokeWidth={1.6} aria-hidden="true" />
        <span>{shakeCount > 0 ? shakeLabel : hint}</span>
      </p>

      <AnimatePresence>
        {shakeCount > 0 && (
          <motion.p
            key={shakeCount}
            className="glass-surface glass-champagne snowglobe__message"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            role="status"
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
