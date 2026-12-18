import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { PhotoMaskReveal, RevealBlock } from './RevealBlock';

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
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}

      <div className="section-inner cover-blush__inner">
        {/* Top edition ribbon bar */}
        <RevealBlock className="cover-blush__meta">
          {meta?.editionBadge && (
            <span className="glass-surface glass-crystal cover-pill">
              <Sparkles size={12} strokeWidth={1.6} aria-hidden="true" />
              {meta.editionBadge}
            </span>
          )}
          {meta?.dateLabel && <span className="cover-blush__date">{meta.dateLabel}</span>}
        </RevealBlock>

        {/* Oversized Masthead */}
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

        {/* Asymmetric Cover Composition */}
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
            <PhotoMaskReveal className="cover-blush__photo-wrap" delay={0.08}>
              <figure className="cover-blush__figure">
                <img
                  src={heroImg.src}
                  alt={heroImg.alt}
                  style={{ objectPosition: heroImg.focalPoint || '50% 28%' }}
                  className="editorial-img"
                  loading="lazy"
                />
                {heroImg.caption && (
                  <figcaption className="glass-surface glass-crystal cover-blush__caption">
                    <span>{heroImg.caption}</span>
                  </figcaption>
                )}
              </figure>
              {section.showDecorations && meta?.stamp && (
                <span className="handwritten-stamp cover-blush__stamp" aria-hidden="true">
                  {meta.stamp}
                </span>
              )}
            </PhotoMaskReveal>
          )}
        </div>
      </div>
    </section>
  );
}
