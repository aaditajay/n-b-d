import { useEffect, useRef } from 'react';

interface WindOverlayProps {
  active: boolean;
}

interface Ribbon {
  yRatio: number;
  amplitude: number;
  frequency: number;
  speed: number;
  length: number;
  delay: number;
  width: number;
  opacity: number;
}

interface MistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

const RIBBONS: Ribbon[] = [
  { yRatio: 0.33, amplitude: 22, frequency: 0.011, speed: 1.45, length: 0.56, delay: 0.0, width: 2.0, opacity: 0.58 },
  { yRatio: 0.38, amplitude: 30, frequency: 0.009, speed: 1.62, length: 0.68, delay: 0.06, width: 2.8, opacity: 0.72 },
  { yRatio: 0.42, amplitude: 18, frequency: 0.014, speed: 1.38, length: 0.52, delay: 0.14, width: 1.6, opacity: 0.52 },
  { yRatio: 0.46, amplitude: 26, frequency: 0.010, speed: 1.54, length: 0.62, delay: 0.1, width: 2.2, opacity: 0.64 },
  { yRatio: 0.51, amplitude: 20, frequency: 0.012, speed: 1.48, length: 0.48, delay: 0.2, width: 1.5, opacity: 0.44 },
  { yRatio: 0.35, amplitude: 14, frequency: 0.016, speed: 1.75, length: 0.44, delay: 0.24, width: 1.2, opacity: 0.42 },
];

export function WindOverlay({ active }: WindOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();
    const duration = 2200;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: MistParticle[] = [];
    for (let i = 0; i < 65; i++) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      particles.push({
        x: -Math.random() * w * 0.45,
        y: h * (0.28 + Math.random() * 0.28),
        vx: (w / 1.15) * (0.75 + Math.random() * 0.65),
        vy: (Math.random() - 0.5) * 48,
        size: 1.6 + Math.random() * 4.5,
        alpha: 0.16 + Math.random() * 0.34,
        life: -Math.random() * 0.55,
        maxLife: 1.1 + Math.random() * 0.7,
      });
    }

    let last = startTime;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = now - startTime;
      const t = elapsed / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      // Soft translucent breeze streaks (flowing Bezier ribbons)
      for (const r of RIBBONS) {
        const localT = (t - r.delay) * r.speed;
        if (localT < 0 || localT > 1.75) continue;

        const progress = localT / 1.45;
        const headX = -w * 0.15 + progress * w * 1.45;
        const tailX = headX - w * r.length;

        const envelope = Math.sin(Math.min(Math.max(progress, 0), 1) * Math.PI);
        const alpha = r.opacity * envelope;
        if (alpha <= 0.01) continue;

        const grad = ctx.createLinearGradient(tailX, 0, headX, 0);
        grad.addColorStop(0, 'rgba(255, 248, 236, 0)');
        grad.addColorStop(0.32, `rgba(255, 242, 220, ${alpha * 0.5})`);
        grad.addColorStop(0.7, `rgba(255, 250, 242, ${alpha})`);
        grad.addColorStop(1, 'rgba(255, 246, 232, 0)');

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = r.width;
        ctx.lineCap = 'round';
        ctx.beginPath();

        const steps = 40;
        const baseY = h * r.yRatio;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = tailX + (headX - tailX) * u;
          const curl =
            Math.sin(x * r.frequency - t * 6.5) * r.amplitude * (0.65 + 0.35 * Math.sin(u * Math.PI)) -
            Math.pow(u, 2) * 14;
          const y = baseY + curl;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Luminous wind mist specks racing through the candles
      for (const p of particles) {
        p.life += dt;
        if (p.life < 0 || p.life > p.maxLife) continue;
        p.x += p.vx * dt;
        p.y += (p.vy + Math.sin(p.x * 0.015 + t * 8) * 32) * dt;
        const lifeNorm = p.life / p.maxLife;
        const a = p.alpha * Math.sin(lifeNorm * Math.PI);
        if (a <= 0.01) continue;

        ctx.save();
        const stretch = p.size * 5.2;
        const grad = ctx.createLinearGradient(p.x - stretch, p.y, p.x + stretch * 0.3, p.y);
        grad.addColorStop(0, 'rgba(255,244,224,0)');
        grad.addColorStop(0.55, `rgba(255,238,205,${a})`);
        grad.addColorStop(1, 'rgba(255,248,236,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.size * 0.65;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - stretch, p.y);
        ctx.lineTo(p.x + stretch * 0.3, p.y);
        ctx.stroke();
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="wind-overlay-canvas"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 40,
      }}
    />
  );
}
