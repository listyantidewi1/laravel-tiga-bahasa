// Sistem misi antar paket: ambil paket di Titik A -> antar ke Titik B dalam batas waktu,
// lengkap dengan suar 3D bercahaya, paket melayang, dan panah penunjuk arah 3D.
import * as THREE from 'three';
import { ROAD_COORDS, LANE_OFFSET, createRng } from './config.js';

export function createMissionSystem(scene) {
  const rng = createRng(771122);

  // Kumpulan titik pinggir jalan yang aman & mudah diakses dengan mobil maupun jalan kaki
  const spots = [
    { name: 'Alun-Alun Surya', x: 7.5, z: -27 },
    { name: 'Menara Utara', x: 54 + LANE_OFFSET, z: -81 },
    { name: 'Pasar Barat', x: -54 - LANE_OFFSET, z: -27 },
    { name: 'Kantor Selatan', x: -54 + LANE_OFFSET, z: 81 },
    { name: 'Pelabuhan Timur', x: 108 - LANE_OFFSET, z: 27 },
    { name: 'Stasiun Barat Laut', x: -108 + LANE_OFFSET, z: -81 },
    { name: 'Distrik Bisnis Timur', x: 54 + LANE_OFFSET, z: 27 },
    { name: 'Taman Selatan', x: 0 + LANE_OFFSET, z: -81 },
    { name: 'Plaza Timur Laut', x: 108 - LANE_OFFSET, z: -81 },
    { name: 'Sudut Barat Daya', x: -108 + LANE_OFFSET, z: 81 },
    { name: 'Bulevar Tengah Barat', x: -54 + LANE_OFFSET, z: 27 },
    { name: 'Gerbang Selatan', x: 54 - LANE_OFFSET, z: 81 },
  ];

  // --- Suar 3D untuk Titik A (Emas) & Titik B (Hijau) ---
  function buildBeacon(colorHex, withParcel) {
    const group = new THREE.Group();

    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 18, 16, 1, true), beamMat);
    beam.position.y = 9;
    group.add(beam);

    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.7, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.24;
    group.add(ring);

    let parcel = null;
    if (withParcel) {
      const pGroup = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.9, 1.15),
        new THREE.MeshStandardMaterial({
          color: '#d99643',
          emissive: new THREE.Color('#6b4010'),
          emissiveIntensity: 0.45,
          roughness: 0.5,
        })
      );
      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.94, 0.22),
        new THREE.MeshLambertMaterial({ color: '#f5e4b8' })
      );
      pGroup.add(box, tape);
      pGroup.position.y = 1.6;
      group.add(pGroup);
      parcel = pGroup;
    }

    group.visible = false;
    scene.add(group);
    return { group, beam, ring, parcel };
  }

  const beaconA = buildBeacon('#ffbe2e', true);
  const beaconB = buildBeacon('#2be078', false);

  // --- Panah Penunjuk Arah 3D pipih & tegas melayang di atas pemain/mobil ---
  const arrowGroup = new THREE.Group();
  const arrowMat = new THREE.MeshLambertMaterial({
    color: '#ffbe2e',
    emissive: new THREE.Color('#ffaa11'),
    emissiveIntensity: 0.85,
  });
  // Bentuk panah 2D diekstrusi di bidang XZ menghadap -Z (jelas terlihat dari segala sudut)
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 0.85);       // ujung panah (akan diputar ke -Z)
  arrowShape.lineTo(0.55, 0.08);    // sayap kanan
  arrowShape.lineTo(0.22, 0.08);
  arrowShape.lineTo(0.22, -0.78);   // ekor kanan
  arrowShape.lineTo(-0.22, -0.78);  // ekor kiri
  arrowShape.lineTo(-0.22, 0.08);
  arrowShape.lineTo(-0.55, 0.08);   // sayap kiri
  arrowShape.closePath();

  const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
    depth: 0.16,
    bevelEnabled: false,
  });
  arrowGeo.rotateX(-Math.PI / 2); // +Y shape menjadi -Z dunia (arah hadap)
  arrowGeo.translate(0, -0.08, 0);

  const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
  arrowMesh.rotation.x = -0.22; // miring halus agar permukaan panah selalu terbaca jelas dari belakang
  arrowGroup.add(arrowMesh);
  scene.add(arrowGroup);

  let state = 'pickup'; // 'pickup' | 'deliver' | 'cooldown'
  let pointA = spots[0];
  let pointB = spots[3];
  let timeLeft = 90;
  let money = 0;
  let completedCount = 0;
  let cooldownTimer = 0;
  let animTime = 0;
  let firstMission = true;

  function startNewMission(px, pz) {
    if (firstMission) {
      // Misi pertama: Titik A tepat di dekat Alun-Alun Surya di utara agar langsung terlihat jelas
      firstMission = false;
      pointA = spots[0]; // (7.5, -27)
      pointB = spots[1]; // Menara Utara (57.5, -81)
    } else {
      // Pilih Titik A berjarak sedang dari pemain
      const shuffled = [...spots].sort(() => rng() - 0.5);
      pointA = shuffled.find((s) => Math.hypot(s.x - px, s.z - pz) > 45) || shuffled[0];
      // Pilih Titik B yang cukup jauh dari Titik A
      pointB =
        shuffled.find((s) => s !== pointA && Math.hypot(s.x - pointA.x, s.z - pointA.z) > 95) ||
        shuffled.find((s) => s !== pointA) ||
        spots[0];
    }

    const distAB = Math.hypot(pointB.x - pointA.x, pointB.z - pointA.z);
    timeLeft = Math.round(65 + distAB * 0.25);
    state = 'pickup';

    beaconA.group.position.set(pointA.x, 0, pointA.z);
    beaconA.group.visible = true;
    beaconB.group.position.set(pointB.x, 0, pointB.z);
    beaconB.group.visible = false;
    arrowGroup.visible = true;
  }

  // Mulai misi pertama segera agar HUD, peta mini, dan panah langsung aktif
  startNewMission(3.5, 50);

  function addMoney(amount) {
    money = Math.max(0, money + amount);
  }

  function update(dt, player, callbacks = {}) {
    animTime += dt;
    const px = player.vehicle ? player.vehicle.x : player.x;
    const pz = player.vehicle ? player.vehicle.z : player.z;
    const arrowY = player.vehicle ? 2.55 : 2.5;

    if (state === 'cooldown') {
      arrowGroup.visible = false;
      cooldownTimer -= dt;
      if (cooldownTimer <= 0) {
        startNewMission(px, pz);
        if (callbacks.onNewMission) {
          callbacks.onNewMission(`Misi baru: Ambil paket di ${pointA.name}`);
        }
      }
      return;
    }

    // Hitung mundur waktu misi
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = 'cooldown';
      cooldownTimer = 3.0;
      beaconA.group.visible = false;
      beaconB.group.visible = false;
      arrowGroup.visible = false;
      if (callbacks.onFail) {
        callbacks.onFail('WAKTU HABIS! Menyiapkan misi baru...');
      }
      return;
    }

    // Animasi suar & paket melayang
    const pulse = 1 + Math.sin(animTime * 4) * 0.08;
    if (state === 'pickup') {
      beaconA.ring.scale.setScalar(pulse);
      if (beaconA.parcel) {
        beaconA.parcel.rotation.y = animTime * 1.8;
        beaconA.parcel.position.y = 1.6 + Math.sin(animTime * 3) * 0.28;
      }
    } else if (state === 'deliver') {
      beaconB.ring.scale.setScalar(pulse);
    }

    const activeTarget = state === 'pickup' ? pointA : pointB;
    const dx = activeTarget.x - px;
    const dz = activeTarget.z - pz;
    const dist = Math.hypot(dx, dz);

    // Perbarui posisi & arah panah 3D di atas pemain/mobil
    const targetHeading = Math.atan2(-dx, -dz);
    arrowGroup.visible = true;
    arrowGroup.position.set(px, arrowY + Math.sin(animTime * 5) * 0.14, pz);
    arrowGroup.rotation.y = targetHeading;
    if (state === 'pickup') {
      arrowMat.color.set('#ffbe2e');
      arrowMat.emissive.set('#ff9900');
    } else {
      arrowMat.color.set('#2be078');
      arrowMat.emissive.set('#14b856');
    }

    // Radius pengambilan/pengantaran
    const triggerRadius = player.vehicle ? 5.2 : 3.8;
    if (dist <= triggerRadius) {
      if (state === 'pickup') {
        state = 'deliver';
        timeLeft += 20; // bonus waktu ambil paket
        beaconA.group.visible = false;
        beaconB.group.visible = true;
        if (callbacks.onPickup) {
          callbacks.onPickup(`Paket diambil! Antar ke ${pointB.name} (+20 dtk)`);
        }
      } else if (state === 'deliver') {
        completedCount++;
        const reward = 250 + Math.round(timeLeft * 3);
        money += reward;
        state = 'cooldown';
        cooldownTimer = 3.2;
        beaconB.group.visible = false;
        arrowGroup.visible = false;
        if (callbacks.onComplete) {
          callbacks.onComplete(`MISI SELESAI! +$${reward}`, reward);
        }
      }
    }
  }

  function getInfo(player) {
    const px = player.vehicle ? player.vehicle.x : player.x;
    const pz = player.vehicle ? player.vehicle.z : player.z;
    const target = state === 'pickup' ? pointA : state === 'deliver' ? pointB : null;
    const dist = target ? Math.round(Math.hypot(target.x - px, target.z - pz)) : 0;
    return {
      state,
      target,
      pointA,
      pointB,
      dist,
      timeLeft: Math.max(0, timeLeft),
      money,
      completedCount,
    };
  }

  return {
    update,
    startNewMission,
    addMoney,
    getInfo,
    // Ekspor ROAD_COORDS referensi bila dibutuhkan
    spots,
  };
}
