import { useState } from 'react';
import { ExternalLink, Monitor, Smartphone } from 'lucide-react';
import type { SiteContent } from '../../types/content';
import { BirthdayReveal } from '../../components/reveal/BirthdayReveal';
import { SectionRenderer } from '../../components/editorial/SectionRenderer';
import { FinalPageSection } from '../../components/editorial/FinalPageSection';
import { MotionConfig } from 'framer-motion';

interface LivePreviewPaneProps {
  content: SiteContent;
  focusSectionId?: string | null;
}

export function LivePreviewPane({ content, focusSectionId }: LivePreviewPaneProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  const scrollToFocus = () => {
    if (!focusSectionId) return;
    const container = document.getElementById('bs-preview-scroller');
    const target = container?.querySelector(`#${CSS.escape(focusSectionId)}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bs-preview-pane">
      <div className="bs-preview-bar">
        <div className="bs-preview-devices">
          <button
            type="button"
            className={`bs-seg-btn ${device === 'desktop' ? 'is-active' : ''}`}
            onClick={() => setDevice('desktop')}
            aria-label="Desktop preview"
          >
            <Monitor size={14} />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            className={`bs-seg-btn ${device === 'mobile' ? 'is-active' : ''}`}
            onClick={() => setDevice('mobile')}
            aria-label="Mobile preview"
          >
            <Smartphone size={14} />
            <span>Mobile</span>
          </button>
        </div>

        <div className="bs-preview-actions">
          {focusSectionId && (
            <button type="button" className="bs-link-btn" onClick={scrollToFocus}>
              Jump to section
            </button>
          )}
          <a
            href="/?preview=draft&skipCake=1"
            target="_blank"
            rel="noreferrer"
            className="bs-link-btn"
          >
            <ExternalLink size={13} />
            <span>Full preview</span>
          </a>
        </div>
      </div>

      <div className="bs-preview-viewport-wrap">
        <div
          id="bs-preview-scroller"
          className={`bs-preview-frame ${device === 'mobile' ? 'is-mobile' : ''}`}
        >
          <MotionConfig reducedMotion="always">
            <div className="bs-preview-inner">
              <BirthdayReveal
                reveal={content.reveal}
                visible={true}
                onScrollToMagazine={() => {}}
                reducedMotion={true}
              />
              <div className="magazine-surface">
                {content.sections.map((section) => (
                  <SectionRenderer key={section.id} section={section} />
                ))}
                <FinalPageSection finalPage={content.finalPage} />
              </div>
            </div>
          </MotionConfig>
        </div>
      </div>
    </div>
  );
}
