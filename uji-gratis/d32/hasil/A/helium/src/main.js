// Film animasi 3D pendek: "Maling Tempe" (24 detik, 1280x720, deterministik murni dari waktu t).
// Kontrak wajib:
//   window.__durasi          = 24
//   window.__setWaktu(detik) = menggambar frame tepat pada detik itu secara sinkron
import * as THREE from 'three';
import { createStallAndWorld } from './stall.js';
import { createOrangeCat } from './cat.js';
import { createVendor } from './vendor.js';
import { createEffects } from './effects.js';
import { DURASI, updateStory } from './story.js';

const LEBAR = 1280;
const TINGGI = 720;

const stage = document.getElementById('stage') || document.body;
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setSize(LEBAR, TINGGI);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.insertBefore(renderer.domElement, stage.firstChild);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d9a374');
// Kabut sore tipis keemasan untuk kedalaman atmosfer jalanan
scene.fog = new THREE.Fog('#dba273', 9.5, 34);

const camera = new THREE.PerspectiveCamera(42, LEBAR / TINGGI, 0.1, 80);

// === Peta lingkungan prosedural ringan (membuat kaca, aluminium & minyak berkilau realistis!) ===
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#8a7160');
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 6),
    new THREE.MeshBasicMaterial({ color: '#ffd9a0', side: THREE.DoubleSide })
  );
  skyPanel.position.set(-4, 5, -3);
  skyPanel.lookAt(0, 0, 0);
  envScene.add(skyPanel);
  const warmBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 5),
    new THREE.MeshBasicMaterial({ color: '#e69d5c', side: THREE.DoubleSide })
  );
  warmBounce.position.set(5, 2, 4);
  warmBounce.lookAt(0, 0, 0);
  envScene.add(warmBounce);
  const coolSky = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshBasicMaterial({ color: '#7ea1cc', side: THREE.DoubleSide })
  );
  coolSky.position.set(0, 7, 2);
  coolSky.rotation.x = Math.PI / 2;
  envScene.add(coolSky);
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();
}

// === PENCAHAYAAN MATAHARI SORE & BOHLAM WARUNG ===
const hemi = new THREE.HemisphereLight('#ffdcb0', '#4f4036', 0.92);
scene.add(hemi);

// Matahari sore hangat dari depan-kiri agak rendah -> bayangan panjang lembut & sorotan hangat pada kucing & etalase!
const sun = new THREE.DirectionalLight('#ffbe78', 2.45);
sun.position.set(-5.2, 4.4, 4.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 1.0;
sun.shadow.camera.far = 20;
sun.shadow.camera.left = -4.2;
sun.shadow.camera.right = 4.2;
sun.shadow.camera.top = 3.8;
sun.shadow.camera.bottom = -2.2;
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.025;
scene.add(sun);

// Rim light sejuk tipis dari belakang kanan supaya siluet Ibu & kucing terpisah jelas dari latar
const rim = new THREE.DirectionalLight('#9ab8de', 0.72);
rim.position.set(4.5, 3.2, -4.0);
scene.add(rim);

// Lampu bohlam gantung hangat tepat di atas meja gorengan
const bulbLight = new THREE.PointLight('#ffbd62', 3.4, 6.5, 1.8);
bulbLight.position.set(-0.08, 1.88, 0.14);
scene.add(bulbLight);

// Cahaya biru halus dari api kompor di bawah wajan
const stoveGlow = new THREE.PointLight('#3ca8ff', 0.65, 1.8, 2.0);
stoveGlow.position.set(0.84, 0.96, -0.06);
scene.add(stoveGlow);

// === PEMBANGUNAN DUNIA & KARAKTER ===
const stall = createStallAndWorld(scene);
const cat = createOrangeCat();
scene.add(cat.root);
const vendor = createVendor();
scene.add(vendor.root);
const effects = createEffects(scene);

const ui = {
  titleCard: document.getElementById('title-card'),
  titleInner: document.getElementById('title-inner'),
  barTop: document.getElementById('letterbox-top'),
  barBottom: document.getElementById('letterbox-bottom'),
  fadeOverlay: document.getElementById('fade-overlay'),
};

const refs = { stall, cat, vendor, effects, camera, ui };

function gambar(t) {
  // Kedip bohlam/api halus deterministik
  bulbLight.intensity = 3.25 + Math.sin(t * 9.5) * 0.12;
  stoveGlow.intensity = 0.6 + Math.sin(t * 19.0) * 0.12;

  updateStory(t, refs);
  renderer.render(scene, camera);
}

window.__durasi = DURASI;
window.__setWaktu = (t) => gambar(Number(t) || 0);

// Diputar biasa di browser: berulang terus. Saat diperiksa otomatis: diam di frame 0 sampai __setWaktu dipanggil.
const mulai = performance.now();
if (!navigator.webdriver) {
  renderer.setAnimationLoop(() => gambar(((performance.now() - mulai) / 1000) % DURASI));
} else {
  gambar(0);
}
