interface AnimatedTreeLightsProps {
  className?: string;
}

const TREE_ORBS = [
  { left: '50%', top: '16%', size: 12, color: '#fff2b8', delay: '0s' }, // Crown star aura
  { left: '46%', top: '31%', size: 7, color: '#ffd98a', delay: '0.5s' },
  { left: '55%', top: '36%', size: 6, color: '#ffb8ce', delay: '1.1s' },
  { left: '40%', top: '44%', size: 7, color: '#ffe8a8', delay: '0.2s' },
  { left: '52%', top: '47%', size: 8, color: '#ffc4d5', delay: '1.6s' },
  { left: '61%', top: '49%', size: 6, color: '#ffd98a', delay: '0.8s' },
  { left: '34%', top: '57%', size: 8, color: '#ffb8ce', delay: '1.3s' },
  { left: '45%', top: '58%', size: 7, color: '#fff0c4', delay: '0.4s' },
  { left: '57%', top: '61%', size: 8, color: '#ffe5a3', delay: '1.9s' },
  { left: '67%', top: '60%', size: 6, color: '#ffc4d5', delay: '0.7s' },
  { left: '31%', top: '71%', size: 7, color: '#ffe8a8', delay: '1.5s' },
  { left: '42%', top: '73%', size: 8, color: '#ffb8ce', delay: '0.3s' },
  { left: '54%', top: '72%', size: 7, color: '#fff0c4', delay: '1.0s' },
  { left: '66%', top: '74%', size: 8, color: '#ffd98a', delay: '1.8s' },
  { left: '74%', top: '72%', size: 6, color: '#ffb8ce', delay: '0.6s' },
];

/**
 * Wraps the custom gouache Christmas tree illustration with live, gently
 * twinkling light orbs & crown-star shimmer so the tree feels alive!
 */
export function LivingChristmasTree({ className = '' }: AnimatedTreeLightsProps) {
  return (
    <div className={`wl-living-tree ${className}`} aria-hidden="true">
      <img
        src="/illustrations/christmas-tree.jpg"
        alt=""
        className="wl-living-tree__img"
        loading="lazy"
      />
      <div className="wl-living-tree__lights">
        {TREE_ORBS.map((orb, i) => (
          <span
            key={i}
            className="wl-living-tree__orb"
            style={{
              left: orb.left,
              top: orb.top,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              backgroundColor: orb.color,
              boxShadow: `0 0 ${orb.size * 1.8}px ${orb.color}, 0 0 ${orb.size * 3.2}px ${orb.color}`,
              animationDelay: orb.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
