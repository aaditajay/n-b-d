import { motion } from 'framer-motion';
import type { SiteContent } from '../../types/content';
import { PhotoMaskReveal, RevealBlock } from './RevealBlock';

interface FinalPageSectionProps {
  finalPage: SiteContent['finalPage'];
}

/**
 * The final moment of the experience.
 * Strictly ends with the exact standalone visible line configured in `finalPage.finalLine`
 * (default: "I Love You Kalyani!"). Nothing appears after it.
 */
export function FinalPageSection({ finalPage }: FinalPageSectionProps) {
  return (
    <section id="final-page" className="final-moment" aria-label="The Final Moment">
      <div className="final-moment__glow" aria-hidden="true" />
      <div className="final-moment__shell">
        {finalPage.photo?.src && (
          <PhotoMaskReveal className="final-moment__arch-wrap" delay={0.08}>
            <div
              className={`final-moment__arch ${
                finalPage.showArchFrame === false ? 'is-rect' : ''
              }`}
            >
              <img
                src={finalPage.photo.src}
                alt={finalPage.photo.alt}
                style={{ objectPosition: finalPage.photo.focalPoint || '50% 26%' }}
                className="final-moment__img"
                loading="lazy"
              />
            </div>
          </PhotoMaskReveal>
        )}

        {finalPage.wish && (
          <RevealBlock className="final-moment__wish-wrap" delay={0.18}>
            <p className="final-moment__wish">{finalPage.wish}</p>
          </RevealBlock>
        )}

        <motion.div
          className="final-moment__divider"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        />

        <motion.h2
          className="final-moment__line"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.25, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          {finalPage.finalLine}
        </motion.h2>
      </div>
    </section>
  );
}
