import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { PineGarlandFrame } from '../wonderland/PineGarlandFrame';
import { AmbientBokeh } from '../wonderland/AmbientBokeh';
import { SnowDriftDivider } from '../wonderland/SnowDriftDivider';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface PresentsSectionProps {
  section: SiteSection;
}

export function PresentsSection({ section }: PresentsSectionProps) {
  const items = section.presents?.items ?? [];
  const [openedIds, setOpenedIds] = useState<string[]>([]);

  const toggleGift = (id: string) => {
    setOpenedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id={section.id}
      className={`xmas-section presents-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showDecorations && (
        <>
          <PineGarlandFrame tone="dark" showBows />
          <AmbientBokeh />
          <div className="pine-section__glow" aria-hidden="true" />
        </>
      )}
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill kicker-pill--pine">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
          </RevealBlock>
        )}

        <div className="presents-header">
          <RevealBlock>
            <h2 className="xmas-heading xmas-heading--light">{section.heading}</h2>
          </RevealBlock>
          {section.blocks.length > 0 && (
            <BlockRenderer blocks={section.blocks} light className="presents-intro" />
          )}
          {items.length > 0 && (
            <RevealBlock delay={0.14}>
              <p className="presents-counter">
                <Sparkles size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  {openedIds.length} / {items.length} opened
                </span>
              </p>
            </RevealBlock>
          )}
        </div>

        <div className="presents-grid">
          {items.map((gift, idx) => {
            const isOpen = openedIds.includes(gift.id);
            const paragraphs = gift.body.split(/\n{2,}/);
            return (
              <RevealBlock key={gift.id} delay={idx * 0.06} className="present-slot">
                <button
                  type="button"
                  className={`present-card glass-surface ${
                    isOpen ? 'is-open glass-pink' : 'glass-burgundy'
                  } accent-${gift.accent || 'gold'}`}
                  onClick={() => toggleGift(gift.id)}
                  aria-expanded={isOpen}
                >
                  <div className="present-card__top">
                    <span className="present-card__ribbon" aria-hidden="true">
                      <Gift size={18} strokeWidth={1.6} />
                    </span>
                    <span className="present-card__label">{gift.label}</span>
                  </div>

                  <h3 className="present-card__title">{gift.title}</h3>

                  <AnimatePresence initial={false} mode="wait">
                    {isOpen ? (
                      <motion.div
                        key="open"
                        className="present-card__body"
                        initial={{ opacity: 0, height: 0, y: 8 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -6 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.span
                        key="closed"
                        className="present-card__cta"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        Tap to unwrap
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </RevealBlock>
            );
          })}
        </div>
      </div>

      <SnowDriftDivider color="rgba(252, 229, 235, 0.14)" />
    </section>
  );
}
