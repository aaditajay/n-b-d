import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { InteractiveGiftBox } from '../christmas/InteractiveGiftBox';
import { PineGarlandFrame } from '../wonderland/PineGarlandFrame';
import { AmbientBokeh } from '../wonderland/AmbientBokeh';
import { SnowDriftDivider } from '../wonderland/SnowDriftDivider';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface InsecuritiesSectionProps {
  section: SiteSection;
}

export function InsecuritiesSection({ section }: InsecuritiesSectionProps) {
  const gift = section.giftBox;
  const showGift = gift && gift.enabled;

  return (
    <section
      id={section.id}
      className={`xmas-section pine-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showDecorations && (
        <>
          <PineGarlandFrame tone="dark" showBows />
          <AmbientBokeh />
        </>
      )}
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}
      {section.showDecorations && <div className="pine-section__glow" aria-hidden="true" />}

      <div className="section-inner pine-section__inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill kicker-pill--pine">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
          </RevealBlock>
        )}

        <div className={`pine-grid ${showGift ? '' : 'is-single'}`}>
          <div className="pine-copy">
            <RevealBlock>
              <h2 className="xmas-heading xmas-heading--light">{section.heading}</h2>
            </RevealBlock>

            {section.lead && (
              <RevealBlock delay={0.12}>
                <p className="pine-lead">{section.lead}</p>
              </RevealBlock>
            )}

            <BlockRenderer blocks={section.blocks} light className="pine-prose" />
          </div>

          {showGift && (
            <RevealBlock className="pine-gift-col" delay={0.2}>
              <InteractiveGiftBox
                label={gift.label}
                openLabel={gift.openLabel}
                closeLabel={gift.closeLabel}
                noteTitle={gift.noteTitle}
                noteBody={gift.noteBody}
              />
              {section.showDecorations && (
                <div className="pine-gifts-frame">
                  <img
                    src="/illustrations/gift-cluster.jpg"
                    alt="Illustrated wrapped Christmas gifts with satin bows and holly"
                    className="pine-gifts-sharp"
                    loading="lazy"
                  />
                </div>
              )}
            </RevealBlock>
          )}
        </div>
      </div>
      <SnowDriftDivider color="rgba(252, 229, 235, 0.16)" />
    </section>
  );
}
