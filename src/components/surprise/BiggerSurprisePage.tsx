import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import '../../styles/bigger-surprise.css';

const OLD_DOMAIN = 'namruthabhasi.vercel.app';
const DOMAIN_NAME = 'namruthabhasi';
const OLD_EXT = '.vercel.app';
const NEW_EXT = '.site';
const NEW_URL = 'https://namruthabhasi.site';
const MESSAGE_WORDS = 'A person like you deserves a space of their own.'.split(' ');

// Stage timeline (~10.5s total to complete finale)
// 0: initial pure black pause (0 -> 0.8s)
// 1: typewriter old domain (0.8s -> ~3.1s)
// 2: supporting line fades in (3.5s)
// 3: emotional message word-by-word (4.7s)
// 4: transform .vercel.app -> .site (7.6s)
// 5: final reveal + tagline + CTA (9.2s)
type Stage = 0 | 1 | 2 | 3 | 4 | 5;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export default function BiggerSurprisePage() {
  const reducedMotion = usePrefersReducedMotion();
  const [runId, setRunId] = useState(0);
  const [stage, setStage] = useState<Stage>(reducedMotion ? 5 : 0);
  const [typedCount, setTypedCount] = useState(reducedMotion ? OLD_DOMAIN.length : 0);

  // Lock page scrolling and set pure black document theme
  useEffect(() => {
    const prevTitle = document.title;
    const prevBg = document.body.style.backgroundColor;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.title = 'namruthabhasi.site';
    document.body.style.backgroundColor = '#000000';
    document.documentElement.style.backgroundColor = '#000000';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.title = prevTitle;
      document.body.style.backgroundColor = prevBg;
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  // Choreographed reveal timeline
  useEffect(() => {
    if (reducedMotion) {
      setStage(5);
      setTypedCount(OLD_DOMAIN.length);
      return undefined;
    }

    setStage(0);
    setTypedCount(0);

    const timers: number[] = [];
    let typeTimer: number | undefined;

    // 0.85s black pause, then start typing
    timers.push(
      window.setTimeout(() => {
        setStage(1);
        let i = 0;
        const step = () => {
          i += 1;
          setTypedCount(i);
          if (i < OLD_DOMAIN.length) {
            // Slight organic pacing around dots
            const nextChar = OLD_DOMAIN[i - 1];
            const delay = nextChar === '.' ? 185 : 92;
            typeTimer = window.setTimeout(step, delay);
          } else {
            // Pause briefly once complete, then show supporting line
            timers.push(window.setTimeout(() => setStage(2), 550));
            // Emotional centerpiece message
            timers.push(window.setTimeout(() => setStage(3), 1850));
            // Transform domain extension (.vercel.app -> .site)
            timers.push(window.setTimeout(() => setStage(4), 4850));
            // Final reveal & CTA
            timers.push(window.setTimeout(() => setStage(5), 6550));
          }
        };
        step();
      }, 850)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      if (typeTimer !== undefined) window.clearTimeout(typeTimer);
    };
  }, [runId, reducedMotion]);

  const handleReplay = useCallback(() => {
    setRunId((n) => n + 1);
  }, []);

  const typedText = OLD_DOMAIN.slice(0, typedCount);
  const isTransformed = stage >= 4;
  const isFinal = stage >= 5;

  return (
    <main className="bs-screen" aria-label="Domain reveal">
      {/* Subtle atmospheric bloom that wakes up during transformation */}
      <div
        className={`bs-ambient ${isTransformed ? 'is-transformed' : ''} ${
          isFinal ? 'is-final' : ''
        }`}
        aria-hidden="true"
      />

      {/* Delicate minimal particles on final state */}
      {isFinal && (
        <div className="bs-particles" aria-hidden="true">
          {Array.from({ length: 18 }, (_, idx) => (
            <span
              key={idx}
              className="bs-particle"
              style={{
                left: `${8 + ((idx * 17) % 84)}%`,
                top: `${12 + ((idx * 29) % 74)}%`,
                animationDelay: `${(idx % 6) * 0.65}s`,
                animationDuration: `${4.5 + (idx % 4) * 1.1}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="bs-stage" key={runId}>
        {/* Old domain typewriter -> 3D transformation into new domain */}
        <div className="bs-domain-slot">
          {stage >= 1 && !isTransformed && (
            <div className="bs-domain bs-domain--typing" aria-label={OLD_DOMAIN}>
              <span>{typedText}</span>
              <span
                className={`bs-cursor ${typedCount >= OLD_DOMAIN.length ? 'is-idle' : ''}`}
                aria-hidden="true"
              />
            </div>
          )}

          {isTransformed && (
            <h1
              className={`bs-domain bs-domain--transform ${isFinal ? 'is-final' : ''}`}
              aria-label="namruthabhasi.site"
            >
              <a
                href={isFinal ? NEW_URL : undefined}
                className={`bs-domain-link ${isFinal ? 'is-clickable' : ''}`}
                tabIndex={isFinal ? 0 : -1}
              >
                <span className="bs-domain__stem">{DOMAIN_NAME}</span>
                <span className="bs-ext-flip" aria-hidden="true">
                  <motion.span
                    className="bs-ext bs-ext--old"
                    initial={{ rotateX: 0, opacity: 1, y: 0, filter: 'blur(0px)' }}
                    animate={{ rotateX: 88, opacity: 0, y: -14, filter: 'blur(3px)' }}
                    transition={{ duration: 0.72, ease: [0.65, 0, 0.35, 1] }}
                  >
                    {OLD_EXT}
                  </motion.span>
                  <motion.span
                    className="bs-ext bs-ext--new"
                    initial={{ rotateX: -88, opacity: 0, y: 14, filter: 'blur(4px)' }}
                    animate={{ rotateX: 0, opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.92, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {NEW_EXT}
                  </motion.span>
                </span>
              </a>
              <span className="bs-sweep" aria-hidden="true" />
            </h1>
          )}
        </div>

        {/* Supporting copy beneath domain */}
        <div className="bs-copy-slot">
          <AnimatePresence mode="wait">
            {stage === 2 && (
              <motion.p
                key="began"
                className="bs-supporting"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                The space where it all began.
              </motion.p>
            )}

            {stage === 3 && (
              <motion.p
                key="deserves"
                className="bs-message"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, y: -12, filter: 'blur(2px)' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {MESSAGE_WORDS.map((word, idx) => (
                  <motion.span
                    key={`${word}-${idx}`}
                    className="bs-word"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.p>
            )}

            {isFinal && (
              <motion.div
                key="final-copy"
                className="bs-final-stack"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="bs-final-line">A new home. A space of your own.</p>
                <p className="bs-final-sub">Made with love. Just for you.</p>

                <motion.a
                  href={NEW_URL}
                  className="bs-cta"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span>EXPLORE YOUR NEW HOME</span>
                  <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" />
                </motion.a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {isFinal && (
        <motion.button
          type="button"
          className="bs-replay"
          onClick={handleReplay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          aria-label="Replay domain reveal"
        >
          <RotateCcw size={13} strokeWidth={1.6} aria-hidden="true" />
          <span>Replay</span>
        </motion.button>
      )}
    </main>
  );
}
