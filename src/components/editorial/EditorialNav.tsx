import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import type { SiteContent } from '../../types/content';

interface EditorialNavProps {
  active: boolean;
  nav: SiteContent['nav'];
}

export function EditorialNav({ active, nav }: EditorialNavProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const [inMagazine, setInMagazine] = useState(false);
  const [nearFinal, setNearFinal] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight - vh;
      setInMagazine(y > vh * 0.78);
      setNearFinal(maxScroll > 0 && maxScroll - y < vh * 0.65);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!active || !nav.showNav) return null;

  const showChrome = inMagazine && !nearFinal;

  return (
    <>
      <motion.div
        className="festive-progress"
        style={{ scaleX: smoothProgress, opacity: showChrome ? 1 : 0 }}
        aria-hidden="true"
      />

      <nav
        className={`glass-surface glass-burgundy floating-nav ${showChrome ? 'is-visible' : ''}`}
        aria-label="Story navigation"
      >
        <a href="#the-cover" className="floating-nav__brand">
          {nav.brand}
        </a>
        <div className="floating-nav__links">
          {nav.links.map((link) => (
            <a key={link.id} href={`#${link.targetId}`}>
              {link.label}
            </a>
          ))}
        </div>
      </nav>

      <button
        type="button"
        className={`glass-surface glass-burgundy floating-top-btn ${showChrome ? 'is-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <ArrowUp size={15} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </>
  );
}
