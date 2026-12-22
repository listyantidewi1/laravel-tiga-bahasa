// Ibu penjual: tubuh ber-skin dari SDF, kerudung, celemek, tangan berjari, dan wajah berekspresi.
import * as THREE from 'three';
import { kapsul, elips, medan, gabung, kurang, jaring, Rangka } from './sdf.js';
import { V, ss, lerp, clamp, ik2, noise3 } from './util.js';
import * as T from './tekstur.js';

const C = (h) => new THREE.Color(h).toArray();
const mix = (a, b, w) => [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)];
const Q = () => new THREE.Quaternion(), XX = V(1, 0, 0), YY = V(0, 1, 0), ZZ = V(0, 0, 1);
const eul = (yaw, pitch, roll = 0) => Q().setFromAxisAngle(YY, yaw).multiply(Q().setFromAxisAngle(XX, pitch)).multiply(Q().setFromAxisAngle(ZZ, roll)); // pitch + = menunduk
const KULIT = C('#c48a62'), KULIT2 = C('#d79d76'), PIPI = C('#c4634a');

// titik istirahat
const R = { panggul: V(0, 0.92, 0), pinggang: V(0, 1.05, 0), dada: V(0, 1.22, 0), leher: V(0, 1.345, -0.01), kepala: V(0, 1.462, 0.012), rok: V(0, 0.6, 0) };
const BAHU = 0.165, L1 = 0.265, L2 = 0.235;
R.L1 = V(BAHU, 1.295, -0.01); R.R1 = V(-BAHU, 1.295, -0.01);
for (const [n, s] of [['L', 1], ['R', -1]]) { const d1 = V(s * 0.24, -1, -0.02).normalize(), d2 = V(s * 0.12, -1, 0.18).normalize(); R[n + '2'] = R[n + '1'].clone().addScaledVector(d1, L1); R[n + '3'] = R[n + '2'].clone().addScaledVector(d2, L2); }
const DR = {}; for (const n of ['L', 'R']) { DR[n + '1'] = R[n + '2'].clone().sub(R[n + '1']).normalize(); DR[n + '2'] = R[n + '3'].clone().sub(R[n + '2']).normalize(); }

function geoTangan(genggam) {
  const p = [kapsul([0, 0, -0.02], [0, 0, 0.02], 0.024, 0.025, 'a', 0.02), elips([0, -0.002, 0.045], [0.037, 0.0155, 0.04], 'a', 0.016), elips([0.02, -0.007, 0.03], [0.017, 0.015, 0.026], 'a', 0.012)];
  const X = [-0.0275, -0.0095, 0.0092, 0.0272], pj = [0.84, 0.98, 1, 0.93];
  X.forEach((x, i) => {
    const l = pj[i], r = 0.0086 - (i === 0 ? 0.0012 : 0);
    if (genggam) p.push(kapsul([x, 0.002, 0.072], [x, -0.012, 0.072 + 0.028 * l], r + 0.0008, r, 'a', 0.006), kapsul([x, -0.012, 0.072 + 0.028 * l], [x, -0.038, 0.071 + 0.021 * l], r, r * 0.95, 'a', 0.004), kapsul([x, -0.038, 0.071 + 0.021 * l], [x, -0.04, 0.05], r * 0.95, r * 0.85, 'a', 0.004));
    else p.push(kapsul([x, 0.001, 0.072], [x * 1.1, -0.004, 0.072 + 0.036 * l], r + 0.0008, r, 'a', 0.006), kapsul([x * 1.1, -0.004, 0.072 + 0.036 * l], [x * 1.12, -0.014, 0.072 + 0.064 * l], r, r * 0.92, 'a', 0.004), kapsul([x * 1.12, -0.014, 0.072 + 0.064 * l], [x * 1.1, -0.028, 0.072 + 0.082 * l], r * 0.92, r * 0.78, 'a', 0.004));
  });
  if (genggam) p.push(kapsul([0.028, -0.008, 0.03], [0.036, -0.028, 0.055], 0.0115, 0.01, 'a', 0.01), kapsul([0.036, -0.028, 0.055], [0.022, -0.046, 0.078], 0.01, 0.0085, 'a', 0.005));
  else p.push(kapsul([0.028, -0.006, 0.028], [0.047, -0.015, 0.056], 0.0115, 0.0098, 'a', 0.01), kapsul([0.047, -0.015, 0.056], [0.046, -0.026, 0.084], 0.0098, 0.008, 'a', 0.005));
  return jaring({ f: medan(p), min: [-0.055, -0.065, -0.05], max: [0.068, 0.036, 0.172], res: 0.0048, warna: (x, y, z) => mix(mix(KULIT2, KULIT, noise3(x * 50, y * 50, z * 50)), PIPI, ss(0.1, 0.17, z) * 0.35 + ss(0.004, 0.012, y) * ss(0.012, 0.0, Math.abs(z - 0.075)) * 0.25) });
}

class Bibir { // tabung lentur yang titiknya diubah tiap frame
  constructor(mat, n = 22, m = 10) { this.n = n; this.m = m; const g = new THREE.BufferGeometry(), id = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); id.push(a, b, a + m, b, b + m, a + m); } g.setIndex(id); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; }
  set(f) { const p = this.mesh.geometry.attributes.position; for (let i = 0; i < this.n; i++) { const [x, y, z, ry, rz] = f((2 * i) / (this.n - 1) - 1); for (let j = 0; j < this.m; j++) { const a = (j / this.m) * 6.28318; p.setXYZ(i * this.m + j, x, y + Math.cos(a) * ry, z + Math.sin(a) * rz); } } p.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); }
}

export class Ibu {
  constructor() {
    this.grup = new THREE.Group();
    this.rangka = new Rangka(R); this.grup.add(this.rangka.akar);
    const ix = this.rangka.indeks, a = (v) => v.toArray(), H = R.kepala;
    const uvSil = (rx, ry) => (x, y, z) => [Math.abs(Math.atan2(x, z)) * 0.2 * rx, y * ry];

    // --- blus (tunik) ---
    const badan = [
      kapsul([-0.075, 1.235, 0], [0.075, 1.235, 0], 0.1, 0.1, 'dada', 0.05), elips([0.068, 1.165, 0.075], [0.07, 0.065, 0.058], 'dada', 0.05), elips([-0.068, 1.165, 0.075], [0.07, 0.065, 0.058], 'dada', 0.05),
      elips([0, 1.04, 0.022], [0.15, 0.15, 0.128], 'pinggang', 0.07), elips([0, 0.92, 0], [0.182, 0.15, 0.158], 'panggul', 0.07), kapsul([0, 0.9, 0], [0, 0.78, 0], 0.16, 0.175, 'panggul', 0.05),
    ];
    const lengan = [];
    for (const n of ['L', 'R']) lengan.push(kapsul([R[n + '1'].x * 0.55, 1.285, -0.005], a(R[n + '1']), 0.054, 0.049, 'dada', 0.05), kapsul(a(R[n + '1']), a(R[n + '2']), 0.049, 0.04, n + '1', 0.03), kapsul(a(R[n + '2']), a(R[n + '3']), 0.04, 0.032, n + '2', 0.014));
    const pb = [...badan, ...lengan], mb = medan(pb);
    const fb = (x, y, z) => { const l = Math.abs(x) > 0.2 ? 1 : 0; const lip = Math.sin(y * 95 + Math.sin(x * 40) * 2 + z * 30) * 0.0018 * (0.4 + l) + (noise3(x * 14, y * 9, z * 14) - 0.5) * 0.007; return Math.max(mb(x, y, z) + lip, 0.72 - y + Math.sin(Math.atan2(x, z) * 9) * 0.004); };
    const kain = T.bunga([0.76, 0.68, 0.56], [0.72, 0.2, 0.26], [2.2, 2.2]);
    this.rangka.kulit(jaring({ f: fb, min: [-0.36, 0.68, -0.24], max: [0.36, 1.4, 0.24], res: 0.0125, uv: (x, y, z) => [(x + z * 0.8) * 1.5, y * 1.5], kulit: { prims: pb, indeks: ix, s: 0.022 } }), T.bahan(kain, { side: THREE.DoubleSide }));

    // --- rok batik ---
    const pr = [kapsul([0, 0.9, 0], [0, 0.72, 0], 0.15, 0.162, 'panggul', 0.05), kapsul([0, 0.62, 0], [0, 0.0, 0], 0.17, 0.205, 'rok', 0.09)], mr = medan(pr);
    this.rangka.kulit(jaring({ f: (x, y, z) => { const an = Math.atan2(x, z), lp = ss(0.85, 0.15, y) * 0.013; return Math.max(mr(x, y, z * 1.12) + Math.sin(an * 11 + y * 3) * lp + Math.sin(an * 5 + 1) * lp * 0.7, 0.1 - y); }, min: [-0.26, 0.09, -0.24], max: [0.26, 0.96, 0.24], res: 0.017, uv: uvSil(2.4, 2.2), kulit: { prims: pr, indeks: ix, s: 0.05 } }), T.bahan(T.batik([1, 1]), { side: THREE.DoubleSide }));

    // --- celemek + tali ---
    const semua = [...badan, ...pr], ms = medan(semua);
    const fc = (x, y, z) => {
      const d = ms(x, y, z), kulitLuar = d - 0.024, lebar = y > 1.02 ? lerp(0.15, 0.1, ss(1.02, 1.2, y)) : 0.2;
      const depan = Math.max(kulitLuar, Math.abs(x) - lebar, -z + 0.015, y - 1.15, 0.5 - y);
      const tali = Math.max(d - 0.023, Math.abs(y - 1.015 - x * x * 0.4) - 0.016);
      const p = [[0.03, 1.02, 0.045, 1.035], [-0.03, 1.02, -0.045, 1.035]].map(([x1, y1]) => { const q = Math.hypot((Math.abs(x) - 0.036) / 1.5, y - 1.022 - Math.sign(x1) * x * 0.1, (z + 0.172) * 1.6); return Math.abs(q - 0.017) - 0.0045; });
      const ekr = Math.min(...[1, -1].map((s) => { const k = clamp((1.02 - y) / 0.23), cx = s * (0.012 + 0.04 * k); return Math.max(Math.abs(x - cx - Math.sin(k * 7) * 0.006) - 0.013, Math.abs(z + 0.168 + 0.02 * Math.sin(k * 3)) - 0.0045, y - 1.02, 0.79 - y); }));
      return Math.min(depan, tali, Math.max(Math.min(...p), Math.abs(x) - 0.075), ekr) * 0.8;
    };
    this.rangka.kulit(jaring({ f: fc, min: [-0.25, 0.48, -0.25], max: [0.25, 1.26, 0.25], res: 0.0095, uv: (x, y) => [x * 4, y * 4], kulit: { prims: semua, indeks: ix, s: 0.03 } }), T.bahan(T.anyam([1, 1]), { color: '#8e2b22', side: THREE.DoubleSide }));
    // --- kerudung ---
    const pk = [
      elips([0, H.y + 0.022, H.z - 0.012], [0.09, 0.106, 0.108], 'kepala', 0.03), elips([0, H.y - 0.05, H.z + 0.006], [0.079, 0.082, 0.086], 'kepala', 0.03),
      kapsul([0, 1.37, 0.0], [0, 1.3, 0.0], 0.074, 0.1, 'leher', 0.05), kapsul([-0.1, 1.275, 0], [0.1, 1.275, 0], 0.085, 0.085, 'dada', 0.05),
      elips([0, 1.195, 0.064], [0.155, 0.15, 0.108], 'dada', 0.05), elips([0, 1.2, -0.035], [0.158, 0.15, 0.112], 'dada', 0.05),
    ], mk = medan(pk);
    const lipat = (x, y, z) => { const an = Math.atan2(x, z + 0.02), bw = ss(H.y - 0.02, 1.22, y); return bw * (Math.sin(an * 10 + Math.sin(y * 13) * 1.5) * 0.75 + Math.sin(an * 4.3 - Math.sign(x) * y * 40) * 0.55); };
    const fk = (x, y, z) => {
      const lp = lipat(x, y, z) * 0.0095 + (noise3(x * 16 + 3, y * 16, z * 16) - 0.5) * 0.009;
      const kx = x / 0.0605, ky = (y - H.y + 0.01) / 0.083, kz = (z - H.z - 0.1) / 0.086, k0 = Math.hypot(kx, ky, kz), k1 = Math.hypot(kx / 0.0605, ky / 0.083, kz / 0.086);
      return kurang(mk(x, y, z) + lp, (k0 * (k0 - 1)) / (k1 + 1e-6), 0.012) * 0.9;
    };
    this.rangka.kulit(jaring({ f: fk, min: [-0.25, 1.02, -0.2], max: [0.25, 1.62, 0.2], res: 0.0105, uv: (x, y, z) => [Math.abs(Math.atan2(x, z)) * 0.6, y * 3], warna: (x, y, z) => { const n = (0.88 + 0.18 * noise3(x * 9, y * 9, z * 9)) * (1 - 0.32 * ss(0.1, 1.1, lipat(x, y, z))); return [n, n, n]; }, kulit: { prims: pk, indeks: ix, s: 0.03 } }), T.bahan(T.anyam([1, 1]), { color: '#2b7f92', vertexColors: true, side: THREE.DoubleSide }));

    // --- kepala (kaku) ---
    this.kep = new THREE.Group(); this.kep.matrixAutoUpdate = false; this.grup.add(this.kep);
    const MT = V(0.0305, 0.011, 0.0705), RM = 0.0142; this.RM = RM;
    const mh = medan([
      elips([0, 0.03, -0.01], [0.074, 0.088, 0.09], 'a'), elips([0, -0.02, 0.018], [0.0615, 0.086, 0.066], 'a', 0.04), elips([0, -0.086, 0.052], [0.026, 0.02, 0.022], 'a', 0.03),
      elips([0.031, -0.026, 0.052], [0.025, 0.026, 0.023], 'a', 0.028), elips([-0.031, -0.026, 0.052], [0.025, 0.026, 0.023], 'a', 0.028), kapsul([-0.034, 0.037, 0.066], [0.034, 0.037, 0.066], 0.0125, 0.0125, 'a', 0.022),
      kapsul([0, 0.022, 0.079], [0, -0.014, 0.093], 0.0068, 0.0088, 'a', 0.013), elips([0, -0.02, 0.0945], [0.0112, 0.0098, 0.0105], 'a', 0.007), elips([0.0118, -0.0238, 0.0865], [0.0078, 0.0068, 0.0085], 'a', 0.005), elips([-0.0118, -0.0238, 0.0865], [0.0078, 0.0068, 0.0085], 'a', 0.005),
      elips([0, -0.053, 0.069], [0.027, 0.018, 0.0165], 'a', 0.018),
    ]);
    const fm = (x, y, z) => { const ax = Math.abs(x); let d = kurang(mh(x, y, z), Math.hypot((ax - MT.x) / 1.25, y - MT.y, z - 0.09) - 0.0135, 0.014); d = kurang(d, Math.hypot(ax - 0.0085, (y + 0.0305), z - 0.0915) - 0.0026, 0.003); return kurang(d, Math.hypot(ax - MT.x, y - MT.y, z - MT.z) - RM, 0.004); };
    this.fm = fm;
    const gw = jaring({ f: fm, min: [-0.085, -0.12, -0.02], max: [0.085, 0.125, 0.115], res: 0.0042, warna: (x, y, z) => { const n = noise3(x * 90, y * 90, z * 90), ax = Math.abs(x), pip = ss(0.028, 0.006, Math.hypot(ax - 0.036, y + 0.022)); let c = mix(KULIT, KULIT2, 0.3 + 0.5 * n); c = mix(c, PIPI, pip * 0.42 + ss(0.014, 0.004, Math.hypot(x, y + 0.021)) * 0.28); const dm = Math.hypot(ax - MT.x, (y - MT.y) * 1.2); return mix(c, C('#8a563c'), ss(0.024, 0.014, dm) * 0.3); } });
    const mKulit = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color('#ff9a70'), sheenRoughness: 0.6 });
    const muka = new THREE.Mesh(gw, mKulit); this.kep.add(muka);
    const maju = (x, y) => { let z = 0.125; while (z > 0 && mh(x, y, z) > 0) z -= 0.0005; return z; }; this.maju = maju;
    const mPutih = new THREE.MeshPhysicalMaterial({ color: '#efe6dc', roughness: 0.15, clearcoat: 1 }), mIris = new THREE.MeshPhysicalMaterial({ color: '#2a140a', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }), mKel = new THREE.MeshStandardMaterial({ color: '#bb805c', roughness: 0.6 }), mAlis = new THREE.MeshStandardMaterial({ color: '#23150e', roughness: 0.9, side: THREE.DoubleSide });
    this.mata = [1, -1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * MT.x, MT.y, MT.z); this.kep.add(g);
      const bola = new THREE.Group(); g.add(bola); bola.add(new THREE.Mesh(new THREE.SphereGeometry(RM, 32, 24), mPutih));
      const ir = new THREE.SphereGeometry(RM * 1.012, 28, 10, 0, 6.2832, 0, 0.42); ir.rotateX(Math.PI / 2); bola.add(new THREE.Mesh(ir, mIris));
      const kil = new THREE.Mesh(new THREE.SphereGeometry(0.0013, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); kil.position.set(-0.0028, 0.0034, RM * 1.0); g.add(kil);
      const at = new THREE.Mesh(new THREE.SphereGeometry(RM * 1.06, 28, 12, 0, 6.2832, 0, Math.PI / 2), mKel), bw = new THREE.Mesh(new THREE.SphereGeometry(RM * 1.05, 28, 12, 0, 6.2832, Math.PI / 2, Math.PI / 2), mKel);
      const tr = new THREE.TorusGeometry(RM * 1.07, 0.00085, 6, 36); tr.rotateX(Math.PI / 2); at.add(new THREE.Mesh(tr, mAlis)); g.add(at, bw);
      const alis = new Bibir(mAlis, 14, 8); this.kep.add(alis.mesh);
      return { g, bola, at, bw, alis, s, kil };
    });
    const mBib = new THREE.MeshPhysicalMaterial({ color: '#a4554a', side: THREE.DoubleSide, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.35 });
    this.bAtas = new Bibir(mBib); this.bBawah = new Bibir(mBib); this.kep.add(this.bAtas.mesh, this.bBawah.mesh);
    this.rongga = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.MeshStandardMaterial({ color: '#2a0a0a', roughness: 0.6 })); this.kep.add(this.rongga);
    this.gigi = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshPhysicalMaterial({ color: '#f2ead9', roughness: 0.25, clearcoat: 0.6 })); this.kep.add(this.gigi);
    this.kep.traverse((o) => { if (o.isMesh) o.receiveShadow = true; }); muka.castShadow = true;

    // --- tangan ---
    this.tgn = {};
    const gg = geoTangan(true), gl = geoTangan(false);
    for (const n of ['L', 'R']) { const g = new THREE.Group(); g.matrixAutoUpdate = false; const s = n === 'L' ? -1 : 1; const A = new THREE.Mesh(gg, mKulit), B = new THREE.Mesh(gl, mKulit); for (const m of [A, B]) { m.scale.x = s; m.castShadow = m.receiveShadow = true; g.add(m); } this.grup.add(g); this.tgn[n] = { g, A, B }; }
    // --- kaki & sandal ---
    const gs = jaring({ f: medan([elips([0, 0.03, 0.05], [0.036, 0.026, 0.085], 'a', 0.02), kapsul([0, 0.04, -0.01], [0, 0.16, -0.025], 0.036, 0.034, 'a', 0.03)]), min: [-0.06, 0, -0.08], max: [0.06, 0.18, 0.15], res: 0.011, warna: () => KULIT });
    this.kaki = [1, -1].map((s) => { const g = new THREE.Group(); const k = new THREE.Mesh(gs, mKulit), sd = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.13, 6, 16), new THREE.MeshStandardMaterial({ color: '#27418f', roughness: 0.7 })); sd.rotation.x = Math.PI / 2; sd.scale.set(1, 1, 0.22); sd.position.set(0, 0.01, 0.045); k.castShadow = sd.castShadow = true; g.add(k, sd); this.grup.add(g); return { g, s }; });

    // --- sutil (spatula wajan) ---
    this.sutil = new THREE.Group(); this.sutil.matrixAutoUpdate = false; this.grup.add(this.sutil); // +x menuju mata sutil, asal di genggaman
    const mB = new THREE.MeshStandardMaterial({ color: '#c3c6c9', metalness: 0.92, roughness: 0.3 }), mG = T.bahan(T.kayu({ papan: 1, w: 128, h: 64 }));
    const bt = (l, r, x, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 12), m); q.rotation.z = Math.PI / 2; q.position.x = x; q.castShadow = true; this.sutil.add(q); };
    bt(0.15, 0.0095, -0.01, mG); bt(0.23, 0.0042, 0.17, mB);
    const sh = new THREE.Shape(); sh.moveTo(0, -0.012); sh.quadraticCurveTo(0.02, -0.042, 0.05, -0.043); sh.lineTo(0.09, -0.04); sh.quadraticCurveTo(0.105, 0, 0.09, 0.04); sh.lineTo(0.05, 0.043); sh.quadraticCurveTo(0.02, 0.042, 0, 0.012);
    const dn = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: false, curveSegments: 8 }), mB); dn.position.x = 0.28; dn.rotation.x = Math.PI / 2; dn.castShadow = true; this.sutil.add(dn);
    this.panjangSutil = 0.34;
  }

  /* s: {x,z,naik, yp(yaw panggul), yd(yaw dada), yk(yaw kepala), condong, samping, tunduk, miring, tR:{p,kutub}, tL:{p,q?}, ujungSutil(V)|arahSutil(V), genggamL, ekspresi{...} } */
  atur(s) {
    const satu = V(1, 1, 1), M = (p, q) => new THREE.Matrix4().compose(p, q, satu), r = this.rangka;
    const pp = V(s.x, R.panggul.y + (s.naik || 0), s.z), qp = eul(s.yp, (s.condong || 0) * 0.25, (s.samping || 0) * 0.3);
    const qd = eul(s.yd, s.condong || 0, s.samping || 0), qs = qp.clone().slerp(qd, 0.5);
    const ps = pp.clone().add(V(0, 0.13, 0).applyQuaternion(qp)), pd = ps.clone().add(V(0, 0.17, 0).applyQuaternion(qs));
    r.set('panggul', M(pp, qp)); r.set('pinggang', M(ps, qs)); r.set('dada', M(pd, qd));
    r.set('rok', M(V(s.x, R.rok.y, s.z), eul(s.yr === undefined ? s.yp : s.yr, 0)));
    const qk = eul(s.yk, s.tunduk || 0, s.miring || 0), pl = pd.clone().add(V(0, 0.125, -0.01).applyQuaternion(qd)), ql = qd.clone().slerp(qk, 0.5);
    const pk = pl.clone().add(V(0, 0.08, 0.004).applyQuaternion(ql)).add(V(0, 0.037, 0.018).applyQuaternion(qk));
    r.set('leher', M(pl, ql)); r.set('kepala', M(pk, qk));
    this.kep.matrix.copy(M(pk, qk)); this.kep.matrixWorldNeedsUpdate = true; this.kepP = pk; this.kepQ = qk;
    for (const n of ['L', 'R']) {
      const sg = n === 'L' ? 1 : -1, tg = s['t' + n], A = pd.clone().add(R[n + '1'].clone().sub(R.dada).applyQuaternion(qd));
      const { J, T: W } = ik2(A, tg.p, L1, L2, (tg.kutub || V(sg * 0.55, -0.8, -0.45)).clone().applyQuaternion(qd));
      const arc = (d, dari, ke) => qd.clone().multiply(Q().setFromUnitVectors(d, ke.clone().sub(dari).normalize().applyQuaternion(qd.clone().invert())));
      r.set(n + '1', M(A, arc(DR[n + '1'], A, J))); const q2 = arc(DR[n + '2'], J, W); r.set(n + '2', M(J, q2)); r.set(n + '3', M(W, q2));
      const lengan = W.clone().sub(J).normalize(), t = this.tgn[n];
      let qt;
      if (tg.jari) { const z = tg.jari.clone().normalize(), y = (tg.punggung || V(0, 1, 0)).clone(); const x = y.clone().cross(z).normalize(); y.copy(z).cross(x); qt = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
      if (n === 'R') { // genggaman mengikuti gagang sutil
        const pg = W.clone().addScaledVector(lengan, 0.06), ar = (s.arahSutil ? s.arahSutil.clone() : s.ujungSutil.clone().sub(pg)).normalize();
        const x = ar.clone(), z = lengan.clone().addScaledVector(x, -lengan.dot(x)).normalize(), y = z.clone().cross(x);
        qt = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
        const pusat = W.clone().add(V(0, -0.022, 0.066).applyQuaternion(qt));
        this.sutil.matrix.compose(pusat, qt, satu); this.sutil.matrixWorldNeedsUpdate = true;
      }
      if (!qt) { const z = lengan, x = V(1, 0, 0).applyQuaternion(qd); const y = z.clone().cross(x).normalize(); x.copy(y).cross(z).normalize(); qt = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
      t.g.matrix.compose(W, qt, satu); t.g.matrixWorldNeedsUpdate = true;
      const gen = n === 'R' || s.genggamL; t.A.visible = !!gen; t.B.visible = !gen;
      this['pergelangan' + n] = W; this['qTangan' + n] = qt;
    }
    const yr = s.yr === undefined ? s.yp : s.yr;
    for (const k of this.kaki) { const l = V(k.s * 0.085, 0, 0.05).applyQuaternion(eul(yr, 0)); k.g.position.set(s.x + l.x, (s.angkat ? s.angkat[k.s > 0 ? 0 : 1] : 0), s.z + l.z); k.g.rotation.y = yr + k.s * 0.15; }
    this.ekspresi(s.eks);
  }
  // e: buka[kiri,kanan], lirik[x,y], alis[kiri,kanan] (naik), marah (miring ke dalam), senyum, mangap, lebar, geser
  ekspresi(e) {
    this.mata.forEach((m, i) => {
      const b = e.buka[i], s = m.s; m.kil.visible = b > 0.5; m.bola.rotation.set(-e.lirik[1], e.lirik[0], 0);
      m.at.rotation.x = lerp(0.3, -0.62, clamp(b)) - Math.max(0, b - 1) * 0.55; m.bw.rotation.x = lerp(-0.28, 0.6, clamp(b)) + Math.max(0, b - 1) * 0.35; m.at.rotation.z = -s * (e.marah || 0) * 0.25;
      const naik = e.alis[i] * 0.011, mr = e.marah || 0;
      m.alis.set((u) => { const x = s * (0.031 + u * 0.0195), dl = (1 - u) / 2, y = 0.034 + naik + (1 - u * u) * 0.0042 - dl * mr * 0.011 + (1 - dl) * mr * 0.003 - (1 - dl) * 0.003; return [x, y, this.maju(x, y) + 0.0006, 0.0027 * (0.35 + 0.65 * (1 - Math.abs(u) ** 2.5)) * (0.75 + 0.35 * dl), 0.0016]; });
    });
    const w = 0.0235 * (e.lebar || 1) * (1 + 0.16 * Math.max(0, e.senyum)), sm = e.senyum, mg = e.mangap || 0, y0 = -0.0515, gx = e.geser || 0;
    const zf = (x, y) => this.maju(clamp(x, -0.045, 0.045), y);
    const kv = (u) => sm * 0.0085 * u * u - sm * 0.003;
    this.bAtas.set((u) => { const x = gx + u * w, y = y0 + kv(u) + 0.002 + mg * 0.0095 * Math.sqrt(Math.max(0, 1 - u * u)) - 0.0008 * Math.exp(-u * u * 60), k = Math.sqrt(Math.max(0.02, 1 - u * u)); return [x, y, zf(x, y) - 0.0004, 0.0028 * k + 0.0004, 0.0032 * k + 0.0004]; });
    this.bBawah.set((u) => { const x = gx + u * w, y = y0 + kv(u) - 0.0021 - mg * 0.017 * Math.sqrt(Math.max(0, 1 - u * u)), k = Math.sqrt(Math.max(0.02, 1 - u * u)); return [x, y, zf(x, y) + 0.0002 - mg * 0.002, 0.0036 * k + 0.0004, 0.0038 * k + 0.0004]; });
    const cy = y0 - mg * 0.004 + kv(0);
    this.rongga.position.set(gx, cy, zf(gx, cy) - 0.0045); this.rongga.scale.set(w * 0.93, 0.0012 + mg * 0.0145, 0.0062); this.rongga.visible = mg > 0.03;
    this.gigi.visible = mg > 0.12; this.gigi.position.set(gx, y0 + kv(0) + mg * 0.0075, zf(gx, cy) - 0.0025); this.gigi.scale.set(w * 0.7, 0.0045 * Math.min(1, mg * 2), 0.0045);
  }
}
