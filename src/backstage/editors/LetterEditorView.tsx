import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { AssetFileInfo, SiteSection } from '../../types/content';
import { RichTextEditor } from '../components/RichTextEditor';
import { FocalPointPicker } from '../components/FocalPointPicker';
import { ImagePickerModal } from '../components/ImagePickerModal';

interface LetterEditorViewProps {
  section: SiteSection;
  assets: AssetFileInfo[];
  onChange: (updated: SiteSection) => void;
}

export function LetterEditorView({ section, assets, onChange }: LetterEditorViewProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const letter = section.letter ?? {
    salutation: 'Hey Kalyani,',
    richHtml: '<p>Write your letter here…</p>',
    closing: 'Always yours,',
    signature: 'with all my love',
    alignment: 'left' as const,
  };
  const img = section.images[0];

  const patchLetter = (partial: Partial<typeof letter>) =>
    onChange({ ...section, letter: { ...letter, ...partial } });

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">Rich Text Editor · Section: {section.name}</span>
          <h2>Birthday Letter</h2>
        </div>
      </div>

      <div className="bs-card">
        <div className="bs-field-grid">
          <label className="bs-field">
            <span>Heading</span>
            <input
              type="text"
              value={section.heading}
              onChange={(e) => onChange({ ...section, heading: e.target.value })}
            />
          </label>
          <label className="bs-field">
            <span>Salutation</span>
            <input
              type="text"
              value={letter.salutation}
              onChange={(e) => patchLetter({ salutation: e.target.value })}
            />
          </label>
        </div>

        <div className="bs-field">
          <span>Letter body (supports bold, italic, quotes & alignment)</span>
          <RichTextEditor
            value={letter.richHtml}
            alignment={letter.alignment}
            onChange={(richHtml) => patchLetter({ richHtml })}
            onAlignmentChange={(alignment) => patchLetter({ alignment })}
          />
        </div>

        <div className="bs-field-grid">
          <label className="bs-field">
            <span>Closing phrase</span>
            <input
              type="text"
              value={letter.closing}
              onChange={(e) => patchLetter({ closing: e.target.value })}
            />
          </label>
          <label className="bs-field">
            <span>Handwritten signature</span>
            <input
              type="text"
              value={letter.signature}
              onChange={(e) => patchLetter({ signature: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="bs-card">
        <div className="bs-card__head">
          <h3>Companion Photograph</h3>
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => setPickerOpen(true)}
          >
            <ImageIcon size={14} />
            <span>{img ? 'Change photo' : 'Choose photo'}</span>
          </button>
        </div>

        {img ? (
          <div className="bs-image-edit-card">
            <div className="bs-image-edit-left">
              <FocalPointPicker
                src={img.src}
                alt={img.alt}
                value={img.focalPoint}
                onChange={(focalPoint) =>
                  onChange({ ...section, images: [{ ...img, focalPoint }] })
                }
              />
            </div>
            <div className="bs-image-edit-right">
              <label className="bs-field">
                <span>Caption (optional)</span>
                <input
                  type="text"
                  value={img.caption ?? ''}
                  onChange={(e) =>
                    onChange({ ...section, images: [{ ...img, caption: e.target.value }] })
                  }
                />
              </label>
              <label className="bs-field">
                <span>Alt text</span>
                <input
                  type="text"
                  value={img.alt}
                  onChange={(e) =>
                    onChange({ ...section, images: [{ ...img, alt: e.target.value }] })
                  }
                />
              </label>
              <button
                type="button"
                className="bs-btn bs-btn--danger"
                onClick={() => onChange({ ...section, images: [] })}
              >
                Remove from letter
              </button>
            </div>
          </div>
        ) : (
          <p className="bs-empty-hint">No photo attached to the letter right now.</p>
        )}
      </div>

      <ImagePickerModal
        open={pickerOpen}
        assets={assets}
        selectedSrc={img?.src}
        title="Choose letter photograph"
        onSelect={(asset) =>
          onChange({
            ...section,
            images: [
              {
                id: img?.id ?? `letter-img-${Date.now()}`,
                src: asset.src,
                alt: img?.alt ?? asset.filename,
                caption: img?.caption ?? '',
                focalPoint: img?.focalPoint ?? '50% 36%',
              },
            ],
          })
        }
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
