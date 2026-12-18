import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { BlockRenderer } from './BlockRenderer';
import { PhotoMaskReveal, RevealBlock } from './RevealBlock';

const DARK_THEMES = new Set(['burgundy', 'pine', 'cherry', 'midnight', 'plum']);

interface CustomSectionProps {
  section: SiteSection;
}

export function CustomSection({ section }: CustomSectionProps) {
  const isLightText = DARK_THEMES.has(section.themePreset);
  const hasImages = section.images.length > 0;
  const isReversed = section.layoutPreset === 'reversed';
  const isCentered = section.layoutPreset === 'centered' || !hasImages;

  return (
    <section
      id={section.id}
      className={`xmas-section theme-${section.themePreset} custom-section`}
      data-accent={section.accentColor}
      aria-label={section.heading || section.name}
    >
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className={`kicker-row ${isLightText ? 'kicker-row--light' : ''}`}>
            <span className={`kicker-pill ${isLightText ? '' : 'kicker-pill--rose'}`}>
              {section.kicker}
            </span>
            <span
              className={`kicker-rule ${isLightText ? '' : 'kicker-rule--rose'}`}
              aria-hidden="true"
            />
          </RevealBlock>
        )}

        <div
          className={`custom-section__grid ${
            isCentered ? 'is-centered' : isReversed ? 'is-reversed' : ''
          }`}
        >
          <div className="custom-section__copy">
            {section.heading && (
              <RevealBlock>
                <h2
                  className={`xmas-heading ${isLightText ? 'xmas-heading--light' : ''}`}
                >
                  {section.heading}
                </h2>
              </RevealBlock>
            )}

            {section.lead && (
              <RevealBlock delay={0.1}>
                <p
                  className={`custom-section__lead ${
                    isLightText ? 'is-light' : ''
                  }`}
                >
                  {section.lead}
                </p>
              </RevealBlock>
            )}

            <BlockRenderer
              blocks={section.blocks}
              light={isLightText}
              className={`custom-section__prose ${isLightText ? 'is-light' : ''}`}
            />
          </div>

          {hasImages && (
            <div className="custom-section__media">
              {section.images.map((img, i) => (
                <PhotoMaskReveal key={img.id} delay={0.1 + i * 0.08}>
                  <figure className="custom-section__figure">
                    <img
                      src={img.src}
                      alt={img.alt}
                      style={{ objectPosition: img.focalPoint || '50% 30%' }}
                      className="editorial-img"
                      loading="lazy"
                    />
                    {img.caption && (
                      <figcaption
                        className={`glass-surface ${
                          isLightText ? 'glass-burgundy' : 'glass-crystal'
                        } custom-section__caption ${isLightText ? 'is-light' : ''}`}
                      >
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                </PhotoMaskReveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
