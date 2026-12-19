// Pembuat kendaraan prosedural, fisika mengemudi, dan resolusi tabrakan gedung/batas.
import * as THREE from 'three';
import { clamp, PLAY_LIMIT } from './config.js';
import { createHeadlightConeTexture } from './textures.js';

let sharedConeTex = null;
function getConeTexture() {
  if (!sharedConeTex) sharedConeTex = createHeadlightConeTexture();
  return sharedConeTex;
}

const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12);
wheelGeo.rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8);
rimGeo.rotateZ(Math.PI / 2);
const tireMat = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: 0.9 });
const rimMat = new THREE.MeshStandardMaterial({ color: '#cfd4da', metalness: 0.7, roughness: 0.25 });
const glassMat = new THREE.MeshStandardMaterial({ color: '#263848', roughness: 0.15, metalness: 0.55 });

/**
 * Membangun objek mobil Three.js lengkap (bodi menghadap -Z saat yaw=0).
 */
export function createVehicleMesh({ color = '#c9483b', style = 'sedan', isPolice = false } = {}) {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const dims =
    style === 'suv'
      ? { w: 2.05, len: 4.5, bodyH: 0.78, cabH: 0.72, cabLen: 2.65, cabZ: 0.25 }
      : style === 'van'
      ? { w: 2.1, len: 4.9, bodyH: 0.95, cabH: 0.85, cabLen: 3.4, cabZ: 0.45 }
      : style === 'sport'
      ? { w: 2.0, len: 4.4, bodyH: 0.56, cabH: 0.48, cabLen: 1.95, cabZ: 0.18 }
      : { w: 1.92, len: 4.35, bodyH: 0.64, cabH: 0.56, cabLen: 2.25, cabZ: 0.15 };

  const bodyColor = isPolice ? '#1e2430' : color;
  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.32,
    metalness: 0.42,
  });
  const whiteDoorMat = isPolice
    ? new THREE.MeshStandardMaterial({ color: '#f2f4f7', roughness: 0.35, metalness: 0.2 })
    : paintMat;

  // Bodi bawah
  const base = new THREE.Mesh(new THREE.BoxGeometry(dims.w, dims.bodyH, dims.len), paintMat);
  base.position.y = 0.36 + dims.bodyH / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  bodyTilt.add(base);

  // Panel putih tengah untuk mobil polisi
  if (isPolice) {
    const sideStripe = new THREE.Mesh(
      new THREE.BoxGeometry(dims.w + 0.03, dims.bodyH * 0.92, dims.len * 0.44),
      whiteDoorMat
    );
    sideStripe.position.set(0, 0.36 + dims.bodyH / 2, 0.08);
    bodyTilt.add(sideStripe);
  }

  // Kabin
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(dims.w - 0.22, dims.cabH, dims.cabLen),
    isPolice ? whiteDoorMat : paintMat
  );
  cabin.position.set(0, 0.36 + dims.bodyH + dims.cabH / 2 - 0.04, dims.cabZ);
  cabin.castShadow = true;
  bodyTilt.add(cabin);

  // Kaca depan & belakang & samping
  const glassBand = new THREE.Mesh(
    new THREE.BoxGeometry(dims.w - 0.18, dims.cabH * 0.72, dims.cabLen * 0.86),
    glassMat
  );
  glassBand.position.set(0, 0.36 + dims.bodyH + dims.cabH * 0.48, dims.cabZ);
  bodyTilt.add(glassBand);

  const windFront = new THREE.Mesh(
    new THREE.BoxGeometry(dims.w - 0.32, dims.cabH * 0.76, dims.cabLen + 0.03),
    glassMat
  );
  windFront.position.set(0, 0.36 + dims.bodyH + dims.cabH * 0.48, dims.cabZ);
  bodyTilt.add(windFront);

  // Bumper depan & belakang
  const bumperMat = new THREE.MeshStandardMaterial({ color: '#272a30', roughness: 0.7 });
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(dims.w + 0.05, 0.24, 0.2), bumperMat);
  frontBumper.position.set(0, 0.46, -dims.len / 2 - 0.04);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(dims.w + 0.05, 0.24, 0.2), bumperMat);
  rearBumper.position.set(0, 0.46, dims.len / 2 + 0.04);
  bodyTilt.add(frontBumper, rearBumper);

  // Roda (4 buah, roda depan punya pivot untuk belok)
  const wheelZ = dims.len * 0.31;
  const wheelX = dims.w / 2 - 0.05;
  const wheels = [];
  const frontSteerPivots = [];
  for (const [wx, wz, isFront] of [
    [-wheelX, -wheelZ, true],
    [wheelX, -wheelZ, true],
    [-wheelX, wheelZ, false],
    [wheelX, wheelZ, false],
  ]) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.36, wz);
    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    spinGroup.add(tire, rim);
    pivot.add(spinGroup);
    root.add(pivot);
    wheels.push(spinGroup);
    if (isFront) frontSteerPivots.push(pivot);
  }

  // Lampu depan + sorot cahaya di aspal (aktif malam hari)
  const headlightMat = new THREE.MeshBasicMaterial({ color: '#e6e2d0' });
  const hlGeo = new THREE.BoxGeometry(0.36, 0.16, 0.08);
  const hlLeft = new THREE.Mesh(hlGeo, headlightMat);
  hlLeft.position.set(-dims.w * 0.34, 0.36 + dims.bodyH * 0.56, -dims.len / 2 - 0.01);
  const hlRight = hlLeft.clone();
  hlRight.position.x = dims.w * 0.34;
  bodyTilt.add(hlLeft, hlRight);

  const beamMat = new THREE.MeshBasicMaterial({
    map: getConeTexture(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 13.5), beamMat);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.07, -dims.len / 2 - 6.7);
  root.add(beam);

  // Lampu rem/belakang dengan bingkai gelap kontras + pelat nomor belakang
  const brakeMat = new THREE.MeshBasicMaterial({ color: '#7a1c1c' });
  const tlGeo = new THREE.BoxGeometry(0.46, 0.16, 0.08);
  const tlLeft = new THREE.Mesh(tlGeo, brakeMat);
  tlLeft.position.set(-dims.w * 0.34, 0.36 + dims.bodyH * 0.56, dims.len / 2 + 0.02);
  const tlRight = tlLeft.clone();
  tlRight.position.x = dims.w * 0.34;
  const plateMat = new THREE.MeshBasicMaterial({ color: '#f2f0e6' });
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 0.04), plateMat);
  rearPlate.position.set(0, 0.36 + dims.bodyH * 0.34, dims.len / 2 + 0.03);
  bodyTilt.add(tlLeft, tlRight, rearPlate);

  // Lightbar polisi
  let redBarMat = null;
  let blueBarMat = null;
  if (isPolice) {
    const barY = 0.36 + dims.bodyH + dims.cabH + 0.08;
    const barMount = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.1, 0.3),
      new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.5 })
    );
    barMount.position.set(0, barY - 0.04, dims.cabZ - 0.1);
    bodyTilt.add(barMount);

    redBarMat = new THREE.MeshBasicMaterial({ color: '#ff2b2b' });
    blueBarMat = new THREE.MeshBasicMaterial({ color: '#2b6cff' });
    const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.24), redBarMat);
    rBox.position.set(-0.28, barY + 0.04, dims.cabZ - 0.1);
    const bBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.24), blueBarMat);
    bBox.position.set(0.28, barY + 0.04, dims.cabZ - 0.1);
    bodyTilt.add(rBox, bBox);
  }

  return {
    root,
    bodyTilt,
    wheels,
    frontSteerPivots,
    headlightMat,
    beamMat,
    brakeMat,
    redBarMat,
    blueBarMat,
    radius: Math.max(dims.w, dims.len) * 0.42, // untuk tabrakan kasar
    halfW: dims.w / 2,
    halfL: dims.len / 2,
  };
}

/**
 * Mengatur tampilan lampu mobil (malam, pengereman, sirene polisi).
 */
export function updateVehicleVisuals(car, nightFactor, braking, dt, sirenActive = false, time = 0) {
  const mesh = car.mesh;
  mesh.beamMat.opacity = nightFactor * 0.62;
  mesh.headlightMat.color.set(nightFactor > 0.25 ? '#fff6cc' : '#e6e2d0');

  if (braking) {
    mesh.brakeMat.color.set('#ff291e');
  } else {
    mesh.brakeMat.color.set(nightFactor > 0.25 ? '#c4241e' : '#6e1919');
  }

  // Putar roda sesuai kecepatan & belok roda depan
  const spinDelta = (car.speed * dt) / 0.36;
  for (const w of mesh.wheels) {
    w.rotation.x -= spinDelta;
  }
  const steerVis = car.steerAngle || 0;
  for (const p of mesh.frontSteerPivots) {
    p.rotation.y = steerVis * 0.55;
  }

  // Sedikit body roll & pitch saat berbelok/akselerasi
  const targetRoll = clamp(-(car.steerAngle || 0) * (car.speed / 24) * 0.09, -0.09, 0.09);
  const targetPitch = braking ? 0.035 : clamp(-(car.accelSmooth || 0) * 0.0028, -0.035, 0.035);
  mesh.bodyTilt.rotation.z += (targetRoll - mesh.bodyTilt.rotation.z) * Math.min(1, dt * 8);
  mesh.bodyTilt.rotation.x += (targetPitch - mesh.bodyTilt.rotation.x) * Math.min(1, dt * 8);

  if (mesh.redBarMat && mesh.blueBarMat) {
    if (sirenActive) {
      const flash = Math.sin(time * 16) > 0;
      mesh.redBarMat.color.set(flash ? '#ff2424' : '#420a0a');
      mesh.blueBarMat.color.set(flash ? '#0a1845' : '#2e86ff');
    } else {
      mesh.redBarMat.color.set('#661818');
      mesh.blueBarMat.color.set('#182a66');
    }
  }
}

/**
 * Resolusi tabrakan lingkaran 2D (radius) terhadap seluruh AABB gedung & batas kota.
 * Mengembalikan true jika terjadi tabrakan.
 */
export function resolveWorldCollision(obj, radius, colliders, bounce = 0.25) {
  let hit = false;
  let impactSpeed = 0;

  // Batas luar dunia kota
  if (obj.x < -PLAY_LIMIT + radius) {
    obj.x = -PLAY_LIMIT + radius;
    hit = true;
  } else if (obj.x > PLAY_LIMIT - radius) {
    obj.x = PLAY_LIMIT - radius;
    hit = true;
  }
  if (obj.z < -PLAY_LIMIT + radius) {
    obj.z = -PLAY_LIMIT + radius;
    hit = true;
  } else if (obj.z > PLAY_LIMIT - radius) {
    obj.z = PLAY_LIMIT - radius;
    hit = true;
  }

  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    const cx = clamp(obj.x, b.minX, b.maxX);
    const cz = clamp(obj.z, b.minZ, b.maxZ);
    const dx = obj.x - cx;
    const dz = obj.z - cz;
    const dSq = dx * dx + dz * dz;

    if (dSq < radius * radius) {
      hit = true;
      const d = Math.sqrt(dSq);
      let nx = 0;
      let nz = 0;
      let overlap = 0;

      if (d > 0.0001) {
        nx = dx / d;
        nz = dz / d;
        overlap = radius - d;
      } else {
        // Jika pusat sempat di dalam box, keluarkan ke sisi terdekat
        const left = obj.x - b.minX;
        const right = b.maxX - obj.x;
        const top = obj.z - b.minZ;
        const bot = b.maxZ - obj.z;
        const m = Math.min(left, right, top, bot);
        if (m === left) { nx = -1; overlap = left + radius; }
        else if (m === right) { nx = 1; overlap = right + radius; }
        else if (m === top) { nz = -1; overlap = top + radius; }
        else { nz = 1; overlap = bot + radius; }
      }

      obj.x += nx * overlap;
      obj.z += nz * overlap;

      if (typeof obj.speed === 'number' && typeof obj.yaw === 'number') {
        const fx = -Math.sin(obj.yaw);
        const fz = -Math.cos(obj.yaw);
        const vn = fx * nx + fz * nz;
        if (vn * obj.speed < 0) {
          // Mengarah masuk ke dinding
          impactSpeed = Math.max(impactSpeed, Math.abs(obj.speed * vn));
          if (Math.abs(vn) > 0.45) {
            obj.speed = -obj.speed * bounce;
          } else {
            obj.speed *= 0.72; // bergeser/sliding di dinding
          }
        }
      }
    }
  }

  return { hit, impactSpeed };
}

/**
 * Update fisika mobil yang dikendarai pemain.
 */
export function updatePlayerCarPhysics(car, input, dt, colliders) {
  const accelRate = 15.0;
  const maxFwdSpeed = 30.0; // ~108 km/jam
  const maxRevSpeed = -11.0;
  const brakeRate = 28.0;
  const coastDrag = 4.6;
  const aeroDrag = 0.012;

  const prevSpeed = car.speed;
  const forward = input.forward; // -1..1
  const steer = input.steer; // -1 kiri, +1 kanan
  const handbrake = input.handbrake;

  let braking = false;

  if (handbrake) {
    braking = true;
    const dec = 32.0 * dt;
    if (Math.abs(car.speed) <= dec) car.speed = 0;
    else car.speed -= Math.sign(car.speed) * dec;
  } else if (forward > 0) {
    if (car.speed < -0.5) {
      braking = true;
      car.speed += brakeRate * dt;
    } else {
      car.speed += accelRate * dt;
    }
  } else if (forward < 0) {
    if (car.speed > 0.5) {
      braking = true;
      car.speed -= brakeRate * dt;
    } else {
      car.speed -= 9.5 * dt;
    }
  } else {
    // Meluncur berhenti perlahan
    const drag = (coastDrag + Math.abs(car.speed) * car.speed * aeroDrag * 0.25) * dt;
    if (Math.abs(car.speed) <= drag) car.speed = 0;
    else car.speed -= Math.sign(car.speed) * drag;
  }

  car.speed = clamp(car.speed, maxRevSpeed, maxFwdSpeed);
  car.accelSmooth = (car.speed - prevSpeed) / Math.max(dt, 0.001);

  // Kemudi halus yang bergantung kecepatan
  const targetSteer = -steer * 0.52;
  car.steerAngle += (targetSteer - car.steerAngle) * Math.min(1, dt * 8.5);

  const absSpeed = Math.abs(car.speed);
  if (absSpeed > 0.25) {
    const speedFactor = clamp(absSpeed / 6.5, 0, 1);
    const highSpeedDamp = 1 / (1 + absSpeed * 0.028);
    const turnRate = car.steerAngle * 2.65 * speedFactor * highSpeedDamp;
    const dirSign = car.speed >= 0 ? 1 : -1;
    car.yaw += turnRate * dirSign * dt;
  }

  // Gerak maju (yaw 0 -> -Z)
  car.x += -Math.sin(car.yaw) * car.speed * dt;
  car.z += -Math.cos(car.yaw) * car.speed * dt;

  const col = resolveWorldCollision(car, 1.45, colliders, 0.28);

  car.mesh.root.position.set(car.x, 0, car.z);
  car.mesh.root.rotation.y = car.yaw;

  return { braking, collision: col };
}
