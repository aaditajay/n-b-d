import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { SiteContent } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';

interface BirthdayRevealProps {
  reveal: SiteContent['reveal'];
  visible: boolean;
  onScrollToMagazine: () => void;
  reducedMotion: boolean;
}

export function BirthdayReveal({
  reveal,
  visible,
  onScrollToMagazine,
  reducedMotion,
}: BirthdayRevealProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], reducedMotion ? [1, 1] : [1.03, 1.13]);
  const bgY = useTransform(scrollYProgress, [0, 1], reducedMotion ? ['0%', '0%'] : ['0%', '14%']);
  const textY = useTransform(scrollYProgress, [0, 1], reducedMotion ? ['0%', '0%'] : ['0%', '-18%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="birthday-reveal"
      className="birthday-reveal"
      aria-label="Birthday Reveal"
    >
      <motion.div className="birthday-reveal__media" style={{ scale: bgScale, y: bgY }}>
        <img
          src={reveal.backgroundImageSrc}
          alt={reveal.backgroundAlt}
          style={{ objectPosition: reveal.backgroundPosition || '50% 34%' }}
          className="birthday-reveal__img"
          loading="eager"
          decoding="async"
        />
      </motion.div>

      <div className="birthday-reveal__overlay" aria-hidden="true" />
      {reveal.showFairyLights && <FairyLights className="birthday-reveal__lights" />}
      <div className="birthday-reveal__edge-fade" aria-hidden="true" />

      <motion.div
        className="birthday-reveal__content"
        style={{ y: textY, opacity: contentOpacity }}
      >
        <motion.p
          className="birthday-reveal__kicker"
          initial={{ opacity: 0, y: 14 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {reveal.kicker}
        </motion.p>

        <motion.h1
          className="birthday-reveal__title"
          initial={{ opacity: 0, y: 24, letterSpacing: '0.06em' }}
          animate={
            visible
              ? { opacity: 1, y: 0, letterSpacing: '0.01em' }
              : { opacity: 0, y: 24, letterSpacing: '0.06em' }
          }
          transition={{ duration: 1.25, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {reveal.headline}
        </motion.h1>

        <motion.div
          className="birthday-reveal__rule"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={visible ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
          transition={{ duration: 1.0, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        />

        <motion.div
          className="birthday-reveal__subline"
          initial={{ opacity: 0, y: 16 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.95, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          {reveal.subline.split(/\n{2,}/).map((para, idx) => (
            <p key={idx} className="birthday-reveal__subline-p">
              {para}
            </p>
          ))}
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        className="glass-btn birthday-reveal__scroll-cue"
        onClick={onScrollToMagazine}
        initial={{ opacity: 0, y: 12 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.9, delay: 1.35, ease: [0.22, 1, 0.36, 1] }}
        aria-label={reveal.scrollHint}
      >
        <span>{reveal.scrollHint}</span>
        <motion.span
          className="birthday-reveal__arrow"
          animate={reducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        >
          <ChevronDown size={18} strokeWidth={1.4} />
        </motion.span>
      </motion.button>
    </section>
  );
}
