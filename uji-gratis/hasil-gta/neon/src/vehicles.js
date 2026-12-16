// Sistem kendaraan prosedural: mesh 3D beragam, fisika mobil realistis,
// tumbukan anti-tembus dengan gedung & antar mobil, serta lampu malam.
import * as THREE from 'three';
import {
  WORLD_LIMIT,
  clamp,
  lerp,
  forwardFromHeading,
  resolveCircleAABB,
} from './config.js';
import { getSoftGlowTexture, getBeamFadeTexture } from './textures.js';

// Geometri & material bersama untuk efisiensi
const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);
wheelGeo.rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.3, 8);
rimGeo.rotateZ(Math.PI / 2);

const tireMat = new THREE.MeshLambertMaterial({ color: '#1e2024' });
const rimMat = new THREE.MeshStandardMaterial({ color: '#c8cdd4', metalness: 0.55, roughness: 0.35 });
const darkTrimMat = new THREE.MeshLambertMaterial({ color: '#26292e' });
const glassMat = new THREE.MeshStandardMaterial({
  color: '#223544',
  roughness: 0.15,
  metalness: 0.35,
});

const beamGeo = new THREE.ConeGeometry(1.7, 9.5, 10, 1, true);
beamGeo.rotateX(Math.PI / 2); // ujung sempit di belakang, melebar ke -Z (depan)
const headlightPoolGeo = new THREE.PlaneGeometry(5.5, 9.0);

const VEHICLE_SPECS = {
  sport: {
    width: 2.08,
    length: 4.5,
    bodyH: 0.62,
    cabinH: 0.54,
    cabinLen: 2.05,
    cabinZ: 0.15,
    maxSpeed: 31,
    maxReverseSpeed: 10,
    maxAccel: 14.5,
    brakeDecel: 24,
    turnSpeed: 2.25,
  },
  sedan: {
    width: 2.0,
    length: 4.4,
    bodyH: 0.66,
    cabinH: 0.58,
    cabinLen: 2.2,
    cabinZ: 0.12,
    maxSpeed: 25,
    maxReverseSpeed: 9,
    maxAccel: 11.5,
    brakeDecel: 21,
    turnSpeed: 2.1,
  },
  hatchback: {
    width: 1.9,
    length: 3.85,
    bodyH: 0.64,
    cabinH: 0.62,
    cabinLen: 2.25,
    cabinZ: 0.22,
    maxSpeed: 23,
    maxReverseSpeed: 8.5,
    maxAccel: 11.0,
    brakeDecel: 20,
    turnSpeed: 2.3,
  },
  van: {
    width: 2.15,
    length: 4.85,
    bodyH: 0.72,
    cabinH: 0.92,
    cabinLen: 3.4,
    cabinZ: 0.35,
    maxSpeed: 21,
    maxReverseSpeed: 8,
    maxAccel: 9.2,
    brakeDecel: 18,
    turnSpeed: 1.85,
  },
  police: {
    width: 2.06,
    length: 4.6,
    bodyH: 0.68,
    cabinH: 0.58,
    cabinLen: 2.25,
    cabinZ: 0.1,
    maxSpeed: 30,
    maxReverseSpeed: 10.5,
    maxAccel: 14.2,
    brakeDecel: 24,
    turnSpeed: 2.3,
  },
};

export function createVehicle(options = {}) {
  const type = options.type || 'sedan';
  const spec = VEHICLE_SPECS[type] || VEHICLE_SPECS.sedan;
  const color = options.color || (type === 'police' ? '#1c222b' : '#c93838');
  const isPolice = type === 'police';

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group(); // bergerak untuk efek pitch & roll
  root.add(bodyGroup);

  const primaryMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.38,
    metalness: 0.28,
  });
  const whiteDoorMat = isPolice
    ? new THREE.MeshStandardMaterial({ color: '#f2f4f7', roughness: 0.35, metalness: 0.15 })
    : primaryMat;

  // Badan bawah mobil
  const lowerBody = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width, spec.bodyH, spec.length),
    primaryMat
  );
  lowerBody.position.y = 0.38 + spec.bodyH / 2 - 0.04;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  bodyGroup.add(lowerBody);

  // Aksen pintu putih polisi di sisi tengah
  if (isPolice) {
    const midStripe = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.03, spec.bodyH * 0.92, spec.length * 0.44),
      whiteDoorMat
    );
    midStripe.position.set(0, lowerBody.position.y, 0.05);
    bodyGroup.add(midStripe);
  }

  // Bumper depan & belakang
  const bumperGeo = new THREE.BoxGeometry(spec.width + 0.06, 0.24, 0.22);
  const frontBumper = new THREE.Mesh(bumperGeo, darkTrimMat);
  frontBumper.position.set(0, 0.42, -spec.length / 2 - 0.04);
  bodyGroup.add(frontBumper);
  const rearBumper = new THREE.Mesh(bumperGeo, darkTrimMat);
  rearBumper.position.set(0, 0.42, spec.length / 2 + 0.04);
  bodyGroup.add(rearBumper);

  // Gril depan
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.5, 0.22, 0.06),
    darkTrimMat
  );
  grille.position.set(0, 0.62, -spec.length / 2 - 0.01);
  bodyGroup.add(grille);

  // Kabin atas
  const cabinW = spec.width * 0.86;
  const cabinY = lowerBody.position.y + spec.bodyH / 2 + spec.cabinH / 2 - 0.04;
  const cabinMat = isPolice ? whiteDoorMat : primaryMat;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW, spec.cabinH, spec.cabinLen),
    cabinMat
  );
  cabin.position.set(0, cabinY, spec.cabinZ);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  // Kaca depan, belakang, dan samping
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW * 0.9, spec.cabinH * 0.72, 0.08),
    glassMat
  );
  windshield.position.set(0, cabinY + 0.02, spec.cabinZ - spec.cabinLen / 2 - 0.01);
  bodyGroup.add(windshield);

  const rearGlass = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW * 0.88, spec.cabinH * 0.68, 0.08),
    glassMat
  );
  rearGlass.position.set(0, cabinY + 0.02, spec.cabinZ + spec.cabinLen / 2 + 0.01);
  bodyGroup.add(rearGlass);

  const sideGlass = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW + 0.04, spec.cabinH * 0.64, spec.cabinLen * 0.8),
    glassMat
  );
  sideGlass.position.set(0, cabinY + 0.02, spec.cabinZ);
  bodyGroup.add(sideGlass);

  // Spoiler sporty untuk mobil sport starter
  if (type === 'sport') {
    const spoiler = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.88, 0.09, 0.3),
      darkTrimMat
    );
    spoiler.position.set(0, lowerBody.position.y + spec.bodyH / 2 + 0.18, spec.length / 2 - 0.25);
    bodyGroup.add(spoiler);
  }

  // Lampu depan (headlights)
  const headLightMat = new THREE.MeshStandardMaterial({
    color: '#eef5ff',
    emissive: new THREE.Color('#fff4cc'),
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });
  const hlGeo = new THREE.BoxGeometry(0.38, 0.18, 0.08);
  const hlL = new THREE.Mesh(hlGeo, headLightMat);
  hlL.position.set(-spec.width * 0.34, 0.68, -spec.length / 2 - 0.02);
  bodyGroup.add(hlL);
  const hlR = new THREE.Mesh(hlGeo, headLightMat);
  hlR.position.set(spec.width * 0.34, 0.68, -spec.length / 2 - 0.02);
  bodyGroup.add(hlR);

  // Lampu belakang & rem (taillights / brake lights)
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: '#7a1616',
    emissive: new THREE.Color('#ff1c1c'),
    emissiveIntensity: 0.1,
    roughness: 0.25,
  });
  const tlGeo = new THREE.BoxGeometry(0.42, 0.18, 0.08);
  const tlL = new THREE.Mesh(tlGeo, tailLightMat);
  tlL.position.set(-spec.width * 0.34, 0.68, spec.length / 2 + 0.02);
  bodyGroup.add(tlL);
  const tlR = new THREE.Mesh(tlGeo, tailLightMat);
  tlR.position.set(spec.width * 0.34, 0.68, spec.length / 2 + 0.02);
  bodyGroup.add(tlR);

  // Berkas cahaya lampu depan untuk malam hari (dengan gradasi memudar mulus)
  const beamMat = new THREE.MeshBasicMaterial({
    map: getBeamFadeTexture(),
    color: '#fff2c2',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamL = new THREE.Mesh(beamGeo, beamMat);
  beamL.position.set(-spec.width * 0.32, 0.6, -spec.length / 2 - 4.75);
  beamL.visible = false;
  bodyGroup.add(beamL);

  const beamR = new THREE.Mesh(beamGeo, beamMat);
  beamR.position.set(spec.width * 0.32, 0.6, -spec.length / 2 - 4.75);
  beamR.visible = false;
  bodyGroup.add(beamR);

  // Kolam cahaya di aspal depan mobil saat malam
  const glowTex = getSoftGlowTexture();
  const hlPoolMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: '#fff1c4',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const hlPool = new THREE.Mesh(headlightPoolGeo, hlPoolMat);
  hlPool.rotation.x = -Math.PI / 2;
  hlPool.position.set(0, 0.06, -spec.length / 2 - 5.2);
  hlPool.visible = false;
  root.add(hlPool);

  // Lampu rotator sirene polisi (merah + biru)
  let sirenRedMat = null;
  let sirenBlueMat = null;
  if (isPolice) {
    const barY = cabinY + spec.cabinH / 2 + 0.09;
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.28), darkTrimMat);
    barBase.position.set(0, barY - 0.03, spec.cabinZ - 0.05);
    bodyGroup.add(barBase);

    sirenRedMat = new THREE.MeshStandardMaterial({
      color: '#ff2b2b',
      emissive: new THREE.Color('#ff1818'),
      emissiveIntensity: 0.4,
    });
    sirenBlueMat = new THREE.MeshStandardMaterial({
      color: '#2b6cff',
      emissive: new THREE.Color('#1c68ff'),
      emissiveIntensity: 0.4,
    });

    const redLens = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), sirenRedMat);
    redLens.position.set(-0.3, barY + 0.04, spec.cabinZ - 0.05);
    bodyGroup.add(redLens);

    const blueLens = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), sirenBlueMat);
    blueLens.position.set(0.3, barY + 0.04, spec.cabinZ - 0.05);
    bodyGroup.add(blueLens);
  }

  // 4 Roda (roda depan bisa berbelok, semua roda berputar)
  const wheelX = spec.width / 2 - 0.05;
  const wheelFrontZ = -spec.length * 0.31;
  const wheelRearZ = spec.length * 0.31;

  const frontWheelPivots = [];
  const wheelSpinMeshes = [];

  const wheelPositions = [
    { x: -wheelX, z: wheelFrontZ, front: true },
    { x: wheelX, z: wheelFrontZ, front: true },
    { x: -wheelX, z: wheelRearZ, front: false },
    { x: wheelX, z: wheelRearZ, front: false },
  ];

  for (const wp of wheelPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(wp.x, 0.38, wp.z);
    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    spinGroup.add(tire, rim);
    pivot.add(spinGroup);
    root.add(pivot);
    if (wp.front) frontWheelPivots.push(pivot);
    wheelSpinMeshes.push(spinGroup);
  }

  const vehicle = {
    type,
    isPolice,
    isPlayerCar: Boolean(options.isPlayerCar),
    isTraffic: Boolean(options.isTraffic),
    mesh: root,
    bodyGroup,
    x: options.x ?? 0,
    z: options.z ?? 0,
    heading: options.heading ?? 0,
    speed: 0,
    steerAngle: 0,
    pitch: 0,
    roll: 0,
    wheelSpin: 0,
    isBraking: false,
    nightFactor: 0,
    sirenActive: false,
    sirenPhase: 0,
    halfWidth: spec.width / 2,
    halfLength: spec.length / 2,
    maxSpeed: spec.maxSpeed,
    maxReverseSpeed: spec.maxReverseSpeed,
    maxAccel: spec.maxAccel,
    brakeDecel: spec.brakeDecel,
    turnSpeed: spec.turnSpeed,
    frontWheelPivots,
    wheelSpinMeshes,
    headLightMat,
    tailLightMat,
    beamMat,
    beams: [beamL, beamR],
    hlPoolMat,
    hlPool,
    sirenRedMat,
    sirenBlueMat,
  };

  syncVehicleTransform(vehicle);
  return vehicle;
}

export function syncVehicleTransform(v) {
  v.mesh.position.set(v.x, 0, v.z);
  v.mesh.rotation.y = v.heading;
  v.bodyGroup.rotation.x = v.pitch;
  v.bodyGroup.rotation.z = v.roll;

  for (let i = 0; i < v.frontWheelPivots.length; i++) {
    v.frontWheelPivots[i].rotation.y = v.steerAngle;
  }
  for (let i = 0; i < v.wheelSpinMeshes.length; i++) {
    v.wheelSpinMeshes[i].rotation.x = v.wheelSpin;
  }

  // Lampu rem menyala terang saat mengerem; lampu belakang redup saat malam
  const baseTail = v.nightFactor > 0.12 ? 0.65 * v.nightFactor : 0.08;
  v.tailLightMat.emissiveIntensity = v.isBraking ? 2.4 : baseTail;
}

export function setVehicleNightFactor(v, nightFactor) {
  v.nightFactor = nightFactor;
  const on = nightFactor > 0.12;
  v.headLightMat.emissiveIntensity = on ? 0.25 + nightFactor * 2.4 : 0.12;
  v.beamMat.opacity = nightFactor * 0.34;
  v.hlPoolMat.opacity = nightFactor * 0.48;
  for (let i = 0; i < v.beams.length; i++) v.beams[i].visible = on;
  v.hlPool.visible = on;
}

export function updatePoliceLightbar(v, dt) {
  if (!v.isPolice || !v.sirenRedMat || !v.sirenBlueMat) return;
  if (v.sirenActive) {
    v.sirenPhase += dt * 11;
    const redOn = Math.sin(v.sirenPhase) > 0;
    v.sirenRedMat.emissiveIntensity = redOn ? 3.2 : 0.15;
    v.sirenBlueMat.emissiveIntensity = redOn ? 0.15 : 3.2;
  } else {
    v.sirenRedMat.emissiveIntensity = 0.25;
    v.sirenBlueMat.emissiveIntensity = 0.25;
  }
}

// Fisika mengemudi: percepatan, rem, mundur, belokan bergantung kecepatan,
// serta sub-stepping tumbukan 3 lingkaran melawan gedung agar tidak pernah tembus.
export function updateVehiclePhysics(v, input, dt, buildingColliders) {
  const throttle = clamp(input.throttle || 0, 0, 1);
  const brake = clamp(input.brake || 0, 0, 1);
  const steer = clamp(input.steer || 0, -1, 1);
  const handbrake = Boolean(input.handbrake);

  const prevSpeed = v.speed;
  v.isBraking = false;

  // 1. Percepatan & Pengereman
  if (throttle > 0.01) {
    if (v.speed < -0.5) {
      v.speed = Math.min(0, v.speed + v.brakeDecel * throttle * dt);
      v.isBraking = true;
    } else {
      const speedRatio = clamp(v.speed / v.maxSpeed, 0, 0.96);
      const accel = v.maxAccel * (1 - speedRatio * 0.72) * throttle;
      v.speed = Math.min(v.maxSpeed, v.speed + accel * dt);
    }
  } else if (brake > 0.01) {
    if (v.speed > 0.6) {
      v.speed = Math.max(0, v.speed - v.brakeDecel * brake * dt);
      v.isBraking = true;
    } else {
      const revAccel = v.maxAccel * 0.58 * brake;
      v.speed = Math.max(-v.maxReverseSpeed, v.speed - revAccel * dt);
      v.isBraking = v.speed > -0.3;
    }
  }

  // Rem tangan
  if (handbrake) {
    v.isBraking = true;
    const dec = v.brakeDecel * 1.15 * dt;
    if (Math.abs(v.speed) <= dec) v.speed = 0;
    else v.speed -= Math.sign(v.speed) * dec;
  }

  // Hambatan gelinding + udara alami
  const drag = (1.6 + Math.abs(v.speed) * 0.055) * dt;
  if (throttle < 0.01 && brake < 0.01) {
    if (Math.abs(v.speed) <= drag) v.speed = 0;
    else v.speed -= Math.sign(v.speed) * drag;
  }

  // 2. Belokan bergantung kecepatan (tidak bisa berputar di tempat)
  const absSpeed = Math.abs(v.speed);
  const smoothRate = 1 - Math.exp(-11 * dt);
  v.steerAngle = lerp(v.steerAngle, steer * 0.52, smoothRate);

  if (absSpeed > 0.2) {
    const lowSpeedFactor = clamp(absSpeed / 5.5, 0, 1);
    const highSpeedControl = 1 / (1 + Math.max(0, absSpeed - 12) * 0.032);
    const driftBoost = handbrake ? 1.32 : 1.0;
    const dirSign = v.speed >= 0 ? 1 : -1;
    const yawRate = steer * v.turnSpeed * lowSpeedFactor * highSpeedControl * driftBoost * dirSign;
    v.heading += yawRate * dt;
  }

  // 3. Gerakan dengan sub-stepping + tumbukan anti-tembus gedung
  const stepDist = Math.abs(v.speed) * dt;
  const subSteps = Math.max(1, Math.min(8, Math.ceil(stepDist / 0.35)));
  const subDt = dt / subSteps;
  let maxImpact = 0;

  const circleOffsets = [-v.halfLength * 0.56, 0, v.halfLength * 0.56];
  const circleRadius = v.halfWidth * 0.49;

  for (let s = 0; s < subSteps; s++) {
    const fwd = forwardFromHeading(v.heading);
    v.x += fwd.x * v.speed * subDt;
    v.z += fwd.z * v.speed * subDt;

    // Batas luar kota
    const limit = WORLD_LIMIT - v.halfLength * 0.65;
    if (v.x < -limit) {
      maxImpact = Math.max(maxImpact, Math.abs(v.speed));
      v.x = -limit;
      v.speed *= 0.35;
    } else if (v.x > limit) {
      maxImpact = Math.max(maxImpact, Math.abs(v.speed));
      v.x = limit;
      v.speed *= 0.35;
    }
    if (v.z < -limit) {
      maxImpact = Math.max(maxImpact, Math.abs(v.speed));
      v.z = -limit;
      v.speed *= 0.35;
    } else if (v.z > limit) {
      maxImpact = Math.max(maxImpact, Math.abs(v.speed));
      v.z = limit;
      v.speed *= 0.35;
    }

    // Tumbukan melawan setiap gedung (broad-phase cepat + 3 lingkaran sepanjang bodi)
    const broadPad = v.halfLength + 1.2;
    for (let bi = 0; bi < buildingColliders.length; bi++) {
      const box = buildingColliders[bi];
      if (
        v.x + broadPad < box.minX ||
        v.x - broadPad > box.maxX ||
        v.z + broadPad < box.minZ ||
        v.z - broadPad > box.maxZ
      ) {
        continue;
      }

      for (let ci = 0; ci < circleOffsets.length; ci++) {
        const curFwd = forwardFromHeading(v.heading);
        const off = circleOffsets[ci];
        const cx = v.x + curFwd.x * off;
        const cz = v.z + curFwd.z * off;
        const hit = resolveCircleAABB(cx, cz, circleRadius, box);
        if (hit) {
          v.x += hit.nx * hit.pen;
          v.z += hit.nz * hit.pen;

          const vx = curFwd.x * v.speed;
          const vz = curFwd.z * v.speed;
          const vn = vx * hit.nx + vz * hit.nz;
          if (vn < 0) {
            const impact = -vn;
            if (impact > maxImpact) maxImpact = impact;

            // Geser sepanjang dinding jika miring, pantul halus jika tegak lurus
            const tx = -hit.nz;
            const tz = hit.nx;
            const vt = vx * tx + vz * tz;
            const fwdDotT = curFwd.x * tx + curFwd.z * tz;
            if (Math.abs(fwdDotT) > 0.25) {
              v.speed = (vt / fwdDotT) * 0.72;
              // Sedikit sejajarkan hidung agar tidak tersangkut sudut
              const cross = curFwd.x * hit.nz - curFwd.z * hit.nx;
              v.heading -= Math.sign(cross) * 0.04;
            } else {
              v.speed = -v.speed * 0.18;
            }
          }
        }
      }
    }
  }

  // 4. Animasi bodi (pitch akselerasi/rem, roll belok) & putaran roda
  const accelReal = (v.speed - prevSpeed) / Math.max(dt, 0.001);
  const targetPitch = clamp(accelReal * 0.0045, -0.06, 0.06);
  const targetRoll = clamp(-steer * clamp(absSpeed / 18, 0, 1) * 0.075, -0.08, 0.08);
  const bodySmooth = 1 - Math.exp(-9 * dt);
  v.pitch = lerp(v.pitch, targetPitch, bodySmooth);
  v.roll = lerp(v.roll, targetRoll, bodySmooth);
  v.wheelSpin -= (v.speed * dt) / 0.38;

  syncVehicleTransform(v);
  return maxImpact;
}

// Pastikan mobil tidak pernah terdorong masuk ke dalam gedung (mis. setelah tabrakan antar mobil)
export function enforceBuildingCollision(v, buildingColliders) {
  const limit = WORLD_LIMIT - v.halfLength * 0.65;
  v.x = clamp(v.x, -limit, limit);
  v.z = clamp(v.z, -limit, limit);

  const circleOffsets = [-v.halfLength * 0.56, 0, v.halfLength * 0.56];
  const circleRadius = v.halfWidth * 0.49;
  const broadPad = v.halfLength + 1.2;

  for (let bi = 0; bi < buildingColliders.length; bi++) {
    const box = buildingColliders[bi];
    if (
      v.x + broadPad < box.minX ||
      v.x - broadPad > box.maxX ||
      v.z + broadPad < box.minZ ||
      v.z - broadPad > box.maxZ
    ) {
      continue;
    }
    for (let ci = 0; ci < circleOffsets.length; ci++) {
      const fwd = forwardFromHeading(v.heading);
      const off = circleOffsets[ci];
      const hit = resolveCircleAABB(v.x + fwd.x * off, v.z + fwd.z * off, circleRadius, box);
      if (hit) {
        v.x += hit.nx * hit.pen;
        v.z += hit.nz * hit.pen;
      }
    }
  }
}

// Tumbukan antar dua kendaraan (3 lingkaran per mobil, 2 iterasi agar bodi tidak pernah saling tembus)
export function resolveVehiclePairCollision(a, b) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const maxDist = a.halfLength + b.halfLength + 0.6;
  if (dx * dx + dz * dz > maxDist * maxDist) return 0;

  const fwdA = forwardFromHeading(a.heading);
  const fwdB = forwardFromHeading(b.heading);
  const offsetsA = [-a.halfLength * 0.56, 0, a.halfLength * 0.56];
  const offsetsB = [-b.halfLength * 0.56, 0, b.halfLength * 0.56];
  const rA = a.halfWidth * 0.56;
  const rB = b.halfWidth * 0.56;
  const minSep = rA + rB;

  let strongestHit = 0;

  for (let iter = 0; iter < 2; iter++) {
    for (let i = 0; i < 3; i++) {
      const ax = a.x + fwdA.x * offsetsA[i];
      const az = a.z + fwdA.z * offsetsA[i];
      for (let j = 0; j < 3; j++) {
        const bx = b.x + fwdB.x * offsetsB[j];
        const bz = b.z + fwdB.z * offsetsB[j];
        const cdx = bx - ax;
        const cdz = bz - az;
        const dSq = cdx * cdx + cdz * cdz;
        if (dSq < minSep * minSep && dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          const nx = cdx / d;
          const nz = cdz / d;
          const pen = minSep - d;

          a.x -= nx * pen * 0.52;
          a.z -= nz * pen * 0.52;
          b.x += nx * pen * 0.52;
          b.z += nz * pen * 0.52;

          const rvx = fwdB.x * b.speed - fwdA.x * a.speed;
          const rvz = fwdB.z * b.speed - fwdA.z * a.speed;
          const relNorm = rvx * nx + rvz * nz;

          if (relNorm < 0) {
            const impact = -relNorm;
            if (impact > strongestHit) strongestHit = impact;
            a.speed *= 0.5;
            b.speed *= 0.5;
          }
        }
      }
    }
  }

  return strongestHit;
}
