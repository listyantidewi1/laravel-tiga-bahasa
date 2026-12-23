// Pembuat tekstur prosedural berbasis CanvasTexture (tanpa file gambar eksternal).
import * as THREE from 'three';
import { mulberry32 } from './config.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

export function createAsphaltTexture(repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = makeCanvas(256, 256);
  const rand = mulberry32(101);
  ctx.fillStyle = '#383b40';
  ctx.fillRect(0, 0, 256, 256);

  // Bintik agregat aspal
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = 42 + Math.floor(rand() * 32);
    ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 3})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Sedikit goresan/jejak ban
  ctx.fillStyle = 'rgba(25,27,30,0.18)';
  ctx.fillRect(48, 0, 32, 256);
  ctx.fillRect(176, 0, 32, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSidewalkTexture(repeatX = 6, repeatY = 6) {
  const { canvas, ctx } = makeCanvas(256, 256);
  const rand = mulberry32(202);
  ctx.fillStyle = '#b4b2aa';
  ctx.fillRect(0, 0, 256, 256);

  // Pola ubin paving
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const v = 166 + Math.floor(rand() * 22);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  ctx.strokeStyle = 'rgba(90,88,82,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const rand = mulberry32(303);
  ctx.fillStyle = '#4e7844';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const g = 100 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${55 + Math.floor(rand() * 25)},${g},${48 + Math.floor(rand() * 20)})`;
    ctx.fillRect(x, y, 2, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Menghasilkan pasangan tekstur fasad gedung (diffuse + emissive untuk jendela malam).
 */
export function createBuildingFacadeTextures(palette, seed) {
  const w = 256;
  const h = 256;
  const diff = makeCanvas(w, h);
  const emis = makeCanvas(w, h);
  const rand = mulberry32(seed);

  diff.ctx.fillStyle = palette.wall;
  diff.ctx.fillRect(0, 0, w, h);
  emis.ctx.fillStyle = '#000000';
  emis.ctx.fillRect(0, 0, w, h);

  // Tekstur dinding lembut & garis lantai
  for (let i = 0; i < 800; i++) {
    const alpha = 0.03 + rand() * 0.05;
    diff.ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    diff.ctx.fillRect(rand() * w, rand() * h, 4, 2);
  }

  const cols = 4 + Math.floor(rand() * 3); // 4..6 kolom
  const rows = 5 + Math.floor(rand() * 4); // 5..8 lantai per tile
  const cellW = w / cols;
  const cellH = h / rows;
  const padX = cellW * 0.18;
  const padY = cellH * 0.22;
  const style = Math.floor(rand() * 3); // variasi model jendela

  for (let r = 0; r < rows; r++) {
    // Sabuk beton horizontal antar lantai
    diff.ctx.fillStyle = palette.trim;
    diff.ctx.fillRect(0, r * cellH, w, 3);

    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + padX;
      const wy = r * cellH + padY;
      const ww = cellW - padX * 2;
      const wh = cellH - padY * 1.65;

      // Bingkai jendela
      diff.ctx.fillStyle = palette.trim;
      diff.ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      if (style === 1) {
        // Gaya strip horizontal modern
        diff.ctx.fillStyle = palette.glass;
        diff.ctx.fillRect(c * cellW + 2, wy, cellW - 4, wh * 0.85);
      } else {
        diff.ctx.fillStyle = palette.glass;
        diff.ctx.fillRect(wx, wy, ww, wh);
        // Pantulan kaca tipis
        diff.ctx.fillStyle = 'rgba(200,230,255,0.16)';
        diff.ctx.fillRect(wx + 2, wy + 2, ww * 0.38, wh - 4);
      }

      // Sebagian jendela menyala hangat/putih di malam hari
      if (rand() < 0.44) {
        const warm = rand();
        const color = warm < 0.65 ? '#ffcf7a' : warm < 0.88 ? '#ffe7b3' : '#a8d6ff';
        const alpha = 0.55 + rand() * 0.45;
        emis.ctx.fillStyle = color;
        emis.ctx.globalAlpha = alpha;
        if (style === 1) {
          emis.ctx.fillRect(c * cellW + 4, wy + 2, cellW - 8, wh * 0.72);
        } else {
          emis.ctx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
        }
        emis.ctx.globalAlpha = 1;
      }
    }
  }

  // Aksen vertikal tipis pada gaya 2
  if (style === 2) {
    diff.ctx.fillStyle = palette.accent;
    diff.ctx.fillRect(0, 0, 10, h);
    diff.ctx.fillRect(w - 10, 0, 10, h);
  }

  const map = new THREE.CanvasTexture(diff.canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(emis.canvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

/**
 * Tekstur lingkaran cahaya lembut (untuk pool cahaya lampu jalan & lampu mobil).
 */
export function createGlowDiscTexture(innerColor = 'rgba(255,220,145,0.9)', outerColor = 'rgba(255,200,110,0)') {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.45, innerColor.replace(/[\d.]+\)$/, '0.35)'));
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tekstur sorot lampu mobil (kerucut lembut di aspal).
 */
export function createHeadlightConeTexture() {
  const { canvas, ctx } = makeCanvas(128, 256);
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
  g.addColorStop(0.5, 'rgba(255, 240, 185, 0.22)');
  g.addColorStop(1, 'rgba(255, 235, 175, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(46, 256);
  ctx.lineTo(82, 256);
  ctx.lineTo(124, 0);
  ctx.lineTo(4, 0);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
