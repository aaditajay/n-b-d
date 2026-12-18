import type { SiteSection } from '../../types/content';
import { PHOTOS } from '../../data/assets';
import { FairyLights } from '../christmas/FairyLights';
import { SnowGlobe } from '../christmas/SnowGlobe';
import { SantaSleighSky } from '../wonderland/SantaSleighSky';
import { LivingChristmasTree } from '../wonderland/LivingChristmasTree';
import { SnowDriftDivider } from '../wonderland/SnowDriftDivider';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface ChristmasEveSectionProps {
  section: SiteSection;
}

export function ChristmasEveSection({ section }: ChristmasEveSectionProps) {
  const globe = section.snowGlobe;
  const showGlobe = globe && globe.enabled;
  const globePhoto = section.images[0]?.src ?? PHOTOS.hills.src;

  return (
    <section
      id={section.id}
      className={`xmas-section eve-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {/* Starry night sky, crescent moon & Santa's gilded sleigh gliding across! */}
      <SantaSleighSky showMoon showSanta />
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}
      {section.showDecorations && <div className="eve-section__glow" aria-hidden="true" />}

      {/* Panoramic Illustrated Snowy Christmas Eve Village Horizon */}
      <div className="wl-village-banner is-rich" aria-hidden="true">
        <img src="/illustrations/snowy-village.jpg" alt="" loading="lazy" />
      </div>

      <div className="section-inner" style={{ paddingBottom: 'clamp(7rem, 15vw, 13rem)' }}>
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
              <div className="eve-scene-row">
                <LivingChristmasTree className="eve-living-tree" />
                <SnowGlobe
                  hint={globe.hint}
                  shakeLabel={globe.shakeLabel}
                  message={globe.message}
                  photoSrc={globePhoto}
                  photoAlt="Kalyani smiling softly inside the Christmas Eve snow globe"
                />
              </div>
            </RevealBlock>
          )}
        </div>
      </div>
      <SnowDriftDivider color="rgba(255, 246, 241, 0.25)" />
    </section>
  );
}
