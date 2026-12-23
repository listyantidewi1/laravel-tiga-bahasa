// Alur cerita: semua posisi, pose, dan kamera dihitung murni dari waktu t (detik).
import * as THREE from 'three';
import { POSE, campur } from './kucing.js';
import { POSE_IBU } from './ibu.js';
import { MEJA, WAJAN_POS, buatTempe } from './warung.js';
import { clamp, lerp, seg, smooth, smoother, easeIn, easeOut, easeInOut, easeOutBack, springOut, track } from './util.js';

const ATAS = MEJA.atas;
const IBU_POS = new THREE.Vector3(0.1, 0, -1.02);
const IBU_YAW = Math.PI;
// titik kucing membeku di meja
const BEKU = new THREE.Vector3(0.55, ATAS, -0.1);

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------- KUCING ----------------
// Jalur lantai: keluar dari bawah meja, lurus ke depan, lalu memutar menghadap meja.
const P_BAWAH = [0.36, -0.2], P_INTIP = [0.42, 0.24], P_LURUS = [0.42, 0.72];
const PUTAR_C = [0.62, 0.72], PUTAR_R = 0.2;
const P_LONCAT = [0.82, 0.72];
const P_DARAT = [0.7, 0.13];
const P_AMBIL = [0.37, -0.12];

function titikPutar(u) { // setengah lingkaran dari (0.42,0.72) ke (0.82,0.72) lewat z lebih besar
  const a = Math.PI - u * Math.PI; // dari sudut pi ke 0
  return [PUTAR_C[0] + Math.cos(a) * PUTAR_R, PUTAR_C[1] + Math.sin(a) * PUTAR_R, a];
}

function poseKucing(t) {
  // nilai default
  let x = P_BAWAH[0], z = P_BAWAH[1], gy = 0, yaw = 0.15;
  let pose = POSE.mengendap, walk = 0, amp = 0, snap = true, sq = [1, 1, 1];
  let tempe = 'etalase';
  let extra = {};
  const STRIDE = 0.26;

  if (t < 6.0) {
    // merayap keluar dari bawah meja
    const u = smooth(seg(t, 4.9, 6.0));
    x = lerp(P_BAWAH[0], P_INTIP[0], u); z = lerp(P_BAWAH[1], P_INTIP[1], u);
    yaw = 0.15 - u * 0.15;
    const d = u * 0.45;
    walk = (d / STRIDE) * Math.PI * 2; amp = 0.55 * (u > 0 && u < 1 ? 1 : 0.2);
    pose = POSE.mengendap;
    extra = { headY: 0, earL: 0.2, earR: 0.2 };
  } else if (t < 7.1) {
    // mengintip: tengok kiri, kanan, lalu mendongak melihat etalase
    x = P_INTIP[0]; z = P_INTIP[1]; yaw = 0;
    pose = POSE.mengendap;
    const hy = track([[6.0, 0], [6.25, 0.75, easeOut], [6.5, 0.75], [6.7, -0.75, easeInOut], [6.9, -0.75], [7.05, 0, easeInOut]], t);
    const hx = track([[6.0, -0.45], [6.85, -0.45], [7.05, -0.85, easeOut], [7.1, -0.85]], t);
    const ek = track([[6.0, 0.2], [6.3, -0.3], [6.4, 0.3], [6.75, -0.3], [6.85, 0.25], [7.1, -0.2]], t);
    extra = { headY: hy, headX: hx, earL: ek, earR: -ek * 0.5 + 0.1 };
  } else if (t < 7.9) {
    // merayap lurus keluar ke depan meja
    const u = seg(t, 7.1, 7.9);
    x = P_INTIP[0]; z = lerp(P_INTIP[1], P_LURUS[1], u); yaw = 0;
    const d = (P_LURUS[1] - P_INTIP[1]) * u;
    walk = (d / STRIDE) * Math.PI * 2; amp = 0.8;
    pose = POSE.mengendap;
    extra = { headX: lerp(-0.85, -0.45, smooth(u * 3)) };
  } else if (t < 8.6) {
    // memutar balik menghadap meja (setengah lingkaran)
    const u = seg(t, 7.9, 8.6);
    const [px, pz, a] = titikPutar(u);
    x = px; z = pz;
    yaw = u * Math.PI; // dari menghadap +z ke -z
    const d = 0.48 + u * Math.PI * PUTAR_R;
    walk = (d / STRIDE) * Math.PI * 2; amp = 0.8;
    pose = campur([[POSE.mengendap, 1 - u * 0.4], [POSE.berdiri, u * 0.4]]);
    extra = { headY: -0.35 * Math.sin(u * Math.PI), headX: -0.5 };
  } else if (t < 9.05) {
    // ancang-ancang: menekuk, goyang pantat (antisipasi)
    const u = seg(t, 8.6, 9.05);
    x = P_LONCAT[0]; z = P_LONCAT[1]; yaw = Math.PI;
    const k = smooth(u * 2.5);
    pose = campur([[POSE.mengendap, 1 - k], [POSE.ancang, k]]);
    const goyang = Math.sin(t * 38) * 0.07 * clamp(u * 3) * clamp((1 - u) * 4);
    extra = { headX: -0.75 * k + -0.3 * (1 - k), bodyRoll: goyang, tailYaw: goyang * 4, hipYawWiggle: goyang };
    sq = [1 + 0.05 * k, 1 - 0.1 * k, 1 + 0.05 * k];
  } else if (t < 9.5) {
    // lompatan melengkung (parabola) ke atas meja
    const u = seg(t, 9.05, 9.5);
    x = lerp(P_LONCAT[0], P_DARAT[0], u); z = lerp(P_LONCAT[1], P_DARAT[1], u);
    const puncak = ATAS + 0.16;
    // parabola melewati (0,0), (1,ATAS) dengan puncak 'puncak'
    // y(u) = a u^2 + b u ; pilih b agar maksimum = puncak
    const b = 2 * puncak * (1 + Math.sqrt(1 - ATAS / puncak));
    const a = ATAS - b;
    gy = a * u * u + b * u;
    const vy = 2 * a * u + b; // turunan
    yaw = Math.PI;
    snap = true;
    const k = smooth(seg(u, 0, 0.25));
    const l = smooth(seg(u, 0.65, 1));
    pose = campur([[POSE.ancang, (1 - k)], [POSE.lompat, k * (1 - l)], [POSE.berdiri, l * 0.6], [POSE.ancang, l * 0.4]]);
    const pitch = -Math.atan2(vy * 0.45, 1.0) * 0.6;
    extra = { bodyPitch: pitch, headX: -pitch * 0.8 };
    const st = Math.sin(u * Math.PI);
    sq = [1 - 0.06 * st, 1 - 0.08 * st, 1 + 0.18 * st];
  } else if (t < 9.75) {
    // mendarat: squash lalu pulih
    const u = seg(t, 9.5, 9.75);
    x = P_DARAT[0]; z = P_DARAT[1]; gy = ATAS; yaw = Math.PI;
    const s = Math.sin(clamp(u * 1.4) * Math.PI) * (1 - u * 0.3);
    pose = campur([[POSE.ancang, s], [POSE.berdiri, 1 - s]]);
    sq = [1 + 0.09 * s, 1 - 0.16 * s, 1 + 0.06 * s];
  } else if (t < 10.4) {
    // berjalan di meja menuju pintu etalase
    const u = smooth(seg(t, 9.75, 10.4));
    x = lerp(P_DARAT[0], P_AMBIL[0], u); z = lerp(P_DARAT[1], P_AMBIL[1], u); gy = ATAS;
    yaw = lerp(Math.PI, Math.PI * 1.5, smooth(seg(t, 9.75, 10.25)));
    const d = u * 0.36;
    walk = (d / 0.22) * Math.PI * 2; amp = 0.7 * Math.sin(u * Math.PI) + 0.2;
    pose = campur([[POSE.berdiri, 0.6], [POSE.mengendap, 0.4]]);
    extra = { headX: -0.1, earL: -0.1, earR: -0.1 };
  } else if (t < 11.5) {
    // menyorongkan kepala ke etalase, menggigit tempe, menariknya keluar
    x = P_AMBIL[0]; z = P_AMBIL[1]; gy = ATAS; yaw = Math.PI * 1.5;
    const maju = track([[10.4, 0], [10.7, 1, easeInOut], [10.85, 1], [11.45, 0, easeInOut]], t);
    const mundur = smooth(seg(t, 10.9, 11.5));
    x = lerp(P_AMBIL[0], P_AMBIL[0] + 0.12, mundur);
    walk = (mundur * 0.12 / 0.22) * Math.PI * -2; amp = 0.5 * Math.sin(mundur * Math.PI);
    pose = campur([[POSE.berdiri, 1 - maju * 0.6], [POSE.mematukDalam, maju * 0.6]]);
    const jaw = track([[10.45, 0], [10.65, 0.5], [10.8, 0.5], [10.88, 0.08, easeIn]], t);
    extra = { jaw, tailWave: 0.2, neck: pose.neck - 0.25 * maju };
    if (t > 10.85) tempe = 'mulut';
  } else if (t < 12.3) {
    // berbalik dengan tempe di mulut (bangga), melangkah ke titik beku
    const u = smooth(seg(t, 11.5, 12.25));
    x = lerp(P_AMBIL[0] + 0.12, BEKU.x, u); z = lerp(P_AMBIL[1], BEKU.z, u); gy = ATAS;
    const yawBeku = Math.atan2(IBU_POS.x - BEKU.x, IBU_POS.z - BEKU.z) + Math.PI * 2;
    yaw = lerp(Math.PI * 1.5, yawBeku, u);
    walk = (u * 0.2 / 0.22) * Math.PI * 2; amp = 0.5 * Math.sin(u * Math.PI);
    pose = POSE.berdiri;
    extra = { jaw: 0.08, tailPitch: 0.9, tailCurl: 0.22, lid: -0.7, headX: -0.15 };
    tempe = 'mulut';
  } else {
    x = BEKU.x; z = BEKU.z; gy = ATAS;
    yaw = Math.atan2(IBU_POS.x - BEKU.x, IBU_POS.z - BEKU.z) + Math.PI * 2;
    tempe = 'jatuh';
    if (t < 17.8) {
      // MEMBEKU jadi pajangan
      const k = springOut(seg(t, 12.3, 12.62), 2.2, 6);
      pose = campur([[POSE.berdiri, 1 - clamp(k)], [POSE.pajangan, clamp(k, 0, 1.2)]]);
      const jaw = track([[12.3, 0.08], [12.42, 0.5, easeOut], [12.6, 0.5], [12.75, 0.05]], t);
      // detail kecil saat membeku: mata melirik, ujung ekor berkedut
      const lirik = track([[13.8, 0], [13.95, 0.35, easeOut], [14.6, 0.35], [14.75, 0, easeOut], [15.9, 0], [16.0, -0.3, easeOut], [16.5, -0.3], [16.6, 0]], t);
      extra = { jaw, eyeX: lirik, tailWave: t > 16.9 && t < 17.3 ? 0.05 : 0 };
      if (t < 12.5) tempe = 'mulut';
      sq = [1, 1 + 0.04 * Math.sin(clamp(seg(t, 12.3, 12.5)) * Math.PI), 1];
    } else if (t < 19.3) {
      // lega, turun, ambil tempe dari meja
      const lega = smooth(seg(t, 17.8, 18.1)) * (1 - smooth(seg(t, 18.1, 18.25)));
      const turun = smooth(seg(t, 18.15, 18.5));
      const patuk = track([[18.5, 0], [18.68, 1, easeOut], [18.85, 1], [19.05, 0, easeInOut]], t);
      pose = campur([[POSE.pajangan, 1 - turun], [POSE.berdiri, turun * (1 - patuk * 0.999)], [POSE.mematukDalam, turun * patuk]]);
      const jaw = track([[18.5, 0], [18.62, 0.45], [18.75, 0.45], [18.82, 0.08]], t);
      extra = { lid: lerp(-1.6, 0.2, lega) * (1 - turun) + POSE.berdiri.lid * turun, jaw };
      sq = [1 + 0.05 * lega, 1 - 0.08 * lega, 1 + 0.03 * lega];
      if (t > 18.8) tempe = 'mulut';
      // muncul kembali tegak saat ibu menoleh lagi (19.15+)
      if (t > 19.12) {
        const k = springOut(seg(t, 19.12, 19.4), 2.2, 6);
        pose = campur([[POSE.berdiri, 1 - clamp(k)], [POSE.pajangan, clamp(k, 0, 1.2)]]);
        extra = { jaw: 0.08 };
      }
    } else if (t < 21.0) {
      // pajangan lagi, kali ini dengan tempe di mulut & tangan melambai mekanis
      tempe = 'mulut';
      pose = POSE.pajangan;
      const lambai = seg(t, 19.55, 19.7) * (1 - seg(t, 20.85, 20.95));
      const ayun = Math.sign(Math.sin((t - 19.55) * Math.PI * 2 * 1.6)) * Math.pow(Math.abs(Math.sin((t - 19.55) * Math.PI * 2 * 1.6)), 0.4);
      extra = { jaw: 0.08, fl_el: POSE.pajangan.fl_el + ayun * 0.35 * lambai, fl_wr: POSE.pajangan.fl_wr + ayun * 0.35 * lambai, eyeX: lambai * 0.0 };
    } else {
      // kabur! turun, putar ke +x, lompat dari meja, lari
      tempe = 'mulut';
      const turun = smooth(seg(t, 21.0, 21.18));
      const yawLari = Math.PI / 2 + Math.PI * 2;
      const u = seg(t, 21.15, 21.35);
      yaw = lerp(yaw, yawLari, smooth(u));
      pose = campur([[POSE.pajangan, 1 - turun], [POSE.ancang, turun]]);
      extra = { jaw: 0.08 };
      if (t > 21.35) {
        const v = seg(t, 21.35, 21.75);
        x = lerp(BEKU.x, 1.45, v); z = BEKU.z;
        const b = 0.6;
        gy = ATAS + b * v - (ATAS + b) * v * v; // dari ATAS ke 0 melengkung
        pose = campur([[POSE.lompat, 1]]);
        sq = [0.95, 0.9, 1.2];
        yaw = yawLari;
        if (t > 21.75) {
          const w = t - 21.75;
          x = 1.45 + w * 2.6; gy = 0;
          walk = (w * 2.6 / 0.32) * Math.PI * 2; amp = 1.2;
          pose = campur([[POSE.berdiri, 0.6], [POSE.mengendap, 0.4]]);
          sq = [1, 1, 1.05];
        }
      }
    }
  }
  const p = { ...pose };
  for (const k in extra) if (k in p) p[k] = extra[k];
  return { x, z, gy, yaw, pose: p, walk, amp, snap, sq, tempe };
}

// ---------------- IBU ----------------
function poseIbu(t, sudutKucing) {
  const M = POSE_IBU.menggoreng;
  // total putaran untuk menghadap kucing dibagi ke pinggul, badan, kepala
  const tot = sudutKucing; // negatif (berputar ke kanan)
  const look = (f) => ({ hipYaw: tot * 0.36 * f, torsoYaw: tot * 0.34 * f, headY: tot * 0.3 * f });

  // seberapa jauh menoleh (0 = menghadap wajan, 1 = menghadap kucing)
  const ol = track([
    [0, 0], [11.88, 0], [11.98, -0.04, easeOut], [12.3, 1.0, easeOutBack],
    [16.7, 1], [17.5, 0, easeInOut],
    [19.08, 0], [19.3, 1.0, easeOutBack],
    [20.65, 1], [21.15, 0, easeInOut],
    [21.55, 0], [21.8, 1.0, easeOutBack],
  ], t);
  // campuran ekspresi
  let p;
  if (t < 12.0) p = { ...M };
  else if (t < 17.4) {
    const c = smooth(seg(t, 14.6, 15.3)) * (1 - smooth(seg(t, 16.6, 17.2)));
    const m = smooth(seg(t, 16.8, 17.4));
    const kej = clamp(1 - c - m);
    p = blendIbu([[POSE_IBU.menoleh, kej], [POSE_IBU.curiga, c], [M, m]]);
  } else if (t < 19.08) p = { ...M };
  else if (t < 21.15) {
    const c = smooth(seg(t, 19.9, 20.3));
    const m = smooth(seg(t, 20.7, 21.15));
    p = blendIbu([[POSE_IBU.menoleh, clamp(1 - c - m)], [POSE_IBU.curiga, c * (1 - m)], [M, m]]);
    p.alis = lerp(p.alis, 1, (1 - c) * smooth(seg(t, 19.1, 19.3)));
  } else if (t < 21.6) p = { ...M };
  else {
    const k = smooth(seg(t, 21.6, 21.85));
    p = blendIbu([[M, 1 - k], [POSE_IBU.kaget, k]]);
  }
  const L = look(ol);
  p.hipYaw = L.hipYaw; p.torsoYaw = L.torsoYaw; p.headY = L.headY + p.headY;

  // gerakan mengaduk saat menghadap wajan
  const aduk = clamp(1 - ol * 1.5);
  const w = t * Math.PI * 2 * 0.85;
  p.r_sh += aduk * 0.12 * Math.sin(w);
  p.r_shy += aduk * 0.18 * Math.cos(w);
  p.r_el += aduk * 0.15 * Math.cos(w + 0.5);
  p.r_wr += aduk * 0.15 * Math.sin(w + 1);
  p.headX += aduk * 0.03 * Math.sin(t * 0.7);
  // angkat bahu (bingung) sebelum kembali menggoreng
  p.shrug = Math.sin(clamp(seg(t, 16.2, 16.75)) * Math.PI);
  // geleng-geleng kecil
  p.headZ += 0.06 * Math.sin(clamp(seg(t, 16.25, 16.9)) * Math.PI * 4);
  // mengangguk yakin "oh, pajangan"
  p.headX += 0.12 * Math.sin(clamp(seg(t, 20.3, 20.7)) * Math.PI * 2);
  // gemetar kaget
  if (t > 21.85) p.headZ += 0.02 * Math.sin(t * 40) * clamp(1 - (t - 21.85) * 2);
  return p;
}

function blendIbu(list) {
  const out = {};
  let tot = 0;
  for (const [, w] of list) tot += w;
  for (const k of Object.keys(POSE_IBU.menggoreng)) {
    let s = 0;
    for (const [p, w] of list) s += p[k] * w;
    out[k] = s / (tot || 1);
  }
  return out;
}

// ---------------- TEMPE MEMANTUL ----------------
function pantul(dt, h0, e = 0.42, g = 9.8) {
  let tt = dt;
  const t1 = Math.sqrt((2 * h0) / g);
  if (tt < t1) return { y: h0 - 0.5 * g * tt * tt, fase: 0, u: tt / t1, imp: -1, vImp: 0 };
  tt -= t1;
  let v = g * t1 * e;
  let k = 1;
  while (v > 0.12) {
    const dur = (2 * v) / g;
    if (tt < dur) return { y: v * tt - 0.5 * g * tt * tt, fase: k, u: tt / dur, imp: tt, vImp: v };
    tt -= dur; v *= e; k++;
  }
  return { y: 0, fase: 99, u: 1, imp: tt, vImp: 0 };
}

// ---------------- KAMERA ----------------
function kamera(t, ctx) {
  const { kucingKepala, ibuKepala } = ctx;
  let pos, tgt, fov = 40;
  const goyang = (a) => new THREE.Vector3(Math.sin(t * 1.3) * a, Math.sin(t * 1.7 + 1) * a * 0.7, Math.sin(t * 1.1 + 2) * a * 0.5);
  if (t < 5.0) {
    // S1: bidikan lebar suasana warung sore, dolly maju perlahan
    const u = smoother(t / 5.0);
    pos = new THREE.Vector3(lerp(2.9, 2.05, u), lerp(1.75, 1.35, u), lerp(3.6, 2.75, u));
    tgt = new THREE.Vector3(lerp(0.05, 0.25, u), lerp(1.0, 0.85, u), lerp(-0.9, -0.5, u));
    fov = 42;
  } else if (t < 8.6) {
    // S2: kamera rendah setinggi kucing, mengikuti
    const u = smooth(seg(t, 5.0, 8.6));
    pos = new THREE.Vector3(lerp(1.35, 1.55, u), lerp(0.22, 0.32, u), lerp(1.55, 1.75, u));
    const k = ctx.kucingPos;
    tgt = new THREE.Vector3(lerp(0.4, k.x, 0.85), lerp(0.18, 0.2, u), lerp(0.25, k.z, 0.85));
    fov = 36;
  } else if (t < 9.75) {
    // S3: sudut samping untuk lompatan melengkung
    const u = smooth(seg(t, 8.6, 9.75));
    const k = ctx.kucingPos;
    pos = new THREE.Vector3(lerp(2.6, 2.5, u), lerp(0.75, 1.0, u), lerp(0.55, 0.4, u));
    const fx = new THREE.Vector3(0.76, 0.55, 0.42);
    tgt = fx.lerp(new THREE.Vector3(k.x, k.y + 0.15, k.z), 0.6);
    fov = 42;
  } else if (t < 12.0) {
    // S4: dekat ke kucing yang menarik tempe dari etalase (dari depan meja)
    const u = smooth(seg(t, 9.75, 12.0));
    pos = new THREE.Vector3(lerp(-0.28, -0.16, u), lerp(1.13, 1.1, u), lerp(0.68, 0.58, u));
    tgt = new THREE.Vector3(lerp(0.42, 0.34, u), lerp(0.97, 0.95, u), lerp(-0.08, -0.12, u));
    fov = 34;
  } else if (t < 12.6) {
    // S5: ibu menoleh — kamera di depan arah tolehannya, wajah terungkap
    const u = smooth(seg(t, 12.0, 12.6));
    pos = new THREE.Vector3(lerp(0.38, 0.34, u), lerp(1.5, 1.48, u), lerp(-0.2, -0.3, u));
    tgt = ibuKepala.clone().add(new THREE.Vector3(0, -0.06, 0));
    fov = lerp(38, 32, u);
  } else if (t < 15.0) {
    // S6: sudut pandang penjual (POV) ke kucing yang membeku
    const u = smooth(seg(t, 12.6, 15.0));
    pos = new THREE.Vector3(0.14, 1.47, -0.9);
    tgt = new THREE.Vector3(lerp(0.5, BEKU.x, u), lerp(0.98, 1.06, u), lerp(-0.18, BEKU.z, u));
    fov = lerp(40, 29, u);
  } else if (t < 17.6) {
    // S7: dua tokoh dari samping (adu tatap)
    const u = smooth(seg(t, 15.0, 17.6));
    pos = new THREE.Vector3(lerp(1.78, 1.58, u), lerp(1.28, 1.26, u), lerp(-1.28, -1.18, u));
    tgt = new THREE.Vector3(0.32, 1.13, -0.56);
    fov = 36;
  } else if (t < 19.08) {
    // S8: close-up wajah kucing
    const u = smooth(seg(t, 17.6, 19.08));
    pos = new THREE.Vector3(lerp(0.2, 0.18, u), lerp(1.2, 1.16, u), lerp(-0.86, -0.84, u));
    tgt = new THREE.Vector3(BEKU.x - 0.02, lerp(1.1, kucingKepala.y - 0.02, 0.6), BEKU.z + 0.02);
    fov = 30;
  } else if (t < 21.6) {
    // S9: dua tokoh, lebih lebar (tengok kedua & kucing kabur)
    const u = smooth(seg(t, 19.08, 21.6));
    pos = new THREE.Vector3(lerp(2.1, 2.0, u), lerp(1.3, 1.28, u), lerp(-1.42, -1.36, u));
    tgt = new THREE.Vector3(lerp(0.36, 0.42, u), 1.06, -0.55);
    fov = 40;
  } else {
    // S10: ibu kaget melihat meja kosong
    const u = smooth(seg(t, 21.6, 24));
    pos = new THREE.Vector3(lerp(0.62, 0.56, u), lerp(1.2, 1.24, u), lerp(-0.02, -0.12, u));
    tgt = ibuKepala.clone().add(new THREE.Vector3(0, -0.12, 0));
    fov = lerp(44, 38, u);
  }
  pos.add(goyang(0.006));
  return { pos, tgt, fov };
}

// ---------------- TERAPKAN SEMUA ----------------
export function buatCerita({ kucing, ibu, warung, uap, motor, camera }) {
  const tempe = warung.tempeCuri;
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpV = new THREE.Vector3();
  const tmpS = new THREE.Vector3();

  ibu.root.position.copy(IBU_POS);
  ibu.root.rotation.y = IBU_YAW;

  // sudut yang dibutuhkan ibu untuk menghadap titik beku
  const arahKucing = Math.atan2(BEKU.x - IBU_POS.x, BEKU.z - IBU_POS.z);
  const sudutKucing = wrap(arahKucing - IBU_YAW);

  function pasangKucing(t) {
    const s = poseKucing(t);
    kucing.root.position.set(s.x, s.gy, s.z);
    kucing.root.rotation.set(0, s.yaw, 0);
    kucing.terapkan(s.pose, { t, walkPhase: s.walk, walkAmp: s.amp, groundY: s.gy, squash: s.sq, snap: s.snap });
    return s;
  }

  // posisi awal tempe jatuh = posisi mulut kucing tepat pada t=12.5 (dihitung sekali, deterministik)
  pasangKucing(12.5);
  kucing.gigitan.updateMatrixWorld(true);
  const awalJatuh = new THREE.Vector3();
  const qJatuh = new THREE.Quaternion();
  const tempeLokalQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, 0));
  {
    const m = kucing.gigitan.matrixWorld.clone();
    m.decompose(awalJatuh, qJatuh, tmpS);
    qJatuh.multiply(tempeLokalQ);
  }
  // tempat tempe di etalase = posisi mulut saat menggigit (t=10.84), supaya gigitan pas
  pasangKucing(10.84);
  const tempeAwal = new THREE.Vector3(); kucing.gigitan.getWorldPosition(tempeAwal);
  tempeAwal.y = Math.max(tempeAwal.y - 0.01, warung.tempeAwal.y);
  // tumpukan tempe penopang di bawahnya (supaya tempe sasaran tidak melayang)
  {
    const dasar = warung.tempeAwal.y - 0.015;
    const n = Math.max(0, Math.floor((tempeAwal.y - dasar) / 0.017) - 1);
    for (let i = 0; i < n; i++) {
      const m = buatTempe(warung.mats);
      m.position.set(tempeAwal.x + Math.sin(i * 2.3) * 0.012, dasar + 0.01 + i * 0.017, tempeAwal.z + Math.cos(i * 1.7) * 0.012);
      m.rotation.set(0, Math.PI / 2 + Math.sin(i * 3.1) * 0.4, 0);
      warung.group.add(m);
    }
  }
  // tempat tempe berhenti setelah memantul = posisi mulut saat memungutnya lagi (t=18.8)
  pasangKucing(18.8);
  const tempeDiam = new THREE.Vector3(); kucing.gigitan.getWorldPosition(tempeDiam);
  const yawBeku = Math.atan2(IBU_POS.x - BEKU.x, IBU_POS.z - BEKU.z);
  const qDatar = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yawBeku + 0.4, 0));
  const qBalik = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yawBeku + 0.4, Math.PI));

  function update(t) {
    const s = pasangKucing(t);
    kucing.root.visible = t > 4.8 && t < 22.6;

    // --- tempe ---
    tempe.scale.set(1, 1, 1);
    if (s.tempe === 'etalase') {
      tempe.position.copy(tempeAwal);
      tempe.rotation.set(0, 0, -0.35);
      tempe.visible = true;
    } else if (s.tempe === 'mulut') {
      kucing.gigitan.updateMatrixWorld(true);
      kucing.gigitan.matrixWorld.decompose(tmpV, tmpQ, tmpS);
      tempe.position.copy(tmpV);
      tempe.quaternion.copy(tmpQ).multiply(tempeLokalQ);
      tempe.visible = kucing.root.visible;
    } else {
      // jatuh, memantul, lalu diam
      const dt = Math.max(0, t - 12.5);
      const h0 = awalJatuh.y - (ATAS + 0.0085);
      const b = pantul(dt, h0);
      const geser = 1 - Math.exp(-dt * 3.5);
      tempe.position.set(lerp(awalJatuh.x, tempeDiam.x, geser), ATAS + 0.0085 + b.y, lerp(awalJatuh.z, tempeDiam.z, geser));
      if (b.fase === 0) {
        tempe.quaternion.copy(qJatuh).slerp(qDatar, easeIn(b.u));
      } else if (b.fase === 1) {
        // membalik di udara satu kali
        const q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yawBeku + 0.4, Math.PI * smooth(b.u)));
        tempe.quaternion.copy(q1);
      } else if (b.fase < 99) {
        const goy = Math.sin(b.u * Math.PI) * 0.25 / b.fase;
        tempe.quaternion.setFromEuler(new THREE.Euler(goy, yawBeku + 0.4, Math.PI));
      } else {
        tempe.quaternion.copy(qBalik);
      }
      // dipungut: tempe terangkat masuk ke mulut saat rahang menutup
      if (t > 18.6) {
        const k = smooth(seg(t, 18.6, 18.8));
        kucing.gigitan.updateMatrixWorld(true);
        kucing.gigitan.matrixWorld.decompose(tmpV, tmpQ, tmpS);
        tempe.position.lerp(tmpV, k);
        tempe.quaternion.slerp(tmpQ.multiply(tempeLokalQ), k);
      }
      // squash saat menghantam meja
      if (b.imp >= 0 && b.imp < 0.06) {
        const k = (1 - b.imp / 0.06) * Math.min(1, b.vImp / 1.0) * 0.35;
        tempe.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5);
      }
      tempe.visible = true;
    }

    // --- ibu ---
    ibu.terapkan(poseIbu(t, sudutKucing), { t });
    ibu.root.updateMatrixWorld(true);

    // --- lain-lain ---
    uap.update(t);
    for (const gw of warung.gorengWajan) {
      gw.m.position.y = gw.base.y + Math.sin(t * 7 + gw.a * 3) * 0.002;
      gw.m.rotation.y = gw.a + Math.sin(t * 0.8 + gw.a) * 0.15;
    }
    for (const gb of warung.gelembung) {
      const ph = (t * gb.laju + gb.fase) % 1;
      const sk = Math.sin(ph * Math.PI) * 1.2;
      gb.b.scale.setScalar(Math.max(0.01, sk));
    }
    warung.api.children.forEach((f, i) => { f.scale.y = 0.85 + 0.25 * Math.sin(t * 23 + i * 1.7); });
    // motor lewat di jalan pada awal film
    if (motor) {
      const u = seg(t, 0.3, 4.8);
      motor.visible = u > 0 && u < 1;
      motor.position.set(lerp(-14, 14, u), -0.12, -6.4);
    }

    // --- kamera ---
    const kk = new THREE.Vector3(); kucing.kepala.getWorldPosition(kk);
    const ik = new THREE.Vector3(); ibu.kepala.getWorldPosition(ik);
    const c = kamera(t, { kucingKepala: kk, ibuKepala: ik, kucingPos: kucing.root.position });
    camera.position.copy(c.pos);
    camera.lookAt(c.tgt);
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
  }
  return { update };
}
