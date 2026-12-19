// Sistem buronan (1-3 bintang), pelarian 30 detik, dan pengejaran mobil polisi AI.
import {
  ROAD_POS,
  WANTED_MAX,
  WANTED_ESCAPE_TIME,
  WANTED_SAFE_DISTANCE,
  WANTED_RESET_DISTANCE,
  clamp,
  normalizeAngle,
} from './config.js';
import { createVehicleMesh, updateVehicleVisuals, resolveWorldCollision } from './vehicles.js';

export function createPoliceSystem(scene, colliders) {
  const units = [];
  let wantedLevel = 0; // 0..3
  let escapeTimer = 0;
  let lastCrimeTime = -10;
  let nearestDistance = Infinity;

  function spawnPoliceCar(targetX, targetZ) {
    // Cari titik jalan terdekat yang jaraknya 45-85m dari pemain
    let best = { x: 0, z: -100 };
    let bestScore = Infinity;
    for (const rx of ROAD_POS) {
      for (const rz of ROAD_POS) {
        const d = Math.hypot(rx - targetX, rz - targetZ);
        if (d > 42 && d < 92) {
          const score = Math.abs(d - 60);
          if (score < bestScore) {
            bestScore = score;
            best = { x: rx, z: rz };
          }
        }
      }
    }

    const mesh = createVehicleMesh({ style: 'sedan', isPolice: true });
    const yaw = Math.atan2(-(targetX - best.x), -(targetZ - best.z));
    mesh.root.position.set(best.x, 0, best.z);
    mesh.root.rotation.y = yaw;
    scene.add(mesh.root);

    return {
      mesh,
      x: best.x,
      z: best.z,
      yaw,
      speed: 8,
      steerAngle: 0,
      accelSmooth: 0,
      hitCooldown: 0,
    };
  }

  function addCrime(nowSec, amount = 1, onWantedChange = null) {
    // Batasi agar satu tabrakan tidak langsung memberi banyak bintang sekaligus
    if (nowSec - lastCrimeTime < 1.2) return false;
    lastCrimeTime = nowSec;
    const prev = wantedLevel;
    wantedLevel = clamp(wantedLevel + amount, 0, WANTED_MAX);
    escapeTimer = WANTED_ESCAPE_TIME;
    if (onWantedChange && wantedLevel !== prev) onWantedChange(wantedLevel);
    return true;
  }

  function clearWanted(onWantedChange = null) {
    const prev = wantedLevel;
    wantedLevel = 0;
    escapeTimer = 0;
    nearestDistance = Infinity;
    for (const u of units) scene.remove(u.mesh.root);
    units.length = 0;
    if (onWantedChange && prev !== 0) onWantedChange(0);
  }

  function update(dt, timeSec, nightFactor, targetPos, playerCar, onBustedBump, onWantedChange) {
    // Sesuaikan jumlah mobil polisi aktif dengan bintang buronan
    while (units.length < wantedLevel) {
      units.push(spawnPoliceCar(targetPos.x, targetPos.z));
    }
    while (units.length > wantedLevel) {
      const removed = units.pop();
      scene.remove(removed.mesh.root);
    }

    if (wantedLevel === 0) {
      nearestDistance = Infinity;
      return;
    }

    let minD = Infinity;

    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.hitCooldown > 0) u.hitCooldown -= dt;

      const dx = targetPos.x - u.x;
      const dz = targetPos.z - u.z;
      const d = Math.hypot(dx, dz);
      if (d < minD) minD = d;

      // Arah menuju target + sedikit penghindaran gedung sederhana
      let desiredYaw = Math.atan2(-dx, -dz);

      // Deteksi titik 6m di depan apakah menabrak gedung -> belok ke sisi kosong
      const probeDist = 6.5;
      const fx = -Math.sin(u.yaw);
      const fz = -Math.cos(u.yaw);
      const px = u.x + fx * probeDist;
      const pz = u.z + fz * probeDist;
      let blocked = false;
      for (let c = 0; c < colliders.length; c++) {
        const b = colliders[c];
        if (px > b.minX - 1.5 && px < b.maxX + 1.5 && pz > b.minZ - 1.5 && pz < b.maxZ + 1.5) {
          blocked = true;
          break;
        }
      }
      if (blocked) {
        // Cek apakah belok kiri atau kanan lebih dekat ke target
        const side = Math.sin(normalizeAngle(desiredYaw - u.yaw)) >= 0 ? 1 : -1;
        desiredYaw = u.yaw + side * 1.15;
      }

      const yawDiff = normalizeAngle(desiredYaw - u.yaw);
      const steer = clamp(yawDiff * 1.8, -0.6, 0.6);
      u.steerAngle = steer;

      const topSpeed = 16.5 + wantedLevel * 2.2;
      const wantSpeed = d < 6 ? 8 : Math.abs(yawDiff) > 1.0 ? 10 : topSpeed;
      const prev = u.speed;
      u.speed += (wantSpeed - u.speed) * Math.min(1, dt * 3.2);
      u.accelSmooth = (u.speed - prev) / Math.max(dt, 0.001);

      u.yaw += steer * 2.5 * clamp(u.speed / 8, 0.25, 1) * dt;
      u.x += -Math.sin(u.yaw) * u.speed * dt;
      u.z += -Math.cos(u.yaw) * u.speed * dt;

      resolveWorldCollision(u, 1.5, colliders, 0.25);

      // Jaga jarak antar mobil polisi supaya tidak bertumpuk
      for (let j = i + 1; j < units.length; j++) {
        const o = units[j];
        const sx = u.x - o.x;
        const sz = u.z - o.z;
        const sd = Math.hypot(sx, sz);
        if (sd < 3.4 && sd > 0.001) {
          const push = (3.4 - sd) * 0.5;
          u.x += (sx / sd) * push;
          u.z += (sz / sd) * push;
          o.x -= (sx / sd) * push;
          o.z -= (sz / sd) * push;
        }
      }

      // Tabrakan mobil polisi <-> mobil pemain
      const cdx = playerCar.x - u.x;
      const cdz = playerCar.z - u.z;
      const cd = Math.hypot(cdx, cdz);
      if (cd < 3.0 && cd > 0.001) {
        const nx = cdx / cd;
        const nz = cdz / cd;
        const ov = 3.0 - cd;
        playerCar.x += nx * ov * 0.6;
        playerCar.z += nz * ov * 0.6;
        u.x -= nx * ov * 0.4;
        u.z -= nz * ov * 0.4;
        if (u.hitCooldown <= 0) {
          u.hitCooldown = 1.8;
          if (onBustedBump) onBustedBump();
        }
      }

      u.mesh.root.position.set(u.x, 0, u.z);
      u.mesh.root.rotation.y = u.yaw;
      updateVehicleVisuals(u, nightFactor, false, dt, true, timeSec);
    }

    nearestDistance = minD;

    // Timer pelarian 30 detik jika berhasil menjauh dari semua mobil polisi
    if (minD >= WANTED_SAFE_DISTANCE) {
      escapeTimer -= dt;
      if (escapeTimer <= 0) {
        clearWanted(onWantedChange);
      }
    } else if (minD < WANTED_RESET_DISTANCE) {
      escapeTimer = WANTED_ESCAPE_TIME;
    }
  }

  return {
    units,
    addCrime,
    clearWanted,
    update,
    getState: () => ({
      level: wantedLevel,
      escapeTimer,
      escaping: wantedLevel > 0 && nearestDistance >= WANTED_SAFE_DISTANCE,
      nearestDistance,
    }),
  };
}
