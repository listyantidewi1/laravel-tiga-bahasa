// Lingkungan lengkap warung gorengan sore hari di pinggir jalan (kode 100% prosedural).
import * as THREE from 'three';
import { mulberry32 } from './math.js';
import {
  createWoodTextures,
  createAsphaltTextures,
  createTileTextures,
  createCeramicWallTexture,
  createTarpTexture,
  createGorenganTextures,
  createSignTexture,
  createPriceCardTexture,
  createBananaLeafTexture,
  createSunsetSkyTexture,
  createGlassStreakTexture,
} from './textures.js';

export const TABLE_Y = 0.84;
export const WOK_POS = new THREE.Vector3(0.84, TABLE_Y + 0.145, -0.06);
export const HERO_TEMPE_HOME = new THREE.Vector3(-0.22, TABLE_Y + 0.056, 0.06);

function createTempePiece(mat, scale = 1) {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.115, 0.022, 0.068, 2, 1, 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  // Lapisan tepung tipis bergelombang di tepi supaya terlihat renyah alami
  const batter = new THREE.Mesh(
    new THREE.BoxGeometry(0.124, 0.011, 0.075),
    mat
  );
  batter.position.y = -0.002;
  g.add(batter);

  g.scale.setScalar(scale);
  return g;
}

function createTahuPiece(mat, scale = 1) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.052, 0.062), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.scale.set(scale * (0.95 + Math.sin(scale * 7) * 0.08), scale, scale * 0.96);
  return mesh;
}

function createPisangPiece(mat, scale = 1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.075, 0.012, 0),
    new THREE.Vector3(-0.025, 0.022, 0.012),
    new THREE.Vector3(0.028, 0.02, 0.008),
    new THREE.Vector3(0.076, 0.006, -0.014),
  ]);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.019, 8, false), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.scale.set(scale, scale * 0.72, scale * 1.15);
  return mesh;
}

// Patung porselen putih Maneki-neko kecil di meja sebelah etalase (untuk lelucon pose pajangan!)
function createCeramicManekiNeko() {
  const g = new THREE.Group();
  const porcelain = new THREE.MeshPhysicalMaterial({
    color: '#f5f0e6',
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });
  const redMat = new THREE.MeshStandardMaterial({ color: '#c42b23', roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e6b83e', metalness: 0.72, roughness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1715', roughness: 0.3 });

  // Alas merah tipis
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.016, 20), redMat);
  base.position.y = 0.008;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Badan bulat
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 16), porcelain);
  body.scale.set(1, 1.18, 0.92);
  body.position.y = 0.076;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Kepala
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 16), porcelain);
  head.scale.set(1.06, 0.92, 0.94);
  head.position.y = 0.15;
  head.castShadow = true;
  g.add(head);

  // Telinga
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.032, 10), porcelain);
    ear.position.set(s * 0.031, 0.19, 0.004);
    ear.rotation.z = -s * 0.28;
    g.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.02, 8), redMat);
    inner.position.set(s * 0.031, 0.188, 0.011);
    inner.rotation.z = -s * 0.28;
    g.add(inner);
  }

  // Kalung merah & lonceng emas
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.006, 8, 20), redMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.114;
  g.add(collar);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 10), goldMat);
  bell.position.set(0, 0.106, 0.041);
  g.add(bell);

  // Koin koban emas di dada
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.006, 14), goldMat);
  coin.rotation.x = Math.PI / 2;
  coin.scale.set(0.85, 1, 1.25);
  coin.position.set(-0.012, 0.072, 0.048);
  g.add(coin);

  // Cakar kiri turun
  const leftPaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 6, 10), porcelain);
  leftPaw.position.set(0.038, 0.088, 0.028);
  leftPaw.rotation.x = 0.45;
  leftPaw.rotation.z = 0.35;
  g.add(leftPaw);

  // Cakar kanan terangkat khas Maneki-neko (sisi -X dari sudut pandang kamera depan = kanan kucing!)
  const rightPaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.056, 6, 10), porcelain);
  rightPaw.position.set(-0.046, 0.148, 0.026);
  rightPaw.rotation.x = 0.22;
  rightPaw.rotation.z = 0.12;
  rightPaw.castShadow = true;
  g.add(rightPaw);

  // Mata melengkung manis, hidung merah kecil
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0022, 6, 12, Math.PI), darkMat);
    eye.position.set(s * 0.018, 0.156, 0.041);
    eye.rotation.z = 0.0;
    g.add(eye);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), redMat);
  nose.position.set(0, 0.145, 0.045);
  g.add(nose);

  // Kaki depan mungil
  for (const s of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), porcelain);
    foot.scale.set(0.95, 0.65, 1.35);
    foot.position.set(s * 0.026, 0.022, 0.035);
    g.add(foot);
  }

  return g;
}

export function createStallAndWorld(scene) {
  const rng = mulberry32(2026);

  // Tekstur prosedural
  const woodTable = createWoodTextures('table', 1, 1);
  const woodDark = createWoodTextures('dark', 1, 1);
  const woodLight = createWoodTextures('light', 1, 1);
  const asphalt = createAsphaltTextures(9, 2.5);
  const tiles = createTileTextures(12, 3.6);
  const wallTile = createCeramicWallTexture(4, 1);
  const tarpTex = createTarpTexture(1, 1);
  const gorTex = createGorenganTextures();
  const leafTex = createBananaLeafTexture();
  const glassStreak = createGlassStreakTexture();

  // Material PBR utama
  const tableTopMat = new THREE.MeshStandardMaterial({
    map: woodTable.map,
    bumpMap: woodTable.bumpMap,
    bumpScale: 0.012,
    roughness: 0.64,
    metalness: 0.04,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: woodDark.map,
    bumpMap: woodDark.bumpMap,
    bumpScale: 0.014,
    roughness: 0.78,
    metalness: 0.04,
  });
  const lightWoodMat = new THREE.MeshStandardMaterial({
    map: woodLight.map,
    bumpMap: woodLight.bumpMap,
    bumpScale: 0.01,
    roughness: 0.72,
    metalness: 0.02,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: '#c9ced2',
    metalness: 0.85,
    roughness: 0.28,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#201e1c',
    metalness: 0.55,
    roughness: 0.42,
  });
  const tempeMat = new THREE.MeshStandardMaterial({
    map: gorTex.tempe.map,
    bumpMap: gorTex.tempe.bumpMap,
    bumpScale: 0.014,
    roughness: 0.72,
    metalness: 0.02,
  });
  const tahuMat = new THREE.MeshStandardMaterial({
    map: gorTex.tahu.map,
    bumpMap: gorTex.tahu.bumpMap,
    bumpScale: 0.012,
    roughness: 0.75,
    metalness: 0.02,
  });
  const pisangMat = new THREE.MeshStandardMaterial({
    map: gorTex.pisang.map,
    bumpMap: gorTex.pisang.bumpMap,
    bumpScale: 0.01,
    roughness: 0.62,
    metalness: 0.04,
  });

  // === LANGIT SORE KEEMASAN ===
  const skyTex = createSunsetSkyTexture();
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(58, 32, 20),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  skyDome.position.set(0, -1, 0);
  scene.add(skyDome);

  // === LANTAI: TROTOAR & JALAN ASPAL ===
  const world = new THREE.Group();
  scene.add(world);

  // Trotoar keramik / konblok
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.2, 6.4),
    new THREE.MeshStandardMaterial({
      map: tiles.map,
      bumpMap: tiles.bumpMap,
      bumpScale: 0.015,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  sidewalk.position.set(0, -0.1, -1.5);
  sidewalk.receiveShadow = true;
  world.add(sidewalk);

  // Kanstin pinggir trotoar
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.14, 0.18),
    new THREE.MeshStandardMaterial({ color: '#9c9387', roughness: 0.92 })
  );
  curb.position.set(0, -0.06, 1.72);
  curb.receiveShadow = true;
  world.add(curb);
  // Aksen cat hitam-putih tipis di kanstin khas jalan Indonesia
  for (let i = -9; i <= 9; i++) {
    const paint = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.142, 0.185),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#dbd3c2' : '#2d2b2a', roughness: 0.9 })
    );
    paint.position.set(i * 1.15, -0.06, 1.722);
    paint.receiveShadow = true;
    world.add(paint);
  }

  // Jalan aspal depan
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 16),
    new THREE.MeshStandardMaterial({
      map: asphalt.map,
      bumpMap: asphalt.bumpMap,
      bumpScale: 0.02,
      roughness: 0.9,
      metalness: 0.05,
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.11, 9.75);
  road.receiveShadow = true;
  world.add(road);

  // Marka jalan putus-putus kuning pudar
  for (let i = -7; i <= 7; i++) {
    const mark = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 0.12),
      new THREE.MeshStandardMaterial({ color: '#d8b457', roughness: 0.88 })
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(i * 2.8, -0.105, 4.1);
    mark.receiveShadow = true;
    world.add(mark);
  }

  // Jalan gang/pelataran belakang
  const backGround = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 26),
    new THREE.MeshStandardMaterial({ color: '#61584d', roughness: 0.96 })
  );
  backGround.rotation.x = -Math.PI / 2;
  backGround.position.set(0, -0.12, -16.5);
  backGround.receiveShadow = true;
  world.add(backGround);

  // === LATAR JALAN SORE (RUMAH, POHON, TIANG LISTRIK, LAMPU JALAN) ===
  // Dinding toko/ruko keramik rendah sebagian di sisi kiri-belakang
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.55, 0.3),
    new THREE.MeshStandardMaterial({ color: '#c4b196', roughness: 0.92 })
  );
  leftWall.position.set(-4.35, 1.275, -2.95);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  world.add(leftWall);

  const leftWallTile = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.95),
    new THREE.MeshStandardMaterial({ map: wallTile, roughness: 0.45 })
  );
  leftWallTile.position.set(-4.35, 0.55, -2.79);
  leftWallTile.receiveShadow = true;
  world.add(leftWallTile);

  // Pintu rolling door pudar di toko sebelah
  const shutter = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.05, 0.08),
    new THREE.MeshStandardMaterial({ color: '#586e75', roughness: 0.65, metalness: 0.3 })
  );
  shutter.position.set(-4.4, 1.025, -2.77);
  world.add(shutter);

  // Deretan rumah/ruko jauh (siluet hangat senja)
  const houseSpecs = [
    { x: -9.5, z: -8.5, w: 4.5, h: 4.2, c: '#a6876f', r: '#7a412d' },
    { x: -5.4, z: -10.8, w: 4.0, h: 3.4, c: '#bfa586', r: '#6c3927' },
    { x: 5.2, z: -9.2, w: 4.8, h: 3.9, c: '#a8947f', r: '#6d3c2b' },
    { x: 9.8, z: -8.2, w: 4.4, h: 4.6, c: '#96806f', r: '#593224' },
    { x: 1.0, z: -13.5, w: 5.6, h: 3.2, c: '#b89678', r: '#733f2a' },
  ];
  for (const hs of houseSpecs) {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(hs.w, hs.h, 3.2),
      new THREE.MeshStandardMaterial({ color: hs.c, roughness: 0.92 })
    );
    body.position.set(hs.x, hs.h / 2 - 0.1, hs.z);
    body.receiveShadow = true;
    world.add(body);

    // Atap genteng miring sederhana
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(hs.w * 0.78, 1.4, 4),
      new THREE.MeshStandardMaterial({ color: hs.r, roughness: 0.85 })
    );
    roof.position.set(hs.x, hs.h + 0.55, hs.z);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 0.85, 0.72);
    world.add(roof);

    // Jendela hangat menyala sore
    const winMat = new THREE.MeshStandardMaterial({
      color: '#ffcf82',
      emissive: '#d87d2a',
      emissiveIntensity: 0.45,
      roughness: 0.4,
    });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), winMat);
    win.position.set(hs.x - 0.8, 1.9, hs.z + 1.62);
    world.add(win);
  }

  // Pohon tropis di latar belakang
  const addTree = (x, z, scale = 1) => {
    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 2.6 * scale, 8),
      new THREE.MeshStandardMaterial({ color: '#4d3a2c', roughness: 0.95 })
    );
    trunk.position.y = 1.3 * scale;
    trunk.castShadow = true;
    tg.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: '#39522d', roughness: 0.92 });
    const leafWarmMat = new THREE.MeshStandardMaterial({ color: '#4e6332', roughness: 0.9 });
    for (let i = 0; i < 6; i++) {
      const r = (0.7 + rng() * 0.45) * scale;
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        i % 2 === 0 ? leafMat : leafWarmMat
      );
      const ang = (i / 6) * Math.PI * 2;
      puff.position.set(
        Math.cos(ang) * 0.55 * scale,
        (2.65 + (i % 3) * 0.35) * scale,
        Math.sin(ang) * 0.5 * scale
      );
      puff.castShadow = true;
      tg.add(puff);
    }
    tg.position.set(x, -0.1, z);
    world.add(tg);
  };
  addTree(-3.2, -5.2, 1.15);
  addTree(3.6, -5.8, 1.3);
  addTree(7.4, -4.6, 1.05);

  // Tiang listrik & kabel melengkung
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.115, 6.8, 10),
    new THREE.MeshStandardMaterial({ color: '#6b6863', roughness: 0.88 })
  );
  pole.position.set(-2.95, 3.3, -2.05);
  pole.castShadow = true;
  world.add(pole);

  const wireMat = new THREE.MeshBasicMaterial({ color: '#1b1817' });
  for (let w = 0; w < 2; w++) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-8.5, 5.8 + w * 0.35, -2.5),
      new THREE.Vector3(-2.95, 5.1 + w * 0.3, -2.05),
      new THREE.Vector3(6.8, 5.9 + w * 0.35, -2.3)
    );
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.012, 4, false), wireMat));
  }

  // Lampu jalan hangat di kanan trotoar
  const lampPost = new THREE.Group();
  lampPost.position.set(2.45, 0, -1.55);
  const lpShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.065, 3.9, 10),
    new THREE.MeshStandardMaterial({ color: '#3b4042', metalness: 0.55, roughness: 0.45 })
  );
  lpShaft.position.y = 1.95;
  lpShaft.castShadow = true;
  lampPost.add(lpShaft);
  const lpArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.055, 0.055),
    new THREE.MeshStandardMaterial({ color: '#3b4042', metalness: 0.55, roughness: 0.45 })
  );
  lpArm.position.set(-0.34, 3.88, 0.15);
  lpArm.rotation.y = -0.35;
  lampPost.add(lpArm);
  const lpBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 12),
    new THREE.MeshStandardMaterial({
      color: '#fff1c4',
      emissive: '#ffbe55',
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  lpBulb.position.set(-0.62, 3.8, 0.28);
  lampPost.add(lpBulb);
  world.add(lampPost);

  // Pot tanaman di samping warung
  const potGroup = new THREE.Group();
  potGroup.position.set(-1.68, 0, 0.18);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.13, 0.3, 14),
    new THREE.MeshStandardMaterial({ color: '#9f4e32', roughness: 0.85 })
  );
  pot.position.y = 0.15;
  pot.castShadow = true;
  potGroup.add(pot);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.34, 6),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#3f712d' : '#538237', roughness: 0.78 })
    );
    leaf.position.set(Math.cos(a) * 0.07, 0.39, Math.sin(a) * 0.07);
    leaf.rotation.z = -Math.cos(a) * 0.55;
    leaf.rotation.x = Math.sin(a) * 0.55;
    leaf.castShadow = true;
    potGroup.add(leaf);
  }
  world.add(potGroup);

  // Dua bangku plastik biru/merah khas warung kaki lima
  const addStool = (x, z, color) => {
    const sg = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.32), mat);
    top.position.y = 0.45;
    top.castShadow = true;
    top.receiveShadow = true;
    sg.add(top);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.46, 8), mat);
        leg.position.set(sx * 0.12, 0.22, sz * 0.12);
        leg.rotation.z = -sx * 0.08;
        leg.rotation.x = sz * 0.08;
        leg.castShadow = true;
        sg.add(leg);
      }
    }
    sg.position.set(x, 0, z);
    sg.rotation.y = (rng() - 0.5) * 0.45;
    world.add(sg);
  };
  addStool(-1.02, 1.08, '#2b6fb3');
  addStool(0.95, 1.24, '#c43a31');

  // === GEROBAK / MEJA WARUNG GORENGAN ===
  const stall = new THREE.Group();
  world.add(stall);

  // Permukaan meja kayu utama (tebal 0.055m, sisi atas tepat di TABLE_Y = 0.84)
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.56, 0.055, 0.88),
    tableTopMat
  );
  tableTop.position.set(0, TABLE_Y - 0.0275, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  stall.add(tableTop);

  // Lis kayu pinggir meja depan
  const apronFront = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.095, 0.04), darkWoodMat);
  apronFront.position.set(0, TABLE_Y - 0.098, 0.39);
  apronFront.castShadow = true;
  stall.add(apronFront);
  const apronBack = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.095, 0.04), darkWoodMat);
  apronBack.position.set(0, TABLE_Y - 0.098, -0.39);
  stall.add(apronBack);

  // 4 kaki meja kayu kokoh (bagian bawah terbuka agar kucing jelas mengendap dari bawah!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.085, TABLE_Y - 0.04, 0.085), darkWoodMat);
      leg.position.set(sx * 1.16, (TABLE_Y - 0.04) / 2, sz * 0.35);
      leg.castShadow = true;
      leg.receiveShadow = true;
      stall.add(leg);
    }
  }

  // Palang kayu bawah kiri & kanan + rak bawah tipis untuk tabung gas LPG 3kg
  const crossLeft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.72), darkWoodMat);
  crossLeft.position.set(-1.16, 0.22, 0);
  stall.add(crossLeft);
  const crossRight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.72), darkWoodMat);
  crossRight.position.set(1.16, 0.22, 0);
  stall.add(crossRight);
  // Rak bawah kanan khusus tabung gas LPG 3kg (kiri-tengah terbuka luas untuk kucing mengendap!)
  const lowShelf = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.03, 0.62), lightWoodMat);
  lowShelf.position.set(0.80, 0.14, -0.04);
  lowShelf.receiveShadow = true;
  stall.add(lowShelf);

  // Kain taplak / alas minyak tipis di sebagian sisi kiri depan
  // Tabung gas LPG 3kg ("gas melon") hijau khas Indonesia di rak bawah kanan!
  const lpg = new THREE.Group();
  lpg.position.set(0.84, 0.155, -0.08);
  const lpgMat = new THREE.MeshStandardMaterial({ color: '#7cc06e', roughness: 0.36, metalness: 0.25 });
  const lpgBody = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.24, 18), lpgMat);
  lpgBody.position.y = 0.16;
  lpgBody.castShadow = true;
  lpg.add(lpgBody);
  const lpgDome = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 12), lpgMat);
  lpgDome.scale.set(1, 0.62, 1);
  lpgDome.position.y = 0.28;
  lpg.add(lpgDome);
  const lpgBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.045, 18), lpgMat);
  lpgBase.position.y = 0.022;
  lpg.add(lpgBase);
  const lpgNeck = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 16), lpgMat);
  lpgNeck.rotation.x = Math.PI / 2;
  lpgNeck.position.y = 0.38;
  lpg.add(lpgNeck);
  const lpgRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.134, 0.008, 6, 20),
    new THREE.MeshStandardMaterial({ color: '#c43124', roughness: 0.5 })
  );
  lpgRing.rotation.x = Math.PI / 2;
  lpgRing.position.y = 0.28;
  lpg.add(lpgRing);
  // Selang gas hitam melengkung ke kompor
  const hoseCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.84, 0.53, -0.08),
    new THREE.Vector3(1.06, 0.72, -0.34),
    new THREE.Vector3(0.86, 0.88, -0.26)
  );
  stall.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.011, 6, false), ironMat));
  stall.add(lpg);

  // Tiang kayu penyangga terpal di empat sudut belakang & depan (tinggi agar tidak halangi kamera)
  for (const sx of [-1.22, 1.22]) {
    const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 2.28, 10), darkWoodMat);
    postF.position.set(sx, 1.14, 0.38);
    postF.castShadow = true;
    stall.add(postF);
    const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 2.52, 10), darkWoodMat);
    postB.position.set(sx, 1.26, -0.4);
    postB.castShadow = true;
    stall.add(postB);
  }

  // Atap terpal biru-putih bergaris miring ke depan
  const awningGroup = new THREE.Group();
  awningGroup.position.set(0, 2.38, -0.02);
  awningGroup.rotation.x = 0.22;
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.03, 1.68),
    new THREE.MeshStandardMaterial({ map: tarpTex, roughness: 0.72 })
  );
  awning.castShadow = true;
  awning.receiveShadow = true;
  awningGroup.add(awning);
  // Rumbai depan terpal
  const valance = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.14, 0.02),
    new THREE.MeshStandardMaterial({ map: tarpTex, roughness: 0.75 })
  );
  valance.position.set(0, -0.08, 0.84);
  awningGroup.add(valance);
  stall.add(awningGroup);

  // Papan nama "WARUNG BU SARI" jelas terbaca penuh di bawah rumbai terpal!
  const signTex = createSignTexture('WARUNG BU SARI', 'TEMPE  •  TAHU  •  PISANG GORENG');
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.44, 0.04),
    [
      darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat,
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55 }),
      darkWoodMat,
    ]
  );
  signBoard.position.set(0, 1.90, 0.60);
  signBoard.castShadow = true;
  stall.add(signBoard);

  // Untaian bohlam kuning hangat kecil di bawah tepi depan terpal
  const stringBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff2c2',
    emissive: '#ffb84d',
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  for (let i = -3; i <= 3; i++) {
    const sb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), stringBulbMat);
    const sx = i * 0.4;
    sb.position.set(sx, 2.18 - Math.abs(i) * 0.008 - Math.cos(i * 0.5) * 0.015, 0.72);
    stall.add(sb);
  }

  // Bohlam kuning gantung hangat di bawah terpal
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.38, 6), ironMat);
  cord.position.set(-0.08, 2.18, 0.08);
  stall.add(cord);
  const bulbShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.08, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: '#2b4d3e', roughness: 0.45, metalness: 0.4, side: THREE.DoubleSide })
  );
  bulbShade.position.set(-0.08, 1.99, 0.08);
  stall.add(bulbShade);
  const bulbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 14, 12),
    new THREE.MeshStandardMaterial({
      color: '#fff4cf',
      emissive: '#ffb84d',
      emissiveIntensity: 2.0,
      roughness: 0.2,
    })
  );
  bulbMesh.position.set(-0.08, 1.93, 0.08);
  stall.add(bulbMesh);

  // === ETALASE KACA TEMBUS PANDANG (SISI KIRI MEJA, PINTU KANAN TERBUKA!) ===
  const etalase = new THREE.Group();
  // Lebar 0.96m (x: -1.08 .. -0.12), tinggi 0.54m (y: 0.84 .. 1.38), dalam 0.52m (z: -0.26 .. +0.26)
  const eW = 0.96, eH = 0.54, eD = 0.52;
  const eX = -0.60, eZ = 0.0;
  etalase.position.set(eX, TABLE_Y, eZ);
  stall.add(etalase);

  // Alas kayu tipis etalase
  const eBase = new THREE.Mesh(new THREE.BoxGeometry(eW, 0.024, eD), lightWoodMat);
  eBase.position.y = 0.012;
  eBase.receiveShadow = true;
  eBase.castShadow = true;
  etalase.add(eBase);

  // Rangka aluminium tipis (corner posts + rails)
  const addBar = (w, h, d, x, y, z) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), aluminumMat);
    bar.position.set(x, y, z);
    bar.castShadow = true;
    etalase.add(bar);
  };
  const t = 0.018;
  // 4 tiang sudut
  addBar(t, eH, t, -eW / 2, eH / 2, -eD / 2);
  addBar(t, eH, t, -eW / 2, eH / 2, eD / 2);
  addBar(t, eH, t, eW / 2, eH / 2, -eD / 2);
  addBar(t, eH, t, eW / 2, eH / 2, eD / 2);
  // Rel atas
  addBar(eW + t, t, t, 0, eH, -eD / 2);
  addBar(eW + t, t, t, 0, eH, eD / 2);
  addBar(t, t, eD, -eW / 2, eH, 0);
  addBar(t, t, eD, eW / 2, eH, 0);
  // Rel bawah
  addBar(eW + t, t, t, 0, 0.012, -eD / 2);
  addBar(eW + t, t, t, 0, 0.012, eD / 2);
  addBar(t, t, eD, -eW / 2, 0.012, 0);
  addBar(t, t, eD, eW / 2, 0.012, 0);
  // Rak penyangga tengah
  addBar(eW - 0.02, 0.012, 0.012, 0, 0.285, -eD / 2 + 0.02);
  addBar(eW - 0.02, 0.012, 0.012, 0, 0.285, eD / 2 - 0.02);

  // Material kaca realistis & cepat di SwiftShader (tanpa transmission pass ganda)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#d8eef2',
    transparent: true,
    opacity: 0.20,
    roughness: 0.05,
    metalness: 0.08,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const streakMat = new THREE.MeshBasicMaterial({
    map: glassStreak,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Panel kaca depan
  const gFront = new THREE.Mesh(new THREE.PlaneGeometry(eW - 0.01, eH - 0.02), glassMat);
  gFront.position.set(0, eH / 2, eD / 2);
  etalase.add(gFront);
  const gFrontStreak = new THREE.Mesh(new THREE.PlaneGeometry(eW - 0.02, eH - 0.03), streakMat);
  gFrontStreak.position.set(0, eH / 2, eD / 2 + 0.002);
  etalase.add(gFrontStreak);

  // Panel kaca belakang
  const gBack = new THREE.Mesh(new THREE.PlaneGeometry(eW - 0.01, eH - 0.02), glassMat);
  gBack.position.set(0, eH / 2, -eD / 2);
  etalase.add(gBack);

  // Panel kaca atas
  const gTop = new THREE.Mesh(new THREE.PlaneGeometry(eW - 0.01, eD - 0.01), glassMat);
  gTop.rotation.x = -Math.PI / 2;
  gTop.position.set(0, eH, 0);
  etalase.add(gTop);

  // Panel kaca kiri penuh
  const gLeft = new THREE.Mesh(new THREE.PlaneGeometry(eD - 0.01, eH - 0.02), glassMat);
  gLeft.rotation.y = Math.PI / 2;
  gLeft.position.set(-eW / 2, eH / 2, 0);
  etalase.add(gLeft);

  // Panel kaca kanan GESER (digeser penuh ke belakang sehingga bagian depan TERBUKA lebar!)
  const gRightDoor = new THREE.Mesh(new THREE.PlaneGeometry(eD * 0.30, eH - 0.04), glassMat);
  gRightDoor.rotation.y = Math.PI / 2;
  gRightDoor.position.set(eW / 2 - 0.006, eH / 2, -eD * 0.34);
  etalase.add(gRightDoor);
  // Pegangan pintu geser kecil di tepi depan panel
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.09, 0.014), aluminumMat);
  doorHandle.position.set(eW / 2 + 0.006, eH * 0.46, -eD * 0.20);
  etalase.add(doorHandle);

  // Rak tengah kaca/aluminium
  const midShelf = new THREE.Mesh(
    new THREE.BoxGeometry(eW - 0.06, 0.012, eD - 0.08),
    aluminumMat
  );
  midShelf.position.set(0, 0.285, 0);
  midShelf.receiveShadow = true;
  etalase.add(midShelf);

  // === ISI ETALASE: NAMPAN DAUN PISANG + TEMPE, TAHU, PISANG GORENG ===
  const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.62 });
  const trayBottom = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.016, 0.42), aluminumMat);
  trayBottom.position.set(0, 0.032, 0);
  trayBottom.receiveShadow = true;
  etalase.add(trayBottom);
  const leafBottom = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.39), leafMat);
  leafBottom.rotation.x = -Math.PI / 2;
  leafBottom.position.set(0, 0.042, 0);
  leafBottom.receiveShadow = true;
  etalase.add(leafBottom);

  const trayTop = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.014, 0.36), aluminumMat);
  trayTop.position.set(0, 0.30, 0);
  etalase.add(trayTop);
  const leafTop = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.33), leafMat);
  leafTop.rotation.x = -Math.PI / 2;
  leafTop.position.set(0, 0.309, 0);
  etalase.add(leafTop);

  // Tumpukan TEMPE GORENG di rak bawah kanan-tengah
  const tempeSpots = [
    [-0.08, 0.056, -0.05, 0.1],
    [0.06, 0.056, -0.08, -0.18],
    [0.20, 0.056, -0.07, 0.06],
    [0.02, 0.056, 0.08, 0.25],
    [0.16, 0.056, 0.06, -0.12],
    [0.29, 0.056, -0.02, 0.35],
    [0.09, 0.079, -0.01, -0.35],
    [0.22, 0.079, 0.02, 0.15],
  ];
  for (const [x, y, z, ry] of tempeSpots) {
    const tPiece = createTempePiece(tempeMat, 1.0);
    tPiece.position.set(x, y, z);
    tPiece.rotation.y = ry;
    etalase.add(tPiece);
  }

  // Tumpukan TAHU GORENG di rak bawah kiri
  const tahuSpots = [
    [-0.33, 0.068, -0.09], [-0.25, 0.068, -0.08], [-0.17, 0.068, -0.11],
    [-0.32, 0.068, 0.03], [-0.24, 0.068, 0.04], [-0.16, 0.068, 0.07],
    [-0.29, 0.118, -0.03], [-0.21, 0.118, -0.01],
  ];
  for (let i = 0; i < tahuSpots.length; i++) {
    const [x, y, z] = tahuSpots[i];
    const tp = createTahuPiece(tahuMat, 1 + (i % 3) * 0.04);
    tp.position.set(x, y, z);
    tp.rotation.y = i * 0.45;
    etalase.add(tp);
  }

  // Kipas PISANG GORENG di rak atas
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 6; i++) {
      const pp = createPisangPiece(pisangMat, 1.0 + (i % 2) * 0.05);
      pp.position.set(-0.28 + i * 0.115, 0.328 + row * 0.022, row === 0 ? -0.05 : 0.07);
      pp.rotation.y = 0.25 - i * 0.07 + row * 0.15;
      etalase.add(pp);
    }
  }

  // Label harga kecil "Rp 2.000 / TEMPE" di atas etalase depan
  const priceStand = new THREE.Group();
  const priceCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.135, 0.012),
    [
      lightWoodMat, lightWoodMat, lightWoodMat, lightWoodMat,
      new THREE.MeshStandardMaterial({ map: createPriceCardTexture('Rp 2.000', 'TEMPE'), roughness: 0.6 }),
      lightWoodMat,
    ]
  );
  priceCard.position.set(0, 0.075, 0);
  priceCard.rotation.x = -0.18;
  priceStand.add(priceCard);
  priceStand.position.set(-0.24, TABLE_Y + eH + 0.005, 0.21);
  stall.add(priceStand);

  // Penjepit gorengan (stainless tongs) bersandar di sisi etalase atas
  const tongs = new THREE.Group();
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.006, 0.22), aluminumMat);
    arm.position.set(s * 0.015, 0, 0);
    arm.rotation.y = -s * 0.08;
    tongs.add(arm);
  }
  tongs.position.set(-0.88, TABLE_Y + eH + 0.015, 0.12);
  tongs.rotation.y = 0.55;
  stall.add(tongs);

  // === HERO TEMPE (yang dicuri kucing, jatuh, memantul, lalu hilang ke pipi!) ===
  const heroTempe = createTempePiece(tempeMat, 1.24);
  heroTempe.position.copy(HERO_TEMPE_HOME);
  scene.add(heroTempe);

  // === PATUNG MANEKI-NEKO PUTIH KECIL DI MEJA (sebelah kanan depan etalase) ===
  const ceramicCat = createCeramicManekiNeko();
  ceramicCat.position.set(-0.18, TABLE_Y, 0.34);
  ceramicCat.rotation.y = 0.18;
  stall.add(ceramicCat);

  // === MANGKUK CABE RAWIT HIJAU & TOPLES KERUPUK (pemanis autentik warung) ===
  const chiliBowl = new THREE.Group();
  chiliBowl.position.set(-1.14, TABLE_Y, 0.32);
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.048, 0.045, 16),
    new THREE.MeshStandardMaterial({ color: '#e8e2d5', roughness: 0.25 })
  );
  bowl.position.y = 0.022;
  bowl.castShadow = true;
  chiliBowl.add(bowl);
  const chiliMat = new THREE.MeshStandardMaterial({ color: '#3b8c28', roughness: 0.35 });
  for (let i = 0; i < 8; i++) {
    const ch = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.032, 4, 6), chiliMat);
    ch.position.set((rng() - 0.5) * 0.06, 0.044 + rng() * 0.012, (rng() - 0.5) * 0.06);
    ch.rotation.set(Math.PI / 2 + (rng() - 0.5) * 0.4, rng() * Math.PI, 0);
    chiliBowl.add(ch);
  }
  stall.add(chiliBowl);

  // Toples kerupuk kecil di sudut kiri belakang meja
  const jar = new THREE.Group();
  jar.position.set(-1.14, TABLE_Y, -0.26);
  const jarLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.078, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: '#2b73b8', roughness: 0.4 })
  );
  jarLid.position.y = 0.23;
  jar.add(jarLid);
  const jarBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.076, 0.076, 0.22, 14),
    new THREE.MeshPhysicalMaterial({ color: '#eef7f8', transparent: true, opacity: 0.32, roughness: 0.08, clearcoat: 1 })
  );
  jarBody.position.y = 0.11;
  jar.add(jarBody);
  const kerupukMat = new THREE.MeshStandardMaterial({ color: '#f2ead2', roughness: 0.85 });
  for (let k = 0; k < 4; k++) {
    const kr = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.018, 12), kerupukMat);
    kr.position.set((rng() - 0.5) * 0.018, 0.045 + k * 0.036, (rng() - 0.5) * 0.018);
    kr.rotation.set((rng() - 0.5) * 0.45, rng(), (rng() - 0.5) * 0.35);
    jar.add(kr);
  }
  stall.add(jar);

  // === KOMPOR GAS & WAJAN PENGGORENGAN (SISI KANAN MEJA) ===
  const stove = new THREE.Group();
  stove.position.set(0.84, TABLE_Y, -0.06);
  stall.add(stove);

  const stoveBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.085, 0.38),
    new THREE.MeshStandardMaterial({ color: '#474c52', metalness: 0.65, roughness: 0.36 })
  );
  stoveBody.position.y = 0.042;
  stoveBody.castShadow = true;
  stoveBody.receiveShadow = true;
  stove.add(stoveBody);

  // Kenop kompor di depan
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.024, 0.022, 12),
    ironMat
  );
  knob.rotation.x = Math.PI / 2;
  knob.position.set(-0.11, 0.042, 0.195);
  stove.add(knob);

  // Tungku besi & api biru menyala
  const grateRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.011, 8, 20),
    ironMat
  );
  grateRing.rotation.x = Math.PI / 2;
  grateRing.position.y = 0.105;
  stove.add(grateRing);
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.032, 0.14), ironMat);
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    fin.position.set(Math.cos(a) * 0.09, 0.098, Math.sin(a) * 0.09);
    fin.rotation.y = -a + Math.PI / 2;
    stove.add(fin);
  }

  // Api biru kompor (group dianimasikan berkedip oleh effects.js)
  const flameGroup = new THREE.Group();
  flameGroup.position.y = 0.096;
  const blueFlameMat = new THREE.MeshBasicMaterial({
    color: '#3bb7ff',
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.042, 6), blueFlameMat);
    fl.position.set(Math.cos(a) * 0.072, 0.018, Math.sin(a) * 0.072);
    fl.rotation.z = -Math.cos(a) * 0.3;
    fl.rotation.x = Math.sin(a) * 0.3;
    flameGroup.add(fl);
  }
  stove.add(flameGroup);

  // Wajan besi hitam cekung (LatheGeometry)
  const wokPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.08, 0.008),
    new THREE.Vector2(0.16, 0.034),
    new THREE.Vector2(0.225, 0.078),
    new THREE.Vector2(0.26, 0.118),
    new THREE.Vector2(0.245, 0.118),
    new THREE.Vector2(0.21, 0.078),
    new THREE.Vector2(0.145, 0.038),
    new THREE.Vector2(0.07, 0.018),
    new THREE.Vector2(0.0, 0.014),
  ];
  const wok = new THREE.Mesh(new THREE.LatheGeometry(wokPts, 28), ironMat);
  wok.position.y = 0.105;
  wok.castShadow = true;
  wok.receiveShadow = true;
  stove.add(wok);

  // Dua telinga pegangan wajan
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 8, 14, Math.PI), ironMat);
    ear.position.set(s * 0.258, 0.218, 0);
    ear.rotation.z = -s * Math.PI * 0.42;
    stove.add(ear);
  }

  // Minyak panas keemasan berkilau di dalam wajan
  const oilMat = new THREE.MeshPhysicalMaterial({
    color: '#c9881d',
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.9,
  });
  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.188, 24), oilMat);
  oil.rotation.x = -Math.PI / 2;
  oil.position.y = 0.168;
  stove.add(oil);

  // Beberapa tempe yang sedang digoreng di dalam minyak (gerak pelan deterministik!)
  const fryingPieces = [];
  for (let i = 0; i < 4; i++) {
    const fp = createTempePiece(tempeMat, 0.85);
    const a = (i / 4) * Math.PI * 2 + 0.4;
    fp.position.set(Math.cos(a) * 0.082, 0.174, Math.sin(a) * 0.072);
    fp.rotation.y = a + 0.6;
    stove.add(fp);
    fryingPieces.push(fp);
  }

  return {
    world,
    stall,
    heroTempe,
    ceramicCat,
    flameGroup,
    fryingPieces,
    oil,
    bulbMesh,
    awningGroup,
    signBoard,
  };
}
