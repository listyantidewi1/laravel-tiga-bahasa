// Latar jalan sore: aspal, trotoar, deretan rumah/toko, pohon, tiang listrik, angkot lewat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from './tekstur.js';
import { V, acak, lerp } from './util.js';

export function buatLatar(matahari) {
  const s = new THREE.Scene(), r = acak(77);
  s.fog = new THREE.Fog('#e0a070', 14, 85);
  const sun = new THREE.DirectionalLight('#ffb066', 5.4);
  sun.position.copy(matahari).multiplyScalar(60); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 16, bottom: -16, near: 1, far: 130 }); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3;
  sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true;
  s.add(sun, new THREE.HemisphereLight('#c9b6c4', '#6b4a34', 0.9));
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const add = (geo, m, x, y, z, o = {}) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); if (o.r) q.rotation.set(...o.r); if (o.s) q.scale.set(...o.s); q.castShadow = o.b !== false; q.receiveShadow = true; (o.ke || s).add(q); return q; };
  const kotak = (w, h, d, m, x, y, z, o = {}) => add(unit, m, x, y, z, { ...o, s: [w, h, d] });
  const datar = (w, d, m, x, y, z) => add(new THREE.PlaneGeometry(w, d), m, x, y, z, { r: [-Math.PI / 2, 0, 0], b: false });

  datar(160, 7, T.bahan(T.aspal([54, 2.4])), 0, -0.1, -5.8);
  const mPav = T.bahan(T.paving([80, 3.8])); datar(160, 7.7, mPav, 0, -0.012, 1.55);
  const mPav2 = T.bahan(T.paving([80, 1.3])); datar(160, 2.4, mPav2, 0, 0.02, -10.5);
  datar(160, 30, new THREE.MeshStandardMaterial({ color: '#5b4a35', roughness: 1 }), 0, -0.05, 20);
  const mK1 = new THREE.MeshStandardMaterial({ color: '#c9c0ae', roughness: 0.9 }), mK2 = new THREE.MeshStandardMaterial({ color: '#2b2926', roughness: 0.9 });
  for (let i = -36; i < 30; i++) { kotak(0.98, 0.14, 0.16, i % 2 ? mK1 : mK2, i, -0.05, -2.35, { b: false }); kotak(0.98, 0.18, 0.18, i % 2 ? mK1 : mK2, i, -0.03, -9.25, { b: false }); }
  const mGaris = new THREE.MeshStandardMaterial({ color: '#d9d2bf', roughness: 0.8 });
  for (let i = -20; i < 14; i++) datar(1.8, 0.11, mGaris, i * 3.6, -0.092, -5.8);

  // rumah & toko
  const warna = [[0.86, 0.72, 0.5], [0.6, 0.72, 0.68], [0.85, 0.82, 0.74], [0.78, 0.5, 0.4], [0.62, 0.68, 0.76]], mD = warna.map((w) => T.bahan(T.plester(w, [2, 1.4])));
  const mGen = T.bahan(T.genteng([3, 2])), mJen = new THREE.MeshStandardMaterial({ color: '#39424a', roughness: 0.12, metalness: 0.4 }), mNyala = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.82, 0.32) }), mToko = new THREE.MeshBasicMaterial({ color: '#ffffff', map: T.papan(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 20, 4, 64, 40, 100); g.addColorStop(0, '#ffdf9e'); g.addColorStop(0.45, '#c98a45'); g.addColorStop(1, '#5a3216'); c.fillStyle = g; c.fillRect(0, 0, w, h); const q = acak(3); for (let y = 34; y < 120; y += 22) { for (let x = 4; x < 122; x += 7) { c.fillStyle = `hsl(${q() * 360},${14 + q() * 26}%,${26 + q() * 28}%)`; const t = 7 + q() * 10; c.fillRect(x, y - t, 6, t); } c.fillStyle = '#3a2110'; c.fillRect(0, y, w, 2.5); } }) }), mKus = new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.7 });
  const tRol = T.buat(64, 128, (u, v, o) => { const w = Math.abs(((v * 16) % 1) - 0.5) * 2; o[0] = 0.42 + 0.2 * w; o[1] = 0.47 + 0.2 * w; o[2] = 0.5 + 0.2 * w; o[3] = w * 3; o[4] = 0.5; }, { normal: 1.5 }), mRol = T.bahan(tRol, { metalness: 0.3 });
  const mAwn = ['#b5382a', '#2c6e63', '#c98a2b', '#35588f'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, side: THREE.DoubleSide }));
  const pris = (w, h, d) => { const g = new THREE.BufferGeometry(), a = w / 2, b = d / 2; const p = [-a, 0, b, a, 0, b, a, h, 0, -a, h, 0, a, 0, -b, -a, 0, -b, a, h, 0, -a, h, 0]; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 7, 4, 7, 6]); g.computeVertexNormals(); return g; };
  const papanToko = ['TOKO MAKMUR', 'BENGKEL JAYA', 'WARTEG 27', 'FOTOKOPI', 'PULSA MURAH', 'LAUNDRY'].map((n, i) => new THREE.MeshStandardMaterial({ roughness: 0.6, map: T.papan(256, 48, (c, w, h) => { c.fillStyle = ['#c9281c', '#f0c22e', '#1f6f4a', '#224e9b', '#e06a1c', '#7a2f86'][i]; c.fillRect(0, 0, w, h); c.fillStyle = i === 1 ? '#222' : '#fff'; c.font = 'bold 32px Arial, sans-serif'; c.textAlign = 'center'; c.fillText(n, w / 2, 35, 240); }) }));
  const rumah = (x, z, w, i, arah = 1) => {
    const lantai = r() > 0.55 ? 2 : 1, h = lantai * 2.9 + 0.2 + r() * 0.3, d = 5, g = new THREE.Group(); g.position.set(x, 0, z); if (arah < 0) g.rotation.y = Math.PI; s.add(g); const o = { ke: g };
    kotak(w, h, d, mD[i % mD.length], 0, h / 2, -d / 2, o);
    const at = add(pris(w + 0.5, 1.4 + r() * 0.5, d + 1), mGen, 0, h - 0.02, -d / 2, o); at.material.side = THREE.DoubleSide;
    kotak(w + 0.5, 0.12, 0.08, mKus, 0, h, 0.46, o);
    if (i % 3 !== 2) { // toko
      const buka = i % 2; kotak(w * 0.62, 2.1, 0.06, buka ? mToko : mRol, -w * 0.1, 1.06, 0.01, o); if (buka) { kotak(w * 0.62, 0.7, 0.3, mKus, -w * 0.1, 0.35, 0.2, o); }
      const aw = kotak(w * 0.74, 0.03, 1.1, mAwn[i % 4], -w * 0.1, 2.42, 0.5, o); aw.rotation.x = 0.3; add(new THREE.PlaneGeometry(w * 0.6, 0.5), papanToko[i % 6], -w * 0.1, 2.86, 0.04, o);
      kotak(0.8, 2, 0.06, mKus, w * 0.36, 1, 0.01, o);
    } else { kotak(0.9, 2.05, 0.07, mKus, 0, 1.02, 0.01, o); for (const q of [-1, 1]) { kotak(1.1, 1.1, 0.07, mKus, q * w * 0.3, 1.45, 0.01, o); kotak(0.94, 0.94, 0.09, q > 0 ? mNyala : mJen, q * w * 0.3, 1.45, 0.01, o); kotak(0.05, 0.94, 0.11, mKus, q * w * 0.3, 1.45, 0.01, o); } }
    if (lantai === 2) for (const q of [-1, 0, 1]) { kotak(0.95, 1.05, 0.07, mKus, q * w * 0.3, 4.35, 0.01, o); kotak(0.8, 0.9, 0.09, q === (i % 3) - 1 ? mNyala : mJen, q * w * 0.3, 4.35, 0.01, o); kotak(0.04, 0.9, 0.11, mKus, q * w * 0.3, 4.35, 0.01, o); }
  };
  { let x = -62, i = 0; while (x < 44) { const w = 4.6 + r() * 2.4; rumah(x + w / 2, -11.8 - r() * 0.6, w, i++); x += w + (r() > 0.6 ? 1.6 : 0.15); } }
  for (let i = 0; i < 9; i++) kotak(12, 3.4 + (i % 3) * 0.9, 1, mD[(i * 2) % 5], -58 + i * 12, 1.7, -19.5);
  // sisi pelanggan (terlihat dari sudut pandang penjual): tembok, gerbang, rumah
  const mTem = T.bahan(T.plester([0.84, 0.74, 0.56], [9, 1])); kotak(60, 1.9, 0.18, mTem, -4, 0.95, 5.6); kotak(60, 0.09, 0.3, mGen, -4, 1.94, 5.6);
  for (let i = 0; i < 12; i++) kotak(0.3, 2.15, 0.3, mTem, -32 + i * 5, 1.07, 5.55);
  for (let i = 0; i < 5; i++) rumah(-22 + i * 9.5, 9.5, 7.5, i * 2 + 3, -1);
  // pot tanaman di depan tembok
  const mPot = new THREE.MeshStandardMaterial({ color: '#a4502e', roughness: 0.85 }), gPot = new THREE.CylinderGeometry(0.2, 0.14, 0.32, 18);

  // pohon: daun instanced
  const daunG = new THREE.PlaneGeometry(0.2, 0.13), mDaun = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, side: THREE.DoubleSide, emissive: '#5a6a14', emissiveIntensity: 0.18 }), mBat = T.bahan(T.kayu({ papan: 1, w: 128, h: 128, tua: [0.14, 0.1, 0.07], muda: [0.36, 0.28, 0.2] }));
  const L = [], D = new THREE.Object3D(), W = [], cc = new THREE.Color();
  const gerombol = (x, y, z, R, n, sk = 1) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, u = r() * 2 - 1, k = R * Math.cbrt(0.35 + 0.65 * r()), q = Math.sqrt(1 - u * u); D.position.set(x + Math.cos(a) * q * k, y + u * k * 0.75, z + Math.sin(a) * q * k); D.rotation.set(r() * 6, r() * 6, r() * 6); D.scale.setScalar(sk * (0.7 + r() * 0.8)); D.updateMatrix(); L.push(D.matrix.clone()); const g = 0.45 + 0.55 * (u * 0.5 + 0.5); W.push(cc.setRGB((0.17 + r() * 0.12) * g, (0.27 + r() * 0.1) * g, 0.05 * g).clone()); } };
  const pohon = (x, z, h, R) => { add(new THREE.CylinderGeometry(0.09, 0.17, h, 10), mBat, x, h / 2, z); for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(), l = R * 0.75, c = V(Math.cos(a) * l, 0.6 + r() * 0.5, Math.sin(a) * l), b = add(new THREE.CylinderGeometry(0.03, 0.07, c.length(), 7), mBat, x + c.x / 2, h + c.y / 2 - 0.2, z + c.z / 2); b.quaternion.setFromUnitVectors(V(0, 1, 0), c.clone().normalize()); gerombol(x + c.x, h + c.y, z + c.z, R * 0.62, 260); } gerombol(x, h + R * 0.8, z, R * 0.8, 360); };
  pohon(-6.4, -10.1, 2.9, 1.7); pohon(3.6, -10.2, 3.2, 1.8); pohon(-17, -10.1, 3.1, 1.9); pohon(13, -10.1, 3, 1.8); pohon(-30, -10.2, 3.2, 2); pohon(-7.5, 7, 3, 1.7); pohon(3.8, 7.2, 3.2, 1.8); pohon(-14, 3.6, 3, 1.6); pohon(-9.5, -1.0, 2.7, 1.5); pohon(-20, 0.6, 3, 2); pohon(-26, 3, 3.2, 2.2);
  for (let i = 0; i < 3; i++) { const q = new THREE.Group(); q.position.set(-34, 0, -1 + i * 2.6); s.add(q); kotak(3, 4 + i, 2.5, mD[i], 0, 2, 0, { ke: q }); }
  for (let i = 0; i < 9; i++) { const x = -5 + i * 1.25 + r() * 0.3; add(gPot, mPot, x, 0.16, 5.1); gerombol(x, 0.55 + r() * 0.12, 5.1, 0.28, 60, 0.7); }
  const daun = new THREE.InstancedMesh(daunG, mDaun, L.length); L.forEach((m, i) => { daun.setMatrixAt(i, m); daun.setColorAt(i, W[i]); }); daun.castShadow = true; daun.receiveShadow = false; daun.frustumCulled = false; s.add(daun);

  // tiang listrik + kabel
  const mT = new THREE.MeshStandardMaterial({ color: '#6d675e', roughness: 0.9 }), mKab = new THREE.MeshBasicMaterial({ color: '#1d1815' }), tx = [-38, -26, -14, -2.9, 9, 21];
  for (const x of tx) { add(new THREE.CylinderGeometry(0.08, 0.13, 7.4, 12), mT, x, 3.7, -9.7); kotak(1.5, 0.08, 0.08, mT, x, 6.9, -9.7, { r: [0, Math.PI / 2, 0] }); }
  for (let i = 0; i < tx.length - 1; i++) for (const [dz, y] of [[-0.6, 6.95], [0, 6.98], [0.6, 6.95], [0.1, 6.2]]) { const a = V(tx[i], y, -9.7 + dz), b = V(tx[i + 1], y, -9.7 + dz), m = a.clone().add(b).multiplyScalar(0.5); m.y -= 0.75; add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 20, 0.013, 4), mKab, 0, 0, 0, { b: false }); }

  // motor bebek parkir
  const mBan = new THREE.MeshStandardMaterial({ color: '#171514', roughness: 0.85 }), mMerah = new THREE.MeshPhysicalMaterial({ color: '#a31812', roughness: 0.25, clearcoat: 1 }), mKrom = new THREE.MeshStandardMaterial({ color: '#c8c8c8', metalness: 1, roughness: 0.25 }), mJok = new THREE.MeshStandardMaterial({ color: '#1b1918', roughness: 0.6 });
  const motor = (x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, -0.1, z); g.rotation.set(0.12, ry, 0); s.add(g); const o = { ke: g }, rb = (w, h, d, m, X, Y, Z, rz = 0) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.4), m, X, Y, Z, { ke: g, r: [0, 0, rz] });
    for (const q of [-0.62, 0.62]) { add(new THREE.TorusGeometry(0.255, 0.04, 10, 32), mBan, q, 0.29, 0, o); add(new THREE.TorusGeometry(0.21, 0.012, 6, 28), mKrom, q, 0.29, 0, o); add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 14), mKrom, q, 0.29, 0, { ke: g, r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 8; i++) add(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 4), mKrom, q, 0.29, 0, { ke: g, r: [0, 0, i * 0.39] }); }
    rb(0.75, 0.11, 0.24, mJok, -0.3, 0.8, 0, 0.05); rb(0.7, 0.2, 0.2, mMerah, -0.38, 0.66, 0, 0.12); rb(0.42, 0.22, 0.2, mKrom, 0.02, 0.36, 0); rb(0.1, 0.62, 0.34, mMerah, 0.4, 0.62, 0, 0.25); rb(0.34, 0.05, 0.12, mMerah, 0.64, 0.6, 0, -0.1); rb(0.18, 0.16, 0.2, mMerah, 0.4, 0.98, 0, 0.2);
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 8), mKrom, 0.32, 1.04, 0, { ke: g, r: [Math.PI / 2, 0, 0] }); add(new THREE.SphereGeometry(0.075, 18, 12), mNyala, 0.49, 0.96, 0, o); add(new THREE.CylinderGeometry(0.03, 0.04, 0.6, 12), mKrom, -0.5, 0.28, 0.13, { ke: g, r: [0, 0, 1.45] });
  };
  motor(2.9, -3.0, 0.25); motor(3.9, -3.1, 0.35); motor(-5.2, -8.7, 0.2);

  // angkot yang melintas
  const ak = new THREE.Group(); s.add(ak);
  { const m1 = new THREE.MeshPhysicalMaterial({ color: '#2f7f55', roughness: 0.3, clearcoat: 1 }), m2 = new THREE.MeshPhysicalMaterial({ color: '#e9b52c', roughness: 0.3, clearcoat: 1 }), rb = (w, h, d, m, x, y, z, q = 0.12) => add(new RoundedBoxGeometry(w, h, d, 4, q), m, x, y, z, { ke: ak, b: false });
    rb(3.7, 0.75, 1.55, m1, 0, 0.75, 0); rb(3.1, 0.85, 1.46, m2, 0.25, 1.42, 0, 0.2); rb(2.75, 0.46, 1.5, mJen, 0.28, 1.46, 0, 0.08); rb(0.05, 0.5, 1.2, mJen, -1.31, 1.45, 0, 0.02); for (const x of [-0.45, 0.5, 1.2]) kotak(0.07, 0.5, 1.51, m2, x, 1.46, 0, { ke: ak, b: false });
    for (const x of [-1.15, 1.15]) for (const z of [-0.7, 0.7]) { add(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 24), mBan, x, 0.31, z, { ke: ak, r: [Math.PI / 2, 0, 0], b: false }); add(new THREE.CylinderGeometry(0.17, 0.17, 0.21, 16), mKrom, x, 0.31, z, { ke: ak, r: [Math.PI / 2, 0, 0], b: false }); }
    for (const z of [-0.55, 0.55]) add(new THREE.SphereGeometry(0.11, 14, 10), mNyala, -1.82, 0.78, z, { ke: ak, b: false });
    const b = datar(4.1, 2, new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.45 }), 0.3, 0.015, 0); ak.add(b); }
  return { scene: s, sun, atur(t) { const x = lerp(9, -30, (t - 0.4) / 5); ak.visible = x > -29; ak.position.set(x, -0.1 + Math.sin(t * 19) * 0.008, -4.4); } };
}
