// Warung gorengan: lantai keramik, tenda, meja kayu, etalase kaca berisi gorengan, kompor, wajan, tabung gas.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { teksturKayu, teksturKeramik, teksturTepung, teksturTempe, teksturKilauKaca, teksturTerpal, teksturSpanduk, teksturHarga } from './textures.js';
import { rng, makeNoise } from './util.js';

export const MEJA = { x0: -0.9, x1: 0.9, z0: -0.4, z1: 0.4, atas: 0.82 };
export const ETALASE = { x0: -0.8, x1: 0.22, z0: -0.34, z1: 0.06, y0: 0.82, y1: 1.24 };
export const KOMPOR_MEJA = { x: 0.1, z: -1.58, tinggi: 0.72 };
export const WAJAN_POS = new THREE.Vector3(0.22, 0.845, -1.58);

const nz = makeNoise(31);

function sb(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }

// Ubah bentuk vertex dengan noise supaya gorengan tampak tidak rata/organik.
function benjol(geo, amp, freq, seed = 0) {
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = nz.fbm(v.x * freq + seed, v.y * freq + v.z * freq * 0.7 + seed * 2, 3) - 0.5;
    const len = v.length() || 1;
    v.addScaledVector(v.clone().divideScalar(len), n * amp);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buatMaterialGorengan() {
  const tempe = teksturTempe();
  const tep = teksturTepung({ dasar: [205, 140, 58], seed: 4 });
  const tahu = teksturTepung({ dasar: [176, 110, 40], seed: 8 });
  const pis = teksturTepung({ dasar: [214, 160, 70], seed: 12 });
  return {
    tempe: new THREE.MeshPhysicalMaterial({ map: tempe.map, bumpMap: tempe.bumpMap, bumpScale: 2.5, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, color: 0xffffff }),
    tempeSisi: new THREE.MeshPhysicalMaterial({ map: tep.map, bumpMap: tep.bumpMap, bumpScale: 2, roughness: 0.5, clearcoat: 0.3, color: 0xf0c078 }),
    tahu: new THREE.MeshPhysicalMaterial({ map: tahu.map, bumpMap: tahu.bumpMap, bumpScale: 3, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.45 }),
    pisang: new THREE.MeshPhysicalMaterial({ map: pis.map, bumpMap: pis.bumpMap, bumpScale: 4, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
    bakwan: new THREE.MeshPhysicalMaterial({ map: tep.map, bumpMap: tep.bumpMap, bumpScale: 5, roughness: 0.55, clearcoat: 0.25, color: 0xe0b070 }),
  };
}

// Tempe goreng: papan pipih bersudut tumpul, permukaan atas & bawah tampak butir kedelai.
export function buatTempe(mats) {
  const geo = new RoundedBoxGeometry(0.1, 0.017, 0.066, 2, 0.006);
  // material per sisi: RoundedBoxGeometry memakai group seperti BoxGeometry
  const m = sb(new THREE.Mesh(geo, [mats.tempeSisi, mats.tempeSisi, mats.tempe, mats.tempe, mats.tempeSisi, mats.tempeSisi]));
  return m;
}

function buatTahu(mats, r) {
  const geo = benjol(new RoundedBoxGeometry(0.062, 0.042, 0.058, 2, 0.012), 0.006, 40, r() * 10);
  return sb(new THREE.Mesh(geo, mats.tahu));
}

function buatPisang(mats, r) {
  const geo = new THREE.SphereGeometry(1, 20, 12);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 0.085, y = p.getY(i) * 0.02, z = p.getZ(i) * 0.034;
    // lengkung pisang
    z += (x / 0.085) ** 2 * 0.018;
    // bentuk kipas: ujung melebar
    z *= 1 + 0.25 * (x / 0.085);
    p.setXYZ(i, x, y, z);
  }
  benjol(geo, 0.008, 45, r() * 10);
  return sb(new THREE.Mesh(geo, mats.pisang));
}

function buatBakwan(mats, r) {
  const geo = new THREE.SphereGeometry(1, 18, 10);
  geo.scale(0.05, 0.016, 0.046);
  benjol(geo, 0.016, 30, r() * 10);
  return sb(new THREE.Mesh(geo, mats.bakwan));
}

export function buatWarung(scene) {
  const g = new THREE.Group();
  scene.add(g);
  const r = rng(2024);
  const out = {};

  // ---------- lantai keramik ----------
  const ker = teksturKeramik({ jumlah: 4 });
  for (const k of ['map', 'roughnessMap', 'bumpMap']) ker[k].repeat.set(3.6 / 1.2, 3.4 / 1.2);
  const lantai = sb(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 3.4), new THREE.MeshStandardMaterial({ map: ker.map, roughnessMap: ker.roughnessMap, bumpMap: ker.bumpMap, bumpScale: 1.5, roughness: 1 })), false, true);
  lantai.position.set(0.2, -0.03, -0.55);
  // keramik hanya di permukaan atas yang terlihat; sisi kotak ikut tekstur, tidak masalah
  g.add(lantai);

  // ---------- tenda: tiang bambu + terpal ----------
  const bambuMat = new THREE.MeshStandardMaterial({ color: 0xcfb27a, roughness: 0.6 });
  const tiangPos = [[-1.45, -2.1, 2.15], [1.85, -2.1, 2.15], [-1.45, 0.95, 2.35], [1.85, 0.95, 2.35]];
  for (const [x, z, h] of tiangPos) {
    const t = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, h, 10), bambuMat));
    t.position.set(x, h / 2, z);
    g.add(t);
    for (let k = 1; k < 4; k++) { // ruas bambu
      const ruas = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 6, 14), new THREE.MeshStandardMaterial({ color: 0xa88a50, roughness: 0.7 }));
      ruas.rotation.x = Math.PI / 2; ruas.position.set(x, (h / 4) * k, z);
      g.add(ruas);
    }
  }
  const terpal = teksturTerpal();
  const tgeo = new THREE.PlaneGeometry(3.6, 3.3, 24, 20);
  const tp = tgeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), y = tp.getY(i);
    const sag = -0.08 * Math.sin(((x + 1.8) / 3.6) * Math.PI) * Math.sin(((y + 1.65) / 3.3) * Math.PI);
    tp.setZ(i, sag + 0.01 * Math.sin(x * 9 + y * 3));
  }
  tgeo.computeVertexNormals();
  const atap = sb(new THREE.Mesh(tgeo, new THREE.MeshStandardMaterial({ map: terpal, roughness: 0.75, side: THREE.DoubleSide, emissiveMap: terpal, emissive: 0x8a6a50, emissiveIntensity: 0.55 })), true, true);
  atap.rotation.x = -Math.PI / 2 - Math.atan2(0.2, 3.05);
  atap.position.set(0.2, 2.26, -0.58);
  g.add(atap);
  // spanduk di depan tenda
  const span = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5, 12, 2), new THREE.MeshStandardMaterial({ map: teksturSpanduk(), roughness: 0.8, side: THREE.DoubleSide }));
  span.position.set(0.2, 2.05, 0.97);
  g.add(span);

  // bohlam menggantung
  const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.3), new THREE.MeshBasicMaterial({ color: 0x111111 }));
  kabel.position.set(-0.35, 2.05, -0.55);
  g.add(kabel);
  const bohlam = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xffd890, emissiveIntensity: 3 }));
  bohlam.position.set(-0.35, 1.88, -0.55);
  g.add(bohlam);
  const lampu = new THREE.PointLight(0xffc070, 1.6, 5, 2);
  lampu.position.copy(bohlam.position).add(new THREE.Vector3(0, -0.06, 0));
  g.add(lampu);

  // ---------- MEJA KAYU ----------
  const kayu = teksturKayu({ papan: 4, warna: [150, 98, 56] });
  const kayuMat = new THREE.MeshStandardMaterial({ map: kayu.map, roughnessMap: kayu.roughnessMap, roughness: 1 });
  const kayuKaki = teksturKayu({ papan: 1, warna: [120, 78, 44], seed: 9 });
  const kakiMat = new THREE.MeshStandardMaterial({ map: kayuKaki.map, roughness: 0.85 });
  const lebarM = MEJA.x1 - MEJA.x0, dalamM = MEJA.z1 - MEJA.z0;
  const atasM = sb(new THREE.Mesh(new THREE.BoxGeometry(lebarM, 0.04, dalamM), kayuMat));
  atasM.position.set((MEJA.x0 + MEJA.x1) / 2, MEJA.atas - 0.02, (MEJA.z0 + MEJA.z1) / 2);
  g.add(atasM);
  for (const x of [MEJA.x0 + 0.05, MEJA.x1 - 0.05]) for (const z of [MEJA.z0 + 0.05, MEJA.z1 - 0.05]) {
    const k = sb(new THREE.Mesh(new THREE.BoxGeometry(0.05, MEJA.atas - 0.04, 0.05), kakiMat));
    k.position.set(x, (MEJA.atas - 0.04) / 2, z);
    g.add(k);
  }
  // rangka bawah meja (apron) & palang
  for (const z of [MEJA.z0 + 0.05, MEJA.z1 - 0.05]) {
    const a = sb(new THREE.Mesh(new THREE.BoxGeometry(lebarM - 0.1, 0.07, 0.025), kakiMat));
    a.position.set(0, MEJA.atas - 0.075, z); g.add(a);
    const p = sb(new THREE.Mesh(new THREE.BoxGeometry(lebarM - 0.1, 0.035, 0.025), kakiMat));
    p.position.set(0, 0.15, z); g.add(p);
  }
  // keranjang plastik di bawah meja (kiri)
  const keranjang = sb(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 0.32), new THREE.MeshStandardMaterial({ color: 0x2a7a3a, roughness: 0.55 })));
  keranjang.position.set(-0.5, 0.125, -0.05);
  g.add(keranjang);
  // ember kecil
  const ember = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.22, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x2060c0, roughness: 0.5, side: THREE.DoubleSide })));
  ember.position.set(-0.05, 0.11, -0.22);
  g.add(ember);

  // ---------- ETALASE KACA ----------
  const E = ETALASE;
  const ew = E.x1 - E.x0, ed = E.z1 - E.z0, eh = E.y1 - E.y0;
  const ecx = (E.x0 + E.x1) / 2, ecz = (E.z0 + E.z1) / 2;
  const alu = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.9, roughness: 0.32 });
  const kilau = teksturKilauKaca();
  const kaca = new THREE.MeshPhysicalMaterial({
    color: 0xeef6f4, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.16,
    envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide, depthWrite: false,
  });
  const kilauMat = new THREE.MeshBasicMaterial({ map: kilau, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  out.kaca = kaca;
  // alas etalase (papan putih)
  const alas = sb(new THREE.Mesh(new THREE.BoxGeometry(ew, 0.025, ed), new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.6 })));
  alas.position.set(ecx, E.y0 + 0.0125, ecz);
  g.add(alas);
  // rangka aluminium
  const bar = (sx, sy, sz, x, y, z) => { const b = sb(new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), alu)); b.position.set(x, y, z); g.add(b); };
  const tb = 0.016;
  for (const x of [E.x0, E.x1]) for (const z of [E.z0, E.z1]) bar(tb, eh, tb, x, E.y0 + eh / 2, z);
  for (const y of [E.y0 + 0.025, E.y1]) {
    for (const z of [E.z0, E.z1]) bar(ew + tb, tb, tb, ecx, y, z);
    for (const x of [E.x0, E.x1]) bar(tb, tb, ed, x, y, ecz);
  }
  // panel kaca
  const panel = (w, h, x, y, z, ry = 0, rx = 0, parent = g) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kaca);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.renderOrder = 2;
    parent.add(m);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kilauMat);
    s.position.copy(m.position); s.rotation.copy(m.rotation); s.renderOrder = 3;
    parent.add(s);
    return m;
  };
  panel(ew, eh - 0.03, ecx, E.y0 + 0.025 + (eh - 0.03) / 2, E.z1);              // depan
  panel(ew, ed, ecx, E.y1, ecz, 0, -Math.PI / 2);                                   // atas
  panel(ed, eh - 0.03, E.x0, E.y0 + 0.025 + (eh - 0.03) / 2, ecz, Math.PI / 2);    // kiri
  panel(ew / 2 + 0.03, eh - 0.03, E.x0 + ew / 4, E.y0 + 0.025 + (eh - 0.03) / 2, E.z0 - 0.008); // belakang (geser)
  panel(ew / 2 + 0.03, eh - 0.03, E.x1 - ew / 4, E.y0 + 0.025 + (eh - 0.03) / 2, E.z0);
  // pintu kanan, engsel di sudut belakang-kanan, terbuka ke luar
  const pintu = new THREE.Group();
  pintu.position.set(E.x1, 0, E.z0);
  pintu.rotation.y = 1.75;
  g.add(pintu);
  panel(ed - 0.01, eh - 0.03, 0, E.y0 + 0.025 + (eh - 0.03) / 2, ed / 2, Math.PI / 2, 0, pintu);
  const bp = sb(new THREE.Mesh(new THREE.BoxGeometry(tb * 0.8, eh - 0.03, tb * 0.8), alu));
  bp.position.set(0, E.y0 + 0.025 + (eh - 0.03) / 2, ed - 0.01); pintu.add(bp);
  const gag = sb(new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 12), alu));
  gag.position.set(0.01, E.y0 + 0.2, ed - 0.04); gag.rotation.y = Math.PI / 2; pintu.add(gag);

  // tulisan cat merah di kaca depan
  {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 92px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,240,200,0.95)'; ctx.strokeText('GORENGAN', 512, 66);
    ctx.fillStyle = 'rgba(200,24,18,0.95)'; ctx.fillText('GORENGAN', 512, 66);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const tulisan = new THREE.Mesh(new THREE.PlaneGeometry(ew * 0.8, ew * 0.1), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.5, depthWrite: false }));
    tulisan.position.set(ecx, E.y1 - 0.06, E.z1 + 0.002);
    tulisan.renderOrder = 4;
    g.add(tulisan);
  }

  // ---------- GORENGAN di dalam etalase ----------
  const mats = buatMaterialGorengan();
  out.mats = mats;
  const nampanMat = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 0.85, roughness: 0.3 });
  const kertasMat = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.9 });
  const nampan = (x0, x1) => {
    const n = sb(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.012, ed - 0.06), nampanMat));
    n.position.set((x0 + x1) / 2, E.y0 + 0.031, ecz); g.add(n);
    const k = sb(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.02, ed - 0.08), kertasMat), false, true);
    k.rotation.x = -Math.PI / 2; k.position.set((x0 + x1) / 2, E.y0 + 0.038, ecz); g.add(k);
  };
  nampan(-0.78, -0.47); nampan(-0.45, -0.15); nampan(-0.13, 0.2);
  const dasarY = E.y0 + 0.04;
  // pisang goreng
  for (let i = 0; i < 7; i++) {
    const m = buatPisang(mats, r);
    const lapis = i < 4 ? 0 : 1;
    m.position.set(-0.71 + (i % 4) * 0.055 + lapis * 0.03, dasarY + 0.018 + lapis * 0.028, ecz + (i % 2 ? 0.07 : -0.06) + (r() - 0.5) * 0.03);
    m.rotation.set((r() - 0.5) * 0.3, Math.PI / 2 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.3 + lapis * 0.2);
    g.add(m);
  }
  // tahu & bakwan
  for (let i = 0; i < 8; i++) {
    const m = i < 5 ? buatTahu(mats, r) : buatBakwan(mats, r);
    const lapis = i < 5 ? (i === 4 ? 1 : 0) : 1;
    const ix = i % 3, iz = Math.floor(i / 3) % 2;
    m.position.set(-0.4 + ix * 0.085 + (r() - 0.5) * 0.02, dasarY + 0.022 + lapis * 0.035, ecz - 0.06 + iz * 0.11);
    m.rotation.set((r() - 0.5) * 0.4, r() * Math.PI, (r() - 0.5) * 0.4);
    g.add(m);
  }
  // tempe tersusun miring bertumpuk
  for (let i = 0; i < 8; i++) {
    const m = buatTempe(mats);
    const row = Math.floor(i / 4), col = i % 4;
    m.position.set(-0.09 + col * 0.06, dasarY + 0.02 + col * 0.006 + row * 0.004, ecz - 0.075 + row * 0.12);
    m.rotation.set(0, Math.PI / 2 + (r() - 0.5) * 0.15, -0.25);
    g.add(m);
  }
  // tempe sasaran (yang akan dicuri) – diatur dari cerita
  const tempeCuri = buatTempe(mats);
  out.tempeAwal = new THREE.Vector3(0.15, dasarY + 0.035, ecz);
  tempeCuri.position.copy(out.tempeAwal);
  tempeCuri.rotation.set(0, 0, -0.35);
  scene.add(tempeCuri);
  out.tempeCuri = tempeCuri;

  // kartu harga di atas etalase
  const harga = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), new THREE.MeshStandardMaterial({ map: teksturHarga(), roughness: 0.8, side: THREE.DoubleSide }));
  harga.position.set(-0.3, E.y1 + 0.045, E.z1 - 0.03); harga.rotation.x = -0.15;
  g.add(harga);
  const penjepit = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: 0x222222 }));
  penjepit.position.set(-0.3, E.y1 + 0.006, E.z1 - 0.03); g.add(penjepit);

  // barang di ujung kanan meja: toples kerupuk & tumpukan kertas minyak & piring cabai
  // toples kerupuk di atas etalase
  const TX = -0.6, TZ = -0.14, TY = E.y1 + 0.008;
  const toples = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 24), kaca));
  toples.position.set(TX, TY + 0.1, TZ); toples.renderOrder = 2; g.add(toples);
  const tutup = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.025, 24), new THREE.MeshStandardMaterial({ color: 0xd02020, roughness: 0.4 })));
  tutup.position.set(TX, TY + 0.212, TZ); g.add(tutup);
  for (let i = 0; i < 6; i++) {
    const kr = new THREE.Mesh(benjol(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.4, 1), 0.01, 50, i), new THREE.MeshStandardMaterial({ color: 0xf6eccc, roughness: 0.7 }));
    kr.position.set(TX + (r() - 0.5) * 0.06, TY + 0.03 + i * 0.028, TZ + (r() - 0.5) * 0.06);
    kr.rotation.set(r(), r(), r()); g.add(kr);
  }
  const kertas = sb(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.2), new THREE.MeshStandardMaterial({ color: 0xc8b490, roughness: 0.9 })));
  kertas.position.set(-0.62, MEJA.atas + 0.006, 0.26); kertas.rotation.y = 0.2; g.add(kertas);
  const piring = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.015, 28), new THREE.MeshPhysicalMaterial({ color: 0xf8f8f4, roughness: 0.15, clearcoat: 1 })));
  piring.position.set(-0.3, MEJA.atas + 0.008, 0.25); g.add(piring);
  const cabaiMat = new THREE.MeshPhysicalMaterial({ color: 0x3a9a2a, roughness: 0.3, clearcoat: 0.8 });
  for (let i = 0; i < 9; i++) {
    const c = sb(new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.04, 4, 8), i % 4 === 0 ? new THREE.MeshPhysicalMaterial({ color: 0xc81a10, roughness: 0.3, clearcoat: 0.8 }) : cabaiMat));
    c.rotation.set(Math.PI / 2, 0, r() * Math.PI);
    c.position.set(-0.3 + (r() - 0.5) * 0.08, MEJA.atas + 0.022 + (i > 5 ? 0.01 : 0), 0.25 + (r() - 0.5) * 0.08);
    g.add(c);
  }

  // ---------- MEJA KOMPOR ----------
  const K = KOMPOR_MEJA;
  const mk = sb(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.035, 0.52), kayuMat));
  mk.position.set(K.x, K.tinggi - 0.0175, K.z); g.add(mk);
  for (const dx of [-0.43, 0.43]) for (const dz of [-0.22, 0.22]) {
    const k = sb(new THREE.Mesh(new THREE.BoxGeometry(0.045, K.tinggi - 0.035, 0.045), kakiMat));
    k.position.set(K.x + dx, (K.tinggi - 0.035) / 2, K.z + dz); g.add(k);
  }
  // kompor gas 2 tungku
  const baja = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.85, roughness: 0.28 });
  const hitam = new THREE.MeshStandardMaterial({ color: 0x18181a, metalness: 0.5, roughness: 0.5 });
  const badanK = sb(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.36), baja));
  badanK.position.set(K.x, K.tinggi + 0.045, K.z); g.add(badanK);
  const atasK = sb(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.34), hitam));
  atasK.position.set(K.x, K.tinggi + 0.093, K.z); g.add(atasK);
  for (const dx of [-0.16, 0.12]) {
    const tungku = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.02, 20), hitam));
    tungku.position.set(K.x + dx, K.tinggi + 0.105, K.z); g.add(tungku);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const kaki = sb(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.012), hitam));
      kaki.position.set(K.x + dx + Math.cos(a) * 0.08, K.tinggi + 0.11, K.z + Math.sin(a) * 0.08);
      kaki.rotation.y = -a; g.add(kaki);
    }
    const kenop = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14), hitam));
    kenop.rotation.x = Math.PI / 2; kenop.position.set(K.x + dx, K.tinggi + 0.045, K.z + 0.19); g.add(kenop);
  }
  // api biru di bawah wajan
  const apiMat = new THREE.MeshBasicMaterial({ color: 0x4a7cff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
  const api = new THREE.Group();
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.035, 6), apiMat);
    f.position.set(Math.cos(a) * 0.045, 0.0175, Math.sin(a) * 0.045);
    f.rotation.z = -Math.cos(a) * 0.4; f.rotation.x = Math.sin(a) * 0.4;
    api.add(f);
  }
  api.position.set(WAJAN_POS.x, K.tinggi + 0.115, WAJAN_POS.z);
  g.add(api);
  out.api = api;

  // WAJAN
  const prof = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const rr = 0.235 * Math.sin(u * Math.PI / 2 * 0.98);
    const y = 0.11 * (1 - Math.cos(u * Math.PI / 2 * 0.98));
    prof.push(new THREE.Vector2(rr + 0.001, y));
  }
  prof.push(new THREE.Vector2(0.245, 0.112));
  const wajanMat = new THREE.MeshStandardMaterial({ color: 0x2a2826, metalness: 0.75, roughness: 0.42, side: THREE.DoubleSide });
  const wajan = sb(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), wajanMat));
  wajan.position.copy(WAJAN_POS); g.add(wajan);
  for (const s of [-1, 1]) {
    const pg = sb(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), hitam));
    pg.position.set(WAJAN_POS.x + s * 0.26, WAJAN_POS.y + 0.1, WAJAN_POS.z);
    pg.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.add(pg);
  }
  // minyak goreng
  const minyak = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshPhysicalMaterial({ color: 0x9a6410, roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x2a1400 }));
  minyak.rotation.x = -Math.PI / 2; minyak.position.set(WAJAN_POS.x, WAJAN_POS.y + 0.075, WAJAN_POS.z);
  minyak.receiveShadow = true;
  g.add(minyak);
  // tempe yang sedang digoreng
  out.gorengWajan = [];
  for (let i = 0; i < 3; i++) {
    const m = buatTempe(mats);
    const a = i * 2.1;
    m.position.set(WAJAN_POS.x + Math.cos(a) * 0.08, WAJAN_POS.y + 0.077, WAJAN_POS.z + Math.sin(a) * 0.08);
    m.rotation.y = a;
    g.add(m);
    out.gorengWajan.push({ m, a, base: m.position.clone() });
  }
  // gelembung minyak
  out.gelembung = [];
  const gelMat = new THREE.MeshPhysicalMaterial({ color: 0xffe0a0, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.6, clearcoat: 1 });
  for (let i = 0; i < 18; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), gelMat);
    const a = r() * Math.PI * 2, d = 0.03 + r() * 0.14;
    b.position.set(WAJAN_POS.x + Math.cos(a) * d, WAJAN_POS.y + 0.077, WAJAN_POS.z + Math.sin(a) * d);
    g.add(b);
    out.gelembung.push({ b, fase: r(), laju: 2 + r() * 3 });
  }
  // tirisan (saringan kawat) di samping wajan dengan tempe matang
  const tir = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.05, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.4, wireframe: false, side: THREE.DoubleSide })));
  tir.position.set(K.x - 0.33, K.tinggi + 0.03, K.z + 0.1); g.add(tir);
  for (let i = 0; i < 3; i++) {
    const m = buatTempe(mats);
    m.position.set(K.x - 0.33 + (i - 1) * 0.03, K.tinggi + 0.04 + i * 0.012, K.z + 0.1);
    m.rotation.set(0.2, i, 0.15); g.add(m);
  }
  // baskom adonan
  const baskom = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.08, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8e8ee, metalness: 0.7, roughness: 0.25, side: THREE.DoubleSide })));
  baskom.position.set(K.x - 0.36, K.tinggi + 0.04, K.z - 0.13); g.add(baskom);
  const adonan = new THREE.Mesh(new THREE.CircleGeometry(0.105, 24), new THREE.MeshStandardMaterial({ color: 0xf0e0b8, roughness: 0.35 }));
  adonan.rotation.x = -Math.PI / 2; adonan.position.set(K.x - 0.36, K.tinggi + 0.065, K.z - 0.13); g.add(adonan);

  // tabung gas melon 3 kg
  const hijau = new THREE.MeshStandardMaterial({ color: 0x6fae2a, roughness: 0.4, metalness: 0.2 });
  const tab = new THREE.Group();
  const tb1 = sb(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.12, 8, 20), hijau)); tb1.position.y = 0.26; tab.add(tb1);
  const tb2 = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 20), hijau)); tb2.position.y = 0.035; tab.add(tb2);
  const ktup = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.05, 12), baja)); ktup.position.y = 0.475; tab.add(ktup);
  tab.position.set(K.x + 0.25, 0, K.z - 0.05);
  g.add(tab);
  const selang = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(K.x + 0.25, 0.5, K.z - 0.05), new THREE.Vector3(K.x + 0.45, 0.55, K.z - 0.1),
    new THREE.Vector3(K.x + 0.5, K.tinggi - 0.05, K.z - 0.15), new THREE.Vector3(K.x + 0.33, K.tinggi + 0.04, K.z - 0.12)]), 20, 0.008, 6), new THREE.MeshStandardMaterial({ color: 0xc02a1a, roughness: 0.5 }));
  g.add(selang);

  // motor parkir di samping warung (sisi kiri)
  return { group: g, ...out };
}
