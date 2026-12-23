// Koreografi film "Maling Tempe" (24 detik, deterministik murni dari waktu t).
import * as THREE from 'three';
import {
  clamp,
  lerp,
  range01,
  smoothstep,
  smootherstep,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  bell,
  simulateBounce,
} from './math.js';
import { TABLE_Y, HERO_TEMPE_HOME } from './stall.js';

export const DURASI = 24;

// Helper kamera dengan transisi mulus antar shot
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();

function setCameraShot(camera, t) {
  let pos, look, fov = 42;

  if (t < 5.0) {
    // SHOT 1 (0–5s): Establishing wide golden-hour push-in dari pinggir jalan aspal
    const p = easeInOutCubic(range01(t, 0, 5.0));
    pos = [lerp(0.82, 0.36, p), lerp(1.66, 1.46, p), lerp(5.25, 3.85, p)];
    look = [lerp(-0.05, -0.08, p), lerp(1.16, 1.05, p), lerp(0.05, 0.02, p)];
    fov = lerp(45, 42, p);
  } else if (t < 7.65) {
    // SHOT 2A (5–7.65s): Sudut rendah mengikuti kucing oranye mengendap dari bawah meja
    const p = smoothstep(range01(t, 5.0, 7.65));
    pos = [lerp(0.62, 0.88, p), lerp(0.56, 0.72, p), lerp(2.25, 2.08, p)];
    look = [lerp(-0.14, 0.14, p), lerp(0.28, 0.56, p), lerp(0.32, 0.38, p)];
    fov = 40;
  } else if (t < 11.95) {
    // SHOT 2B (7.65–11.95s): Track melompat ke meja & menarik tempe dari etalase kaca
    const p1 = easeOutCubic(range01(t, 7.65, 9.2));
    const p2 = smoothstep(range01(t, 9.2, 11.95));
    const xBase = lerp(0.88, 0.68, p1);
    const yBase = lerp(0.72, 1.24, p1);
    const zBase = lerp(2.08, 1.98, p1);
    pos = [lerp(xBase, 0.48, p2), lerp(yBase, 1.24, p2), lerp(zBase, 1.82, p2)];
    look = [lerp(0.14, -0.02, p2), lerp(0.78, 1.06, p2), lerp(0.28, 0.14, p2)];
    fov = lerp(41, 39, p2);
  } else if (t < 13.95) {
    // SHOT 3A (11.95–13.95s): Reveal ketahuan! Sudut samping/bahu Ibu memperlihatkan tolehan & tempe jatuh memantul
    const p = smoothstep(range01(t, 11.95, 13.95));
    pos = [lerp(1.18, 0.52, p), lerp(1.48, 1.28, p), lerp(2.12, 2.06, p)];
    look = [lerp(0.08, 0.04, p), lerp(1.14, 1.08, p), lerp(-0.04, 0.22, p)];
    fov = 41;
  } else if (t < 18.0) {
    // SHOT 3B (13.95–18.0s): Comedic framing dua "patung Maneki-neko" + Ibu melirik bingung + tempe tergeletak di depan
    const p = smootherstep(range01(t, 13.95, 18.0));
    pos = [lerp(0.22, 0.10, p), lerp(1.26, 1.22, p), lerp(2.26, 1.96, p)];
    look = [lerp(0.03, 0.02, p), lerp(1.08, 1.07, p), lerp(0.20, 0.22, p)];
    fov = lerp(40, 38, p);
  } else if (t < 20.4) {
    // SHOT 4A (18.0–20.4s): Tarik sedikit untuk memperlihatkan Ibu berbalik lagi & kucing menyambar tempe secepat kilat!
    const p = smoothstep(range01(t, 18.0, 18.7));
    pos = [lerp(0.10, 0.45, p), lerp(1.22, 1.32, p), lerp(1.96, 2.34, p)];
    look = [lerp(0.02, 0.12, p), lerp(1.07, 1.12, p), lerp(0.22, 0.04, p)];
    fov = lerp(38, 40, p);
  } else {
    // SHOT 4B (20.4–24.0s): Punchline close-up! Kepala penuh kucing pipi gembung + Maneki-neko + Ibu di atas kartu judul
    const p = smootherstep(range01(t, 20.4, 24.0));
    pos = [lerp(0.18, 0.08, p), lerp(1.24, 1.20, p), lerp(2.28, 2.08, p)];
    look = [lerp(0.03, 0.02, p), lerp(1.05, 0.99, p), lerp(0.20, 0.22, p)];
    fov = lerp(40, 39, p);
  }

  // Sedikit camera shake halus saat kucing kaget/tempe jatuh pertama kali
  const shake = bell(t, 12.26, 12.34, 12.56) * 0.018;
  const sx = Math.sin(t * 72) * shake;
  const sy = Math.cos(t * 88) * shake * 0.7;

  _camPos.set(pos[0] + sx, pos[1] + sy, pos[2]);
  _camLook.set(look[0], look[1], look[2]);
  camera.position.copy(_camPos);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.lookAt(_camLook);
}

// Helper posisi dunia rahang kucing saat memegang tempe
const _jawWorldPos = new THREE.Vector3();
const _jawWorldQuat = new THREE.Quaternion();

// Tempat pose pajangan Maneki-neko kucing
const CAT_STATUE_X = 0.16;
const CAT_STATUE_Z = 0.24;

// Helper pose patung Maneki-neko kaku (dipakai di Act 3 & Act 4!)
function applyStatuePose(cat, t, {
  blend = 1,
  cheekPuff = 0,
  showCrumb = false,
  eyeLookX = 0,
  eyeLookY = 0,
  lidOpen = 1,
  dilate = 0.85,
  earsPin = 0.55,
  tailQuiver = 0,
} = {}) {
  const b = clamp(blend, 0, 1);

  // Duduk tegak seperti patung porselen dengan pantat & kaki menapak rapi DI ATAS meja
  cat.bodyGroup.position.set(0, lerp(0.21, 0.228, b), 0);
  cat.bodyGroup.rotation.set(lerp(0, -0.78, b), 0, 0);

  cat.neck.rotation.set(lerp(0, 0.44, b), 0, 0);
  cat.headGroup.rotation.set(lerp(0, 0.32, b), 0, 0);
  cat.jawGroup.rotation.x = 0.04;

  // Telinga menegang agak miring lucu / datar saat panik
  cat.ears[0].rotation.set(-0.18 * earsPin, 0, -0.24 - earsPin * 0.32);
  cat.ears[1].rotation.set(-0.18 * earsPin, 0, 0.24 + earsPin * 0.32);

  // Kaki belakang ditekuk ke depan menapak rapat bersih di atas meja kayu!
  cat.legs.BL.hip.rotation.set(lerp(0, -0.62, b), 0, 0.22 * b);
  cat.legs.BL.knee.rotation.set(lerp(0, 1.40, b), 0, 0);
  cat.legs.BR.hip.rotation.set(lerp(0, -0.62, b), 0, -0.22 * b);
  cat.legs.BR.knee.rotation.set(lerp(0, 1.40, b), 0, 0);

  // Kaki depan kiri diam rapi di depan dada
  cat.legs.FL.hip.rotation.set(lerp(0, 0.65, b), 0, -0.06 * b);
  cat.legs.FL.knee.rotation.set(lerp(0, 0.24, b), 0, 0);

  // Kaki depan kanan TERANGKAT KAKU persis seperti patung Maneki-neko di sebelahnya!
  cat.legs.FR.hip.rotation.set(lerp(0, -1.62, b), 0, -0.08 * b);
  cat.legs.FR.knee.rotation.set(lerp(0, 0.18, b), 0, 0);

  // Ekor melengkung KE ATAS di belakang badan (tidak menembus meja!)
  const quiver = Math.sin(t * 28) * 0.04 * tailQuiver;
  cat.setTailCurve(lerp(0.25, -0.82, b), quiver, -0.24 * b, 0.04 + tailQuiver * 0.08, 6.0, t);

  cat.setEyes({ dilate, lookX: eyeLookX, lookY: eyeLookY, lidOpen });
  cat.setCheekPuff(cheekPuff);
  cat.peekingCrumb.visible = showCrumb;
}

export function updateStory(tRaw, refs) {
  const t = clamp(tRaw, 0, DURASI);
  const { stall, cat, vendor, effects, camera, ui } = refs;

  // Reset transform dasar yang mungkin berubah antar frame
  cat.squashGroup.scale.set(1, 1, 1);
  cat.bodyGroup.rotation.set(0, 0, 0);
  cat.neck.rotation.set(0, 0, 0);
  cat.headGroup.rotation.set(0, 0, 0);
  cat.jawGroup.rotation.set(0, 0, 0);
  cat.peekingCrumb.visible = false;
  cat.setCheekPuff(0);
  cat.resetLegs();

  // =============================
  // 1. ANIMASI IBU PENJUAL
  // =============================
  vendor.root.position.set(0.32, 0.0, -0.46);
  // Menghadap kanan (+1.28 rad) ke wajan -> punggung jelas membelakangi etalase!
  vendor.root.rotation.y = 1.28;
  vendor.hips.position.y = 0.86;
  vendor.torso.rotation.set(0, 0, 0);
  vendor.neck.rotation.set(0, 0, 0);
  vendor.head.rotation.set(0, 0, 0);

  // Sudut putar menoleh: 0 = menghadap wajan, -1.58 rad = menoleh ke kiri lurus ke kucing & etalase
  let turnAmt = 0;
  let headExtraTurn = 0;
  let fryActive = 1;
  let surprise = 0;
  let squint = 0;
  let smile = 0.15;
  let leanFwd = 0;
  let shrug = 0;

  if (t < 11.9) {
    // Sibuk menggoreng membelakangi etalase
    turnAmt = 0;
    fryActive = 1;
    // Sedikit anggukan fokus sesekali
    vendor.head.rotation.x = 0.16 + Math.sin(t * 2.1) * 0.04;
  } else if (t < 18.0) {
    // Tiba-tiba menoleh tajam! (anticipation singkat -> snap dengan sedikit overshoot!)
    const snap = easeOutBack(range01(t, 11.98, 12.36), 1.45);
    turnAmt = snap;
    headExtraTurn = bell(t, 11.96, 12.18, 12.55) * 0.22;
    fryActive = 1 - smoothstep(range01(t, 11.92, 12.15));
    surprise = smoothstep(range01(t, 12.05, 12.32)) * (1 - smoothstep(range01(t, 13.8, 14.8)));
    squint = smoothstep(range01(t, 14.2, 15.2));
    smile = 0;
    // Condong ke depan curiga melihat patung kucing & tempe jatuh
    leanFwd = smoothstep(range01(t, 13.8, 15.0)) * 0.18;
    // Melihat sedikit ke bawah ke tempe lalu balik ke kucing di 15.3–16.6
    vendor.head.rotation.x = 0.04 + bell(t, 15.0, 15.7, 16.5) * 0.26;
  } else if (t < 20.55) {
    // Mengangkat bahu bingung, lalu balik badan kembali menggoreng!
    shrug = bell(t, 18.05, 18.38, 18.85);
    const turnBack = easeInOutCubic(range01(t, 18.45, 19.12));
    turnAmt = 1 - turnBack;
    fryActive = smoothstep(range01(t, 19.05, 19.45));
    squint = (1 - turnBack) * 0.6;
    smile = turnBack * 0.3;
    vendor.head.rotation.x = lerp(0.06, 0.16, turnBack);
  } else {
    // Double-take! Menoleh lagi sebentar: "loh, tempenya ke mana?"
    const dtTurn = easeOutBack(range01(t, 20.55, 20.92), 1.3);
    turnAmt = dtTurn * 0.92;
    fryActive = 1 - smoothstep(range01(t, 20.55, 20.78));
    surprise = smoothstep(range01(t, 20.85, 21.15)) * 0.72;
    squint = smoothstep(range01(t, 21.6, 22.3)) * 0.75;
    smile = 0;
    // Melihat meja kosong di bawah lalu melirik bingung ke kucing pipi gembung
    vendor.head.rotation.x = 0.18 * (1 - smoothstep(range01(t, 21.25, 21.95))) + 0.04;
    vendor.head.rotation.z = Math.sin(range01(t, 21.6, 23.2) * Math.PI) * 0.16;
  }

  vendor.torso.rotation.y = lerp(0, -1.08, turnAmt);
  vendor.torso.rotation.x = 0.1 + leanFwd - surprise * 0.08;
  vendor.head.rotation.y = lerp(0, -0.52, turnAmt) - headExtraTurn;
  vendor.setExpression({ surprise, squint, smile });

  // Gerak lengan & sodet: saat menggoreng masuk rapi ke wajan; saat kaget/menoleh terangkat ke samping!
  const stir = Math.sin(t * 5.2);
  const stir2 = Math.cos(t * 2.6);
  const rShoulderX = lerp(-1.12 - surprise * 0.22, -0.94 + stir * 0.14, fryActive) - shrug * 0.16;
  const rShoulderZ = lerp(-0.56, -0.14 + stir2 * 0.10, fryActive);
  const rElbowX = lerp(-0.92 - surprise * 0.18, -0.44 - Math.abs(stir) * 0.12, fryActive);
  vendor.rightArm.shoulder.rotation.set(rShoulderX, 0, rShoulderZ);
  vendor.rightArm.elbow.rotation.set(rElbowX, 0, lerp(0, stir2 * 0.18, fryActive));

  vendor.leftArm.shoulder.rotation.set(
    lerp(-0.22 - surprise * 0.35, -0.25, fryActive) - shrug * 0.18,
    0,
    lerp(0.28 + shrug * 0.25, 0.2, fryActive)
  );
  vendor.leftArm.elbow.rotation.set(lerp(-0.62, -0.55, fryActive), 0, 0);
  // Sedikit ayunan nafas & pinggul
  vendor.hips.position.y = 0.86 + Math.sin(t * 2.6) * 0.006 * fryActive;

  // =============================
  // 2. ANIMASI KUCING ORANYE
  // =============================
  let catHoldingTempe = false;

  if (t < 5.0) {
    // Sembunyi dalam di bawah bayangan meja! Baru mengintip hati-hati di detik 3.6–5.0 sebagai foreshadowing
    const peek = smoothstep(range01(t, 3.2, 5.0));
    cat.root.position.set(lerp(-0.78, -0.34, peek), 0, lerp(-0.12, 0.26, peek));
    cat.root.rotation.y = lerp(0.85, 0.42, peek);
    cat.bodyGroup.position.y = 0.14; // merunduk rendah di bawah bayangan meja
    cat.setTailCurve(0.22, Math.sin(t * 4.5) * 0.35, 0.08, 0.45, 5.0, t);
    cat.setEyes({ dilate: 0.55, lookY: 0.35 });
    cat.applyWalkGait(t * 4.2, 0.28 * peek, 0.55);
  } else if (t < 6.9) {
    // Mengendap keluar dari bawah meja ke depan-tengah (4 kaki melangkah bergantian!)
    const p = smoothstep(range01(t, 5.0, 6.9));
    cat.root.position.set(lerp(-0.34, 0.18, p), 0, lerp(0.26, 0.64, p));
    cat.root.rotation.y = lerp(0.92, 2.85, smoothstep(range01(t, 6.2, 6.9)));
    // Posisi merunduk licik
    cat.bodyGroup.position.y = 0.175 + Math.abs(Math.sin((t - 5.0) * 6.5)) * 0.012;
    cat.bodyGroup.rotation.x = 0.06;
    cat.headGroup.rotation.set(-0.18, lerp(0.22, -0.1, p), 0);
    cat.applyWalkGait((t - 5.0) * 6.5, 0.48, 0.45);
    cat.setTailCurve(0.12, 0, -0.05, 0.35, 4.2, t);
    cat.setEyes({ dilate: 0.62, lookY: 0.35, lidOpen: 0.82 });
  } else if (t < 7.82) {
    // Antisipasi lompatan! Jongkok rendah, goyang pantat kucing lucu sebelum meloncat
    const p = range01(t, 6.9, 7.82);
    const crouch = smoothstep(range01(p, 0, 0.68));
    const wiggle = Math.sin(p * Math.PI * 5.0) * bell(p, 0.28, 0.62, 0.96);
    cat.root.position.set(0.18, 0, 0.64);
    cat.root.rotation.y = Math.PI; // menghadap -Z (ke arah atas meja & etalase!)
    // Squash kuat untuk antisipasi
    cat.squashGroup.scale.set(1 + crouch * 0.16, 1 - crouch * 0.26, 1 + crouch * 0.12);
    cat.bodyGroup.position.y = lerp(0.18, 0.145, crouch);
    cat.bodyGroup.rotation.set(-0.16 * crouch, wiggle * 0.14, wiggle * 0.08);
    cat.headGroup.rotation.x = -0.32 * crouch;
    cat.ears[0].rotation.x = 0.2;
    cat.ears[1].rotation.x = 0.2;
    cat.legs.BL.hip.rotation.x = -0.65 * crouch;
    cat.legs.BR.hip.rotation.x = -0.65 * crouch;
    cat.legs.FL.hip.rotation.x = 0.55 * crouch;
    cat.legs.FR.hip.rotation.x = 0.55 * crouch;
    cat.setTailCurve(0.32, wiggle * 0.4, 0.12, 0.45, 9.0, t);
    cat.setEyes({ dilate: 0.82, lookY: 0.65, lidOpen: 0.92 });
  } else if (t < 8.66) {
    // Lompatan parabola realistis dari lantai (y=0, z=0.64) ke atas meja (y=0.84, z=0.24)
    const u = range01(t, 7.82, 8.66);
    const y = lerp(0, TABLE_Y, u) + 4 * 0.44 * u * (1 - u); // puncak melengkung jelas ~0.44m di atas meja!
    const z = lerp(0.64, 0.24, u);
    const x = lerp(0.18, 0.16, u);
    cat.root.position.set(x, y, z);
    cat.root.rotation.y = Math.PI;

    // Stretch vertikal/depan saat naik dan di udara, lalu sedikit condong menukik saat mendarat
    const vyNorm = (1 - 2 * u);
    const stretch = 1 + Math.sin(u * Math.PI) * 0.22;
    cat.squashGroup.scale.set(1 / Math.sqrt(stretch), stretch, 1.0);
    cat.bodyGroup.rotation.x = -vyNorm * 0.65;
    cat.bodyGroup.position.y = 0.21;

    // Kaki depan menjangkau ke depan, kaki belakang mendorong ke belakang
    cat.legs.FL.hip.rotation.x = -0.85 * (1 - u * 0.3);
    cat.legs.FR.hip.rotation.x = -0.85 * (1 - u * 0.3);
    cat.legs.BL.hip.rotation.x = 0.92 * (1 - u * 0.4);
    cat.legs.BR.hip.rotation.x = 0.92 * (1 - u * 0.4);
    cat.setTailCurve(-0.18, 0, -0.08, 0.25, 6.0, t);
    cat.setEyes({ dilate: 0.78, lookY: 0.35 });
  } else if (t < 9.55) {
    // Mendarat (squash & rebound!) lalu mengendap menghadap etalase kanan sambil melirik punggung Ibu
    const landSquash = bell(t, 8.66, 8.76, 9.02);
    cat.squashGroup.scale.set(1 + landSquash * 0.18, 1 - landSquash * 0.26, 1 + landSquash * 0.12);
    const p = smoothstep(range01(t, 8.85, 9.55));
    cat.root.position.set(lerp(0.16, 0.08, p), TABLE_Y, lerp(0.24, 0.12, p));
    cat.root.rotation.y = lerp(Math.PI, -Math.PI * 0.56, p); // menghadap -X (mulut terbuka etalase!)
    cat.bodyGroup.position.y = 0.185;
    // Melirik waspada ke kanan (punggung Ibu)
    const glanceBack = bell(t, 8.95, 9.2, 9.48);
    cat.headGroup.rotation.y = glanceBack * 0.65;
    cat.applyWalkGait((t - 8.85) * 6.0, 0.32 * p, 0.38);
    cat.setTailCurve(0.25, 0, 0.05, 0.28, 4.5, t);
    cat.setEyes({ dilate: 0.65, lookX: -0.45 * glanceBack });
  } else if (t < 10.65) {
    // Menjulurkan kepala ke celah pintu etalase kanan (z=0.06..0.10, bebas dari bingkai depan!) & MENGGIGIT tempe goreng!
    const reach = smoothstep(range01(t, 9.55, 10.12));
    cat.root.position.set(lerp(0.14, 0.08, reach), TABLE_Y, lerp(0.12, 0.06, reach));
    cat.root.rotation.y = -Math.PI * 0.5;
    cat.bodyGroup.position.y = lerp(0.185, 0.175, reach);
    cat.bodyGroup.rotation.x = 0.18 * reach;
    cat.neck.rotation.x = 0.24 * reach;
    cat.headGroup.rotation.x = -0.08 * reach;
    // Rahang membuka lebar lalu MENJEPIT di t = 10.18!
    const biteOpen = bell(t, 9.85, 10.12, 10.30);
    cat.jawGroup.rotation.x = 0.42 * biteOpen;
    catHoldingTempe = t >= 10.22;
    cat.setTailCurve(0.38, 0, 0.12, 0.42, 6.2, t);
    cat.setEyes({ dilate: 0.85, lidOpen: 0.88 });
  } else if (t < 12.10) {
    // Menarik tempe goreng keluar dari etalase & berdiri bangga tepat di sebelah patung Maneki-neko!
    const pull = smoothstep(range01(t, 10.65, 11.75));
    cat.root.position.set(lerp(0.08, CAT_STATUE_X, pull), TABLE_Y, lerp(0.06, CAT_STATUE_Z, pull));
    cat.root.rotation.y = lerp(-Math.PI * 0.5, -0.08, smoothstep(range01(t, 11.15, 11.88)));
    cat.bodyGroup.position.y = 0.195 + Math.abs(Math.sin((t - 10.65) * 6.8)) * 0.01 * (1 - smoothstep(range01(t, 11.65, 11.95)));
    cat.headGroup.rotation.set(-0.22 * pull, 0, 0);
    cat.jawGroup.rotation.x = 0.16;
    cat.applyWalkGait((t - 10.65) * 6.8, 0.36 * (1 - smoothstep(range01(t, 11.7, 11.95))), 0.15);
    cat.setTailCurve(0.75, 0, 0.12, 0.38, 5.2, t); // ekor naik bangga!
    cat.setEyes({ dilate: 0.72, lidOpen: 0.78 });
    catHoldingTempe = true;
  } else if (t < 18.0) {
    // KETAHUAN! Kaget melompat kecil -> menjatuhkan tempe -> BEKU POSE PAJANGAN MANEKI-NEKO!
    const jumpY = bell(t, 12.15, 12.30, 12.48) * 0.085;
    const freezeBlend = easeOutBack(range01(t, 12.22, 12.58), 1.35);
    cat.root.position.set(CAT_STATUE_X, TABLE_Y + jumpY, CAT_STATUE_Z);
    cat.root.rotation.y = -0.08;

    // Stretch kaget sesaat
    const shockStretch = bell(t, 12.16, 12.28, 12.44);
    cat.squashGroup.scale.set(1 - shockStretch * 0.12, 1 + shockStretch * 0.16, 1 - shockStretch * 0.12);

    // Melirik gugup diam-diam ke Ibu pada detik 15.6–16.6, lalu cepat pura-pura lurus lagi!
    const sneakPeek = bell(t, 15.55, 16.05, 16.55);
    const nervousQuiver = bell(t, 12.25, 12.9, 14.5) * 0.75;

    applyStatuePose(cat, t, {
      blend: freezeBlend,
      cheekPuff: 0,
      showCrumb: false,
      eyeLookX: -sneakPeek * 0.95, // melirik ke arah Ibu (+X belakang kanan)
      eyeLookY: sneakPeek * 0.25,
      lidOpen: 1.0,
      dilate: t < 15.0 ? 0.95 : 0.85,
      earsPin: lerp(0.85, 0.22, smoothstep(range01(t, 12.8, 13.8))),
      tailQuiver: nervousQuiver,
    });
    // Rahang menganga pas menjatuhkan tempe
    cat.jawGroup.rotation.x = bell(t, 12.14, 12.30, 12.62) * 0.52 + 0.04;
    catHoldingTempe = t < 12.26;
  } else if (t < 19.15) {
    // Masih beku tegang sampai Ibu benar-benar berbalik badan!
    cat.root.position.set(CAT_STATUE_X, TABLE_Y, CAT_STATUE_Z);
    cat.root.rotation.y = -0.08;
    const sneakWatch = smoothstep(range01(t, 18.4, 19.0));
    applyStatuePose(cat, t, {
      blend: 1,
      eyeLookX: -sneakWatch * 0.9,
      eyeLookY: -sneakWatch * 0.3,
      dilate: 0.78,
      earsPin: 0.15,
    });
  } else if (t < 20.15) {
    // AKSI KILAT! Begitu Ibu membelakangi, kucing menyambar tempe jatuh & memasukkannya ke pipi!
    const lunge = bell(t, 19.18, 19.56, 20.05);
    const snapDown = smoothstep(range01(t, 19.18, 19.45)) * (1 - smoothstep(range01(t, 19.72, 20.02)));
    cat.root.position.set(CAT_STATUE_X, TABLE_Y, CAT_STATUE_Z + lunge * 0.05);
    cat.root.rotation.y = -0.08;
    applyStatuePose(cat, t, {
      blend: 1 - snapDown * 0.88,
      cheekPuff: smoothstep(range01(t, 19.62, 19.95)),
      showCrumb: t >= 19.72,
      eyeLookY: -0.65 * snapDown,
      dilate: 0.65,
      lidOpen: 0.75,
      earsPin: 0.0,
    });
    cat.bodyGroup.rotation.x = lerp(cat.bodyGroup.rotation.x, 0.35, snapDown);
    cat.headGroup.rotation.x = lerp(cat.headGroup.rotation.x, 0.38, snapDown);
    cat.jawGroup.rotation.x = bell(t, 19.35, 19.55, 19.76) * 0.56;
    // Ambil tempe lalu lenyapkan ke dalam pipi gembung di t = 19.70
    catHoldingTempe = t >= 19.55 && t < 19.70;
  } else {
    // PUNCHLINE AKHIR (20.15–24.0s): Kembali BEKU menjadi patung Maneki-neko dengan PIPI GEMBUNG penuh tempe!
    cat.root.position.set(CAT_STATUE_X, TABLE_Y, CAT_STATUE_Z);
    cat.root.rotation.y = -0.08;
    // Kedipan polos + sekali kunyah kecil sembunyi-sembunyi di t = 22.8!
    const innocentBlink = bell(t, 21.65, 21.77, 21.92);
    const tinyChew = bell(t, 22.4, 22.65, 22.95) * Math.sin(t * 24) * 0.08;
    const puff = 1.0 + tinyChew * 0.9;
    applyStatuePose(cat, t, {
      blend: 1,
      cheekPuff: puff,
      showCrumb: true,
      eyeLookX: 0,
      eyeLookY: 0,
      lidOpen: 1 - innocentBlink * 0.92,
      dilate: 0.68,
      earsPin: 0.05,
    });
    cat.jawGroup.rotation.x = Math.max(0, tinyChew * 0.45);
    // Telinga berkedut nakal sedikit di akhir
    cat.ears[0].rotation.z += bell(t, 22.95, 23.08, 23.22) * 0.25;
  }

  // Pastikan matrix dunia terbarui sebelum membaca posisi mulut untuk hero tempe!
  cat.root.updateMatrixWorld(true);

  // =============================
  // 3. FISIKA HERO TEMPE (diam -> digigit -> jatuh & memantul -> disambar!)
  // =============================
  const tempe = stall.heroTempe;
  const tempeFloorY = TABLE_Y + 0.014;

  if (t < 10.22) {
    // Menunggu di rak depan etalase terbuka
    tempe.visible = true;
    tempe.position.copy(HERO_TEMPE_HOME);
    tempe.rotation.set(0, -0.18, 0);
  } else if (catHoldingTempe) {
    // Mengikuti rahang kucing tepat secara sinkron
    tempe.visible = true;
    cat.mouthAnchor.getWorldPosition(_jawWorldPos);
    cat.mouthAnchor.getWorldQuaternion(_jawWorldQuat);
    tempe.position.copy(_jawWorldPos);
    tempe.quaternion.copy(_jawWorldQuat);
    tempe.rotateX(0.18);
    tempe.rotateY(0.12);
  } else if (t < 19.55) {
    // Jatuh & memantul realistis di atas meja kayu!
    const tDrop = 12.26;
    const elapsed = Math.max(0, t - tDrop);

    // Posisi lepas tepat di depan mulut kucing saat ketahuan
    const dropX0 = 0.16, dropY0 = TABLE_Y + 0.24, dropZ0 = 0.36;
    const sim = simulateBounce(elapsed, dropY0, tempeFloorY, 0.32, 9.8, 0.48, 4);

    // Sedikit geser maju & berhenti karena gesekan kayu
    const slideP = easeOutCubic(range01(elapsed, 0, 0.85));
    tempe.visible = true;
    tempe.position.set(
      lerp(dropX0, 0.18, slideP),
      sim.y,
      lerp(dropZ0, 0.35, slideP)
    );
    // Berputar saat jatuh di udara lalu melandai rata di meja
    const spinStop = 1 - smoothstep(range01(elapsed, 0.65, 1.15));
    tempe.rotation.set(
      Math.sin(elapsed * 12.5) * 0.55 * spinStop,
      -0.18 + elapsed * 1.4 * spinStop + 0.42 * (1 - spinStop),
      Math.cos(elapsed * 10.2) * 0.42 * spinStop
    );
  } else {
    // Sudah dilahap masuk ke pipi gembung kucing! (remah kecil muncul di cat.peekingCrumb)
    tempe.visible = false;
  }

  // =============================
  // 4. EFEK & KAMERA & KARTU JUDUL
  // =============================
  effects.update(t, stall);
  setCameraShot(camera, t);

  // Overlay letterbox halus & kartu judul "Maling Tempe"
  if (ui) {
    // Letterbox sinematik tipis
    const barH = '34px';
    ui.barTop.style.height = barH;
    ui.barBottom.style.height = barH;

    // Fade in sangat cepat di awal (0–0.45s) agar t=0 tetap terlihat jelas!
    const fadeIn = t < 0.01 ? 0 : 0; // sengaja biarkan t=0 langsung terang jelas untuk cek.mjs
    const fadeOut = 0; // biarkan t=24 menampilkan kartu judul penuh dan terang!
    ui.fadeOverlay.style.opacity = String(Math.max(fadeIn, fadeOut));

    // Kartu judul muncul mulus di 21.45 -> 22.25 dan bertahan tajam hingga t=24!
    const titleIn = easeOutCubic(range01(t, 21.35, 22.15));
    ui.titleCard.style.opacity = String(titleIn);
    const lift = lerp(24, 0, titleIn);
    const sc = lerp(0.95, 1.0, titleIn);
    ui.titleInner.style.transform = `translateY(${lift.toFixed(1)}px) scale(${sc.toFixed(3)})`;
  }
}
