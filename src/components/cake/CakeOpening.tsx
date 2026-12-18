import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind } from 'lucide-react';
import type { SiteContent } from '../../types/content';
import { BirthdayCakeCanvas, type CakePhase } from './BirthdayCakeCanvas';
import { CakeFallback } from './CakeFallback';
import { WindOverlay } from './WindOverlay';
import { FairyLights } from '../christmas/FairyLights';
import { SantaSleighSky } from '../wonderland/SantaSleighSky';
import { SparkleBurst } from '../wonderland/SparkleBurst';
import { LivingChristmasTree } from '../wonderland/LivingChristmasTree';
import { SwingingEdgeBulbs } from '../wonderland/SwingingEdgeBulbs';
import { AmbientBokeh } from '../wonderland/AmbientBokeh';

interface CakeOpeningProps {
  opening: SiteContent['opening'];
  onRevealComplete: () => void;
  reducedMotion: boolean;
}

export function CakeOpening({ opening, onRevealComplete, reducedMotion }: CakeOpeningProps) {
  const [phase, setPhase] = useState<CakePhase>('idle');
  const [webglFailed, setWebglFailed] = useState(false);
  const [windActive, setWindActive] = useState(false);
  const [buttonDisabled, setButtonDisabled] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const timersRef = useRef<number[]>([]);

  const handleWebGLFailed = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleBlow = () => {
    if (buttonDisabled) return;
    setButtonDisabled(true);

    if (reducedMotion) {
      setPhase('sliced');
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('reveal');
          onRevealComplete();
        }, 650)
      );
      return;
    }

    setPhase('blowing');
    setWindActive(true);

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('extinguished');
      }, 1050)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('sliced');
        setBurstKey((k) => k + 1);
      }, 1550)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('reveal');
        onRevealComplete();
      }, 3650)
    );
  };

  const isCelebrating = phase === 'extinguished' || phase === 'sliced' || phase === 'reveal';

  return (
    <motion.section
      className={`cake-opening ${isCelebrating ? 'is-celebrating' : ''}`}
      aria-label="Birthday Cake Opening Experience"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1] } }}
    >
      <div className="cake-opening__atmosphere" aria-hidden="true" />
      <AmbientBokeh />
      <SantaSleighSky showMoon showSanta={false} className="cake-opening__sky" />
      <div className="cake-star-halo" aria-hidden="true" />
      {opening.showFairyLights && <FairyLights className="cake-opening__lights" />}
      <SwingingEdgeBulbs />
      <div className="cake-opening__grain" aria-hidden="true" />

      {/* Living twinkling flanking Christmas Eve trees */}
      <LivingChristmasTree className="cake-wl-tree cake-wl-tree--left" />
      <LivingChristmasTree className="cake-wl-tree cake-wl-tree--right" />

      <motion.header
        className="cake-opening__header"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="cake-opening__eyebrow">{opening.eyebrow}</span>
        <p className="cake-opening__prompt">
          <AnimatePresence mode="wait">
            {phase === 'idle' ? (
              <motion.span
                key="wish"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.55 }}
              >
                {opening.prompt}
              </motion.span>
            ) : (
              <motion.span
                key="after"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                {opening.afterWishHint}
              </motion.span>
            )}
          </AnimatePresence>
        </p>
      </motion.header>

      <div className="cake-opening__stage">
        <SparkleBurst triggerKey={burstKey} count={32} />
        {webglFailed ? (
          <CakeFallback phase={phase} />
        ) : (
          <BirthdayCakeCanvas
            phase={phase}
            onWebGLFailed={handleWebGLFailed}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      <WindOverlay active={windActive} />

      <motion.div
        className="cake-opening__controls"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          className={`glass-btn blow-button ${buttonDisabled ? 'is-disabled' : ''}`}
          onClick={handleBlow}
          disabled={buttonDisabled}
          aria-label={buttonDisabled ? 'Candles have been blown out' : opening.buttonLabel}
        >
          <span className="blow-button__pulse" aria-hidden="true" />
          <Wind className="blow-button__icon" size={16} strokeWidth={1.6} aria-hidden="true" />
          <span className="blow-button__text">
            {buttonDisabled ? opening.buttonDoneLabel : opening.buttonLabel}
          </span>
        </button>

        {phase === 'idle' && (
          <motion.span
            className="cake-opening__hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ delay: 1.2, duration: 0.9 }}
          >
            Tap when you are ready
          </motion.span>
        )}
      </motion.div>
    </motion.section>
  );
}
