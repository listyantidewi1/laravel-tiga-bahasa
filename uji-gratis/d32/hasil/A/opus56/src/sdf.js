// Pemodelan organik: bentuk didefinisikan sebagai medan jarak (SDF), lalu diubah
// menjadi mesh halus dengan algoritma "surface nets". Bobot kulit (skinning) dihitung
// otomatis dari jarak ke tiap bagian, sehingga sendi melentur mulus.
import * as THREE from 'three';

export const kapsul = (a, b, ra, rb, tulang, k = 0.02) => ({ j: 0, a, b, ra, rb, tulang, k });
export const elips = (c, r, tulang, k = 0.02) => ({ j: 1, c, r: Array.isArray(r) ? r : [r, r, r], tulang, k });

export function jarak(p, x, y, z) {
  if (p.j === 0) {
    const a = p.a, b = p.b;
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * t);
  }
  const r = p.r, qx = (x - p.c[0]) / r[0], qy = (y - p.c[1]) / r[1], qz = (z - p.c[2]) / r[2];
  const k0 = Math.sqrt(qx * qx + qy * qy + qz * qz);
  const ax = qx / r[0], ay = qy / r[1], az = qz / r[2];
  const k1 = Math.sqrt(ax * ax + ay * ay + az * az);
  return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
}
export const gabung = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const kurang = (a, b, k) => -gabung(-a, b, k); // a dikurangi b
export function medan(prims) {
  return (x, y, z) => {
    let d = jarak(prims[0], x, y, z);
    for (let i = 1; i < prims.length; i++) d = gabung(d, jarak(prims[i], x, y, z), prims[i].k);
    return d;
  };
}

/* spec: { f, min, max, res, warna(x,y,z,nx,ny,nz)->[r,g,b] linear, uv(x,y,z)->[u,v],
           kulit: {prims, indeks: {nama: i}, s}, ekstra: {nama: fn(...)->angka} } */
export function jaring({ f, min, max, res, warna, uv, kulit, ekstra }) {
  const nx = Math.ceil((max[0] - min[0]) / res) + 1, ny = Math.ceil((max[1] - min[1]) / res) + 1, nz = Math.ceil((max[2] - min[2]) / res) + 1;
  const G = new Float32Array(nx * ny * nz), sy = nx, sz = nx * ny;
  const B = 4, lewat = res * B * 0.5 * 1.7321 * 1.7;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = f(min[0] + (i + 1.5) * res, min[1] + (j + 1.5) * res, min[2] + (k + 1.5) * res);
    const jauh = Math.abs(d) > lewat;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) {
      G[a + b * sy + c * sz] = jauh ? d : f(min[0] + a * res, min[1] + b * res, min[2] + c * res);
    }
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const sudut = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  const rusuk = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz;
    let m = 0;
    for (let c = 0; c < 8; c++) if (G[o + sudut[c]] < 0) m |= 1 << c;
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of rusuk) {
      if (((m >> a) & 1) === ((m >> b) & 1)) continue;
      const va = G[o + sudut[a]], vb = G[o + sudut[b]], t = va / (va - vb);
      x += (a & 1) + ((b & 1) - (a & 1)) * t;
      y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
      z += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
      n++;
    }
    id[o] = pos.length / 3;
    pos.push(min[0] + (i + x / n) * res, min[1] + (j + y / n) * res, min[2] + (k + z / n) * res);
  }
  const segi = (a, b, c, d, balik) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (balik) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
  };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz, s = G[o] < 0;
    if (j > 0 && k > 0 && s !== G[o + 1] < 0) segi(id[o - sy - sz], id[o - sz], id[o], id[o - sy], !s);
    if (i > 0 && k > 0 && s !== G[o + sy] < 0) segi(id[o - sz - 1], id[o - 1], id[o], id[o - sz], !s);
    if (i > 0 && j > 0 && s !== G[o + sz] < 0) segi(id[o - 1 - sy], id[o - sy], id[o], id[o - 1], !s);
  }
  // Rapikan titik ke permukaan sebenarnya dan hitung normal dari gradien medan
  const N = pos.length / 3, nor = new Float32Array(N * 3), e = res * 0.4;
  const kol = warna && new Float32Array(N * 3), U = uv && new Float32Array(N * 2);
  const si = kulit && new Uint16Array(N * 4), sw = kulit && new Float32Array(N * 4);
  const eks = {};
  for (const n in ekstra || {}) eks[n] = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx, gy, gz;
    for (let it = 0; it < 2; it++) {
      gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      if (it === 0) { const d = Math.max(-res * 0.5, Math.min(res * 0.5, f(x, y, z))); x -= gx * d; y -= gy * d; z -= gz * d; }
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    nor[i * 3] = gx; nor[i * 3 + 1] = gy; nor[i * 3 + 2] = gz;
    if (kol) kol.set(warna(x, y, z, gx, gy, gz), i * 3);
    if (U) U.set(uv(x, y, z, gx, gy, gz), i * 2);
    for (const n in eks) eks[n][i] = ekstra[n](x, y, z, gx, gy, gz);
    if (kulit) {
      const ds = kulit.prims.map((p) => jarak(p, x, y, z)), mn = Math.min(...ds), w = {};
      kulit.prims.forEach((p, q) => { const b = kulit.indeks[p.tulang]; w[b] = (w[b] || 0) + Math.exp(-(ds[q] - mn) / kulit.s); });
      const u = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), jml = u.reduce((a, b) => a + b[1], 0);
      u.forEach(([b, v], q) => { si[i * 4 + q] = +b; sw[i * 4 + q] = v / jml; });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (kol) g.setAttribute('color', new THREE.BufferAttribute(kol, 3));
  if (U) g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  if (kulit) { g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
  for (const n in eks) g.setAttribute(n, new THREE.BufferAttribute(eks[n], 1));
  g.setIndex(idx);
  return g;
}

// Rangka datar: tiap tulang langsung diberi matriks dunia; pose istirahat = translasi murni.
export class Rangka {
  constructor(istirahat) { // {nama: Vector3}
    this.nama = Object.keys(istirahat);
    this.indeks = Object.fromEntries(this.nama.map((n, i) => [n, i]));
    this.akar = new THREE.Group();
    this.tulang = this.nama.map((n) => {
      const b = new THREE.Bone();
      b.matrixAutoUpdate = false; b.matrix.setPosition(istirahat[n]);
      this.akar.add(b);
      return b;
    });
    this.akar.updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton(this.tulang, this.nama.map((n) => new THREE.Matrix4().makeTranslation(-istirahat[n].x, -istirahat[n].y, -istirahat[n].z)));
  }
  kulit(geo, mat) {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(this.skeleton, new THREE.Matrix4());
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    this.akar.add(m);
    return m;
  }
  set(n, M) { const b = this.tulang[this.indeks[n]]; b.matrix.copy(M); b.matrixWorldNeedsUpdate = true; }
  get(n) { return this.tulang[this.indeks[n]].matrix; }
}
