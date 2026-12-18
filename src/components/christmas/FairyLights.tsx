interface FairyLightsProps {
  className?: string;
}

const BULBS = [
  { left: '4%', top: 14, color: '#ffe5ad', delay: '0s' },
  { left: '12%', top: 22, color: '#ffbfd1', delay: '0.7s' },
  { left: '21%', top: 16, color: '#fff0c9', delay: '1.3s' },
  { left: '30%', top: 25, color: '#ffd399', delay: '0.4s' },
  { left: '39%', top: 18, color: '#ffb4c8', delay: '1.8s' },
  { left: '48%', top: 24, color: '#fff3d6', delay: '0.9s' },
  { left: '57%', top: 16, color: '#ffd08f', delay: '2.1s' },
  { left: '66%', top: 25, color: '#ffbfd1', delay: '0.2s' },
  { left: '75%', top: 17, color: '#fff0c9', delay: '1.5s' },
  { left: '84%', top: 23, color: '#ffb4c8', delay: '0.6s' },
  { left: '93%', top: 14, color: '#ffe5ad', delay: '1.1s' },
];

export function FairyLights({ className = '' }: FairyLightsProps) {
  return (
    <div className={`fairy-lights ${className}`} aria-hidden="true">
      <svg className="fairy-lights__wire" viewBox="0 0 1000 44" preserveAspectRatio="none">
        <path
          d="M0,10 Q125,38 250,14 T500,20 T750,14 T1000,12"
          fill="none"
          stroke="rgba(245, 223, 184, 0.34)"
          strokeWidth="1.2"
        />
      </svg>
      {BULBS.map((b, i) => (
        <span
          key={i}
          className="fairy-lights__bulb"
          style={{
            left: b.left,
            top: `${b.top}px`,
            backgroundColor: b.color,
            boxShadow: `0 0 10px ${b.color}, 0 0 22px ${b.color}`,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
}
