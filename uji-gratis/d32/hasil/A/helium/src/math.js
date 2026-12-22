// Utilitas matematika deterministik, easing, PRNG ber-seed, dan interpolasi kamera.

export function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function range01(t, start, end) {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start), 0, 1);
}

export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function smootherstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInCubic(t) {
  const x = clamp(t, 0, 1);
  return x * x * x;
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t, s = 1.70158) {
  const x = clamp(t, 0, 1);
  const c = s + 1;
  return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
}

export function easeInOutQuad(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function easeOutQuad(t) {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x);
}

export function easeInQuad(t) {
  const x = clamp(t, 0, 1);
  return x * x;
}

// Pulse halus 0 -> 1 -> 0 dalam rentang [start, end]
export function bell(t, start, peak, end) {
  if (t <= start || t >= end) return 0;
  if (t <= peak) return smoothstep(range01(t, start, peak));
  return 1 - smoothstep(range01(t, peak, end));
}

// PRNG deterministik Mulberry32
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Hash sederhana deterministik dari integer/float
export function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Gerak jatuh & memantul deterministik (1D vertikal + gesekan horizontal)
export function simulateBounce(elapsed, y0, yFloor, vy0 = 0, g = 9.8, e = 0.45, maxBounces = 4) {
  if (elapsed <= 0) return { y: y0, vy: vy0, bounceCount: 0, impactTime: -1, settled: false };
  let tRem = elapsed;
  let y = y0;
  let vy = vy0;
  let bounceCount = 0;
  let impactTime = -1;
  let totalT = 0;

  for (let i = 0; i <= maxBounces; i++) {
    // Selesaikan y + vy*dt - 0.5*g*dt^2 = yFloor
    const disc = vy * vy + 2 * g * Math.max(0, y - yFloor);
    const dtHit = (vy + Math.sqrt(disc)) / g;

    if (tRem < dtHit) {
      const currY = Math.max(yFloor, y + vy * tRem - 0.5 * g * tRem * tRem);
      const currVy = vy - g * tRem;
      return { y: currY, vy: currVy, bounceCount, impactTime, settled: false };
    }

    // Terjadi pantulan
    const vImpact = Math.abs(vy - g * dtHit);
    totalT += dtHit;
    impactTime = totalT;
    tRem -= dtHit;
    bounceCount++;
    y = yFloor;
    vy = vImpact * e;

    if (vy < 0.28 || i === maxBounces) {
      return { y: yFloor, vy: 0, bounceCount, impactTime, settled: true };
    }
  }

  return { y: yFloor, vy: 0, bounceCount, impactTime, settled: true };
}

export function lerp3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
