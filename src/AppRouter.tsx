import { lazy, Suspense } from 'react';
import App from './App';

const BackstageApp = lazy(() => import('./backstage/BackstageApp'));

function isBackstageRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return cleanPath === '/ezhuthachan';
}

export default function AppRouter() {
  if (isBackstageRoute()) {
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

  return <App />;
}
