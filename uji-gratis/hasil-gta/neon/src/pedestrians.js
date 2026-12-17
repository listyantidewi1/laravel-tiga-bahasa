// Sistem pejalan kaki: 26 warga berjalan di trotoar mengelilingi blok,
// berlari menjauh saat didekati mobil pemain, dan bereaksi jika tertabrak.
import {
  SIDEWALK_HEIGHT,
  WORLD_LIMIT,
  createRng,
  clamp,
  lerpAngle,
  resolveCircleAABB,
} from './config.js';
import { createCharacterMesh, animateCharacterLimbs } from './player.js';

const SKIN_TONES = ['#e2b89b', '#c9936d', '#a67251', '#d8a684', '#8b5e42'];
const SHIRT_COLORS = [
  '#3e7cb1', '#c75146', '#4c956c', '#d4a33a', '#7c5c9c',
  '#d97b38', '#3c9199', '#c45b84', '#e0ddd5', '#586675',
];
const PANTS_COLORS = ['#2a313b', '#3d3732', '#26384a', '#4a4a4a', '#594534'];
const HAIR_COLORS = ['#1d1917', '#3d2a1e', '#59412a', '#242428'];

export function createPedestrianSystem(scene, blockData) {
  const rng = createRng(554433);
  const peds = [];
  const count = 26;

  for (let i = 0; i < count; i++) {
    const blk = blockData[i % blockData.length];
    const parts = createCharacterMesh({
      skin: SKIN_TONES[Math.floor(rng() * SKIN_TONES.length)],
      shirt: SHIRT_COLORS[Math.floor(rng() * SHIRT_COLORS.length)],
      pants: PANTS_COLORS[Math.floor(rng() * PANTS_COLORS.length)],
      hair: HAIR_COLORS[Math.floor(rng() * HAIR_COLORS.length)],
    });

    // Sedikit variasi tinggi tubuh
    const scale = 0.9 + rng() * 0.16;
    parts.group.scale.setScalar(scale);
    scene.add(parts.group);

    // Jalur trotoar persegi mengelilingi blok (offset 18.6m dari pusat blok, tepat di tengah trotoar 3m)
    const r = blk.size / 2 - 1.4;
    const waypoints = [
      { x: blk.cx - r, z: blk.cz - r },
      { x: blk.cx + r, z: blk.cz - r },
      { x: blk.cx + r, z: blk.cz + r },
      { x: blk.cx - r, z: blk.cz + r },
    ];
    const cw = rng() > 0.5 ? 1 : -1;
    const startWp = Math.floor(rng() * 4);
    const nextWp = (startWp + cw + 4) % 4;
    const frac = rng();
    const x = waypoints[startWp].x + (waypoints[nextWp].x - waypoints[startWp].x) * frac;
    const z = waypoints[startWp].z + (waypoints[nextWp].z - waypoints[startWp].z) * frac;

    const ped = {
      mesh: parts.group,
      parts,
      x,
      z,
      y: SIDEWALK_HEIGHT,
      heading: 0,
      waypoints,
      wpIndex: nextWp,
      cw,
      walkSpeed: 1.55 + rng() * 0.65,
      fleeSpeed: 5.8 + rng() * 1.4,
      phase: rng() * Math.PI * 2,
      state: 'walk', // 'walk' | 'flee' | 'knocked'
      fleeTimer: 0,
      knockTimer: 0,
      vx: 0,
      vz: 0,
      hitCooldown: 0,
    };
    ped.mesh.position.set(ped.x, ped.y, ped.z);
    peds.push(ped);
  }

  // Mengembalikan jumlah pejalan kaki yang baru tertabrak mobil pemain frame ini
  function update(dt, player, buildingColliders) {
    let hitByPlayerCount = 0;
    const pCar = player.vehicle;
    const carActive = Boolean(pCar);

    for (let i = 0; i < peds.length; i++) {
      const p = peds[i];
      if (p.hitCooldown > 0) p.hitCooldown -= dt;

      // 1. Jika sedang terpental akibat tertabrak
      if (p.state === 'knocked') {
        p.knockTimer -= dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vx *= Math.exp(-5 * dt);
        p.vz *= Math.exp(-5 * dt);
        p.mesh.rotation.x = Math.PI / 2;
        p.mesh.position.set(p.x, 0.22, p.z);

        // Bangun kembali setelah beberapa detik
        if (p.knockTimer <= 0) {
          p.state = 'flee';
          p.fleeTimer = 4.0;
          p.mesh.rotation.x = 0;
        }
        continue;
      }

      // 2. Cek kedekatan & tabrakan dengan mobil pemain
      if (carActive) {
        const dx = p.x - pCar.x;
        const dz = p.z - pCar.z;
        const distSq = dx * dx + dz * dz;
        const absCarSpeed = Math.abs(pCar.speed);

        // Tabrakan langsung dengan mobil pemain
        if (distSq < 2.25 * 2.25 && absCarSpeed > 2.2 && p.hitCooldown <= 0) {
          const d = Math.max(0.2, Math.sqrt(distSq));
          p.state = 'knocked';
          p.knockTimer = 3.5;
          p.hitCooldown = 3.0;
          const push = clamp(absCarSpeed * 0.85, 4, 14);
          p.vx = (dx / d) * push;
          p.vz = (dz / d) * push;
          hitByPlayerCount++;
          continue;
        }

        // Lari menjauh jika pemain mendekat dengan mobil!
        const panicRadius = absCarSpeed > 4 ? 16 : 11;
        if (distSq < panicRadius * panicRadius) {
          p.state = 'flee';
          p.fleeTimer = 3.2;
        }
      }

      // 3. Perilaku gerak (jalan normal di trotoar vs berlari menjauh)
      let moveX = 0;
      let moveZ = 0;
      let speed = p.walkSpeed;

      if (p.state === 'flee') {
        p.fleeTimer -= dt;
        speed = p.fleeSpeed;

        const refX = carActive ? pCar.x : player.x;
        const refZ = carActive ? pCar.z : player.z;
        const fx = p.x - refX;
        const fz = p.z - refZ;
        const flen = Math.hypot(fx, fz);
        if (flen > 0.05) {
          moveX = fx / flen;
          moveZ = fz / flen;
        } else {
          moveX = 1;
        }

        if (p.fleeTimer <= 0) {
          p.state = 'walk';
        }
      } else {
        const wp = p.waypoints[p.wpIndex];
        const tx = wp.x - p.x;
        const tz = wp.z - p.z;
        const dist = Math.hypot(tx, tz);
        if (dist < 1.2) {
          p.wpIndex = (p.wpIndex + p.cw + p.waypoints.length) % p.waypoints.length;
        } else {
          moveX = tx / dist;
          moveZ = tz / dist;
        }
      }

      p.x += moveX * speed * dt;
      p.z += moveZ * speed * dt;

      // Jaga agar tetap di dalam batas kota dan di luar gedung
      const lim = WORLD_LIMIT - 0.8;
      p.x = clamp(p.x, -lim, lim);
      p.z = clamp(p.z, -lim, lim);
      for (let bi = 0; bi < buildingColliders.length; bi++) {
        const box = buildingColliders[bi];
        if (p.x + 1 < box.minX || p.x - 1 > box.maxX || p.z + 1 < box.minZ || p.z - 1 > box.maxZ) {
          continue;
        }
        const hit = resolveCircleAABB(p.x, p.z, 0.45, box);
        if (hit) {
          p.x = hit.x;
          p.z = hit.z;
        }
      }

      if (moveX * moveX + moveZ * moveZ > 1e-4) {
        const targetH = Math.atan2(-moveX, -moveZ);
        p.heading = lerpAngle(p.heading, targetH, clamp(dt * 10, 0, 1));
      }

      const panic = p.state === 'flee';
      p.phase += dt * (panic ? 15 : 6.2);
      animateCharacterLimbs(p.parts, p.phase, panic ? 1.15 : 0.72, panic);

      // Ketinggian trotoar vs aspal
      const nearestX = Math.round(p.x / 54) * 54;
      const nearestZ = Math.round(p.z / 54) * 54;
      const onRoad =
        (Math.abs(nearestX) <= 108 && Math.abs(p.x - nearestX) < 7.0) ||
        (Math.abs(nearestZ) <= 108 && Math.abs(p.z - nearestZ) < 7.0);
      p.y = onRoad ? 0 : SIDEWALK_HEIGHT;

      p.mesh.rotation.x = 0;
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.y = p.heading;
    }

    return hitByPlayerCount;
  }

  return {
    peds,
    update,
  };
}
