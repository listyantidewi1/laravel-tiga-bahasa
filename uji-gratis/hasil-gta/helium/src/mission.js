// Sistem misi pengantaran paket (ambil di titik A, antar ke titik B dalam batas waktu) + panah 3D.
import * as THREE from 'three';
import { MISSION_START_TIME, MISSION_DELIVER_TIME, mulberry32 } from './config.js';

export function createMissionSystem(scene, spots) {
  const rand = mulberry32(31415);
  let money = 0;
  let phase = 'pickup'; // 'pickup' | 'deliver' | 'cooldown'
  let timeLeft = MISSION_START_TIME;
  let cooldown = 0;
  let reward = 200000;
  let completed = 0;

  // Titik A pertama ditaruh lurus agak di depan agar langsung tampak saat mulai bermain
  let pointA = { x: 3.5, z: -22 };
  let pointB = pickFarSpot(pointA);

  // Penanda titik target (cincin tanah + pilar cahaya transparan + kotak paket)
  const markerGroup = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#ffcf33',
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.6, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;

  const pillarMat = new THREE.MeshBasicMaterial({
    color: '#ffcf33',
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 18, 20, 1, true), pillarMat);
  pillar.position.y = 9;

  const crateGroup = new THREE.Group();
  const crateMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.9, 1.1),
    new THREE.MeshStandardMaterial({ color: '#c48a47', roughness: 0.65 })
  );
  const tapeMat = new THREE.MeshBasicMaterial({ color: '#ffe680' });
  const tape1 = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.18, 1.13), tapeMat);
  const tape2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.93, 1.13), tapeMat);
  crateGroup.add(crateMesh, tape1, tape2);
  crateGroup.position.y = 1.65;

  markerGroup.add(ring, pillar, crateGroup);
  scene.add(markerGroup);

  // Panah 3D penunjuk arah di atas pemain/mobil
  const arrowGroup = new THREE.Group();
  const arrowInner = new THREE.Group();
  arrowInner.rotation.x = -0.32;
  arrowGroup.add(arrowInner);
  const arrowMat = new THREE.MeshStandardMaterial({
    color: '#ffcf33',
    emissive: '#ff9d00',
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.95), arrowMat);
  shaft.position.z = 0.28;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 4), arrowMat);
  tip.rotation.x = -Math.PI / 2;
  tip.rotation.y = Math.PI / 4;
  tip.scale.set(1, 1, 0.45);
  tip.position.z = -0.52;
  arrowInner.add(shaft, tip);
  scene.add(arrowGroup);

  function pickSpot() {
    if (!spots || spots.length === 0) return { x: 25, z: -25 };
    return spots[Math.floor(rand() * spots.length)];
  }

  function pickFarSpot(from) {
    let best = pickSpot();
    for (let i = 0; i < 12; i++) {
      const candidate = pickSpot();
      const d = Math.hypot(candidate.x - from.x, candidate.z - from.z);
      if (d > 58) return candidate;
      if (d > Math.hypot(best.x - from.x, best.z - from.z)) best = candidate;
    }
    return best;
  }

  function startNewMission() {
    pointA = pickSpot();
    pointB = pickFarSpot(pointA);
    phase = 'pickup';
    timeLeft = MISSION_START_TIME;
    reward = 150000 + Math.floor(rand() * 4) * 50000;
  }

  function getActiveTarget() {
    return phase === 'pickup' ? pointA : phase === 'deliver' ? pointB : null;
  }

  function update(dt, timeSec, playerPos, playerInCar, callbacks = {}) {
    if (phase === 'cooldown') {
      cooldown -= dt;
      markerGroup.visible = false;
      arrowGroup.visible = false;
      if (cooldown <= 0) {
        startNewMission();
        if (callbacks.onNewMission) callbacks.onNewMission();
      }
      return;
    }

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      phase = 'cooldown';
      cooldown = 3.0;
      if (callbacks.onFail) callbacks.onFail();
      return;
    }

    const target = getActiveTarget();
    const isPickup = phase === 'pickup';
    const color = isPickup ? '#ffcf33' : '#2ee87c';
    const emissive = isPickup ? '#ff9d00' : '#00b853';

    ringMat.color.set(color);
    pillarMat.color.set(color);
    arrowMat.color.set(color);
    arrowMat.emissive.set(emissive);

    markerGroup.visible = true;
    markerGroup.position.set(target.x, 0, target.z);
    const pulse = 1 + Math.sin(timeSec * 4) * 0.08;
    ring.scale.set(pulse, pulse, 1);
    crateGroup.visible = isPickup;
    crateGroup.rotation.y = timeSec * 1.8;
    crateGroup.position.y = 1.6 + Math.sin(timeSec * 3.2) * 0.25;

    // Panah 3D menunjuk ke target aktif dari atas pemain/mobil
    const dx = target.x - playerPos.x;
    const dz = target.z - playerPos.z;
    const d = Math.hypot(dx, dz);

    arrowGroup.visible = d > 6;
    const arrowY = playerInCar ? 3.8 : 3.25;
    arrowGroup.position.set(playerPos.x, arrowY + Math.sin(timeSec * 4.5) * 0.12, playerPos.z);
    arrowGroup.rotation.y = Math.atan2(-dx, -dz);

    // Cek masuk radius ambil/antar paket
    if (d < 4.5) {
      if (isPickup) {
        phase = 'deliver';
        timeLeft = MISSION_DELIVER_TIME;
        if (callbacks.onPickup) callbacks.onPickup();
      } else {
        money += reward;
        completed += 1;
        const earned = reward;
        phase = 'cooldown';
        cooldown = 2.5;
        if (callbacks.onComplete) callbacks.onComplete(earned);
      }
    }
  }

  return {
    update,
    getState: () => ({
      money,
      phase,
      timeLeft,
      reward,
      completed,
      target: getActiveTarget(),
      pointA,
      pointB,
    }),
  };
}
