export function WaxSeal({ className = '', monogram = 'K' }: { className?: string; monogram?: string }) {
  return (
    <div className={`wl-wax-seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none">
        <path
          d="M32 3 C40 2 48 6 54 12 C60 18 62 26 60 35 C59 44 54 52 46 57 C38 62 26 62 18 57 C10 52 4 44 4 34 C3 24 8 15 15 9 C20 5 26 3 32 3 Z"
          fill="#9e1e3c"
        />
        <circle cx="32" cy="32" r="21" stroke="#f5d5df" strokeOpacity="0.48" strokeWidth="1.4" />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fontFamily="Instrument Serif, Georgia, serif"
          fontStyle="italic"
          fontSize="24"
          fill="#ffeef2"
        >
          {monogram}
        </text>
      </svg>
    </div>
  );
}

export function HandArrow({ className = '' }: { className?: string }) {
  return (
    <svg className={`wl-hand-arrow ${className}`} viewBox="0 0 88 46" fill="none" aria-hidden="true">
      <path
        d="M6 34 C22 10 52 8 78 24"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <path
        d="M68 14 L80 25 L65 29"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HollySprig({ className = '' }: { className?: string }) {
  return (
    <svg className={`wl-holly ${className}`} viewBox="0 0 72 44" fill="none" aria-hidden="true">
      <path d="M36 24 C22 8 10 14 6 24 C16 26 26 32 36 24 Z" fill="#235b43" />
      <path d="M36 24 C50 8 62 14 66 24 C56 26 46 32 36 24 Z" fill="#2d6e52" />
      <path d="M36 24 C26 34 22 40 36 42 C50 40 46 34 36 24 Z" fill="#1d4d38" />
      <circle cx="32" cy="22" r="4.5" fill="#d93860" />
      <circle cx="40" cy="22" r="4.5" fill="#b81d43" />
      <circle cx="36" cy="27" r="4.5" fill="#e64e74" />
    </svg>
  );
}

export function CandyCaneDoodle({ className = '' }: { className?: string }) {
  return (
    <svg className={`wl-candy-cane ${className}`} viewBox="0 0 42 74" fill="none" aria-hidden="true">
      <path
        d="M12 24 C12 10 30 10 30 22 L30 66"
        stroke="#fff7f9"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M12 24 C12 10 30 10 30 22 L30 66"
        stroke="#c92e54"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray="7 8"
      />
    </svg>
  );
}

export function BulbToggleSwitch({
  lightsOn,
  onToggle,
}: {
  lightsOn: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={`glass-btn wl-bulb-switch ${lightsOn ? 'is-on' : 'is-dim'}`}
      onClick={onToggle}
      aria-pressed={lightsOn}
    >
      <span className="wl-bulb-switch__dot" aria-hidden="true" />
      <span>{lightsOn ? 'Fairy lights: glowing' : 'Fairy lights: cozy dim'}</span>
    </button>
  );
}
