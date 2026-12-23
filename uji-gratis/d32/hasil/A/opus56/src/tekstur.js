// Semua tekstur prosedural: warna + normal (dari tinggi) + kekasaran.
import * as THREE from 'three';
import { fbm2, noise2, clamp, lerp, ss, acak } from './util.js';

export function buat(w, h, fn, { normal = 2, ulang = [1, 1] } = {}) {
  const C = new Uint8ClampedArray(w * h * 4), K = new Uint8ClampedArray(w * h * 4), H = new Float32Array(w * h), N = new Uint8ClampedArray(w * h * 4);
  const o = [0, 0, 0, 0, 0.8];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    fn(x / w, y / h, o);
    const i = y * w + x;
    C[i * 4] = o[0] * 255; C[i * 4 + 1] = o[1] * 255; C[i * 4 + 2] = o[2] * 255; C[i * 4 + 3] = 255;
    K[i * 4 + 1] = o[4] * 255; K[i * 4 + 3] = 255; H[i] = o[3];
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const dx = (H[y * w + ((x + w - 1) % w)] - H[y * w + ((x + 1) % w)]) * normal;
    const dy = (H[((y + h - 1) % h) * w + x] - H[((y + 1) % h) * w + x]) * normal;
    const l = 1 / Math.hypot(dx, dy, 1);
    N[i * 4] = (dx * l * 0.5 + 0.5) * 255; N[i * 4 + 1] = (dy * l * 0.5 + 0.5) * 255; N[i * 4 + 2] = (l * 0.5 + 0.5) * 255; N[i * 4 + 3] = 255;
  }
  const T = (d, srgb) => {
    const t = new THREE.DataTexture(d, w, h);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = srgb ? 3 : 1; t.repeat.set(ulang[0], ulang[1]);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: T(C, true), normalMap: T(N), roughnessMap: T(K) };
}
export const bahan = (tex, o = {}) => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...tex, ...o });
const mix3 = (o, a, b, w) => { const x = lerp(a[0], b[0], w), y = lerp(a[1], b[1], w), z = lerp(a[2], b[2], w); o[0] = x; o[1] = y; o[2] = z; };
const kali = (o, k) => { o[0] *= k; o[1] *= k; o[2] *= k; };

export function kayu({ papan = 5, tua = [0.27, 0.15, 0.075], muda = [0.58, 0.37, 0.2], ulang, w = 1024, h = 512 } = {}) {
  return buat(w, h, (u, v, o) => {
    const p = Math.floor(v * papan), f = v * papan - p, g = p * 13.7;
    const warp = fbm2(u * 4 + g, v * 6 + g, 3) * 0.6;
    const serat = fbm2(u * 6 + g * 3, v * 90 + warp * 9, 4);
    const cincin = 0.5 + 0.5 * Math.sin((f * 5 + warp * 5 + Math.sin(u * 6.283 + g) * 0.25) * 6.283);
    const n = clamp(serat * 0.75 + cincin * 0.28);
    mix3(o, tua, muda, clamp(n * 1.15 - 0.08));
    kali(o, 0.82 + 0.3 * noise2(p * 3.3, 1.5));
    const celah = Math.min(f, 1 - f), c = ss(0.0, 0.035, celah);
    const lecet = ss(0.62, 0.8, fbm2(u * 9, v * 9, 4, 9));
    mix3(o, o, [0.66, 0.5, 0.34], lecet * 0.35);
    kali(o, 0.25 + 0.75 * c);
    const noda = ss(0.6, 0.75, fbm2(u * 5 + 3, v * 3, 3, 5, 3));
    kali(o, 1 - noda * 0.25);
    o[3] = serat * 0.5 + c * 1.6 - lecet * 0.15; o[4] = clamp(0.5 + serat * 0.3 + lecet * 0.15 - noda * 0.2);
  }, { normal: 2.2, ulang });
}

// Tegel kunci (keramik bermotif khas Jawa)
export function tegel(ulang) {
  return buat(512, 512, (u, v, o) => {
    const U = u * 2, W = v * 2, i = Math.floor(U), j = Math.floor(W), x = U - i, y = W - j;
    const tepi = Math.min(x, 1 - x, y, 1 - y), nat = ss(0.008, 0.018, tepi);
    const cx = Math.min(x, 1 - x), cy = Math.min(y, 1 - y), d = Math.hypot(cx, cy);
    const dx = x - 0.5, dy = y - 0.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let c = [0.8, 0.74, 0.62];
    if (d > 0.3 && d < 0.38) c = [0.5, 0.2, 0.14];
    else if (d > 0.4 && d < 0.425) c = [0.24, 0.3, 0.28];
    else if (d < 0.17) c = [0.3, 0.4, 0.37];
    if (r < 0.15 + 0.07 * Math.cos(a * 4)) c = [0.55, 0.24, 0.15];
    if (r < 0.05) c = [0.82, 0.72, 0.5];
    const n = fbm2(u * 24, v * 24, 4, 24), kotor = fbm2(u * 4, v * 4, 5, 4);
    mix3(o, c, c, 0);
    kali(o, (0.72 + 0.35 * n) * (0.65 + 0.5 * kotor) * (0.93 + 0.12 * noise2(i * 7.7, j * 5.1)));
    mix3(o, [0.2, 0.17, 0.14], o, nat);
    o[3] = nat * 0.9 + n * 0.05; o[4] = lerp(0.95, 0.3 + kotor * 0.45, nat);
  }, { normal: 2.5, ulang });
}
// Keramik putih dapur
export function keramik(ulang) {
  return buat(256, 256, (u, v, o) => {
    const U = u * 4, W = v * 4, i = Math.floor(U), j = Math.floor(W), x = U - i, y = W - j;
    const nat = ss(0.015, 0.05, Math.min(x, 1 - x, y, 1 - y)), k = fbm2(u * 6, v * 6, 4, 6);
    const c = 0.72 + 0.1 * noise2(i * 3.1, j * 9.7);
    o[0] = c * (0.9 + 0.15 * k); o[1] = c * (0.88 + 0.13 * k); o[2] = c * (0.8 + 0.12 * k);
    mix3(o, [0.3, 0.25, 0.2], o, nat);
    o[3] = nat; o[4] = lerp(0.95, 0.12 + 0.3 * k, nat);
  }, { normal: 2, ulang });
}
export function aspal(ulang) {
  const r = acak(4), S = 512, but = new Float32Array(S * S);
  for (let i = 0; i < but.length; i++) but[i] = r();
  return buat(S, S, (u, v, o) => {
    const g = but[Math.floor(v * S) * S + Math.floor(u * S)], n = fbm2(u * 60, v * 60, 3, 60), b = fbm2(u * 3, v * 3, 5, 3);
    const retak = 1 - ss(0.0, 0.012, Math.abs(fbm2(u * 4 + 9, v * 4, 4, 4) - 0.5));
    const c = (0.15 + 0.13 * n + 0.09 * g) * (0.7 + 0.6 * b) * (1 - retak * 0.55);
    o[0] = c * 1.05; o[1] = c; o[2] = c * 0.95; o[3] = n * 0.8 + g * 0.6 - retak; o[4] = 0.75 + 0.2 * n;
  }, { normal: 1.6, ulang });
}
export function paving(ulang) {
  return buat(512, 512, (u, v, o) => {
    const W = v * 8, j = Math.floor(W), U = u * 4 + (j % 2) * 0.5, i = Math.floor(U) % 4, x = U - Math.floor(U), y = W - j;
    const nat = ss(0.02, 0.09, Math.min(x * 2, (1 - x) * 2, y, 1 - y)), n = fbm2(u * 50, v * 50, 3, 50), k = fbm2(u * 3, v * 3, 5, 3);
    const c = (0.4 + 0.13 * noise2(i * 5.3, j * 3.7)) * (0.7 + 0.5 * n) * (0.7 + 0.5 * k);
    o[0] = c * 1.06; o[1] = c * 0.97; o[2] = c * 0.86;
    mix3(o, [0.13, 0.11, 0.08], o, nat);
    o[3] = nat + n * 0.35; o[4] = 0.9;
  }, { normal: 2, ulang });
}
export function plester(dasar, ulang) {
  return buat(512, 512, (u, v, o) => {
    const n = fbm2(u * 30, v * 30, 4, 30), k = fbm2(u * 4, v * 4, 5, 4), kelupas = 0.55 * ss(0.68, 0.72, fbm2(u * 5 + 4, v * 5 + 7, 5, 5));
    mix3(o, dasar, [0.5, 0.42, 0.36], kelupas);
    kali(o, (0.8 + 0.25 * n) * (0.72 + 0.45 * k));
    const lumut = ss(0.75, 1, 1 - v + (k - 0.5) * 0.4);
    mix3(o, o, [0.2, 0.2, 0.13], lumut * 0.55);
    o[3] = n * 0.4 - kelupas * 0.9; o[4] = 0.92;
  }, { normal: 2, ulang });
}
// Batik kawung untuk rok
export function batik(ulang) {
  return buat(512, 512, (u, v, o) => {
    const U = u * 6, W = v * 6, x = U - Math.floor(U) - 0.5, y = W - Math.floor(W) - 0.5;
    const p = (x + y) * 0.7071, q = (x - y) * 0.7071;
    const e1 = ((Math.abs(p) - 0.33) / 0.27) ** 2 + (q / 0.15) ** 2, e2 = ((Math.abs(q) - 0.33) / 0.27) ** 2 + (p / 0.15) ** 2;
    const e = Math.min(e1, e2), n = fbm2(u * 90, v * 90, 2, 90);
    let c = [0.2, 0.09, 0.05];
    if (e < 1) c = [0.72, 0.55, 0.33];
    if (e < 0.55) c = [0.45, 0.22, 0.1];
    if (e < 0.12) c = [0.82, 0.7, 0.5];
    if (Math.hypot(x, y) < 0.05) c = [0.8, 0.65, 0.4];
    mix3(o, c, c, 0);
    kali(o, 0.75 + 0.4 * n);
    o[3] = n; o[4] = 0.85;
  }, { normal: 0.7, ulang });
}
// Kain katun bermotif bunga kecil
export function bunga(dasar, kelopak, ulang) {
  const r = acak(21), F = [];
  for (let i = 0; i < 26; i++) F.push([r(), r(), 0.035 + r() * 0.03, r() * 6.28, r()]);
  return buat(512, 512, (u, v, o) => {
    mix3(o, dasar, dasar, 0);
    for (const [fx, fy, s, a, c] of F) {
      let dx = u - fx, dy = v - fy;
      dx -= Math.round(dx); dy -= Math.round(dy);
      const d = Math.hypot(dx, dy);
      if (d > s * 1.6) continue;
      const th = Math.atan2(dy, dx) + a, R = s * (0.62 + 0.38 * Math.cos(th * 5));
      if (d < R) mix3(o, kelopak, [0.95, 0.75, 0.6], c * 0.5 + (d / s) * 0.2);
      else if (d < s * 1.5 && Math.cos(th * 2 + 1) > 0.93) mix3(o, [0.25, 0.4, 0.25], o, 0);
      if (d < s * 0.22) mix3(o, [0.95, 0.75, 0.25], o, 0);
    }
    kali(o, 0.94 + 0.06 * fbm2(u * 20, v * 20, 3, 20));
    o[3] = fbm2(u * 7, v * 7, 4, 7) * 5; o[4] = 0.92;
  }, { normal: 0.5, ulang });
}
export function anyam(ulang) {
  return buat(256, 256, (u, v, o) => {
    const n = fbm2(u * 8, v * 8, 4, 8);
    o[0] = o[1] = o[2] = 0.88 + 0.16 * (n - 0.5);
    o[3] = n * 3; o[4] = 0.92;
  }, { normal: 0.8, ulang });
}
export function terpal(ulang) {
  return buat(512, 512, (u, v, o) => {
    const s = Math.floor(u * 8) % 2, n = fbm2(u * 6, v * 6, 5, 6);
    mix3(o, s ? [0.86, 0.78, 0.62] : [0.1, 0.33, 0.52], [0.5, 0.42, 0.32], clamp(n * 0.9 - 0.25));
    kali(o, 0.95);
    o[3] = n * 6; o[4] = 0.6;
  }, { normal: 0.9, ulang });
}
// Permukaan tepung goreng yang renyah
export function kerak(ulang) {
  return buat(256, 256, (u, v, o) => {
    const n = fbm2(u * 9, v * 9, 5, 9), g = fbm2(u * 40, v * 40, 3, 40), gel = ss(0.55, 0.75, n);
    const c = 0.72 + 0.4 * g + 0.15 * n;
    o[0] = clamp(c - gel * 0.12); o[1] = clamp(c * 0.97 - gel * 0.22); o[2] = clamp(c * 0.9 - gel * 0.28);
    o[3] = n * 2.4 + g * 1.2; o[4] = 0.35 + 0.45 * g;
  }, { normal: 2.4, ulang });
}
export function logam(ulang) {
  return buat(256, 256, (u, v, o) => {
    const g = fbm2(u * 3, v * 120, 3, 3, 120), k = fbm2(u * 6, v * 6, 4, 6);
    o[0] = o[1] = o[2] = 0.75 + 0.2 * g;
    o[3] = g * 0.4; o[4] = clamp(0.22 + 0.25 * g + 0.25 * k);
  }, { normal: 0.6, ulang });
}
export function genteng(ulang) {
  return buat(256, 256, (u, v, o) => {
    const W = v * 8, j = Math.floor(W), y = W - j, U = u * 8, i = Math.floor(U), x = U - i;
    const l = Math.sin(x * 3.14159), n = fbm2(u * 20, v * 20, 3, 20);
    const c = (0.5 + 0.4 * l) * (0.5 + 0.5 * ss(0, 0.25, y)) * (0.7 + 0.5 * noise2(i * 3.3, j * 7.1)) * (0.7 + 0.5 * n);
    o[0] = 0.75 * c; o[1] = 0.35 * c; o[2] = 0.21 * c; o[3] = l * 3 - y * 1.5; o[4] = 0.9;
  }, { normal: 1.2, ulang });
}
// Papan tulisan dari kanvas 2D (huruf bawaan sistem)
export function papan(w, h, gambar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  gambar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// Gumpalan asap lembut
export function asap(seed) {
  const S = 128, d = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S - 0.5, v = y / S - 0.5, r = Math.hypot(u, v) * 2, n = fbm2((x / S) * 4 + seed * 9, (y / S) * 4 + seed * 5, 5);
    const a = clamp((1 - r) * 1.5 - (1 - n) * 0.95) ** 1.3 * ss(1, 0.6, r), i = (y * S + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255;
  }
  const t = new THREE.DataTexture(d, S, S);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
// Langit sore (equirectangular HDR) untuk latar dan pantulan
export function langit(m) {
  const w = 1024, h = 512, d = new Uint16Array(w * h * 4), H = THREE.DataUtils.toHalfFloat, c = [0, 0, 0];
  const sh = new THREE.SphericalHarmonics3(), arah = new THREE.Vector3(), basis = new Array(9).fill(0); let bobot = 0; // harmonik bola untuk cahaya baur
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const th = (x / w - 0.5) * 6.28318, ph = (y / h - 0.5) * Math.PI;
    const X = Math.cos(ph) * Math.cos(th), Z = Math.cos(ph) * Math.sin(th), Y = Math.sin(ph);
    const s = Math.max(0, X * m.x + Y * m.y + Z * m.z), e = Math.max(Y, 0);
    mix3(c, [1.35, 0.68, 0.3], [0.86, 0.56, 0.46], ss(0, 0.3, e));
    mix3(c, c, [0.17, 0.32, 0.62], ss(0.14, 0.8, e));
    if (Y > 0.01) {
      const q = 1.3 / (Y + 0.16), n = fbm2(X * q * 1.4 + 40, Z * q * 2.6 + 40, 6), aw = ss(0.5, 0.72, n) * ss(0.02, 0.16, Y);
      mix3(c, c, [1.45 + s * 0.8, 0.82 + s * 0.4, 0.5], aw * 0.7);
      const inti = ss(0.66, 0.85, n) * ss(0.02, 0.16, Y);
      mix3(c, c, [0.85, 0.47, 0.4], inti * 0.5);
    }
    const g = s ** 10 * 0.9 + s ** 90 * 2.5 + s ** 2500 * 14;
    c[0] += g; c[1] += g * 0.62; c[2] += g * 0.28;
    if (Y < 0) mix3(c, c, [0.2, 0.15, 0.11], ss(0, 0.12, -Y));
    if (x % 8 === 0 && y % 8 === 0) { const b = Math.cos(ph); bobot += b; THREE.SphericalHarmonics3.getBasisAt(arah.set(X, Y, Z), basis); for (let j = 0; j < 9; j++) { const q = sh.coefficients[j]; q.x += Math.min(c[0], 6) * basis[j] * b; q.y += Math.min(c[1], 6) * basis[j] * b; q.z += Math.min(c[2], 6) * basis[j] * b; } }
    const i = (y * w + x) * 4;
    d[i] = H(c[0]); d[i + 1] = H(c[1]); d[i + 2] = H(c[2]); d[i + 3] = H(1);
  }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.LinearSRGBColorSpace; t.needsUpdate = true;
  sh.scale((4 * Math.PI) / bobot); t.userData = { sh };
  return t;
}
