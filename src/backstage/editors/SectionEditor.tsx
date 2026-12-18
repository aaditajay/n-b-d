import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AccentColor,
  AssetFileInfo,
  ContentBlock,
  ContentBlockType,
  ImageSlot,
  LayoutPreset,
  SiteSection,
  ThemePreset,
} from '../../types/content';
import { FocalPointPicker } from '../components/FocalPointPicker';
import { ImagePickerModal } from '../components/ImagePickerModal';

const THEME_OPTIONS: Array<{ value: ThemePreset; label: string; swatch: string }> = [
  { value: 'blush', label: 'Blush Silk', swatch: '#f5ccd7' },
  { value: 'burgundy', label: 'Deep Burgundy', swatch: '#4a0e21' },
  { value: 'cream', label: 'Warm Cream', swatch: '#fdeee8' },
  { value: 'pine', label: 'Festive Pine', swatch: '#1b3a2e' },
  { value: 'scrapbook', label: 'Pink Scrapbook', swatch: '#f7cfd9' },
  { value: 'cherry', label: 'Cherry Rose', swatch: '#8b1c3c' },
  { value: 'midnight', label: 'Midnight Plum', swatch: '#200e1b' },
  { value: 'plum', label: 'Velvet Plum', swatch: '#380b1c' },
];

const ACCENT_OPTIONS: AccentColor[] = ['rose', 'gold', 'cherry', 'pine', 'cream'];
const LAYOUT_OPTIONS: Array<{ value: LayoutPreset; label: string }> = [
  { value: 'standard', label: 'Standard' },
  { value: 'reversed', label: 'Reversed' },
  { value: 'centered', label: 'Centered' },
];

interface SectionEditorProps {
  section: SiteSection;
  assets: AssetFileInfo[];
  onChange: (updated: SiteSection) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function SectionEditor({
  section,
  assets,
  onChange,
  onDuplicate,
  onDelete,
}: SectionEditorProps) {
  const [pickerTargetIdx, setPickerTargetIdx] = useState<number | 'new' | null>(null);

  const patch = (partial: Partial<SiteSection>) => onChange({ ...section, ...partial });

  // Block helpers
  const addBlock = (type: ContentBlockType) => {
    const newBlock: ContentBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      text: type === 'quote' ? '“A quiet little thought…”' : 'Write something personal here…',
    };
    patch({ blocks: [...section.blocks, newBlock] });
  };

  const updateBlock = (id: string, text: string, type?: ContentBlockType) => {
    patch({
      blocks: section.blocks.map((b) =>
        b.id === id ? { ...b, text, type: type ?? b.type } : b
      ),
    });
  };

  const removeBlock = (id: string) => {
    patch({ blocks: section.blocks.filter((b) => b.id !== id) });
  };

  const moveBlock = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= section.blocks.length) return;
    const copy = [...section.blocks];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    patch({ blocks: copy });
  };

  // Image helpers
  const handlePickImage = (asset: AssetFileInfo) => {
    if (pickerTargetIdx === 'new') {
      const slot: ImageSlot = {
        id: `img-${Date.now()}`,
        src: asset.src,
        alt: asset.filename.replace(/\.[^.]+$/, ''),
        caption: '',
        sticker: '',
        focalPoint: '50% 30%',
        tilt: '0deg',
      };
      patch({ images: [...section.images, slot] });
    } else if (typeof pickerTargetIdx === 'number') {
      patch({
        images: section.images.map((img, i) =>
          i === pickerTargetIdx ? { ...img, src: asset.src } : img
        ),
      });
    }
  };

  const updateImage = (idx: number, partial: Partial<ImageSlot>) => {
    patch({
      images: section.images.map((img, i) => (i === idx ? { ...img, ...partial } : img)),
    });
  };

  const removeImage = (idx: number) => {
    patch({ images: section.images.filter((_, i) => i !== idx) });
  };

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">Section · {section.type}</span>
          <h2>{section.name}</h2>
        </div>
        <div className="bs-header-actions">
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => patch({ enabled: !section.enabled })}
          >
            {section.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
            <span>{section.enabled ? 'Visible' : 'Hidden'}</span>
          </button>
          <button type="button" className="bs-btn bs-btn--ghost" onClick={onDuplicate}>
            <Copy size={14} />
            <span>Duplicate</span>
          </button>
          <button type="button" className="bs-btn bs-btn--danger" onClick={onDelete}>
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Core Identity & Copy */}
      <div className="bs-card">
        <h3>Heading & Copy</h3>
        <div className="bs-field-grid">
          <label className="bs-field">
            <span>Section label (sidebar)</span>
            <input
              type="text"
              value={section.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
          <label className="bs-field">
            <span>Small kicker</span>
            <input
              type="text"
              value={section.kicker}
              onChange={(e) => patch({ kicker: e.target.value })}
            />
          </label>
        </div>

        <label className="bs-field">
          <span>Main heading</span>
          <input
            type="text"
            value={section.heading}
            onChange={(e) => patch({ heading: e.target.value })}
          />
        </label>

        <label className="bs-field">
          <span>Lead / subtitle</span>
          <textarea
            rows={2}
            value={section.lead}
            onChange={(e) => patch({ lead: e.target.value })}
          />
        </label>

        {section.type === 'justYou' && (
          <label className="bs-field">
            <span>Floating handwritten note</span>
            <input
              type="text"
              value={section.floatingNote ?? ''}
              onChange={(e) => patch({ floatingNote: e.target.value })}
            />
          </label>
        )}
      </div>

      {/* Visual Styling Controls */}
      <div className="bs-card">
        <h3>Visual Theme & Layout</h3>
        <div className="bs-swatches">
          {THEME_OPTIONS.map((t) => (
            <button
              key={t.value}
              type="button"
              className={`bs-swatch ${section.themePreset === t.value ? 'is-active' : ''}`}
              onClick={() => patch({ themePreset: t.value })}
            >
              <span className="bs-swatch__dot" style={{ background: t.swatch }} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="bs-field-grid" style={{ marginTop: '1rem' }}>
          <label className="bs-field">
            <span>Layout preset</span>
            <select
              value={section.layoutPreset}
              onChange={(e) => patch({ layoutPreset: e.target.value as LayoutPreset })}
            >
              {LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="bs-field">
            <span>Accent colour</span>
            <select
              value={section.accentColor}
              onChange={(e) => patch({ accentColor: e.target.value as AccentColor })}
            >
              {ACCENT_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a.charAt(0).toUpperCase() + a.slice(1)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="bs-toggles">
          <label className="bs-toggle">
            <input
              type="checkbox"
              checked={section.showFairyLights}
              onChange={(e) => patch({ showFairyLights: e.target.checked })}
            />
            <span>Show fairy lights</span>
          </label>
          <label className="bs-toggle">
            <input
              type="checkbox"
              checked={section.showDecorations}
              onChange={(e) => patch({ showDecorations: e.target.checked })}
            />
            <span>Show decorative stickers / glow</span>
          </label>
        </div>
      </div>

      {/* Cover-specific lines */}
      {section.type === 'cover' && section.coverMeta && (
        <div className="bs-card">
          <h3>Cover Details & Lines</h3>
          <div className="bs-field-grid">
            <label className="bs-field">
              <span>Edition badge</span>
              <input
                type="text"
                value={section.coverMeta.editionBadge}
                onChange={(e) =>
                  patch({
                    coverMeta: { ...section.coverMeta!, editionBadge: e.target.value },
                  })
                }
              />
            </label>
            <label className="bs-field">
              <span>Date label</span>
              <input
                type="text"
                value={section.coverMeta.dateLabel}
                onChange={(e) =>
                  patch({
                    coverMeta: { ...section.coverMeta!, dateLabel: e.target.value },
                  })
                }
              />
            </label>
          </div>
          <label className="bs-field">
            <span>Tagline</span>
            <input
              type="text"
              value={section.coverMeta.tagline}
              onChange={(e) =>
                patch({ coverMeta: { ...section.coverMeta!, tagline: e.target.value } })
              }
            />
          </label>
          <label className="bs-field">
            <span>Handwritten corner stamp</span>
            <input
              type="text"
              value={section.coverMeta.stamp}
              onChange={(e) =>
                patch({ coverMeta: { ...section.coverMeta!, stamp: e.target.value } })
              }
            />
          </label>
          <div className="bs-list-items">
            {section.coverMeta.coverLines.map((line, idx) => (
              <div key={line.id} className="bs-inline-row">
                <input
                  type="text"
                  className="bs-input-sm"
                  value={line.index}
                  onChange={(e) => {
                    const next = [...section.coverMeta!.coverLines];
                    next[idx] = { ...line, index: e.target.value };
                    patch({ coverMeta: { ...section.coverMeta!, coverLines: next } });
                  }}
                />
                <input
                  type="text"
                  value={line.title}
                  onChange={(e) => {
                    const next = [...section.coverMeta!.coverLines];
                    next[idx] = { ...line, title: e.target.value };
                    patch({ coverMeta: { ...section.coverMeta!, coverLines: next } });
                  }}
                />
                <button
                  type="button"
                  className="bs-icon-btn"
                  aria-label="Delete cover line"
                  onClick={() => {
                    const next = section.coverMeta!.coverLines.filter((l) => l.id !== line.id);
                    patch({ coverMeta: { ...section.coverMeta!, coverLines: next } });
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => {
              const nextNum = String(section.coverMeta!.coverLines.length + 1).padStart(2, '0');
              patch({
                coverMeta: {
                  ...section.coverMeta!,
                  coverLines: [
                    ...section.coverMeta!.coverLines,
                    { id: `cl-${Date.now()}`, index: nextNum, title: 'New cover line' },
                  ],
                },
              });
            }}
          >
            <Plus size={14} />
            <span>Add cover line</span>
          </button>
        </div>
      )}

      {/* Notices Cards Editor */}
      {section.type === 'notices' && (
        <div className="bs-card">
          <div className="bs-card__head">
            <h3>Observation Glass Cards</h3>
            <button
              type="button"
              className="bs-btn bs-btn--ghost"
              onClick={() =>
                patch({
                  noticeCards: [
                    ...(section.noticeCards ?? []),
                    {
                      id: `nc-${Date.now()}`,
                      tag: 'New note',
                      title: 'Something I notice',
                      body: 'Write your observation here…',
                    },
                  ],
                })
              }
            >
              <Plus size={14} />
              <span>Add card</span>
            </button>
          </div>
          {(section.noticeCards ?? []).map((card, idx) => (
            <div key={card.id} className="bs-subcard">
              <div className="bs-field-grid">
                <label className="bs-field">
                  <span>Tag</span>
                  <input
                    type="text"
                    value={card.tag}
                    onChange={(e) => {
                      const next = [...(section.noticeCards ?? [])];
                      next[idx] = { ...card, tag: e.target.value };
                      patch({ noticeCards: next });
                    }}
                  />
                </label>
                <label className="bs-field">
                  <span>Title</span>
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => {
                      const next = [...(section.noticeCards ?? [])];
                      next[idx] = { ...card, title: e.target.value };
                      patch({ noticeCards: next });
                    }}
                  />
                </label>
              </div>
              <label className="bs-field">
                <span>Body</span>
                <textarea
                  rows={2}
                  value={card.body}
                  onChange={(e) => {
                    const next = [...(section.noticeCards ?? [])];
                    next[idx] = { ...card, body: e.target.value };
                    patch({ noticeCards: next });
                  }}
                />
              </label>
              <button
                type="button"
                className="bs-text-danger"
                onClick={() =>
                  patch({
                    noticeCards: (section.noticeCards ?? []).filter((c) => c.id !== card.id),
                  })
                }
              >
                <Trash2 size={13} />
                <span>Remove card</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Text / Quote / Note Blocks (Reorderable!) */}
      <div className="bs-card">
        <div className="bs-card__head">
          <h3>Text Blocks</h3>
          <div className="bs-btn-group">
            <button type="button" className="bs-btn bs-btn--ghost" onClick={() => addBlock('paragraph')}>
              <Plus size={13} />
              <span>Paragraph</span>
            </button>
            <button type="button" className="bs-btn bs-btn--ghost" onClick={() => addBlock('quote')}>
              <Plus size={13} />
              <span>Quote</span>
            </button>
            <button type="button" className="bs-btn bs-btn--ghost" onClick={() => addBlock('note')}>
              <Plus size={13} />
              <span>Note</span>
            </button>
          </div>
        </div>

        {section.blocks.length === 0 ? (
          <p className="bs-empty-hint">No text blocks yet. Add a paragraph, quote, or handwritten note above.</p>
        ) : (
          <div className="bs-list-items">
            {section.blocks.map((block, idx) => (
              <div key={block.id} className="bs-subcard">
                <div className="bs-subcard__bar">
                  <select
                    value={block.type}
                    onChange={(e) =>
                      updateBlock(block.id, block.text, e.target.value as ContentBlockType)
                    }
                    className="bs-select-inline"
                  >
                    <option value="paragraph">Paragraph</option>
                    <option value="quote">Quote</option>
                    <option value="note">Handwritten Note</option>
                    <option value="heading">Subheading</option>
                  </select>
                  <div className="bs-btn-group">
                    <button
                      type="button"
                      className="bs-icon-btn"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move block up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="bs-icon-btn"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === section.blocks.length - 1}
                      aria-label="Move block down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="bs-icon-btn is-danger"
                      onClick={() => removeBlock(block.id)}
                      aria-label="Delete block"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={block.type === 'paragraph' ? 3 : 2}
                  value={block.text}
                  onChange={(e) => updateBlock(block.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section Images */}
      <div className="bs-card">
        <div className="bs-card__head">
          <h3>Photographs</h3>
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => setPickerTargetIdx('new')}
          >
            <ImagePlus size={14} />
            <span>Add image</span>
          </button>
        </div>

        {section.images.length === 0 ? (
          <p className="bs-empty-hint">
            No images assigned to this section. Adding one won’t remove or alter any original files.
          </p>
        ) : (
          section.images.map((img, idx) => (
            <div key={img.id} className="bs-image-edit-card">
              <div className="bs-image-edit-left">
                <FocalPointPicker
                  src={img.src}
                  alt={img.alt}
                  value={img.focalPoint}
                  onChange={(pos) => updateImage(idx, { focalPoint: pos })}
                />
                <div className="bs-btn-group">
                  <button
                    type="button"
                    className="bs-btn bs-btn--ghost"
                    onClick={() => setPickerTargetIdx(idx)}
                  >
                    Replace image
                  </button>
                  <button
                    type="button"
                    className="bs-btn bs-btn--danger"
                    onClick={() => removeImage(idx)}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="bs-image-edit-right">
                <label className="bs-field">
                  <span>Caption</span>
                  <textarea
                    rows={2}
                    value={img.caption ?? ''}
                    onChange={(e) => updateImage(idx, { caption: e.target.value })}
                  />
                </label>
                <label className="bs-field">
                  <span>Alt text (accessibility)</span>
                  <input
                    type="text"
                    value={img.alt}
                    onChange={(e) => updateImage(idx, { alt: e.target.value })}
                  />
                </label>
                <div className="bs-field-grid">
                  <label className="bs-field">
                    <span>Sticker / annotation</span>
                    <input
                      type="text"
                      value={img.sticker ?? ''}
                      onChange={(e) => updateImage(idx, { sticker: e.target.value })}
                    />
                  </label>
                  <label className="bs-field">
                    <span>Tilt (Polaroid)</span>
                    <input
                      type="text"
                      value={img.tilt ?? '0deg'}
                      placeholder="-2deg"
                      onChange={(e) => updateImage(idx, { tilt: e.target.value })}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ImagePickerModal
        open={pickerTargetIdx !== null}
        assets={assets}
        selectedSrc={
          typeof pickerTargetIdx === 'number' ? section.images[pickerTargetIdx]?.src : undefined
        }
        onSelect={handlePickImage}
        onClose={() => setPickerTargetIdx(null)}
      />
    </div>
  );
}
