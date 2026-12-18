import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { AssetFileInfo, SiteContent, SnowIntensity } from '../../types/content';
import { FocalPointPicker } from '../components/FocalPointPicker';
import { ImagePickerModal } from '../components/ImagePickerModal';

interface OpeningRevealEditorProps {
  opening: SiteContent['opening'];
  reveal: SiteContent['reveal'];
  assets: AssetFileInfo[];
  onOpeningChange: (next: SiteContent['opening']) => void;
  onRevealChange: (next: SiteContent['reveal']) => void;
}

export function OpeningRevealEditor({
  opening,
  reveal,
  assets,
  onOpeningChange,
  onRevealChange,
}: OpeningRevealEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">Opening Experience</span>
          <h2>Birthday Cake & Reveal</h2>
        </div>
      </div>

      <div className="bs-card">
        <h3>3D Cake Opening</h3>
        <label className="bs-field">
          <span>Top eyebrow</span>
          <input
            type="text"
            value={opening.eyebrow}
            onChange={(e) => onOpeningChange({ ...opening, eyebrow: e.target.value })}
          />
        </label>
        <label className="bs-field">
          <span>Introductory prompt</span>
          <input
            type="text"
            value={opening.prompt}
            onChange={(e) => onOpeningChange({ ...opening, prompt: e.target.value })}
          />
        </label>
        <div className="bs-field-grid">
          <label className="bs-field">
            <span>Blow button label</span>
            <input
              type="text"
              value={opening.buttonLabel}
              onChange={(e) => onOpeningChange({ ...opening, buttonLabel: e.target.value })}
            />
          </label>
          <label className="bs-field">
            <span>Button label after click</span>
            <input
              type="text"
              value={opening.buttonDoneLabel}
              onChange={(e) =>
                onOpeningChange({ ...opening, buttonDoneLabel: e.target.value })
              }
            />
          </label>
        </div>
        <label className="bs-field">
          <span>Message while slice reveals</span>
          <input
            type="text"
            value={opening.afterWishHint}
            onChange={(e) => onOpeningChange({ ...opening, afterWishHint: e.target.value })}
          />
        </label>

        <div className="bs-field-grid">
          <label className="bs-field">
            <span>Global snowfall intensity</span>
            <select
              value={opening.snowIntensity}
              onChange={(e) =>
                onOpeningChange({
                  ...opening,
                  snowIntensity: e.target.value as SnowIntensity,
                })
              }
            >
              <option value="normal">Normal</option>
              <option value="soft">Soft</option>
              <option value="off">Off</option>
            </select>
          </label>
          <label className="bs-toggle" style={{ alignSelf: 'end', paddingBottom: '0.55rem' }}>
            <input
              type="checkbox"
              checked={opening.showFairyLights}
              onChange={(e) =>
                onOpeningChange({ ...opening, showFairyLights: e.target.checked })
              }
            />
            <span>Show fairy lights on cake scene</span>
          </label>
        </div>
      </div>

      <div className="bs-card">
        <h3>Birthday Reveal</h3>
        <label className="bs-field">
          <span>Kicker pill</span>
          <input
            type="text"
            value={reveal.kicker}
            onChange={(e) => onRevealChange({ ...reveal, kicker: e.target.value })}
          />
        </label>
        <label className="bs-field">
          <span>Main birthday heading</span>
          <input
            type="text"
            value={reveal.headline}
            onChange={(e) => onRevealChange({ ...reveal, headline: e.target.value })}
          />
        </label>
        <label className="bs-field">
          <span>Supporting message</span>
          <textarea
            rows={3}
            value={reveal.subline}
            onChange={(e) => onRevealChange({ ...reveal, subline: e.target.value })}
          />
        </label>
        <label className="bs-field">
          <span>Scroll indicator text</span>
          <input
            type="text"
            value={reveal.scrollHint}
            onChange={(e) => onRevealChange({ ...reveal, scrollHint: e.target.value })}
          />
        </label>

        <div className="bs-image-edit-card">
          <div className="bs-image-edit-left">
            <FocalPointPicker
              src={reveal.backgroundImageSrc}
              alt={reveal.backgroundAlt}
              value={reveal.backgroundPosition}
              onChange={(pos) => onRevealChange({ ...reveal, backgroundPosition: pos })}
            />
            <button
              type="button"
              className="bs-btn bs-btn--ghost"
              onClick={() => setPickerOpen(true)}
            >
              <ImageIcon size={14} />
              <span>Change background image</span>
            </button>
          </div>
          <div className="bs-image-edit-right">
            <label className="bs-field">
              <span>Background alt text</span>
              <input
                type="text"
                value={reveal.backgroundAlt}
                onChange={(e) => onRevealChange({ ...reveal, backgroundAlt: e.target.value })}
              />
            </label>
            <label className="bs-toggle">
              <input
                type="checkbox"
                checked={reveal.showFairyLights}
                onChange={(e) =>
                  onRevealChange({ ...reveal, showFairyLights: e.target.checked })
                }
              />
              <span>Show fairy lights on reveal</span>
            </label>
          </div>
        </div>
      </div>

      <ImagePickerModal
        open={pickerOpen}
        assets={assets}
        selectedSrc={reveal.backgroundImageSrc}
        title="Choose reveal background image"
        onSelect={(asset) =>
          onRevealChange({
            ...reveal,
            backgroundImageSrc: asset.src,
            backgroundAlt: asset.filename,
          })
        }
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
