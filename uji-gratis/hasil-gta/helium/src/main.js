// Kota Surya — Game dunia terbuka mini berbasis Three.js & Vite.
import * as THREE from 'three';
import {
  CAR_SPAWN,
  PLAYER_SPAWN,
  DAY_DURATION,
  START_TIME_OF_DAY,
  INTERACT_DISTANCE,
  clamp,
  lerp,
  lerpAngle,
  mulberry32,
  formatRupiah,
} from './config.js';
import { createWorld } from './world.js';
import {
  createVehicleMesh,
  updateVehicleVisuals,
  updatePlayerCarPhysics,
} from './vehicles.js';
import { createPlayer, updatePlayerOnFoot, createPedestrians } from './entities.js';
import { createTraffic } from './traffic.js';
import { createPoliceSystem } from './police.js';
import { createMissionSystem } from './mission.js';
import { createAudioSystem } from './audio.js';
import { createHUD } from './hud.js';

// --- Renderer, scene, kamera ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const skyColor = new THREE.Color('#80b8ea');
scene.background = skyColor;
scene.fog = new THREE.Fog('#9bc5eb', 95, 290);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 700);
camera.position.set(PLAYER_SPAWN.x, 5.2, PLAYER_SPAWN.z + 9);

// --- Pencahayaan & Langit ---
const hemiLight = new THREE.HemisphereLight('#d4ebff', '#4b5563', 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff3dc', 1.6);
sunLight.position.set(80, 120, 60);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 20;
sunLight.shadow.camera.far = 360;
const sBound = 95;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
scene.add(sunLight.target);

// Bola matahari & bulan visual
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(7.5, 16, 16),
  new THREE.MeshBasicMaterial({ color: '#fff2b8', fog: false })
);
scene.add(sunMesh);

const moonMesh = new THREE.Mesh(
  new THREE.SphereGeometry(5.5, 14, 14),
  new THREE.MeshBasicMaterial({ color: '#dce8ff', fog: false })
);
scene.add(moonMesh);

// Bintang malam
const starGeo = new THREE.BufferGeometry();
const starRand = mulberry32(8080);
const starPos = [];
for (let i = 0; i < 420; i++) {
  const theta = starRand() * Math.PI * 2;
  const phi = starRand() * Math.PI * 0.46;
  const r = 340;
  starPos.push(
    Math.sin(phi) * Math.cos(theta) * r,
    Math.cos(phi) * r + 20,
    Math.sin(phi) * Math.sin(theta) * r
  );
}
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  color: '#ffffff',
  size: 1.7,
  transparent: true,
  opacity: 0,
  fog: false,
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// Awan sederhana melayang di langit
const cloudGroup = new THREE.Group();
const cloudMat = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  roughness: 1,
  transparent: true,
  opacity: 0.85,
  fog: false,
});
const clouds = [];
for (let i = 0; i < 12; i++) {
  const cg = new THREE.Group();
  const puffs = 3 + (i % 3);
  for (let p = 0; p < puffs; p++) {
    const puff = new THREE.Mesh(new THREE.BoxGeometry(9 + p * 2, 2.8, 7 + (p % 2) * 3), cloudMat);
    puff.position.set((p - puffs / 2) * 6, (p % 2) * 1.4, (starRand() - 0.5) * 4);
    cg.add(puff);
  }
  cg.position.set((starRand() - 0.5) * 340, 72 + starRand() * 24, (starRand() - 0.5) * 340);
  cloudGroup.add(cg);
  clouds.push(cg);
}
scene.add(cloudGroup);

// --- Dunia, kendaraan, karakter, lalu lintas, polisi, misi, audio, HUD ---
const world = createWorld(scene);

const playerCarMesh = createVehicleMesh({ color: '#d94c36', style: 'sport' });
const playerCar = {
  mesh: playerCarMesh,
  x: CAR_SPAWN.x,
  z: CAR_SPAWN.z,
  yaw: CAR_SPAWN.yaw,
  speed: 0,
  steerAngle: 0,
  accelSmooth: 0,
};
playerCarMesh.root.position.set(playerCar.x, 0, playerCar.z);
playerCarMesh.root.rotation.y = playerCar.yaw;
scene.add(playerCarMesh.root);

// Lampu sorot nyata ringan khusus mobil pemain saat malam
const playerHeadlight = new THREE.SpotLight('#fff0c4', 0, 38, Math.PI / 5.2, 0.55, 1.4);
playerHeadlight.position.set(0, 1.15, -1.8);
playerHeadlight.target.position.set(0, 0, -14);
playerCarMesh.root.add(playerHeadlight);
playerCarMesh.root.add(playerHeadlight.target);

const player = createPlayer(scene, PLAYER_SPAWN);
player.camYaw = PLAYER_SPAWN.yaw;

const pedestrians = createPedestrians(scene, 24);
const traffic = createTraffic(scene, world, 12);
const police = createPoliceSystem(scene, world.colliders);
const mission = createMissionSystem(scene, world.missionSpots);
const audio = createAudioSystem();
const hud = createHUD();

// --- Input Keyboard ---
const keys = new Set();
let pendingToggleVehicle = false;
let lastCollisionToast = -10;

window.addEventListener('keydown', (e) => {
  audio.unlock();
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
    e.preventDefault();
  }
  if (!e.repeat) {
    if (code === 'KeyE') pendingToggleVehicle = true;
    if (code === 'KeyH') audio.playHorn();
    if (code === 'KeyM') {
      const m = audio.toggleMute();
      hud.showToast(m ? 'Suara dimatikan' : 'Suara aktif', '#cfe3f5', 1.6);
    }
  }
  keys.add(code);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('pointerdown', () => audio.unlock());
window.addEventListener('blur', () => keys.clear());

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function getInput() {
  const forward =
    (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
    (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const steer =
    (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
    (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const handbrake = keys.has('Space');
  return { forward, steer, handbrake };
}

// --- Warna palet langit siklus siang & malam ---
const colDaySky = new THREE.Color('#77b4ea');
const colSunsetSky = new THREE.Color('#e68a5c');
const colNightSky = new THREE.Color('#0d1629');
const colDayFog = new THREE.Color('#9ec7ec');
const colSunsetFog = new THREE.Color('#d88864');
const colNightFog = new THREE.Color('#132038');
const colSunDay = new THREE.Color('#fff5e0');
const colSunLow = new THREE.Color('#ff9d52');
const colMoon = new THREE.Color('#8db4eb');
const colHemiDay = new THREE.Color('#d9eeff');
const colHemiNight = new THREE.Color('#4a6696');
const colGroundDay = new THREE.Color('#5a6258');
const colGroundNight = new THREE.Color('#273244');
const colCloudDay = new THREE.Color('#f7fbff');
const colCloudSunset = new THREE.Color('#ffbfa0');
const colCloudNight = new THREE.Color('#24324c');

function updateDayNightCycle(timeOfDay, focusPos) {
  // Sudut orbit: 0.25 = terbit (timur), 0.50 = puncak siang, 0.75 = terbenam (barat), 0.0 = tengah malam
  const sunAngle = (timeOfDay - 0.25) * Math.PI * 2;
  const sunElev = Math.sin(sunAngle); // -1..+1
  const sunHoriz = Math.cos(sunAngle);

  const dayFactor = clamp((sunElev + 0.12) / 0.55, 0, 1);
  const nightFactor = clamp(1 - (sunElev + 0.22) / 0.45, 0, 1);
  const sunsetFactor = clamp(1 - Math.abs(sunElev - 0.04) / 0.28, 0, 1) * (1 - nightFactor * 0.65);

  skyColor.copy(colNightSky).lerp(colDaySky, dayFactor).lerp(colSunsetSky, sunsetFactor * 0.85);
  scene.fog.color.copy(colNightFog).lerp(colDayFog, dayFactor).lerp(colSunsetFog, sunsetFactor * 0.85);

  const orbitR = 260;
  sunMesh.position.set(
    focusPos.x + sunHoriz * orbitR,
    sunElev * orbitR,
    focusPos.z - 80
  );
  sunMesh.visible = sunElev > -0.18;

  moonMesh.position.set(
    focusPos.x - sunHoriz * orbitR,
    -sunElev * orbitR,
    focusPos.z - 80
  );
  moonMesh.visible = sunElev < 0.18;

  if (sunElev > -0.06) {
    sunLight.position.set(focusPos.x + sunHoriz * 120, Math.max(25, sunElev * 150), focusPos.z + 55);
    sunLight.color.copy(colSunLow).lerp(colSunDay, clamp(sunElev / 0.45, 0, 1));
    sunLight.intensity = lerp(0.45, 1.85, dayFactor);
  } else {
    sunLight.position.set(focusPos.x - sunHoriz * 110, 85, focusPos.z - 60);
    sunLight.color.copy(colMoon);
    sunLight.intensity = 0.85;
  }
  sunLight.target.position.set(focusPos.x, 0, focusPos.z);

  hemiLight.color.copy(colHemiNight).lerp(colHemiDay, dayFactor);
  hemiLight.groundColor.copy(colGroundNight).lerp(colGroundDay, dayFactor);
  hemiLight.intensity = lerp(0.88, 1.0, dayFactor);

  cloudMat.color.copy(colCloudNight).lerp(colCloudDay, dayFactor).lerp(colCloudSunset, sunsetFactor * 0.7);
  starMat.opacity = clamp((nightFactor - 0.15) / 0.7, 0, 0.92);

  world.setNightFactor(nightFactor);
  playerHeadlight.intensity = nightFactor * 28;
  return nightFactor;
}

// --- State Kamera & Waktu ---
let timeOfDay = START_TIME_OF_DAY;
let totalTime = 0;
let camYaw = PLAYER_SPAWN.yaw;
const camPos = new THREE.Vector3(PLAYER_SPAWN.x, 5.2, PLAYER_SPAWN.z + 9);
const camLook = new THREE.Vector3(PLAYER_SPAWN.x, 1.6, PLAYER_SPAWN.z - 4);
const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();

function notifyWanted(level) {
  if (level === 0) {
    hud.showToast('Aman! Status buronan hilang.', '#6ef09c', 3.2);
    audio.playChime(true);
  } else {
    hud.showToast(`Status Buronan: ${'★'.repeat(level)} — Polisi mengejar!`, '#ff7066', 2.8);
    audio.playChime(false);
  }
}

// Expose info ringan untuk inspeksi bila diperlukan
window.__game = {
  getState: () => ({
    inVehicle: player.inVehicle,
    playerX: +player.x.toFixed(2),
    playerZ: +player.z.toFixed(2),
    carX: +playerCar.x.toFixed(2),
    carZ: +playerCar.z.toFixed(2),
    carSpeed: +playerCar.speed.toFixed(2),
    timeOfDay: +timeOfDay.toFixed(3),
    wanted: police.getState().level,
    money: mission.getState().money,
  }),
};

// --- Loop Utama ---
let lastTime = performance.now();

function animate(now) {
  const realDt = Math.min((now - lastTime) / 1000, 0.5);
  const dt = Math.min(realDt, 0.05);
  lastTime = now;
  totalTime += dt;

  // Siklus siang & malam (60 detik waktu nyata = 1 hari)
  timeOfDay = (timeOfDay + realDt / DAY_DURATION) % 1;

  const input = getInput();

  // Masuk / keluar mobil (E)
  if (pendingToggleVehicle) {
    pendingToggleVehicle = false;
    if (player.inVehicle) {
      player.inVehicle = false;
      // Taruh pemain di sisi kiri mobil
      player.x = playerCar.x - Math.cos(playerCar.yaw) * 2.4;
      player.z = playerCar.z + Math.sin(playerCar.yaw) * 2.4;
      player.yaw = playerCar.yaw;
      player.speed = 0;
      audio.playDoor();
      hud.showToast('Keluar dari mobil', '#dbeafe', 1.4);
    } else {
      const distToCar = Math.hypot(player.x - playerCar.x, player.z - playerCar.z);
      if (distToCar <= INTERACT_DISTANCE) {
        player.inVehicle = true;
        player.rig.root.visible = false;
        audio.playDoor();
        hud.showToast('Mengemudi! Tekan E untuk keluar', '#ffe380', 1.8);
      }
    }
  }

  let braking = false;
  if (player.inVehicle) {
    const res = updatePlayerCarPhysics(playerCar, input, dt, world.colliders);
    braking = res.braking;
    player.x = playerCar.x;
    player.z = playerCar.z;
    player.yaw = playerCar.yaw;
    if (res.collision.hit && res.collision.impactSpeed > 4.5 && totalTime - lastCollisionToast > 0.6) {
      lastCollisionToast = totalTime;
      audio.playImpact(res.collision.impactSpeed / 12);
    }
  } else {
    player.camYaw = camYaw;
    updatePlayerOnFoot(player, input, dt, world.colliders, playerCar);
    // Rem lembut jika mobil ditinggal saat masih melaju
    if (Math.abs(playerCar.speed) > 0.05) {
      const dec = 9 * dt;
      playerCar.speed = Math.abs(playerCar.speed) <= dec ? 0 : playerCar.speed - Math.sign(playerCar.speed) * dec;
      playerCar.x += -Math.sin(playerCar.yaw) * playerCar.speed * dt;
      playerCar.z += -Math.cos(playerCar.yaw) * playerCar.speed * dt;
      playerCar.mesh.root.position.set(playerCar.x, 0, playerCar.z);
      braking = true;
    }
  }

  const focus = player.inVehicle ? playerCar : player;
  const nightFactor = updateDayNightCycle(timeOfDay, focus);
  updateVehicleVisuals(playerCar, nightFactor, braking, dt, false, totalTime);

  // Gerakkan awan pelan
  for (let i = 0; i < clouds.length; i++) {
    clouds[i].position.x += dt * (1.2 + (i % 3) * 0.4);
    if (clouds[i].position.x > 180) clouds[i].position.x = -180;
  }

  // Lampu lalu lintas, lalu lintas AI, pejalan kaki, polisi, misi
  world.updateTrafficLights(dt);

  traffic.update(dt, nightFactor, playerCar, (_otherCar, impact) => {
    audio.playImpact(impact / 10);
    if (player.inVehicle && impact > 6.5) {
      police.addCrime(totalTime, 1, notifyWanted);
    }
  });

  pedestrians.update(dt, playerCar, () => {
    audio.playImpact(0.9);
    if (player.inVehicle) {
      police.addCrime(totalTime, 1, notifyWanted);
    }
  });

  police.update(
    dt,
    totalTime,
    nightFactor,
    focus,
    playerCar,
    () => {
      audio.playImpact(1.0);
    },
    notifyWanted
  );

  mission.update(dt, totalTime, focus, player.inVehicle, {
    onPickup: () => {
      audio.playChime(true);
      hud.showToast('Paket diambil! Antar cepat ke Titik B (hijau)!', '#6ef09c', 2.8);
    },
    onComplete: (earned) => {
      audio.playChime(true);
      hud.showToast(`Misi selesai! +${formatRupiah(earned)}`, '#6ef09c', 3.4);
    },
    onFail: () => {
      audio.playChime(false);
      hud.showToast('Waktu habis! Misi baru segera muncul.', '#ff877a', 2.8);
    },
    onNewMission: () => {
      hud.showToast('Misi baru tersedia di Titik A (kuning).', '#ffe380', 2.5);
    },
  });

  // Suara Web Audio API
  const pState = police.getState();
  audio.update(dt, totalTime, {
    inCar: player.inVehicle,
    speed: playerCar.speed,
    throttle: input.forward,
    wantedLevel: pState.level,
    policeDist: pState.nearestDistance,
  });

  // --- Kamera orang ketiga mulus ---
  if (player.inVehicle) {
    camYaw = lerpAngle(camYaw, playerCar.yaw, Math.min(1, dt * 4.2));
    const speedRatio = clamp(Math.abs(playerCar.speed) / 30, 0, 1);
    const backDist = 11.2 + speedRatio * 3.4;
    const height = 4.9 + speedRatio * 1.1;
    desiredPos.set(
      playerCar.x + Math.sin(camYaw) * backDist,
      height,
      playerCar.z + Math.cos(camYaw) * backDist
    );
    desiredLook.set(
      playerCar.x - Math.sin(playerCar.yaw) * 4.5,
      1.6,
      playerCar.z - Math.cos(playerCar.yaw) * 4.5
    );
    camera.fov = lerp(camera.fov, 60 + speedRatio * 11, Math.min(1, dt * 4));
  } else {
    camYaw = lerpAngle(camYaw, 0, Math.min(1, dt * 1.2));
    const backDist = 8.8;
    desiredPos.set(
      player.x + Math.sin(camYaw) * backDist,
      4.4,
      player.z + Math.cos(camYaw) * backDist
    );
    desiredLook.set(player.x, 1.5, player.z - 2.5);
    camera.fov = lerp(camera.fov, 58, Math.min(1, dt * 4));
  }
  camera.updateProjectionMatrix();

  camPos.lerp(desiredPos, Math.min(1, dt * 5.8));
  camLook.lerp(desiredLook, Math.min(1, dt * 7.5));
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  // HUD
  const distToCar = Math.hypot(player.x - playerCar.x, player.z - playerCar.z);
  hud.update(dt, {
    timeSec: totalTime,
    timeOfDay,
    nightFactor,
    inVehicle: player.inVehicle,
    canEnterCar: !player.inVehicle && distToCar <= INTERACT_DISTANCE,
    playerCar,
    focus,
    buildingRects: world.buildingRects,
    trafficCars: traffic.cars,
    peds: pedestrians.peds,
    policeUnits: police.units,
    police: pState,
    mission: mission.getState(),
  });

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);
