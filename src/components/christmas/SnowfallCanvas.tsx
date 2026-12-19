import { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  reducedMotion?: boolean;
  intensity?: 'soft' | 'normal';
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  tint: string;
}

const TINTS = ['#fffafa', '#fff0f4', '#fff7e8', '#ffffff'];

export function SnowfallCanvas({ reducedMotion = false, intensity = 'normal' }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = (force = false) => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Ignore tiny mobile URL-bar height changes so canvas doesn't flash/reallocate while scrolling!
      if (!force && nextW === width && Math.abs(nextH - height) < 110) {
        return;
      }
      width = nextW;
      height = nextH;
      const isMobile = width < 768;
      const dpr = isMobile ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(true);
    const onResize = () => resize(false);
    window.addEventListener('resize', onResize, { passive: true });

    const baseCount = width < 768 ? 36 : 82;
    const count = intensity === 'soft' ? Math.round(baseCount * 0.62) : baseCount;

    const flakes: Flake[] = Array.from({ length: count }, (_, i) => {
      // Three depth layers: tiny distant, mid soft, larger foreground bokeh
      const layer = i % 10 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 2 ? 3.2 + Math.random() * 2.2 : layer === 1 ? 1.8 + Math.random() * 1.4 : 0.9 + Math.random() * 0.9,
        speedY: layer === 2 ? 26 + Math.random() * 16 : layer === 1 ? 16 + Math.random() * 12 : 9 + Math.random() * 9,
        swayAmp: layer === 2 ? 24 : layer === 1 ? 16 : 9,
        swayFreq: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        alpha: layer === 2 ? 0.42 : layer === 1 ? 0.56 : 0.36,
        tint: TINTS[i % TINTS.length],
      };
    });

    const renderStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.fillStyle = f.tint;
        ctx.globalAlpha = f.alpha * 0.55;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    if (reducedMotion) {
      renderStatic();
      return () => window.removeEventListener('resize', onResize);
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY * dt;
        const driftX = Math.sin(t * f.swayFreq + f.phase) * f.swayAmp * dt;
        f.x += driftX;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.tint;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="snowfall-canvas"
    />
  );
}
