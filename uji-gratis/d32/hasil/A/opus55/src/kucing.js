// Kucing oranye (tabby) prosedural dengan rangka sendi sederhana + pose yang bisa dicampur.
import * as THREE from 'three';
import { teksturBuluTabby, teksturMataKucing } from './textures.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function elip(rx, ry, rz, mat, seg = [24, 16], alongZ = true) {
  const geo = new THREE.SphereGeometry(1, seg[0], seg[1]);
  if (alongZ) geo.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function kapsul(r, len, mat, r2) {
  // kapsul/silinder meruncing sepanjang -y mulai dari titik sendi
  const g = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, len, 14, 1), mat);
  cyl.position.y = -len / 2;
  cyl.castShadow = true; cyl.receiveShadow = true;
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat);
  s1.castShadow = true;
  g.add(cyl, s1);
  return g;
}

// Pose dasar. Sudut dalam radian.
export const POSE = {
  berdiri: {
    bodyPitch: 0, bodyRoll: 0, spine: 0, spineYaw: 0, neck: 0, headX: 0, headY: 0, headZ: 0,
    fl_sh: 0.12, fl_el: -0.15, fl_wr: 0.05, fr_sh: 0.12, fr_el: -0.15, fr_wr: 0.05, fl_shz: 0, fr_shz: 0,
    hl_hip: -0.55, hl_knee: 1.2, hl_hock: -0.72, hr_hip: -0.55, hr_knee: 1.2, hr_hock: -0.72, hl_hipz: 0, hr_hipz: 0,
    tailPitch: 0.5, tailCurl: 0.12, tailYaw: 0, tailWave: 0.12,
    earL: 0, earR: 0, lid: -1.15, pupil: 0.35, jaw: 0, eyeX: 0, eyeY: 0,
  },
};
// Mengendap-endap: badan rendah, kaki tertekuk, kepala maju rendah, ekor rendah lurus.
POSE.mengendap = {
  ...POSE.berdiri,
  bodyPitch: 0.04, spine: 0.05, neck: 0.55, headX: -0.45,
  fl_sh: 0.75, fl_el: -1.35, fl_wr: 0.55, fr_sh: 0.75, fr_el: -1.35, fr_wr: 0.55,
  hl_hip: -1.05, hl_knee: 2.0, hl_hock: -1.0, hr_hip: -1.05, hr_knee: 2.0, hr_hock: -1.0,
  tailPitch: 0.05, tailCurl: 0.02, tailWave: 0.05, earL: 0.25, earR: 0.25, lid: -0.95, pupil: 0.8,
};
// Ancang-ancang lompat: menekuk dalam (squash), pantat terangkat sedikit.
POSE.ancang = {
  ...POSE.mengendap,
  bodyPitch: -0.12, spine: 0.0, neck: 0.15, headX: -0.15,
  fl_sh: 0.95, fl_el: -1.7, fl_wr: 0.75, fr_sh: 0.95, fr_el: -1.7, fr_wr: 0.75,
  hl_hip: -1.25, hl_knee: 2.35, hl_hock: -1.2, hr_hip: -1.25, hr_knee: 2.35, hr_hock: -1.2,
  tailPitch: 0.15, earL: 0.1, earR: 0.1, lid: -1.25, pupil: 0.95,
};
// Melayang: badan memanjang (stretch), kaki depan menjulur ke depan, kaki belakang ke belakang.
POSE.lompat = {
  ...POSE.berdiri,
  bodyPitch: 0, spine: -0.05, neck: -0.1, headX: 0.1,
  fl_sh: -1.25, fl_el: 0.2, fl_wr: 0.35, fr_sh: -1.1, fr_el: 0.25, fr_wr: 0.35,
  hl_hip: 0.75, hl_knee: 0.5, hl_hock: 0.4, hr_hip: 0.9, hr_knee: 0.45, hr_hock: 0.4,
  tailPitch: 0.15, tailCurl: 0.02, tailWave: 0.02, lid: -1.25, pupil: 0.9,
};
// Pura-pura jadi pajangan: duduk tegak, satu kaki depan terangkat (seperti boneka kucing penarik rezeki).
POSE.pajangan = {
  ...POSE.berdiri,
  bodyPitch: -1.18, spine: -0.32, neck: 0.95, headX: 0.55, headZ: 0,
  // kaki kiri (x+) terangkat di samping kepala, kaki kanan di depan dada
  fl_sh: -0.55, fl_el: -2.05, fl_wr: 1.25, fl_shz: 0.55,
  fr_sh: -0.15, fr_el: -1.55, fr_wr: 1.05, fr_shz: -0.12,
  hl_hip: -0.25, hl_knee: 2.75, hl_hock: -2.5, hr_hip: -0.25, hr_knee: 2.75, hr_hock: -2.5, hl_hipz: 0.15, hr_hipz: -0.15,
  tailPitch: 1.05, tailCurl: 0.03, tailYaw: 1.5, tailWave: 0,
  earL: -0.1, earR: -0.1, lid: -1.6, pupil: 1.0, jaw: 0,
};
// Merunduk mengambil tempe dari meja.
POSE.mematuk = {
  ...POSE.berdiri,
  bodyPitch: 0.12, spine: 0.15, neck: 0.85, headX: 0.55,
  fl_sh: 0.25, fl_el: -0.55, fl_wr: 0.3, fr_sh: 0.25, fr_el: -0.55, fr_wr: 0.3,
  tailPitch: 0.7, tailCurl: 0.15,
};

// Merunduk dalam: dada turun, kepala sampai ke permukaan meja.
POSE.mematukDalam = {
  ...POSE.berdiri,
  bodyPitch: 0.38, spine: 0.35, neck: 1.25, headX: 0.6,
  fl_sh: 0.75, fl_el: -1.6, fl_wr: 0.85, fr_sh: 0.75, fr_el: -1.6, fr_wr: 0.85,
  hl_hip: -0.75, hl_knee: 1.45, hl_hock: -0.8, hr_hip: -0.75, hr_knee: 1.45, hr_hock: -0.8,
  tailPitch: 0.8, tailCurl: 0.15, earL: -0.15, earR: -0.15,
};

export function campur(list) {
  const out = {};
  let tot = 0;
  for (const [, w] of list) tot += w;
  for (const k of Object.keys(POSE.berdiri)) {
    let s = 0;
    for (const [p, w] of list) s += (p[k] ?? POSE.berdiri[k]) * w;
    out[k] = s / (tot || 1);
  }
  return out;
}

export function buatKucing() {
  const tab = teksturBuluTabby({ belang: 7, perutU: 0.25 });
  const tabKaki = teksturBuluTabby({ belang: 4, perutU: 0.25 });
  tabKaki.map.repeat.set(1, 1);
  const bulu = new THREE.MeshPhysicalMaterial({ map: tab.map, bumpMap: tab.bumpMap, bumpScale: 1.2, roughness: 0.85, sheen: 0.8, sheenColor: new THREE.Color(0xffc890), sheenRoughness: 0.45 });
  const buluKaki = new THREE.MeshPhysicalMaterial({ map: tabKaki.map, bumpMap: tabKaki.bumpMap, bumpScale: 1.2, roughness: 0.85, sheen: 0.8, sheenColor: new THREE.Color(0xffc890), sheenRoughness: 0.45 });
  const buluPolos = new THREE.MeshPhysicalMaterial({ color: 0xe0904a, roughness: 0.85, sheen: 0.8, sheenColor: new THREE.Color(0xffc890), sheenRoughness: 0.45 });
  const putih = new THREE.MeshPhysicalMaterial({ color: 0xf7ecd8, roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) });
  const tabKepala = teksturBuluTabby({ belang: 5, perutU: 0.25 });
  const buluKepala = new THREE.MeshPhysicalMaterial({ map: tabKepala.map, bumpMap: tabKepala.bumpMap, bumpScale: 1.0, roughness: 0.85, sheen: 0.8, sheenColor: new THREE.Color(0xffc890), sheenRoughness: 0.45 });
  const krem = new THREE.MeshPhysicalMaterial({ color: 0xf2cfa0, roughness: 0.9, sheen: 0.7, sheenColor: new THREE.Color(0xfff0d8) });
  const pink = new THREE.MeshStandardMaterial({ color: 0xd88078, roughness: 0.55 });
  const telingaDalam = new THREE.MeshStandardMaterial({ color: 0xe8a090, roughness: 0.8 });
  const hitam = new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 0.2 });
  const mulutDalam = new THREE.MeshStandardMaterial({ color: 0x5a1a1a, roughness: 0.6 });
  const mataMat = new THREE.MeshPhysicalMaterial({ map: teksturMataKucing(), roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02 });
  const kumisMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.4, emissive: 0x302820 });

  const root = new THREE.Group();
  const skala = new THREE.Group(); // untuk squash & stretch
  root.add(skala);
  const pinggul = new THREE.Group(); pinggul.position.set(0, 0.215, -0.1); skala.add(pinggul);
  const belakang = elip(0.068, 0.076, 0.13, bulu); belakang.position.set(0, 0.006, 0.035); pinggul.add(belakang);
  const tengah = elip(0.06, 0.07, 0.11, bulu); tengah.position.set(0, 0.0, 0.15); pinggul.add(tengah);
  const perut = elip(0.05, 0.05, 0.09, krem); perut.position.set(0, -0.028, 0.13); pinggul.add(perut);
  const tulangBelakang = new THREE.Group(); tulangBelakang.position.set(0, 0.008, 0.19); pinggul.add(tulangBelakang);
  const dada = elip(0.064, 0.08, 0.115, bulu); dada.position.set(0, -0.002, -0.015); tulangBelakang.add(dada);
  const dadaPutih = elip(0.033, 0.045, 0.03, krem); dadaPutih.position.set(0, -0.03, 0.076); tulangBelakang.add(dadaPutih);

  // leher & kepala
  const leher = new THREE.Group(); leher.position.set(0, 0.035, 0.085); tulangBelakang.add(leher);
  const leherM = elip(0.05, 0.058, 0.06, bulu); leherM.position.set(0, 0.03, 0.015); leherM.rotation.x = -0.6; leher.add(leherM);
  const kepala = new THREE.Group(); kepala.position.set(0, 0.075, 0.045); leher.add(kepala);
  // kutub bola diarahkan ke depan (tertutup moncong) supaya tidak ada pusaran tekstur di ubun-ubun
  const tengkorak = elip(0.062, 0.056, 0.058, buluKepala, [28, 20], true); kepala.add(tengkorak);
  for (const s of [-1, 1]) {
    const pipi = elip(0.03, 0.027, 0.029, bulu); pipi.position.set(s * 0.032, -0.016, 0.016); kepala.add(pipi);
    const bantal = elip(0.0155, 0.0125, 0.014, putih); bantal.position.set(s * 0.0125, -0.025, 0.05); kepala.add(bantal);
  }
  const dagu = elip(0.012, 0.009, 0.012, putih); dagu.position.set(0, -0.039, 0.042); kepala.add(dagu);
  const hidung = elip(0.0095, 0.0065, 0.007, pink); hidung.position.set(0, -0.012, 0.063); kepala.add(hidung);
  const batangHidung = elip(0.012, 0.012, 0.03, bulu); batangHidung.position.set(0, -0.004, 0.04); batangHidung.rotation.x = 0.35; kepala.add(batangHidung);
  // rahang
  const rahang = new THREE.Group(); rahang.position.set(0, -0.033, 0.03); kepala.add(rahang);
  const rahangM = elip(0.016, 0.007, 0.022, putih); rahangM.position.set(0, -0.004, 0.016); rahang.add(rahangM);
  const mulut = elip(0.014, 0.006, 0.018, mulutDalam); mulut.position.set(0, 0.002, 0.016); rahang.add(mulut);
  const lidah = elip(0.009, 0.003, 0.012, pink); lidah.position.set(0, 0.001, 0.02); rahang.add(lidah);
  // tempat menggigit tempe
  const gigitan = new THREE.Group(); gigitan.position.set(0, -0.036, 0.07); kepala.add(gigitan);

  // mata
  const mata = [];
  for (const s of [-1, 1]) {
    const pm = new THREE.Group(); pm.position.set(s * 0.026, 0.008, 0.044); pm.rotation.y = s * 0.28; kepala.add(pm);
    const bola = new THREE.Group(); pm.add(bola);
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 20, 14), mataMat); bola.add(bm);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), hitam);
    pupil.position.set(0, 0, 0.0128); pupil.scale.set(0.002, 0.0098, 0.0025); bola.add(pupil);
    const kelopak = new THREE.Mesh(new THREE.SphereGeometry(0.0158, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), bulu);
    pm.add(kelopak);
    const kelopakB = new THREE.Mesh(new THREE.SphereGeometry(0.0156, 18, 8, 0, Math.PI * 2, Math.PI / 2 + 0.55, Math.PI / 2 - 0.55), bulu);
    pm.add(kelopakB);
    mata.push({ pm, bola, pupil, kelopak });
  }
  // telinga
  const telinga = [];
  for (const s of [-1, 1]) {
    const tg = new THREE.Group(); tg.position.set(s * 0.034, 0.04, -0.008); kepala.add(tg);
    const luar = new THREE.Mesh(new THREE.ConeGeometry(0.031, 0.052, 4, 1), bulu);
    luar.scale.set(1, 1, 0.55); luar.rotation.y = Math.PI / 4; luar.position.y = 0.024; luar.castShadow = true;
    const dalam = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.044, 4, 1), telingaDalam);
    dalam.scale.set(1, 1, 0.3); dalam.rotation.y = Math.PI / 4; dalam.position.set(0, 0.02, 0.006);
    const wrap = new THREE.Group(); wrap.add(luar, dalam);
    wrap.rotation.z = -s * 0.32;
    tg.add(wrap);
    telinga.push(tg);
  }
  // kumis
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.00035, 0.0008, 0.08, 4, 1), kumisMat);
      w.geometry.translate(0, 0.04, 0);
      const wg = new THREE.Group();
      wg.position.set(s * 0.022, -0.024 - k * 0.004, 0.055);
      w.rotation.z = -s * (Math.PI / 2 - 0.12 + k * 0.14);
      w.rotation.y = s * 0.35;
      wg.add(w);
      kepala.add(wg);
    }
  }

  // kaki depan
  function kakiDepan(s) {
    const bahu = new THREE.Group(); bahu.position.set(s * 0.04, -0.03, 0.06); tulangBelakang.add(bahu);
    const otot = elip(0.026, 0.056, 0.038, bulu); otot.position.set(-s * 0.003, -0.028, 0); bahu.add(otot);
    const atas = kapsul(0.025, 0.095, buluKaki, 0.019); bahu.add(atas);
    const siku = new THREE.Group(); siku.position.y = -0.095; bahu.add(siku);
    const bawah = kapsul(0.018, 0.088, buluKaki, 0.0155); siku.add(bawah);
    const pergelangan = new THREE.Group(); pergelangan.position.y = -0.088; siku.add(pergelangan);
    const telapak = elip(0.018, 0.012, 0.024, putih); telapak.position.set(0, -0.008, 0.01); pergelangan.add(telapak);
    return { bahu, siku, pergelangan, telapak };
  }
  function kakiBelakang(s) {
    const pangkal = new THREE.Group(); pangkal.position.set(s * 0.042, -0.012, -0.025); pinggul.add(pangkal);
    const paha = elip(0.029, 0.068, 0.05, bulu); paha.position.set(-s * 0.004, -0.04, 0.006); pangkal.add(paha);
    const pahaK = kapsul(0.027, 0.1, buluKaki, 0.02); pangkal.add(pahaK);
    const lutut = new THREE.Group(); lutut.position.y = -0.1; pangkal.add(lutut);
    const betis = kapsul(0.019, 0.09, buluKaki, 0.0145); lutut.add(betis);
    const tumit = new THREE.Group(); tumit.position.y = -0.09; lutut.add(tumit);
    const meta = kapsul(0.0145, 0.065, buluKaki, 0.013); tumit.add(meta);
    const ujung = new THREE.Group(); ujung.position.y = -0.065; tumit.add(ujung);
    const telapak = elip(0.017, 0.011, 0.026, putih); telapak.position.set(0, -0.006, 0.012); ujung.add(telapak);
    return { pangkal, lutut, tumit, ujung, telapak };
  }
  const FL = kakiDepan(1), FR = kakiDepan(-1), HL = kakiBelakang(1), HR = kakiBelakang(-1);

  // ekor: rantai ruas
  const ekorPangkal = new THREE.Group(); ekorPangkal.position.set(0, 0.04, -0.1); pinggul.add(ekorPangkal);
  const ekor = [];
  let induk = ekorPangkal;
  const NE = 11, LE = 0.027;
  for (let i = 0; i < NE; i++) {
    const g = new THREE.Group();
    if (i > 0) g.position.z = -LE;
    induk.add(g);
    const r = 0.016 - i * 0.0006;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r, LE * 1.05, 10, 1), i % 3 === 1 ? buluPolos : bulu);
    seg.rotation.x = Math.PI / 2; seg.position.z = -LE / 2; seg.castShadow = true;
    const sendi = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bulu);
    g.add(seg, sendi);
    if (i % 3 === 2) { // cincin belang gelap
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, LE * 0.35, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0xa8521e, roughness: 0.9 }));
      c.rotation.x = Math.PI / 2; c.position.z = -LE / 2; g.add(c);
    }
    ekor.push(g);
    induk = g;
  }
  const ujungEkor = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), new THREE.MeshStandardMaterial({ color: 0xa8521e, roughness: 0.9 }));
  ujungEkor.position.z = -LE; induk.add(ujungEkor);

  const telapakList = [FL.telapak, FR.telapak, HL.telapak, HR.telapak];
  const tmp = new THREE.Vector3();

  // Terapkan pose. opts: { t, walkPhase, walkAmp, groundY, squash:[sx,sy,sz], snap }
  function terapkan(p, o = {}) {
    const t = o.t ?? 0;
    pinggul.rotation.set(p.bodyPitch, 0, p.bodyRoll);
    tulangBelakang.rotation.set(p.spine, p.spineYaw, 0);
    leher.rotation.set(p.neck, p.headY * 0.4, 0);
    kepala.rotation.set(p.headX, p.headY * 0.6, p.headZ, 'YXZ');

    const A = o.walkAmp ?? 0, ph = o.walkPhase ?? 0;
    const fase = { hl: 0, fl: Math.PI / 2, hr: Math.PI, fr: Math.PI * 1.5 };
    const swing = (k) => Math.sin(ph + fase[k]);
    const lift = (k) => Math.max(0, Math.cos(ph + fase[k]));
    const setDepan = (L, k, sh, el, wr, shz) => {
      L.bahu.rotation.set(sh - A * 0.42 * swing(k), 0, shz);
      L.siku.rotation.x = el + A * 0.9 * lift(k);
      L.pergelangan.rotation.x = wr + A * 0.7 * lift(k);
    };
    const setBelakang = (L, k, hip, knee, hock, hz) => {
      L.pangkal.rotation.set(hip - A * 0.4 * swing(k), 0, hz);
      L.lutut.rotation.x = knee + A * 0.55 * lift(k);
      L.tumit.rotation.x = hock - A * 0.45 * lift(k);
      L.ujung.rotation.x = A * 0.3 * lift(k);
    };
    setDepan(FL, 'fl', p.fl_sh, p.fl_el, p.fl_wr, p.fl_shz);
    setDepan(FR, 'fr', p.fr_sh, p.fr_el, p.fr_wr, p.fr_shz);
    setBelakang(HL, 'hl', p.hl_hip, p.hl_knee, p.hl_hock, p.hl_hipz);
    setBelakang(HR, 'hr', p.hr_hip, p.hr_knee, p.hr_hock, p.hr_hipz);
    // goyang badan saat berjalan
    pinggul.rotation.z += A * 0.04 * Math.sin(ph);
    tulangBelakang.rotation.y += A * 0.06 * Math.sin(ph + 0.5);

    // ekor lentur: gelombang berjalan dari pangkal ke ujung
    const wav = p.tailWave, f = o.tailFreq ?? 2.2;
    for (let i = 0; i < ekor.length; i++) {
      const u = i / (ekor.length - 1);
      const rx = i === 0 ? p.tailPitch : p.tailCurl + wav * 0.5 * Math.sin(t * f * 1.3 - i * 0.5) * u;
      const ry = (p.tailYaw / ekor.length) + wav * Math.sin(t * f - i * 0.55) * (0.25 + u * 0.75);
      ekor[i].rotation.set(rx, ry, 0);
    }
    // telinga
    telinga[0].rotation.set(-p.earL * 0.8, p.earL * 0.6, 0);
    telinga[1].rotation.set(-p.earR * 0.8, -p.earR * 0.6, 0);
    // mata
    for (const m of mata) {
      m.kelopak.rotation.x = p.lid;
      const pw = 0.0018 + p.pupil * 0.0062, phh = 0.0098 - p.pupil * 0.0012;
      m.pupil.scale.set(pw, phh, 0.0025);
      m.bola.rotation.set(-p.eyeY, p.eyeX, 0);
    }
    rahang.rotation.x = p.jaw;

    // squash & stretch
    const sq = o.squash || [1, 1, 1];
    skala.scale.set(sq[0], sq[1], sq[2]);

    // tapakkan ke tanah: telapak terendah menyentuh groundY
    root.updateMatrixWorld(true);
    if (o.snap !== false) {
      let minY = Infinity;
      for (const tp of telapakList) { tp.getWorldPosition(tmp); minY = Math.min(minY, tmp.y - 0.008); }
      // juga pantat ketika duduk
      belakang.getWorldPosition(tmp);
      minY = Math.min(minY, tmp.y - 0.06 * sq[1]);
      root.position.y += (o.groundY ?? 0) - minY;
      root.updateMatrixWorld(true);
    }
  }

  return { root, kepala, gigitan, terapkan, mata, rahang };
}
