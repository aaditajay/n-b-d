import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { BlockRenderer } from './BlockRenderer';
import { PhotoMaskReveal, RevealBlock } from './RevealBlock';

interface NoticesSectionProps {
  section: SiteSection;
}

export function NoticesSection({ section }: NoticesSectionProps) {
  const img = section.images[0];
  const cards = section.noticeCards ?? [];
  const isReversed = section.layoutPreset === 'reversed';

  return (
    <section
      id={section.id}
      className={`xmas-section notices-section theme-${section.themePreset}`}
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

        <div className="notices-header">
          <RevealBlock>
            <h2 className="xmas-heading">{section.heading}</h2>
          </RevealBlock>
          {section.lead && (
            <RevealBlock delay={0.12}>
              <p className="notices-intro">{section.lead}</p>
            </RevealBlock>
          )}
        </div>

        <div className={`notices-layout ${isReversed ? 'is-reversed' : ''}`}>
          {img && (
            <PhotoMaskReveal className="notices-media">
              <figure className="notices-figure">
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{ objectPosition: img.focalPoint || '50% 30%' }}
                  className="editorial-img"
                  loading="lazy"
                />
                {img.caption && (
                  <figcaption className="glass-surface glass-crystal notices-caption">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            </PhotoMaskReveal>
          )}

          <div>
            {cards.length > 0 && (
              <div className="notices-cards">
                {cards.map((card, idx) => (
                  <RevealBlock
                    key={card.id}
                    className="glass-surface glass-pink notice-card"
                    delay={idx * 0.06}
                    y={20}
                  >
                    {card.tag && <span className="notice-card__tag">{card.tag}</span>}
                    <h3 className="notice-card__title">{card.title}</h3>
                    <p className="notice-card__body">{card.body}</p>
                  </RevealBlock>
                ))}
              </div>
            )}

            {section.blocks.length > 0 && (
              <BlockRenderer blocks={section.blocks} className="section-extra-blocks" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
