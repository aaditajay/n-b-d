import type { MouseEvent } from 'react';

interface FocalPointPickerProps {
  src: string;
  alt: string;
  value: string;
  onChange: (pos: string) => void;
}

function parsePercent(val: string | undefined, fallback: number): number {
  if (!val) return fallback;
  const num = parseFloat(val);
  return Number.isFinite(num) ? Math.min(100, Math.max(0, num)) : fallback;
}

export function FocalPointPicker({ src, alt, value, onChange }: FocalPointPickerProps) {
  const [rawX, rawY] = (value || '50% 30%').split(/\s+/);
  const x = parsePercent(rawX, 50);
  const y = parsePercent(rawY, 30);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const ny = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    onChange(`${Math.min(100, Math.max(0, nx))}% ${Math.min(100, Math.max(0, ny))}%`);
  };

  return (
    <div className="focal-picker">
      <div
        className="focal-picker__frame"
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Click to set image focal point"
      >
        <img src={src} alt={alt} className="focal-picker__img" />
        <span
          className="focal-picker__dot"
          style={{ left: `${x}%`, top: `${y}%` }}
          aria-hidden="true"
        />
      </div>
      <span className="focal-picker__meta">
        Focal point: <code>{x}% {y}%</code> · Click image to reposition
      </span>
    </div>
  );
}
