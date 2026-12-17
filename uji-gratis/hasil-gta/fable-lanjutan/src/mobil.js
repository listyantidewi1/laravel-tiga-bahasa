// Mobil: model, fisika arkade, tabrakan, AI lalu lintas, AI polisi.
import * as THREE from 'three';
import { SUMBU, N, P, ARAH, BATAS, kiri, adaSimpul, sudut, lampu, tabrakKotak, tinggiTanah, kanvas } from './kota.js';

const geoBadan = new THREE.BoxGeometry(1.9, 0.6, 4.3), geoKabin = new THREE.BoxGeometry(1.7, 0.55, 2.2), geoAtap = new THREE.BoxGeometry(1.74, 0.08, 2.1);
const geoRoda = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12).rotateZ(Math.PI / 2);
const geoLampu = new THREE.BoxGeometry(0.42, 0.18, 0.08), geoSirene = new THREE.BoxGeometry(0.6, 0.18, 0.3);
const geoSorot = new THREE.PlaneGeometry(6, 11).rotateX(-Math.PI / 2).translate(0, 0, 5.5);
const matRoda = new THREE.MeshLambertMaterial({ color: '#15161a' }), matKaca = new THREE.MeshLambertMaterial({ color: '#1c2733' });
const matDepan = new THREE.MeshBasicMaterial({ color: '#888' }), matBelakang = new THREE.MeshBasicMaterial({ color: '#611' });
const teksSorot = kanvas(64, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.scale(1, 2); const r = g.createRadialGradient(32, 0, 0, 32, 0, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 32); });
const matSorot = new THREE.MeshBasicMaterial({ color: '#fff0c0', map: teksSorot, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });

// Lampu mobil menyala di malam hari
export function aturMalamMobil(n) {
  matDepan.color.setRGB(0.5 + 0.5 * n, 0.5 + 0.5 * n, 0.45 + 0.35 * n); matBelakang.color.setRGB(0.35 + 0.65 * n, 0.05, 0.05); matSorot.opacity = n * 0.6;
}

export class Mobil {
  constructor(scene, x, z, h, warna, polisi = false) {
    Object.assign(this, { x, z, h, vx: 0, vz: 0, vf: 0, setir: 0, putar: 0, jenis: 'parkir', diam: 0, mundur: 0 });
    const g = this.g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: warna });
    const pasang = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); g.add(o); return o; };
    pasang(geoBadan, mat, 0, 0.62, 0); pasang(geoKabin, matKaca, 0, 1.18, -0.25); pasang(geoAtap, mat, 0, 1.49, -0.25);
    this.roda = [[-0.95, 1.35], [0.95, 1.35], [-0.95, -1.35], [0.95, -1.35]].map(([a, b]) => { const r = pasang(geoRoda, matRoda, a, 0.36, b); r.rotation.order = 'YXZ'; return r; });
    for (const s of [-0.62, 0.62]) { pasang(geoLampu, matDepan, s, 0.7, 2.16); pasang(geoLampu, matBelakang, s, 0.72, -2.16); }
    pasang(geoSorot, matSorot, 0, 0.1, 2.2);
    if (polisi) {
      pasang(new THREE.BoxGeometry(1.94, 0.3, 1.7), new THREE.MeshLambertMaterial({ color: '#16233f' }), 0, 0.62, -0.1);
      this.sirene = [-0.35, 0.35].map((s) => pasang(geoSirene, new THREE.MeshBasicMaterial(), s, 1.62, -0.25).material);
    }
    g.traverse((o) => { if (o.isMesh && o.material.isMeshLambertMaterial) o.castShadow = true; });
    g.position.set(x, 0, z); scene.add(g);
  }
  get laju() { return Math.hypot(this.vx, this.vz); }

  // Fisika arkade: gaya mesin sepanjang badan, gesekan samping, belok bergantung kecepatan.
  fisika(dt, gas, belok, remTangan, vmaks = 28) {
    const fx = Math.sin(this.h), fz = Math.cos(this.h);
    let vf = this.vx * fx + this.vz * fz, vl = -this.vx * fz + this.vz * fx;
    if (gas > 0) vf += (vf < -0.5 ? 24 : 11 * Math.max(0, 1 - vf / vmaks)) * dt;
    else if (gas < 0) vf -= (vf > 0.5 ? 24 : 6 * Math.max(0, 1 + vf / 8)) * dt;
    else vf -= Math.sign(vf) * Math.min(Math.abs(vf), 2.5 * dt);
    vf -= vf * 0.05 * dt;
    if (remTangan) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 14 * dt);
    vl *= Math.exp(-(remTangan ? 1.5 : 7) * dt);
    this.vx = fx * vf - fz * vl; this.vz = fz * vf + fx * vl;
    this.setir += (belok - this.setir) * Math.min(1, 7 * dt);
    this.h -= vf / 2.6 * Math.tan(this.setir * 0.6 / (1 + vf * vf / 60)) * dt; // makin cepat, makin kecil sudut belok
    this.x += this.vx * dt; this.z += this.vz * dt; this.putar += vf * dt / 0.36; this.vf = vf;
  }

  // Tabrakan dengan gedung/pohon/batas dunia. Hasil: kerasnya benturan (m/dtk).
  tabrak() {
    let keras = 0;
    for (const o of [1.35, 0, -1.35]) {
      const fx = Math.sin(this.h), fz = Math.cos(this.h), p = tabrakKotak(this.x + fx * o, this.z + fz * o, 1);
      if (!p) continue;
      this.x += p[0]; this.z += p[1]; this.h -= (fx * p[1] - fz * p[0]) * o * 0.12;
      const d = Math.hypot(p[0], p[1]) || 1, nx = p[0] / d, nz = p[1] / d, vn = this.vx * nx + this.vz * nz;
      if (vn < 0) { this.vx = (this.vx - 1.3 * vn * nx) * 0.96; this.vz = (this.vz - 1.3 * vn * nz) * 0.96; keras = Math.max(keras, -vn); }
    }
    if (Math.abs(this.x) > BATAS) { this.x = Math.sign(this.x) * BATAS; this.vx *= -0.3; }
    if (Math.abs(this.z) > BATAS) { this.z = Math.sign(this.z) * BATAS; this.vz *= -0.3; }
    return keras;
  }

  sinkron(waktu) {
    const g = this.g; g.position.set(this.x, g.position.y + (tinggiTanah(this.x, this.z) - g.position.y) * 0.3, this.z); g.rotation.y = this.h;
    this.roda.forEach((r, k) => { r.rotation.x = this.putar; if (k < 2) r.rotation.y = -this.setir * 0.45; });
    if (this.sirene) { const s = Math.floor(waktu * 5) % 2; this.sirene[0].color.set(s ? '#ff2a2a' : '#401010'); this.sirene[1].color.set(s ? '#101040' : '#3060ff'); }
  }
}

// Tabrakan mobil-mobil (tiap mobil = 2 lingkaran). b kinematik (AI) tidak terdorong. Hasil: laju relatif.
export function tabrakMobil(a, b, kin) {
  let kena = 0;
  for (const oa of [1.1, -1.1]) for (const ob of [1.1, -1.1]) {
    const dx = a.x + Math.sin(a.h) * oa - b.x - Math.sin(b.h) * ob, dz = a.z + Math.cos(a.h) * oa - b.z - Math.cos(b.h) * ob, d = Math.hypot(dx, dz);
    if (d >= 2.1 || d < 1e-4) continue;
    const nx = dx / d, nz = dz / d, t = (2.1 - d) * (kin ? 1 : 0.5), rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    a.x += nx * t; a.z += nz * t; if (!kin) { b.x -= nx * t; b.z -= nz * t; }
    if (rv < 0) { kena = Math.max(kena, -rv); const k = (kin ? 1.4 : 0.75) * rv;
      a.vx -= k * nx; a.vz -= k * nz; if (!kin) { b.vx += k * nx; b.vz += k * nz; } }
  }
  return kena;
}

// ---------- AI lalu lintas: mengikuti lajur kiri, berhenti di lampu merah ----------
export function mulaiAI(m, i, j, d) { Object.assign(m, { jenis: 'ai', ni: i, nj: j, d, pts: [], v: 0, macet: 0, tembus: 0, pingsan: 0 }); }

function rencana(m) { // tambah titik lintasan: garis henti simpang berikut, lalu lewati simpang (lurus/belok)
  const { ni: i, nj: j, d } = m, [ax, az] = ARAH[d], [lx, lz] = kiri(d), X = SUMBU[i], Z = SUMBU[j];
  const S = { x: X - ax * 13 + lx * 3.2, z: Z - az * 13 + lz * 3.2, stop: [i, j, d] };
  m.pts.push(S);
  const pil = [d, (d + 1) % 4, (d + 3) % 4].filter((e) => adaSimpul(i + ARAH[e][0], j + ARAH[e][1]));
  const e = pil.includes(d) && Math.random() < 0.5 ? d : pil[Math.floor(Math.random() * pil.length)];
  const [bx, bz] = ARAH[e], [mx, mz] = kiri(e), E = { x: X + bx * 11 + mx * 3.2, z: Z + bz * 11 + mz * 3.2 };
  if (e === d) m.pts.push(E);
  else { const cx = X + (lx + mx) * 3.2, cz = Z + (lz + mz) * 3.2;
    for (let t = 0.25; t < 1.01; t += 0.25) { const u = 1 - t; m.pts.push({ x: u * u * S.x + 2 * u * t * cx + t * t * E.x, z: u * u * S.z + 2 * u * t * cz + t * t * E.z }); } }
  m.ni = i + bx; m.nj = j + bz; m.d = e;
}

export function gerakAI(m, dt, waktu, semua, orang) {
  if (m.pingsan > 0) { m.pingsan -= dt; m.v = m.vx = m.vz = 0; return; }
  if (m.pts.length < 2) rencana(m);
  const p = m.pts[0], dx = p.x - m.x, dz = p.z - m.z, j = Math.hypot(dx, dz);
  const merah = p.stop && lampu(p.stop[0], p.stop[1], p.stop[2], waktu) !== 0;
  let target = p.stop || m.pts.length > 3 ? 10 : 6.5, halang = false;
  if (merah) target = Math.min(target, j < 0.8 ? 0 : j * 1.2);
  const fx = Math.sin(m.h), fz = Math.cos(m.h);
  m.tembus -= dt;
  if (m.tembus <= 0) {
    for (const o of semua) { if (o === m) continue; const rx = o.x - m.x, rz = o.z - m.z, f = rx * fx + rz * fz;
      if (f > 0 && f < 11 && Math.abs(rx * fz - rz * fx) < 2.1) { target = Math.min(target, Math.max(0, f - 6.5) * 1.5); halang = true; } }
    for (const o of orang) { const rx = o.x - m.x, rz = o.z - m.z, f = rx * fx + rz * fz;
      if (f > 0 && f < 8 && Math.abs(rx * fz - rz * fx) < 1.7) { target = Math.min(target, Math.max(0, f - 4) * 1.5); halang = true; } }
  }
  if (halang && m.v < 0.3) { const lama = m.macet; m.macet += dt; if (lama < 2.5 && m.macet >= 2.5) m.mauKlakson = true; if (m.macet > 7) { m.tembus = 3; m.macet = 0; } }
  else m.macet = Math.max(0, m.macet - dt);
  m.v = Math.max(0, m.v + Math.max(-14 * dt, Math.min(5 * dt, target - m.v)));
  const langkah = Math.min(m.v * dt, j);
  if (j > 1e-3) { m.x += dx / j * langkah; m.z += dz / j * langkah; if (j > 0.6) m.h += sudut(Math.atan2(dx, dz) - m.h) * Math.min(1, 7 * dt); }
  m.vx = Math.sin(m.h) * m.v; m.vz = Math.cos(m.h) * m.v; m.putar += langkah / 0.36;
  if (!merah && j < langkah + 0.6) m.pts.shift();
}

// ---------- AI polisi: lewat jalan menuju lokasi terakhir pemain, lalu kejar langsung ----------
const idx = (v) => Math.max(0, Math.min(N, Math.round((v - SUMBU[0]) / P)));
export function gerakPolisi(m, dt, s) {
  const jarak = Math.hypot(s.x - m.x, s.z - m.z);
  m.umur = (m.umur || 0) + dt;
  if (jarak < 42 || m.umur < 8) m.tahu = { x: s.x, z: s.z };
  if (jarak > 45) m.langsung = false;
  let tx = s.x, tz = s.z;
  if (jarak >= 26 && !m.langsung) {
    if (!m.tuju) m.tuju = [idx(m.x), idx(m.z)];
    let X = SUMBU[m.tuju[0]], Z = SUMBU[m.tuju[1]];
    if (Math.hypot(X - m.x, Z - m.z) < 12) {
      const T = m.tahu, tet = ARAH.map(([a, b]) => [m.tuju[0] + a, m.tuju[1] + b]).filter(([a, b]) => adaSimpul(a, b));
      const jr = (q) => Math.hypot(SUMBU[q[0]] - T.x, SUMBU[q[1]] - T.z);
      if (T) tet.sort((a, b) => jr(a) - jr(b));
      if (!T || jr(tet[0]) >= Math.hypot(T.x - X, T.z - Z)) { // sudah di simpang terdekat ke lokasi terakhir
        if (jarak < 42) m.langsung = true; else { m.tahu = null; tet.sort(() => Math.random() - 0.5); }
      }
      if (!m.langsung) { m.tuju = tet[0]; X = SUMBU[m.tuju[0]]; Z = SUMBU[m.tuju[1]]; }
    }
    if (!m.langsung) { tx = X; tz = Z; }
  } else m.tuju = null;
  const beda = sudut(Math.atan2(tx - m.x, tz - m.z) - m.h);
  if (m.mundur > 0) { m.mundur -= dt; m.fisika(dt, -1, beda > 0 ? 1 : -1, false); }
  else {
    const vm = Math.abs(beda) < 0.35 ? 20 : 8;
    m.fisika(dt, m.vf > vm + 2 ? -1 : 1, Math.max(-1, Math.min(1, -beda * 2.5)), false, vm);
    if (m.laju < 1 && jarak > 7) { m.diam += dt; if (m.diam > 1.5) { m.mundur = 1.3; m.diam = 0; } } else m.diam = 0;
  }
  m.tabrak();
}
