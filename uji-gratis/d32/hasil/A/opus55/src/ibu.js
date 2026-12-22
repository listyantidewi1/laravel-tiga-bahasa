// Ibu penjual gorengan: berkerudung, daster batik, proporsi tubuh manusia (~1,58 m, ±7 kepala).
import * as THREE from 'three';
import { teksturBatik, teksturMataManusia, teksturLipatanKain } from './textures.js';

function sb(m) { m.castShadow = true; m.receiveShadow = true; return m; }
function elip(rx, ry, rz, mat, seg = [24, 16]) {
  const m = sb(new THREE.Mesh(new THREE.SphereGeometry(1, seg[0], seg[1]), mat));
  m.scale.set(rx, ry, rz);
  return m;
}
function ruas(r1, r2, len, mat) {
  const g = new THREE.Group();
  const c = sb(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 16, 1), mat));
  c.position.y = -len / 2;
  const s = sb(new THREE.Mesh(new THREE.SphereGeometry(r1, 16, 10), mat));
  g.add(c, s);
  return g;
}

// Wajah dipahat dari bola dengan displacement: rongga mata, alis, hidung, tulang pipi, bibir, dagu, rahang menyempit.
function buatGeoWajah() {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const p = geo.attributes.position;
  const g = (dx, dy, s) => Math.exp(-(dx * dx + dy * dy) / (2 * s * s));
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const w = sm(0.0, 0.55, z);
    const ax = Math.abs(x);
    let d = 0;
    d -= 0.075 * g(ax - 0.36, y - 0.1, 0.13);                              // rongga mata
    d += 0.04 * Math.exp(-((y - 0.27) ** 2) / (2 * 0.06 ** 2)) * sm(0.65, 0.15, ax); // tonjolan alis
    // batang & ujung hidung
    const nb = Math.exp(-(x * x) / (2 * 0.075 ** 2));
    let prof = 0;
    if (y < 0.22 && y > -0.32) prof = y > -0.17 ? 0.03 + 0.17 * (0.22 - y) / 0.39 : 0.2 * (1 - (-0.17 - y) / 0.15);
    d += nb * Math.max(0, prof);
    d += 0.07 * g(ax - 0.13, y + 0.21, 0.06);                               // cuping hidung
    d += 0.045 * g(ax - 0.45, y + 0.1, 0.17);                                // tulang pipi
    d += 0.06 * g(x, y + 0.48, 0.24);                                        // area mulut
    d += 0.03 * g(x, (y + 0.43) * 1.5, 0.1) * sm(0.32, 0.05, ax);           // bibir atas
    d += 0.025 * g(x, (y + 0.56) * 1.5, 0.1) * sm(0.3, 0.05, ax);           // bibir bawah
    d -= 0.025 * Math.exp(-((y + 0.5) ** 2) / (2 * 0.018 ** 2)) * sm(0.3, 0.08, ax); // garis bibir
    d += 0.05 * g(x, y + 0.8, 0.16);                                         // dagu
    const k = 1 + d * w;
    x *= k; y *= k; z *= k;
    // rahang menyempit ke bawah
    if (y < -0.15) x *= 1 - 0.24 * Math.min(1, (-y - 0.15) / 0.85);
    p.setXYZ(i, x * 0.081, y * 0.1, z * 0.088);
  }
  geo.computeVertexNormals();
  return geo;
}

export const POSE_IBU = {
  menggoreng: {
    hipYaw: 0, torsoYaw: 0, lean: 0.12, neck: 0.25, headX: 0.15, headY: 0, headZ: 0,
    r_sh: -0.2, r_shz: -0.12, r_shy: 0.15, r_el: -1.75, r_wr: 0.1,
    l_sh: -0.45, l_shz: 0.12, l_shy: -0.2, l_el: -0.25, l_wr: 0.2,
    shrug: 0, alis: 0, alisMarah: 0, lid: -1.05, mulutO: 0, senyum: 0.15, eyeX: 0, eyeY: -0.15,
  },
};
POSE_IBU.menoleh = {
  ...POSE_IBU.menggoreng,
  lean: 0.02, neck: 0.05, headX: 0.12,
  r_sh: -0.35, r_shz: -0.1, r_el: -0.9, l_sh: -0.25, l_shz: 0.1, l_el: -1.1,
  alis: 0.6, lid: -1.35, mulutO: 0.3, senyum: 0, eyeY: -0.2,
};
POSE_IBU.curiga = {
  ...POSE_IBU.menoleh,
  lean: 0.18, neck: 0.15, headX: 0.15, headZ: 0.12,
  alis: 0, alisMarah: 1, lid: -0.35, mulutO: 0, senyum: -0.3,
  r_sh: -0.4, r_el: -1.2, l_sh: -0.2, l_shz: 0.35, l_el: -1.9, l_wr: 0.3,
};
POSE_IBU.kaget = {
  ...POSE_IBU.menoleh,
  lean: -0.06, neck: -0.05, headX: 0.0,
  alis: 1, alisMarah: 0, lid: -1.55, mulutO: 1, senyum: 0,
  r_sh: -0.35, r_shz: -1.15, r_shy: 0, r_el: -0.9, r_wr: 0.2, l_sh: -0.35, l_shz: 1.15, l_shy: 0, l_el: -0.9, l_wr: 0.3,
};

export function buatIbu() {
  const batik = teksturBatik();
  const kulit = new THREE.MeshPhysicalMaterial({ color: 0xa8714f, roughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color(0xffd0b0) });
  const daster = new THREE.MeshPhysicalMaterial({ map: batik, roughness: 0.85, sheen: 0.5, sheenColor: new THREE.Color(0xffb080), sheenRoughness: 0.6 });
  const lipatan = teksturLipatanKain();
  const kerudung = new THREE.MeshPhysicalMaterial({ bumpMap: lipatan, bumpScale: 3, color: 0x4f8a7e, roughness: 0.9, sheen: 0.8, sheenColor: new THREE.Color(0xe0fff0), sheenRoughness: 0.5, side: THREE.DoubleSide });
  const kerudungKepala = new THREE.MeshPhysicalMaterial({ color: 0x4f8a7e, roughness: 0.9, sheen: 0.8, sheenColor: new THREE.Color(0xe0fff0), sheenRoughness: 0.5 });
  const celemekMat = new THREE.MeshStandardMaterial({ color: 0x3a6a9a, roughness: 0.85, side: THREE.DoubleSide });
  const coklatTua = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.7 });
  const bibir = new THREE.MeshStandardMaterial({ color: 0x8a4a40, roughness: 0.5 });
  const mulutDalam = new THREE.MeshStandardMaterial({ color: 0x3a1414, roughness: 0.7 });
  const mataMat = new THREE.MeshPhysicalMaterial({ map: teksturMataManusia(), roughness: 0.15, clearcoat: 1 });
  const sandal = new THREE.MeshStandardMaterial({ color: 0x2a3a6a, roughness: 0.6 });

  const root = new THREE.Group();
  const panggul = new THREE.Group(); root.add(panggul);

  // rok daster (lathe)
  const profRok = [[0.001, 0.035], [0.2, 0.035], [0.215, 0.1], [0.205, 0.35], [0.195, 0.6], [0.19, 0.78], [0.165, 0.9], [0.14, 0.96], [0.001, 0.96]].map(([r, y]) => new THREE.Vector2(r, y));
  const rok = sb(new THREE.Mesh(new THREE.LatheGeometry(profRok, 32), daster));
  rok.scale.set(1, 1, 0.78);
  panggul.add(rok);
  // celemek (apron) di depan
  const celGeo = new THREE.CylinderGeometry(0.2, 0.215, 0.5, 20, 4, true, -1.1, 2.2);
  const celemek = sb(new THREE.Mesh(celGeo, celemekMat));
  celemek.scale.set(1.02, 0.75, 0.82); celemek.position.y = 0.72; celemek.rotation.y = 0;
  celemek.visible = false; // celemek ternyata membuat siluet aneh; disembunyikan
  panggul.add(celemek);
  // kaki & sandal
  for (const s of [-1, 1]) {
    const kk = elip(0.04, 0.025, 0.075, kulit); kk.position.set(s * 0.08, 0.03, 0.07); panggul.add(kk);
    const sd = elip(0.048, 0.012, 0.095, sandal); sd.position.set(s * 0.08, 0.008, 0.06); panggul.add(sd);
  }

  // pinggang & badan
  const pinggang = new THREE.Group(); pinggang.position.y = 0.92; panggul.add(pinggang);
  const profBadan = [[0.001, -0.02], [0.145, -0.02], [0.15, 0.06], [0.165, 0.2], [0.17, 0.28], [0.165, 0.36], [0.14, 0.41], [0.07, 0.44], [0.001, 0.445]].map(([r, y]) => new THREE.Vector2(r, y));
  const badan = sb(new THREE.Mesh(new THREE.LatheGeometry(profBadan, 32), daster));
  badan.scale.set(1.05, 1, 0.72);
  pinggang.add(badan);
  const tali = sb(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 6, 32), celemekMat)); tali.rotation.x = Math.PI / 2; tali.scale.set(1.04, 0.78, 1); tali.position.y = 0.02; tali.visible = false; pinggang.add(tali);
  // kerudung bagian bahu (menutupi leher & bahu atas)
  const profDrape = [[0.058, 0.56], [0.07, 0.5], [0.11, 0.455], [0.17, 0.41], [0.2, 0.36], [0.205, 0.3], [0.195, 0.27]].map(([r, y]) => new THREE.Vector2(r, y));
  const drape = sb(new THREE.Mesh(new THREE.LatheGeometry(profDrape, 32), kerudung));
  drape.scale.set(1, 1, 0.82);
  pinggang.add(drape);
  // ujung kerudung yang menjuntai di depan dada
  const juntai = sb(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), kerudung));
  juntai.scale.set(0.13, 0.11, 0.07); juntai.position.set(0, 0.32, 0.1); pinggang.add(juntai);

  // lengan
  function lengan(s) {
    const bahu = new THREE.Group(); bahu.position.set(s * 0.185, 0.37, 0); pinggang.add(bahu);
    const bahuM = elip(0.047, 0.045, 0.045, daster); bahu.add(bahuM);
    const atas = ruas(0.046, 0.04, 0.27, daster); bahu.add(atas);
    const siku = new THREE.Group(); siku.position.y = -0.27; bahu.add(siku);
    const bawah = ruas(0.039, 0.033, 0.235, daster); siku.add(bawah);
    const tangan = new THREE.Group(); tangan.position.y = -0.235; siku.add(tangan);
    const pg = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.029, 0.03, 12), kulit)); pg.position.y = -0.005; tangan.add(pg);
    const telapak = elip(0.03, 0.048, 0.018, kulit); telapak.position.set(0, -0.05, 0.005); tangan.add(telapak);
    const jari = elip(0.026, 0.03, 0.016, kulit); jari.position.set(0, -0.085, 0.015); jari.rotation.x = -0.6; tangan.add(jari);
    const jempol = elip(0.01, 0.026, 0.01, kulit); jempol.position.set(-s * 0.026, -0.045, 0.02); jempol.rotation.set(-0.4, 0, -s * 0.5); tangan.add(jempol);
    return { bahu, siku, tangan };
  }
  const R = lengan(-1), L = lengan(1);

  // sutil (spatula) di tangan kanan
  const sutil = new THREE.Group();
  const gagang = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0x7a4a24, roughness: 0.7 })));
  gagang.position.y = -0.06; sutil.add(gagang);
  const leherS = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, metalness: 0.9, roughness: 0.3 })));
  leherS.position.y = -0.25; sutil.add(leherS);
  const bilah = sb(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.07, 0.003), new THREE.MeshStandardMaterial({ color: 0xc8c8c8, metalness: 0.9, roughness: 0.3 })));
  bilah.position.y = -0.33; sutil.add(bilah);
  sutil.position.set(0, -0.06, 0.02);
  sutil.rotation.x = 1.3;
  R.tangan.add(sutil);

  // leher & kepala
  const leher = new THREE.Group(); leher.position.set(0, 0.43, 0.0); pinggang.add(leher);
  const leherM = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 14), kerudung)); leherM.position.y = 0.04; leher.add(leherM);
  const kepala = new THREE.Group(); kepala.position.set(0, 0.11, 0.012); leher.add(kepala);
  const wajah = sb(new THREE.Mesh(buatGeoWajah(), kulit)); kepala.add(wajah);
  // kerudung kepala: bola dengan bukaan wajah di depan (+ lapisan dalam gelap)
  const buka = 0.95;
  const lapisDalam = new THREE.MeshStandardMaterial({ color: 0x1e3a36, roughness: 1, side: THREE.BackSide });
  const kain = (geo, sx, sy, sz, py, pz) => {
    const m = sb(new THREE.Mesh(geo, kerudungKepala)); m.scale.set(sx, sy, sz); m.position.set(0, py, pz); kepala.add(m);
    const d = new THREE.Mesh(geo, lapisDalam); d.scale.copy(m.scale); d.position.copy(m.position); kepala.add(d);
  };
  kain(new THREE.SphereGeometry(0.1, 36, 24, Math.PI / 2 + buka, Math.PI * 2 - buka * 2, 0, Math.PI * 0.8), 1.0, 1.14, 1.05, 0.008, -0.006);
  kain(new THREE.SphereGeometry(0.101, 32, 12, 0, Math.PI * 2, 0, 0.62), 1.0, 1.14, 1.05, 0.012, -0.002);
  kain(new THREE.SphereGeometry(0.1, 32, 12, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22), 1.0, 1.2, 1.08, 0.0, -0.004);

  const mata = [];
  for (const s of [-1, 1]) {
    const pm = new THREE.Group(); pm.position.set(s * 0.0295, 0.01, 0.0695); kepala.add(pm);
    const bola = new THREE.Group(); pm.add(bola);
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 18, 12), mataMat); bola.add(bm);
    const kel = new THREE.Mesh(new THREE.SphereGeometry(0.0134, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), kulit); pm.add(kel);
    const kelB = new THREE.Mesh(new THREE.SphereGeometry(0.0132, 18, 8, 0, Math.PI * 2, Math.PI / 2 + 0.6, Math.PI / 2 - 0.6), kulit); pm.add(kelB);
    const alis = sb(new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.026, 4, 8), coklatTua));
    alis.rotation.z = Math.PI / 2;
    const ag = new THREE.Group(); ag.position.set(s * 0.031, 0.03, 0.0815); ag.rotation.y = s * 0.3; ag.add(alis); kepala.add(ag);
    mata.push({ pm, bola, kel, ag, s });
  }
  const mulut = new THREE.Group(); mulut.position.set(0, -0.05, 0.0785); kepala.add(mulut);
  const bibirA = elip(0.016, 0.0032, 0.005, bibir); bibirA.position.y = 0.0035; mulut.add(bibirA);
  const bibirB = elip(0.014, 0.0038, 0.005, bibir); bibirB.position.y = -0.0035; mulut.add(bibirB);
  const rongga = elip(0.013, 0.0035, 0.005, mulutDalam); mulut.add(rongga);

  // Terapkan pose
  function terapkan(p, o = {}) {
    const t = o.t ?? 0;
    panggul.rotation.y = p.hipYaw;
    pinggang.rotation.set(p.lean, p.torsoYaw, 0, 'YXZ');
    leher.rotation.set(p.neck * 0.5, p.headY * 0.35, 0, 'YXZ');
    kepala.rotation.set(p.headX, p.headY * 0.65, p.headZ, 'YXZ');
    // napas
    const nafas = Math.sin(t * 2.2) * 0.004;
    pinggang.scale.set(1, 1 + nafas, 1);
    // bahu & lengan
    const naik = p.shrug * 0.035;
    R.bahu.position.y = 0.37 + naik; L.bahu.position.y = 0.37 + naik;
    R.bahu.rotation.set(p.r_sh, p.r_shy, p.r_shz, 'XYZ');
    L.bahu.rotation.set(p.l_sh, p.l_shy, p.l_shz, 'XYZ');
    R.siku.rotation.x = p.r_el; L.siku.rotation.x = p.l_el;
    R.tangan.rotation.x = p.r_wr; L.tangan.rotation.x = p.l_wr;
    // wajah
    for (const m of mata) {
      m.kel.rotation.x = p.lid;
      m.bola.rotation.set(p.eyeY, p.eyeX, 0);
      m.ag.position.y = 0.035 + p.alis * 0.009 - p.alisMarah * 0.004;
      m.ag.rotation.z = m.s * (p.alisMarah * -0.35 + p.alis * 0.12);
    }
    const o2 = p.mulutO;
    mulut.scale.set(1 - o2 * 0.3 + p.senyum * 0.15, 1 + o2 * 3.2, 1);
    mulut.rotation.z = 0;
    mulut.position.y = -0.05 - o2 * 0.006;
  }

  return { root, kepala, terapkan, tanganKanan: R.tangan };
}
