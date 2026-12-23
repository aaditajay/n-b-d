import type { SiteSection } from '../../types/content';
import { FairyLights } from '../christmas/FairyLights';
import { HangingPhotoFrame } from '../wonderland/HangingPhotoFrame';
import { BlockRenderer } from './BlockRenderer';
import { RevealBlock } from './RevealBlock';

interface ScrapbookSectionProps {
  section: SiteSection;
}

export function ScrapbookSection({ section }: ScrapbookSectionProps) {
  return (
    <section
      id={section.id}
      className={`xmas-section scrapbook-section theme-${section.themePreset}`}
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

        <div className="scrapbook-header">
          <RevealBlock>
            <h2 className="xmas-heading">{section.heading}</h2>
          </RevealBlock>
          {section.lead && (
            <RevealBlock delay={0.1}>
              <p className="scrapbook-intro">{section.lead}</p>
            </RevealBlock>
          )}
          {section.blocks.length > 0 && (
            <BlockRenderer blocks={section.blocks} className="scrapbook-prose" />
          )}
        </div>

        {/* Wall of Memories Clothesline with wooden clips & fairy cord */}
        {section.images.length > 0 && (
          <div className="scrapbook-clothesline">
            <svg className="scrapbook-wire-svg" viewBox="0 0 1200 54" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M0 10 Q300 52 600 18 Q900 52 1200 10"
                stroke="#8f1d3a"
                strokeWidth="2"
                strokeOpacity="0.45"
                fill="none"
              />
              {[180, 420, 780, 1020].map((x, idx) => (
                <circle
                  key={x}
                  cx={x}
                  cy={idx % 2 === 0 ? 30 : 32}
                  r="4.5"
                  fill={idx % 2 === 0 ? '#ffe5a3' : '#ffbfd2'}
                  className="wl-tree-light"
                  style={{ animationDelay: `${idx * 0.45}s` }}
                />
              ))}
            </svg>

            <div className="polaroid-grid">
              {section.images.map((photo, idx) => (
                <HangingPhotoFrame
                  key={photo.id}
                  src={photo.src}
                  alt={photo.alt}
                  focalPoint={photo.focalPoint}
                  variant="clip"
                  caption={photo.caption}
                  sticker={photo.sticker}
                  tilt={photo.tilt ?? (idx % 2 === 0 ? '-2.2deg' : '2.2deg')}
                  swingDelay={idx * 0.6}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
