// Semua tekstur dibuat dengan kode (canvas 2D + noise prosedural). Tidak ada gambar dari luar.
import * as THREE from 'three';
import { makeNoise, rng, clamp } from './util.js';

const N = makeNoise(11);

function kanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function keTekstur(c, { srgb = true, repeat = [1, 1], aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

// Isi piksel per piksel: fn(x, y) -> [r,g,b] (0..255)
function isiPiksel(c, fn) {
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(c.width, c.height);
  const d = img.data;
  let k = 0;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const v = fn(x, y);
      d[k++] = v[0]; d[k++] = v[1]; d[k++] = v[2]; d[k++] = v.length > 3 ? v[3] : 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return ctx;
}

// ---------- KAYU (papan meja) ----------
export function teksturKayu({ papan = 4, warna = [150, 96, 55], seed = 3 } = {}) {
  const W = 512, H = 512;
  const c = kanvas(W, H), cr = kanvas(W, H);
  const r = rng(seed);
  const offs = Array.from({ length: papan }, () => [r() * 100, 0.8 + r() * 0.4, r() * 0.3 - 0.15]);
  const cols = [], rough = [];
  isiPiksel(c, (x, y) => {
    const p = Math.min(papan - 1, Math.floor((y / H) * papan));
    const [o, s, tint] = offs[p];
    const yy = (y / H) * papan - p; // 0..1 dalam papan
    const warp = N.fbm(x * 0.004 + o, yy * 1.5 + o, 3) * 9;
    const ring = Math.sin((yy * 18 * s + warp) * Math.PI);
    const grain = N.fbm(x * 0.05 + o, y * 0.6, 2);
    let k = 0.78 + 0.12 * ring + 0.18 * (grain - 0.5) + tint;
    // celah antar papan
    const edge = Math.min(yy, 1 - yy) * (H / papan);
    if (edge < 1.6) k *= 0.35; else if (edge < 3.5) k *= 0.75;
    // noda/aus
    k *= 0.9 + 0.2 * N.fbm(x * 0.01, y * 0.01, 3);
    const v = [clamp(warna[0] * k, 0, 255), clamp(warna[1] * k, 0, 255), clamp(warna[2] * k * 0.95, 0, 255)];
    return v;
  });
  isiPiksel(cr, (x, y) => {
    const p = Math.min(papan - 1, Math.floor((y / H) * papan));
    const yy = (y / H) * papan - p;
    const edge = Math.min(yy, 1 - yy) * (H / papan);
    const g = 150 + 60 * N.fbm(x * 0.03, y * 0.2, 3) + (edge < 2 ? 60 : 0);
    return [g, g, g];
  });
  return { map: keTekstur(c), roughnessMap: keTekstur(cr, { srgb: false }) };
}

// ---------- KERAMIK lantai ----------
export function teksturKeramik({ jumlah = 4, warna = [222, 214, 200] } = {}) {
  const W = 512, H = 512;
  const c = kanvas(W, H), cr = kanvas(W, H), cb = kanvas(W, H);
  const sel = W / jumlah;
  const r = rng(21);
  const tint = Array.from({ length: jumlah * jumlah }, () => (r() - 0.5) * 0.06);
  isiPiksel(c, (x, y) => {
    const gx = x % sel, gy = y % sel;
    const id = Math.floor(y / sel) * jumlah + Math.floor(x / sel);
    const d = Math.min(gx, gy, sel - gx, sel - gy);
    if (d < 2.5) return [120, 112, 100]; // nat
    const spot = N.fbm(x * 0.05, y * 0.05, 3);
    const marble = Math.sin((x + y) * 0.03 + N.fbm(x * 0.01, y * 0.01, 4) * 10) * 0.03;
    const k = 1 + tint[id] + (spot - 0.5) * 0.08 + marble - (d < 5 ? 0.06 : 0);
    const dirt = N.fbm(x * 0.004 + 9, y * 0.004, 3);
    const kk = k * (0.88 + 0.12 * dirt);
    return [warna[0] * kk, warna[1] * kk, warna[2] * kk];
  });
  isiPiksel(cr, (x, y) => {
    const gx = x % sel, gy = y % sel;
    const d = Math.min(gx, gy, sel - gx, sel - gy);
    if (d < 2.5) return [240, 240, 240];
    const g = 40 + 70 * N.fbm(x * 0.02 + 5, y * 0.02, 3);
    return [g, g, g];
  });
  isiPiksel(cb, (x, y) => {
    const gx = x % sel, gy = y % sel;
    const d = Math.min(gx, gy, sel - gx, sel - gy);
    const g = d < 2.5 ? 60 : d < 5 ? 60 + (d - 2.5) * 70 : 235;
    return [g, g, g];
  });
  return { map: keTekstur(c), roughnessMap: keTekstur(cr, { srgb: false }), bumpMap: keTekstur(cb, { srgb: false }) };
}

// ---------- ASPAL ----------
export function teksturAspal() {
  const W = 512, H = 512;
  const c = kanvas(W, H), cr = kanvas(W, H);
  const r = rng(5);
  const ctx = isiPiksel(c, (x, y) => {
    const n = N.fbmp(x / 64, y / 64, 8, 8, 4);
    const fine = N.n2(x * 0.9, y * 0.9);
    let g = 52 + 26 * n + 22 * (fine - 0.5);
    const patch = N.fbmp(x / 128 + 3, y / 128, 4, 4, 3);
    g *= 0.85 + 0.3 * patch;
    return [g * 0.98, g * 0.97, g * 1.0];
  });
  // kerikil kecil terang
  for (let i = 0; i < 2600; i++) {
    const x = r() * W, y = r() * H, s = 0.5 + r() * 1.3;
    const g = 90 + r() * 90;
    ctx.fillStyle = `rgba(${g},${g * 0.97},${g * 0.92},${0.5 + r() * 0.5})`;
    ctx.fillRect(x, y, s, s);
  }
  // retakan
  ctx.strokeStyle = 'rgba(20,20,22,0.55)';
  for (let i = 0; i < 6; i++) {
    ctx.lineWidth = 0.6 + r();
    ctx.beginPath();
    let x = r() * W, y = r() * H;
    ctx.moveTo(x, y);
    for (let j = 0; j < 12; j++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  isiPiksel(cr, (x, y) => { const g = 200 + 50 * N.n2(x * 0.5, y * 0.5); return [g, g, g]; });
  return { map: keTekstur(c), roughnessMap: keTekstur(cr, { srgb: false }), bumpMap: keTekstur(c, { srgb: false }) };
}

// ---------- BETON / trotoar ----------
export function teksturBeton() {
  const W = 256, H = 256;
  const c = kanvas(W, H);
  isiPiksel(c, (x, y) => {
    const n = N.fbmp(x / 32, y / 32, 8, 8, 5);
    const g = 150 + 50 * n + 20 * (N.n2(x * 1.3, y * 1.3) - 0.5);
    return [g * 1.0, g * 0.97, g * 0.92];
  });
  return { map: keTekstur(c) };
}

// ---------- BULU KUCING TABBY ORANYE ----------
// u = keliling, v = sepanjang badan. Belang = garis melintang (bergantung v).
export function teksturBuluTabby({ belang = 9, perutU = 0.75 } = {}) {
  const W = 512, H = 512;
  const c = kanvas(W, H), cb = kanvas(W, H);
  const base = [228, 136, 58];
  const gelap = [176, 84, 28];
  const terang = [250, 210, 160];
  isiPiksel(c, (x, y) => {
    const u = x / W, v = y / H;
    const warp = N.fbmp(u * 8, v * 8, 8, 8, 3) * 0.9;
    const s = Math.sin((v * belang + warp + Math.sin(u * Math.PI * 4) * 0.25) * Math.PI * 2);
    let stripe = clamp((s - 0.15) * 1.8, 0, 1);
    // dekat perut belang memudar & warna terang
    let du = Math.abs(u - perutU); du = Math.min(du, 1 - du);
    const perut = clamp(1 - du / 0.16, 0, 1);
    stripe *= 1 - perut;
    const fur = N.fbmp(u * 128, v * 64, 128, 64, 2);
    let col = base.map((b, i) => b + (gelap[i] - b) * stripe * 0.85);
    col = col.map((b, i) => b + (terang[i] - b) * perut * 0.85);
    const k = 0.86 + 0.24 * fur;
    return [clamp(col[0] * k, 0, 255), clamp(col[1] * k, 0, 255), clamp(col[2] * k, 0, 255)];
  });
  isiPiksel(cb, (x, y) => { const g = 128 + 120 * (N.fbmp(x / 4, y / 16, 128, 32, 2) - 0.5); return [g, g, g]; });
  return { map: keTekstur(c), bumpMap: keTekstur(cb, { srgb: false }) };
}

// ---------- MATA KUCING (iris kuning-hijau) ----------
export function teksturMataKucing() {
  const W = 256, H = 128;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H / 2;
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, H * 0.42);
  g.addColorStop(0, '#d9c03a');
  g.addColorStop(0.55, '#c9b02c');
  g.addColorStop(0.85, '#8f9a2a');
  g.addColorStop(1, '#3a3010');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, H * 0.45, H * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  // serat iris
  const r = rng(9);
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2, r0 = H * 0.08, r1 = H * (0.25 + r() * 0.18);
    ctx.strokeStyle = `rgba(${120 + r() * 80},${100 + r() * 60},20,0.35)`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
  }
  return keTekstur(c);
}

// ---------- MATA MANUSIA ----------
export function teksturMataManusia() {
  const W = 256, H = 128;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2ece4';
  ctx.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H / 2;
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, H * 0.2);
  g.addColorStop(0, '#000');
  g.addColorStop(0.4, '#120a06');
  g.addColorStop(0.45, '#3b2414');
  g.addColorStop(0.9, '#2a170c');
  g.addColorStop(1, '#1a0e08');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, H * 0.2, H * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  return keTekstur(c);
}

// ---------- BATIK (daster ibu) ----------
export function teksturBatik() {
  const W = 512, H = 512;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6e2a22';
  ctx.fillRect(0, 0, W, H);
  const sel = 64;
  for (let y = 0; y < H + sel; y += sel) {
    for (let x = 0; x < W + sel; x += sel) {
      const ox = (Math.floor(y / sel) % 2) * sel / 2;
      const cx = x + ox, cy = y;
      // motif kawung: 4 kelopak elips
      ctx.fillStyle = '#c98a3a';
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 11, 6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#3a1410';
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 5, 2.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e8c98a';
      ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx.fill();
      // titik isen-isen
      ctx.fillStyle = 'rgba(232,201,138,0.6)';
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 1.8, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  // tekstur kain halus
  const img = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const p = i / 4, x = p % W, y = (p / W) | 0;
    const k = 0.9 + 0.12 * N.n2(x * 0.8, y * 0.8) + ((x + y) % 3 === 0 ? 0.03 : 0);
    img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k;
  }
  ctx.putImageData(img, 0, 0);
  return keTekstur(c, { repeat: [3, 2] });
}

// ---------- kain kerudung: tenunan halus + lipatan vertikal (bump) ----------
export function teksturLipatanKain() {
  const W = 256, H = 256;
  const c = kanvas(W, H);
  isiPiksel(c, (x, y) => {
    const u = x / W;
    const lip = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 6 + N.fbmp(u * 4, y / 64, 4, 4, 2) * 3);
    const tenun = ((x % 2) ^ (y % 2)) * 0.06;
    const g = clamp(255 * (0.25 + 0.6 * lip + tenun), 0, 255);
    return [g, g, g];
  });
  return keTekstur(c, { srgb: false, repeat: [2, 1] });
}

// ---------- GORENGAN: adonan tepung renyah ----------
export function teksturTepung({ dasar = [196, 128, 52], seed = 4 } = {}) {
  const W = 256, H = 256;
  const c = kanvas(W, H), cb = kanvas(W, H);
  const nn = makeNoise(seed);
  isiPiksel(c, (x, y) => {
    const n = nn.fbmp(x / 16, y / 16, 16, 16, 4);
    const blob = nn.fbmp(x / 40, y / 40, 6, 6, 3);
    const k = 0.7 + 0.5 * n + 0.25 * (blob - 0.5);
    const gosong = clamp((blob - 0.62) * 3, 0, 1) * 0.35;
    return [clamp(dasar[0] * k * (1 - gosong), 0, 255), clamp(dasar[1] * k * (1 - gosong * 1.2), 0, 255), clamp(dasar[2] * k * (1 - gosong * 1.5), 0, 255)];
  });
  isiPiksel(cb, (x, y) => { const g = 255 * clamp(nn.fbmp(x / 8, y / 8, 32, 32, 3) * 1.3 - 0.15, 0, 1); return [g, g, g]; });
  return { map: keTekstur(c), bumpMap: keTekstur(cb, { srgb: false }) };
}

// ---------- TEMPE: butiran kedelai terlihat ----------
export function teksturTempe() {
  const W = 256, H = 256;
  const c = kanvas(W, H), cb = kanvas(W, H);
  const ctx = c.getContext('2d'), bx = cb.getContext('2d');
  ctx.fillStyle = '#c99550'; ctx.fillRect(0, 0, W, H);
  bx.fillStyle = '#333'; bx.fillRect(0, 0, W, H);
  const r = rng(77);
  for (let i = 0; i < 420; i++) {
    const x = r() * W, y = r() * H, rx = 5 + r() * 4, ry = 3.5 + r() * 2.5, a = r() * Math.PI;
    const k = r();
    const col = k < 0.5 ? [222, 170, 92] : k < 0.85 ? [200, 140, 64] : [150, 92, 36];
    for (const [dx, dy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      const g = ctx.createRadialGradient(x + dx - 1, y + dy - 1, 0.5, x + dx, y + dy, rx);
      g.addColorStop(0, `rgb(${col[0] + 30},${col[1] + 25},${col[2] + 15})`);
      g.addColorStop(1, `rgb(${col[0] * 0.75},${col[1] * 0.7},${col[2] * 0.6})`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, ry, a, 0, Math.PI * 2); ctx.fill();
      const gb = bx.createRadialGradient(x + dx, y + dy, 0.5, x + dx, y + dy, rx);
      gb.addColorStop(0, '#fff'); gb.addColorStop(1, '#444');
      bx.fillStyle = gb;
      bx.beginPath(); bx.ellipse(x + dx, y + dy, rx, ry, a, 0, Math.PI * 2); bx.fill();
    }
  }
  return { map: keTekstur(c), bumpMap: keTekstur(cb, { srgb: false }) };
}

// ---------- puff uap/asap ----------
export function teksturUap() {
  const W = 128;
  const c = kanvas(W, W);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = (x - W / 2) / (W / 2), dy = (y - W / 2) / (W / 2);
    const d = Math.sqrt(dx * dx + dy * dy);
    const n = N.fbm(x * 0.06, y * 0.06, 4);
    const a = clamp(1 - d, 0, 1) ** 1.6 * clamp(0.35 + n * 1.0, 0, 1);
    const i = (y * W + x) * 4;
    img.data[i] = 255; img.data[i + 1] = 255; img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- pantulan kaca (garis diagonal halus) ----------
export function teksturKilauKaca() {
  const W = 256, H = 256;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const garis = [[0.15, 18, 0.5], [0.3, 6, 0.35], [0.62, 26, 0.3], [0.75, 5, 0.4]];
  for (const [p, w, a] of garis) {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    ctx.save();
    ctx.translate(W * p, H / 2); ctx.rotate(0.5);
    const gg = ctx.createLinearGradient(-w, 0, w, 0);
    gg.addColorStop(0, 'rgba(255,255,255,0)');
    gg.addColorStop(0.5, `rgba(255,255,255,${a})`);
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(-w, -H, w * 2, H * 2);
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- spanduk / papan tulisan ----------
export function teksturSpanduk() {
  const W = 1024, H = 256;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d42a1c'); g.addColorStop(1, '#a81d12');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd23a'; ctx.fillRect(0, 14, W, 8); ctx.fillRect(0, H - 22, W, 8);
  ctx.font = 'bold 120px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5a0c06'; ctx.fillText('GORENGAN', W / 2 + 5, H * 0.43 + 5);
  ctx.fillStyle = '#ffe14a'; ctx.fillText('GORENGAN', W / 2, H * 0.43);
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TEMPE • TAHU • PISANG • BU SRI', W / 2, H * 0.8);
  // kain kusut sedikit
  const img = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const p = i / 4, x = p % W, y = (p / W) | 0;
    const k = 0.85 + 0.2 * N.fbm(x * 0.01, y * 0.03, 3);
    img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k;
  }
  ctx.putImageData(img, 0, 0);
  const t = keTekstur(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function teksturHarga() {
  const W = 256, H = 128;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffbea'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#c33'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, W - 12, H - 12);
  ctx.fillStyle = '#222'; ctx.font = 'bold 34px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SERBA', W / 2, 50);
  ctx.fillStyle = '#c22'; ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillText('Rp1.000', W / 2, 100);
  const t = keTekstur(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// ---------- terpal (atap tenda belang) ----------
export function teksturTerpal() {
  const W = 256, H = 256;
  const c = kanvas(W, H);
  isiPiksel(c, (x, y) => {
    const s = Math.floor(x / 32) % 2;
    const base = s ? [30, 90, 170] : [235, 120, 30];
    const k = 0.85 + 0.15 * N.fbm(x * 0.05, y * 0.05, 3) + ((x % 3 === 0 || y % 3 === 0) ? -0.04 : 0);
    return base.map((b) => clamp(b * k, 0, 255));
  });
  return keTekstur(c, { repeat: [3, 1] });
}

// ---------- fasad ruko seberang jalan ----------
export function teksturRuko(seed, warna) {
  const W = 256, H = 256;
  const c = kanvas(W, H);
  const ctx = c.getContext('2d');
  const r = rng(seed);
  ctx.fillStyle = warna; ctx.fillRect(0, 0, W, H);
  // noda cat
  const img = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const p = i / 4, x = p % W, y = (p / W) | 0;
    const k = 0.82 + 0.22 * N.fbm(x * 0.02 + seed, y * 0.03, 4) - (y > H * 0.9 ? 0.15 : 0);
    img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k;
  }
  ctx.putImageData(img, 0, 0);
  // jendela lantai 2
  for (let i = 0; i < 3; i++) {
    const x = 22 + i * 78;
    ctx.fillStyle = '#3a3a40'; ctx.fillRect(x - 3, 30 - 3, 56, 66);
    const g = ctx.createLinearGradient(x, 30, x + 50, 90);
    g.addColorStop(0, '#9ab'); g.addColorStop(1, '#456');
    ctx.fillStyle = g; ctx.fillRect(x, 30, 50, 60);
    ctx.fillStyle = '#ddd'; ctx.fillRect(x + 24, 30, 3, 60); ctx.fillRect(x, 58, 50, 3);
  }
  // papan nama toko
  const pal = ['#1f5fa8', '#c8331d', '#e3b11d', '#2f8a3d', '#ffffff'];
  ctx.fillStyle = pal[Math.floor(r() * pal.length)];
  ctx.fillRect(10, 112, W - 20, 34);
  const nama = ['TOKO MAJU', 'BENGKEL', 'APOTEK', 'FOTOKOPI', 'KELONTONG', 'PULSA', 'SALON', 'MIE AYAM'];
  ctx.fillStyle = ctx.fillStyle === '#ffffff' ? '#c22' : '#fff';
  ctx.font = 'bold 26px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(nama[Math.floor(r() * nama.length)], W / 2, 130);
  // rolling door
  ctx.fillStyle = '#8a8a88'; ctx.fillRect(20, 160, W - 40, 96);
  for (let y = 162; y < 256; y += 5) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(20, y, W - 40, 1.5); }
  if (r() < 0.6) { // toko buka: interior hangat
    const g = ctx.createLinearGradient(0, 180, 0, 256);
    g.addColorStop(0, '#ffcf80'); g.addColorStop(1, '#a8642a');
    ctx.fillStyle = g; ctx.fillRect(30, 182, W - 60, 74);
  }
  return keTekstur(c);
}
