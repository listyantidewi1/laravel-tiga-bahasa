// "Maling Tempe" - film animasi 3D pendek, 24 detik, 1280x720. Semua bentuk dan tekstur dibuat dengan kode.
// Kontrak: window.__durasi = 24 dan window.__setWaktu(detik) menggambar frame itu secara sinkron.
import * as THREE from 'three';
import { langit } from './tekstur.js';
import { V, ss, clamp } from './util.js';
import { buatWarung } from './warung.js';
import { buatLatar } from './latar.js';
import { Kucing } from './kucing.js';
import { Ibu } from './ibu.js';
import { buatJudul } from './judul.js';
import { kucingPada, ibuPada, papanPada, kameraPada, siapkanTempe } from './cerita.js';

const LEBAR = 1280, TINGGI = 720, DURASI = 24;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(LEBAR, TINGGI);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = false;

const judul = buatJudul(renderer.domElement, LEBAR, TINGGI);

// ---- cahaya sore ----
const MATAHARI = V(-0.88, 0.37, -0.16).normalize();
const petaLangit = langit(MATAHARI);
const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromEquirectangular(petaLangit).texture;

const latar = buatLatar(MATAHARI);
latar.scene.background = petaLangit;
// Bahan mengilap memakai peta pantulan; bahan kasar cukup harmonik bola (jauh lebih ringan digambar).
function pasangPantulan(akar, kuat) {
  akar.add(new THREE.LightProbe(petaLangit.userData.sh, kuat));
  akar.traverse((o) => { for (const m of [o.material].flat()) if (m && m.isMeshStandardMaterial && (m.metalness > 0.4 || (!m.roughnessMap && m.roughness < 0.6))) { m.envMap = env; if (!m.userData.env) { m.userData.env = 1; m.envMapIntensity *= kuat * (m.metalness > 0.4 || m.blending === THREE.AdditiveBlending ? 1.15 : 0.8); } } });
}

const scene = new THREE.Scene();
const sun = new THREE.DirectionalLight('#ffad62', 6.2);
sun.position.copy(MATAHARI).multiplyScalar(6).add(V(0, 0.8, -0.3)); sun.target.position.set(0, 0.8, -0.3);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.3, bottom: -2.3, near: 1, far: 11 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.006; sun.shadow.radius = 4;
scene.add(sun, sun.target, new THREE.HemisphereLight('#ffe3c8', '#7a5136', 0.6));

const warung = buatWarung();
scene.add(warung.grup);
const lampu = new THREE.PointLight('#ffb566', 1.0, 4, 1.8); lampu.position.copy(warung.lampu); lampu.position.y -= 0.08; scene.add(lampu);
const kucing = new Kucing(9); scene.add(kucing.grup);
const ibu = new Ibu(); scene.add(ibu.grup);
pasangPantulan(scene, 0.55); pasangPantulan(latar.scene, 0.55);
const taruhTempe = siapkanTempe(kucing, warung.tempeAwal);

// debu keemasan melayang di cahaya matahari
const ND = 46, debu = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 5, 4), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), ND);
debu.frustumCulled = false; scene.add(debu);
const md = new THREE.Matrix4(), frac = (x) => x - Math.floor(x);

// ---- latar digambar ke tekstur lalu diburamkan (efek kedalaman bidang) ----
const rtTajam = new THREE.WebGLRenderTarget(LEBAR * 0.75, TINGGI * 0.75, { type: THREE.HalfFloatType, samples: 4 });
const rtKabur = new THREE.WebGLRenderTarget(LEBAR * 0.45, TINGGI * 0.45, { type: THREE.HalfFloatType, samples: 4 });
const kuadMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, r: { value: 3 } }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D t; uniform float r;
void main(){ vec3 c = vec3(0.); float w = 0.; vec2 px = vec2(1./${LEBAR}., 1./${TINGGI}.);
  for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 16.); vec3 s = min(texture2D(t, u + vec2(cos(a), sin(a)) * q * r * px).rgb, vec3(6.)); float k = 1. + dot(s, vec3(.25)); c += s * k; w += k; }
  gl_FragColor = vec4(c / w, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
const kuadS = new THREE.Scene(), kuadC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), kuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), kuadMat);
kuad.frustumCulled = false; kuadS.add(kuad);
const camera = new THREE.PerspectiveCamera(40, LEBAR / TINGGI, 0.05, 220);

function gambar(waktu) {
  const t = clamp(Number(waktu) || 0, 0, DURASI);
  const b = kameraPada(t, camera);
  warung.atur(t); latar.atur(t);
  kucing.grup.visible = t > 4.7; kucing.atur(kucingPada(t)); kucing.detail(b.d ? 9 : 3);
  ibu.atur(ibuPada(t)); ibu.grup.visible = !b.pov; // bidikan sudut pandang Ibu: tubuhnya sendiri tidak ikut terlihat
  taruhTempe(t, warung.tempe); papanPada(t, warung.papanJual);
  for (let i = 0; i < ND; i++) {
    const x = frac(i * 0.618 + t * 0.012 * (1 + frac(i * 0.37))) * 4 - 2, y = 0.3 + frac(i * 0.381 + t * 0.01) * 1.8, z = frac(i * 0.754) * 2.6 - 1.4, s = 0.0011 + 0.0012 * frac(i * 0.91);
    md.makeScale(s, s, s).setPosition(x + Math.sin(t * 0.7 + i) * 0.05, y + Math.sin(t * 0.5 + i * 2) * 0.04, z); debu.setMatrixAt(i, md);
  }
  debu.instanceMatrix.needsUpdate = true;
  kuadMat.uniforms.r.value = b.b + 3.5 * ss(22.5, 23.1, t);
  const rt = kuadMat.uniforms.r.value > 4 ? rtKabur : rtTajam; kuadMat.uniforms.t.value = rt.texture;
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(latar.scene, camera);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(kuadS, kuadC); renderer.clearDepth(); renderer.render(scene, camera);
  arahM.copy(MATAHARI).applyQuaternion(qk.copy(camera.quaternion).invert());
  const depan = -arahM.z, f = 1 / Math.tan((camera.fov * Math.PI) / 360);
  judul(t, { kuat: ss(-0.35, 0.75, depan), x: 0.5 + 0.5 * clamp((arahM.x / Math.max(depan, 0.22)) * f / (LEBAR / TINGGI), -1.25, 1.25), y: 0.5 - 0.5 * clamp((arahM.y / Math.max(depan, 0.22)) * f, -1.2, 1.2) });
}
const arahM = V(), qk = new THREE.Quaternion();

window.__durasi = DURASI;
window.__setWaktu = (t) => gambar(t);
for (const t of [14.2, 18.9]) gambar(t); // panaskan shader & tekstur supaya frame pertama tidak tersendat

// Diputar biasa di browser: berulang terus. Saat diperiksa/direkam, hanya digambar lewat __setWaktu.
if (!navigator.webdriver) {
  const mulai = performance.now();
  renderer.setAnimationLoop(() => gambar(((performance.now() - mulai) / 1000) % DURASI));
} else {
  gambar(0);
}
