// Generator tekstur prosedural berbasis HTML Canvas (tanpa mengunduh gambar).
import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Tekstur aspal jalan lurus (orientasi vertikal di tekstur -> sumbu Z)
export function createRoadSegmentTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  // Aspal dasar + sedikit bintik tekstur
  ctx.fillStyle = '#3c4048';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const v = 52 + (i % 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Garis tepi putih halus
  ctx.fillStyle = 'rgba(235, 238, 240, 0.72)';
  ctx.fillRect(10, 0, 5, 256);
  ctx.fillRect(241, 0, 5, 256);

  // Garis tengah putus-putus kuning
  ctx.fillStyle = '#e5b94c';
  for (let y = 12; y < 256; y += 64) {
    ctx.fillRect(124, y, 8, 36);
  }

  return finalizeTexture(c, 1, 1);
}

// Tekstur persimpangan jalan dengan zebra cross di 4 sisi
export function createIntersectionTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#3a3e46';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    const v = 52 + (i % 20);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Zebra cross di keempat sisi persimpangan
  ctx.fillStyle = 'rgba(240, 242, 245, 0.84)';
  const stripeCount = 7;
  const start = 28;
  const span = 200;
  const step = span / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const pos = start + i * step + 4;
    const w = step - 10;
    // Utara & Selatan
    ctx.fillRect(pos, 6, w, 26);
    ctx.fillRect(pos, 224, w, 26);
    // Barat & Timur
    ctx.fillRect(6, pos, 26, w);
    ctx.fillRect(224, pos, 26, w);
  }

  // Garis berhenti halus
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(26, 36, 94, 4);
  ctx.fillRect(136, 216, 94, 4);
  ctx.fillRect(36, 136, 4, 94);
  ctx.fillRect(216, 26, 4, 94);

  return finalizeTexture(c, 1, 1);
}

// Tekstur ubin trotoar beton
export function createSidewalkTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#aeb0b3';
  ctx.fillRect(0, 0, 256, 256);

  // Variasi warna ubin halus
  const tile = 64;
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const shade = 168 + ((gx * 7 + gy * 13) % 14);
      ctx.fillStyle = `rgb(${shade},${shade - 1},${shade - 3})`;
      ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
    }
  }

  // Nat antar ubin
  ctx.strokeStyle = 'rgba(80, 84, 88, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  return finalizeTexture(c, 10, 10);
}

// Tekstur rumput taman
export function createGrassTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4e8a4e';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 89) % 256;
    const y = (i * 151) % 256;
    const g = 118 + (i % 45);
    ctx.fillStyle = `rgb(${62 + (i % 20)},${g},${56 + (i % 18)})`;
    ctx.fillRect(x, y, 3, 3);
  }
  return finalizeTexture(c, 5, 5);
}

// Cache tekstur fasad gedung (siang + peta emisi jendela malam)
const facadeCache = new Map();

export function getBuildingFacadeTextures(wallColor, accentColor, styleIndex, seed) {
  const key = `${wallColor}_${accentColor}_${styleIndex}_${seed % 5}`;
  if (facadeCache.has(key)) return facadeCache.get(key);

  const w = 256;
  const h = 512;
  const diffCanvas = makeCanvas(w, h);
  const emCanvas = makeCanvas(w, h);
  const dCtx = diffCanvas.getContext('2d');
  const eCtx = emCanvas.getContext('2d');

  // Dinding dasar
  dCtx.fillStyle = wallColor;
  dCtx.fillRect(0, 0, w, h);

  // Peta emisi hitam di luar jendela menyala
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Lantai dasar (toko / lobi)
  const groundH = 68;
  dCtx.fillStyle = accentColor;
  dCtx.fillRect(0, h - groundH, w, groundH);

  // Garis pemisah lantai
  const floors = 8;
  const cols = styleIndex === 0 ? 4 : styleIndex === 1 ? 5 : 3;
  const usableH = h - groundH - 18;
  const floorH = usableH / floors;
  const colW = w / cols;

  // Garis lis horizontal
  dCtx.fillStyle = accentColor;
  for (let f = 0; f <= floors; f++) {
    const y = 12 + f * floorH;
    dCtx.fillRect(0, y - 3, w, 4);
  }

  // Jendela di tiap lantai
  let r = (seed * 9301 + 49297) % 233280;
  const nextRand = () => {
    r = (r * 9301 + 49297) % 233280;
    return r / 233280;
  };

  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const padX = styleIndex === 2 ? 6 : 10;
      const padY = 9;
      const wx = c * colW + padX;
      const wy = 14 + f * floorH + padY;
      const ww = colW - padX * 2;
      const wh = floorH - padY * 2 - 2;

      // Bingkai jendela
      dCtx.fillStyle = accentColor;
      dCtx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      // Kaca siang (biru langit reflektif)
      const grad = dCtx.createLinearGradient(wx, wy, wx, wy + wh);
      grad.addColorStop(0, '#5a8ab0');
      grad.addColorStop(1, '#314f68');
      dCtx.fillStyle = grad;
      dCtx.fillRect(wx, wy, ww, wh);

      // Pantulan diagonal halus
      dCtx.fillStyle = 'rgba(225, 242, 255, 0.24)';
      dCtx.fillRect(wx + 2, wy + 2, ww * 0.4, wh * 0.48);

      // Jendela menyala di malam hari (~58% kamar menyala, variasi hangat/putih)
      const litRoll = nextRand();
      if (litRoll < 0.58) {
        const warm = litRoll < 0.42;
        eCtx.fillStyle = warm ? '#ffcf7d' : '#cfe8ff';
        eCtx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
      }
    }
  }

  // Jendela etalase lantai dasar
  for (let c = 0; c < 3; c++) {
    const sx = 16 + c * 80;
    const sy = h - groundH + 14;
    const sw = 62;
    const sh = groundH - 22;
    dCtx.fillStyle = '#253947';
    dCtx.fillRect(sx, sy, sw, sh);
    // Etalase selalu hangat menyala di malam hari
    eCtx.fillStyle = '#ffd996';
    eCtx.fillRect(sx + 2, sy + 2, sw - 4, sh - 4);
  }

  const map = finalizeTexture(diffCanvas, 1, 1, true);
  const emissiveMap = finalizeTexture(emCanvas, 1, 1, true);
  const bundle = { map, emissiveMap };
  facadeCache.set(key, bundle);
  return bundle;
}

// Tekstur gradasi kerucut cahaya halus (memudar mulus ke 0 di ujung terbuka agar tidak ada garis potong tajam)
let beamFadeTextureCache = null;
export function getBeamFadeTexture() {
  if (beamFadeTextureCache) return beamFadeTextureCache;
  const c = makeCanvas(32, 128);
  const ctx = c.getContext('2d');
  // V=1 (atas kanvas = ujung puncak/sumber cahaya) -> V=0 (bawah kanvas = ujung lebar yang memudar hilang)
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, 'rgba(255, 245, 210, 0.85)');
  g.addColorStop(0.28, 'rgba(255, 236, 185, 0.48)');
  g.addColorStop(0.7, 'rgba(255, 224, 160, 0.14)');
  g.addColorStop(1.0, 'rgba(255, 220, 150, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  beamFadeTextureCache = tex;
  return tex;
}

// Tekstur lingkaran cahaya lembut (untuk kolam lampu jalan & lampu mobil di malam hari)
let glowTextureCache = null;
export function getSoftGlowTexture() {
  if (glowTextureCache) return glowTextureCache;
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 240, 195, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 220, 150, 0.48)');
  g.addColorStop(0.7, 'rgba(255, 200, 110, 0.14)');
  g.addColorStop(1, 'rgba(255, 200, 110, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  glowTextureCache = tex;
  return tex;
}
