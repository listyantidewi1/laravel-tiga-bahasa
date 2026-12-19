// Pembangun kota 4x4 blok (5x5 jaringan jalan): jalan, trotoar, gedung, taman, lampu jalan, lampu lalu lintas.
import * as THREE from 'three';
import {
  ROAD_POS,
  BLOCK_CENTERS,
  ROAD_WIDTH,
  BLOCK_SIZE,
  INNER_BLOCK,
  SIDEWALK_HEIGHT,
  WORLD_HALF,
  BUILDING_PALETTES,
  mulberry32,
} from './config.js';
import {
  createAsphaltTexture,
  createSidewalkTexture,
  createGrassTexture,
  createBuildingFacadeTextures,
  createGlowDiscTexture,
} from './textures.js';

export function createWorld(scene) {
  const rand = mulberry32(4242);
  const group = new THREE.Group();
  scene.add(group);

  const colliders = []; // { minX, maxX, minZ, maxZ }
  const buildingRects = []; // untuk peta mini { x, z, w, d, color }
  const facadeMaterials = []; // untuk mengatur emissiveIntensity malam hari
  const lampBulbs = []; // mesh material lampu jalan
  const lampGlows = []; // disc cahaya di tanah di bawah lampu jalan
  const trafficLights = []; // state lampu lalu lintas per persimpangan
  const missionSpots = []; // titik-titik pinggir jalan valid untuk misi A/B

  // --- Tanah dasar luas (rumput & dataran luar kota) ---
  const grassTex = createGrassTexture();
  grassTex.repeat.set(36, 36);
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 900),
    new THREE.MeshStandardMaterial({ color: '#4f6d46', map: grassTex, roughness: 0.96 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.06;
  outerGround.receiveShadow = true;
  group.add(outerGround);

  // Perbukitan jauh sebagai latar cakrawala agar dunia terasa utuh
  const hillMat = new THREE.MeshStandardMaterial({ color: '#3f5a42', roughness: 1.0 });
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + rand() * 0.2;
    const dist = 210 + rand() * 110;
    const r = 36 + rand() * 44;
    const h = 14 + rand() * 34;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), hillMat);
    hill.position.set(Math.cos(angle) * dist, h * 0.35 - 2, Math.sin(angle) * dist);
    hill.scale.set(1.4, 0.85, 1.1);
    group.add(hill);
  }

  // --- Pelat aspal utama menutupi seluruh area kota ---
  const asphaltTex = createAsphaltTexture(18, 18);
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: asphaltTex,
    roughness: 0.9,
    metalness: 0.05,
  });
  const roadBase = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2),
    asphaltMat
  );
  roadBase.rotation.x = -Math.PI / 2;
  roadBase.position.y = 0;
  roadBase.receiveShadow = true;
  group.add(roadBase);

  // Trotoar luar (bingkai keliling kota)
  const sidewalkTex = createSidewalkTexture(3, 3);
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: '#c8c5bc',
    map: sidewalkTex,
    roughness: 0.88,
  });
  const kerbMat = new THREE.MeshStandardMaterial({ color: '#8f8c83', roughness: 0.9 });

  const outerRimWidth = 8;
  const edgeOffset = ROAD_POS[ROAD_POS.length - 1] + ROAD_WIDTH / 2 + outerRimWidth / 2;
  const edgeLen = WORLD_HALF * 2 + 8;
  const rimConfigs = [
    [0, -edgeOffset, edgeLen, outerRimWidth],
    [0, edgeOffset, edgeLen, outerRimWidth],
    [-edgeOffset, 0, outerRimWidth, edgeLen],
    [edgeOffset, 0, outerRimWidth, edgeLen],
  ];
  for (const [rx, rz, rw, rd] of rimConfigs) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(rw, SIDEWALK_HEIGHT, rd), sidewalkMat);
    rim.position.set(rx, SIDEWALK_HEIGHT / 2, rz);
    rim.receiveShadow = true;
    group.add(rim);
  }

  // --- Marka jalan (garis putus-putus, zebra cross, garis henti) ---
  const yellowLineMat = new THREE.MeshBasicMaterial({ color: '#e6be4a' });
  const whiteLineMat = new THREE.MeshBasicMaterial({ color: '#e5e5e2' });
  const dashGeoV = new THREE.PlaneGeometry(0.26, 2.8);
  const dashGeoH = new THREE.PlaneGeometry(2.8, 0.26);
  const stopGeoV = new THREE.PlaneGeometry(ROAD_WIDTH / 2 - 1.5, 0.5);
  const stopGeoH = new THREE.PlaneGeometry(0.5, ROAD_WIDTH / 2 - 1.5);
  const zebraGeoV = new THREE.PlaneGeometry(0.55, 2.6);
  const zebraGeoH = new THREE.PlaneGeometry(2.6, 0.55);

  const halfRoad = ROAD_WIDTH / 2;
  for (const rp of ROAD_POS) {
    for (let bi = 0; bi < BLOCK_CENTERS.length; bi++) {
      const bc = BLOCK_CENTERS[bi];
      const segStart = bc - BLOCK_SIZE / 2;
      const segEnd = bc + BLOCK_SIZE / 2;

      // Garis tengah putus-putus jalan vertikal (X = rp)
      for (let z = segStart + 2.5; z <= segEnd - 2.5; z += 5.5) {
        const d = new THREE.Mesh(dashGeoV, yellowLineMat);
        d.rotation.x = -Math.PI / 2;
        d.position.set(rp, 0.015, z);
        group.add(d);
      }
      // Garis tengah putus-putus jalan horizontal (Z = rp)
      for (let x = segStart + 2.5; x <= segEnd - 2.5; x += 5.5) {
        const d = new THREE.Mesh(dashGeoH, yellowLineMat);
        d.rotation.x = -Math.PI / 2;
        d.position.set(x, 0.015, rp);
        group.add(d);
      }
    }
  }

  // Zebra cross & garis henti di tiap persimpangan
  for (const rx of ROAD_POS) {
    for (const rz of ROAD_POS) {
      for (const s of [-1, 1]) {
        // Sisi utara/selatan (jalan vertikal)
        for (let off = -halfRoad + 1.2; off <= halfRoad - 1.2; off += 1.45) {
          const zMesh = new THREE.Mesh(zebraGeoV, whiteLineMat);
          zMesh.rotation.x = -Math.PI / 2;
          zMesh.position.set(rx + off, 0.016, rz + s * (halfRoad + 1.8));
          group.add(zMesh);
        }
        // Garis henti lajur datang
        const stopNS = new THREE.Mesh(stopGeoV, whiteLineMat);
        stopNS.rotation.x = -Math.PI / 2;
        stopNS.position.set(
          rx + (s === 1 ? 3.5 : -3.5),
          0.017,
          rz + s * (halfRoad + 4.35)
        );
        group.add(stopNS);

        // Sisi barat/timur (jalan horizontal)
        for (let off = -halfRoad + 1.2; off <= halfRoad - 1.2; off += 1.45) {
          const zMesh = new THREE.Mesh(zebraGeoH, whiteLineMat);
          zMesh.rotation.x = -Math.PI / 2;
          zMesh.position.set(rx + s * (halfRoad + 1.8), 0.016, rz + off);
          group.add(zMesh);
        }
        const stopEW = new THREE.Mesh(stopGeoH, whiteLineMat);
        stopEW.rotation.x = -Math.PI / 2;
        stopEW.position.set(
          rx + s * (halfRoad + 4.35),
          0.017,
          rz + (s === 1 ? -3.5 : 3.5)
        );
        group.add(stopEW);
      }
    }
  }

  // --- Pool tekstur fasad gedung (8 variasi) ---
  const facadePool = BUILDING_PALETTES.map((pal, idx) => {
    const tex = createBuildingFacadeTextures(pal, 700 + idx * 97);
    return { palette: pal, tex };
  });

  function makeBuildingMaterial(poolIdx, width, height) {
    const base = facadePool[poolIdx % facadePool.length];
    const map = base.tex.map.clone();
    const emis = base.tex.emissiveMap.clone();
    map.needsUpdate = true;
    emis.needsUpdate = true;
    const rx = Math.max(1, Math.round(width / 10));
    const ry = Math.max(1, Math.round(height / 14));
    map.repeat.set(rx, ry);
    emis.repeat.set(rx, ry);
    const mat = new THREE.MeshStandardMaterial({
      map,
      emissive: new THREE.Color('#ffdf9e'),
      emissiveMap: emis,
      emissiveIntensity: 0.0,
      roughness: 0.65,
      metalness: 0.12,
    });
    facadeMaterials.push(mat);
    return { mat, palette: base.palette };
  }

  function addBuilding(cx, cz, w, d, h, poolIdx) {
    const { mat, palette } = makeBuildingMaterial(poolIdx, Math.max(w, d), h);
    const roofMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.85 });
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      [mat, mat, roofMat, roofMat, mat, mat]
    );
    mesh.position.set(cx, SIDEWALK_HEIGHT + h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Parapet/lis atap
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.35, 0.55, d + 0.35),
      new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.7 })
    );
    parapet.position.set(cx, SIDEWALK_HEIGHT + h + 0.25, cz);
    group.add(parapet);

    // Detail atap: unit AC atau menara kecil
    if (h > 14 && rand() > 0.25) {
      const topW = w * (0.45 + rand() * 0.25);
      const topD = d * (0.45 + rand() * 0.25);
      const topH = 2.2 + rand() * 4.5;
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(topW, topH, topD),
        new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.75 })
      );
      crown.position.set(cx, SIDEWALK_HEIGHT + h + topH / 2 + 0.3, cz);
      crown.castShadow = true;
      group.add(crown);

      // Antena/lampu puncak di gedung tinggi
      if (h > 26 && rand() > 0.4) {
        const spire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.22, 6, 6),
          new THREE.MeshStandardMaterial({ color: '#6b7078', metalness: 0.6, roughness: 0.35 })
        );
        spire.position.set(cx, SIDEWALK_HEIGHT + h + topH + 3.2, cz);
        group.add(spire);
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 8, 8),
          new THREE.MeshBasicMaterial({ color: '#ff4433' })
        );
        beacon.position.set(cx, SIDEWALK_HEIGHT + h + topH + 6.3, cz);
        group.add(beacon);
      }
    } else if (rand() > 0.35) {
      const ac = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(2.6, w * 0.35), 1.1, Math.min(2.2, d * 0.35)),
        new THREE.MeshStandardMaterial({ color: '#8e949c', roughness: 0.6 })
      );
      ac.position.set(cx + (rand() - 0.5) * w * 0.3, SIDEWALK_HEIGHT + h + 0.8, cz + (rand() - 0.5) * d * 0.3);
      group.add(ac);
    }

    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      type: 'building',
    });
    buildingRects.push({ x: cx, z: cz, w, d, color: palette.wall });
  }

  function addTree(tx, tz, scale = 1) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 2.2 * scale, 6),
      new THREE.MeshStandardMaterial({ color: '#6b4f38', roughness: 0.95 })
    );
    trunk.position.set(tx, SIDEWALK_HEIGHT + 1.1 * scale, tz);
    trunk.castShadow = true;
    group.add(trunk);

    const leafColor = rand() > 0.5 ? '#3f7c43' : '#538d46';
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7 * scale, 1),
      new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.9 })
    );
    crown.position.set(tx, SIDEWALK_HEIGHT + 3.0 * scale, tz);
    crown.scale.set(1, 1.15, 1);
    crown.castShadow = true;
    group.add(crown);
  }

  // --- Pembuat lampu jalan ---
  const poleMat = new THREE.MeshStandardMaterial({ color: '#383d45', metalness: 0.55, roughness: 0.45 });
  const glowTex = createGlowDiscTexture('rgba(255,222,140,0.85)', 'rgba(255,200,100,0)');

  function addLampPost(lx, lz, armDirX, armDirZ) {
    const lampGroup = new THREE.Group();
    lampGroup.position.set(lx, SIDEWALK_HEIGHT, lz);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 6), poleMat);
    pole.position.y = 3.1;
    lampGroup.add(pole);

    const armLen = 1.65;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.12, 0.12), poleMat);
    arm.position.set(armDirX * armLen * 0.5, 6.1, armDirZ * armLen * 0.5);
    if (armDirZ !== 0) arm.rotation.y = Math.PI / 2;
    lampGroup.add(arm);

    const bulbMat = new THREE.MeshBasicMaterial({ color: '#dcd7c9' });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.28), bulbMat);
    bulb.position.set(armDirX * (armLen - 0.15), 5.98, armDirZ * (armLen - 0.15));
    if (armDirZ !== 0) bulb.rotation.y = Math.PI / 2;
    lampGroup.add(bulb);
    lampBulbs.push(bulbMat);

    // Cahaya lembut di tanah di bawah lampu (aktif saat malam)
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(armDirX * 2.1, -SIDEWALK_HEIGHT + 0.04, armDirZ * 2.1);
    lampGroup.add(glow);
    lampGlows.push(glowMat);

    group.add(lampGroup);
  }

  // --- Bangun 4x4 blok kota ---
  let colorCursor = 0;
  const parkIndex = 5; // salah satu blok tengah dijadikan Taman Kota Surya

  BLOCK_CENTERS.forEach((bx, ix) => {
    BLOCK_CENTERS.forEach((bz, iz) => {
      const bIdx = ix * BLOCK_CENTERS.length + iz;

      // Pelat trotoar blok
      const sw = new THREE.Mesh(
        new THREE.BoxGeometry(BLOCK_SIZE, SIDEWALK_HEIGHT, BLOCK_SIZE),
        [kerbMat, kerbMat, sidewalkMat, kerbMat, kerbMat, kerbMat]
      );
      sw.position.set(bx, SIDEWALK_HEIGHT / 2, bz);
      sw.receiveShadow = true;
      group.add(sw);

      // Titik misi di pinggir jalan (barat/timur/utara/selatan blok)
      missionSpots.push({ x: bx, z: bz - BLOCK_SIZE / 2 - 3.5, label: 'Utara' });
      missionSpots.push({ x: bx + BLOCK_SIZE / 2 + 3.5, z: bz, label: 'Timur' });

      if (bIdx === parkIndex || bIdx === 10) {
        // Blok Taman Kota dengan rumput, jalur silang, pohon, bangku, dan air mancur kecil
        const lawn = new THREE.Mesh(
          new THREE.BoxGeometry(INNER_BLOCK, 0.08, INNER_BLOCK),
          new THREE.MeshStandardMaterial({ color: '#588a4a', map: grassTex, roughness: 0.95 })
        );
        lawn.position.set(bx, SIDEWALK_HEIGHT + 0.04, bz);
        lawn.receiveShadow = true;
        group.add(lawn);

        // Jalur setapak silang
        const pathMat = new THREE.MeshStandardMaterial({ color: '#c4b89f', roughness: 0.9 });
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(INNER_BLOCK, 0.09, 3.6), pathMat);
        p1.position.set(bx, SIDEWALK_HEIGHT + 0.05, bz);
        const p2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.09, INNER_BLOCK), pathMat);
        p2.position.set(bx, SIDEWALK_HEIGHT + 0.05, bz);
        group.add(p1, p2);

        // Kolam air mancur pusat
        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(3.3, 3.5, 0.7, 16),
          new THREE.MeshStandardMaterial({ color: '#a8a59e', roughness: 0.8 })
        );
        rim.position.set(bx, SIDEWALK_HEIGHT + 0.35, bz);
        const water = new THREE.Mesh(
          new THREE.CylinderGeometry(2.8, 2.8, 0.55, 16),
          new THREE.MeshStandardMaterial({ color: '#3b90b8', roughness: 0.2, metalness: 0.3 })
        );
        water.position.set(bx, SIDEWALK_HEIGHT + 0.42, bz);
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.7, 1.8, 8),
          new THREE.MeshStandardMaterial({ color: '#b7b4ac', roughness: 0.75 })
        );
        pillar.position.set(bx, SIDEWALK_HEIGHT + 1.1, bz);
        group.add(rim, water, pillar);
        colliders.push({ minX: bx - 3.2, maxX: bx + 3.2, minZ: bz - 3.2, maxZ: bz + 3.2, type: 'fountain' });

        // Pohon di 4 sudut taman
        const treeOff = 8.6;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addTree(bx + sx * treeOff, bz + sz * treeOff, 0.95 + rand() * 0.35);
          }
        }
        buildingRects.push({ x: bx, z: bz, w: INNER_BLOCK, d: INNER_BLOCK, color: '#4d7d47' });
      } else {
        // Susun 2 sampai 4 gedung per blok supaya rapat & dinamis
        const layout = Math.floor(rand() * 3);
        const isCenter = (ix === 1 || ix === 2) && (iz === 1 || iz === 2);
        const minH = isCenter ? 18 : 9;
        const maxH = isCenter ? 46 : 26;

        if (layout === 0) {
          // 1 gedung menara besar + plaza kecil
          const w = 22 + rand() * 5;
          const d = 22 + rand() * 5;
          const h = minH + rand() * (maxH - minH);
          addBuilding(bx, bz, w, d, h, colorCursor++);
        } else if (layout === 1) {
          // 2 gedung berdampingan
          const splitX = rand() > 0.5;
          if (splitX) {
            const w1 = 12 + rand() * 2;
            const w2 = 12 + rand() * 2;
            addBuilding(bx - 7.5, bz, w1, 24 + rand() * 3, minH + rand() * (maxH - minH), colorCursor++);
            addBuilding(bx + 7.5, bz, w2, 22 + rand() * 5, minH + rand() * (maxH - minH), colorCursor++);
          } else {
            addBuilding(bx, bz - 7.5, 24 + rand() * 3, 12 + rand() * 2, minH + rand() * (maxH - minH), colorCursor++);
            addBuilding(bx, bz + 7.5, 22 + rand() * 5, 12 + rand() * 2, minH + rand() * (maxH - minH), colorCursor++);
          }
        } else {
          // 4 gedung ruko/kantor kecil di sudut blok
          const off = 7.4;
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const h = minH * 0.75 + rand() * (maxH * 0.75);
              addBuilding(bx + sx * off, bz + sz * off, 11.8, 11.8, h, colorCursor++);
            }
          }
        }

        // Sedikit pohon peneduh di trotoar pinggir blok
        if (rand() > 0.35) {
          addTree(bx - 16.0, bz, 0.72);
        }
      }

      // Lampu jalan di 4 sisi blok (menjorok ke jalan)
      const lo = BLOCK_SIZE / 2 - 1.1;
      addLampPost(bx - lo, bz, -1, 0);
      addLampPost(bx + lo, bz, 1, 0);
      addLampPost(bx, bz - lo, 0, -1);
      addLampPost(bx, bz + lo, 0, 1);
    });
  });

  // --- Lampu lalu lintas di 9 persimpangan dalam (x/z in [-50, 0, 50]) ---
  const innerRoads = [-50, 0, 50];
  const tlHousingMat = new THREE.MeshStandardMaterial({ color: '#26292e', roughness: 0.6 });

  function makeSignalUnit(x, z, rotY) {
    const u = new THREE.Group();
    u.position.set(x, SIDEWALK_HEIGHT, z);
    u.rotation.y = rotY;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.6, 6), poleMat);
    post.position.y = 2.3;
    u.add(post);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 0.36), tlHousingMat);
    box.position.y = 4.6;
    u.add(box);

    const redMat = new THREE.MeshBasicMaterial({ color: '#331111' });
    const yellowMat = new THREE.MeshBasicMaterial({ color: '#332b11' });
    const greenMat = new THREE.MeshBasicMaterial({ color: '#11331a' });

    const rLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), redMat);
    rLamp.position.set(0, 4.98, 0.17);
    const yLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), yellowMat);
    yLamp.position.set(0, 4.6, 0.17);
    const gLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), greenMat);
    gLamp.position.set(0, 4.22, 0.17);
    u.add(rLamp, yLamp, gLamp);

    group.add(u);
    return { redMat, yellowMat, greenMat };
  }

  for (const rx of innerRoads) {
    for (const rz of innerRoads) {
      const phaseOffset = (Math.abs(rx) + Math.abs(rz)) * 0.09 + rand() * 4;
      const off = halfRoad + 1.6;

      // 2 sinyal menghadap jalan vertikal (NS) dan 2 menghadap jalan horizontal (EW)
      const nsA = makeSignalUnit(rx + off, rz - off, 0); // dilihat dari +Z menghadap -Z
      const nsB = makeSignalUnit(rx - off, rz + off, Math.PI); // dilihat dari -Z menghadap +Z
      const ewA = makeSignalUnit(rx + off, rz + off, -Math.PI / 2); // dilihat dari -X menghadap +X
      const ewB = makeSignalUnit(rx - off, rz - off, Math.PI / 2); // dilihat dari +X menghadap -X

      trafficLights.push({
        x: rx,
        z: rz,
        timer: phaseOffset,
        cycle: 16, // 6s NS hijau, 2s NS kuning, 6s EW hijau, 2s EW kuning
        nsState: 'green',
        ewState: 'red',
        nsUnits: [nsA, nsB],
        ewUnits: [ewA, ewB],
      });
    }
  }

  function applySignalColor(units, state) {
    for (const u of units) {
      u.redMat.color.set(state === 'red' ? '#ff3528' : '#331111');
      u.yellowMat.color.set(state === 'yellow' ? '#ffcc28' : '#332b11');
      u.greenMat.color.set(state === 'green' ? '#24ee62' : '#11331a');
    }
  }

  function updateTrafficLights(dt) {
    for (const tl of trafficLights) {
      tl.timer = (tl.timer + dt) % tl.cycle;
      const t = tl.timer;
      if (t < 6) {
        tl.nsState = 'green';
        tl.ewState = 'red';
      } else if (t < 8) {
        tl.nsState = 'yellow';
        tl.ewState = 'red';
      } else if (t < 14) {
        tl.nsState = 'red';
        tl.ewState = 'green';
      } else {
        tl.nsState = 'red';
        tl.ewState = 'yellow';
      }
      applySignalColor(tl.nsUnits, tl.nsState);
      applySignalColor(tl.ewUnits, tl.ewState);
    }
  }

  function getSignalAt(ix, iz, axis) {
    for (const tl of trafficLights) {
      if (Math.abs(tl.x - ix) < 1 && Math.abs(tl.z - iz) < 1) {
        return axis === 'z' ? tl.nsState : tl.ewState;
      }
    }
    return 'green';
  }

  /**
   * Mengatur terang lampu jalan & jendela gedung berdasarkan intensitas malam (0..1).
   */
  function setNightFactor(night) {
    const bulbColor = new THREE.Color('#d8d2c5').lerp(new THREE.Color('#fff2bf'), night);
    for (const mat of lampBulbs) mat.color.copy(bulbColor);
    for (const mat of lampGlows) mat.opacity = night * 0.58;
    for (const mat of facadeMaterials) mat.emissiveIntensity = night * 1.15;
  }

  updateTrafficLights(0);

  return {
    colliders,
    buildingRects,
    trafficLights,
    missionSpots,
    updateTrafficLights,
    getSignalAt,
    setNightFactor,
  };
}
