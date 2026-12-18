import { useState } from 'react';
import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { InteractiveOrnaments } from '../christmas/InteractiveOrnaments';
import { PineGarlandFrame } from '../wonderland/PineGarlandFrame';
import { BulbToggleSwitch } from '../wonderland/WonderlandIcons';
import { SwingingEdgeBulbs } from '../wonderland/SwingingEdgeBulbs';
import { AmbientBokeh } from '../wonderland/AmbientBokeh';
import { SnowDriftDivider } from '../wonderland/SnowDriftDivider';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface WishesSectionProps {
  section: SiteSection;
}

export function WishesSection({ section }: WishesSectionProps) {
  const [lightsOn, setLightsOn] = useState(true);
  const ornaments = section.ornaments;
  const showOrnaments = ornaments && ornaments.enabled && ornaments.items.length > 0;

  return (
    <section
      id={section.id}
      className={`xmas-section cherry-wishes-section theme-${section.themePreset} ${
        lightsOn ? '' : 'is-lights-dim'
      }`}
      aria-label={section.name}
    >
      {section.showDecorations && (
        <>
          <PineGarlandFrame tone="dark" showBows />
          <SwingingEdgeBulbs tone="gold" />
          <AmbientBokeh />
        </>
      )}
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}
      {section.showDecorations && <div className="cherry-wishes__glow" aria-hidden="true" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
            <BulbToggleSwitch lightsOn={lightsOn} onToggle={() => setLightsOn((v) => !v)} />
          </RevealBlock>
        )}

        <div className={`cherry-wishes__grid ${showOrnaments ? '' : 'is-single'}`}>
          <div className="cherry-wishes__copy">
            <RevealBlock>
              <h2 className="xmas-heading xmas-heading--light">{section.heading}</h2>
            </RevealBlock>
            {section.lead && (
              <RevealBlock delay={0.1}>
                <p className="cherry-wishes__intro">{section.lead}</p>
              </RevealBlock>
            )}
            <BlockRenderer blocks={section.blocks} light className="cherry-wishes__prose" />
          </div>

          {showOrnaments && (
            <RevealBlock className="cherry-wishes__ornaments" delay={0.2}>
              {section.showDecorations && (
                <div className="cherry-ornaments-medallion">
                  <img
                    src="/illustrations/vintage-ornaments.jpg"
                    alt="Illustrated vintage blush, gold, and ruby glass Christmas ornaments"
                    className="cherry-ornaments-sharp"
                    loading="lazy"
                  />
                </div>
              )}
              <InteractiveOrnaments hint={ornaments.hint} items={ornaments.items} />
            </RevealBlock>
          )}
        </div>
      </div>
      <SnowDriftDivider color="rgba(32, 14, 27, 0.45)" />
    </section>
  );
}
