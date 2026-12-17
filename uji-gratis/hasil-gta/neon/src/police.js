// Sistem buronan (1-3 bintang) dan pengejaran mobil polisi AI.
// Status buronan hilang bila pemain menjauh selama 30 detik.
import {
  ROAD_COORDS,
  LANE_OFFSET,
  MAX_WANTED_LEVEL,
  WANTED_ESCAPE_SECONDS,
  clamp,
  normalizeAngle,
  forwardFromHeading,
} from './config.js';
import {
  createVehicle,
  updateVehiclePhysics,
  updatePoliceLightbar,
  setVehicleNightFactor,
} from './vehicles.js';

export function createPoliceSystem(scene, allVehicles) {
  const policeCars = [];
  let wantedLevel = 0;
  let escapeTimer = WANTED_ESCAPE_SECONDS;
  let isEvading = false;
  let crimeCooldown = 0;
  let bustedTimer = 0;
  let currentNightFactor = 0;

  // Titik spawn polisi di berbagai ruas jalan
  const spawnCandidates = [];
  for (let ix = 0; ix < ROAD_COORDS.length; ix++) {
    for (let iz = 0; iz < ROAD_COORDS.length; iz++) {
      spawnCandidates.push({ x: ROAD_COORDS[ix] + LANE_OFFSET, z: ROAD_COORDS[iz] });
    }
  }

  function spawnPoliceCar(px, pz) {
    // Pilih titik jalan yang berjarak 45..95 m dari pemain agar tidak muncul tiba-tiba tepat di depan mata
    let best = spawnCandidates[0];
    let bestScore = Infinity;
    for (const cand of spawnCandidates) {
      const d = Math.hypot(cand.x - px, cand.z - pz);
      if (d < 40) continue;
      const score = Math.abs(d - 64);
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    const heading = Math.atan2(-(px - best.x), -(pz - best.z));
    const v = createVehicle({
      type: 'police',
      x: best.x,
      z: best.z,
      heading,
      isTraffic: false,
    });
    v.sirenActive = true;
    setVehicleNightFactor(v, currentNightFactor);
    scene.add(v.mesh);
    allVehicles.push(v);

    policeCars.push({
      vehicle: v,
      stuckTimer: 0,
      reverseTimer: 0,
    });
  }

  function despawnAllPolice() {
    for (const pc of policeCars) {
      // Jangan hapus jika mobil polisi sedang dikendarai pemain!
      if (pc.vehicle.isPlayerCar) {
        pc.vehicle.sirenActive = false;
        continue;
      }
      scene.remove(pc.vehicle.mesh);
      const idx = allVehicles.indexOf(pc.vehicle);
      if (idx >= 0) allVehicles.splice(idx, 1);
    }
    policeCars.length = 0;
  }

  // Naikkan level buronan (1 sampai 3 bintang)
  function addCrime(severity = 1, playerPos, onNotify) {
    if (crimeCooldown > 0 && severity <= 1) return false;
    crimeCooldown = 2.0;

    const prev = wantedLevel;
    wantedLevel = clamp(wantedLevel + severity, 1, MAX_WANTED_LEVEL);
    escapeTimer = WANTED_ESCAPE_SECONDS;
    isEvading = false;

    // Pastikan jumlah mobil polisi aktif sesuai level buronan (1..3)
    while (policeCars.length < wantedLevel) {
      spawnPoliceCar(playerPos.x, playerPos.z);
    }

    if (onNotify && wantedLevel > prev) {
      onNotify(`BURONAN LEVEL ${wantedLevel}! Polisi mengejar!`);
    }
    return wantedLevel > prev;
  }

  function clearWanted() {
    wantedLevel = 0;
    escapeTimer = WANTED_ESCAPE_SECONDS;
    isEvading = false;
    bustedTimer = 0;
    despawnAllPolice();
  }

  function setNightFactor(nf) {
    currentNightFactor = nf;
    for (const pc of policeCars) {
      setVehicleNightFactor(pc.vehicle, nf);
    }
  }

  // Navigasi kejar cerdas: mengikuti jalan kisi jika jauh, langsung mengejar jika dekat / sejalur
  function computePoliceTarget(v, targetX, targetZ) {
    const dx = targetX - v.x;
    const dz = targetZ - v.z;
    const dist = Math.hypot(dx, dz);

    // Jika dekat atau sudah sejalan di poros jalan yang sama, kejar langsung!
    const nearSameRoadX = Math.abs(dx) < 12;
    const nearSameRoadZ = Math.abs(dz) < 12;
    if (dist < 28 || nearSameRoadX || nearSameRoadZ) {
      return { x: targetX, z: targetZ };
    }

    // Jika jauh & terhalang blok gedung: pilih persimpangan terdekat yang mendekatkan ke pemain
    const nearestRoadX = ROAD_COORDS.reduce((best, r) =>
      Math.abs(r - v.x) < Math.abs(best - v.x) ? r : best
    );
    const nearestRoadZ = ROAD_COORDS.reduce((best, r) =>
      Math.abs(r - v.z) < Math.abs(best - v.z) ? r : best
    );

    const onNSRoad = Math.abs(v.x - nearestRoadX) < 7.5;
    const onEWRoad = Math.abs(v.z - nearestRoadZ) < 7.5;

    if (onNSRoad && !onEWRoad) {
      // Menuju persimpangan Z yang paling dekat dengan pemain
      const targetRoadZ = ROAD_COORDS.reduce((best, r) =>
        Math.abs(r - targetZ) < Math.abs(best - targetZ) ? r : best
      );
      return { x: nearestRoadX, z: targetRoadZ };
    }
    if (onEWRoad && !onNSRoad) {
      const targetRoadX = ROAD_COORDS.reduce((best, r) =>
        Math.abs(r - targetX) < Math.abs(best - targetX) ? r : best
      );
      return { x: targetRoadX, z: nearestRoadZ };
    }

    // Di persimpangan: pilih sumbu dengan jarak lebih besar ke pemain
    if (Math.abs(dx) > Math.abs(dz)) {
      return { x: targetX, z: nearestRoadZ };
    }
    return { x: nearestRoadX, z: targetZ };
  }

  // Mengembalikan { nearestDist, escaped, busted }
  function update(dt, player, buildingColliders) {
    if (crimeCooldown > 0) crimeCooldown -= dt;

    if (wantedLevel <= 0) {
      return { nearestDist: Infinity, escaped: false, busted: false };
    }

    const px = player.vehicle ? player.vehicle.x : player.x;
    const pz = player.vehicle ? player.vehicle.z : player.z;
    const playerSpeed = player.vehicle ? Math.abs(player.vehicle.speed) : (player.isMoving ? 6 : 0);

    // Tambah polisi jika mobil polisi sebelumnya dicuri pemain
    let activeCount = 0;
    for (const pc of policeCars) {
      if (!pc.vehicle.isPlayerCar) activeCount++;
    }
    if (activeCount < wantedLevel) {
      spawnPoliceCar(px, pz);
    }

    let nearestDist = Infinity;

    for (let i = 0; i < policeCars.length; i++) {
      const pc = policeCars[i];
      const v = pc.vehicle;
      if (v.isPlayerCar) {
        updatePoliceLightbar(v, dt);
        continue;
      }

      v.sirenActive = true;
      updatePoliceLightbar(v, dt);

      const distToPlayer = Math.hypot(px - v.x, pz - v.z);
      if (distToPlayer < nearestDist) nearestDist = distToPlayer;

      // Deteksi tersangkut di gedung -> mundur sebentar & belok
      if (Math.abs(v.speed) < 1.2 && distToPlayer > 8) {
        pc.stuckTimer += dt;
        if (pc.stuckTimer > 1.3) {
          pc.reverseTimer = 1.1;
          pc.stuckTimer = 0;
        }
      } else {
        pc.stuckTimer = Math.max(0, pc.stuckTimer - dt * 2);
      }

      let throttle = 0;
      let brake = 0;
      let steer = 0;

      if (pc.reverseTimer > 0) {
        pc.reverseTimer -= dt;
        brake = 1;
        steer = (i % 2 === 0 ? 1 : -1) * 0.9;
      } else {
        const nav = computePoliceTarget(v, px, pz);
        const desiredHeading = Math.atan2(-(nav.x - v.x), -(nav.z - v.z));
        const angleErr = normalizeAngle(desiredHeading - v.heading);

        // Hindari gedung tepat di depan hidung
        let avoidSteer = 0;
        const fwd = forwardFromHeading(v.heading);
        const probeX = v.x + fwd.x * 5.2;
        const probeZ = v.z + fwd.z * 5.2;
        for (let bi = 0; bi < buildingColliders.length; bi++) {
          const b = buildingColliders[bi];
          if (probeX > b.minX - 1.2 && probeX < b.maxX + 1.2 && probeZ > b.minZ - 1.2 && probeZ < b.maxZ + 1.2) {
            const cx = (b.minX + b.maxX) * 0.5;
            const cz = (b.minZ + b.maxZ) * 0.5;
            const cross = fwd.x * (cz - v.z) - fwd.z * (cx - v.x);
            avoidSteer = cross >= 0 ? -1 : 1;
            break;
          }
        }

        steer = clamp(angleErr * 1.9 + avoidSteer * 1.1, -1, 1);

        // Atur kecepatan kejar berdasarkan level buronan & jarak
        const levelSpeedCap = 17 + wantedLevel * 3.8; // 20.8 .. 28.4 m/s
        const turnSlowdown = Math.abs(angleErr) > 0.9 ? 0.52 : 1.0;
        const targetSpd = distToPlayer < 7 ? Math.min(8, playerSpeed + 2) : levelSpeedCap * turnSlowdown;

        if (v.speed < targetSpd) throttle = 0.92;
        else brake = 0.45;
      }

      updateVehiclePhysics(v, { throttle, brake, steer, handbrake: false }, dt, buildingColliders);
    }

    // Cek pelarian 30 detik: jika semua polisi cukup jauh (> 42 m), hitung mundur
    if (nearestDist > 42) {
      isEvading = true;
      escapeTimer -= dt;
      if (escapeTimer <= 0) {
        clearWanted();
        return { nearestDist: Infinity, escaped: true, busted: false };
      }
    } else {
      isEvading = false;
      escapeTimer = WANTED_ESCAPE_SECONDS;
    }

    // Cek tertangkap jika polisi sangat dekat (< 8.5 m) & pemain berhenti cukup lama
    if (nearestDist < 8.5 && playerSpeed < 1.5) {
      bustedTimer += dt;
      if (bustedTimer >= 3.0) {
        clearWanted();
        return { nearestDist: Infinity, escaped: false, busted: true };
      }
    } else {
      bustedTimer = Math.max(0, bustedTimer - dt * 1.5);
    }

    return { nearestDist, escaped: false, busted: false };
  }

  return {
    policeCars,
    addCrime,
    clearWanted,
    setNightFactor,
    update,
    getWantedLevel: () => wantedLevel,
    getEscapeTimer: () => escapeTimer,
    getIsEvading: () => isEvading,
  };
}
