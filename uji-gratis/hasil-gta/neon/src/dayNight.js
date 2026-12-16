// Sistem siklus siang dan malam: 1 menit (60 detik) = 1 hari (24 jam).
// Mengatur langit, kabut, matahari, bulan, bintang, pencahayaan, lampu jalan, jendela, dan lampu mobil.
import * as THREE from 'three';
import { DAY_DURATION_SECONDS, START_HOUR, clamp, lerp } from './config.js';
import { setVehicleNightFactor } from './vehicles.js';

const SKY_KEYS = [
  { h: 0.0, sky: '#0a1026', fog: '#0d1530', sunI: 0.24, hemiI: 0.42, hemiSky: '#2c3f6e', hemiGnd: '#131826', dirCol: '#7b9bd4' },
  { h: 5.0, sky: '#181e3b', fog: '#23284a', sunI: 0.28, hemiI: 0.46, hemiSky: '#3f4978', hemiGnd: '#1b1d28', dirCol: '#998ec2' },
  { h: 6.5, sky: '#f0986b', fog: '#e3a782', sunI: 0.95, hemiI: 0.85, hemiSky: '#ffd2a8', hemiGnd: '#59483e', dirCol: '#ffb070' },
  { h: 8.5, sky: '#78baf0', fog: '#aad2ed', sunI: 1.45, hemiI: 1.15, hemiSky: '#e4f3ff', hemiGnd: '#61705c', dirCol: '#fff8e6' },
  { h: 13.0, sky: '#63acec', fog: '#a3cef0', sunI: 1.6, hemiI: 1.25, hemiSky: '#eff7ff', hemiGnd: '#687a62', dirCol: '#fffbf2' },
  { h: 16.5, sky: '#80b0db', fog: '#d4c1ab', sunI: 1.35, hemiI: 1.0, hemiSky: '#ffe3bd', hemiGnd: '#665b4f', dirCol: '#ffd08f' },
  { h: 18.5, sky: '#de724f', fog: '#c4715a', sunI: 0.8, hemiI: 0.72, hemiSky: '#ffa16e', hemiGnd: '#42312e', dirCol: '#ff8a52' },
  { h: 20.0, sky: '#192142', fog: '#192140', sunI: 0.28, hemiI: 0.44, hemiSky: '#354575', hemiGnd: '#151a28', dirCol: '#7490c7' },
  { h: 24.0, sky: '#0a1026', fog: '#0d1530', sunI: 0.24, hemiI: 0.42, hemiSky: '#2c3f6e', hemiGnd: '#131826', dirCol: '#7b9bd4' },
];

export function createDayNightSystem(scene) {
  let hour = START_HOUR; // 0..24
  let nightFactor = 0;

  // Warna latar & kabut atmosfer
  const skyColor = new THREE.Color('#6fb0e8');
  const fogColor = new THREE.Color('#9bc7eb');
  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();

  scene.background = skyColor;
  scene.fog = new THREE.Fog(fogColor, 95, 295);

  // Pencahayaan utama (Hemisphere + Directional Matahari/Bulan)
  const hemiLight = new THREE.HemisphereLight('#e0f2ff', '#50604c', 1.0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight('#fff8e8', 1.5);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 512;
  dirLight.shadow.mapSize.height = 512;
  dirLight.shadow.camera.near = 10;
  dirLight.shadow.camera.far = 260;
  const sSpan = 85;
  dirLight.shadow.camera.left = -sSpan;
  dirLight.shadow.camera.right = sSpan;
  dirLight.shadow.camera.top = sSpan;
  dirLight.shadow.camera.bottom = -sSpan;
  dirLight.shadow.bias = -0.0008;
  scene.add(dirLight);
  scene.add(dirLight.target);

  // Lampu dinamis hemat-performa untuk malam hari:
  // 1 lampu depan mobil pemain + 1 lampu jalan terdekat
  const carHeadlight = new THREE.PointLight('#fff0c2', 0, 28, 1.5);
  scene.add(carHeadlight);

  const nearbyLampLight = new THREE.PointLight('#ffd282', 0, 26, 1.4);
  scene.add(nearbyLampLight);

  // Bola matahari & bulan di langit
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(9, 14, 14),
    new THREE.MeshBasicMaterial({ color: '#fff3b8', fog: false })
  );
  scene.add(sunMesh);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(6.5, 14, 14),
    new THREE.MeshBasicMaterial({ color: '#dce8ff', fog: false })
  );
  scene.add(moonMesh);

  // Bintang-bintang malam
  const starCount = 160;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 73.13) % 360) * (Math.PI / 180);
    const phi = (0.12 + ((i * 19.7) % 100) / 145) * (Math.PI / 2);
    const rad = 250;
    starPositions[i * 3] = Math.cos(theta) * Math.cos(phi) * rad;
    starPositions[i * 3 + 1] = Math.sin(phi) * rad + 25;
    starPositions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * rad;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#eef4ff',
    size: 2.2,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  function sampleSky(h) {
    let k0 = SKY_KEYS[0];
    let k1 = SKY_KEYS[SKY_KEYS.length - 1];
    for (let i = 0; i < SKY_KEYS.length - 1; i++) {
      if (h >= SKY_KEYS[i].h && h <= SKY_KEYS[i + 1].h) {
        k0 = SKY_KEYS[i];
        k1 = SKY_KEYS[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, k1.h - k0.h);
    const t = clamp((h - k0.h) / span, 0, 1);

    tmpColorA.set(k0.sky);
    tmpColorB.set(k1.sky);
    skyColor.copy(tmpColorA).lerp(tmpColorB, t);

    tmpColorA.set(k0.fog);
    tmpColorB.set(k1.fog);
    fogColor.copy(tmpColorA).lerp(tmpColorB, t);

    tmpColorA.set(k0.hemiSky);
    tmpColorB.set(k1.hemiSky);
    hemiLight.color.copy(tmpColorA).lerp(tmpColorB, t);

    tmpColorA.set(k0.hemiGnd);
    tmpColorB.set(k1.hemiGnd);
    hemiLight.groundColor.copy(tmpColorA).lerp(tmpColorB, t);

    tmpColorA.set(k0.dirCol);
    tmpColorB.set(k1.dirCol);
    dirLight.color.copy(tmpColorA).lerp(tmpColorB, t);

    dirLight.intensity = lerp(k0.sunI, k1.sunI, t);
    hemiLight.intensity = lerp(k0.hemiI, k1.hemiI, t);
  }

  function update(dt, focusPos, player, city, allVehicles, policeSystem) {
    // 1 menit (60 detik) = 24 jam
    hour = (hour + (24 / DAY_DURATION_SECONDS) * dt) % 24;

    sampleSky(hour);
    scene.background.copy(skyColor);
    scene.fog.color.copy(fogColor);

    // Hitung intensitas malam (0 saat siang, 1 saat malam penuh; transisi halus di 17.5..19.5 dan 5.2..7.0)
    if (hour >= 19.5 || hour <= 5.2) {
      nightFactor = 1;
    } else if (hour > 17.5 && hour < 19.5) {
      nightFactor = (hour - 17.5) / 2.0;
    } else if (hour > 5.2 && hour < 7.0) {
      nightFactor = 1 - (hour - 5.2) / 1.8;
    } else {
      nightFactor = 0;
    }

    // Orbit matahari (terbit jam 06:00, puncak jam 12:00, terbenam jam 18:00)
    const sunAngle = ((hour - 6) / 24) * Math.PI * 2;
    const orbitR = 210;
    const sx = Math.cos(sunAngle) * orbitR;
    const sy = Math.sin(sunAngle) * orbitR;
    const sz = -65;

    sunMesh.position.set(focusPos.x + sx, sy, focusPos.z + sz);
    sunMesh.visible = sy > -18;

    const moonX = -sx;
    const moonY = -sy;
    moonMesh.position.set(focusPos.x + moonX, moonY, focusPos.z + 55);
    moonMesh.visible = moonY > -18;

    // Posisikan directional light mengikuti matahari (siang) atau bulan (malam) di sekitar pemain
    if (sy >= 8) {
      dirLight.position.set(focusPos.x + sx * 0.45, Math.max(24, sy * 0.55), focusPos.z + sz * 0.45);
    } else {
      dirLight.position.set(focusPos.x + moonX * 0.45, Math.max(28, moonY * 0.55), focusPos.z + 35);
    }
    dirLight.target.position.set(focusPos.x, 0, focusPos.z);

    // Bintang menyala di malam hari
    starMat.opacity = clamp((nightFactor - 0.25) / 0.75, 0, 0.95);
    stars.position.set(focusPos.x, 0, focusPos.z);

    // Perbarui lampu jalan, jendela gedung, dan lampu semua mobil
    city.setNightFactor(nightFactor);
    for (let i = 0; i < allVehicles.length; i++) {
      setVehicleNightFactor(allVehicles[i], nightFactor);
    }
    if (policeSystem) policeSystem.setNightFactor(nightFactor);

    // Lampu sorot dinamis di depan mobil pemain saat malam
    if (nightFactor > 0.1 && player.vehicle) {
      const v = player.vehicle;
      const fx = -Math.sin(v.heading);
      const fz = -Math.cos(v.heading);
      carHeadlight.position.set(v.x + fx * 6.5, 1.8, v.z + fz * 6.5);
      carHeadlight.intensity = nightFactor * 26;
    } else {
      carHeadlight.intensity = 0;
    }

    // Lampu titik hangat mengikuti lampu jalan terdekat dari pemain saat malam
    if (nightFactor > 0.1 && city.streetLampPositions.length > 0) {
      let best = city.streetLampPositions[0];
      let bestD = Infinity;
      for (let i = 0; i < city.streetLampPositions.length; i++) {
        const lp = city.streetLampPositions[i];
        const dSq = (lp.x - focusPos.x) ** 2 + (lp.z - focusPos.z) ** 2;
        if (dSq < bestD) {
          bestD = dSq;
          best = lp;
        }
      }
      nearbyLampLight.position.set(best.x, 5.4, best.z);
      nearbyLampLight.intensity = nightFactor * 20;
    } else {
      nearbyLampLight.intensity = 0;
    }
  }

  function getClockInfo() {
    const h = Math.floor(hour);
    const m = Math.floor((hour - h) * 60);
    const text = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    let phase = 'Siang';
    if (hour < 5.5 || hour >= 20) {
      phase = 'Malam';
    } else if (hour < 8) {
      phase = 'Pagi';
    } else if (hour >= 17) {
      phase = 'Senja';
    }
    return { hour, text, phase, nightFactor };
  }

  return {
    update,
    getClockInfo,
    getNightFactor: () => nightFactor,
  };
}
