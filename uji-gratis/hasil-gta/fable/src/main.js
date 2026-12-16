// Titik awal kosong. Ganti isi berkas ini (dan tambah berkas lain di src/) untuk membuat game.
import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#87b5e0');
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(0, 10, 20);
camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight('#ffffff', '#445566', 1.2));
const tanah = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ color: '#555' }));
tanah.rotation.x = -Math.PI / 2;
scene.add(tanah);
renderer.setAnimationLoop(() => renderer.render(scene, camera));
