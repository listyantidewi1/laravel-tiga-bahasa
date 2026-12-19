// Lalu lintas AI: mobil mengikuti jalur jalan raya, berhenti di lampu merah/kuning dan di belakang mobil lain.
import {
  ROAD_POS,
  ROAD_WIDTH,
  LANE_OFFSET,
  CAR_COLORS,
  mulberry32,
  clamp,
  lerpAngle,
} from './config.js';
import { createVehicleMesh, updateVehicleVisuals } from './vehicles.js';

const styles = ['sedan', 'suv', 'van', 'sport', 'sedan'];

function laneCoord(roadCenter, axis, dir) {
  if (axis === 'z') return roadCenter + (dir < 0 ? LANE_OFFSET : -LANE_OFFSET);
  return roadCenter + (dir > 0 ? LANE_OFFSET : -LANE_OFFSET);
}

function yawForAxisDir(axis, dir) {
  if (axis === 'z') return dir < 0 ? 0 : Math.PI;
  return dir > 0 ? -Math.PI / 2 : Math.PI / 2;
}

export function createTraffic(scene, world, count = 11) {
  const rand = mulberry32(5511);
  const cars = [];

  for (let i = 0; i < count; i++) {
    const axis = i % 2 === 0 ? 'z' : 'x';
    const roadIdx = (i + 1) % ROAD_POS.length;
    const roadCenter = ROAD_POS[roadIdx];
    const dir = rand() > 0.5 ? 1 : -1;

    // Hindari spawn persis di jalur awal pemain (x=3.5, z=15..45)
    let x = 0;
    let z = 0;
    let segCoord = (Math.floor(rand() * 4) - 1.5) * 50;
    if (axis === 'z') {
      x = laneCoord(roadCenter, 'z', dir);
      z = segCoord;
      if (Math.abs(x - 3.5) < 4 && z > 10 && z < 48) z = -25;
    } else {
      z = laneCoord(roadCenter, 'x', dir);
      x = segCoord;
    }

    const color = CAR_COLORS[i % CAR_COLORS.length];
    const style = styles[i % styles.length];
    const mesh = createVehicleMesh({ color, style });
    const yaw = yawForAxisDir(axis, dir);
    mesh.root.position.set(x, 0, z);
    mesh.root.rotation.y = yaw;
    scene.add(mesh.root);

    cars.push({
      mesh,
      x,
      z,
      yaw,
      axis,
      dir,
      roadCenter,
      speed: 7 + rand() * 3,
      cruiseSpeed: 8.5 + rand() * 4.5,
      steerAngle: 0,
      accelSmooth: 0,
      lastTurnInter: '',
      hitCooldown: 0,
    });
  }

  function findNextIntersection(car) {
    const pos = car.axis === 'z' ? car.z : car.x;
    let best = null;
    let bestDist = Infinity;
    for (const r of ROAD_POS) {
      const d = (r - pos) * car.dir;
      if (d > -2 && d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return { coord: best, dist: bestDist };
  }

  function update(dt, nightFactor, playerCar, onPlayerHitCar) {
    const stopLineDist = ROAD_WIDTH / 2 + 4.4;

    for (let i = 0; i < cars.length; i++) {
      const c = cars[i];
      if (c.hitCooldown > 0) c.hitCooldown -= dt;

      let targetSpeed = c.cruiseSpeed;
      let braking = false;

      // 1. Cek lampu lalu lintas di persimpangan berikutnya
      const nextInt = findNextIntersection(c);
      if (nextInt.coord !== null) {
        const ix = c.axis === 'z' ? c.roadCenter : nextInt.coord;
        const iz = c.axis === 'z' ? nextInt.coord : c.roadCenter;
        const signal = world.getSignalAt(ix, iz, c.axis);

        // Jika di batas luar kota, berbelok / putar balik halus
        const atEdge =
          (c.axis === 'z' && (nextInt.coord === -100 && c.dir < 0 || nextInt.coord === 100 && c.dir > 0)) ||
          (c.axis === 'x' && (nextInt.coord === -100 && c.dir < 0 || nextInt.coord === 100 && c.dir > 0));

        if (!atEdge && (signal === 'red' || signal === 'yellow')) {
          if (nextInt.dist > stopLineDist - 1.2 && nextInt.dist < stopLineDist + 13) {
            targetSpeed = 0;
            braking = true;
          }
        }

        // Berbelok di pusat persimpangan atau tepi kota
        const interKey = `${ix},${iz}`;
        if (nextInt.dist < 1.8 && c.lastTurnInter !== interKey) {
          c.lastTurnInter = interKey;
          if (atEdge) {
            // Putar arah masuk ke jalan tegak lurus di batas peta
            const nextAxis = c.axis === 'z' ? 'x' : 'z';
            const perpCoord = c.axis === 'z' ? ix : iz;
            let nd = rand() > 0.5 ? 1 : -1;
            if (perpCoord <= -100) nd = 1;
            if (perpCoord >= 100) nd = -1;
            c.axis = nextAxis;
            c.dir = nd;
            c.roadCenter = nextInt.coord;
          } else if (rand() < 0.34) {
            // 34% kemungkinan belok di persimpangan dalam
            const nextAxis = c.axis === 'z' ? 'x' : 'z';
            const perpCoord = c.axis === 'z' ? ix : iz;
            let nd = rand() > 0.5 ? 1 : -1;
            if (perpCoord <= -100) nd = 1;
            if (perpCoord >= 100) nd = -1;
            c.axis = nextAxis;
            c.dir = nd;
            c.roadCenter = nextInt.coord;
          }
        }
      }

      // 2. Jaga jarak aman dari mobil lalu lintas lain & mobil pemain di depan
      const fx = c.axis === 'z' ? 0 : c.dir;
      const fz = c.axis === 'z' ? c.dir : 0;

      for (let j = 0; j < cars.length; j++) {
        if (i === j) continue;
        const o = cars[j];
        const dx = o.x - c.x;
        const dz = o.z - c.z;
        const ahead = dx * fx + dz * fz;
        const lateral = Math.abs(dx * -fz + dz * fx);
        if (ahead > 0 && ahead < 10.5 && lateral < 2.6) {
          targetSpeed = 0;
          braking = true;
          break;
        }
      }

      // Jaga jarak jika mobil pemain tepat di depan
      {
        const dx = playerCar.x - c.x;
        const dz = playerCar.z - c.z;
        const ahead = dx * fx + dz * fz;
        const lateral = Math.abs(dx * -fz + dz * fx);
        if (ahead > 0 && ahead < 9.5 && lateral < 2.6) {
          targetSpeed = 0;
          braking = true;
        }
      }

      // Akselerasi/pengereman halus
      const prev = c.speed;
      const rate = targetSpeed < c.speed ? 14 : 6.5;
      if (c.speed < targetSpeed) c.speed = Math.min(targetSpeed, c.speed + rate * dt);
      else c.speed = Math.max(targetSpeed, c.speed - rate * dt);
      c.accelSmooth = (c.speed - prev) / Math.max(dt, 0.001);

      // Gerak maju & kembali lembut ke tengah lajur
      c.x += fx * c.speed * dt;
      c.z += fz * c.speed * dt;

      const targetLane = laneCoord(c.roadCenter, c.axis, c.dir);
      if (c.axis === 'z') {
        c.x += (targetLane - c.x) * Math.min(1, dt * 4.5);
      } else {
        c.z += (targetLane - c.z) * Math.min(1, dt * 4.5);
      }

      c.x = clamp(c.x, -108, 108);
      c.z = clamp(c.z, -108, 108);

      const targetYaw = yawForAxisDir(c.axis, c.dir);
      c.yaw = lerpAngle(c.yaw, targetYaw, Math.min(1, dt * 6.5));

      // 3. Cek tabrakan dengan mobil pemain
      const pdx = playerCar.x - c.x;
      const pdz = playerCar.z - c.z;
      const pd = Math.hypot(pdx, pdz);
      const minSep = 3.05;
      if (pd < minSep && pd > 0.001) {
        const nx = pdx / pd;
        const nz = pdz / pd;
        const overlap = minSep - pd;
        playerCar.x += nx * overlap * 0.72;
        playerCar.z += nz * overlap * 0.72;
        c.x -= nx * overlap * 0.28;
        c.z -= nz * overlap * 0.28;

        const impact = Math.abs(playerCar.speed - c.speed);
        playerCar.speed *= 0.55;
        c.speed *= 0.35;

        if (c.hitCooldown <= 0 && impact > 5.0) {
          c.hitCooldown = 1.6;
          if (onPlayerHitCar) onPlayerHitCar(c, impact);
        }
      }

      c.mesh.root.position.set(c.x, 0, c.z);
      c.mesh.root.rotation.y = c.yaw;
      updateVehicleVisuals(c, nightFactor, braking, dt, false, 0);
    }
  }

  return { cars, update };
}
