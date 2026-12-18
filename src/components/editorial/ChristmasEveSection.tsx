import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { SnowGlobe } from '../christmas/SnowGlobe';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface ChristmasEveSectionProps {
  section: SiteSection;
}

export function ChristmasEveSection({ section }: ChristmasEveSectionProps) {
  const globe = section.snowGlobe;
  const showGlobe = globe && globe.enabled;

  return (
    <section
      id={section.id}
      className={`xmas-section eve-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}
      {section.showDecorations && <div className="eve-section__glow" aria-hidden="true" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill kicker-pill--gold">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
          </RevealBlock>
        )}

        <div className={`eve-grid ${showGlobe ? '' : 'is-single'}`}>
          <div className="eve-copy">
            <RevealBlock>
              <h2 className="xmas-heading xmas-heading--light">{section.heading}</h2>
            </RevealBlock>
            <BlockRenderer blocks={section.blocks} light className="eve-prose" />
          </div>

          {showGlobe && (
            <RevealBlock className="eve-globe-col" delay={0.18}>
              <SnowGlobe
                hint={globe.hint}
                shakeLabel={globe.shakeLabel}
                message={globe.message}
              />
            </RevealBlock>
          )}
        </div>
      </div>
    </section>
  );
}
