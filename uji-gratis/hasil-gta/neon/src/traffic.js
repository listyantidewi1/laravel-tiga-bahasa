// Sistem lalu lintas AI: 12 mobil berjalan mengikuti jalur kanan kisi jalan,
// berhenti di lampu merah/kuning, berbelok mulus di persimpangan, dan menghindari tabrakan.
import {
  GRID_BLOCKS,
  ROAD_COORDS,
  ROAD_WIDTH,
  LANE_OFFSET,
  CAR_COLORS,
  createRng,
  clamp,
  lerp,
  lerpAngle,
  forwardFromHeading,
} from './config.js';
import { createVehicle, syncVehicleTransform } from './vehicles.js';

// 0: Utara (-Z), 1: Timur (+X), 2: Selatan (+Z), 3: Barat (-X)
const DIRS = [
  { dx: 0, dz: -1, heading: 0, axis: 'NS' },
  { dx: 1, dz: 0, heading: -Math.PI / 2, axis: 'EW' },
  { dx: 0, dz: 1, heading: Math.PI, axis: 'NS' },
  { dx: -1, dz: 0, heading: Math.PI / 2, axis: 'EW' },
];

function lanePointAt(ix, iz, dir, alongOffset) {
  const rx = ROAD_COORDS[ix];
  const rz = ROAD_COORDS[iz];
  if (dir === 0) return { x: rx + LANE_OFFSET, z: rz + alongOffset }; // ke Utara (-Z)
  if (dir === 1) return { x: rx - alongOffset, z: rz + LANE_OFFSET }; // ke Timur (+X)
  if (dir === 2) return { x: rx - LANE_OFFSET, z: rz - alongOffset }; // ke Selatan (+Z)
  return { x: rx + alongOffset, z: rz - LANE_OFFSET };                 // ke Barat (-X)
}

function getValidNextDirs(ix, iz, curDir) {
  const reverseDir = (curDir + 2) % 4;
  const maxIdx = GRID_BLOCKS; // 4
  const valid = [];
  for (let d = 0; d < 4; d++) {
    if (d === reverseDir) continue;
    const nix = ix + DIRS[d].dx;
    const niz = iz + DIRS[d].dz;
    if (nix >= 0 && nix <= maxIdx && niz >= 0 && niz <= maxIdx) {
      valid.push(d);
    }
  }
  return valid.length ? valid : [reverseDir];
}

export function createTrafficSystem(scene, allVehicles) {
  const rng = createRng(998877);
  const agents = [];
  const types = ['sedan', 'hatchback', 'sedan', 'van'];

  // Tempatkan 12 mobil lalu lintas tersebar di berbagai ruas jalan
  // (termasuk di sekitar persimpangan pusat agar lalu lintas & lampu merah langsung terlihat)
  const spawnSlots = [
    { ix: 2, iz: 2, dir: 0, t: 0.22 }, // Melaju di Jl. Tengah dekat persimpangan pusat
    { ix: 1, iz: 2, dir: 1, t: 0.62 }, // Mendekati lampu lalu lintas pusat dari Barat
    { ix: 3, iz: 2, dir: 3, t: 0.55 }, // Mendekati lampu lalu lintas pusat dari Timur
    { ix: 2, iz: 1, dir: 2, t: 0.45 }, // Melaju ke Selatan di jalur berlawanan Jl. Tengah
    { ix: 2, iz: 2, dir: 1, t: 0.35 }, // Melaju ke Timur di sebelah taman
    { ix: 1, iz: 1, dir: 1, t: 0.4 },
    { ix: 3, iz: 3, dir: 3, t: 0.4 },
    { ix: 0, iz: 3, dir: 0, t: 0.5 },
    { ix: 4, iz: 1, dir: 2, t: 0.5 },
    { ix: 1, iz: 4, dir: 1, t: 0.45 },
    { ix: 3, iz: 0, dir: 3, t: 0.45 },
    { ix: 2, iz: 3, dir: 2, t: 0.25 }, // Jalur selatan berlawanan arah mobil starter
  ];

  for (let i = 0; i < spawnSlots.length; i++) {
    const slot = spawnSlots[i];
    const dInfo = DIRS[slot.dir];
    const nextIx = slot.ix + dInfo.dx;
    const nextIz = slot.iz + dInfo.dz;

    const pStart = lanePointAt(slot.ix, slot.iz, slot.dir, -ROAD_WIDTH / 2 - 1);
    const pEnd = lanePointAt(nextIx, nextIz, slot.dir, ROAD_WIDTH / 2 + 1);
    const x = lerp(pStart.x, pEnd.x, slot.t);
    const z = lerp(pStart.z, pEnd.z, slot.t);

    const type = types[i % types.length];
    const color = CAR_COLORS[(i + 1) % CAR_COLORS.length];
    const vehicle = createVehicle({
      type,
      color,
      x,
      z,
      heading: dInfo.heading,
      isTraffic: true,
    });
    scene.add(vehicle.mesh);
    allVehicles.push(vehicle);

    agents.push({
      vehicle,
      dir: slot.dir,
      targetIx: nextIx,
      targetIz: nextIz,
      cruiseSpeed: 10.5 + rng() * 3.8,
      state: 'straight', // 'straight' | 'turning'
      turnT: 0,
      turnLen: 12,
      p0: { x: 0, z: 0 },
      p1: { x: 0, z: 0 },
      p2: { x: 0, z: 0 },
      nextDir: slot.dir,
      honkCooldown: 0,
      stunTimer: 0,
    });
  }

  function startIntersectionTurn(ag) {
    const ix = ag.targetIx;
    const iz = ag.targetIz;
    const choices = getValidNextDirs(ix, iz, ag.dir);
    // Lebih sering jalan lurus jika memungkinkan
    let chosen = choices[Math.floor(rng() * choices.length)];
    if (choices.includes(ag.dir) && rng() < 0.52) {
      chosen = ag.dir;
    }

    const entryDist = ROAD_WIDTH / 2 + 1.0; // 8.0m sebelum pusat persimpangan
    const p0 = { x: ag.vehicle.x, z: ag.vehicle.z };
    const p2 = lanePointAt(ix, iz, chosen, -entryDist);

    let p1;
    if (chosen === ag.dir) {
      p1 = { x: (p0.x + p2.x) * 0.5, z: (p0.z + p2.z) * 0.5 };
    } else if (DIRS[ag.dir].axis === 'NS') {
      // Masuk jalur x tetap, keluar jalur z tetap
      p1 = { x: p0.x, z: p2.z };
    } else {
      p1 = { x: p2.x, z: p0.z };
    }

    ag.p0 = p0;
    ag.p1 = p1;
    ag.p2 = p2;
    ag.nextDir = chosen;
    ag.turnT = 0;
    ag.turnLen = Math.max(
      7,
      Math.hypot(p1.x - p0.x, p1.z - p0.z) + Math.hypot(p2.x - p1.x, p2.z - p1.z)
    );
    ag.state = 'turning';
  }

  function update(dt, trafficSignal, allVehiclesList, player, audio) {
    for (let i = 0; i < agents.length; i++) {
      const ag = agents[i];
      const v = ag.vehicle;

      // Jika mobil ini baru diambil alih pemain, hentikan kontrol AI-nya
      if (!v.isTraffic || v.isPlayerCar) continue;

      if (ag.honkCooldown > 0) ag.honkCooldown -= dt;
      if (ag.stunTimer > 0) {
        ag.stunTimer -= dt;
        v.speed = lerp(v.speed, 0, clamp(dt * 4, 0, 1));
        syncVehicleTransform(v);
        continue;
      }

      const fwd = forwardFromHeading(v.heading);
      let desiredSpeed = ag.cruiseSpeed;
      let blockedByPlayer = false;

      // 1. Cek kendaraan lain di depan pada jalur yang sama
      for (let j = 0; j < allVehiclesList.length; j++) {
        const other = allVehiclesList[j];
        if (other === v) continue;
        const dx = other.x - v.x;
        const dz = other.z - v.z;
        const distSq = dx * dx + dz * dz;
        if (distSq > 16 * 16) continue;

        const ahead = dx * fwd.x + dz * fwd.z;
        if (ahead <= 0.5 || ahead > 15) continue;

        const side = Math.abs(dx * (-fwd.z) + dz * fwd.x);
        if (side < 2.25) {
          if (ahead < 6.4) {
            desiredSpeed = 0;
            if (other.isPlayerCar) blockedByPlayer = true;
          } else {
            desiredSpeed = Math.min(desiredSpeed, ((ahead - 6.0) / 9.0) * ag.cruiseSpeed);
          }
        }
      }

      // 2. Cek pemain berjalan kaki tepat di depan
      if (!player.vehicle) {
        const px = player.x - v.x;
        const pz = player.z - v.z;
        const ahead = px * fwd.x + pz * fwd.z;
        const side = Math.abs(px * (-fwd.z) + pz * fwd.x);
        if (ahead > 0.5 && ahead < 8.5 && side < 1.8) {
          desiredSpeed = 0;
          blockedByPlayer = true;
        }
      }

      // Klakson singkat bila dihalangi pemain
      if (blockedByPlayer && v.speed < 0.8 && ag.honkCooldown <= 0) {
        ag.honkCooldown = 4.5 + rng() * 3;
        const distPlayer = Math.hypot(v.x - player.x, v.z - player.z);
        if (audio && distPlayer < 26) {
          audio.playTrafficHonk(clamp(1 - distPlayer / 26, 0.1, 0.7));
        }
      }

      if (ag.state === 'straight') {
        const dInfo = DIRS[ag.dir];
        const interX = ROAD_COORDS[ag.targetIx];
        const interZ = ROAD_COORDS[ag.targetIz];
        // Jarak sepanjang arah gerak menuju pusat persimpangan
        const distToCenter = (interX - v.x) * dInfo.dx + (interZ - v.z) * dInfo.dz;

        // Cek lampu lalu lintas di 9 persimpangan dalam (indeks 1..3)
        const hasLight =
          ag.targetIx >= 1 &&
          ag.targetIx <= GRID_BLOCKS - 1 &&
          ag.targetIz >= 1 &&
          ag.targetIz <= GRID_BLOCKS - 1;

        if (hasLight && distToCenter > 8.2 && distToCenter < 19.5) {
          const sig = trafficSignal.getState(dInfo.axis);
          if (sig === 'red' || sig === 'yellow') {
            if (distToCenter < 11.2) {
              desiredSpeed = 0;
            } else {
              desiredSpeed = Math.min(desiredSpeed, (distToCenter - 10.2) * 1.4);
            }
          }
        }

        // Kecepatan mulus
        const rate = desiredSpeed < v.speed ? 18 : 7.5;
        v.isBraking = desiredSpeed < v.speed - 0.6 || desiredSpeed < 0.2;
        if (v.speed < desiredSpeed) v.speed = Math.min(desiredSpeed, v.speed + rate * dt);
        else v.speed = Math.max(desiredSpeed, v.speed - rate * dt);

        // Gerak maju + kembali lembut ke tengah lajur
        const laneTarget = lanePointAt(ag.targetIx, ag.targetIz, ag.dir, 0);
        if (dInfo.axis === 'NS') {
          v.z += dInfo.dz * v.speed * dt;
          v.x = lerp(v.x, laneTarget.x, clamp(dt * 3.5, 0, 1));
        } else {
          v.x += dInfo.dx * v.speed * dt;
          v.z = lerp(v.z, laneTarget.z, clamp(dt * 3.5, 0, 1));
        }

        v.heading = lerpAngle(v.heading, dInfo.heading, clamp(dt * 6, 0, 1));
        v.steerAngle = lerp(v.steerAngle, 0, clamp(dt * 8, 0, 1));
        v.wheelSpin -= (v.speed * dt) / 0.38;

        // Masuk persimpangan?
        if (distToCenter <= ROAD_WIDTH / 2 + 1.2) {
          startIntersectionTurn(ag);
        }
      } else {
        // Sedang berbelok / melintasi persimpangan mengikuti kurva Bezier kuadratik
        const turnSpeedCap = ag.nextDir === ag.dir ? ag.cruiseSpeed : Math.min(ag.cruiseSpeed, 7.6);
        desiredSpeed = Math.min(desiredSpeed, turnSpeedCap);

        const rate = desiredSpeed < v.speed ? 18 : 7.5;
        v.isBraking = desiredSpeed < v.speed - 0.6 || desiredSpeed < 0.2;
        if (v.speed < desiredSpeed) v.speed = Math.min(desiredSpeed, v.speed + rate * dt);
        else v.speed = Math.max(desiredSpeed, v.speed - rate * dt);

        ag.turnT += (v.speed * dt) / ag.turnLen;
        const t = clamp(ag.turnT, 0, 1);
        const omt = 1 - t;

        const nx = omt * omt * ag.p0.x + 2 * omt * t * ag.p1.x + t * t * ag.p2.x;
        const nz = omt * omt * ag.p0.z + 2 * omt * t * ag.p1.z + t * t * ag.p2.z;
        const tx = 2 * omt * (ag.p1.x - ag.p0.x) + 2 * t * (ag.p2.x - ag.p1.x);
        const tz = 2 * omt * (ag.p1.z - ag.p0.z) + 2 * t * (ag.p2.z - ag.p1.z);

        v.x = nx;
        v.z = nz;
        if (tx * tx + tz * tz > 1e-4) {
          const targetH = Math.atan2(-tx, -tz);
          const diff = targetH - v.heading;
          v.heading = lerpAngle(v.heading, targetH, clamp(dt * 12, 0, 1));
          v.steerAngle = clamp(diff * 1.1, -0.45, 0.45);
        }
        v.wheelSpin -= (v.speed * dt) / 0.38;

        if (ag.turnT >= 1) {
          ag.dir = ag.nextDir;
          const nd = DIRS[ag.dir];
          ag.targetIx = clamp(ag.targetIx + nd.dx, 0, GRID_BLOCKS);
          ag.targetIz = clamp(ag.targetIz + nd.dz, 0, GRID_BLOCKS);
          ag.state = 'straight';
        }
      }

      syncVehicleTransform(v);
    }
  }

  function stunVehicle(vehicle) {
    const ag = agents.find((a) => a.vehicle === vehicle);
    if (ag) ag.stunTimer = 1.6;
  }

  return {
    agents,
    update,
    stunVehicle,
  };
}
