import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Velvety vanilla-bean buttercream frosting texture with soft horizontal
 * palette-knife ridges and tiny warm specks of vanilla bean.
 */
export function createButtercreamTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [canvas, ctx] = createCanvas(1024, 512);
  const [bumpCanvas, bCtx] = createCanvas(1024, 512);

  // Subtle vertical ivory-to-warm-cream gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#fcf8f2');
  grad.addColorStop(0.55, '#f6efe4');
  grad.addColorStop(1, '#ece0ce');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 1024, 512);

  // Soft palette-knife horizontal combing lines
  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.14) * 0.5 + Math.cos(y * 0.05) * 0.5;
    const alpha = 0.04 + Math.abs(wave) * 0.06;
    ctx.strokeStyle = wave > 0 ? `rgba(255,255,255,${alpha})` : `rgba(196,174,148,${alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 32) {
      const oy = y + Math.sin(x * 0.012 + y * 0.08) * 2.2;
      if (x === 0) ctx.moveTo(x, oy);
      else ctx.lineTo(x, oy);
    }
    ctx.stroke();

    const bv = Math.round(128 + wave * 34);
    bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    for (let x = 0; x <= 1024; x += 32) {
      const oy = y + Math.sin(x * 0.012 + y * 0.08) * 2.2;
      if (x === 0) bCtx.moveTo(x, oy);
      else bCtx.lineTo(x, oy);
    }
    bCtx.stroke();
  }

  // Delicate vanilla bean flecks
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const r = 0.6 + Math.random() * 1.1;
    ctx.fillStyle = `rgba(92, 68, 48, ${0.14 + Math.random() * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, bumpMap };
}

/**
 * Rich layered internal cake cross-section texture:
 * Three golden vanilla sponge tiers interleaved with mascarpone buttercream
 * and glossy raspberry compote jam.
 */
export function createSliceInteriorTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [canvas, ctx] = createCanvas(512, 512);
  const [bumpCanvas, bCtx] = createCanvas(512, 512);

  // Outer frosting border base
  ctx.fillStyle = '#f8f2e8';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, 512, 512);

  // Define vertical bands (top frosting -> sponge -> cream/jam -> sponge -> cream/jam -> sponge -> bottom frosting)
  const bands: Array<{ y: number; h: number; type: 'frosting' | 'sponge' | 'cream' | 'jam' }> = [
    { y: 0, h: 36, type: 'frosting' },
    { y: 36, h: 118, type: 'sponge' },
    { y: 154, h: 24, type: 'cream' },
    { y: 178, h: 16, type: 'jam' },
    { y: 194, h: 116, type: 'sponge' },
    { y: 310, h: 24, type: 'cream' },
    { y: 334, h: 16, type: 'jam' },
    { y: 350, h: 132, type: 'sponge' },
    { y: 482, h: 30, type: 'frosting' },
  ];

  const outerPadRight = 26;

  for (const band of bands) {
    const w = band.type === 'frosting' ? 512 : 512 - outerPadRight;

    if (band.type === 'frosting') {
      const g = ctx.createLinearGradient(0, band.y, 0, band.y + band.h);
      g.addColorStop(0, '#fcf8f2');
      g.addColorStop(1, '#ede1d0');
      ctx.fillStyle = g;
      ctx.fillRect(0, band.y, w, band.h);
      bCtx.fillStyle = '#b4b4b4';
      bCtx.fillRect(0, band.y, w, band.h);
    } else if (band.type === 'cream') {
      const g = ctx.createLinearGradient(0, band.y, 0, band.y + band.h);
      g.addColorStop(0, '#fffaf1');
      g.addColorStop(0.5, '#f4e8d6');
      g.addColorStop(1, '#ebd9c0');
      ctx.fillStyle = g;
      ctx.fillRect(0, band.y, w, band.h);
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(0, band.y, w, band.h);
    } else if (band.type === 'jam') {
      const g = ctx.createLinearGradient(0, band.y, 0, band.y + band.h);
      g.addColorStop(0, '#a3283d');
      g.addColorStop(0.5, '#7e1a2c');
      g.addColorStop(1, '#5e1120');
      ctx.fillStyle = g;
      ctx.fillRect(0, band.y, w, band.h);
      // Tiny glistening berry seeds
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(255, 196, 180, ${0.22 + Math.random() * 0.25})`;
        ctx.beginPath();
        ctx.arc(Math.random() * w, band.y + Math.random() * band.h, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      bCtx.fillStyle = '#999999';
      bCtx.fillRect(0, band.y, w, band.h);
    } else {
      // Golden sponge crumb with warm toasted edges
      const g = ctx.createLinearGradient(0, band.y, 0, band.y + band.h);
      g.addColorStop(0, '#d8aa6a');
      g.addColorStop(0.14, '#e5bc7f');
      g.addColorStop(0.5, '#ecc891');
      g.addColorStop(0.86, '#e2b574');
      g.addColorStop(1, '#c99455');
      ctx.fillStyle = g;
      ctx.fillRect(0, band.y, w, band.h);

      bCtx.fillStyle = '#707070';
      bCtx.fillRect(0, band.y, w, band.h);

      // Organic aerated sponge pores (gives unmistakable cake texture!)
      for (let i = 0; i < 520; i++) {
        const px = Math.random() * w;
        const py = band.y + Math.random() * band.h;
        const pr = 1.0 + Math.random() * 3.4;
        const shade = Math.random();
        ctx.fillStyle =
          shade > 0.65
            ? `rgba(250, 224, 178, ${0.35 + Math.random() * 0.2})`
            : `rgba(148, 94, 42, ${0.22 + Math.random() * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 1.15, pr * 0.85, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();

        const bVal = shade > 0.65 ? 112 : 42;
        bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
        bCtx.beginPath();
        bCtx.ellipse(px, py, pr, pr * 0.8, 0, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  // Soft outer icing coat on the vertical edge
  ctx.fillStyle = '#f8f2e8';
  ctx.fillRect(512 - outerPadRight, 0, outerPadRight, 512);
  const edgeShadow = ctx.createLinearGradient(512 - outerPadRight - 8, 0, 512 - outerPadRight, 0);
  edgeShadow.addColorStop(0, 'rgba(90, 62, 34, 0)');
  edgeShadow.addColorStop(1, 'rgba(90, 62, 34, 0.22)');
  ctx.fillStyle = edgeShadow;
  ctx.fillRect(512 - outerPadRight - 8, 0, 8, 512);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

/**
 * Soft glowing radial particle sprite for candlelight halo, stardust, and smoke wisps.
 */
export function createSoftGlowTexture(inner = 'rgba(255,244,214,1)', mid = 'rgba(255,190,105,0.45)', outer = 'rgba(255,130,40,0)'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft smoky wisp texture (slightly irregular cloud tuft).
 */
export function createSmokeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, 'rgba(232, 224, 214, 0.65)');
  g.addColorStop(0.45, 'rgba(206, 198, 188, 0.28)');
  g.addColorStop(1, 'rgba(180, 172, 164, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Refined dark warm marble tabletop texture with faint champagne veining.
 */
export function createMarbleSurfaceTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1024);
  const g = ctx.createRadialGradient(512, 512, 40, 512, 512, 520);
  g.addColorStop(0, '#2c231c');
  g.addColorStop(0.55, '#1b1511');
  g.addColorStop(1, '#0e0a08');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  // Delicate organic veining
  for (let v = 0; v < 18; v++) {
    ctx.strokeStyle = `rgba(218, 192, 152, ${0.03 + Math.random() * 0.05})`;
    ctx.lineWidth = 0.7 + Math.random() * 1.6;
    ctx.beginPath();
    let x = Math.random() * 1024;
    let y = Math.random() * 1024;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += 40 + (Math.random() - 0.35) * 90;
      y += (Math.random() - 0.5) * 70;
      ctx.quadraticCurveTo(x - 20, y + 18, x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
