import * as THREE from 'three';

/**
 * Deterministic PRNG (Mulberry32) so procedural PBR surfaces look handcrafted
 * and consistent across reloads with zero external asset URLs.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PbrMapSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/**
 * Natural white oak wood grain (albedo + roughness + bump) with cathedral fibers,
 * subtle medullary flecks, and plank micro-variation.
 */
export function createOakPbrSet(maxAniso: number, repeatX = 1, repeatY = 1): PbrMapSet {
  const size = 512;
  const rng = mulberry32(104729);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#c8aa82';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(192,192,192)'; // ~0.75 satin matte oak
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(138,138,138)';
  bCtx.fillRect(0, 0, size, size);

  // Broad plank tonal shifts
  const planks = 4;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const shade = (rng() - 0.5) * 18;
    aCtx.fillStyle = `rgb(${200 + shade}, ${170 + shade * 0.85}, ${130 + shade * 0.65})`;
    aCtx.fillRect(0, p * ph, size, ph);

    // Subtle hairline plank seam
    aCtx.fillStyle = 'rgba(78, 52, 28, 0.24)';
    aCtx.fillRect(0, p * ph, size, 1.5);
    bCtx.fillStyle = 'rgb(84,84,84)';
    bCtx.fillRect(0, p * ph, size, 2);
    rCtx.fillStyle = 'rgb(228,228,228)';
    rCtx.fillRect(0, p * ph, size, 2);
  }

  // Organic layered grain fibers
  for (let i = 0; i < 420; i++) {
    const y0 = rng() * size;
    const amp = 2 + rng() * 9;
    const freq = 0.008 + rng() * 0.012;
    const phase = rng() * Math.PI * 2;
    const dark = rng() > 0.35;
    const lw = 0.6 + rng() * 1.9;

    aCtx.strokeStyle = dark
      ? `rgba(116, 82, 46, ${0.06 + rng() * 0.14})`
      : `rgba(232, 208, 174, ${0.06 + rng() * 0.1})`;
    aCtx.lineWidth = lw;
    aCtx.beginPath();

    rCtx.strokeStyle = dark ? 'rgba(222,222,222,0.18)' : 'rgba(155,155,155,0.14)';
    rCtx.lineWidth = lw;
    rCtx.beginPath();

    bCtx.strokeStyle = dark ? 'rgba(92,92,92,0.16)' : 'rgba(176,176,176,0.12)';
    bCtx.lineWidth = lw;
    bCtx.beginPath();

    for (let x = 0; x <= size; x += 16) {
      const y = y0 + Math.sin(x * freq + phase) * amp;
      if (x === 0) {
        aCtx.moveTo(x, y);
        rCtx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        aCtx.lineTo(x, y);
        rCtx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    }
    aCtx.stroke();
    rCtx.stroke();
    bCtx.stroke();
  }

  // Fine open oak pores
  for (let i = 0; i < 1200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 3 + rng() * 12;
    aCtx.fillStyle = `rgba(90, 62, 34, ${0.09 + rng() * 0.12})`;
    aCtx.fillRect(x, y, len, 1);
    bCtx.fillStyle = 'rgba(70,70,70,0.35)';
    bCtx.fillRect(x, y, len, 1);
  }

  const map = finalizeTexture(albedoC, true, repeatX, repeatY, maxAniso);
  const roughnessMap = finalizeTexture(roughC, false, repeatX, repeatY, maxAniso);
  const bumpMap = finalizeTexture(bumpC, false, repeatX, repeatY, maxAniso);
  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Honed architectural slate (deep blue-charcoal mineral stone with faint veining & micro-pits).
 */
export function createSlatePbrSet(maxAniso: number, repeatX = 1, repeatY = 1): PbrMapSet {
  const size = 512;
  const rng = mulberry32(42911);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#183241';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(168,168,168)'; // ~0.66 honed satin stone
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);

  // Soft mineral clouds
  for (let i = 0; i < 65; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 28 + rng() * 88;
    const lighter = rng() > 0.45;
    const grad = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, lighter ? 'rgba(54, 92, 114, 0.12)' : 'rgba(10, 22, 30, 0.16)');
    grad.addColorStop(1, 'rgba(24, 50, 65, 0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const rGrad = rCtx.createRadialGradient(x, y, 2, x, y, rad);
    rGrad.addColorStop(0, lighter ? 'rgba(130,130,130,0.2)' : 'rgba(210,210,210,0.2)');
    rGrad.addColorStop(1, 'rgba(168,168,168,0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Faint quartz mineral flecks
  for (let i = 0; i < 2200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const s = rng() < 0.85 ? 1 : 2;
    const v = rng();
    aCtx.fillStyle = v > 0.65 ? 'rgba(116,154,176,0.14)' : 'rgba(8,18,24,0.22)';
    aCtx.fillRect(x, y, s, s);
    bCtx.fillStyle = v > 0.5 ? 'rgba(162,162,162,0.28)' : 'rgba(92,92,92,0.32)';
    bCtx.fillRect(x, y, s, s);
  }

  const map = finalizeTexture(albedoC, true, repeatX, repeatY, maxAniso);
  const roughnessMap = finalizeTexture(roughC, false, repeatX, repeatY, maxAniso);
  const bumpMap = finalizeTexture(bumpC, false, repeatX, repeatY, maxAniso);
  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Brushed metal PBR map set (used for satin brass & bead-blasted anodized aluminium).
 */
export function createBrushedMetalPbrSet(
  baseHex: string,
  roughBase: number,
  maxAniso: number,
  seed = 7731,
): PbrMapSet {
  const size = 256;
  const rng = mulberry32(seed);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);

  const rv = Math.round(roughBase * 255);
  aCtx.fillStyle = baseHex;
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);

  // Fine directional horizontal brush lines
  for (let i = 0; i < 900; i++) {
    const y = rng() * size;
    const x = rng() * size;
    const len = 30 + rng() * 140;
    const light = rng() > 0.5;
    aCtx.fillStyle = light ? 'rgba(255,250,238,0.06)' : 'rgba(28,22,12,0.06)';
    aCtx.fillRect(x, y, len, 1);
    const rv2 = Math.max(24, Math.min(240, rv + (light ? -28 : 30)));
    rCtx.fillStyle = `rgba(${rv2},${rv2},${rv2},0.35)`;
    rCtx.fillRect(x, y, len, 1);
    bCtx.fillStyle = light ? 'rgba(154,154,154,0.28)' : 'rgba(102,102,102,0.28)';
    bCtx.fillRect(x, y, len, 1);
  }

  const map = finalizeTexture(albedoC, true, 1, 1, maxAniso);
  const roughnessMap = finalizeTexture(roughC, false, 1, 1, maxAniso);
  const bumpMap = finalizeTexture(bumpC, false, 1, 1, maxAniso);
  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Architectural plastered terrazzo studio floor with subtle tonal mottling and hairline drafting grid.
 */
export function createStudioFloorPbrSet(maxAniso: number): PbrMapSet {
  const size = 512;
  const rng = mulberry32(90210);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#e7eff4';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(220,220,220)'; // matte architectural plaster ~0.86
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);

  // Subtle architectural plaster clouding
  for (let i = 0; i < 48; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 40 + rng() * 110;
    const g = aCtx.createRadialGradient(x, y, 4, x, y, rad);
    g.addColorStop(0, rng() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(182,199,212,0.18)');
    g.addColorStop(1, 'rgba(231,239,244,0)');
    aCtx.fillStyle = g;
    aCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Micro terrazzo mineral specks
  for (let i = 0; i < 1400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = rng() < 0.8 ? 1 : 1.7;
    aCtx.fillStyle = rng() > 0.5 ? 'rgba(148,169,184,0.2)' : 'rgba(216,204,186,0.22)';
    aCtx.fillRect(x, y, r, r);
    bCtx.fillStyle = rng() > 0.5 ? 'rgba(148,148,148,0.25)' : 'rgba(108,108,108,0.22)';
    bCtx.fillRect(x, y, r, r);
  }

  // Fine architectural drafting grid
  aCtx.strokeStyle = 'rgba(17, 88, 124, 0.09)';
  aCtx.lineWidth = 1.5;
  bCtx.strokeStyle = 'rgba(102, 102, 102, 0.35)';
  bCtx.lineWidth = 1.5;
  for (let i = 0; i <= size; i += 64) {
    aCtx.beginPath();
    aCtx.moveTo(i, 0);
    aCtx.lineTo(i, size);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(0, i);
    aCtx.lineTo(size, i);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i, size);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, i);
    bCtx.lineTo(size, i);
    bCtx.stroke();
  }

  const map = finalizeTexture(albedoC, true, 12, 12, maxAniso);
  const roughnessMap = finalizeTexture(roughC, false, 12, 12, maxAniso);
  const bumpMap = finalizeTexture(bumpC, false, 12, 12, maxAniso);
  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Woven bookcloth linen bump map so hardcover technical books look tactile instead of plastic.
 */
export function createLinenBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = 'rgb(124,124,124)';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 4) {
    ctx.fillStyle = 'rgba(168,168,168,0.45)';
    ctx.fillRect(0, y, size, 1.5);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle = 'rgba(92,92,92,0.42)';
    ctx.fillRect(x, 0, 1.5, size);
  }
  return finalizeTexture(c, false, 2, 2, maxAniso);
}

/**
 * Stacked cream paper edges texture for realistic hardcover book page blocks.
 */
export function createPaperBlockTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const rng = mulberry32(5512);
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#f2eadc';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    const shade = Math.round((rng() - 0.5) * 20);
    ctx.fillStyle = `rgb(${214 + shade},${204 + shade},${186 + shade})`;
    ctx.fillRect(0, y, size, 1);
  }
  return finalizeTexture(c, true, 1, 1, maxAniso);
}

/**
 * Soft radial ground contact shadow texture (anchors every prop flush to the studio floor).
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.49,
  );
  grad.addColorStop(0, 'rgba(10, 26, 36, 0.44)');
  grad.addColorStop(0.45, 'rgba(10, 26, 36, 0.16)');
  grad.addColorStop(1, 'rgba(10, 26, 36, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural anodized slate & satin brass month header plaque
 * (replaces the old decorative scallop border with crisp editorial drafting geometry).
 */
export function createArchitecturalPlaqueTexture(
  monthLabel: string,
  yearText: string,
  sessionCount: number,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 192);

  // Rich brushed slate-teal gradient
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#174863');
  grad.addColorStop(1, '#0d2e42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Top sunlit specular hairline & crisp brass rule near bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(0, 0, c.width, 3);
  ctx.fillStyle = '#c9a363';
  ctx.fillRect(36, c.height - 20, c.width - 72, 3);

  // Architectural corner tick marks
  ctx.strokeStyle = 'rgba(201, 163, 99, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 20, c.width - 48, c.height - 40);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Eyebrow micro-label
  ctx.fillStyle = '#b8dcf0';
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CTRL+DATA+GROW  ·  CAMPUS SCHEDULE', 50, 50);

  ctx.fillStyle = '#f8fbfe';
  ctx.font = '700 58px "Segoe UI", Arial, sans-serif';
  const monthMaxW = 390;
  const monthWidth = Math.min(ctx.measureText(monthLabel).width, monthMaxW);
  ctx.fillText(monthLabel, 50, 108, monthMaxW);

  ctx.fillStyle = '#e8c88d';
  ctx.font = 'italic 700 58px "Times New Roman", Georgia, serif';
  ctx.fillText(yearText, 50 + monthWidth + 28, 108, 180);

  ctx.fillStyle = '#d4ecf8';
  ctx.font = '600 26px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `${sessionCount} session${sessionCount === 1 ? '' : 's'} scheduled`,
    c.width - 52,
    112,
    310,
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
