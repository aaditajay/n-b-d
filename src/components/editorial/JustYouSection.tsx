import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { HangingPhotoFrame } from '../wonderland/HangingPhotoFrame';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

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
      {section.showDecorations && (
        <>
          <div className="just-you__glow" aria-hidden="true" />
          <img
            src="/illustrations/christmas-tree.jpg"
            alt=""
            className="just-you-tree-wrap wl-illus-tree wl-mask-soft"
            loading="lazy"
            aria-hidden="true"
          />
        </>
      )}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
          </RevealBlock>
        )}

        <div className={`just-you__grid ${isReversed ? 'is-reversed' : ''}`}>
          {img && (
            <div className="just-you__media">
              <HangingPhotoFrame
                src={img.src}
                alt={img.alt}
                focalPoint={img.focalPoint}
                variant="vintage"
                caption={section.floatingNote}
                swingDelay={0.3}
              />
            </div>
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
