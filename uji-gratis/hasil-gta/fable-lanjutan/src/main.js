// Inti permainan: masukan, pemain, misi, buronan, kamera, dan putaran utama.
import * as THREE from 'three';
import { SUMBU, N, P, ARAH, BATAS, kiri, adaSimpul, sudut, gedung, bangunKota, tabrakKotak, tinggiTanah } from './kota.js';
import { Mobil, aturMalamMobil, tabrakMobil, mulaiAI, gerakAI, gerakPolisi } from './mobil.js';
import { buatOrang, ayun, Pejalan } from './orang.js';
import { mulaiSuara, suaraMesin, suaraSirene, klakson, denting, benturan } from './suara.js';
import { buatHUD } from './hud.js';

const DETIK_SEHARI = 60, DETIK_LOLOS = 30, JARAK_AMAN = 45, JML_AI = 12, JML_PEJALAN = 28;
const AWAL = { x: 9, z: -60, h: 0 };
const acak = (a, b) => a + Math.random() * (b - a), bulat = (n) => Math.floor(Math.random() * n);
const jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------- Adegan ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#8ec1ee', 110, 480);
const kamera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.2, 1400);
addEventListener('resize', () => { kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
const kota = bangunKota(scene), hud = buatHUD();

// ---------- Masukan ----------
const tombol = new Set(); let mulai = false, kamYaw = 0, geserYaw = 0, kamPitch = 0.22, tMouse = 9;
function mulaiMain() { mulaiSuara(); if (!mulai) { mulai = true; hud.sembunyiMulai(); hud.pesan('Ambil paket di titik kuning', '#ffd400', 3); } }
addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  mulaiMain(); if (e.repeat) return; tombol.add(e.code);
  if (e.code === 'KeyE') masukKeluar();
  if (e.code === 'KeyH' && pemain.mobil) klakson();
});
addEventListener('keyup', (e) => tombol.delete(e.code));
addEventListener('blur', () => tombol.clear());
addEventListener('pointerdown', () => {
  mulaiMain();
  try { renderer.domElement.requestPointerLock()?.catch?.(() => {}); } catch { /* tetap bisa dimainkan tanpa tetikus */ }
});
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== renderer.domElement) return;
  tMouse = 0; if (pemain.mobil) geserYaw -= e.movementX * 0.003; else kamYaw -= e.movementX * 0.003;
  kamPitch = Math.max(0.05, Math.min(0.9, kamPitch + e.movementY * 0.002));
});
const sumbu = (a, a2, b, b2) => (tombol.has(a) || tombol.has(a2) ? 1 : 0) - (tombol.has(b) || tombol.has(b2) ? 1 : 0);
const maju = () => (mulai ? sumbu('KeyW', 'ArrowUp', 'KeyS', 'ArrowDown') : 0);
const kanan = () => (mulai ? sumbu('KeyD', 'ArrowRight', 'KeyA', 'ArrowLeft') : 0);

// ---------- Penghuni kota ----------
const WARNA = ['#c8372d', '#2d62c8', '#e8e6df', '#26282c', '#3b8f5a', '#d9932b', '#7a7f88', '#6b3fa0'];
const pemain = { ...AWAL, mobil: null, g: buatOrang('#e8552e', '#23324a'), fase: 0, v: 0 }; scene.add(pemain.g);
const badan = () => pemain.mobil || pemain;
let mobil = [];
for (const [x, z, h] of [[5.8, -54, 0], [5.8, 30, 0], [-5.8, -30, Math.PI], [-79.8, -40, Math.PI], [79.8, 45, 0], [40, 68.2, Math.PI / 2], [-40, -68.2, -Math.PI / 2]]) {
  mobil.push(new Mobil(scene, x, z, h, x === 5.8 && z < 0 ? '#ffc21a' : WARNA[bulat(WARNA.length)]));
}
function tambahAI(jauh) {
  for (let coba = 0; coba < 60; coba++) {
    const i = bulat(N + 1), j = bulat(N + 1), d = bulat(4), [ax, az] = ARAH[d], [lx, lz] = kiri(d);
    if (!adaSimpul(i - ax, j - az)) continue;
    const s = acak(18, 55), q = { x: SUMBU[i] - ax * s + lx * 3.2, z: SUMBU[j] - az * s + lz * 3.2 };
    if (mobil.some((m) => jarak(m, q) < 12) || jarak(badan(), q) < jauh) continue;
    const m = new Mobil(scene, q.x, q.z, Math.atan2(ax, az), WARNA[bulat(WARNA.length)]); mulaiAI(m, i, j, d); mobil.push(m); return;
  }
}
for (let k = 0; k < JML_AI; k++) tambahAI(15);
const pejalan = [];
for (let k = 0; k < JML_PEJALAN; k++) pejalan.push(k < 16 ? new Pejalan(scene, k % 4, k >> 2) : new Pejalan(scene, 1 + k % 2, 1 + (k >> 1) % 2));

// ---------- Masuk dan keluar mobil ----------
function mobilDekat() {
  let m = null, d = 4.8;
  for (const o of mobil) if ((o.jenis === 'parkir' || (o.jenis === 'ai' && o.laju < 5)) && jarak(o, pemain) < d) { d = jarak(o, pemain); m = o; }
  return m;
}
function masukKeluar() {
  const m = pemain.mobil;
  if (!m) {
    const t = mobilDekat(); if (!t) return;
    t.jenis = 'pemain'; pemain.mobil = t; pemain.g.visible = false; geserYaw = sudut(kamYaw - t.h); return;
  }
  if (m.laju > 4) { hud.pesan('Pelankan mobil dulu', '#fff', 1.2); return; }
  for (const s of [1, -1]) { // keluar lewat sisi yang tidak terhalang
    const x = m.x + Math.cos(m.h) * 1.9 * s, z = m.z - Math.sin(m.h) * 1.9 * s;
    if (s === 1 && tabrakKotak(x, z, 0.4)) continue;
    pemain.x = x; pemain.z = z; break;
  }
  pemain.h = kamYaw = m.h; pemain.v = 0; m.jenis = 'parkir'; pemain.mobil = null; pemain.g.visible = true;
}

// ---------- Buronan dan polisi ----------
const buron = { level: 0, jeda: 0, aman: 0, tangkap: 0 };
const polisi = () => mobil.filter((m) => m.jenis === 'polisi');
function kejahatan(teks) {
  if (buron.jeda > 0) return;
  buron.jeda = 2; buron.aman = 0;
  if (buron.level < 3) { buron.level++; hud.pesan(teks + ' Buronan ' + '★'.repeat(buron.level), '#ff6a5a'); }
}
function buang(m) { scene.remove(m.g); mobil = mobil.filter((o) => o !== m); }
function panggilPolisi() {
  const b = badan(), calon = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const q = { x: SUMBU[i], z: SUMBU[j] }, d = jarak(q, b);
    if (d > 60 && !mobil.some((m) => jarak(m, q) < 8)) calon.push([d, q]);
  }
  if (!calon.length) return;
  const q = calon.sort((a, c) => a[0] - c[0])[bulat(Math.min(3, calon.length))][1];
  const m = new Mobil(scene, q.x, q.z, Math.atan2(b.x - q.x, b.z - q.z), '#eef1f5', true);
  m.jenis = 'polisi'; m.tahu = { x: b.x, z: b.z }; mobil.push(m);
}
function bersihBuronan() { buron.level = buron.aman = buron.tangkap = 0; polisi().forEach(buang); }
function tertangkap() {
  const denda = Math.min(uang, 100 * buron.level), m = pemain.mobil; uang -= denda; bersihBuronan();
  if (m) { m.vx = m.vz = 0; m.jenis = 'parkir'; pemain.mobil = null; }
  Object.assign(pemain, AWAL); pemain.g.visible = true; kamYaw = 0; kamSiap = false;
  if (!mobil.some((o) => o.jenis === 'parkir' && jarak(o, pemain) < 12)) mobil.push(new Mobil(scene, 5.8, -54, 0, '#ffc21a'));
  misiBaru(); denting(false); hud.pesan('TERTANGKAP! Denda $' + denda, '#6fa8ff', 4);
}

// ---------- Misi ----------
let uang = 0, misi; const WT = { ambil: '#ffd400', antar: '#3dff7a' };
const tanda = new THREE.Group(), matTanda = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false });
tanda.add(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 5, 28, 1, true).translate(0, 2.5, 0), matTanda));
tanda.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 90, 8, 1, true).translate(0, 45, 0), matTanda));
const paket = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), new THREE.MeshLambertMaterial({ color: '#b98548', emissive: '#4a3010' }));
paket.position.y = 1.6; tanda.add(paket); scene.add(tanda);
const matPanah = new THREE.MeshBasicMaterial({ fog: false }), panah = new THREE.Group();
panah.add(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 4).rotateX(Math.PI / 2).translate(0, 0, 0.75), matPanah), new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 1.1), matPanah));
panah.scale.set(0.8, 0.3, 0.8); scene.add(panah);
function titikJalan(dari, min) {
  for (;;) {
    const s = SUMBU[bulat(N + 1)], t = SUMBU[bulat(N)] + acak(18, P - 18), l = Math.random() < 0.5 ? 3.2 : -3.2;
    const q = Math.random() < 0.5 ? { x: s + l, z: t } : { x: t, z: s + l };
    if (jarak(q, dari) > min) return q;
  }
}
function misiBaru(a) { misi = { tahap: 'ambil', t: a || titikJalan(badan(), 50), sisa: 0 }; }
misiBaru({ x: 4, z: -28 });
function majuMisi(dt) {
  const b = badan();
  if (misi.tahap === 'antar' && (misi.sisa -= dt) <= 0) { hud.pesan('Waktu habis! Misi gagal', '#ff6a5a', 3); denting(false); misiBaru(); return; }
  if (jarak(b, misi.t) > 4.6) return;
  if (misi.tahap === 'ambil') {
    const t = titikJalan(b, 110), d = Math.abs(t.x - b.x) + Math.abs(t.z - b.z);
    misi = { tahap: 'antar', t, sisa: Math.round(20 + d / 7), upah: 50 + Math.round(d) };
    hud.pesan('Paket diambil! Antar ke titik hijau', WT.antar);
  } else {
    const total = misi.upah + Math.round(misi.sisa) * 2; uang += total;
    hud.pesan('Terkirim! +$' + total, '#8be28b', 3); misiBaru();
  }
  denting();
}

// ---------- Satu langkah simulasi ----------
let waktu = 0, hari = 0.36;
function langkahPemain(dt) {
  const gas = maju(), belok = kanan();
  if (belok) kamYaw -= belok * 1.1 * dt; // kamera ikut berputar walau tanpa tetikus
  const target = gas || belok ? (tombol.has('ShiftLeft') || tombol.has('ShiftRight') ? 7.5 : 4) : 0;
  pemain.v += (target - pemain.v) * Math.min(1, 12 * dt);
  if (target) pemain.h += sudut(kamYaw + Math.atan2(-belok, gas) - pemain.h) * Math.min(1, 12 * dt);
  pemain.x += Math.sin(pemain.h) * pemain.v * dt; pemain.z += Math.cos(pemain.h) * pemain.v * dt; pemain.fase += pemain.v * dt * 2.2;
  for (const m of mobil) for (const o of [1.1, -1.1]) {
    const dx = pemain.x - m.x - Math.sin(m.h) * o, dz = pemain.z - m.z - Math.cos(m.h) * o, d = Math.hypot(dx, dz);
    if (d < 1.4 && d > 1e-4) { pemain.x += dx / d * (1.4 - d); pemain.z += dz / d * (1.4 - d); }
  }
  const p = tabrakKotak(pemain.x, pemain.z, 0.4); if (p) { pemain.x += p[0]; pemain.z += p[1]; }
  pemain.x = Math.max(-BATAS, Math.min(BATAS, pemain.x)); pemain.z = Math.max(-BATAS, Math.min(BATAS, pemain.z));
}
function langkahSetir(pm, dt) {
  const lama = pm.laju; pm.fisika(dt, maju(), kanan(), tombol.has('Space')); const k = pm.tabrak();
  if (k > 2.5) benturan(k / 16);
  if (lama < 3) return;
  for (const p of pejalan) { // menabrak pejalan kaki
    if (p.mode === 'jatuh') continue;
    const dx = p.x - pm.x, dz = p.z - pm.z, s = Math.sin(pm.h), c = Math.cos(pm.h);
    if (Math.abs(dx * s + dz * c) < 2.5 && Math.abs(dx * c - dz * s) < 1.3) { p.jatuh(pm.vx, pm.vz); benturan(0.35); kejahatan('Menabrak orang!'); }
  }
}
function langkah(dt) {
  waktu += dt; if (mulai) hari = (hari + dt / DETIK_SEHARI) % 1;
  const pm = pemain.mobil;
  if (pm) langkahSetir(pm, dt); else langkahPemain(dt);
  const b = badan(), orang = pm ? pejalan : [pemain, ...pejalan];
  for (const m of mobil) {
    if (m.jenis === 'ai') {
      gerakAI(m, dt, waktu, mobil, orang);
      if (m.mauKlakson) { m.mauKlakson = false; const d = jarak(m, b); if (mulai && d < 50) klakson(0.6 * (1 - d / 50), acak(0.85, 1.15)); }
    } else if (m.jenis === 'polisi') gerakPolisi(m, dt, b);
    else if (m.jenis === 'parkir' && m.laju > 0.02) { m.fisika(dt, 0, 0, true); m.tabrak(); }
  }
  for (let i = 0; i < mobil.length; i++) for (let j = i + 1; j < mobil.length; j++) { // tabrakan antarmobil
    let a = mobil[i], c = mobil[j];
    if (Math.abs(a.x - c.x) > 6 || Math.abs(a.z - c.z) > 6) continue;
    if (a.jenis === 'ai') { if (c.jenis === 'ai') continue; [a, c] = [c, a]; }
    const lajuP = pm ? pm.laju : 0, k = tabrakMobil(a, c, c.jenis === 'ai');
    if (!k) continue;
    if (c.jenis === 'ai' && k > 2) c.pingsan = 2.5;
    if (a !== pm && c !== pm) continue;
    if (k > 2) benturan(k / 14);
    if (k > 3 && lajuP > 3 && (a === pm ? c : a).jenis !== 'polisi') kejahatan('Menabrak mobil!');
  }
  for (const p of pejalan) p.update(dt, pm && pm.laju > 1.5 ? pm : null);
  if (mobil.filter((m) => m.jenis === 'ai').length < JML_AI - 2) tambahAI(90);
  // Buronan: lolos bila semua polisi jauh selama 30 detik, tertangkap bila terkepung saat diam
  buron.jeda -= dt;
  if (buron.level) {
    if (polisi().length < buron.level && buron.aman === 0) panggilPolisi();
    const dekat = Math.min(999, ...polisi().map((m) => jarak(m, b)));
    if (dekat > JARAK_AMAN) buron.aman += dt; else buron.aman = 0;
    buron.tangkap = dekat < 7 && (pm ? pm.laju : pemain.v) < 2 ? buron.tangkap + dt : 0;
    if (buron.aman >= DETIK_LOLOS) { bersihBuronan(); hud.pesan('Kamu lolos dari polisi!', '#8be28b', 3); denting(); } else if (buron.tangkap > 3) tertangkap();
  }
  if (mulai) majuMisi(dt);
}

// ---------- Kamera orang ketiga ----------
const posKam = new THREE.Vector3(), lihat = new THREE.Vector3(), mau = new THREE.Vector3(); let kamSiap = false, jarakKam = 6;
function bebas(ax, az, bx, bz) { // bagian ruas a->b yang belum menembus gedung (0..1)
  let t = 1; const dx = bx - ax, dz = bz - az;
  for (const k of gedung) {
    let t0 = 0, t1 = 1;
    for (const [o, d, lo, hi] of [[ax, dx, k.x0 - 0.4, k.x1 + 0.4], [az, dz, k.z0 - 0.4, k.z1 + 0.4]]) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) t1 = -1; continue; }
      const p = (lo - o) / d, q = (hi - o) / d; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
    }
    if (t0 <= t1 && t0 < t) t = t0;
  }
  return t;
}
function aturKamera(dt) {
  const m = pemain.mobil, b = badan(); tMouse += dt;
  if (m) {
    if (tMouse > 1.2) geserYaw *= Math.exp(-2.5 * dt);
    kamYaw += sudut(m.h + geserYaw - kamYaw) * (1 - Math.exp(-(tMouse < 1.2 ? 14 : 4.5) * dt));
  }
  const jm = m ? 8 + m.laju * 0.1 : 5, tg = 1.5, datar = Math.cos(kamPitch) * jm, s = Math.sin(kamYaw), c = Math.cos(kamYaw);
  const f = Math.max(0.12, bebas(b.x, b.z, b.x - s * datar, b.z - c * datar)) * datar;
  jarakKam = f < jarakKam ? f : jarakKam + (f - jarakKam) * (1 - Math.exp(-4 * dt)); // mendekat segera, menjauh perlahan
  posKam.set(b.x - s * jarakKam, tg + Math.sin(kamPitch) * jm + 0.4, b.z - c * jarakKam); mau.set(b.x + s * 2, tg, b.z + c * 2);
  if (kamSiap) { kamera.position.lerp(posKam, 1 - Math.exp(-18 * dt)); lihat.lerp(mau, 1 - Math.exp(-22 * dt)); }
  else { kamera.position.copy(posKam); lihat.copy(mau); kamSiap = true; }
  kamera.lookAt(lihat);
  const fov = 62 + (m ? Math.min(12, m.laju * 0.4) : 0); kamera.fov += (fov - kamera.fov) * Math.min(1, 4 * dt); kamera.updateProjectionMatrix();
}

// ---------- Putaran utama ----------
const dua = (n) => String(n).padStart(2, '0');
function petunjuk(m) {
  if (buron.level && buron.aman > 0) return 'Tetap menjauh: lolos dalam ' + Math.ceil(DETIK_LOLOS - buron.aman) + ' dtk';
  if (m) return 'WASD setir · Spasi rem tangan · H klakson · E keluar';
  return mobilDekat() ? 'Tekan E untuk masuk mobil' : 'WASD jalan · Shift lari · dekati mobil lalu tekan E';
}
function tampilkan(dt) {
  const m = pemain.mobil, b = badan(), antar = misi.tahap === 'antar';
  for (const o of mobil) o.sinkron(waktu);
  if (!m) { pemain.g.position.set(pemain.x, tinggiTanah(pemain.x, pemain.z), pemain.z); pemain.g.rotation.y = pemain.h; ayun(pemain.g, pemain.fase, Math.min(1, pemain.v / 6)); }
  aturKamera(dt); aturMalamMobil(kota.update(hari, waktu, kamera, b));
  const w = WT[misi.tahap]; matTanda.color.set(w); matPanah.color.set(w); tanda.position.set(misi.t.x, 0, misi.t.z); paket.visible = !antar; paket.rotation.y = waktu * 2;
  panah.position.set(b.x, (m ? 3 : 2.5) + Math.sin(waktu * 4) * 0.08, b.z); panah.rotation.y = Math.atan2(misi.t.x - b.x, misi.t.z - b.z);
  const ps = polisi(), dp = Math.min(999, ...ps.map((o) => jarak(o, b)));
  suaraMesin(!!m, m ? m.laju : 0, m && maju() !== 0); suaraSirene(ps.length ? Math.max(0.08, 1 - dp / 110) : 0);
  const menit = Math.floor(hari * 1440);
  hud.atur({
    uang, bintang: buron.level, kedip: buron.aman > 0, jam: dua(Math.floor(menit / 60)) + ':' + dua(menit % 60),
    misi: (antar ? 'Antar paket · ' : 'Ambil paket · ') + Math.round(jarak(b, misi.t)) + ' m',
    sisa: antar ? Math.ceil(misi.sisa) + ' dtk' : '', genting: misi.sisa < 10,
    laju: m ? Math.round(m.laju * 3.6) + ' km/jam' : '', petunjuk: petunjuk(m),
  });
  hud.peta({ mobil: mobil.filter((o) => o !== m), target: misi.t, warna: w, pemain: b });
  renderer.render(scene, kamera);
}
let lalu = performance.now();
renderer.setAnimationLoop(() => {
  const kini = performance.now(), dt = Math.min(0.3, Math.max(0.001, (kini - lalu) / 1000)); lalu = kini;
  const n = Math.ceil(dt * 50); for (let k = 0; k < n; k++) langkah(dt / n); // langkah kecil supaya tabrakan stabil di FPS rendah
  tampilkan(dt);
});

// Pegangan untuk uji otomatis, hanya aktif bila alamat diakhiri #uji
if (location.hash === '#uji') {
  window.uji = { pemain, buron, pejalan, tombol, langkah, kotak: gedung, polisi, mobil: () => mobil, misi: () => misi, uang: () => uang, hari: (h) => { hari = h; }, info: () => renderer.info.render };
}
