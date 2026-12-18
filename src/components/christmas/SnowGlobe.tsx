import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SparkleBurst } from '../wonderland/SparkleBurst';

interface SnowGlobeProps {
  hint: string;
  shakeLabel: string;
  message: string;
  photoSrc?: string;
  photoAlt?: string;
}

export function SnowGlobe({
  hint,
  shakeLabel,
  message,
  photoSrc,
  photoAlt = 'Kalyani inside the snow globe',
}: SnowGlobeProps) {
  const [shakeCount, setShakeCount] = useState(0);
  const [shaking, setShaking] = useState(false);

  const flakes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${8 + ((i * 29) % 84)}%`,
        top: `${10 + ((i * 19) % 72)}%`,
        size: i % 5 === 0 ? 5.5 : i % 3 === 0 ? 3.8 : 2.5,
        color: i % 4 === 0 ? '#ffd8e4' : i % 3 === 0 ? '#ffe9be' : '#ffffff',
        dx: ((i % 7) - 3) * 16,
        dy: -28 - (i % 5) * 13,
        delay: (i % 8) * 0.055,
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
      <div className="snowglobe-stage">
        <SparkleBurst triggerKey={shakeCount} count={20} className="snowglobe-burst" />

        <motion.button
          type="button"
          className="snowglobe-btn"
          onClick={handleShake}
          animate={
            shaking
              ? { rotate: [0, -8, 8, -5, 4, -2, 0], scale: [1, 1.04, 1] }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          aria-label="Shake the Christmas Eve snow globe"
        >
          <div className="snowglobe__dome">
            {/* Soft portrait of Kalyani glowing inside the glass dome */}
            {photoSrc && (
              <img
                src={photoSrc}
                alt={photoAlt}
                className="snowglobe__portrait"
                loading="lazy"
              />
            )}
            <div className="snowglobe__tint" aria-hidden="true" />

            {/* Specular glass reflections */}
            <div className="snowglobe__gloss" aria-hidden="true" />
            <div className="snowglobe__rim" aria-hidden="true" />

            {/* Snow drift bank along bottom of globe */}
            <svg className="snowglobe__drift" viewBox="0 0 220 70" aria-hidden="true">
              <ellipse cx="110" cy="64" rx="115" ry="30" fill="#fff4f7" />
              <ellipse cx="110" cy="68" rx="108" ry="26" fill="#ffffff" opacity="0.82" />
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
                  initial={{ x: 0, y: 0, opacity: shakeCount > 0 ? 0.98 : 0.5 }}
                  animate={
                    shakeCount > 0
                      ? {
                          x: [0, f.dx, -f.dx * 0.65, f.dx * 0.35, 0],
                          y: [0, f.dy, 14, 38, 66],
                          opacity: [0.98, 1, 0.92, 0.65, 0.25],
                        }
                      : {
                          y: [0, 14, 0],
                          opacity: [0.38, 0.72, 0.38],
                        }
                  }
                  transition={
                    shakeCount > 0
                      ? { duration: 2.9, delay: f.delay, ease: 'easeOut' }
                      : { duration: 4 + (f.id % 3), repeat: Infinity, ease: 'easeInOut' }
                  }
                />
              ))}
            </div>
          </div>

          {/* Rose-gold & burgundy heirloom pedestal */}
          <div className="snowglobe__base" aria-hidden="true">
            <span className="snowglobe__plaque">24 · Dec</span>
          </div>
        </motion.button>
      </div>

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
