import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { WishPresentCluster } from '../wonderland/WishPresentCluster';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface WishForYouSectionProps {
  section: SiteSection;
}

export function WishForYouSection({ section }: WishForYouSectionProps) {
  return (
    <section
      id={section.id}
      className={`xmas-section cream-letter-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}

      <div className="section-inner cream-letter__inner">
        {section.kicker && (
          <RevealBlock className="kicker-row">
            <span className="kicker-pill kicker-pill--rose">{section.kicker}</span>
            <span className="kicker-rule kicker-rule--rose" aria-hidden="true" />
          </RevealBlock>
        )}

        <RevealBlock className="cream-letter__head" delay={0.08}>
          <h2 className="xmas-heading">{section.heading}</h2>
          {section.lead && <p className="cream-letter__lead">{section.lead}</p>}
        </RevealBlock>

        <RevealBlock className="glass-surface glass-pink cream-letter__sheet" delay={0.16}>
          <BlockRenderer
            blocks={section.blocks}
            className="cream-letter__prose"
            baseDelay={0}
          />
          {section.showDecorations && <WishPresentCluster />}
        </RevealBlock>
      </div>
    </section>
  );
}
