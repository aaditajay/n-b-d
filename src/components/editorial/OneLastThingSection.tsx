import type { SiteSection } from '../../types/content';
import { sanitizeRichHtml } from '../../utils/sanitize';
import { FairyLights } from '../christmas/FairyLights';
import { PhotoMaskReveal, RevealBlock } from './RevealBlock';

interface OneLastThingSectionProps {
  section: SiteSection;
}

export function OneLastThingSection({ section }: OneLastThingSectionProps) {
  const letter = section.letter;
  const img = section.images[0];
  const isReversed = section.layoutPreset === 'reversed';
  const safeHtml = sanitizeRichHtml(letter?.richHtml ?? '');

  return (
    <section
      id={section.id}
      className={`xmas-section last-letter-section theme-${section.themePreset}`}
      aria-label={section.name}
    >
      {section.showFairyLights && <FairyLights className="section-fairy-lights" />}
      {section.showDecorations && <div className="last-letter__glow" aria-hidden="true" />}

      <div className="section-inner">
        {section.kicker && (
          <RevealBlock className="kicker-row kicker-row--light">
            <span className="kicker-pill">{section.kicker}</span>
            <span className="kicker-rule" aria-hidden="true" />
          </RevealBlock>
        )}

        <div
          className={`last-letter__grid ${
            !img ? 'is-single' : isReversed ? 'is-reversed' : ''
          }`}
        >
          <RevealBlock className="glass-surface glass-burgundy last-letter__card" delay={0.1}>
            <h2 className="xmas-heading xmas-heading--light last-letter__heading">
              {section.heading}
            </h2>

            {letter?.salutation && (
              <p
                className="last-letter__salutation"
                style={{ textAlign: letter.alignment || 'left' }}
              >
                {letter.salutation}
              </p>
            )}

            <div
              className="last-letter__prose last-letter__rich"
              style={{ textAlign: letter?.alignment || 'left' }}
              dangerouslySetInnerHTML={{ __html: safeHtml }}
            />

            {(letter?.closing || letter?.signature) && (
              <div
                className="last-letter__signoff"
                style={{
                  alignItems:
                    letter.alignment === 'center'
                      ? 'center'
                      : letter.alignment === 'right'
                      ? 'flex-end'
                      : 'flex-start',
                }}
              >
                {letter.closing && (
                  <span className="last-letter__closing">{letter.closing}</span>
                )}
                {letter.signature && (
                  <span className="last-letter__signature">{letter.signature}</span>
                )}
              </div>
            )}
          </RevealBlock>

          {img && (
            <PhotoMaskReveal className="last-letter__media" delay={0.2}>
              <figure className="last-letter__figure">
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{ objectPosition: img.focalPoint || '50% 36%' }}
                  className="editorial-img"
                  loading="lazy"
                />
                {img.caption && (
                  <figcaption className="glass-surface glass-burgundy last-letter__caption">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            </PhotoMaskReveal>
          )}
        </div>
      </div>
    </section>
  );
}
