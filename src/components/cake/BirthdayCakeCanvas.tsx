import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createButtercreamTexture,
  createMarbleSurfaceTexture,
  createSliceInteriorTexture,
  createSmokeTexture,
  createSoftGlowTexture,
} from './cakeTextures';

export type CakePhase = 'idle' | 'blowing' | 'extinguished' | 'sliced' | 'reveal';

interface BirthdayCakeCanvasProps {
  phase: CakePhase;
  onWebGLFailed?: () => void;
  reducedMotion?: boolean;
}

interface CandleRuntime {
  group: THREE.Group;
  flamePivot: THREE.Group;
  flameOuter: THREE.Mesh;
  flameInner: THREE.Mesh;
  halo: THREE.Sprite;
  wick: THREE.Mesh;
  extinguishTime: number; // seconds after blow starts
  flickerOffset: number;
  smokeSpawnAccum: number;
  worldPos: THREE.Vector3;
  isExtinguished: boolean;
  onSlice: boolean;
}

interface SmokeParticle {
  sprite: THREE.Sprite;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  startScale: number;
  swirlPhase: number;
}

interface StardustParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  age: number;
  maxAge: number;
  active: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
}

function easeInOutQuart(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function createCrossSectionPlane(
  radius: number,
  height: number,
  theta: number,
  material: THREE.MeshStandardMaterial
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius, height);
  // Shift so u=0 (left edge) sits on cylinder center axis, u=1 (right edge) sits at outer rim
  geo.translate(radius / 2, 0, 0);
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.y = theta - Math.PI / 2;
  return mesh;
}

function createFlameGeometry(height: number, radius: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const segs = 16;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    // Teardrop profile: rounded bulb near bottom, slender curved tip at top
    const r = radius * Math.pow(Math.sin(t * Math.PI), 0.72) * (1 - t * 0.42);
    pts.push(new THREE.Vector2(Math.max(0.0005, r), t * height));
  }
  return new THREE.LatheGeometry(pts, 18);
}

export function BirthdayCakeCanvas({ phase, onWebGLFailed, reducedMotion = false }: BirthdayCakeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<CakePhase>(phase);
  const phaseStartRef = useRef<number>(0);
  const blowStartRef = useRef<number | null>(null);
  const sliceStartRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = phaseRef.current;
    phaseRef.current = phase;
    const now = performance.now() / 1000;
    phaseStartRef.current = now;
    if (phase === 'blowing' && prev === 'idle') {
      blowStartRef.current = now;
    }
    if (phase === 'sliced' && sliceStartRef.current === null) {
      sliceStartRef.current = now;
    }
  }, [phase]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLFailed?.();
      return;
    }

    const isMobileViewport = window.innerWidth < 768;
    const dpr = isMobileViewport
      ? Math.min(window.devicePixelRatio || 1, 1.5)
      : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isMobileViewport;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = container.clientWidth;
    const height = container.clientHeight;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);

    const updateCameraForViewport = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      // Pull back smoothly on narrow mobile viewports so the cake always breathes nicely
      const baseDist = aspect < 0.72 ? 10.6 : aspect < 1.0 ? 8.8 : 7.4;
      const camY = aspect < 0.72 ? 3.55 : 3.15;
      camera.position.set(0, camY, baseDist);
      camera.lookAt(0, 1.05, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateCameraForViewport();

    // ----- Procedural Textures -----
    const buttercream = createButtercreamTexture();
    const sliceInterior = createSliceInteriorTexture();
    const marbleTex = createMarbleSurfaceTexture();
    const glowTex = createSoftGlowTexture(
      'rgba(255, 248, 224, 1)',
      'rgba(255, 186, 92, 0.42)',
      'rgba(255, 120, 30, 0)'
    );
    const celebrationGlowTex = createSoftGlowTexture(
      'rgba(255, 232, 186, 0.55)',
      'rgba(218, 174, 112, 0.18)',
      'rgba(180, 120, 60, 0)'
    );
    const smokeTex = createSmokeTexture();

    // ----- Lighting -----
    const ambient = new THREE.AmbientLight('#f2dec4', 0.46);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight('#ffe9cc', '#2a1d14', 0.42);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#ffefd6', 1.45);
    keyLight.position.set(4.5, 7.2, 5.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#e8c391', 0.85);
    rimLight.position.set(-5.2, 3.8, -4.4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#f4d2c1', 0.35);
    fillLight.position.set(-4.0, 2.0, 3.8);
    scene.add(fillLight);

    // Real warm flickering candlelight cluster above the cake
    const candleLight = new THREE.PointLight('#ffb85c', 3.4, 9.5, 1.5);
    candleLight.position.set(0, 2.85, 0.25);
    candleLight.castShadow = false;
    scene.add(candleLight);

    // Subtle celebration rim glow that wakes up after candles go out
    const celebrationLight = new THREE.PointLight('#ffdca3', 0, 12, 1.3);
    celebrationLight.position.set(0, 3.6, 2.4);
    scene.add(celebrationLight);

    // Soft ambient backdrop halo behind the cake
    const backHaloMat = new THREE.SpriteMaterial({
      map: celebrationGlowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const backHalo = new THREE.Sprite(backHaloMat);
    backHalo.position.set(0, 1.75, -2.5);
    backHalo.scale.set(9.5, 7.2, 1);
    scene.add(backHalo);

    // ----- Materials -----
    const frostingMat = new THREE.MeshStandardMaterial({
      map: buttercream.map,
      bumpMap: buttercream.bumpMap,
      bumpScale: 0.018,
      roughness: 0.62,
      metalness: 0.02,
      color: '#fffbf4',
    });

    const frostingSwirlMat = new THREE.MeshStandardMaterial({
      color: '#faf1e4',
      roughness: 0.56,
      metalness: 0.02,
    });

    const blushSwirlMat = new THREE.MeshStandardMaterial({
      color: '#f2b8c9',
      roughness: 0.52,
      metalness: 0.03,
    });

    const sliceFaceMat = new THREE.MeshStandardMaterial({
      map: sliceInterior.map,
      bumpMap: sliceInterior.bumpMap,
      bumpScale: 0.028,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: '#d4b483',
      roughness: 0.24,
      metalness: 0.88,
    });

    const silkBandMat = new THREE.MeshStandardMaterial({
      color: '#9e1e3c',
      roughness: 0.36,
      metalness: 0.28,
    });

    const berryMat = new THREE.MeshPhysicalMaterial({
      color: '#b81d3f',
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.78,
      clearcoatRoughness: 0.14,
    });

    const darkBerryMat = new THREE.MeshPhysicalMaterial({
      color: '#6e1129',
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.65,
    });

    const leafMat = new THREE.MeshStandardMaterial({
      color: '#2d5a45',
      roughness: 0.46,
      metalness: 0.05,
    });

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: '#f5ebdc',
      roughness: 0.18,
      metalness: 0.22,
      clearcoat: 0.85,
    });

    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: '#f1ebe1',
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
    });

    const candleWaxIvory = new THREE.MeshStandardMaterial({
      color: '#fbf3e6',
      roughness: 0.46,
      metalness: 0.0,
      emissive: '#382210',
      emissiveIntensity: 0.18,
    });

    const candleWaxBlush = new THREE.MeshStandardMaterial({
      color: '#e7c9ba',
      roughness: 0.48,
      metalness: 0.0,
      emissive: '#3a1f12',
      emissiveIntensity: 0.18,
    });

    const wickMat = new THREE.MeshStandardMaterial({
      color: '#1f1814',
      roughness: 0.9,
    });

    const flameOuterMat = new THREE.MeshBasicMaterial({
      color: '#ff9d3b',
      transparent: true,
      opacity: 0.94,
    });

    const flameInnerMat = new THREE.MeshBasicMaterial({
      color: '#fff6cc',
      transparent: true,
      opacity: 0.98,
    });

    // ----- Dark Marble Tabletop -----
    const tableGeo = new THREE.CircleGeometry(7.2, 64);
    const tableMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      color: '#6e3447',
      roughness: 0.34,
      metalness: 0.16,
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.35;
    table.receiveShadow = true;
    scene.add(table);

    // ----- Cake Turntable Root Group -----
    const turntable = new THREE.Group();
    turntable.position.y = 0;
    scene.add(turntable);

    // ----- Ceramic & Brushed Gold Pedestal Stand -----
    const standGroup = new THREE.Group();
    turntable.add(standGroup);

    const plateTop = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.02, 0.11, 72), porcelainMat);
    plateTop.position.y = 0.24;
    plateTop.receiveShadow = true;
    plateTop.castShadow = true;
    standGroup.add(plateTop);

    const plateGoldRim = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.024, 16, 84), goldMat);
    plateGoldRim.rotation.x = Math.PI / 2;
    plateGoldRim.position.y = 0.285;
    standGroup.add(plateGoldRim);

    const pedestalStem = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.01, 0),
          new THREE.Vector2(1.06, 0),
          new THREE.Vector2(1.02, 0.06),
          new THREE.Vector2(0.68, 0.14),
          new THREE.Vector2(0.36, 0.34),
          new THREE.Vector2(0.33, 0.48),
          new THREE.Vector2(0.55, 0.56),
          new THREE.Vector2(0.01, 0.56),
        ],
        48
      ),
      porcelainMat
    );
    pedestalStem.position.y = -0.35;
    pedestalStem.receiveShadow = true;
    pedestalStem.castShadow = true;
    standGroup.add(pedestalStem);

    const baseGoldRing = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.018, 12, 64), goldMat);
    baseGoldRing.rotation.x = Math.PI / 2;
    baseGoldRing.position.y = -0.32;
    standGroup.add(baseGoldRing);

    // ----- Cake Geometry Parameters -----
    const cakeBottomY = 0.295;
    const cakeRadius = 1.62;
    const cakeHeight = 1.48;
    const sliceAngle = Math.PI / 5.2; // ~34.6° rich editorial slice
    const sliceHalf = sliceAngle / 2;
    const radialSegs = 64;

    const mainCakeGroup = new THREE.Group();
    const sliceGroup = new THREE.Group();
    turntable.add(mainCakeGroup);
    turntable.add(sliceGroup);

    // Main Cake Body (full circle minus the slice wedge)
    const mainBodyGeo = new THREE.CylinderGeometry(
      cakeRadius,
      cakeRadius * 1.012,
      cakeHeight,
      radialSegs,
      1,
      false,
      sliceHalf,
      Math.PI * 2 - sliceAngle
    );
    const mainBody = new THREE.Mesh(mainBodyGeo, frostingMat);
    mainBody.position.y = cakeBottomY + cakeHeight / 2;
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    mainCakeGroup.add(mainBody);

    // Main Cake Internal Cut Cross-Section Planes (sponge + raspberry + cream)
    const mainCutLeft = createCrossSectionPlane(cakeRadius, cakeHeight - 0.004, -sliceHalf, sliceFaceMat);
    mainCutLeft.position.y = cakeBottomY + cakeHeight / 2;
    mainCakeGroup.add(mainCutLeft);

    const mainCutRight = createCrossSectionPlane(cakeRadius, cakeHeight - 0.004, sliceHalf, sliceFaceMat);
    mainCutRight.position.y = cakeBottomY + cakeHeight / 2;
    mainCakeGroup.add(mainCutRight);

    // Subtle recessed shadow line on slice bottom inside cavity
    const goldBoard = new THREE.Mesh(
      new THREE.CylinderGeometry(cakeRadius + 0.07, cakeRadius + 0.08, 0.03, 72),
      goldMat
    );
    goldBoard.position.y = cakeBottomY + 0.005;
    standGroup.add(goldBoard);

    // Satin Champagne Silk Ribbon Band around base (split cleanly between main & slice)
    const ribbonH = 0.2;
    const mainRibbonGeo = new THREE.CylinderGeometry(
      cakeRadius + 0.026,
      cakeRadius + 0.03,
      ribbonH,
      radialSegs,
      1,
      true,
      sliceHalf,
      Math.PI * 2 - sliceAngle
    );
    const mainRibbon = new THREE.Mesh(mainRibbonGeo, silkBandMat);
    mainRibbon.position.y = cakeBottomY + ribbonH / 2 + 0.018;
    mainCakeGroup.add(mainRibbon);

    const sliceRibbonGeo = new THREE.CylinderGeometry(
      cakeRadius + 0.026,
      cakeRadius + 0.03,
      ribbonH,
      18,
      1,
      true,
      -sliceHalf,
      sliceAngle
    );
    const sliceRibbon = new THREE.Mesh(sliceRibbonGeo, silkBandMat);
    sliceRibbon.position.y = cakeBottomY + ribbonH / 2 + 0.018;
    sliceGroup.add(sliceRibbon);

    // Slice Body Wedge
    const sliceBodyGeo = new THREE.CylinderGeometry(
      cakeRadius,
      cakeRadius * 1.012,
      cakeHeight,
      20,
      1,
      false,
      -sliceHalf,
      sliceAngle
    );
    const sliceBody = new THREE.Mesh(sliceBodyGeo, frostingMat);
    sliceBody.position.y = cakeBottomY + cakeHeight / 2;
    sliceBody.castShadow = true;
    sliceBody.receiveShadow = true;
    sliceGroup.add(sliceBody);

    // Slice Internal Cross-Section Planes (slightly inset to eliminate z-fighting while seated)
    const sliceCutLeft = createCrossSectionPlane(cakeRadius - 0.004, cakeHeight - 0.006, -sliceHalf + 0.003, sliceFaceMat);
    sliceCutLeft.position.y = cakeBottomY + cakeHeight / 2;
    sliceGroup.add(sliceCutLeft);

    const sliceCutRight = createCrossSectionPlane(cakeRadius - 0.004, cakeHeight - 0.006, sliceHalf - 0.003, sliceFaceMat);
    sliceCutRight.position.y = cakeBottomY + cakeHeight / 2;
    sliceGroup.add(sliceCutRight);

    // ----- Helper to decide whether a polar angle belongs to the slice -----
    const belongsToSlice = (theta: number): boolean => {
      // normalize to [-PI, PI]
      let a = theta % (Math.PI * 2);
      if (a > Math.PI) a -= Math.PI * 2;
      if (a < -Math.PI) a += Math.PI * 2;
      return Math.abs(a) < sliceHalf - 0.025;
    };

    const topY = cakeBottomY + cakeHeight;

    // ----- Delicate Glossy Gold-Cream Drips around top edge -----
    const dripCount = 34;
    const dripMat = new THREE.MeshPhysicalMaterial({
      color: '#e6c999',
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    for (let i = 0; i < dripCount; i++) {
      const theta = (i / dripCount) * Math.PI * 2;
      // Avoid drips sitting right on the cut seam
      const norm = theta > Math.PI ? theta - Math.PI * 2 : theta;
      if (Math.abs(Math.abs(norm) - sliceHalf) < 0.055) continue;

      const dripLen = 0.14 + Math.sin(i * 2.13) * 0.12 + Math.cos(i * 3.7) * 0.07;
      const r = cakeRadius + 0.016;
      const dripGeo = new THREE.CapsuleGeometry(0.036, Math.max(0.06, dripLen), 6, 10);
      const drip = new THREE.Mesh(dripGeo, dripMat);
      drip.position.set(
        Math.sin(theta) * r,
        topY - dripLen * 0.52 - 0.02,
        Math.cos(theta) * r
      );
      (belongsToSlice(norm) ? sliceGroup : mainCakeGroup).add(drip);
    }

    // ----- Top Piped Buttercream Rosettes Ring -----
    const swirlCount = 24;
    const swirlGeo = new THREE.SphereGeometry(0.145, 14, 12);
    const tipGeo = new THREE.ConeGeometry(0.088, 0.13, 12);
    for (let i = 0; i < swirlCount; i++) {
      const theta = (i / swirlCount) * Math.PI * 2;
      const norm = theta > Math.PI ? theta - Math.PI * 2 : theta;
      if (Math.abs(Math.abs(norm) - sliceHalf) < 0.065) continue;

      const r = cakeRadius - 0.19;
      const swirl = new THREE.Group();
      const mat = i % 3 === 0 ? blushSwirlMat : frostingSwirlMat;
      const base = new THREE.Mesh(swirlGeo, mat);
      base.scale.set(1.05, 0.65, 1.05);
      base.castShadow = true;
      const tip = new THREE.Mesh(tipGeo, mat);
      tip.position.y = 0.085;
      tip.rotation.y = i * 0.7;
      tip.castShadow = true;
      swirl.add(base, tip);
      swirl.position.set(Math.sin(theta) * r, topY + 0.055, Math.cos(theta) * r);
      (belongsToSlice(norm) ? sliceGroup : mainCakeGroup).add(swirl);
    }

    // ----- Sugar Pearl Beads around Bottom & Top Rim -----
    const pearlGeo = new THREE.SphereGeometry(0.042, 10, 10);
    const pearlCount = 46;
    for (let i = 0; i < pearlCount; i++) {
      const theta = (i / pearlCount) * Math.PI * 2;
      const norm = theta > Math.PI ? theta - Math.PI * 2 : theta;
      if (Math.abs(Math.abs(norm) - sliceHalf) < 0.04) continue;

      const p = new THREE.Mesh(pearlGeo, i % 4 === 0 ? goldMat : pearlMat);
      const r = cakeRadius + 0.042;
      p.position.set(Math.sin(theta) * r, cakeBottomY + 0.05, Math.cos(theta) * r);
      (belongsToSlice(norm) ? sliceGroup : mainCakeGroup).add(p);
    }

    // ----- Fresh Ruby Berries & Botanical Leaves on Top -----
    const berryClusterAngles = [0, 0.78, 1.48, 2.35, 3.12, 3.92, 4.76, 5.45];
    const berryGeo = new THREE.SphereGeometry(0.095, 14, 12);
    const smallBerryGeo = new THREE.SphereGeometry(0.068, 12, 10);
    const leafGeo = new THREE.SphereGeometry(0.11, 10, 8);
    leafGeo.scale(1.6, 0.16, 0.65);

    berryClusterAngles.forEach((theta, idx) => {
      const norm = theta > Math.PI ? theta - Math.PI * 2 : theta;
      const target = belongsToSlice(norm) ? sliceGroup : mainCakeGroup;
      const r = idx === 0 ? 1.04 : 1.15 - (idx % 2) * 0.14;
      const cluster = new THREE.Group();

      const b1 = new THREE.Mesh(berryGeo, idx % 2 === 0 ? berryMat : darkBerryMat);
      b1.scale.set(1, 1.08, 1);
      b1.position.set(0, 0.095, 0);
      b1.castShadow = true;
      cluster.add(b1);

      if (idx % 2 === 0) {
        const b2 = new THREE.Mesh(smallBerryGeo, darkBerryMat);
        b2.position.set(0.11, 0.065, 0.07);
        cluster.add(b2);
      }

      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(-0.11, 0.045, -0.05);
      leaf.rotation.set(0.18, theta + 0.8, 0.25);
      cluster.add(leaf);

      cluster.position.set(Math.sin(theta) * r, topY + 0.02, Math.cos(theta) * r);
      target.add(cluster);
    });

    // Gold leaf flakes scattered gently on top
    const flakeGeo = new THREE.PlaneGeometry(0.085, 0.065);
    for (let i = 0; i < 12; i++) {
      const theta = (i / 12) * Math.PI * 2 + 0.21;
      const norm = theta > Math.PI ? theta - Math.PI * 2 : theta;
      const r = 0.45 + (i % 3) * 0.26;
      const flake = new THREE.Mesh(flakeGeo, goldMat);
      flake.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.14, Math.random() * Math.PI, Math.random() * 0.2);
      flake.position.set(Math.sin(theta) * r, topY + 0.012, Math.cos(theta) * r);
      (belongsToSlice(norm) ? sliceGroup : mainCakeGroup).add(flake);
    }

    // Center raised cream dome medallion holding subtle elegance
    const topperCream = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.14, 48, 1, false, sliceHalf + 0.05, Math.PI * 2 - sliceAngle - 0.1), frostingSwirlMat);
    topperCream.position.y = topY + 0.045;
    topperCream.receiveShadow = true;
    mainCakeGroup.add(topperCream);

    // Subtle delicate cake-topper halo ring (gold wire heartless minimalist circle)
    const sliceTopper = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.14, 16, 1, false, -sliceHalf + 0.03, sliceAngle - 0.06), frostingSwirlMat);
    sliceTopper.position.y = topY + 0.045;
    sliceGroup.add(sliceTopper);

    // ----- 7 Sculpted Tapered Beeswax Candles -----
    const candleConfigs: Array<{ theta: number; r: number; h: number; blush: boolean; onSlice: boolean }> = [
      { theta: -2.4, r: 0.72, h: 0.78, blush: false, onSlice: false },
      { theta: -1.62, r: 0.74, h: 0.92, blush: true, onSlice: false },
      { theta: -0.92, r: 0.7, h: 0.84, blush: false, onSlice: false },
      { theta: 0.0, r: 0.76, h: 0.88, blush: true, onSlice: true }, // rides out with the slice!
      { theta: 0.95, r: 0.72, h: 0.82, blush: false, onSlice: false },
      { theta: 1.72, r: 0.75, h: 0.96, blush: true, onSlice: false },
      { theta: 2.52, r: 0.7, h: 0.8, blush: false, onSlice: false },
    ];

    const flameOuterGeo = createFlameGeometry(0.27, 0.068);
    const flameInnerGeo = createFlameGeometry(0.16, 0.036);

    const candles: CandleRuntime[] = [];

    candleConfigs.forEach((cfg, idx) => {
      const cGroup = new THREE.Group();
      const x = Math.sin(cfg.theta) * cfg.r;
      const z = Math.cos(cfg.theta) * cfg.r;

      // Brass mini candle holder drip cup
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.048, 0.05, 16), goldMat);
      cup.position.y = 0.025;
      cGroup.add(cup);

      // Tapered candle body
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.048, cfg.h, 18),
        cfg.blush ? candleWaxBlush : candleWaxIvory
      );
      stick.position.y = 0.04 + cfg.h / 2;
      stick.castShadow = true;
      cGroup.add(stick);

      // Subtle gold stripe band near candle base
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0465, 0.0475, 0.03, 18), goldMat);
      band.position.y = 0.14;
      cGroup.add(band);

      // Melted wax teardrop
      const waxDrop = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.011, 0.08 + (idx % 3) * 0.03, 4, 6),
        cfg.blush ? candleWaxBlush : candleWaxIvory
      );
      waxDrop.position.set(0.04, cfg.h - 0.05, 0.01);
      cGroup.add(waxDrop);

      // Dark cotton wick
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.075, 8), wickMat);
      wick.position.y = 0.04 + cfg.h + 0.032;
      cGroup.add(wick);

      // Flame Pivot at wick tip (allows bending right during wind gust!)
      const flamePivot = new THREE.Group();
      flamePivot.position.y = 0.04 + cfg.h + 0.062;
      cGroup.add(flamePivot);

      const flameOuter = new THREE.Mesh(flameOuterGeo, flameOuterMat.clone());
      flameOuter.position.y = -0.01;
      flamePivot.add(flameOuter);

      const flameInner = new THREE.Mesh(flameInnerGeo, flameInnerMat.clone());
      flameInner.position.y = 0.01;
      flamePivot.add(flameInner);

      const haloMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.set(0, 0.11, 0);
      halo.scale.set(0.75, 0.75, 1);
      flamePivot.add(halo);

      cGroup.position.set(x, topY + 0.105, z);
      (cfg.onSlice ? sliceGroup : mainCakeGroup).add(cGroup);

      // Stagger extinguish time left-to-right roughly by screen X at blow time
      candles.push({
        group: cGroup,
        flamePivot,
        flameOuter,
        flameInner,
        halo,
        wick,
        extinguishTime: 0.55 + (idx / candleConfigs.length) * 0.42,
        flickerOffset: idx * 1.73,
        smokeSpawnAccum: 0,
        worldPos: new THREE.Vector3(),
        isExtinguished: false,
        onSlice: cfg.onSlice,
      });
    });

    // ----- Smoke Wisps Pool -----
    const smokeGroup = new THREE.Group();
    scene.add(smokeGroup);
    const smokeParticles: SmokeParticle[] = [];

    const spawnSmoke = (origin: THREE.Vector3) => {
      const mat = new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.copy(origin);
      const startScale = 0.16 + Math.random() * 0.08;
      sp.scale.set(startScale, startScale, 1);
      smokeGroup.add(sp);
      smokeParticles.push({
        sprite: sp,
        vel: new THREE.Vector3(0.45 + Math.random() * 0.42, 0.55 + Math.random() * 0.35, (Math.random() - 0.5) * 0.18),
        age: 0,
        maxAge: 2.2 + Math.random() * 1.1,
        startScale,
        swirlPhase: Math.random() * Math.PI * 2,
      });
    };

    // ----- Celebratory Champagne Gold Stardust Motes -----
    const dustGroup = new THREE.Group();
    scene.add(dustGroup);
    const dustGeo = new THREE.OctahedronGeometry(0.032, 0);
    const stardust: StardustParticle[] = [];
    for (let i = 0; i < 62; i++) {
      const m = new THREE.Mesh(
        dustGeo,
        new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? '#fff2cf' : i % 2 === 0 ? '#e3bd7d' : '#f0c9b1',
          transparent: true,
          opacity: 0,
        })
      );
      m.visible = false;
      dustGroup.add(m);
      stardust.push({
        mesh: m,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        age: 0,
        maxAge: 2.4 + Math.random() * 1.4,
        active: false,
      });
    }

    const triggerStardustBurst = () => {
      stardust.forEach((p, idx) => {
        const angle = (idx / stardust.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const speed = 0.75 + Math.random() * 1.7;
        p.mesh.position.set(
          Math.sin(angle) * (0.25 + Math.random() * 0.65),
          1.45 + Math.random() * 0.55,
          Math.cos(angle) * (0.25 + Math.random() * 0.65)
        );
        p.vel.set(Math.sin(angle) * speed * 0.8, 1.3 + Math.random() * 1.6, Math.cos(angle) * speed * 0.85);
        p.rotVel.set(Math.random() * 4, Math.random() * 4, Math.random() * 4);
        p.age = -Math.random() * 0.25;
        p.active = true;
        p.mesh.visible = true;
      });
    };

    // Subtle floating ambient golden dust in the dark room (always present)
    const ambientDustCount = 45;
    const ambientDustPositions = new Float32Array(ambientDustCount * 3);
    for (let i = 0; i < ambientDustCount; i++) {
      ambientDustPositions[i * 3] = (Math.random() - 0.5) * 9.5;
      ambientDustPositions[i * 3 + 1] = Math.random() * 4.5;
      ambientDustPositions[i * 3 + 2] = (Math.random() - 0.5) * 7.5 - 0.5;
    }
    const ambientDustGeo = new THREE.BufferGeometry();
    ambientDustGeo.setAttribute('position', new THREE.BufferAttribute(ambientDustPositions, 3));
    const ambientDustMat = new THREE.PointsMaterial({
      color: '#ebd0a0',
      size: 0.055,
      map: glowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ambientDust = new THREE.Points(ambientDustGeo, ambientDustMat);
    scene.add(ambientDust);

    // ----- Animation Loop -----
    let rafId = 0;
    let lastTime = performance.now() / 1000;
    let rotationAngle = -0.35; // elegant initial 3/4 view showing berries & front slice silhouette
    let stardustFired = false;
    let sliceProgress = 0;
    let targetLockStartRot: number | null = null;
    const desiredSliceFacingAngle = 0.46; // slice slides dramatically toward front-right!

    const onResize = () => updateCameraForViewport();
    window.addEventListener('resize', onResize);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now() / 1000;
      const dt = Math.min(now - lastTime, 0.05);
      lastTime = now;
      const curPhase = phaseRef.current;

      // ---- Rotation ----
      if (curPhase === 'idle') {
        if (!reducedMotion) {
          rotationAngle += dt * 0.22; // gentle, serene 360° turntable spin
        }
        turntable.rotation.y = rotationAngle;
      } else if (curPhase === 'blowing' || curPhase === 'extinguished') {
        if (targetLockStartRot === null) {
          // Find nearest modulo turn to face desiredSliceFacingAngle smoothly
          const diff = Math.atan2(
            Math.sin(desiredSliceFacingAngle - rotationAngle),
            Math.cos(desiredSliceFacingAngle - rotationAngle)
          );
          targetLockStartRot = rotationAngle + diff;
        }
        const elapsed = blowStartRef.current !== null ? now - blowStartRef.current : 0;
        const alignT = easeInOutQuart(Math.min(elapsed / 1.15, 1));
        turntable.rotation.y = THREE.MathUtils.lerp(rotationAngle, targetLockStartRot, alignT);
      } else if (curPhase === 'sliced' || curPhase === 'reveal') {
        // Gentle floating camera showcase angle after slice separates
        if (targetLockStartRot !== null) {
          turntable.rotation.y = targetLockStartRot + Math.sin((now - phaseStartRef.current) * 0.55) * 0.08;
        }
      }

      // ---- Ambient floating dust ----
      ambientDust.rotation.y += dt * 0.03;
      const posAttr = ambientDustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ambientDustCount; i++) {
        let y = posAttr.getY(i) + dt * (0.04 + (i % 4) * 0.015);
        if (y > 4.6) y = 0.0;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      // ---- Candles: flicker, wind bend, extinguish & smoke ----
      const blowElapsed = blowStartRef.current !== null ? now - blowStartRef.current : -1;
      let litCount = 0;
      let avgLightPower = 0;

      // Sort-order left-to-right dynamically at blow moment
      candles.forEach((c) => {
        const flicker =
          Math.sin(now * 9.5 + c.flickerOffset) * 0.08 +
          Math.sin(now * 18.2 + c.flickerOffset * 1.4) * 0.045;

        if (curPhase === 'idle') {
          litCount++;
          avgLightPower += 1;
          c.flamePivot.rotation.z = flicker * 0.45;
          c.flamePivot.rotation.x = Math.cos(now * 6.2 + c.flickerOffset) * 0.04;
          const sy = 1 + flicker * 0.7;
          c.flamePivot.scale.set(1 - flicker * 0.25, sy, 1 - flicker * 0.25);
          (c.halo.material as THREE.SpriteMaterial).opacity = 0.68 + flicker * 0.5;
        } else if (blowElapsed >= 0) {
          // Determine extinguish cutoff using candle's actual X screen position once blow started
          const screenX = c.worldPos.x;
          const dynamicCutoff = 0.42 + THREE.MathUtils.clamp((screenX + 1.1) / 2.2, 0, 1) * 0.55;
          const cutoff = c.extinguishTime > 0 ? Math.min(c.extinguishTime, dynamicCutoff + 0.14) : dynamicCutoff;

          if (blowElapsed < cutoff) {
            litCount++;
            const windFactor = easeOutCubic(Math.min(blowElapsed / cutoff, 1));
            avgLightPower += 1 - windFactor * 0.45;
            // Bend flame violently toward the right (+X -> negative rotation.z in Three.js!)
            const gustJitter = Math.sin(now * 38 + c.flickerOffset) * 0.18;
            c.flamePivot.rotation.z = -windFactor * (1.05 + gustJitter);
            c.flamePivot.rotation.x = Math.sin(now * 24 + c.flickerOffset) * 0.12;
            c.flamePivot.scale.set(
              1 - windFactor * 0.2,
              1 + windFactor * 0.48 - Math.pow(windFactor, 3) * 0.55,
              1
            );
            (c.halo.material as THREE.SpriteMaterial).opacity = 0.72 * (1 - windFactor * 0.5);
          } else {
            // Extinguish smoothly over 0.22s
            if (!c.isExtinguished) {
              c.isExtinguished = true;
              // Immediate puff of smoke on wick tip
              c.wick.getWorldPosition(c.worldPos);
              c.worldPos.y += 0.04;
              for (let s = 0; s < 3; s++) spawnSmoke(c.worldPos);
            }
            const outElapsed = blowElapsed - cutoff;
            const shrink = Math.max(0, 1 - outElapsed / 0.18);
            c.flameOuter.visible = shrink > 0.02;
            c.flameInner.visible = shrink > 0.02;
            c.flamePivot.scale.setScalar(shrink);
            (c.halo.material as THREE.SpriteMaterial).opacity = shrink * 0.4;

            // Keep soft smoke wisps curling upward for ~2.6s after extinguishing
            if (outElapsed < 2.6) {
              c.smokeSpawnAccum += dt;
              if (c.smokeSpawnAccum > 0.11 + Math.random() * 0.09) {
                c.smokeSpawnAccum = 0;
                c.wick.getWorldPosition(c.worldPos);
                c.worldPos.y += 0.045;
                spawnSmoke(c.worldPos);
              }
            }
          }
        }
        c.group.getWorldPosition(c.worldPos);
      });

      // ---- Update Smoke Particles ----
      for (let i = smokeParticles.length - 1; i >= 0; i--) {
        const p = smokeParticles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          smokeGroup.remove(p.sprite);
          (p.sprite.material as THREE.SpriteMaterial).dispose();
          smokeParticles.splice(i, 1);
          continue;
        }
        const life = p.age / p.maxAge;
        // Drift rightward as residual breeze fades, curling gently upward
        p.sprite.position.x += (p.vel.x * Math.pow(1 - life, 0.85) + Math.sin(p.age * 3.8 + p.swirlPhase) * 0.16) * dt;
        p.sprite.position.y += p.vel.y * dt;
        p.sprite.position.z += p.vel.z * dt;
        const sc = p.startScale + life * 0.58;
        p.sprite.scale.set(sc, sc * 1.15, 1);
        const alpha = Math.sin(life * Math.PI) * 0.38 * (1 - life * 0.45);
        (p.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, alpha);
      }

      // ---- Dynamic Candlelight vs Celebration Glow ----
      if (litCount > 0) {
        const targetIntensity = (avgLightPower / candles.length) * (3.2 + Math.sin(now * 11) * 0.25);
        candleLight.intensity = THREE.MathUtils.lerp(candleLight.intensity, targetIntensity, 0.16);
      } else {
        candleLight.intensity = THREE.MathUtils.lerp(candleLight.intensity, 0.25, 0.06);
        // Warm celebratory atmosphere blooms gently
        celebrationLight.intensity = THREE.MathUtils.lerp(celebrationLight.intensity, 2.35, 0.04);
        ambient.intensity = THREE.MathUtils.lerp(ambient.intensity, 0.72, 0.03);
        backHaloMat.opacity = THREE.MathUtils.lerp(backHaloMat.opacity, 0.82, 0.03);
        backHalo.scale.x = THREE.MathUtils.lerp(backHalo.scale.x, 12.0, 0.02);
        backHalo.scale.y = THREE.MathUtils.lerp(backHalo.scale.y, 9.2, 0.02);
      }

      // ---- Cake Slice Separation Animation ----
      if (curPhase === 'sliced' || curPhase === 'reveal') {
        if (!stardustFired) {
          stardustFired = true;
          triggerStardustBurst();
        }
        const sElapsed = sliceStartRef.current !== null ? now - sliceStartRef.current : 0;
        sliceProgress = easeOutCubic(Math.min(sElapsed / 1.35, 1));
        const hover = sElapsed > 1.1 ? Math.sin((sElapsed - 1.1) * 2.2) * 0.038 : 0;

        // Move straight out along the slice's radial bisector (+Z) with graceful lift & 3D tilt!
        const slideDist = sliceProgress * 1.18;
        const liftY = sliceProgress * 0.22 + hover;
        sliceGroup.position.set(0, liftY, slideDist);
        sliceGroup.rotation.x = sliceProgress * 0.075;
        sliceGroup.rotation.z = -sliceProgress * 0.055;
      }

      // ---- Stardust Celebration Burst ----
      for (const p of stardust) {
        if (!p.active) continue;
        p.age += dt;
        if (p.age < 0) continue;
        if (p.age > p.maxAge) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        p.vel.y -= 1.55 * dt; // soft graceful gravity
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
        p.mesh.rotation.z += p.rotVel.z * dt;
        const life = p.age / p.maxAge;
        const mat = p.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(life * Math.PI) * 0.9;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      buttercream.map.dispose();
      buttercream.bumpMap.dispose();
      sliceInterior.map.dispose();
      sliceInterior.bumpMap.dispose();
      marbleTex.dispose();
      glowTex.dispose();
      celebrationGlowTex.dispose();
      smokeTex.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onWebGLFailed, reducedMotion]);

  return <div ref={containerRef} className="cake-canvas-host" />;
}
