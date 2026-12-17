// Orang: model kotak-kotak beranimasi, dan pejalan kaki yang berjalan di trotoar.
import * as THREE from 'three';
import { SUMBU, N, P, BATAS, sudut, tabrakKotak, tinggiTanah } from './kota.js';

export function buatOrang(baju, celana, kulit = '#e0b48c') {
  const g = new THREE.Group(), M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const kotak = (w, h, d, mat, x, y, induk = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, 0); m.castShadow = true; induk.add(m); return m; };
  const mb = M(baju), mc = M(celana);
  kotak(0.5, 0.62, 0.28, mb, 0, 1.1); kotak(0.27, 0.27, 0.27, M(kulit), 0, 1.57); kotak(0.29, 0.1, 0.29, M('#2a1c12'), 0, 1.74);
  const sendi = (x, y, w, h, mat) => { const s = new THREE.Group(); s.position.set(x, y, 0); kotak(w, h, w + 0.03, mat, 0, -h / 2, s); g.add(s); return s; };
  g.userData.a = [sendi(-0.13, 0.79, 0.19, 0.79, mc), sendi(0.13, 0.79, 0.19, 0.79, mc), sendi(-0.33, 1.38, 0.13, 0.6, mb), sendi(0.33, 1.38, 0.13, 0.6, mb)];
  return g;
}
export function ayun(g, fase, amp) { const s = Math.sin(fase) * amp, a = g.userData.a; a[0].rotation.x = s; a[1].rotation.x = -s; a[2].rotation.x = -s; a[3].rotation.x = s; }

// Cincin trotoar mengelilingi blok, diparameterkan dengan s (0..8A)
const A = 28.2, K = 8 * A;
function titik(bi, bj, s) {
  const cx = SUMBU[bi] + P / 2, cz = SUMBU[bj] + P / 2, k = Math.floor(s / (2 * A)) % 4, u = s % (2 * A) - A;
  return k === 0 ? [cx + u, cz - A] : k === 1 ? [cx + A, cz + u] : k === 2 ? [cx - u, cz + A] : [cx - A, cz - u];
}
function cincinDekat(x, z) {
  const f = (v) => Math.max(0, Math.min(N - 1, Math.floor((v - SUMBU[0]) / P))), bi = f(x), bj = f(z), jepit = (v) => Math.max(-A, Math.min(A, v));
  const lx = jepit(x - SUMBU[bi] - P / 2), lz = jepit(z - SUMBU[bj] - P / 2);
  return [bi, bj, Math.abs(lz) >= Math.abs(lx) ? (lz < 0 ? lx + A : 5 * A - lx) : (lx > 0 ? 3 * A + lz : 7 * A - lz)];
}

const BAJU = ['#d94f4f', '#4f7fd9', '#e0c040', '#4fae6a', '#e8e8e8', '#b05fd0', '#e08a3c', '#3fb8b8'], CELANA = ['#2b3a55', '#3a3a3a', '#6b5a45', '#1d2733'];
const pilih = (a) => a[Math.floor(Math.random() * a.length)];

export class Pejalan {
  constructor(scene, bi, bj) {
    this.g = buatOrang(pilih(BAJU), pilih(CELANA), pilih(['#e0b48c', '#c68e5e', '#8d5a3a', '#f0c8a0'])); scene.add(this.g);
    Object.assign(this, { bi, bj, s: Math.random() * K, arah: Math.random() < 0.5 ? 1 : -1, laju: 1.1 + Math.random() * 0.8, mode: 'jalan', fase: Math.random() * 6, t: 0, h: 0, vx: 0, vz: 0 });
    [this.x, this.z] = titik(bi, bj, this.s);
  }
  jatuh(vx, vz) { this.mode = 'jatuh'; this.t = 6; this.vx = vx * 0.7; this.vz = vz * 0.7; }
  // mobil = mobil pemain yang sedang melaju (atau null). Pejalan lari menjauh bila mobil mendekat.
  update(dt, mobil) {
    let v = 0, hd = this.h;
    if (this.mode === 'jatuh') {
      const r = Math.exp(-3 * dt); this.x += this.vx * dt; this.z += this.vz * dt; this.vx *= r; this.vz *= r;
      if ((this.t -= dt) <= 0) { this.mode = 'kembali'; [this.bi, this.bj, this.s] = cincinDekat(this.x, this.z); }
    } else {
      const bahaya = mobil ? Math.hypot(mobil.x - this.x, mobil.z - this.z) : 99;
      if (bahaya < 15) this.mode = 'lari';
      if (this.mode === 'lari') {
        v = 5.8;
        if (bahaya < 26) { this.t = 1.2; hd = Math.atan2(this.x - mobil.x, this.z - mobil.z); }
        else if ((this.t -= dt) <= 0) { this.mode = 'kembali'; [this.bi, this.bj, this.s] = cincinDekat(this.x, this.z); }
      } else if (this.mode === 'kembali') {
        const [tx, tz] = titik(this.bi, this.bj, this.s), dx = tx - this.x, dz = tz - this.z;
        if (Math.hypot(dx, dz) < 0.3) this.mode = 'jalan'; else { hd = Math.atan2(dx, dz); v = 1.9; }
      } else {
        this.s = (this.s + this.arah * this.laju * dt + K) % K;
        const [tx, tz] = titik(this.bi, this.bj, this.s);
        if (Math.abs(tx - this.x) + Math.abs(tz - this.z) > 1e-4) hd = Math.atan2(tx - this.x, tz - this.z);
        this.x = tx; this.z = tz; v = this.laju;
      }
      if (this.mode !== 'jalan' && v) {
        this.x += Math.sin(hd) * v * dt; this.z += Math.cos(hd) * v * dt;
        const p = tabrakKotak(this.x, this.z, 0.4); if (p) { this.x += p[0]; this.z += p[1]; }
        this.x = Math.max(-BATAS, Math.min(BATAS, this.x)); this.z = Math.max(-BATAS, Math.min(BATAS, this.z));
      }
      this.h += sudut(hd - this.h) * Math.min(1, 10 * dt);
    }
    this.fase += v * dt * 2.4; ayun(this.g, this.fase, v ? (v > 3 ? 1 : 0.55) : 0);
    const jt = this.mode === 'jatuh';
    this.g.position.set(this.x, tinggiTanah(this.x, this.z) + (jt ? 0.15 : 0), this.z); this.g.rotation.set(jt ? -Math.PI / 2 : 0, this.h, 0);
  }
}
