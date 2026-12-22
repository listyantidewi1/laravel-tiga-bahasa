// "Maling Tempe" — film animasi 3D pendek 24 detik, 1280×720, tanpa dialog & suara.
// Kontrak yang WAJIB dipertahankan:
//   window.__durasi            = panjang animasi dalam detik (24)
//   window.__setWaktu(detik)   = menggambar frame tepat pada detik itu, langsung (sinkron)
// Semua gerakan dihitung dari waktu t saja, supaya frame yang sama selalu terlihat sama.
import * as THREE from 'three';
import { buatLangit, buatCahaya, buatLingkungan, buatMotor } from './lingkungan.js';
import { buatWarung, WAJAN_POS } from './warung.js';
import { buatKucing } from './kucing.js';
import { buatIbu } from './ibu.js';
import { buatUap } from './uap.js';
import { buatCerita } from './cerita.js';
import { buatOverlay } from './judul.js';

const LEBAR = 1280, TINGGI = 720, DURASI = 24;

const overlay = buatOverlay();
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(LEBAR, TINGGI);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
overlay.panggung.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xe8a878, 18, 70);
const camera = new THREE.PerspectiveCamera(40, LEBAR / TINGGI, 0.03, 600);

// langit & peta lingkungan (untuk pantulan kaca/logam) dari langit prosedural
const langit = buatLangit();
scene.add(langit);
{
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(buatLangit());
  // bidang tanah gelap hangat supaya pantulan bawah tidak terlalu terang
  const lantaiEnv = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshBasicMaterial({ color: 0x4a3a30 }));
  lantaiEnv.rotation.x = -Math.PI / 2; lantaiEnv.position.y = -2;
  envScene.add(lantaiEnv);
  const rt = pm.fromScene(envScene, 0.02);
  scene.environment = rt.texture;
  scene.environmentIntensity = 0.55;
  pm.dispose();
}

buatCahaya(scene);
buatLingkungan(scene);
const warung = buatWarung(scene);
const kucing = buatKucing();
scene.add(kucing.root);
const ibu = buatIbu();
scene.add(ibu.root);
const uap = buatUap(scene, WAJAN_POS);
const motor = buatMotor();
scene.add(motor);

const cerita = buatCerita({ kucing, ibu, warung, uap, motor, camera });

function gambar(t) {
  t = Math.min(DURASI, Math.max(0, t));
  cerita.update(t);
  if (window.__kamDebug) { // alat bantu pengembangan: kamera bebas
    const d = window.__kamDebug;
    camera.position.set(...d.pos); camera.lookAt(...d.tgt); camera.fov = d.fov || 40; camera.updateProjectionMatrix();
  }
  overlay.update(t);
  renderer.render(scene, camera);
}

// Kompilasi semua shader di awal (kucing & motor tidak terlihat di t=0) supaya frame pertama tiap adegan tidak lambat.
gambar(2); gambar(13);

window.__dbg = { kucing, warung, THREE }; // alat bantu pengembangan (tidak memengaruhi gambar)
window.__durasi = DURASI;
window.__setWaktu = (t) => gambar(t);

// Diputar biasa di browser: berulang terus.
const mulai = performance.now();
if (!navigator.webdriver) {
  renderer.setAnimationLoop(() => gambar(((performance.now() - mulai) / 1000) % DURASI));
} else {
  gambar(0);
}
