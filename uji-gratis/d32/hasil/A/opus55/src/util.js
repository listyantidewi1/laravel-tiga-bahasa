// Fungsi bantu umum: interpolasi, easing, angka acak ber-seed, keyframe.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeIn = (x) => { x = clamp(x); return x * x * x; };
export const easeOut = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
export const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOutBack = (x, s = 1.70158) => { x = clamp(x); const c3 = s + 1; return 1 + c3 * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
export const linear = (x) => clamp(x);
// Pegas teredam: dari 0 ke 1 dengan sedikit lewat (overshoot) lalu tenang.
export const springOut = (x, freq = 3.2, damp = 5) => { if (x <= 0) return 0; return 1 - Math.exp(-damp * x) * Math.cos(freq * Math.PI * x); };

export const DEG = Math.PI / 180;

// Angka acak ber-seed (mulberry32) supaya hasil selalu sama.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Keyframe: keys = [[waktu, nilai, easing?], ...]; nilai boleh angka atau array angka.
// easing pada key ke-i dipakai untuk segmen dari key i-1 ke key i.
export function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  for (let i = 1; i < n; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1, e] = keys[i];
      const u = (e || smooth)((t - t0) / (t1 - t0));
      if (Array.isArray(v0)) return v0.map((a, j) => a + (v1[j] - a) * u);
      return v0 + (v1 - v0) * u;
    }
  }
  return keys[n - 1][1];
}

// Noise nilai 2D ber-seed sederhana (untuk tekstur prosedural).
export function makeNoise(seed = 7) {
  const r = rng(seed);
  const P = 256;
  const perm = new Uint8Array(P * 2);
  const vals = new Float32Array(P);
  for (let i = 0; i < P; i++) { perm[i] = i; vals[i] = r(); }
  for (let i = P - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp; }
  for (let i = 0; i < P; i++) perm[i + P] = perm[i];
  const h = (x, y) => vals[perm[(perm[x & 255] + y) & 255]];
  function n2(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 4) {
    let s = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < oct; i++) { s += amp * n2(x * f, y * f); norm += amp; amp *= 0.5; f *= 2.03; }
    return s / norm;
  }
  // versi periodik (tileable) dengan periode px, py
  function n2p(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const X0 = ((xi % px) + px) % px, X1 = (X0 + 1) % px, Y0 = ((yi % py) + py) % py, Y1 = (Y0 + 1) % py;
    const a = h(X0, Y0), b = h(X1, Y0), c = h(X0, Y1), d = h(X1, Y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbmp(x, y, px, py, oct = 4) {
    let s = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < oct; i++) { s += amp * n2p(x * f, y * f, px * f, py * f); norm += amp; amp *= 0.5; f *= 2; }
    return s / norm;
  }
  return { n2, fbm, fbmp };
}
