import { motion } from 'framer-motion';
import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface ScrapbookSectionProps {
  section: SiteSection;
}

export function ScrapbookSection({ section }: ScrapbookSectionProps) {
  return (
    <section
      id={section.id}
      className={`xmas-section scrapbook-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row">
            <span className="kicker-pill kicker-pill--rose">{section.kicker}</span>
            <span className="kicker-rule kicker-rule--rose" aria-hidden="true" />
          </RevealBlock>
        )}

        <div className="scrapbook-header">
          <RevealBlock>
            <h2 className="xmas-heading">{section.heading}</h2>
          </RevealBlock>
          {section.lead && (
            <RevealBlock delay={0.1}>
              <p className="scrapbook-intro">{section.lead}</p>
            </RevealBlock>
          )}
        </div>

        {section.images.length > 0 && (
          <div className="polaroid-grid">
            {section.images.map((photo, idx) => {
              const tiltStr = photo.tilt ?? (idx % 2 === 0 ? '-2deg' : '2deg');
              return (
                <motion.figure
                  key={photo.id}
                  className="polaroid-card"
                  style={{ '--tilt': tiltStr } as React.CSSProperties}
                  initial={{ opacity: 0, y: 34, rotate: idx % 2 === 0 ? -4 : 4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: parseFloat(tiltStr) || 0 }}
                  whileHover={{ rotate: 0, y: -8, scale: 1.02 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{ duration: 0.75, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  {section.showDecorations && <span className="polaroid-tape" aria-hidden="true" />}

                  <div className="polaroid-photo-wrap">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      style={{ objectPosition: photo.focalPoint || '50% 30%' }}
                      className="editorial-img"
                      loading="lazy"
                    />
                  </div>

                  {section.showDecorations && photo.sticker && (
                    <span className="glass-surface glass-crystal polaroid-sticker">
                      {photo.sticker}
                    </span>
                  )}

                  {photo.caption && (
                    <figcaption className="polaroid-caption">
                      <p>{photo.caption}</p>
                    </figcaption>
                  )}
                </motion.figure>
              );
            })}
          </div>
        )}

        {section.blocks.length > 0 && (
          <BlockRenderer blocks={section.blocks} className="section-extra-blocks" />
        )}
      </div>
    </section>
  );
}
