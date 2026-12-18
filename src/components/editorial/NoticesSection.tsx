import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { HangingPhotoFrame } from '../wonderland/HangingPhotoFrame';
import { HandArrow, HollySprig } from '../wonderland/WonderlandIcons';
import { SwingingEdgeBulbs } from '../wonderland/SwingingEdgeBulbs';
import { SnowDriftDivider } from '../wonderland/SnowDriftDivider';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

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
      {section.showDecorations && <SwingingEdgeBulbs tone="rose" />}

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
          {section.showDecorations && (
            <div className="notices-doodle-row">
              <HollySprig />
              <HandArrow />
            </div>
          )}
        </div>

        <div className={`notices-layout ${isReversed ? 'is-reversed' : ''}`}>
          {img && (
            <div className="notices-media">
              <svg className="scrapbook-wire-svg" viewBox="0 0 400 54" fill="none" aria-hidden="true">
                <path
                  d="M0 10 Q200 52 400 10"
                  stroke="#9e1e3c"
                  strokeWidth="1.8"
                  strokeOpacity="0.45"
                />
              </svg>
              <HangingPhotoFrame
                src={img.src}
                alt={img.alt}
                focalPoint={img.focalPoint}
                variant="clip"
                caption={img.caption}
                sticker="kept this"
                tilt="-2.4deg"
              />
              {section.showDecorations && (
                <div className="glass-surface glass-pink wl-pinned-note">
                  <span>p.s. yes, I still smile every time I see this one.</span>
                </div>
              )}
            </div>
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
      <SnowDriftDivider color="rgba(27, 58, 46, 0.14)" />
    </section>
  );
}
