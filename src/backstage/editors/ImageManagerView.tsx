import { useRef, useState } from 'react';
import { RefreshCw, Upload } from 'lucide-react';
import type { AssetFileInfo, SiteContent } from '../../types/content';
import { uploadAssetFile, type StorageMode } from '../../services/contentStore';

interface ImageManagerViewProps {
  assets: AssetFileInfo[];
  content: SiteContent;
  storageMode: StorageMode;
  onRefreshAssets: () => Promise<void>;
  onAssignToReveal: (asset: AssetFileInfo) => void;
  onAssignToSection: (sectionId: string, asset: AssetFileInfo) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

function formatSize(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageManagerView({
  assets,
  content,
  storageMode,
  onRefreshAssets,
  onAssignToReveal,
  onAssignToSection,
  onNotify,
}: ImageManagerViewProps) {
  const [uploading, setUploading] = useState(false);
  const [targetFolder, setTargetFolder] = useState<'images' | 'BG'>('images');
  const [selectedSectionByAsset, setSelectedSectionByAsset] = useState<Record<string, string>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  const findUsage = (src: string): string[] => {
    const used: string[] = [];
    if (content.reveal.backgroundImageSrc === src) used.push('Birthday Reveal');
    content.sections.forEach((sec) => {
      if (sec.images.some((i) => i.src === src)) used.push(sec.name);
    });
    if (content.finalPage.photo?.src === src) used.push('Final Page');
    return used;
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadAssetFile(file, targetFolder);
      }
      await onRefreshAssets();
      onNotify(`Uploaded ${files.length} image(s) to public/${targetFolder}/`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed', true);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="bs-editor-stack">
      <div className="bs-editor-header">
        <div>
          <span className="bs-eyebrow">Asset Library · public/images & public/BG</span>
          <h2>Image Manager</h2>
        </div>
        <div className="bs-header-actions">
          <button type="button" className="bs-btn bs-btn--ghost" onClick={onRefreshAssets}>
            <RefreshCw size={14} />
            <span>Rescan</span>
          </button>
        </div>
      </div>

      {/* Upload Box */}
      <div className="bs-card">
        <div className="bs-upload-row">
          <div>
            <h3>Upload new photograph</h3>
            <p className="bs-muted">
              {storageMode === 'file'
                ? 'Saves directly into public/images/ (or public/BG/) without overwriting existing files.'
                : 'Image uploads require the local Vite server (`npm run dev` or `npm run preview`).'}
            </p>
          </div>
          <div className="bs-btn-group">
            <select
              value={targetFolder}
              onChange={(e) => setTargetFolder(e.target.value as 'images' | 'BG')}
              className="bs-select-inline"
            >
              <option value="images">public/images/</option>
              <option value="BG">public/BG/</option>
            </select>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => handleUpload(e.target.files)}
            />
            <button
              type="button"
              className="bs-btn bs-btn--primary"
              disabled={uploading || storageMode !== 'file'}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={14} />
              <span>{uploading ? 'Uploading…' : 'Upload image'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="bs-asset-grid">
        {assets.map((asset) => {
          const usages = findUsage(asset.src);
          const chosenSection =
            selectedSectionByAsset[asset.src] ?? content.sections[0]?.id ?? '';
          return (
            <article key={asset.src} className="bs-asset-card">
              <div className="bs-asset-card__thumb">
                <img src={asset.src} alt={asset.filename} loading="lazy" />
                <span className="bs-picker-folder">/{asset.folder}</span>
              </div>
              <div className="bs-asset-card__body">
                <strong className="bs-asset-card__name" title={asset.filename}>
                  {asset.filename}
                </strong>
                <span className="bs-muted">{formatSize(asset.sizeBytes)}</span>
                <div className="bs-asset-tags">
                  {usages.length > 0 ? (
                    usages.map((u) => (
                      <span key={u} className="bs-tag">
                        {u}
                      </span>
                    ))
                  ) : (
                    <span className="bs-tag is-unused">Unused</span>
                  )}
                </div>

                <div className="bs-asset-assign">
                  <select
                    value={chosenSection}
                    onChange={(e) =>
                      setSelectedSectionByAsset((prev) => ({
                        ...prev,
                        [asset.src]: e.target.value,
                      }))
                    }
                  >
                    {content.sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <div className="bs-btn-group">
                    <button
                      type="button"
                      className="bs-btn bs-btn--ghost bs-btn--sm"
                      onClick={() => onAssignToSection(chosenSection, asset)}
                    >
                      Add to section
                    </button>
                    <button
                      type="button"
                      className="bs-btn bs-btn--ghost bs-btn--sm"
                      onClick={() => onAssignToReveal(asset)}
                    >
                      Use as Reveal BG
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
