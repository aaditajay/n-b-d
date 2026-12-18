import { X } from 'lucide-react';
import type { AssetFileInfo } from '../../types/content';

interface ImagePickerModalProps {
  open: boolean;
  assets: AssetFileInfo[];
  selectedSrc?: string;
  onSelect: (asset: AssetFileInfo) => void;
  onClose: () => void;
  title?: string;
}

export function ImagePickerModal({
  open,
  assets,
  selectedSrc,
  onSelect,
  onClose,
  title = 'Choose an image',
}: ImagePickerModalProps) {
  if (!open) return null;

  return (
    <div className="bs-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bs-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bs-modal__head">
          <h3>{title}</h3>
          <button type="button" className="bs-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="bs-picker-grid">
          {assets.map((asset) => {
            const isSelected = selectedSrc === asset.src;
            return (
              <button
                key={asset.src}
                type="button"
                className={`bs-picker-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  onSelect(asset);
                  onClose();
                }}
              >
                <div className="bs-picker-thumb">
                  <img src={asset.src} alt={asset.filename} loading="lazy" />
                  <span className="bs-picker-folder">/{asset.folder}</span>
                </div>
                <span className="bs-picker-name">{asset.filename}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
