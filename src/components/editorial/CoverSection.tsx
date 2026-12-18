import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { PineGarlandFrame } from '../wonderland/PineGarlandFrame';
import { HangingPhotoFrame } from '../wonderland/HangingPhotoFrame';
import { CandyCaneDoodle, HollySprig } from '../wonderland/WonderlandIcons';
import { SwingingEdgeBulbs } from '../wonderland/SwingingEdgeBulbs';
import { AmbientBokeh } from '../wonderland/AmbientBokeh';
import { SnowDriftDivider } from '../wonderland/SnowDriftDivider';
import { RevealBlock } from './RevealBlock';

interface CoverSectionProps {
  section: SiteSection;
}

export function CoverSection({ section }: CoverSectionProps) {
  const meta = section.coverMeta;
  const heroImg = section.images[0];
  const isReversed = section.layoutPreset === 'reversed';

  return (
    <section
      id={section.id}
      className={`xmas-section cover-blush theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showDecorations && (
        <>
          <PineGarlandFrame tone="light" showBows />
          <SwingingEdgeBulbs tone="rose" />
          <AmbientBokeh />
        </>
      )}
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}

      <div className="section-inner cover-blush__inner">
        <RevealBlock className="cover-blush__meta">
          {meta?.editionBadge && (
            <span className="glass-surface glass-crystal cover-pill">
              <Sparkles size={12} strokeWidth={1.6} aria-hidden="true" />
              {meta.editionBadge}
            </span>
          )}
          {meta?.dateLabel && <span className="cover-blush__date">{meta.dateLabel}</span>}
        </RevealBlock>

        <motion.div
          className="cover-blush__masthead-wrap"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="cover-blush__masthead">{section.heading}</h2>
          {(meta?.subline || section.lead) && (
            <p className="cover-blush__subline">{meta?.subline || section.lead}</p>
          )}
        </motion.div>

        <div className={`cover-blush__grid ${isReversed ? 'is-reversed' : ''}`}>
          <RevealBlock className="cover-blush__lines" delay={0.14}>
            {meta?.tagline && <p className="cover-blush__tagline">{meta.tagline}</p>}
            {section.showDecorations && <div className="candy-divider" aria-hidden="true" />}
            {meta?.coverLines && meta.coverLines.length > 0 && (
              <ul className="cover-blush__list">
                {meta.coverLines.map((item) => (
                  <li key={item.id} className="glass-surface glass-pink cover-line-pill">
                    <span className="cover-line-pill__num">{item.index}</span>
                    <span className="cover-line-pill__text">{item.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </RevealBlock>

          {heroImg && (
            <div className="cover-blush__photo-wrap">
              {section.showDecorations && <CandyCaneDoodle className="cover-side-candy" />}
              <HangingPhotoFrame
                src={heroImg.src}
                alt={heroImg.alt}
                focalPoint={heroImg.focalPoint}
                variant="wreath"
                caption={heroImg.caption}
              />
              {section.showDecorations && <HollySprig className="cover-side-holly" />}
              {section.showDecorations && meta?.stamp && (
                <span className="handwritten-stamp cover-blush__stamp" aria-hidden="true">
                  {meta.stamp}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <SnowDriftDivider color="rgba(79, 16, 36, 0.2)" />
    </section>
  );
}
