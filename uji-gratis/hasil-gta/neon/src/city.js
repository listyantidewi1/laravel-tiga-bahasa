// Pembangun kota prosedural: jalan kisi 4x4 blok, trotoar, gedung beragam,
// taman kota, lampu jalan, dan sistem lampu lalu lintas.
import * as THREE from 'three';
import {
  GRID_BLOCKS,
  ROAD_WIDTH,
  SIDEWALK_WIDTH,
  SIDEWALK_HEIGHT,
  BLOCK_SIZE,
  CELL_PITCH,
  ROAD_COORDS,
  CITY_OUTER_ROAD,
  PARK_BLOCK,
  BUILDING_PALETTES,
  createRng,
} from './config.js';
import {
  createRoadSegmentTexture,
  createIntersectionTexture,
  createSidewalkTexture,
  createGrassTexture,
  getBuildingFacadeTextures,
  getSoftGlowTexture,
  getBeamFadeTexture,
} from './textures.js';

export function buildCity(scene) {
  const rng = createRng(20261217);
  const cityGroup = new THREE.Group();
  scene.add(cityGroup);

  const buildingColliders = []; // { minX, maxX, minZ, maxZ, height, color }
  const buildingMaterials = []; // untuk menyalakan jendela di malam hari
  const streetLampVisuals = {
    bulbMaterials: [],
    cones: [],
    pools: [],
    positions: [],
  };
  const trafficLightBulbs = {
    nsRed: [],
    nsYellow: [],
    nsGreen: [],
    ewRed: [],
    ewYellow: [],
    ewGreen: [],
  };
  const blockData = []; // untuk peta mini & spawn misi/pejalan kaki

  // --- 1. Tanah luar kota (pemandangan hijau sekitar) ---
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 760),
    new THREE.MeshLambertMaterial({ color: '#456b45' })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.06;
  cityGroup.add(outerGround);

  // Dasar aspal kota
  const citySpan = CITY_OUTER_ROAD * 2 + 16;
  const asphaltBase = new THREE.Mesh(
    new THREE.PlaneGeometry(citySpan, citySpan),
    new THREE.MeshLambertMaterial({ color: '#2b2e33' })
  );
  asphaltBase.rotation.x = -Math.PI / 2;
  asphaltBase.position.y = -0.02;
  asphaltBase.receiveShadow = true;
  cityGroup.add(asphaltBase);

  // --- 2. Jalan & Persimpangan ---
  const roadTexNS = createRoadSegmentTexture();
  roadTexNS.repeat.set(1, 3);
  const roadMatNS = new THREE.MeshLambertMaterial({ map: roadTexNS });

  const roadTexEW = createRoadSegmentTexture();
  roadTexEW.repeat.set(1, 3);
  const roadMatEW = new THREE.MeshLambertMaterial({ map: roadTexEW });

  const interTex = createIntersectionTexture();
  const interMat = new THREE.MeshLambertMaterial({ map: interTex });

  const interGeo = new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_WIDTH);
  const segGeoNS = new THREE.PlaneGeometry(ROAD_WIDTH, BLOCK_SIZE);
  const segGeoEW = new THREE.PlaneGeometry(ROAD_WIDTH, BLOCK_SIZE);

  // Persimpangan 5x5
  for (let ix = 0; ix < ROAD_COORDS.length; ix++) {
    for (let iz = 0; iz < ROAD_COORDS.length; iz++) {
      const m = new THREE.Mesh(interGeo, interMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(ROAD_COORDS[ix], 0.01, ROAD_COORDS[iz]);
      m.receiveShadow = true;
      cityGroup.add(m);
    }
  }

  // Ruas jalan Utara-Selatan (5 kolom x 4 ruas)
  for (let ix = 0; ix < ROAD_COORDS.length; ix++) {
    for (let bz = 0; bz < GRID_BLOCKS; bz++) {
      const cz = (ROAD_COORDS[bz] + ROAD_COORDS[bz + 1]) / 2;
      const m = new THREE.Mesh(segGeoNS, roadMatNS);
      m.rotation.x = -Math.PI / 2;
      m.position.set(ROAD_COORDS[ix], 0.01, cz);
      m.receiveShadow = true;
      cityGroup.add(m);
    }
  }

  // Ruas jalan Timur-Barat (5 baris x 4 ruas)
  for (let iz = 0; iz < ROAD_COORDS.length; iz++) {
    for (let bx = 0; bx < GRID_BLOCKS; bx++) {
      const cx = (ROAD_COORDS[bx] + ROAD_COORDS[bx + 1]) / 2;
      const m = new THREE.Mesh(segGeoEW, roadMatEW);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = Math.PI / 2;
      m.position.set(cx, 0.01, ROAD_COORDS[iz]);
      m.receiveShadow = true;
      cityGroup.add(m);
    }
  }

  // --- 3. Trotoar & Pagar Perimeter Luar Kota ---
  const sidewalkTex = createSidewalkTexture();
  const sidewalkMat = new THREE.MeshLambertMaterial({ map: sidewalkTex });
  const curbMat = new THREE.MeshLambertMaterial({ color: '#8e9296' });

  const outerBorderThick = 6;
  const outerLen = CITY_OUTER_ROAD * 2 + outerBorderThick * 2;
  const outerEdgePos = CITY_OUTER_ROAD + outerBorderThick / 2;

  const perimConfigs = [
    { w: outerLen, d: outerBorderThick, x: 0, z: -outerEdgePos },
    { w: outerLen, d: outerBorderThick, x: 0, z: outerEdgePos },
    { w: outerBorderThick, d: CITY_OUTER_ROAD * 2, x: -outerEdgePos, z: 0 },
    { w: outerBorderThick, d: CITY_OUTER_ROAD * 2, x: outerEdgePos, z: 0 },
  ];
  for (const p of perimConfigs) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(p.w, SIDEWALK_HEIGHT, p.d), curbMat);
    slab.position.set(p.x, SIDEWALK_HEIGHT / 2, p.z);
    slab.receiveShadow = true;
    cityGroup.add(slab);
  }

  // Dinding pembatas rendah estetis di tepi terluar kota + pohon dekoratif di luar batas
  const wallMat = new THREE.MeshLambertMaterial({ color: '#7a7e85' });
  const wallPos = CITY_OUTER_ROAD + 4.4;
  const wallConfigs = [
    { w: wallPos * 2 + 1, d: 0.9, x: 0, z: -wallPos },
    { w: wallPos * 2 + 1, d: 0.9, x: 0, z: wallPos },
    { w: 0.9, d: wallPos * 2, x: -wallPos, z: 0 },
    { w: 0.9, d: wallPos * 2, x: wallPos, z: 0 },
  ];
  for (const wc of wallConfigs) {
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(wc.w, 1.3, wc.d), wallMat);
    wMesh.position.set(wc.x, 0.65, wc.z);
    cityGroup.add(wMesh);
  }

  // Siluet gedung jauh / bukit di luar batas agar cakrawala tidak kosong
  const distantMat = new THREE.MeshLambertMaterial({ color: '#5c6a78' });
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    const dist = 165 + rng() * 55;
    const h = 14 + rng() * 34;
    const w = 14 + rng() * 18;
    const d = 14 + rng() * 18;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), distantMat);
    b.position.set(Math.cos(angle) * dist, h / 2 - 0.1, Math.sin(angle) * dist);
    cityGroup.add(b);
  }

  // --- 4. Material bersama untuk pohon, lampu jalan, dan lampu lalu lintas ---
  const trunkMat = new THREE.MeshLambertMaterial({ color: '#6b4c35' });
  const foliageMats = [
    new THREE.MeshLambertMaterial({ color: '#3b7d42' }),
    new THREE.MeshLambertMaterial({ color: '#4d8f44' }),
    new THREE.MeshLambertMaterial({ color: '#2f6b3a' }),
  ];
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 2.2, 6);
  const crownGeo1 = new THREE.ConeGeometry(1.7, 3.2, 7);
  const crownGeo2 = new THREE.DodecahedronGeometry(1.55, 0);

  function addTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.1;
    g.add(trunk);
    const fMat = foliageMats[Math.floor(rng() * foliageMats.length)];
    const crown = new THREE.Mesh(rng() > 0.45 ? crownGeo2 : crownGeo1, fMat);
    crown.position.y = 2.9;
    crown.castShadow = true;
    g.add(crown);
    g.scale.setScalar(scale);
    g.position.set(x, SIDEWALK_HEIGHT, z);
    cityGroup.add(g);
  }

  // Lampu jalan
  const poleMat = new THREE.MeshLambertMaterial({ color: '#3a4048' });
  const poleGeo = new THREE.CylinderGeometry(0.11, 0.15, 6.4, 7);
  const armGeo = new THREE.BoxGeometry(0.12, 0.12, 2.0);
  const fixtureGeo = new THREE.BoxGeometry(0.45, 0.18, 0.72);
  const bulbGeo = new THREE.BoxGeometry(0.36, 0.12, 0.56);
  const coneGeo = new THREE.ConeGeometry(3.8, 6.2, 12, 1, true);
  const poolGeo = new THREE.PlaneGeometry(11, 11);
  const glowTex = getSoftGlowTexture();
  const beamFadeTex = getBeamFadeTexture();

  const sharedBulbMat = new THREE.MeshStandardMaterial({
    color: '#dcd8cc',
    emissive: new THREE.Color('#ffd380'),
    emissiveIntensity: 0,
    roughness: 0.4,
  });
  streetLampVisuals.bulbMaterials.push(sharedBulbMat);

  const sharedConeMat = new THREE.MeshBasicMaterial({
    map: beamFadeTex,
    color: '#ffd991',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sharedPoolMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  function addStreetLamp(x, z, rotY) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 3.2;
    g.add(pole);

    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(0, 6.3, 0.9);
    g.add(arm);

    const fix = new THREE.Mesh(fixtureGeo, poleMat);
    fix.position.set(0, 6.24, 1.85);
    g.add(fix);

    const bulb = new THREE.Mesh(bulbGeo, sharedBulbMat);
    bulb.position.set(0, 6.13, 1.85);
    g.add(bulb);

    // Kerucut cahaya malam
    const cone = new THREE.Mesh(coneGeo, sharedConeMat);
    cone.position.set(0, 3.05, 1.85);
    cone.visible = false;
    g.add(cone);
    streetLampVisuals.cones.push(cone);

    // Kolam cahaya di jalan
    const pool = new THREE.Mesh(poolGeo, sharedPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.05 - SIDEWALK_HEIGHT, 2.3);
    pool.visible = false;
    g.add(pool);
    streetLampVisuals.pools.push(pool);

    g.position.set(x, SIDEWALK_HEIGHT, z);
    g.rotation.y = rotY;
    cityGroup.add(g);

    // Simpan posisi dunia lampu untuk pencahayaan dinamis terdekat
    const wx = x + Math.sin(rotY) * 1.85;
    const wz = z + Math.cos(rotY) * 1.85;
    streetLampVisuals.positions.push({ x: wx, y: 6.1, z: wz });
  }

  // --- 5. Blok Kota 4x4 (Trotoar, Gedung Beragam, Taman Kota) ---
  const grassTex = createGrassTexture();
  const grassMat = new THREE.MeshLambertMaterial({ map: grassTex });
  const roofDetailMat = new THREE.MeshLambertMaterial({ color: '#6b7075' });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#46a3c7',
    roughness: 0.2,
    metalness: 0.1,
  });

  const blockSlabGeo = new THREE.BoxGeometry(BLOCK_SIZE, SIDEWALK_HEIGHT, BLOCK_SIZE);

  for (let bx = 0; bx < GRID_BLOCKS; bx++) {
    for (let bz = 0; bz < GRID_BLOCKS; bz++) {
      const cx = (bx - (GRID_BLOCKS - 1) / 2) * CELL_PITCH;
      const cz = (bz - (GRID_BLOCKS - 1) / 2) * CELL_PITCH;
      const isPark = bx === PARK_BLOCK.bx && bz === PARK_BLOCK.bz;

      // Pelat trotoar blok
      const slab = new THREE.Mesh(blockSlabGeo, sidewalkMat);
      slab.position.set(cx, SIDEWALK_HEIGHT / 2, cz);
      slab.receiveShadow = true;
      cityGroup.add(slab);

      blockData.push({ bx, bz, cx, cz, size: BLOCK_SIZE, isPark });

      // Lampu jalan di 4 sisi blok (menjorok ke jalan)
      const edge = BLOCK_SIZE / 2 - 0.7;
      addStreetLamp(cx - 8, cz - edge, Math.PI); // sisi Utara, menjorok -Z
      addStreetLamp(cx + 8, cz + edge, 0);       // sisi Selatan, menjorok +Z
      addStreetLamp(cx - edge, cz + 8, -Math.PI / 2); // sisi Barat, menjorok -X
      addStreetLamp(cx + edge, cz - 8, Math.PI / 2);  // sisi Timur, menjorok +X

      if (isPark) {
        // --- Taman Surya (Blok Tengah Terbuka) ---
        const innerSize = BLOCK_SIZE - SIDEWALK_WIDTH * 2;
        const lawn = new THREE.Mesh(
          new THREE.BoxGeometry(innerSize, 0.12, innerSize),
          grassMat
        );
        lawn.position.set(cx, SIDEWALK_HEIGHT + 0.06, cz);
        lawn.receiveShadow = true;
        cityGroup.add(lawn);

        // Jalan setapak silang di taman
        const pathMat = new THREE.MeshLambertMaterial({ color: '#c8bfb0' });
        const path1 = new THREE.Mesh(new THREE.BoxGeometry(innerSize, 0.14, 4.2), pathMat);
        path1.position.set(cx, SIDEWALK_HEIGHT + 0.07, cz);
        cityGroup.add(path1);
        const path2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, innerSize), pathMat);
        path2.position.set(cx, SIDEWALK_HEIGHT + 0.07, cz);
        cityGroup.add(path2);

        // Air mancur / monumen pusat taman (dengan collider kecil)
        const basin = new THREE.Mesh(
          new THREE.CylinderGeometry(4.0, 4.4, 0.9, 14),
          curbMat
        );
        basin.position.set(cx, SIDEWALK_HEIGHT + 0.5, cz);
        cityGroup.add(basin);

        const poolWater = new THREE.Mesh(
          new THREE.CylinderGeometry(3.4, 3.4, 0.2, 14),
          waterMat
        );
        poolWater.position.set(cx, SIDEWALK_HEIGHT + 0.88, cz);
        cityGroup.add(poolWater);

        const obelisk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.95, 5.2, 8),
          new THREE.MeshLambertMaterial({ color: '#d8ceb8' })
        );
        obelisk.position.set(cx, SIDEWALK_HEIGHT + 3.1, cz);
        obelisk.castShadow = true;
        cityGroup.add(obelisk);

        buildingColliders.push({
          minX: cx - 4.2,
          maxX: cx + 4.2,
          minZ: cz - 4.2,
          maxZ: cz + 4.2,
          height: 5.5,
          color: '#4e8a4e',
          isMonument: true,
        });

        // Pohon rindang di 4 sudut taman (sedikit masuk ke dalam agar pandangan jalan tetap lega)
        const treeOffsets = [
          [-11, -11], [-11, -5], [-5, -11],
          [11, -11], [11, -5], [5, -11],
          [-6, 11], [-5, 6],
          [11, 11], [11, 5], [5, 11],
        ];
        for (const [ox, oz] of treeOffsets) {
          addTree(cx + ox, cz + oz, 0.95 + rng() * 0.45);
        }
      } else {
        // --- Blok Gedung (2 sampai 4 gedung per blok dengan tinggi & warna beragam) ---
        const layout = Math.floor(rng() * 3);
        const footprints = [];
        const pad = SIDEWALK_WIDTH + 0.8; // 3.8m dari tepi blok (aman dari trotoar)
        const halfInner = BLOCK_SIZE / 2 - pad; // 16.2m -> lebar dalam 32.4m

        if (layout === 0) {
          // 4 gedung di 4 kuadran dengan lorong kecil
          const gap = 1.6;
          const qw = halfInner - gap / 2;
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const shrinkW = rng() * 2.2;
              const shrinkD = rng() * 2.2;
              footprints.push({
                x: cx + sx * (gap / 2 + qw / 2),
                z: cz + sz * (gap / 2 + qw / 2),
                w: qw - shrinkW,
                d: qw - shrinkD,
              });
            }
          }
        } else if (layout === 1) {
          // 2 gedung memanjang (kiri & kanan atau depan & belakang)
          const horiz = rng() > 0.5;
          const gap = 2.0;
          if (horiz) {
            const dEach = halfInner - gap / 2;
            footprints.push({ x: cx, z: cz - (gap / 2 + dEach / 2), w: halfInner * 2 - 1.2, d: dEach - 0.8 });
            footprints.push({ x: cx, z: cz + (gap / 2 + dEach / 2), w: halfInner * 2 - 1.2, d: dEach - 0.8 });
          } else {
            const wEach = halfInner - gap / 2;
            footprints.push({ x: cx - (gap / 2 + wEach / 2), z: cz, w: wEach - 0.8, d: halfInner * 2 - 1.2 });
            footprints.push({ x: cx + (gap / 2 + wEach / 2), z: cz, w: wEach - 0.8, d: halfInner * 2 - 1.2 });
          }
        } else {
          // 1 menara besar + 2 gedung pendamping
          const leftW = halfInner - 1.0;
          footprints.push({ x: cx - halfInner / 2 - 0.5, z: cz, w: leftW, d: halfInner * 2 - 1.4 });
          const rightQ = halfInner - 1.0;
          footprints.push({ x: cx + halfInner / 2 + 0.5, z: cz - halfInner / 2 - 0.5, w: rightQ, d: rightQ });
          footprints.push({ x: cx + halfInner / 2 + 0.5, z: cz + halfInner / 2 + 0.5, w: rightQ, d: rightQ });
        }

        // Pusat kota cenderung lebih tinggi
        const distFromCenter = Math.hypot(cx, cz);
        const downtownBonus = Math.max(0, 1 - distFromCenter / 135) * 18;

        for (let fi = 0; fi < footprints.length; fi++) {
          const fp = footprints[fi];
          const pal = BUILDING_PALETTES[Math.floor(rng() * BUILDING_PALETTES.length)];
          const height = Math.round(9 + rng() * 24 + downtownBonus * (0.4 + rng() * 0.7));
          const styleIdx = Math.floor(rng() * 3);
          const seed = bx * 100 + bz * 10 + fi;

          const { map, emissiveMap } = getBuildingFacadeTextures(pal.wall, pal.accent, styleIdx, seed);

          const wallMat = new THREE.MeshLambertMaterial({
            map,
            emissiveMap,
            emissive: new THREE.Color('#ffda95'),
            emissiveIntensity: 0,
          });
          buildingMaterials.push(wallMat);

          const roofMat = new THREE.MeshLambertMaterial({
            color: pal.roof,
          });

          const mats = [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat];
          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(fp.w, height, fp.d), mats);
          bMesh.position.set(fp.x, SIDEWALK_HEIGHT + height / 2, fp.z);
          bMesh.castShadow = true;
          bMesh.receiveShadow = true;
          cityGroup.add(bMesh);

          // Detail atap: parapet / ruang mesin AC / menara kecil
          const roofY = SIDEWALK_HEIGHT + height;
          if (height > 14) {
            const pentW = fp.w * (0.35 + rng() * 0.25);
            const pentD = fp.d * (0.35 + rng() * 0.25);
            const pentH = 1.6 + rng() * 2.2;
            const pent = new THREE.Mesh(new THREE.BoxGeometry(pentW, pentH, pentD), roofDetailMat);
            pent.position.set(
              fp.x + (rng() - 0.5) * fp.w * 0.2,
              roofY + pentH / 2,
              fp.z + (rng() - 0.5) * fp.d * 0.2
            );
            cityGroup.add(pent);

            // Antena di gedung tinggi
            if (height > 28) {
              const spire = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.16, 5.5, 5),
                roofDetailMat
              );
              spire.position.set(fp.x, roofY + pentH + 2.5, fp.z);
              cityGroup.add(spire);
            }
          }

          buildingColliders.push({
            minX: fp.x - fp.w / 2,
            maxX: fp.x + fp.w / 2,
            minZ: fp.z - fp.d / 2,
            maxZ: fp.z + fp.d / 2,
            height,
            color: pal.wall,
          });
        }

        // Beberapa pohon trotoar di sudut blok
        const corner = BLOCK_SIZE / 2 - 1.5;
        if (rng() > 0.3) addTree(cx - corner, cz - corner, 0.78);
        if (rng() > 0.3) addTree(cx + corner, cz + corner, 0.78);
      }
    }
  }

  // Pohon di luar pagar perimeter untuk latar belakang asri
  for (let i = 0; i < 44; i++) {
    const side = i % 4;
    const t = ((Math.floor(i / 4) + 0.5) / 11 - 0.5) * (CITY_OUTER_ROAD * 2 + 12);
    const d = CITY_OUTER_ROAD + 9 + rng() * 14;
    if (side === 0) addTree(t, -d, 1.2 + rng() * 0.5);
    else if (side === 1) addTree(t, d, 1.2 + rng() * 0.5);
    else if (side === 2) addTree(-d, t, 1.2 + rng() * 0.5);
    else addTree(d, t, 1.2 + rng() * 0.5);
  }

  // --- 6. Lampu Lalu Lintas di Persimpangan ---
  const tlPoleGeo = new THREE.CylinderGeometry(0.11, 0.14, 5.2, 6);
  const tlBoxGeo = new THREE.BoxGeometry(0.46, 1.38, 0.38);
  const tlLensGeo = new THREE.SphereGeometry(0.15, 8, 8);
  const tlBoxMat = new THREE.MeshLambertMaterial({ color: '#222529' });

  // Material lampu lalu lintas terbagi NS vs EW agar update cepat (cukup 6 material!)
  const signalMats = {
    nsRed: new THREE.MeshBasicMaterial({ color: '#401010' }),
    nsYellow: new THREE.MeshBasicMaterial({ color: '#403410' }),
    nsGreen: new THREE.MeshBasicMaterial({ color: '#10401a' }),
    ewRed: new THREE.MeshBasicMaterial({ color: '#401010' }),
    ewYellow: new THREE.MeshBasicMaterial({ color: '#403410' }),
    ewGreen: new THREE.MeshBasicMaterial({ color: '#10401a' }),
  };

  function addTrafficLightPost(x, z, rotY, axis) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(tlPoleGeo, poleMat);
    pole.position.y = 2.6;
    g.add(pole);

    const head = new THREE.Mesh(tlBoxGeo, tlBoxMat);
    head.position.set(0, 4.7, 0.25);
    g.add(head);

    const rMat = axis === 'NS' ? signalMats.nsRed : signalMats.ewRed;
    const yMat = axis === 'NS' ? signalMats.nsYellow : signalMats.ewYellow;
    const gMat = axis === 'NS' ? signalMats.nsGreen : signalMats.ewGreen;

    const rLens = new THREE.Mesh(tlLensGeo, rMat);
    rLens.position.set(0, 5.1, 0.44);
    g.add(rLens);

    const yLens = new THREE.Mesh(tlLensGeo, yMat);
    yLens.position.set(0, 4.7, 0.44);
    g.add(yLens);

    const gLens = new THREE.Mesh(tlLensGeo, gMat);
    gLens.position.set(0, 4.3, 0.44);
    g.add(gLens);

    g.position.set(x, SIDEWALK_HEIGHT, z);
    g.rotation.y = rotY;
    cityGroup.add(g);
  }

  // Pasang lampu lalu lintas di 9 persimpangan dalam (indeks 1..3 x 1..3)
  const cornerOff = ROAD_WIDTH / 2 + 1.1; // 8.1m dari pusat persimpangan
  for (let ix = 1; ix <= GRID_BLOCKS - 1; ix++) {
    for (let iz = 1; iz <= GRID_BLOCKS - 1; iz++) {
      const rx = ROAD_COORDS[ix];
      const rz = ROAD_COORDS[iz];
      // Menghadap lalu lintas NS (dari Selatan ke Utara & dari Utara ke Selatan)
      addTrafficLightPost(rx + cornerOff, rz - cornerOff, 0, 'NS');
      addTrafficLightPost(rx - cornerOff, rz + cornerOff, Math.PI, 'NS');
      // Menghadap lalu lintas EW (dari Barat ke Timur & dari Timur ke Barat)
      addTrafficLightPost(rx + cornerOff, rz + cornerOff, -Math.PI / 2, 'EW');
      addTrafficLightPost(rx - cornerOff, rz - cornerOff, Math.PI / 2, 'EW');
    }
  }

  // Pengendali siklus lampu lalu lintas (total siklus = 24 detik)
  // 0..9.0s: NS Hijau, EW Merah
  // 9.0..11.2s: NS Kuning, EW Merah
  // 11.2..12.0s: Semua Merah (aman)
  // 12.0..21.0s: NS Merah, EW Hijau
  // 21.0..23.2s: NS Merah, EW Kuning
  // 23.2..24.0s: Semua Merah
  const trafficSignal = {
    timer: 0,
    nsState: 'green', // 'green' | 'yellow' | 'red'
    ewState: 'red',
    update(dt) {
      this.timer = (this.timer + dt) % 24;
      const t = this.timer;
      if (t < 9.0) {
        this.nsState = 'green';
        this.ewState = 'red';
      } else if (t < 11.2) {
        this.nsState = 'yellow';
        this.ewState = 'red';
      } else if (t < 12.0) {
        this.nsState = 'red';
        this.ewState = 'red';
      } else if (t < 21.0) {
        this.nsState = 'red';
        this.ewState = 'green';
      } else if (t < 23.2) {
        this.nsState = 'red';
        this.ewState = 'yellow';
      } else {
        this.nsState = 'red';
        this.ewState = 'red';
      }

      signalMats.nsRed.color.set(this.nsState === 'red' ? '#ff2b2b' : '#3d1010');
      signalMats.nsYellow.color.set(this.nsState === 'yellow' ? '#ffd02b' : '#3d3110');
      signalMats.nsGreen.color.set(this.nsState === 'green' ? '#24f05a' : '#103b1a');

      signalMats.ewRed.color.set(this.ewState === 'red' ? '#ff2b2b' : '#3d1010');
      signalMats.ewYellow.color.set(this.ewState === 'yellow' ? '#ffd02b' : '#3d3110');
      signalMats.ewGreen.color.set(this.ewState === 'green' ? '#24f05a' : '#103b1a');
    },
    getState(axis) {
      return axis === 'NS' ? this.nsState : this.ewState;
    },
  };
  trafficSignal.update(0);

  // Atur nyala lampu jalan & jendela gedung berdasarkan intensitas malam (0..1)
  function setNightFactor(nightFactor) {
    // Jendela gedung menyala hangat di malam hari
    const winIntensity = nightFactor * 1.15;
    for (let i = 0; i < buildingMaterials.length; i++) {
      buildingMaterials[i].emissiveIntensity = winIntensity;
    }

    // Lampu jalan
    const lampOn = nightFactor > 0.12;
    sharedBulbMat.emissiveIntensity = nightFactor * 2.4;
    sharedConeMat.opacity = nightFactor * 0.36;
    sharedPoolMat.opacity = nightFactor * 0.46;
    for (let i = 0; i < streetLampVisuals.cones.length; i++) {
      streetLampVisuals.cones[i].visible = lampOn;
      streetLampVisuals.pools[i].visible = lampOn;
    }
  }

  return {
    group: cityGroup,
    buildingColliders,
    blockData,
    streetLampPositions: streetLampVisuals.positions,
    trafficSignal,
    setNightFactor,
    trafficLightBulbs,
  };
}
