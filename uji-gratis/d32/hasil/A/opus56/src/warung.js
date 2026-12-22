// Warung gorengan: meja kayu, etalase kaca, gorengan, kompor + wajan, atap terpal, perabot.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from './tekstur.js';
import { jaring, kapsul, elips, medan, gabung } from './sdf.js';
import { V, acak, noise3, ss, lerp, clamp } from './util.js';

export const MEJA_Y = 0.82, WAJAN = V(-0.06, 0.93, -1.36), API_Y = 0.8;
const C = (h) => new THREE.Color(h).toArray();

// ---------- Gorengan (SDF + derau) ----------
function geoTempe(seed, res = 0.0056) {
  const hx = 0.052, hy = 0.0065, hz = 0.031, r = 0.005;
  const f = (x, y, z) => {
    const n = (noise3(x * 70 + seed, y * 70 + 3, z * 70 + seed) - 0.5) * 0.007 + (noise3(x * 190 + 5, y * 190 + seed, z * 190 + 5) - 0.5) * 0.003;
    const yy = y - Math.sin(x * 30 + seed) * 0.0016;
    const qx = Math.abs(x) - hx + r, qy = Math.abs(yy) - hy + r, qz = Math.abs(z) - hz + r;
    return (Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r + n) * 0.8;
  };
  return jaring({ f, min: [-0.062, -0.016, -0.041], max: [0.062, 0.016, 0.041], res, uv: (x, y, z) => [x * 9 + y * 5, z * 9 + y * 5],
    warna: (x, y, z) => {
      const n = noise3(x * 60 + seed, y * 60, z * 60), t = ss(0.75, 1, Math.max(Math.abs(x) / hx, Math.abs(z) / hz));
      const k = ss(0.62, 0.72, noise3(x * 130 + 7, y * 40, z * 130 + seed)); // biji kedelai mengintip
      const a = C('#c98431'), b = C('#8a4a14'), c = C('#e8c07c'), w = clamp(n * 0.7 + t * 0.5 - 0.1);
      return [0, 1, 2].map((i) => lerp(lerp(a[i], b[i], w), c[i], k * 0.55 * (1 - t)));
    } });
}
function geoTahu(seed) {
  const h = 0.027, r = 0.007;
  const f = (x, y, z) => {
    const n = (noise3(x * 60 + seed, y * 60 + 3, z * 60) - 0.5) * 0.006 + (noise3(x * 160, y * 160 + seed, z * 160) - 0.5) * 0.0018;
    const cek = 0.0035 * Math.exp(-(x * x + z * z) * 2500) + 0.002 * Math.exp(-(y * y + z * z) * 2500);
    const qx = Math.abs(x) - h + r, qy = Math.abs(y) - h * 0.85 + r, qz = Math.abs(z) - h + r;
    return (Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r + n + cek) * 0.85;
  };
  return jaring({ f, min: [-0.034, -0.032, -0.034], max: [0.034, 0.032, 0.034], res: 0.0066, uv: (x, y, z) => [x * 9 + y * 4, z * 9 + y * 6],
    warna: (x, y, z) => {
      const n = noise3(x * 90 + seed, y * 90, z * 90), t = ss(0.7, 1, (Math.abs(x) + Math.abs(y) + Math.abs(z)) / (h * 2.4)), a = C('#c77f2c'), b = C('#e3b469'), c = C('#8d4d17');
      return [0, 1, 2].map((i) => lerp(lerp(a[i], b[i], n * 0.7), c[i], t * 0.75));
    } });
}
function geoPisang(seed) { // pisang kipas berbalut tepung
  const pr = [];
  for (let i = -1; i <= 1; i++) pr.push(kapsul([0, 0, -0.045], [i * 0.024, 0.003 * Math.abs(i), 0.05], 0.011, 0.0145, 'a', 0.012));
  pr.push(elips([0, 0, -0.052], [0.011, 0.01, 0.014], 'a', 0.01));
  const m = medan(pr), f = (x, y, z) => (m(x, y * 1.15, z) + (noise3(x * 60 + seed, y * 60, z * 60) - 0.5) * 0.008 + (noise3(x * 170, y * 170 + seed, z * 170) - 0.5) * 0.003) * 0.8;
  return jaring({ f, min: [-0.05, -0.025, -0.075], max: [0.05, 0.025, 0.075], res: 0.0064, uv: (x, y, z) => [x * 9 + y * 5, z * 9 + y * 5],
    warna: (x, y, z) => { const n = noise3(x * 70 + seed, y * 70, z * 70), a = C('#dc9a3a'), b = C('#9c5a1a'), k = clamp(n * 0.9 - 0.05 + ss(0.03, 0.06, Math.abs(z)) * 0.3); return [0, 1, 2].map((i) => lerp(a[i], b[i], k)); } });
}

export function buatWarung() {
  const g = new THREE.Group(), kotakG = new Map();
  const tKayu = T.kayu({}), tKayuTua = T.kayu({ papan: 2, tua: [0.16, 0.085, 0.045], muda: [0.4, 0.24, 0.13], w: 512, h: 256 });
  const mMeja = T.bahan(tKayu, { envMapIntensity: 0.9 }), mKaki = T.bahan(tKayuTua);
  const mLogam = T.bahan(T.logam(), { metalness: 0.9, color: '#c9ccd0', roughness: 0.9 });
  const mAlu = new THREE.MeshStandardMaterial({ color: '#b9bcc0', metalness: 0.95, roughness: 0.32 });
  const mAluDasar = new THREE.MeshStandardMaterial({ color: '#8f8a84', metalness: 0.5, roughness: 0.5 });
  const mKerak = T.bahan(T.kerak(), { vertexColors: true, envMapIntensity: 1.2 });
  const tambah = (geo, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    if (o.r) m.rotation.set(...o.r);
    m.castShadow = o.bayang !== false; m.receiveShadow = true; (o.ke || g).add(m); return m;
  };
  const kotak = (w, h, d, mat, x, y, z, o = {}) => {
    const k = [w, h, d, o.b].join(); if (!kotakG.has(k)) kotakG.set(k, o.b ? new RoundedBoxGeometry(w, h, d, 2, o.b) : new THREE.BoxGeometry(w, h, d));
    return tambah(kotakG.get(k), mat, x, y, z, o);
  };
  const lathe = (pts, mat, x, y, z, o) => tambah(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 40), mat, x, y, z, o);

  // lantai
  const lantai = tambah(new THREE.PlaneGeometry(4.2, 3.3), T.bahan(T.tegel([9.33, 7.33])), 0, 0.006, -0.5, { r: [-Math.PI / 2, 0, 0], bayang: false });
  lantai.name = 'lantai';
  tambah(new THREE.PlaneGeometry(24, 7.6), T.bahan(T.paving([12, 3.8])), 0, 0, 1.55, { r: [-Math.PI / 2, 0, 0], bayang: false });

  // meja: x -1.1..1.05, z -0.4..0.4
  const papanMeja = kotak(2.15, 0.045, 0.8, mMeja, -0.025, MEJA_Y - 0.0225, 0, { b: 0.008 });
  { const p = papanMeja.geometry.attributes.position, n = papanMeja.geometry.attributes.normal, u = papanMeja.geometry.attributes.uv; for (let i = 0; i < p.count; i++) if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, p.getX(i) * 0.55, p.getZ(i) / 0.8 + 0.5); else u.setXY(i, p.getX(i) * 0.55, p.getY(i) * 1.5 + 0.1); }
  for (const x of [-1.0, 0.95]) for (const z of [-0.33, 0.33]) kotak(0.07, 0.78, 0.07, mKaki, x, 0.39, z, { b: 0.006 });
  for (const z of [-0.33, 0.33]) kotak(1.9, 0.09, 0.025, mKaki, -0.025, 0.725, z);
  for (const x of [-1.0, 0.95]) { kotak(0.025, 0.09, 0.62, mKaki, x, 0.725, 0); kotak(0.03, 0.05, 0.62, mKaki, x, 0.2, 0); }
  kotak(1.9, 0.045, 0.03, mKaki, -0.025, 0.2, -0.33);

  // ---------- etalase kaca: x -1.02..0.25, z -0.27..0.27, tinggi 0.5; sisi kanan terbuka ----------
  const ex0 = -1.02, ex1 = 0.25, ez = 0.27, eh = 0.5, y0 = MEJA_Y, xm = (ex0 + ex1) / 2, xl = ex1 - ex0, fr = 0.018;
  kotak(xl, 0.022, ez * 2, mAluDasar, xm, y0 + 0.011, 0); for (const z of [-ez, ez]) kotak(xl + 0.02, 0.02, 0.02, mAlu, xm, y0 + eh, z); for (const x of [ex0, ex1]) kotak(0.02, 0.02, ez * 2, mAlu, x, y0 + eh, 0);
  for (const x of [ex0, ex1]) for (const z of [-ez, ez]) kotak(fr, eh, fr, mAlu, x, y0 + eh / 2, z);
  kotak(fr * 0.8, eh, fr * 0.8, mAlu, xm, y0 + eh / 2, ez);
  const mKaca = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 0.13, metalness: 0, envMapIntensity: 0.55, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const kilap = T.papan(512, 256, (c, w, h) => { // goresan cahaya dan bekas usapan di kaca
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    for (const [x, l, a] of [[70, 46, 0.2], [135, 14, 0.15], [360, 70, 0.14], [455, 12, 0.12]]) { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(255,226,190,${a})`); gr.addColorStop(1, 'rgba(255,226,190,0.01)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x + 60, 0); c.lineTo(x + 60 + l, 0); c.lineTo(x + l - 40, h); c.lineTo(x - 40, h); c.fill(); }
  });
  const mDepan = mKaca.clone(); mDepan.emissive = new THREE.Color('#ffffff'); mDepan.emissiveMap = kilap; mDepan.emissiveIntensity = 0.4;
  const kaca = (w, h, x, y, z, r, m = mKaca) => { const q = tambah(new THREE.PlaneGeometry(w, h), m, x, y, z, { r, bayang: false }); q.receiveShadow = false; q.renderOrder = 5; return q; };
  kaca(xl, eh, xm, y0 + eh / 2, ez, [0, 0, 0], mDepan); kaca(xl, eh, xm, y0 + eh / 2, -ez, [0, Math.PI, 0]);
  kaca(ez * 2, eh, ex0, y0 + eh / 2, 0, [0, Math.PI / 2, 0]); kaca(xl, ez * 2, xm, y0 + eh + 0.012, 0, [-Math.PI / 2, 0, 0]);
  const rak = kaca(0.8, ez * 1.7, ex0 + 0.41, y0 + 0.27, 0, [-Math.PI / 2, 0, 0]); rak.renderOrder = 4;
  kotak(0.8, 0.008, 0.008, mAlu, ex0 + 0.41, y0 + 0.27, ez * 0.85); kotak(0.8, 0.008, 0.008, mAlu, ex0 + 0.41, y0 + 0.27, -ez * 0.85); kotak(0.01, 0.01, ez * 1.75, mAlu, ex0 + 0.81, y0 + 0.265, 0);
  for (const z of [-1, 1]) kotak(0.008, 0.27, 0.008, mAlu, ex0 + 0.81, y0 + 0.135, z * ez * 0.85);

  // nampan enamel
  const mNampan = new THREE.MeshPhysicalMaterial({ color: '#e9e6de', roughness: 0.28, clearcoat: 0.6 }), mBiru = new THREE.MeshPhysicalMaterial({ color: '#2b4f86', roughness: 0.3, clearcoat: 0.6 });
  const nampan = (x, y, w, d) => { kotak(w, 0.006, d, mNampan, x, y + 0.004, 0, { b: 0.002 }); for (const s of [-1, 1]) { kotak(w, 0.018, 0.006, mBiru, x, y + 0.01, s * d / 2, { r: [s * 0.35, 0, 0] }); kotak(0.006, 0.018, d, mBiru, x + s * w / 2, y + 0.01, 0, { r: [0, 0, -s * 0.35] }); } };
  const alas = y0 + 0.024, rakY = y0 + 0.276;
  nampan(0.04, alas, 0.34, 0.4); nampan(-0.35, alas, 0.36, 0.42); nampan(-0.79, alas, 0.38, 0.42); nampan(-0.82, rakY, 0.32, 0.36); nampan(-0.44, rakY, 0.3, 0.36);

  // tumpukan gorengan (InstancedMesh, acak ber-seed)
  const r = acak(11), D = new THREE.Object3D(), isi = [[], [], []];
  const taruh = (j, x, y, z, rx, ry, rz, s = 1) => { D.position.set(x, y, z); D.rotation.set(rx, ry, rz); D.scale.setScalar(s * (0.94 + r() * 0.12)); D.updateMatrix(); isi[j].push(D.matrix.clone()); };
  // tempe berjajar rebah seperti genteng; ujung kanan-tengah dikosongkan untuk tempe yang dicuri
  const barisTempe = (cx, cy) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) taruh(0, cx - 0.104 + k * 0.104 + (r() - 0.5) * 0.008, cy + 0.028 + r() * 0.004, -0.125 + i * 0.046, 0.62 + (r() - 0.5) * 0.12, (r() - 0.5) * 0.18, (r() - 0.5) * 0.08); };
  const tumpuk = (j, cx, cy, nx, nz, dx, dz, lap, tinggi, acakYaw) => { for (let l = 0; l < lap; l++) for (let a = 0; a < nx - l; a++) for (let b = 0; b < nz - l; b++) taruh(j, cx + (a - (nx - l - 1) / 2) * dx + (r() - 0.5) * 0.01, cy + tinggi * (l + 0.5) + r() * 0.004, (b - (nz - l - 1) / 2) * dz + (r() - 0.5) * 0.01, (r() - 0.5) * 0.2, (r() - 0.5) * acakYaw, (r() - 0.5) * 0.2); };
  for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { if (k === 2 && i === 4) continue; taruh(0, -0.072 + k * 0.108 + (r() - 0.5) * 0.008, alas + 0.03 + r() * 0.004, -0.155 + i * 0.046, 0.62 + (r() - 0.5) * 0.12, (r() - 0.5) * 0.18, (r() - 0.5) * 0.08); }
  tumpuk(1, -0.35, alas + 0.008, 5, 6, 0.062, 0.062, 3, 0.044, 0.5);
  tumpuk(2, -0.79, alas + 0.008, 4, 3, 0.082, 0.115, 3, 0.026, 0.9);
  barisTempe(-0.82, rakY); tumpuk(1, -0.44, rakY + 0.008, 4, 5, 0.06, 0.06, 2, 0.044, 0.6);
  const warnaI = new THREE.Color();
  [[geoTempe, 0], [geoTahu, 1], [geoPisang, 2]].forEach(([fn, j]) => {
    const ge = [fn(3), fn(41)];
    for (let v = 0; v < 2; v++) {
      const ms = isi[j].filter((_, i) => i % 2 === v), im = new THREE.InstancedMesh(ge[v], mKerak, ms.length);
      ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, warnaI.setScalar(0.82 + r() * 0.34)); });
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im);
    }
  });
  const tempe = tambah(geoTempe(17, 0.0032), mKerak, 0, 0, 0); // tempe yang dicuri
  const tempeAwal = { p: V(0.152, alas + 0.042, 0.022), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, -0.06, 0.12)) };

  // label harga (punggungnya polos)
  const mBalikLabel = new THREE.MeshStandardMaterial({ color: '#e8d9b4', roughness: 0.9, side: THREE.BackSide });
  const tulis = (s1, s2, warna = '#fff3cf') => T.papan(256, 128, (c, w, h) => { c.fillStyle = warna; c.fillRect(0, 0, w, h); c.strokeStyle = '#a33'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#7a1c12'; c.textAlign = 'center'; c.font = 'bold 50px "Trebuchet MS", Arial, sans-serif'; c.fillText(s1, w / 2, 58); c.fillStyle = '#222'; c.font = 'bold 42px "Trebuchet MS", Arial, sans-serif'; c.fillText(s2, w / 2, 106); });
  for (const [x, a, b] of [[0.04, 'TEMPE', 'Rp 1.000'], [-0.36, 'TAHU', 'Rp 1.000'], [-0.79, 'PISANG', 'Rp 1.500']]) tambah(new THREE.PlaneGeometry(0.13, 0.065), new THREE.MeshStandardMaterial({ map: tulis(a, b), roughness: 0.8 }), x, alas + 0.04, 0.245, { r: [-0.2, 0, 0], bayang: false }), tambah(new THREE.PlaneGeometry(0.13, 0.065), mBalikLabel, x, alas + 0.04, 0.245, { r: [-0.2, 0, 0], bayang: false });

  // papan "DIJUAL" untuk punch line
  const papanJual = new THREE.Group();
  const tj = T.papan(512, 340, (c, w, h) => { c.fillStyle = '#d9b27a'; c.fillRect(0, 0, w, h); const q = acak(5); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(90,55,20,${q() * 0.13})`; c.fillRect(q() * w, q() * h, 6 + q() * 40, 1.5); } c.fillStyle = '#b3150f'; c.textAlign = 'center'; c.font = '900 122px "Arial Black", Impact, Arial, sans-serif'; c.save(); c.translate(w / 2, 150); c.rotate(-0.035); c.fillText('DIJUAL', 0, 0, 470); c.restore(); c.fillStyle = '#1b1512'; c.font = 'bold 98px "Trebuchet MS", Arial, sans-serif'; c.fillText('Rp 5.000', w / 2, 278, 460); });
  const mJual = new THREE.MeshStandardMaterial({ map: tj, roughness: 0.9 });
  const mKardus = new THREE.MeshStandardMaterial({ color: '#a97f4c', roughness: 0.95 });
  for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.113, 0.003), [mKardus, mKardus, mKardus, mKardus, mJual, mKardus]); q.position.set(0, 0.054, s * 0.018); q.rotation.set(-s * 0.3, s > 0 ? 0 : Math.PI, 0, 'YXZ'); q.rotation.x = -0.3; q.castShadow = q.receiveShadow = true; papanJual.add(q); }
  g.add(papanJual);

  // ---------- dapur: meja kompor berlapis keramik ----------
  const mKer = T.bahan(T.keramik([3, 1.5]), { envMapIntensity: 1.1 });
  kotak(1.5, 0.7, 0.62, mKer, -0.02, 0.35, -1.42, { b: 0.01 });
  kotak(1.54, 0.03, 0.66, mKer, -0.02, 0.715, -1.42, { b: 0.006 });
  const mKompor = new THREE.MeshStandardMaterial({ color: '#3a3d42', metalness: 0.75, roughness: 0.38 }), mHitam = new THREE.MeshStandardMaterial({ color: '#1a1817', metalness: 0.55, roughness: 0.55 });
  kotak(0.72, 0.075, 0.4, mKompor, 0.02, 0.768, -1.38, { b: 0.012 });
  for (const x of [-0.2, 0.24]) { const k = tambah(new THREE.CylinderGeometry(0.022, 0.025, 0.025, 20), mHitam, x, 0.768, -1.17, { r: [Math.PI / 2, 0, 0] }); kotak(0.006, 0.03, 0.01, mAlu, x, 0.768, -1.155); k.name = 'kenop'; }
  tambah(new THREE.CylinderGeometry(0.055, 0.062, 0.02, 28), mHitam, WAJAN.x, API_Y + 0.016, WAJAN.z);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; kotak(0.1, 0.014, 0.008, mHitam, WAJAN.x + Math.cos(a) * 0.09, API_Y + 0.034, WAJAN.z + Math.sin(a) * 0.09, { r: [0, -a, 0] }); }
  // wajan besi + dua kuping
  const R = 0.235, prof = [], N = 18;
  for (let i = 0; i <= N; i++) { const a = (i / N) * 1.18; prof.push([Math.sin(a) * R / Math.sin(1.18), 0.838 + (1 - Math.cos(a)) * 0.165]); }
  const bibirY = prof[N][1]; for (let i = N; i >= 0; i--) prof.push([prof[i][0] * 0.975, prof[i][1] + 0.005]);
  const mWajan = new THREE.MeshStandardMaterial({ color: '#2b2725', metalness: 0.75, roughness: 0.42 });
  lathe(prof, mWajan, WAJAN.x, 0, WAJAN.z);
  tambah(new THREE.TorusGeometry(R * 0.99, 0.005, 8, 60), mWajan, WAJAN.x, bibirY, WAJAN.z, { r: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) tambah(new THREE.TorusGeometry(0.038, 0.007, 8, 20, Math.PI), mWajan, WAJAN.x + s * R, bibirY, WAJAN.z, { r: [-Math.PI / 2, 0, -s * Math.PI / 2] });
  const minyakY = 0.9, minyakR = 0.185;
  const minyak = tambah(new THREE.CircleGeometry(minyakR, 48), new THREE.MeshPhysicalMaterial({ color: '#b8741a', roughness: 0.06, transparent: true, opacity: 0.86, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.4 }), WAJAN.x, minyakY, WAJAN.z, { r: [-Math.PI / 2, 0, 0], bayang: false });
  minyak.renderOrder = 1;
  // gorengan yang sedang digoreng + gelembung minyak
  const goreng = [];
  { const gt = geoTempe(5), gp = geoPisang(9); for (let i = 0; i < 6; i++) { const m = tambah(i % 3 === 2 ? gp : gt, mKerak, 0, 0, 0, { bayang: false }); goreng.push({ m, a: i * 1.05 + r() * 0.3, r: 0.05 + r() * 0.075, f: r() * 6 }); } }
  const buih = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#f3cf82', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75, envMapIntensity: 1.6 }), 90);
  buih.frustumCulled = false; g.add(buih);
  const buihD = Array.from({ length: 90 }, () => ({ a: r() * 6.283, r: Math.sqrt(r()) * 0.17, f: r(), v: 1.4 + r() * 2, s: 0.0025 + r() * 0.005 }));
  const percik = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0022, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffd890' }), 14); percik.frustumCulled = false; g.add(percik);
  const percikD = Array.from({ length: 14 }, () => ({ a: r() * 6.283, v: 0.1 + r() * 0.25, h: 0.7 + r() * 0.6, f: r(), T: 0.7 + r() * 0.8 }));
  // api kompor
  const api = [], mApi = new THREE.MeshBasicMaterial({ color: '#3f86ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }), mApi2 = new THREE.MeshBasicMaterial({ color: '#ffb050', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const gApi = new THREE.ConeGeometry(0.009, 0.045, 8); gApi.translate(0, 0.022, 0);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, m = new THREE.Mesh(gApi, i % 3 ? mApi : mApi2); m.position.set(WAJAN.x + Math.cos(a) * 0.068, API_Y + 0.02, WAJAN.z + Math.sin(a) * 0.068); m.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(m); api.push(m); }
  // tabung gas melon 3 kg
  const mMelon = new THREE.MeshPhysicalMaterial({ color: '#5fae3c', roughness: 0.42, clearcoat: 0.4 });
  lathe([[0, 0.02], [0.09, 0.02], [0.125, 0.06], [0.135, 0.14], [0.125, 0.21], [0.08, 0.255], [0.03, 0.27], [0, 0.27]], mMelon, 1.0, 0, -1.35);
  tambah(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 28, 1, true), mMelon, 1.0, 0.015, -1.35); tambah(new THREE.TorusGeometry(0.075, 0.008, 8, 28), mMelon, 1.0, 0.345, -1.35, { r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) kotak(0.008, 0.1, 0.03, mMelon, 1.0 + Math.cos(i * 2.09) * 0.075, 0.3, -1.35 + Math.sin(i * 2.09) * 0.075, { r: [0, -i * 2.09, 0] });
  tambah(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 12), mAlu, 1.0, 0.295, -1.35);
  tambah(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.0, 0.31, -1.35), V(0.86, 0.36, -1.28), V(0.8, 0.6, -1.3), V(0.7, 0.8, -1.42), V(0.36, 0.77, -1.45)]), 30, 0.008, 8), new THREE.MeshStandardMaterial({ color: '#d2671e', roughness: 0.5 }), 0, 0, 0);

  // perabot di meja kompor: baskom adonan, tirisan
  lathe([[0, 0.735], [0.08, 0.735], [0.13, 0.83], [0.135, 0.832], [0.128, 0.828], [0.078, 0.742], [0, 0.742]], mLogam, -0.52, 0, -1.36);
  tambah(new THREE.CircleGeometry(0.108, 32), new THREE.MeshPhysicalMaterial({ color: '#efdcae', roughness: 0.3, clearcoat: 0.4 }), -0.52, 0.795, -1.36, { r: [-Math.PI / 2, 0, 0] });
  lathe([[0, 0.735], [0.11, 0.735], [0.14, 0.78], [0.136, 0.78], [0.108, 0.74], [0, 0.74]], mLogam, 0.54, 0, -1.4);
  { const gt = geoTempe(8); for (let i = 0; i < 7; i++) tambah(gt, mKerak, 0.54 + Math.cos(i * 2.4) * 0.05, 0.76 + i * 0.008, -1.4 + Math.sin(i * 2.4) * 0.05, { r: [0.2 * Math.sin(i), i * 1.3, 0.15 * Math.cos(i)] }); }

  // di meja depan: botol sambal, stoples kerupuk, cabai
  const mKacaT = new THREE.MeshPhysicalMaterial({ color: '#dfe9e4', roughness: 0.08, transparent: true, opacity: 0.28, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false });
  const botol = (x, z, warna, tutup) => { lathe([[0, 0], [0.026, 0], [0.028, 0.01], [0.028, 0.1], [0.012, 0.135], [0.01, 0.155], [0, 0.155]], new THREE.MeshPhysicalMaterial({ color: warna, roughness: 0.2, clearcoat: 0.8 }), x, y0, z); tambah(new THREE.ConeGeometry(0.012, 0.035, 14), new THREE.MeshStandardMaterial({ color: tutup, roughness: 0.4 }), x, y0 + 0.17, z); };
  botol(0.95, -0.3, '#b81f12', '#e8e2d0'); botol(0.88, -0.33, '#3a1a0e', '#c22a18');
  // cabai rawit di piring kecil
  lathe([[0, 0.004], [0.045, 0.004], [0.065, 0.02], [0.063, 0.021], [0.043, 0.008], [0, 0.008]], mNampan, 0.94, y0, 0.27);
  { const gc = jaring({ f: medan([kapsul([-0.02, 0, 0], [0.016, 0.003, 0.002], 0.0045, 0.0022, 'a')]), min: [-0.028, -0.008, -0.008], max: [0.024, 0.01, 0.01], res: 0.0022 }); const mh = [new THREE.MeshPhysicalMaterial({ color: '#4f8f1f', roughness: 0.25, clearcoat: 0.6 }), new THREE.MeshPhysicalMaterial({ color: '#c8260f', roughness: 0.25, clearcoat: 0.6 })]; for (let i = 0; i < 16; i++) tambah(gc, mh[i % 4 === 0 ? 1 : 0], 0.94 + (r() - 0.5) * 0.06, y0 + 0.014 + (i % 4) * 0.005, 0.27 + (r() - 0.5) * 0.06, { r: [r() * 0.4, r() * 6.28, r() * 0.4] }); }

  // ---------- rangka bambu + atap terpal ----------
  const mBambu = new THREE.MeshStandardMaterial({ color: '#b08a4c', roughness: 0.6 });
  const bambu = (a, b, rr = 0.03) => { const l = a.distanceTo(b), m = tambah(new THREE.CylinderGeometry(rr * 0.92, rr, l, 14), mBambu, ...a.clone().add(b).multiplyScalar(0.5).toArray()); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); for (let i = 1; i < l / 0.32; i++) { const n = new THREE.Mesh(new THREE.TorusGeometry(rr * 0.98, 0.0045, 6, 18), mBambu); n.position.y = -l / 2 + i * 0.32; n.rotation.x = Math.PI / 2; m.add(n); } return m; };
  const xs = [-1.98, 1.98], zf = 0.62, zb = -1.95, hf = 2.32, hb = 2.08;
  for (const x of xs) { bambu(V(x, 0, zf), V(x, hf, zf)); bambu(V(x, 0, zb), V(x, hb, zb)); bambu(V(x, hf + 0.03, zf + 0.35), V(x, hb + 0.0, zb - 0.25), 0.022); }
  bambu(V(-2.2, hf, zf), V(2.2, hf, zf), 0.025); bambu(V(-2.2, hb, zb), V(2.2, hb, zb), 0.025); bambu(V(-2.05, 2.2, -0.65), V(2.05, 2.2, -0.65), 0.02);
  const at = new THREE.PlaneGeometry(4.5, 3.3, 60, 40); { const p = at.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -0.05 * Math.abs(Math.sin((y + 0.3) * 1.6)) * Math.cos(x * 0.9) + 0.012 * Math.sin(x * 9 + y * 4) + 0.02 * Math.sin(x * 3.1 + 1)); } at.computeVertexNormals(); }
  const mTerpal = T.bahan(T.terpal([1, 1]), { side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.16, envMapIntensity: 0.7 }); mTerpal.emissiveMap = mTerpal.map;
  tambah(at, mTerpal, 0, 2.29, -0.67, { r: [-Math.PI / 2 + 0.093, 0, 0] });
  // rumbai depan + spanduk
  const sp = T.papan(1024, 150, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf3a'); gr.addColorStop(1, '#f5a81c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#b01e14'; c.fillRect(0, 0, w, 12); c.fillRect(0, h - 12, w, 12); c.textAlign = 'center'; c.font = '900 84px "Arial Black", Impact, Arial, sans-serif'; c.lineWidth = 10; c.strokeStyle = '#fff6dc'; c.strokeText('GORENGAN BU SRI', w / 2, 88, 800); c.fillText('GORENGAN BU SRI', w / 2, 88, 800); c.fillStyle = '#5a2408'; c.font = 'bold 27px "Trebuchet MS", Arial, sans-serif'; c.fillText('tempe  •  tahu  •  pisang goreng', w / 2, 126); });
  const gs = new THREE.PlaneGeometry(3.3, 0.4, 60, 6); { const p = gs.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 0.5 - p.getY(i) / 0.4; p.setZ(i, 0.018 * Math.sin(x * 7) * (0.4 + k)); p.setY(i, p.getY(i) - 0.02 * (1 - (x / 1.55) ** 2)); } gs.computeVertexNormals(); }
  tambah(gs, new THREE.MeshStandardMaterial({ map: sp, roughness: 0.65, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: sp, emissiveIntensity: 0.12 }), 0, 2.235, 1.0);

  // lampu bohlam gantung
  const lampu = V(0.35, 1.86, -0.62);
  tambah(new THREE.CylinderGeometry(0.004, 0.004, 0.32, 6), mHitam, lampu.x, 2.05, lampu.z); tambah(new THREE.CylinderGeometry(0.018, 0.022, 0.05, 16), mHitam, lampu.x, 1.92, lampu.z);
  const boh = tambah(new THREE.SphereGeometry(0.035, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.1, 1.0) }), lampu.x, lampu.y, lampu.z, { bayang: false }); boh.scale.y = 1.2;
  // setandan pisang + kantong plastik + kerupuk tergantung
  const mPisang = new THREE.MeshStandardMaterial({ color: '#e0b428', roughness: 0.5 });
  { const gg = new THREE.Group(); gg.position.set(-1.72, 1.98, 0.5); g.add(gg); const gp = jaring({ f: medan([kapsul([0, 0, 0], [0.022, -0.035, 0], 0.008, 0.016, 'a', 0.02), kapsul([0.022, -0.035, 0], [0.036, -0.08, 0], 0.017, 0.017, 'a', 0.02), kapsul([0.036, -0.08, 0], [0.03, -0.125, 0], 0.016, 0.007, 'a', 0.02)]), min: [-0.02, -0.14, -0.022], max: [0.06, 0.012, 0.022], res: 0.0075 }); for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const m = tambah(gp, mPisang, 0, -l * 0.1 + 0.02, 0, { ke: gg }); m.rotation.set(0, i * 0.7 + l * 0.35, 0.1); } tambah(new THREE.CylinderGeometry(0.01, 0.014, 0.42, 10), mBambu, 0, 0.0, 0, { ke: gg }); }
  const mPlastik = new THREE.MeshPhysicalMaterial({ color: '#fff4e2', roughness: 0.25, transparent: true, opacity: 0.35, clearcoat: 0.6, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) { const x = 1.2 + i * 0.17, y = 1.86 - (i % 2) * 0.05; const m = tambah(new THREE.SphereGeometry(0.085, 20, 16), mPlastik, x, y, 0.5, { bayang: false }); m.scale.set(0.8, 1.15, 0.5); for (let q = 0; q < 6; q++) { const k = tambah(new THREE.TorusGeometry(0.02, 0.008, 6, 12), mPisang, x + (r() - 0.5) * 0.07, y - 0.03 + (r() - 0.5) * 0.1, 0.5 + (r() - 0.5) * 0.03, { bayang: false }); k.rotation.set(r() * 3, r() * 3, 0); } tambah(new THREE.CylinderGeometry(0.0025, 0.0025, 0.4, 5), mHitam, x, y + 0.26, 0.5, { bayang: false }); }
  // bangku plastik pelanggan
  const mBangku = [new THREE.MeshPhysicalMaterial({ color: '#c0281d', roughness: 0.35, clearcoat: 0.3 }), new THREE.MeshPhysicalMaterial({ color: '#1f5fa8', roughness: 0.35, clearcoat: 0.3 })];
  const bangku = (x, z, m, ry) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); kotak(0.29, 0.03, 0.29, m, 0, 0.42, 0, { b: 0.012, ke: b }); for (const a of [-1, 1]) for (const c of [-1, 1]) kotak(0.035, 0.42, 0.035, m, a * 0.125, 0.21, c * 0.125, { b: 0.008, r: [c * 0.06, 0, -a * 0.06], ke: b }); for (const a of [-1, 1]) { kotak(0.25, 0.04, 0.012, m, 0, 0.385, a * 0.13, { ke: b }); kotak(0.012, 0.04, 0.25, m, a * 0.13, 0.385, 0, { ke: b }); } };
  bangku(-0.95, 0.95, mBangku[0], 0.2); bangku(-0.35, 1.05, mBangku[1], -0.15);
  // ember cuci
  lathe([[0, 0], [0.13, 0], [0.17, 0.26], [0.178, 0.262], [0.17, 0.25], [0.126, 0.012], [0, 0.012]], mBangku[1], -1.3, 0, -1.2);

  // ---------- uap dari wajan ----------
  const ta = [0, 1, 2].map((i) => T.asap(i + 1)), uap = [];
  for (let i = 0; i < 16; i++) { const m = new THREE.SpriteMaterial({ map: ta[i % 3], color: '#ffe9d2', transparent: true, depthWrite: false, opacity: 0 }); const s = new THREE.Sprite(m); s.renderOrder = 8; g.add(s); uap.push({ s, m, f: i / 16, x: r() - 0.5, z: r() - 0.5, p: r() * 6.28 }); }

  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
  return {
    grup: g, tempe, tempeAwal, papanJual, lampu, minyakY,
    atur(t) {
      for (const f of goreng) { const a = f.a + Math.sin(t * 0.9 + f.f) * 0.35; f.m.position.set(WAJAN.x + Math.cos(a) * f.r, minyakY + 0.004 + Math.sin(t * 7 + f.f) * 0.0022, WAJAN.z + Math.sin(a) * f.r); f.m.rotation.set(Math.sin(t * 6 + f.f) * 0.08, a + f.f, Math.cos(t * 5 + f.f) * 0.08); }
      buihD.forEach((b, i) => { const u = (t * b.v + b.f) % 1, n = Math.floor(t * b.v + b.f), a = b.a + n * 2.4, s = b.s * Math.sin(Math.min(1, u * 1.15) * Math.PI) + 1e-5; m4.compose(V(WAJAN.x + Math.cos(a) * b.r, minyakY, WAJAN.z + Math.sin(a) * b.r), q0, V(s, s * 0.8, s)); buih.setMatrixAt(i, m4); });
      buih.instanceMatrix.needsUpdate = true;
      percikD.forEach((p, i) => { const u = ((t / p.T + p.f) % 1) * p.T, a = p.a + Math.floor(t / p.T + p.f) * 1.7, y = p.h * u - 4.9 * u * u; m4.makeTranslation(WAJAN.x + Math.cos(a) * p.v * u, y > 0 ? minyakY + y : -5, WAJAN.z + Math.sin(a) * p.v * u); percik.setMatrixAt(i, m4); });
      percik.instanceMatrix.needsUpdate = true;
      api.forEach((m, i) => m.scale.set(1, 0.8 + 0.25 * Math.sin(t * 23 + i * 2.3) + 0.15 * Math.sin(t * 37 + i), 1));
      for (const p of uap) { const u = (t / 3.4 + p.f) % 1, w = ss(0, 0.18, u) * (1 - ss(0.45, 1, u)); p.s.position.set(WAJAN.x + p.x * 0.2 + Math.sin(u * 4 + p.p) * 0.07 * u + u * u * 0.32, minyakY + 0.06 + u * 1.05, WAJAN.z + p.z * 0.2 - u * 0.1); p.s.scale.setScalar(0.16 + u * 0.55); p.m.opacity = w * 0.3; p.m.rotation = p.p + t * 0.25 * (p.x > 0 ? 1 : -1); }
    },
  };
}
