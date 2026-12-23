// Alat bantu matematika. Semuanya deterministik (tanpa Math.random).
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, w) => a + (b - a) * w;
export const ss = (a, b, x) => { const w = clamp((x - a) / (b - a)); return w * w * (3 - 2 * w); };
export const lin = (a, b, x) => clamp((x - a) / (b - a));
export const denyut = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t));

export const E = {
  l: (w) => w,
  s: (w) => w * w * (3 - 2 * w),
  in: (w) => w * w,
  out: (w) => 1 - (1 - w) * (1 - w),
  out3: (w) => 1 - (1 - w) ** 3,
  balik: (w) => { const c = 1.9; return 1 + (c + 1) * (w - 1) ** 3 + c * (w - 1) ** 2; }, // melewati sasaran lalu kembali
  pegas: (w) => (w >= 1 ? 1 : 1 - Math.exp(-6 * w) * Math.cos(11 * w)),
};

// Keyframe: [[t, nilai, ease], ...]; ease dipakai pada ruas menuju kunci itu.
export function kunci(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t < ks[i][0]) {
      const [t0, a] = ks[i - 1], [t1, b, e] = ks[i];
      const w = (e || E.s)((t - t0) / (t1 - t0));
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], w)) : lerp(a, b, w);
    }
  }
  return ks[ks.length - 1][1];
}

export function campur(A, B, w) {
  const o = {};
  for (const k in A) o[k] = k in B ? lerp(A[k], B[k], w) : A[k];
  for (const k in B) if (!(k in A)) o[k] = B[k];
  return o;
}

export function acak(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const P = new Uint8Array(512), R = new Float32Array(256);
{
  const r = acak(7);
  for (let i = 0; i < 256; i++) { P[i] = i; R[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const s = P[i]; P[i] = P[j]; P[j] = s; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
}
const f5 = (t) => t * t * (3 - 2 * t);

// Value noise 2D yang berulang mulus setiap (px, py) sel. Hasil 0..1
export function noise2(x, y, px = 256, py = px) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = f5(x - xi), v = f5(y - yi);
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px;
  const y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const a = R[P[P[x0 & 255] + (y0 & 255)]], b = R[P[P[x1 & 255] + (y0 & 255)]];
  const c = R[P[P[x0 & 255] + (y1 & 255)]], d = R[P[P[x1 & 255] + (y1 & 255)]];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm2(x, y, okt = 4, px = 256, py = px) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < okt; i++) { s += a * noise2(x, y, px, py); n += a; a *= 0.5; x *= 2; y *= 2; px *= 2; py *= 2; }
  return s / n;
}
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = f5(x - xi), v = f5(y - yi), w = f5(z - zi);
  const h = (i, j, k) => R[P[P[P[(xi + i) & 255] + ((yi + j) & 255)] + ((zi + k) & 255)]];
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v),
    l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
// Goyangan halus terhadap waktu, -1..1
export const goyang = (t, s) => noise2(t, s * 17.3 + 3.1) * 2 - 1;

// IK dua ruas: kembalikan sendi tengah (J) dan ujung (T, dijepit ke jangkauan)
export function ik2(A, T, l1, l2, kutub) {
  const u = T.clone().sub(A);
  let d = u.length();
  if (d < 1e-6) { u.set(0, -1, 0); d = 1e-6; } else u.divideScalar(d);
  const dd = clamp(d, Math.abs(l1 - l2) + 1e-4, (l1 + l2) * 0.9995);
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = kutub.clone().addScaledVector(u, -kutub.dot(u));
  if (p.lengthSq() < 1e-9) p.set(0, 0, 1);
  p.normalize();
  return { J: A.clone().addScaledVector(u, a).addScaledVector(p, h), T: A.clone().addScaledVector(u, dd) };
}
