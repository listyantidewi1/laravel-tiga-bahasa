// Kota Surya — Game dunia terbuka 3D orisinal berbasis Three.js & Web Audio API.
import * as THREE from 'three';
import {
  STARTER_CAR_POS,
  LANE_OFFSET,
  clamp,
  lerp,
  lerpAngle,
  forwardFromHeading,
} from './config.js';
import { buildCity } from './city.js';
import {
  createVehicle,
  updateVehiclePhysics,
  resolveVehiclePairCollision,
  enforceBuildingCollision,
  syncVehicleTransform,
} from './vehicles.js';
import {
  createPlayer,
  updatePlayerOnFoot,
  findNearestEnterableVehicle,
  toggleVehicleEntry,
} from './player.js';
import { createTrafficSystem } from './traffic.js';
import { createPedestrianSystem } from './pedestrians.js';
import { createPoliceSystem } from './police.js';
import { createMissionSystem } from './mission.js';
import { createDayNightSystem } from './dayNight.js';
import { createAudioSystem } from './audio.js';
import { createHud } from './hud.js';

// --- 1. Inisialisasi Renderer, Scene, & Kamera ---
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 420);

// --- 2. Bangun Dunia & Semua Subsistem ---
const city = buildCity(scene);
const allVehicles = [];

// Mobil starter tepat di depan pemain (di Bulevar Tengah menghadap Utara)
const starterCar = createVehicle({
  type: 'sport',
  color: '#d93838',
  x: STARTER_CAR_POS.x,
  z: STARTER_CAR_POS.z,
  heading: STARTER_CAR_POS.heading,
});
scene.add(starterCar.mesh);
allVehicles.push(starterCar);

// Beberapa mobil parkir tambahan di penjuru kota agar pemain mudah berganti kendaraan
const parkedSpecs = [
  { type: 'sedan', color: '#e09f2d', x: 54 + LANE_OFFSET, z: -22, heading: 0 },
  { type: 'hatchback', color: '#2d8b96', x: -54 - LANE_OFFSET, z: 22, heading: Math.PI },
  { type: 'van', color: '#e5e2dc', x: -24, z: -54 + LANE_OFFSET, heading: -Math.PI / 2 },
];
for (const ps of parkedSpecs) {
  const pv = createVehicle(ps);
  scene.add(pv.mesh);
  allVehicles.push(pv);
}

const player = createPlayer(scene);
const trafficSystem = createTrafficSystem(scene, allVehicles);
const pedSystem = createPedestrianSystem(scene, city.blockData);
const policeSystem = createPoliceSystem(scene, allVehicles);
const missionSystem = createMissionSystem(scene);
const dayNight = createDayNightSystem(scene);
const audio = createAudioSystem();
const hud = createHud(city);

// --- 3. Kontrol Masukan (Keyboard & Klik) ---
const keys = new Set();

function unlockAudio() {
  audio.init();
}
window.addEventListener('pointerdown', unlockAudio);

window.addEventListener('keydown', (e) => {
  unlockAudio();
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault();
  }

  if (!e.repeat) {
    if (e.code === 'KeyE') {
      const res = toggleVehicleEntry(player, allVehicles, city.buildingColliders);
      if (res.action === 'enter') {
        audio.playDoor();
        hud.showToast(res.stolen ? 'Mengambil alih kendaraan!' : 'Masuk ke mobil', 2.0);
        if (res.stolen) {
          const raised = policeSystem.addCrime(
            1,
            { x: res.vehicle.x, z: res.vehicle.z },
            (msg) => hud.showToast(msg, 3.2)
          );
          if (raised) audio.playWantedAlert();
        }
      } else if (res.action === 'exit') {
        audio.playDoor();
        hud.showToast('Keluar dari mobil', 1.8);
      }
    } else if (e.code === 'KeyN') {
      const m = audio.toggleMute();
      hud.showToast(m ? 'Suara dimatikan' : 'Suara dinyalakan', 1.8);
    } else if (e.code === 'KeyM') {
      const px = player.vehicle ? player.vehicle.x : player.x;
      const pz = player.vehicle ? player.vehicle.z : player.z;
      missionSystem.startNewMission(px, pz);
      const info = missionSystem.getInfo(player);
      hud.showToast(`Misi baru: Ambil paket di ${info.pointA.name}`, 2.6);
    }
  }

  keys.add(e.code);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('blur', () => {
  keys.clear();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 4. Kamera Orang Ketiga Halus + Anti-Tembus Gedung ---
let camHeading = player.heading;
const camPos = new THREE.Vector3(player.x, 3.4, player.z + 7.2);
const camLookAt = new THREE.Vector3(player.x, 1.5, player.z - 2.0);
camera.position.copy(camPos);
camera.lookAt(camLookAt);

function pullCameraOutOfBuildings(targetX, targetZ, desiredPos) {
  // Cek 6 titik sepanjang garis dari target ke kamera agar dinding gedung tidak menghalangi pandangan
  const boxes = city.buildingColliders;
  let safeT = 1.0;
  for (let s = 1; s <= 6; s++) {
    const t = s / 6;
    const px = lerp(targetX, desiredPos.x, t);
    const pz = lerp(targetZ, desiredPos.z, t);
    const py = lerp(1.8, desiredPos.y, t);
    let blocked = false;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (py < b.height + 0.8 && px > b.minX - 0.7 && px < b.maxX + 0.7 && pz > b.minZ - 0.7 && pz < b.maxZ + 0.7) {
        blocked = true;
        break;
      }
    }
    if (blocked) {
      safeT = Math.max(0.28, (s - 1) / 6);
      break;
    }
  }
  desiredPos.x = lerp(targetX, desiredPos.x, safeT);
  desiredPos.z = lerp(targetZ, desiredPos.z, safeT);
}

function updateThirdPersonCamera(dt) {
  const inCar = Boolean(player.vehicle);
  const targetX = inCar ? player.vehicle.x : player.x;
  const targetZ = inCar ? player.vehicle.z : player.z;
  const targetHeading = inCar ? player.vehicle.heading : player.heading;

  // Sudut kamera mengikuti dengan lembut (saat mengemudi lebih sigap di belakang mobil)
  if (inCar) {
    const alignSpeed = Math.abs(player.vehicle.speed) > 1.0 ? 5.2 : 2.8;
    camHeading = lerpAngle(camHeading, targetHeading, 1 - Math.exp(-alignSpeed * dt));
  } else if (player.isMoving) {
    // Saat jalan kaki maju, kamera lembut menyelaraskan ke belakang pemain
    camHeading = lerpAngle(camHeading, targetHeading, 1 - Math.exp(-2.2 * dt));
  }

  const fwd = forwardFromHeading(camHeading);
  const speedRatio = inCar ? clamp(Math.abs(player.vehicle.speed) / 31, 0, 1) : 0;

  const dist = inCar ? 9.4 + speedRatio * 2.5 : 6.6;
  const height = inCar ? 4.1 + speedRatio * 0.65 : 3.25;
  const lookAhead = inCar ? 4.5 + speedRatio * 4.0 : 2.5;
  const lookHeight = inCar ? 1.55 : 1.45;

  const desiredPos = new THREE.Vector3(
    targetX - fwd.x * dist,
    height,
    targetZ - fwd.z * dist
  );
  pullCameraOutOfBuildings(targetX, targetZ, desiredPos);

  const desiredLook = new THREE.Vector3(
    targetX + fwd.x * lookAhead,
    lookHeight,
    targetZ + fwd.z * lookAhead
  );

  const posSmooth = 1 - Math.exp(-(inCar ? 7.5 : 8.5) * dt);
  const lookSmooth = 1 - Math.exp(-10.5 * dt);

  camPos.lerp(desiredPos, posSmooth);
  camLookAt.lerp(desiredLook, lookSmooth);

  // Efek FOV dinamis saat mengebut
  const targetFov = inCar ? 60 + speedRatio * 10 : 58;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = lerp(camera.fov, targetFov, 1 - Math.exp(-5 * dt));
    camera.updateProjectionMatrix();
  }

  camera.position.copy(camPos);
  camera.lookAt(camLookAt);
}

// --- 5. Loop Permainan Utama ---
let lastTime = performance.now();
let crashSoundCooldown = 0;

function stepSimulation(dt) {
  if (crashSoundCooldown > 0) crashSoundCooldown -= dt;

  // A. Perbarui lampu lalu lintas
  city.trafficSignal.update(dt);

  // B. Perbarui pemain (jalan kaki atau mengemudi mobil)
  let throttleInput = 0;
  if (player.vehicle) {
    const v = player.vehicle;
    const throttle = keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0;
    const brake = keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0;
    let steer = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;
    const handbrake = keys.has('Space');
    throttleInput = throttle;

    const wallImpact = updateVehiclePhysics(
      v,
      { throttle, brake, steer, handbrake },
      dt,
      city.buildingColliders
    );

    if (wallImpact > 3.2 && crashSoundCooldown <= 0) {
      audio.playCrash(clamp(wallImpact / 18, 0.25, 1));
      crashSoundCooldown = 0.35;
    }

    player.x = v.x;
    player.z = v.z;
    player.heading = v.heading;
  } else {
    const stepped = updatePlayerOnFoot(
      player,
      keys,
      camHeading,
      dt,
      city.buildingColliders,
      allVehicles
    );
    if (stepped) audio.playFootstep();
  }

  // Perbarui mobil parkir yang tidak dikemudikan (gesekan alami bila terdorong)
  for (let i = 0; i < allVehicles.length; i++) {
    const v = allVehicles[i];
    if (!v.isPlayerCar && !v.isTraffic && !v.isPolice && Math.abs(v.speed) > 0.05) {
      updateVehiclePhysics(v, { throttle: 0, brake: 0, steer: 0, handbrake: false }, dt, city.buildingColliders);
    }
  }

  // C. Lalu lintas AI
  trafficSystem.update(dt, city.trafficSignal, allVehicles, player, audio);

  // D. Polisi & status buronan
  const policeRes = policeSystem.update(dt, player, city.buildingColliders);
  if (policeRes.escaped) {
    hud.showToast('STATUS BURONAN HILANG! Kamu berhasil menjauh 30 detik.', 3.6);
  } else if (policeRes.busted) {
    missionSystem.addMoney(-100);
    if (player.vehicle) {
      toggleVehicleEntry(player, allVehicles, city.buildingColliders);
    }
    hud.showToast('TERTANGKAP POLISI! Denda $100 — buronan direset.', 3.8);
  }

  // E. Tumbukan antar kendaraan (mobil pemain vs lalu lintas / polisi)
  for (let i = 0; i < allVehicles.length; i++) {
    for (let j = i + 1; j < allVehicles.length; j++) {
      const a = allVehicles[i];
      const b = allVehicles[j];
      const impact = resolveVehiclePairCollision(a, b);
      if (impact > 0.01) {
        enforceBuildingCollision(a, city.buildingColliders);
        enforceBuildingCollision(b, city.buildingColliders);
        syncVehicleTransform(a);
        syncVehicleTransform(b);
      }
      if (impact > 3.2 && (a.isPlayerCar || b.isPlayerCar)) {
        if (crashSoundCooldown <= 0) {
          audio.playCrash(clamp(impact / 16, 0.3, 1));
          crashSoundCooldown = 0.4;
        }
        const other = a.isPlayerCar ? b : a;
        if (other.isTraffic) trafficSystem.stunVehicle(other);
        const raised = policeSystem.addCrime(
          1,
          { x: player.x, z: player.z },
          (msg) => hud.showToast(msg, 3.2)
        );
        if (raised) audio.playWantedAlert();
      }
    }
  }

  // F. Pejalan kaki (berjalan, kabur saat didekati mobil, & cek tabrakan)
  const hitPeds = pedSystem.update(dt, player, city.buildingColliders);
  if (hitPeds > 0) {
    if (crashSoundCooldown <= 0) {
      audio.playCrash(0.55);
      crashSoundCooldown = 0.3;
    }
    const raised = policeSystem.addCrime(
      hitPeds,
      { x: player.x, z: player.z },
      (msg) => hud.showToast(msg, 3.2)
    );
    if (raised) audio.playWantedAlert();
  }

  // G. Misi antar paket (Titik A -> Titik B)
  missionSystem.update(dt, player, {
    onPickup: (msg) => {
      audio.playPickup();
      hud.showToast(msg, 3.2);
    },
    onComplete: (msg) => {
      audio.playMissionComplete();
      hud.showToast(msg, 3.6);
    },
    onFail: (msg) => {
      hud.showToast(msg, 3.2);
    },
    onNewMission: (msg) => {
      hud.showToast(msg, 2.8);
    },
  });

  // H. Kamera orang ketiga
  updateThirdPersonCamera(dt);

  return { throttleInput, policeDist: policeRes.nearestDist };
}

function tick(now) {
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const realDt = clamp(rawDt, 0.001, 0.5);
  const simDt = clamp(rawDt, 0.001, 0.3);

  // Pecah simulasi menjadi sub-langkah <= 0.05 detik agar fisika stabil sekaligus akurat waktu-nyata
  const steps = Math.max(1, Math.ceil(simDt / 0.05));
  const stepDt = simDt / steps;
  let lastStep = { throttleInput: 0, policeDist: Infinity };
  for (let s = 0; s < steps; s++) {
    lastStep = stepSimulation(stepDt);
  }

  // I. Siklus siang & malam (tepat 60 detik waktu-nyata = 1 hari)
  const focusPos = { x: player.x, z: player.z };
  dayNight.update(realDt, focusPos, player, city, allVehicles, policeSystem);

  // J. Audio Web Audio API (mesin, klakson, sirene)
  audio.update(realDt, {
    inVehicle: Boolean(player.vehicle),
    speed: player.vehicle ? player.vehicle.speed : 0,
    throttle: lastStep.throttleInput > 0,
    hornPressed: keys.has('KeyH'),
    policeDist: lastStep.policeDist,
    wantedLevel: policeSystem.getWantedLevel(),
  });

  // K. HUD & Peta Mini
  const canEnterVehicle = !player.vehicle && Boolean(findNearestEnterableVehicle(player, allVehicles));
  hud.update(realDt, {
    player,
    vehicles: allVehicles,
    policeCars: policeSystem.policeCars,
    wantedLevel: policeSystem.getWantedLevel(),
    escapeTimer: policeSystem.getEscapeTimer(),
    isEvading: policeSystem.getIsEvading(),
    mission: missionSystem.getInfo(player),
    clock: dayNight.getClockInfo(),
    canEnterVehicle,
  });

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(tick);
