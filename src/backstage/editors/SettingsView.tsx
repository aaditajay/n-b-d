import { useRef } from 'react';
import { Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { SiteContent } from '../../types/content';
import type { StorageMode } from '../../services/contentStore';

interface SettingsViewProps {
  content: SiteContent;
  storageMode: StorageMode;
  onChange: (next: SiteContent) => void;
  onResetDefault: () => void;
  onImportJson: (imported: SiteContent) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function SettingsView({
  content,
  storageMode,
  onChange,
  onResetDefault,
  onImportJson,
  onNotify,
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-content.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported site-content.json');
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteContent;
      if (!parsed || !Array.isArray(parsed.sections) || !parsed.opening || !parsed.finalPage) {
        throw new Error('JSON does not match the site content schema');
      }
      onImportJson(parsed);
      onNotify('Imported content JSON into editor (click Publish to apply live)');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid JSON file', true);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">Global Settings</span>
          <h2>Navigation, Metadata & Backup</h2>
        </div>
      </div>

      {/* Site metadata */}
      <div className="bs-card">
        <h3>Browser Metadata</h3>
        <label className="bs-field">
          <span>Browser tab title</span>
          <input
            type="text"
            value={content.siteMeta.pageTitle}
            onChange={(e) =>
              onChange({
                ...content,
                siteMeta: { ...content.siteMeta, pageTitle: e.target.value },
              })
            }
          />
        </label>
      </div>

      {/* Floating Glass Nav */}
      <div className="bs-card">
        <div className="bs-card__head">
          <h3>Floating Navigation Pill</h3>
          <label className="bs-toggle">
            <input
              type="checkbox"
              checked={content.nav.showNav}
              onChange={(e) =>
                onChange({ ...content, nav: { ...content.nav, showNav: e.target.checked } })
              }
            />
            <span>Visible</span>
          </label>
        </div>

        <label className="bs-field">
          <span>Brand title in pill</span>
          <input
            type="text"
            value={content.nav.brand}
            onChange={(e) =>
              onChange({ ...content, nav: { ...content.nav, brand: e.target.value } })
            }
          />
        </label>

        <div className="bs-list-items">
          {content.nav.links.map((link, idx) => (
            <div key={link.id} className="bs-inline-row">
              <input
                type="text"
                placeholder="Label"
                value={link.label}
                onChange={(e) => {
                  const next = [...content.nav.links];
                  next[idx] = { ...link, label: e.target.value };
                  onChange({ ...content, nav: { ...content.nav, links: next } });
                }}
              />
              <select
                value={link.targetId}
                onChange={(e) => {
                  const next = [...content.nav.links];
                  next[idx] = { ...link, targetId: e.target.value };
                  onChange({ ...content, nav: { ...content.nav, links: next } });
                }}
              >
                {content.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
                <option value="final-page">Final Page</option>
              </select>
              <button
                type="button"
                className="bs-icon-btn is-danger"
                aria-label="Remove link"
                onClick={() =>
                  onChange({
                    ...content,
                    nav: {
                      ...content.nav,
                      links: content.nav.links.filter((l) => l.id !== link.id),
                    },
                  })
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="bs-btn bs-btn--ghost"
          onClick={() =>
            onChange({
              ...content,
              nav: {
                ...content.nav,
                links: [
                  ...content.nav.links,
                  {
                    id: `nav-${Date.now()}`,
                    label: 'Link',
                    targetId: content.sections[0]?.id ?? 'final-page',
                  },
                ],
              },
            })
          }
        >
          <Plus size={14} />
          <span>Add nav link</span>
        </button>
      </div>

      {/* Persistence & Backup */}
      <div className="bs-card">
        <h3>Storage & Backup</h3>
        <p className="bs-muted" style={{ marginBottom: '1rem' }}>
          Active storage:{' '}
          <strong>
            {storageMode === 'file'
              ? 'File Sync (public/content/site-content.json)'
              : 'Browser Storage (localStorage fallback)'}
          </strong>
          . Publishing on the local server writes directly to{' '}
          <code>public/content/site-content.json</code> (and mirrors to <code>dist/content/</code>),
          so every device viewing the site receives the published update. On a static-only host,
          export the JSON below and place it at <code>public/content/site-content.json</code>.
        </p>

        <p className="bs-muted" style={{ marginBottom: '1.15rem' }}>
          Note: <code>/ezhuthachan</code> is an unlisted route with no authentication. Anyone who
          knows the URL can open this editor.
        </p>

        <div className="bs-btn-group">
          <button type="button" className="bs-btn bs-btn--ghost" onClick={exportJson}>
            <Download size={14} />
            <span>Export JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => handleImport(e.target.files?.[0])}
          />
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={14} />
            <span>Import JSON</span>
          </button>
          <button type="button" className="bs-btn bs-btn--danger" onClick={onResetDefault}>
            <RotateCcw size={14} />
            <span>Reset to default</span>
          </button>
        </div>
      </div>
    </div>
  );
}
