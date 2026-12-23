import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { SiteContent } from '../../types/content';
import { SantaSleighSky } from '../wonderland/SantaSleighSky';
import { HangingPhotoFrame } from '../wonderland/HangingPhotoFrame';
import { SparkleBurst } from '../wonderland/SparkleBurst';
import { LivingChristmasTree } from '../wonderland/LivingChristmasTree';
import { RevealBlock } from './RevealBlock';

interface FinalPageSectionProps {
  finalPage: SiteContent['finalPage'];
  onBiggerSurprise?: () => void;
}

/**
 * The final birthday moment ending with "I Love You Kalyani!",
 * followed immediately by the subtle invitation to the cinematic /bigger-surprise reveal.
 */
export function FinalPageSection({ finalPage, onBiggerSurprise }: FinalPageSectionProps) {
  const [burstKey, setBurstKey] = useState(0);

  return (
    <section id="final-page" className="final-moment" aria-label="The Final Moment">
      <div className="final-moment__glow" aria-hidden="true" />
      <SantaSleighSky showMoon showSanta={false} />
      <div className="wl-village-banner is-finale" aria-hidden="true">
        <img src="/illustrations/snowy-village.jpg" alt="" loading="lazy" />
      </div>
      <LivingChristmasTree className="final-wl-tree final-wl-tree--left" />
      <LivingChristmasTree className="final-wl-tree final-wl-tree--right" />

      <div className="final-moment__shell">
        <SparkleBurst triggerKey={burstKey} count={30} />

        {finalPage.photo?.src && (
          <div className="final-moment__arch-wrap">
            {finalPage.showArchFrame === false ? (
              <div className="final-moment__arch is-rect">
                <img
                  src={finalPage.photo.src}
                  alt={finalPage.photo.alt}
                  style={{ objectPosition: finalPage.photo.focalPoint || '50% 26%' }}
                  className="final-moment__img"
                  loading="lazy"
                />
              </div>
            ) : (
              <HangingPhotoFrame
                src={finalPage.photo.src}
                alt={finalPage.photo.alt}
                focalPoint={finalPage.photo.focalPoint || '50% 26%'}
                variant="ornament"
              />
            )}
          </div>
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
          onViewportEnter={() => setBurstKey((k) => (k === 0 ? 1 : k))}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.25, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          {finalPage.finalLine}
        </motion.h2>

        {onBiggerSurprise && (
          <motion.div
            className="bigger-surprise-invite"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.1, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="bigger-surprise-invite__sub">Thought that was the end? Not quite.</p>
            <button
              type="button"
              className="bigger-surprise-invite__btn"
              onClick={onBiggerSurprise}
            >
              <span className="bigger-surprise-invite__glow" aria-hidden="true" />
              <Sparkles size={15} strokeWidth={1.7} aria-hidden="true" />
              <span>WAIT... THERE&apos;S A BIGGER SURPRISE</span>
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
