// Kota: jalan kisi, blok, gedung, trotoar, lampu jalan, lampu lalu lintas, langit siang-malam.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const N = 4, BLOK = 60, JALAN = 14, P = BLOK + JALAN; // 4x4 blok, 5x5 simpang
export const SUMBU = Array.from({ length: N + 1 }, (_, i) => (i - N / 2) * P);
export const BATAS = SUMBU[N] + 24;
export const ARAH = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const kiri = (d) => [ARAH[d][1], -ARAH[d][0]]; // lalu lintas lajur kiri
export const adaSimpul = (i, j) => i >= 0 && j >= 0 && i <= N && j <= N;
export const sudut = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const kotak = [], gedung = [], taman = []; // penghalang AABB, data peta mini

let benih = 20261;
const acak = (a = 0, b = 1) => { benih = (benih * 1664525 + 1013904223) >>> 0; return a + (benih / 4294967296) * (b - a); };
const halus = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function kanvas(n, gambar) {
  const c = document.createElement('canvas'); c.width = c.height = n; gambar(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const teksSinar = kanvas(64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

export function diBlok(x, z) {
  const f = (v) => { const u = v - SUMBU[0], l = u - Math.floor(u / P) * P; return u > 0 && u < N * P && l > JALAN / 2 && l < P - JALAN / 2; };
  return f(x) && f(z);
}
export const tinggiTanah = (x, z) => (diBlok(x, z) ? 0.14 : 0);

// Lampu lalu lintas: 0 hijau, 1 kuning, 2 merah. d = arah datang kendaraan.
export function lampu(i, j, d, t) { const f = (t + ((i + j) % 2) * 10 + (d % 2) * 10) % 20; return f < 8 ? 0 : f < 10 ? 1 : 2; }

// Dorong lingkaran keluar dari semua penghalang. Hasil: [dx, dz] atau null.
export function tabrakKotak(x, z, r) {
  let px = 0, pz = 0, kena = false;
  for (const k of kotak) {
    const X = x + px, Z = z + pz;
    if (X < k.x0 - r || X > k.x1 + r || Z < k.z0 - r || Z > k.z1 + r) continue;
    const dx = X - Math.max(k.x0, Math.min(X, k.x1)), dz = Z - Math.max(k.z0, Math.min(Z, k.z1)), d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    kena = true;
    if (d2 > 1e-6) { const d = Math.sqrt(d2); px += dx / d * (r - d); pz += dz / d * (r - d); }
    else { const a = X - k.x0, b = k.x1 - X, c = Z - k.z0, e = k.z1 - Z, m = Math.min(a, b, c, e);
      if (m === a) px -= a + r; else if (m === b) px += b + r; else if (m === c) pz -= c + r; else pz += e + r; }
  }
  return kena ? [px, pz] : null;
}

export function bangunKota(scene) {
  const lam = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const dm = new THREE.Object3D();
  const instans = (geo, mat, daftar) => { // daftar: [x, y, z, ry, sx, sy, sz]
    const m = new THREE.InstancedMesh(geo, mat, daftar.length);
    daftar.forEach((a, k) => { dm.position.set(a[0], a[1], a[2]); dm.rotation.set(0, a[3] || 0, 0); dm.scale.set(a[4] || 1, a[5] || 1, a[6] || 1); dm.updateMatrix(); m.setMatrixAt(k, dm.matrix); });
    m.frustumCulled = false; scene.add(m); return m;
  };
  const L = SUMBU[N] * 2 + JALAN;

  // Tanah dan aspal
  const rumput = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), lam('#4b7541')); rumput.position.y = -0.15; scene.add(rumput);
  const matAspal = lam('#2f3137');
  for (const s of SUMBU) {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(JALAN, L).rotateX(-Math.PI / 2), matAspal); a.position.set(s, 0, 0);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(L, JALAN).rotateX(-Math.PI / 2), matAspal); b.position.set(0, 0.004, s); scene.add(a, b);
  }

  // Tekstur jendela (dibuat dengan kanvas)
  const pola = Array.from({ length: 64 }, () => acak());
  const sel = (g, k) => g.fillRect((k % 8) * 16 + 3, (k >> 3) * 16 + 4, 10, 9);
  const teksDinding = kanvas(128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); pola.forEach((p, k) => { g.fillStyle = p < 0.5 ? '#4d5f78' : '#6f839c'; sel(g, k); }); });
  const teksNyala = kanvas(128, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); pola.forEach((p, k) => { if (p > 0.45) return; g.fillStyle = p < 0.22 ? '#ffd27a' : '#bcd8ff'; sel(g, k); }); });
  const skalaUV = (g, w, h, d) => { const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) { const f = k >> 2;
    if (f === 2 || f === 3) uv.setXY(k, 0.01, 0.01); else uv.setXY(k, uv.getX(k) * Math.round((f < 2 ? d : w) / 2.6) / 8, uv.getY(k) * Math.round(h / 3.2) / 8); } };

  // Blok: trotoar, lahan, gedung atau taman
  const palet = ['#c9b79c', '#9fb0c2', '#b5654a', '#d8d2c4', '#7d8a99', '#c2a15a', '#8c9c84', '#a78bb0'];
  const perWarna = palet.map(() => []), atap = [], trotoar = [], lahan = [], rumputTaman = [], batang = [], daun = [], tiang = [], sinar = [];
  for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++) {
    const cx = SUMBU[bi] + P / 2, cz = SUMBU[bj] + P / 2;
    trotoar.push([cx, 0.07, cz]);
    for (let s = 0; s < 4; s++) { const [nx, nz] = ARAH[s]; for (const t of [-16, 16]) { // lampu jalan
      const x = cx + nx * 29 + nz * t, z = cz + nz * 29 + nx * t; tiang.push([x, 0.14, z, Math.atan2(-nz, nx)]); sinar.push([x + nx * 2.4, 0.2, z + nz * 2.4]); } }
    if ((bi === 2 && bj === 2) || (bi === 0 && bj === 1)) { // taman
      taman.push({ cx, cz }); rumputTaman.push([cx, 0.15, cz]);
      for (let k = 0; k < 16; k++) { const x = cx + acak(-23, 23), z = cz + acak(-23, 23); if (Math.hypot(x - cx, z - cz) < 9) continue;
        const s = acak(0.8, 1.4); batang.push([x, 0.14, z, 0, 1, s, 1]); daun.push([x, 0.14 + 3 * s + 1.2, z, acak(0, 3), s, s, s]); kotak.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 }); }
      const kolam = new THREE.Mesh(new THREE.CircleGeometry(7, 24).rotateX(-Math.PI / 2), lam('#3f8fc4')); kolam.position.set(cx, 0.17, cz); scene.add(kolam);
      continue;
    }
    lahan.push([cx, 0.15, cz]);
    const sx = acak(-7, 7), sz = acak(-7, 7), pusat = Math.max(0.12, 1 - Math.hypot(cx, cz) / 190);
    for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x0 = cx + (qx < 0 ? -26 : sx + 1.5) + acak(0, 2), x1 = cx + (qx < 0 ? sx - 1.5 : 26) - acak(0, 2);
      const z0 = cz + (qz < 0 ? -26 : sz + 1.5) + acak(0, 2), z1 = cz + (qz < 0 ? sz - 1.5 : 26) - acak(0, 2);
      const w = x1 - x0, d = z1 - z0, h = acak(8, 20) + acak(0, 55) * pusat * pusat, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const g = new THREE.BoxGeometry(w, h, d); skalaUV(g, w, h, d); g.translate(mx, h / 2 + 0.14, mz);
      perWarna[Math.floor(acak(0, palet.length))].push(g);
      atap.push(new THREE.BoxGeometry(w * acak(0.3, 0.6), 2.4, d * acak(0.3, 0.6)).translate(mx + acak(-2, 2), h + 1.3, mz + acak(-2, 2)));
      kotak.push({ x0, x1, z0, z1 }); gedung.push({ x0, x1, z0, z1 });
    }
  }
  const matGedung = [];
  perWarna.forEach((gs, k) => { if (!gs.length) return;
    const m = lam(palet[k], { map: teksDinding, emissive: '#ffffff', emissiveMap: teksNyala, emissiveIntensity: 0 }); matGedung.push(m);
    scene.add(new THREE.Mesh(mergeGeometries(gs), m)); });
  scene.add(new THREE.Mesh(mergeGeometries(atap), lam('#4a4d52')));
  const teksUbin = kanvas(64, (g) => { g.fillStyle = '#b4b3ad'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#8f8e88'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); }); teksUbin.repeat.set(20, 20);
  instans(new THREE.BoxGeometry(BLOK, 0.14, BLOK), lam('#ffffff', { map: teksUbin }), trotoar);
  const geoLahan = new THREE.PlaneGeometry(52, 52).rotateX(-Math.PI / 2);
  instans(geoLahan, lam('#7b7e77'), lahan); instans(geoLahan, lam('#4f9146'), rumputTaman);
  instans(new THREE.CylinderGeometry(0.25, 0.35, 3, 6).translate(0, 1.5, 0), lam('#5d4630'), batang);
  instans(new THREE.IcosahedronGeometry(2.3, 0), lam('#2f7a3a'), daun);

  // Lampu jalan (tiang + bohlam + pendar di tanah)
  const matBohlam = new THREE.MeshBasicMaterial({ color: '#555' });
  const matSinar = new THREE.MeshBasicMaterial({ color: '#ffd9a0', map: teksSinar, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  instans(mergeGeometries([new THREE.CylinderGeometry(0.09, 0.13, 6.2, 6).translate(0, 3.1, 0), new THREE.BoxGeometry(2.4, 0.12, 0.12).translate(1.1, 6.2, 0)]), lam('#3a3d42'), tiang);
  instans(new THREE.BoxGeometry(0.9, 0.14, 0.4).translate(2, 6.1, 0), matBohlam, tiang);
  instans(new THREE.CircleGeometry(9, 20).rotateX(-Math.PI / 2), matSinar, sinar);

  // Marka jalan, zebra cross, garis henti, lampu lalu lintas
  const marka = [], tiangTL = [], rumahTL = [], bohlamTL = [], tl = [];
  for (const s of SUMBU) for (let k = 0; k < N; k++) for (let t = SUMBU[k] + 14; t < SUMBU[k + 1] - 12; t += 6) { marka.push([s, 0.03, t, 0, 0.25, 1, 3]); marka.push([t, 0.03, s, 0, 3, 1, 0.25]); }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let d = 0; d < 4; d++) {
    const [ax, az] = ARAH[d], [lx, lz] = kiri(d), X = SUMBU[i], Z = SUMBU[j], mendatar = d % 2 === 0;
    if (!adaSimpul(i - ax, j - az)) continue;
    marka.push([X - ax * 10.6 + lx * 3.5, 0.03, Z - az * 10.6 + lz * 3.5, 0, mendatar ? 0.5 : 6.4, 1, mendatar ? 6.4 : 0.5]);
    for (let q = -3; q <= 3; q++) marka.push([X - ax * 8.5 + lx * q * 2, 0.03, Z - az * 8.5 + lz * q * 2, 0, mendatar ? 2.4 : 1, 1, mendatar ? 1 : 2.4]);
    const x = X - ax * 8.6 + lx * 8.6, z = Z - az * 8.6 + lz * 8.6;
    tiangTL.push([x, 0.14, z]); rumahTL.push([x, 4.9, z]); tl.push({ i, j, d, k: bohlamTL.length });
    for (let k = 0; k < 3; k++) bohlamTL.push([x, 4.35 + k * 0.55, z]);
  }
  instans(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c9c9c2', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), marka);
  instans(new THREE.CylinderGeometry(0.09, 0.11, 4, 6).translate(0, 2, 0), lam('#2b2d30'), tiangTL);
  instans(new THREE.BoxGeometry(0.42, 1.9, 0.42), lam('#1b1c1f'), rumahTL);
  const meshTL = instans(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), bohlamTL);
  const WTL = [[0.1, 1, 0.3], [1, 0.8, 0.1], [1, 0.12, 0.1]], warna = new THREE.Color();

  // Langit: cahaya, matahari, bulan, bintang
  const hemi = new THREE.HemisphereLight('#dbe8ff', '#55504a', 2); scene.add(hemi);
  const surya = new THREE.DirectionalLight('#fff', 3); scene.add(surya, surya.target);
  surya.castShadow = true; surya.shadow.mapSize.set(2048, 2048); surya.shadow.bias = -0.0001; surya.shadow.normalBias = 0.04;
  Object.assign(surya.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 320 });
  scene.traverse((o) => { if (o.isMesh && o.material.isMeshLambertMaterial) { o.receiveShadow = true; o.castShadow = o.geometry.type !== 'PlaneGeometry'; } });
  const bola = (r, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: c, fog: false })); scene.add(m); return m; };
  const bolaSurya = bola(34, '#fff3c0'), bulan = bola(22, '#dfe6f5');
  const titikB = []; for (let k = 0; k < 400; k++) { const a = Math.random() * 6.283, e = Math.random() * 1.4 + 0.08; titikB.push(Math.cos(a) * Math.cos(e) * 800, Math.sin(e) * 800, Math.sin(a) * Math.cos(e) * 800); }
  const geoB = new THREE.BufferGeometry(); geoB.setAttribute('position', new THREE.Float32BufferAttribute(titikB, 3));
  const matB = new THREE.PointsMaterial({ color: '#fff', size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const bintang = new THREE.Points(geoB, matB); bintang.frustumCulled = false; scene.add(bintang);
  const cSiang = new THREE.Color('#8ec1ee'), cMalam = new THREE.Color('#070b1c'), cSenja = new THREE.Color('#f29a5c'), arah = new THREE.Vector3();

  return {
    // hari: 0..1 (0.25 terbit, 0.5 tengah hari, 0.75 terbenam). Hasil: kadar malam 0..1.
    update(hari, waktu, kam, fokus) {
      const s = (hari - 0.25) * Math.PI * 2, tg = Math.sin(s);
      const siang = halus(-0.12, 0.3, tg), malam = 1 - halus(-0.2, 0.12, tg), senja = Math.max(0, 1 - Math.abs(tg) * 3.5);
      warna.copy(cMalam).lerp(cSiang, siang).lerp(cSenja, senja * 0.5); scene.background.copy(warna); scene.fog.color.copy(warna);
      arah.set(Math.cos(s), tg, 0.4).normalize();
      surya.target.position.set(Math.round(fokus.x / 4) * 4, 0, Math.round(fokus.z / 4) * 4); // bayangan mengikuti pemain
      surya.position.copy(arah).multiplyScalar(tg > 0 ? 160 : -160).add(surya.target.position);
      surya.intensity = tg > 0 ? 0.4 + 2.8 * siang : 0.45;
      if (tg > 0) surya.color.setHSL(0.09, senja * 0.9, 1 - senja * 0.3); else surya.color.setRGB(0.55, 0.65, 1);
      hemi.intensity = 0.55 + 1.6 * siang;
      bolaSurya.position.copy(kam.position).addScaledVector(arah, 800); bulan.position.copy(kam.position).addScaledVector(arah, -800);
      bintang.position.copy(kam.position); matB.opacity = malam;
      for (const m of matGedung) m.emissiveIntensity = malam * 0.95;
      matBohlam.color.setRGB(0.3 + 0.7 * malam, 0.3 + 0.65 * malam, 0.28 + 0.45 * malam); matSinar.opacity = malam * 0.5;
      for (const t of tl) { const st = lampu(t.i, t.j, t.d, waktu);
        for (let k = 0; k < 3; k++) { const c = WTL[k], n = st === k ? 1 : 0.1; warna.setRGB(c[0] * n, c[1] * n, c[2] * n); meshTL.setColorAt(t.k + k, warna); } }
      meshTL.instanceColor.needsUpdate = true;
      return malam;
    },
  };
}
