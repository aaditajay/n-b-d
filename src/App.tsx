import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { DEFAULT_CONTENT } from './data/defaultContent';
import { loadPublicContent } from './services/contentStore';
import type { SiteContent } from './types/content';
import { CakeOpening } from './components/cake/CakeOpening';
import { SnowfallCanvas } from './components/christmas/SnowfallCanvas';
import { BirthdayReveal } from './components/reveal/BirthdayReveal';
import { EditorialNav } from './components/editorial/EditorialNav';
import { SectionRenderer } from './components/editorial/SectionRenderer';
import { FinalPageSection } from './components/editorial/FinalPageSection';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

interface AppProps {
  onOpenBiggerSurprise?: () => void;
}

export default function App({ onOpenBiggerSurprise }: AppProps) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [contentReady, setContentReady] = useState(false);
  const [cakeFinished, setCakeFinished] = useState(false);
  const [fadingToSurprise, setFadingToSurprise] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const isDraftPreview =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('preview') === 'draft';

  useEffect(() => {
    let active = true;
    loadPublicContent(isDraftPreview).then((loaded) => {
      if (!active) return;
      setContent(loaded);
      setContentReady(true);
      if (loaded.siteMeta?.pageTitle) {
        document.title = isDraftPreview
          ? `[Preview] ${loaded.siteMeta.pageTitle}`
          : loaded.siteMeta.pageTitle;
      }
      // In full-page draft preview, jump straight into the reveal/magazine if desired via ?skipCake=1
      if (
        new URLSearchParams(window.location.search).get('skipCake') === '1'
      ) {
        setCakeFinished(true);
      }
    });
    return () => {
      active = false;
    };
  }, [isDraftPreview]);

  useEffect(() => {
    if (!cakeFinished) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [cakeFinished]);

  const handleRevealComplete = useCallback(() => {
    setCakeFinished(true);
  }, []);

  const handleBiggerSurpriseClick = useCallback(() => {
    if (!onOpenBiggerSurprise || fadingToSurprise) return;
    if (reducedMotion) {
      onOpenBiggerSurprise();
      return;
    }
    setFadingToSurprise(true);
    window.setTimeout(() => {
      onOpenBiggerSurprise();
    }, 820);
  }, [onOpenBiggerSurprise, fadingToSurprise, reducedMotion]);

  const handleScrollToMagazine = useCallback(() => {
    const firstEnabled = content.sections.find((s) => s.enabled);
    const targetId = firstEnabled?.id ?? 'final-page';
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, [content.sections, reducedMotion]);

  const snowIntensity = content.opening.snowIntensity;
  const showSnow = snowIntensity !== 'off';

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-root" data-ready={contentReady}>
        {showSnow && (
          <SnowfallCanvas
            reducedMotion={reducedMotion}
            intensity={cakeFinished ? 'soft' : snowIntensity}
          />
        )}

        <EditorialNav active={cakeFinished} nav={content.nav} />

        <AnimatePresence>
          {!cakeFinished && (
            <CakeOpening
              key="cake-opening"
              opening={content.opening}
              onRevealComplete={handleRevealComplete}
              reducedMotion={reducedMotion}
            />
          )}
        </AnimatePresence>

        <main className="experience-main" aria-hidden={!cakeFinished}>
          <BirthdayReveal
            reveal={content.reveal}
            visible={cakeFinished}
            onScrollToMagazine={handleScrollToMagazine}
            reducedMotion={reducedMotion}
          />

          <div className="magazine-surface">
            {content.sections.map((section) => (
              <SectionRenderer key={section.id} section={section} />
            ))}
            <FinalPageSection
              finalPage={content.finalPage}
              onBiggerSurprise={onOpenBiggerSurprise ? handleBiggerSurpriseClick : undefined}
            />
          </div>
        </main>

        <AnimatePresence>
          {fadingToSurprise && (
            <motion.div
              className="surprise-fade-curtain"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
