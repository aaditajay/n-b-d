import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import App from './App';

const BackstageApp = lazy(() => import('./backstage/BackstageApp'));
const BiggerSurprisePage = lazy(() => import('./components/surprise/BiggerSurprisePage'));

function getPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function AppRouter() {
  const [pathname, setPathname] = useState(getPathname);

  useEffect(() => {
    const onPopState = () => setPathname(getPathname());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
    window.scrollTo(0, 0);
  }, []);

  if (pathname === '/ezhuthachan') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100svh',
              display: 'grid',
              placeItems: 'center',
              background: '#120f12',
              color: '#f2dfe5',
              fontFamily: 'DM Sans, sans-serif',
              letterSpacing: '0.16em',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
            }}
          >
            Opening The Backstage…
          </div>
        }
      >
        <BackstageApp />
      </Suspense>
    );
  }

  if (pathname === '/bigger-surprise') {
    return (
      <Suspense fallback={<div style={{ minHeight: '100dvh', background: '#000000' }} />}>
        <BiggerSurprisePage />
      </Suspense>
    );
  }

  return <App onOpenBiggerSurprise={() => navigate('/bigger-surprise')} />;
}
