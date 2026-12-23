// Titik awal kosong. Ganti isi berkas ini (dan tambah berkas lain di src/) untuk membuat animasi.
// Kontrak yang WAJIB dipertahankan:
//   window.__durasi            = panjang animasi dalam detik (24)
//   window.__setWaktu(detik)   = menggambar frame tepat pada detik itu, langsung (sinkron)
// Semua gerakan harus dihitung dari waktu t saja, supaya frame yang sama selalu terlihat sama.
import * as THREE from 'three';

const LEBAR = 1280, TINGGI = 720, DURASI = 24;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(LEBAR, TINGGI);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#87b5e0');
const camera = new THREE.PerspectiveCamera(45, LEBAR / TINGGI, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#445566', 1.2));
const kotak = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#e08a3a' }));
scene.add(kotak);

function gambar(t) {
  kotak.rotation.y = t * 0.5;
  camera.position.set(Math.sin(t * 0.2) * 4, 2, Math.cos(t * 0.2) * 4);
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}

window.__durasi = DURASI;
window.__setWaktu = (t) => gambar(t);

// Diputar biasa di browser: berulang terus.
const mulai = performance.now();
if (!navigator.webdriver) {
  renderer.setAnimationLoop(() => gambar(((performance.now() - mulai) / 1000) % DURASI));
} else {
  gambar(0);
}
