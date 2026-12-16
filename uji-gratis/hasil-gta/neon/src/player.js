// Karakter pemain orisinal (low-poly artikulasi): jalan kaki W/A/S/D,
// masuk & keluar mobil dengan tombol E, serta tumbukan dengan gedung & mobil.
import * as THREE from 'three';
import {
  PLAYER_START_POS,
  WORLD_LIMIT,
  SIDEWALK_HEIGHT,
  clamp,
  lerpAngle,
  forwardFromHeading,
  rightFromHeading,
  resolveCircleAABB,
} from './config.js';

export function createCharacterMesh(colors = {}) {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshLambertMaterial({ color: colors.skin || '#d9a47e' });
  const shirtMat = new THREE.MeshLambertMaterial({ color: colors.shirt || '#2f72b8' });
  const pantsMat = new THREE.MeshLambertMaterial({ color: colors.pants || '#2e3540' });
  const hairMat = new THREE.MeshLambertMaterial({ color: colors.hair || '#261e1a' });
  const shoeMat = new THREE.MeshLambertMaterial({ color: '#1b1d20' });

  // Kepala + rambut
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
  head.position.y = 1.6;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.14, 0.39), hairMat);
  hair.position.set(0, 1.75, 0.01);
  group.add(hair);

  // Badan / jaket
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.28), shirtMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  group.add(torso);

  // Lengan kiri & kanan (pivot di bahu)
  const armGeo = new THREE.BoxGeometry(0.16, 0.54, 0.16);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.34, 1.36, 0);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.y = -0.24;
  leftArmPivot.add(leftArm);
  group.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.34, 1.36, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.y = -0.24;
  rightArmPivot.add(rightArm);
  group.add(rightArmPivot);

  // Kaki kiri & kanan (pivot di pinggul)
  const legGeo = new THREE.BoxGeometry(0.2, 0.68, 0.2);
  const shoeGeo = new THREE.BoxGeometry(0.21, 0.14, 0.28);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.78, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.y = -0.34;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.71, -0.04);
  leftLegPivot.add(leftLeg, leftShoe);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.78, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.y = -0.34;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.71, -0.04);
  rightLegPivot.add(rightLeg, rightShoe);
  group.add(rightLegPivot);

  return {
    group,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
  };
}

export function animateCharacterLimbs(parts, phase, intensity, panic = false) {
  const swing = Math.sin(phase) * intensity;
  parts.leftLegPivot.rotation.x = swing * 0.75;
  parts.rightLegPivot.rotation.x = -swing * 0.75;
  if (panic) {
    // Tangan terangkat sedikit saat panik berlari
    parts.leftArmPivot.rotation.x = -2.1 + swing * 0.5;
    parts.rightArmPivot.rotation.x = -2.1 - swing * 0.5;
  } else {
    parts.leftArmPivot.rotation.x = -swing * 0.65;
    parts.rightArmPivot.rotation.x = swing * 0.65;
  }
}

export function createPlayer(scene) {
  const parts = createCharacterMesh({
    skin: '#d9a47e',
    shirt: '#e0632c', // jaket jingga cerah agar mudah dikenali
    pants: '#283645',
    hair: '#1e1916',
  });
  scene.add(parts.group);

  const player = {
    mesh: parts.group,
    parts,
    x: PLAYER_START_POS.x,
    z: PLAYER_START_POS.z,
    heading: PLAYER_START_POS.heading,
    radius: 0.48,
    walkSpeed: 6.8,
    walkPhase: 0,
    isMoving: false,
    vehicle: null, // null = jalan kaki, objek kendaraan = sedang mengemudi
    stepSoundTimer: 0,
  };

  player.mesh.position.set(player.x, 0, player.z);
  player.mesh.rotation.y = player.heading;
  return player;
}

export function updatePlayerOnFoot(player, keys, cameraHeading, dt, buildingColliders, vehicles) {
  let moveFwd = 0;
  let moveRight = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) moveFwd += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) moveFwd -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) moveRight += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) moveRight -= 1;

  const len = Math.hypot(moveFwd, moveRight);
  player.isMoving = len > 0.01;
  let stepped = false;

  if (player.isMoving) {
    moveFwd /= len;
    moveRight /= len;

    const camFwd = forwardFromHeading(cameraHeading);
    const camRight = rightFromHeading(cameraHeading);
    const dx = camFwd.x * moveFwd + camRight.x * moveRight;
    const dz = camFwd.z * moveFwd + camRight.z * moveRight;

    const targetHeading = Math.atan2(-dx, -dz);
    player.heading = lerpAngle(player.heading, targetHeading, 1 - Math.exp(-12 * dt));

    player.x += dx * player.walkSpeed * dt;
    player.z += dz * player.walkSpeed * dt;

    player.walkPhase += dt * 11;
    animateCharacterLimbs(player.parts, player.walkPhase, 1.0, false);

    player.stepSoundTimer -= dt;
    if (player.stepSoundTimer <= 0) {
      player.stepSoundTimer = 0.34;
      stepped = true;
    }
  } else {
    animateCharacterLimbs(player.parts, 0, 0, false);
  }

  // Batas kota
  const lim = WORLD_LIMIT - 0.8;
  player.x = clamp(player.x, -lim, lim);
  player.z = clamp(player.z, -lim, lim);

  // Tumbukan dengan gedung
  for (let i = 0; i < buildingColliders.length; i++) {
    const hit = resolveCircleAABB(player.x, player.z, player.radius, buildingColliders[i]);
    if (hit) {
      player.x = hit.x;
      player.z = hit.z;
    }
  }

  // Tumbukan dengan mobil (agar pemain tidak berjalan menembus mobil)
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const ddx = player.x - v.x;
    const ddz = player.z - v.z;
    if (ddx * ddx + ddz * ddz > 18) continue;

    const fwd = forwardFromHeading(v.heading);
    const offsets = [-v.halfLength * 0.45, 0, v.halfLength * 0.45];
    const minR = v.halfWidth * 0.56 + player.radius;
    for (let c = 0; c < offsets.length; c++) {
      const cx = v.x + fwd.x * offsets[c];
      const cz = v.z + fwd.z * offsets[c];
      const ox = player.x - cx;
      const oz = player.z - cz;
      const dSq = ox * ox + oz * oz;
      if (dSq < minR * minR && dSq > 1e-6) {
        const d = Math.sqrt(dSq);
        const pen = minR - d;
        player.x += (ox / d) * pen;
        player.z += (oz / d) * pen;
      }
    }
  }

  // Sedikit naik saat berdiri di atas trotoar
  const onRoad = isOnRoadCoord(player.x) || isOnRoadCoord(player.z);
  const groundY = onRoad ? 0 : SIDEWALK_HEIGHT;

  player.mesh.position.set(player.x, groundY, player.z);
  player.mesh.rotation.y = player.heading;
  return stepped;
}

function isOnRoadCoord(coord) {
  // Garis tengah jalan: -108, -54, 0, 54, 108, lebar setengah = 7
  const nearest = Math.round(coord / 54) * 54;
  return Math.abs(nearest) <= 108 && Math.abs(coord - nearest) < 7.0;
}

// Cari kendaraan terdekat yang bisa dimasuki
export function findNearestEnterableVehicle(player, vehicles, maxDist = 5.8) {
  let best = null;
  let bestDist = maxDist;
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    // Hanya boleh masuk mobil yang diam atau cukup pelan
    if (Math.abs(v.speed) > 9) continue;
    const d = Math.hypot(v.x - player.x, v.z - player.z);
    if (d < bestDist) {
      bestDist = d;
      best = v;
    }
  }
  return best;
}

// Masuk atau keluar mobil saat menekan E
export function toggleVehicleEntry(player, vehicles, buildingColliders) {
  if (player.vehicle) {
    // Keluar dari mobil: coba sisi kiri dulu, lalu sisi kanan, lalu belakang
    const v = player.vehicle;
    const right = rightFromHeading(v.heading);
    const fwd = forwardFromHeading(v.heading);
    const candidates = [
      { x: v.x - right.x * (v.halfWidth + 1.05), z: v.z - right.z * (v.halfWidth + 1.05) },
      { x: v.x + right.x * (v.halfWidth + 1.05), z: v.z + right.z * (v.halfWidth + 1.05) },
      { x: v.x - fwd.x * (v.halfLength + 1.1), z: v.z - fwd.z * (v.halfLength + 1.1) },
    ];

    let chosen = candidates[0];
    for (const cand of candidates) {
      let blocked = false;
      for (let i = 0; i < buildingColliders.length; i++) {
        if (resolveCircleAABB(cand.x, cand.z, player.radius + 0.1, buildingColliders[i])) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        chosen = cand;
        break;
      }
    }

    v.isPlayerCar = false;
    v.speed *= 0.3;
    player.vehicle = null;
    player.x = clamp(chosen.x, -WORLD_LIMIT + 1, WORLD_LIMIT - 1);
    player.z = clamp(chosen.z, -WORLD_LIMIT + 1, WORLD_LIMIT - 1);
    player.heading = v.heading;
    player.mesh.visible = true;
    player.mesh.position.set(player.x, 0, player.z);
    player.mesh.rotation.y = player.heading;
    return { action: 'exit', vehicle: v };
  }

  // Masuk mobil terdekat
  const target = findNearestEnterableVehicle(player, vehicles);
  if (!target) return { action: 'none', vehicle: null };

  const wasTrafficOrPolice = target.isTraffic || target.isPolice;
  target.isTraffic = false;
  target.isPlayerCar = true;
  player.vehicle = target;
  player.mesh.visible = false;
  player.x = target.x;
  player.z = target.z;
  return { action: 'enter', vehicle: target, stolen: wasTrafficOrPolice };
}
