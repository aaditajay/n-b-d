import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { AssetFileInfo, SiteContent } from '../../types/content';
import { FocalPointPicker } from '../components/FocalPointPicker';
import { ImagePickerModal } from '../components/ImagePickerModal';

interface FinalPageEditorProps {
  finalPage: SiteContent['finalPage'];
  assets: AssetFileInfo[];
  onChange: (next: SiteContent['finalPage']) => void;
}

export function FinalPageEditor({ finalPage, assets, onChange }: FinalPageEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">The Closing Destination</span>
          <h2>Final Page</h2>
        </div>
      </div>

      <div className="bs-card">
        <label className="bs-field">
          <span>Final birthday wish (above the closing line)</span>
          <textarea
            rows={3}
            value={finalPage.wish}
            onChange={(e) => onChange({ ...finalPage, wish: e.target.value })}
          />
        </label>

        <label className="bs-field">
          <span>Final visible line of the entire website</span>
          <input
            type="text"
            value={finalPage.finalLine}
            onChange={(e) => onChange({ ...finalPage, finalLine: e.target.value })}
          />
          <small className="bs-muted">
            Always rendered as the very last line of the experience — nothing appears below it.
          </small>
        </label>

        <label className="bs-toggle">
          <input
            type="checkbox"
            checked={finalPage.showArchFrame !== false}
            onChange={(e) => onChange({ ...finalPage, showArchFrame: e.target.checked })}
          />
          <span>Use arched portrait frame</span>
        </label>
      </div>

      <div className="bs-card">
        <div className="bs-card__head">
          <h3>Closing Portrait</h3>
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => setPickerOpen(true)}
          >
            <ImageIcon size={14} />
            <span>Change photo</span>
          </button>
        </div>

        <div className="bs-image-edit-card">
          <div className="bs-image-edit-left">
            <FocalPointPicker
              src={finalPage.photo.src}
              alt={finalPage.photo.alt}
              value={finalPage.photo.focalPoint}
              onChange={(focalPoint) =>
                onChange({ ...finalPage, photo: { ...finalPage.photo, focalPoint } })
              }
            />
          </div>
          <div className="bs-image-edit-right">
            <label className="bs-field">
              <span>Alt text</span>
              <input
                type="text"
                value={finalPage.photo.alt}
                onChange={(e) =>
                  onChange({
                    ...finalPage,
                    photo: { ...finalPage.photo, alt: e.target.value },
                  })
                }
              />
            </label>
          </div>
        </div>
      </div>

      <ImagePickerModal
        open={pickerOpen}
        assets={assets}
        selectedSrc={finalPage.photo.src}
        title="Choose closing portrait"
        onSelect={(asset) =>
          onChange({
            ...finalPage,
            photo: { ...finalPage.photo, src: asset.src, alt: asset.filename },
          })
        }
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
