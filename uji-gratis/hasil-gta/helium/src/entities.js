// Karakter pemain & pejalan kaki AI (berjalan di trotoar, kabur saat mobil mendekat).
import * as THREE from 'three';
import {
  BLOCK_CENTERS,
  BLOCK_SIZE,
  SIDEWALK_WIDTH,
  SIDEWALK_HEIGHT,
  PLAYER_WALK_SPEED,
  mulberry32,
  clamp,
} from './config.js';
import { resolveWorldCollision } from './vehicles.js';

function createPersonMesh(shirtColor, pantsColor, skinColor = '#e2b998', hairColor = '#2a221d') {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9 });

  // Kaki
  const legGeo = new THREE.BoxGeometry(0.18, 0.62, 0.18);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.11, 0.62, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.y = -0.31;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.11, 0.62, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.y = -0.31;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);

  // Badan
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.24), shirtMat);
  torso.position.y = 0.92;
  torso.castShadow = true;

  // Lengan
  const armGeo = new THREE.BoxGeometry(0.14, 0.5, 0.14);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.31, 1.16, 0);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.y = -0.22;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.31, 1.16, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.y = -0.22;
  rightArmPivot.add(rightArm);

  // Kepala & rambut
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
  head.position.y = 1.4;
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.34), hairMat);
  hair.position.y = 1.54;

  root.add(leftLegPivot, rightLegPivot, torso, leftArmPivot, rightArmPivot, head, hair);

  return { root, leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot };
}

function animatePerson(rig, speed, dt, phaseObj) {
  if (speed > 0.25) {
    phaseObj.phase += dt * (4.5 + speed * 0.9);
    const swing = Math.sin(phaseObj.phase) * clamp(speed * 0.085, 0.25, 0.85);
    rig.leftLegPivot.rotation.x = swing;
    rig.rightLegPivot.rotation.x = -swing;
    rig.leftArmPivot.rotation.x = -swing * 0.85;
    rig.rightArmPivot.rotation.x = swing * 0.85;
  } else {
    const damp = Math.min(1, dt * 10);
    rig.leftLegPivot.rotation.x *= 1 - damp;
    rig.rightLegPivot.rotation.x *= 1 - damp;
    rig.leftArmPivot.rotation.x *= 1 - damp;
    rig.rightArmPivot.rotation.x *= 1 - damp;
  }
}

export function createPlayer(scene, spawn) {
  const rig = createPersonMesh('#e85d3f', '#27384d', '#e8be9c', '#261e1a');
  scene.add(rig.root);

  const player = {
    x: spawn.x,
    z: spawn.z,
    yaw: spawn.yaw,
    speed: 0,
    inVehicle: false,
    phase: 0,
    rig,
  };
  rig.root.position.set(player.x, 0, player.z);
  rig.root.rotation.y = player.yaw;
  return player;
}

export function updatePlayerOnFoot(player, input, dt, colliders, playerCar) {
  const fwd = input.forward; // W=+1, S=-1
  const strafe = input.steer; // D=+1, A=-1

  // Gerak relatif terhadap orientasi pemain (belok dengan A/D jika mundur atau strafe natural berbasis kamera)
  // Supaya cek otomatis `W` jalan lurus ke mobil dan kontrol terasa sangat intuitif:
  // kita gunakan arah hadap kamera (yaw) untuk bergerak.
  const moveX = -Math.sin(player.camYaw || 0) * fwd + Math.cos(player.camYaw || 0) * strafe;
  const moveZ = -Math.cos(player.camYaw || 0) * fwd - Math.sin(player.camYaw || 0) * strafe;
  const len = Math.hypot(moveX, moveZ);

  if (len > 0.01) {
    const nx = moveX / len;
    const nz = moveZ / len;
    player.speed = PLAYER_WALK_SPEED;
    player.x += nx * player.speed * dt;
    player.z += nz * player.speed * dt;
    player.yaw = Math.atan2(-nx, -nz);
  } else {
    player.speed = 0;
  }

  resolveWorldCollision(player, 0.55, colliders, 0);

  // Jaga pemain agar tidak menembus masuk ke tengah mobil saat berjalan kaki
  if (playerCar) {
    const dx = player.x - playerCar.x;
    const dz = player.z - playerCar.z;
    const d = Math.hypot(dx, dz);
    const minDist = 1.95;
    if (d < minDist && d > 0.001) {
      player.x = playerCar.x + (dx / d) * minDist;
      player.z = playerCar.z + (dz / d) * minDist;
    }
  }

  player.rig.root.visible = true;
  player.rig.root.position.set(player.x, 0, player.z);
  player.rig.root.rotation.y = player.yaw;
  animatePerson(player.rig, player.speed, dt, player);
}

/**
 * Pejalan kaki berjalan mengelilingi trotoar tiap blok dan lari menjauh jika mobil pemain dekat.
 */
export function createPedestrians(scene, count = 22) {
  const rand = mulberry32(9091);
  const shirtPalette = ['#d9534f', '#3b82c4', '#4da36d', '#e5a93c', '#8a5ca8', '#e07a5f', '#4599a3', '#f0f0ec'];
  const pantsPalette = ['#2c3e50', '#3d405b', '#4f463e', '#2a3338', '#525e68'];
  const skinPalette = ['#f0c9a8', '#dfb089', '#c9936c', '#a9744f'];

  const halfSw = BLOCK_SIZE / 2 - SIDEWALK_WIDTH * 0.48;
  const peds = [];

  for (let i = 0; i < count; i++) {
    const bx = BLOCK_CENTERS[i % BLOCK_CENTERS.length];
    const bz = BLOCK_CENTERS[Math.floor(i / BLOCK_CENTERS.length) % BLOCK_CENTERS.length];
    const dir = rand() > 0.5 ? 1 : -1;
    const side = Math.floor(rand() * 4);
    const along = (rand() * 2 - 1) * halfSw;

    let x = bx;
    let z = bz;
    if (side === 0) { x = bx + along; z = bz - halfSw; }
    else if (side === 1) { x = bx + halfSw; z = bz + along; }
    else if (side === 2) { x = bx + along; z = bz + halfSw; }
    else { x = bx - halfSw; z = bz + along; }

    const rig = createPersonMesh(
      shirtPalette[Math.floor(rand() * shirtPalette.length)],
      pantsPalette[Math.floor(rand() * pantsPalette.length)],
      skinPalette[Math.floor(rand() * skinPalette.length)]
    );
    rig.root.position.set(x, SIDEWALK_HEIGHT, z);
    scene.add(rig.root);

    peds.push({
      rig,
      bx,
      bz,
      halfSw,
      side,
      dir,
      x,
      z,
      yaw: 0,
      speed: 1.7 + rand() * 1.1,
      baseSpeed: 1.7 + rand() * 1.1,
      fleeing: false,
      fleeTimer: 0,
      knockTimer: 0, // saat tertabrak jatuh lalu bangkit/reset
      knockVx: 0,
      knockVz: 0,
      phase: rand() * Math.PI * 2,
    });
  }

  function nextCornerTarget(p) {
    const s = p.halfSw;
    if (p.side === 0) return { x: p.bx + p.dir * s, z: p.bz - s };
    if (p.side === 1) return { x: p.bx + s, z: p.bz + p.dir * s };
    if (p.side === 2) return { x: p.bx - p.dir * s, z: p.bz + s };
    return { x: p.bx - s, z: p.bz - p.dir * s };
  }

  function update(dt, playerCar, onHitPed) {
    const carSpeed = Math.abs(playerCar.speed);

    for (const p of peds) {
      // Animasi jatuh / terlempar jika baru saja tertabrak
      if (p.knockTimer > 0) {
        p.knockTimer -= dt;
        p.x += p.knockVx * dt;
        p.z += p.knockVz * dt;
        p.knockVx *= Math.max(0, 1 - dt * 3.5);
        p.knockVz *= Math.max(0, 1 - dt * 3.5);
        p.rig.root.position.set(p.x, SIDEWALK_HEIGHT + 0.35, p.z);
        p.rig.root.rotation.x = Math.PI / 2;
        if (p.knockTimer <= 0) {
          p.rig.root.rotation.x = 0;
          // Kembali ke sudut trotoar blok asalnya
          p.x = p.bx + p.halfSw;
          p.z = p.bz + p.halfSw;
          p.rig.root.position.set(p.x, SIDEWALK_HEIGHT, p.z);
        }
        continue;
      }

      const dx = p.x - playerCar.x;
      const dz = p.z - playerCar.z;
      const d = Math.hypot(dx, dz);

      // Cek tabrakan mobil pemain -> pejalan kaki
      if (d < 1.95 && carSpeed > 3.0) {
        p.knockTimer = 3.0;
        const nx = d > 0.01 ? dx / d : 1;
        const nz = d > 0.01 ? dz / d : 0;
        p.knockVx = nx * (6 + carSpeed * 0.45);
        p.knockVz = nz * (6 + carSpeed * 0.45);
        if (onHitPed) onHitPed(p);
        continue;
      }

      // Jika mobil pemain mendekat, pejalan kaki panik dan lari menjauh!
      if (d < 12.5 && (carSpeed > 2.0 || d < 6.0)) {
        p.fleeing = true;
        p.fleeTimer = 2.6;
      } else if (p.fleeTimer > 0) {
        p.fleeTimer -= dt;
        if (p.fleeTimer <= 0) p.fleeing = false;
      }

      if (p.fleeing) {
        const nx = d > 0.01 ? dx / d : 1;
        const nz = d > 0.01 ? dz / d : 0;
        p.speed = 6.2;
        p.x += nx * p.speed * dt;
        p.z += nz * p.speed * dt;
        p.yaw = Math.atan2(-nx, -nz);
        // Jaga tetap di dekat blok agar tidak hilang jauh
        p.x = clamp(p.x, p.bx - p.halfSw - 1.5, p.bx + p.halfSw + 1.5);
        p.z = clamp(p.z, p.bz - p.halfSw - 1.5, p.bz + p.halfSw + 1.5);
      } else {
        // Patroli mengelilingi trotoar blok
        const target = nextCornerTarget(p);
        const tx = target.x - p.x;
        const tz = target.z - p.z;
        const td = Math.hypot(tx, tz);
        p.speed = p.baseSpeed;
        if (td < 0.65) {
          p.side = (p.side + p.dir + 4) % 4;
        } else {
          const nx = tx / td;
          const nz = tz / td;
          p.x += nx * p.speed * dt;
          p.z += nz * p.speed * dt;
          p.yaw = Math.atan2(-nx, -nz);
        }
      }

      p.rig.root.position.set(p.x, SIDEWALK_HEIGHT, p.z);
      p.rig.root.rotation.y = p.yaw;
      animatePerson(p.rig, p.speed, dt, p);
    }
  }

  return { peds, update };
}
