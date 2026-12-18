import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { BlockRenderer } from './BlockRenderer';
import { PhotoMaskReveal, RevealBlock } from './RevealBlock';

interface JustYouSectionProps {
  section: SiteSection;
}

export function JustYouSection({ section }: JustYouSectionProps) {
  const img = section.images[0];
  const isReversed = section.layoutPreset === 'reversed';

  return (
    <section
      id={section.id}
      className={`xmas-section just-you-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}
      {section.showDecorations && <div className="just-you__glow" aria-hidden="true" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
          </RevealBlock>
        )}

        <div className={`just-you__grid ${isReversed ? 'is-reversed' : ''}`}>
          {img && (
            <PhotoMaskReveal className="just-you__media">
              <figure className="just-you__figure">
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{ objectPosition: img.focalPoint || '50% 24%' }}
                  className="editorial-img"
                  loading="lazy"
                />
              </figure>
              {section.showDecorations && section.floatingNote && (
                <div className="glass-surface glass-burgundy just-you__floating-note">
                  <span className="handwritten-note">{section.floatingNote}</span>
                </div>
              )}
            </PhotoMaskReveal>
          )}

          <div className="just-you__copy">
            <RevealBlock>
              <h2 className="xmas-heading xmas-heading--light">{section.heading}</h2>
            </RevealBlock>

            {section.lead && (
              <RevealBlock delay={0.12}>
                <p className="just-you__lead">{section.lead}</p>
              </RevealBlock>
            )}

            <BlockRenderer blocks={section.blocks} light className="just-you__prose" />
          </div>
        </div>
      </div>
    </section>
  );
}
