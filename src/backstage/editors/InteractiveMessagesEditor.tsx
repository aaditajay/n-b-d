import { Plus, Trash2 } from 'lucide-react';
import type { SiteSection } from '../../types/content';

interface InteractiveMessagesEditorProps {
  sections: SiteSection[];
  onUpdateSection: (sectionId: string, updated: SiteSection) => void;
}

export function InteractiveMessagesEditor({
  sections,
  onUpdateSection,
}: InteractiveMessagesEditorProps) {
  const giftSection = sections.find((s) => s.giftBox);
  const ornamentSection = sections.find((s) => s.ornaments);
  const globeSection = sections.find((s) => s.snowGlobe);
  const scrapbookSection = sections.find((s) => s.type === 'scrapbook');

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">Interactive Magic</span>
          <h2>Ornaments, Gift Box & Snow Globe</h2>
        </div>
      </div>

      {/* Gift Box */}
      {giftSection?.giftBox && (
        <div className="bs-card">
          <div className="bs-card__head">
            <h3>Interactive Gift Box</h3>
            <label className="bs-toggle">
              <input
                type="checkbox"
                checked={giftSection.giftBox.enabled}
                onChange={(e) =>
                  onUpdateSection(giftSection.id, {
                    ...giftSection,
                    giftBox: { ...giftSection.giftBox!, enabled: e.target.checked },
                  })
                }
              />
              <span>Enabled</span>
            </label>
          </div>
          <label className="bs-field">
            <span>Prompt above gift</span>
            <input
              type="text"
              value={giftSection.giftBox.label}
              onChange={(e) =>
                onUpdateSection(giftSection.id, {
                  ...giftSection,
                  giftBox: { ...giftSection.giftBox!, label: e.target.value },
                })
              }
            />
          </label>
          <div className="bs-field-grid">
            <label className="bs-field">
              <span>Open button label</span>
              <input
                type="text"
                value={giftSection.giftBox.openLabel}
                onChange={(e) =>
                  onUpdateSection(giftSection.id, {
                    ...giftSection,
                    giftBox: { ...giftSection.giftBox!, openLabel: e.target.value },
                  })
                }
              />
            </label>
            <label className="bs-field">
              <span>Close button label</span>
              <input
                type="text"
                value={giftSection.giftBox.closeLabel}
                onChange={(e) =>
                  onUpdateSection(giftSection.id, {
                    ...giftSection,
                    giftBox: { ...giftSection.giftBox!, closeLabel: e.target.value },
                  })
                }
              />
            </label>
          </div>
          <label className="bs-field">
            <span>Revealed note title</span>
            <input
              type="text"
              value={giftSection.giftBox.noteTitle}
              onChange={(e) =>
                onUpdateSection(giftSection.id, {
                  ...giftSection,
                  giftBox: { ...giftSection.giftBox!, noteTitle: e.target.value },
                })
              }
            />
          </label>
          <label className="bs-field">
            <span>Revealed note message</span>
            <textarea
              rows={3}
              value={giftSection.giftBox.noteBody}
              onChange={(e) =>
                onUpdateSection(giftSection.id, {
                  ...giftSection,
                  giftBox: { ...giftSection.giftBox!, noteBody: e.target.value },
                })
              }
            />
          </label>
        </div>
      )}

      {/* Christmas Ornaments */}
      {ornamentSection?.ornaments && (
        <div className="bs-card">
          <div className="bs-card__head">
            <h3>Hanging Christmas Ornaments</h3>
            <label className="bs-toggle">
              <input
                type="checkbox"
                checked={ornamentSection.ornaments.enabled}
                onChange={(e) =>
                  onUpdateSection(ornamentSection.id, {
                    ...ornamentSection,
                    ornaments: { ...ornamentSection.ornaments!, enabled: e.target.checked },
                  })
                }
              />
              <span>Enabled</span>
            </label>
          </div>

          <label className="bs-field">
            <span>Hint text</span>
            <input
              type="text"
              value={ornamentSection.ornaments.hint}
              onChange={(e) =>
                onUpdateSection(ornamentSection.id, {
                  ...ornamentSection,
                  ornaments: { ...ornamentSection.ornaments!, hint: e.target.value },
                })
              }
            />
          </label>

          {ornamentSection.ornaments.items.map((item, idx) => (
            <div key={item.id} className="bs-subcard">
              <div className="bs-field-grid">
                <label className="bs-field">
                  <span>Label on bauble</span>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...ornamentSection.ornaments!.items];
                      next[idx] = { ...item, label: e.target.value };
                      onUpdateSection(ornamentSection.id, {
                        ...ornamentSection,
                        ornaments: { ...ornamentSection.ornaments!, items: next },
                      });
                    }}
                  />
                </label>
                <label className="bs-field">
                  <span>Colour</span>
                  <select
                    value={item.color}
                    onChange={(e) => {
                      const next = [...ornamentSection.ornaments!.items];
                      next[idx] = {
                        ...item,
                        color: e.target.value as 'rose' | 'gold' | 'berry',
                      };
                      onUpdateSection(ornamentSection.id, {
                        ...ornamentSection,
                        ornaments: { ...ornamentSection.ornaments!, items: next },
                      });
                    }}
                  >
                    <option value="rose">Rose Pink</option>
                    <option value="gold">Champagne Gold</option>
                    <option value="berry">Berry Red</option>
                  </select>
                </label>
              </div>
              <label className="bs-field">
                <span>Hidden note title</span>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...ornamentSection.ornaments!.items];
                    next[idx] = { ...item, title: e.target.value };
                    onUpdateSection(ornamentSection.id, {
                      ...ornamentSection,
                      ornaments: { ...ornamentSection.ornaments!, items: next },
                    });
                  }}
                />
              </label>
              <label className="bs-field">
                <span>Hidden message</span>
                <textarea
                  rows={2}
                  value={item.text}
                  onChange={(e) => {
                    const next = [...ornamentSection.ornaments!.items];
                    next[idx] = { ...item, text: e.target.value };
                    onUpdateSection(ornamentSection.id, {
                      ...ornamentSection,
                      ornaments: { ...ornamentSection.ornaments!, items: next },
                    });
                  }}
                />
              </label>
              <button
                type="button"
                className="bs-text-danger"
                onClick={() => {
                  const next = ornamentSection.ornaments!.items.filter(
                    (o) => o.id !== item.id
                  );
                  onUpdateSection(ornamentSection.id, {
                    ...ornamentSection,
                    ornaments: { ...ornamentSection.ornaments!, items: next },
                  });
                }}
              >
                <Trash2 size={13} />
                <span>Remove ornament</span>
              </button>
            </div>
          ))}

          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => {
              const next = [
                ...ornamentSection.ornaments!.items,
                {
                  id: `orn-${Date.now()}`,
                  color: 'rose' as const,
                  label: `Note 0${ornamentSection.ornaments!.items.length + 1}`,
                  title: 'Surprise note',
                  text: 'A little message hidden inside.',
                },
              ];
              onUpdateSection(ornamentSection.id, {
                ...ornamentSection,
                ornaments: { ...ornamentSection.ornaments!, items: next },
              });
            }}
          >
            <Plus size={14} />
            <span>Add ornament</span>
          </button>
        </div>
      )}

      {/* Snow Globe */}
      {globeSection?.snowGlobe && (
        <div className="bs-card">
          <div className="bs-card__head">
            <h3>Liquid Glass Snow Globe</h3>
            <label className="bs-toggle">
              <input
                type="checkbox"
                checked={globeSection.snowGlobe.enabled}
                onChange={(e) =>
                  onUpdateSection(globeSection.id, {
                    ...globeSection,
                    snowGlobe: { ...globeSection.snowGlobe!, enabled: e.target.checked },
                  })
                }
              />
              <span>Enabled</span>
            </label>
          </div>
          <div className="bs-field-grid">
            <label className="bs-field">
              <span>Hint before shaking</span>
              <input
                type="text"
                value={globeSection.snowGlobe.hint}
                onChange={(e) =>
                  onUpdateSection(globeSection.id, {
                    ...globeSection,
                    snowGlobe: { ...globeSection.snowGlobe!, hint: e.target.value },
                  })
                }
              />
            </label>
            <label className="bs-field">
              <span>Hint after shaking</span>
              <input
                type="text"
                value={globeSection.snowGlobe.shakeLabel}
                onChange={(e) =>
                  onUpdateSection(globeSection.id, {
                    ...globeSection,
                    snowGlobe: { ...globeSection.snowGlobe!, shakeLabel: e.target.value },
                  })
                }
              />
            </label>
          </div>
          <label className="bs-field">
            <span>Revealed message</span>
            <textarea
              rows={2}
              value={globeSection.snowGlobe.message}
              onChange={(e) =>
                onUpdateSection(globeSection.id, {
                  ...globeSection,
                  snowGlobe: { ...globeSection.snowGlobe!, message: e.target.value },
                })
              }
            />
          </label>
        </div>
      )}

      {/* Scrapbook Polaroid Stickers & Captions */}
      {scrapbookSection && scrapbookSection.images.length > 0 && (
        <div className="bs-card">
          <h3>Scrapbook Stickers & Hover Captions</h3>
          {scrapbookSection.images.map((img, idx) => (
            <div key={img.id} className="bs-subcard">
              <div className="bs-field-grid">
                <label className="bs-field">
                  <span>Sticker text</span>
                  <input
                    type="text"
                    value={img.sticker ?? ''}
                    onChange={(e) => {
                      const next = scrapbookSection.images.map((item, i) =>
                        i === idx ? { ...item, sticker: e.target.value } : item
                      );
                      onUpdateSection(scrapbookSection.id, {
                        ...scrapbookSection,
                        images: next,
                      });
                    }}
                  />
                </label>
                <label className="bs-field">
                  <span>Caption note</span>
                  <input
                    type="text"
                    value={img.caption ?? ''}
                    onChange={(e) => {
                      const next = scrapbookSection.images.map((item, i) =>
                        i === idx ? { ...item, caption: e.target.value } : item
                      );
                      onUpdateSection(scrapbookSection.id, {
                        ...scrapbookSection,
                        images: next,
                      });
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
