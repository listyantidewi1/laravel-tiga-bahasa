// Naskah gerak: semua keadaan tokoh, benda, dan kamera dihitung hanya dari waktu t (detik).
import * as THREE from 'three';
import { V, E, kunci, campur, ss, lin, lerp, denyut, goyang } from './util.js';
import { POSE, SKALA, NETRAL, langkah, buatJalur } from './kucing.js';
import { MEJA_Y, WAJAN } from './warung.js';

const KK = ['DL', 'DR', 'BL', 'BR'];
const arah = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));

// ---------------- KUCING ----------------
const J1 = buatJalur([[-0.45, 0.14], [0.2, 0.12], [0.85, 0.12], [1.33, 0.17], [1.62, 0.34], [1.6, 0.57], [1.36, 0.5]]);
const S1 = J1.panjang;
const J2 = buatJalur([[0.8, 0.035], [0.3, 0.0]]);
const J3 = buatJalur([[0.62, 1.05], [0.5, 1.33], [0.1, 1.5], [-0.7, 1.5], [-3.4, 1.42]]);
const T0 = 8.5, T1 = 9.08; // lepas landas & mendarat
const YP = -2.78, PB = V(0.73, MEJA_Y, 0.06); // pose pajangan
const TL = 21.98, TD = 22.42; // lompatan kabur
export const SISA = PB.clone().add(arah(YP).multiplyScalar(0.3)).setY(MEJA_Y); // tempat tempe berhenti
export const T_GIGIT = 10.5, T_JATUH = 13.95, T_AMBIL = 21.62;

const netral = (j, s, y = 0) => { const o = {}; for (const k of KK) { const n = NETRAL[k], q = j(s + n.z * SKALA), x = n.x * SKALA; o[k] = { pos: V(q.x + Math.cos(q.yaw) * x, y, q.z - Math.sin(q.yaw) * x), yaw: q.yaw, pitch: 0 }; } return o; };
const campurKaki = (a, b, w) => { const o = {}; for (const k of KK) o[k] = { pos: a[k].pos.clone().lerp(b[k].pos, w), pitch: lerp(a[k].pitch || 0, b[k].pitch || 0, w), yaw: lerp(a[k].yaw, b[k].yaw, w) }; return o; };
const lokalKaki = (a) => ({ DL: { lokal: V(...a[0]), pitch: a[0][3] || 0 }, DR: { lokal: V(...a[1]), pitch: a[1][3] || 0 }, BL: { lokal: V(...a[2]), pitch: a[2][3] || 0 }, BR: { lokal: V(...a[3]), pitch: a[3][3] || 0 } });
const lentur = (j, s, P) => { // badan mengikuti belokan jalur
  const q = j(s), sn = Math.sin(q.yaw), cs = Math.cos(q.yaw), k = (d) => { const a = j(s + d * SKALA), dx = a.x - q.x, dz = a.z - q.z; return [(dx * cs - dz * sn) / SKALA, a.yaw - q.yaw]; };
  const d = k(P.cz), p = k(P.pz), h = k(P.hz);
  return { ...P, cx: d[0], cyw: d[1], px: p[0], pyw: p[1], hx: P.hx + h[0], hyw: P.hyw + h[1] };
};
const DUDUK = [[0.05, 0, 0.08], [-0.04, 0, 0.08], [0.066, 0, 0.012], [-0.066, 0, 0.012]];

export function kucingPada(t) {
  const s = { t, tel: 0, buka: 1, pupil: [0.45, 0.66], lirik: [0, 0], jaw: 0, kumis: 0 };
  const kedip = (a) => 1 - denyut(t, a, a + 0.07, a + 0.09, a + 0.2);
  if (t < T0) {
    const d = kunci(t, [[4.6, 0.5, E.l], [5.0, 0.62, E.l], [6.05, 1.44, E.out], [6.62, 1.44], [8.0, S1, E.s]]), q = J1(d);
    let P = POSE.endap;
    const intip = denyut(t, 6.0, 6.18, 6.5, 6.7);
    P = campur(P, { ...POSE.endap, hy: 0.285, hz: 0.235, hyw: kunci(t, [[6.1, 0, E.l], [6.25, 0.75, E.out3], [6.38, 0.75, E.l], [6.55, -0.7, E.out3]]), hp: 0.1, e0: 0.3 }, intip);
    P = lentur(J1, d, P);
    P.py += Math.sin((d / 0.36) * 4 * Math.PI) * 0.006; P.cy += Math.sin((d / 0.36) * 4 * Math.PI + 1.8) * 0.007;
    const jk = kunci(t, [[7.95, 0, E.l], [8.25, 1, E.s]]), tl = lin(8.42, T0, t) ** 2;
    P = campur(P, POSE.jongkok, jk);
    P.px += Math.sin(t * 34) * 0.011 * denyut(t, 8.12, 8.2, 8.34, 8.42); P.hp += 0.15 * jk;
    P = campur(P, POSE.tolak, tl);
    s.pose = P; s.pos = V(q.x, 0, q.z); s.yaw = q.yaw; s.pitch = tl * 0.55 + 1e-6 * (t > 8.42);
    s.kaki = campurKaki(langkah(J1, d, { angkat: 0.055, sempit: 0.8 }), netral(J1, d), ss(7.9, 8.12, t));
    if (tl > 0) for (const k of ['DL', 'DR']) { s.kaki[k].w = 1 - tl; s.kaki[k].lokal = V(NETRAL[k].x, 0.07, 0.17); }
    const pr = kunci(t, [[8.0, 0], [8.3, 1], [8.42, 1], [T0, -0.6]]); s.skala = [1 + 0.06 * pr, 1 - 0.09 * pr, 1 + 0.02 * pr];
    s.pupil = kunci(t, [[5, [0.34, 0.66]], [7.9, [0.34, 0.66]], [8.2, [0.72, 0.74]]]); s.lirik = [kunci(t, [[6.1, 0], [6.2, 0.35], [6.4, 0.35], [6.5, -0.35], [6.7, 0]]), jk * 0.25];
    s.buka = 1 + 0.25 * jk; s.tel = 0.15 + 0.25 * jk;
    return s;
  }
  if (t < 12.5) {
    const d = kunci(t, [[9.42, 0], [10.05, 0.215, E.s], [10.55, 0.215], [10.72, 0.175], [10.8, 0.18], [10.93, 0.155], [11.0, 0.172], [11.18, 0.14], [11.3, 0.145], [11.44, 0.0, E.out3], [11.62, 0.03]]);
    const q = J2(d), qa = J1(S1), u = lin(T0, T1, t), dt = Math.min(t, T1) - T0, TT = T1 - T0;
    const vy = (MEJA_Y + 4.9 * TT * TT) / TT;
    s.pos = V(lerp(qa.x, J2(0).x, u), t < T1 ? vy * dt - 4.9 * dt * dt : MEJA_Y, lerp(qa.z, J2(0).z, u));
    if (t >= T1) s.pos.set(q.x, MEJA_Y, q.z);
    s.yaw = lerp(qa.yaw, q.yaw, ss(0, 0.8, u));
    s.pitch = kunci(t, [[T0, 0.55, E.l], [8.6, 0.72, E.out], [8.8, 0.2], [9.0, -0.38], [T1 + 0.04, -0.25], [9.3, 0]]);
    // pose udara -> mendarat -> mengendap -> menjangkau -> menarik
    let P = campur(POSE.tolak, POSE.melayang, ss(8.55, 8.78, t));
    P = campur(P, POSE.mendarat, ss(8.98, T1 + 0.07, t)); P = campur(P, POSE.endap, ss(9.2, 9.45, t));
    P = campur(P, POSE.jangkau, ss(9.7, 10.12, t));
    P.hp += 0.12 * Math.sin((t - 10.1) * 26) * denyut(t, 10.1, 10.16, 10.28, 10.36); // mengendus
    P.hz += 0.012 * denyut(t, 10.38, 10.48, 10.52, 10.62);
    P = campur(P, POSE.tarik, ss(10.56, 10.72, t)); P.px += Math.sin(t * 60) * 0.0035 * denyut(t, 10.7, 10.8, 11.22, 11.3);
    P = campur(P, { ...POSE.berdiri, hy: 0.345, hz: 0.2, hp: 0.22, e0: 1.25, e1: -0.03, ew: 0.16, hyw: 0.0 }, ss(11.42, 11.75, t));
    P.hyw += kunci(t, [[11.7, 0], [11.95, 0.75, E.balik], [12.3, 0.75], [12.42, -0.95, E.out3]]); P.hr += 0.14 * denyut(t, 11.75, 11.95, 12.22, 12.32);
    s.pose = P;
    const g = campurKaki(netral(J2, 0, MEJA_Y), langkah(J2, d, { L: 0.24, angkat: 0.03, y: MEJA_Y }), ss(9.4, 9.5, t) * (1 - ss(10.0, 10.1, t)));
    const g2 = campurKaki(g, netral(J2, 0.115, MEJA_Y), ss(10.0, 10.15, t) * (1 - ss(11.3, 11.42, t)));
    const g3 = campurKaki(g2, netral(J2, 0.03, MEJA_Y), ss(11.3, 11.42, t));
    const l = { D: kunci(t, [[T0, [0.09, 0.2, 0.2]], [8.68, [0.12, 0.19, -0.5], E.out], [8.88, [0.05, 0.2, -0.2]], [9.02, [0.005, 0.235, 0.1]]]), B: kunci(t, [[T0, [0.0, -0.2, -0.5]], [8.62, [0.02, -0.285, -1.2], E.out], [8.84, [0.1, -0.1, -0.5]], [9.05, [0.06, -0.06, 0]]]) };
    s.kaki = {};
    const J1n = netral(J1, S1);
    for (const k of KK) {
      const dp = k[0] === 'D', a = l[k[0]], jeda = k[1] === 'L' ? 0 : 0.025, w = dp ? ss(8.99 + jeda, T1 - 0.02 + jeda, t) : t < 8.7 ? 1 - ss(T0, 8.56 + jeda, t) : ss(T1 - 0.02 + jeda, T1 + 0.08 + jeda, t);
      s.kaki[k] = { ...(t < 8.7 && !dp ? J1n[k] : g3[k]), w, lokal: V(NETRAL[k].x * 0.9, a[0], a[1]), pitch: lerp(a[2], g3[k].pitch, w) };
    }
    const rg = kunci(t, [[T0, 0.6], [8.58, 1, E.out], [8.85, 0], [9.02, 0.35], [T1 + 0.06, -1.5, E.out], [9.26, 0.45], [9.42, 0], [10.6, 0], [10.72, 0.8], [10.82, 0.2], [10.95, 1.0], [11.02, 0.3], [11.24, 1.4], [11.33, -0.9, E.out], [11.5, 0.3], [11.65, 0], [12.32, 0], [12.44, -0.8]]);
    s.skala = [1 - 0.045 * rg, 1 - (rg > 0 ? 0.02 : -0.13) * rg, 1 + (rg > 0 ? 0.09 : -0.04) * rg]; if (t > 11.8) s.skala = [1 + 0.05 * rg, 1 + 0.12 * rg, 1];
    s.tel = kunci(t, [[T0, 0.7], [9.0, 0.6], [9.4, 0.1], [10.5, 0.1], [10.7, 0.9], [11.28, 0.9], [11.5, 0], [12.3, 0], [12.4, -0.12]]);
    s.jaw = kunci(t, [[10.3, 0], [10.42, 0.9], [10.52, 0.22], [12, 0.22]]);
    s.buka = kunci(t, [[T0, 1.2], [9.5, 1], [10.55, 1], [10.7, 0.35], [11.26, 0.2], [11.36, 1.25], [11.7, 1], [11.85, 0.42], [12.28, 0.42], [12.36, 1.4, E.out]]);
    s.pupil = kunci(t, [[9.3, [0.6, 0.7]], [10.0, [0.75, 0.76]], [11.7, [0.5, 0.68]], [12.3, [0.5, 0.68]], [12.38, [0.16, 0.3]]]);
    s.lirik = [kunci(t, [[11.8, 0], [11.95, 0.25], [12.3, 0.25], [12.36, -0.4]]), 0];
    return s;
  }
  if (t < 21.3) {
    // hop berputar lalu membeku sebagai "kucing hoki"
    const u = lin(12.5, 12.76, t), a = J2(0.03), e = E.s(u);
    s.pos = V(lerp(a.x, PB.x, e), MEJA_Y + 4 * u * (1 - u) * 0.1, lerp(a.z, PB.z, e)); s.yaw = lerp(a.yaw, YP, e); s.pitch = 1e-6;
    const beku = POSE.duduk, tarikNapas = Math.sin(t * 2.2) * 0.0015 * ss(20, 20.4, t);
    let P = campur({ ...POSE.berdiri, hy: 0.345, hz: 0.2, hp: 0.22, hyw: -0.2, e0: 1.25, e1: -0.03 }, beku, ss(0.1, 0.9, u));
    P.hr += 0.13; P.cy += tarikNapas;
    // ekor sempat berdiri lalu melipat kaku
    const kaget = 1 - ss(12.8, 13.05, t); P.e0 = lerp(P.e0, 1.35, kaget); P.e1 = lerp(P.e1, 0, kaget); P.es = lerp(P.es, 0, kaget);
    if (t > 16.6) P.ew = 0.0;
    const maneki = ss(0.35, 1, u);
    // lambaian robotik 16.95-18.0 dan masih berlanjut saat Ibu mengamati
    const ay = t > 16.95 && t < 20.35 ? Math.max(0, Math.sin(((t - 16.95) / 0.62) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) ** 0.6 * ss(16.95, 17.05, t) * (1 - ss(20.2, 20.35, t)) : 0;
    const paw = [0.072, lerp(0.372, 0.335, ay), lerp(0.1, 0.128, ay), lerp(1.45, 0.25, ay)];
    s.kaki = lokalKaki([DUDUK[0].map((v, i) => lerp(v, paw[i], maneki)), DUDUK[1], DUDUK[2], DUDUK[3]]); s.kaki.DL.pitch = lerp(0, paw[3], maneki);
    s.kaki.DL.yaw = -0.1;
    if (u < 1) for (const k of ['BL', 'BR', 'DR']) s.kaki[k].lokal.y += 0.03 * Math.sin(u * Math.PI);
    // mata: melotot -> mengikuti tempe jatuh -> balik kaku ke depan
    const mata = kunci(t, [[13.95, [0, 0.02]], [14.12, [0, -0.5], E.out], [14.75, [0, -0.62]], [14.95, [0, -0.62]], [15.02, [0, 0.05], E.out3], [16.75, [0, 0.05]], [16.9, [0.5, 0.05], E.out3], [17.25, [0.5, 0.05]], [17.33, [-0.5, 0.05], E.out3], [17.68, [-0.5, 0.05]], [17.78, [0, 0.05], E.out3], [20.25, [0, 0.05]], [20.38, [0.42, -0.5], E.out3], [20.78, [0.42, -0.5]], [20.9, [0, 0.08], E.out3]]);
    s.lirik = mata; s.pupil = kunci(t, [[12.6, [0.16, 0.3]], [13.9, [0.2, 0.36]], [14.1, [0.3, 0.46]], [15.0, [0.17, 0.32]], [20.3, [0.17, 0.32]], [20.5, [0.42, 0.6]], [20.85, [0.42, 0.6]], [20.95, [0.24, 0.62]]]);
    s.buka = kunci(t, [[12.5, 1.4], [15.2, 1.3], [20.2, 1.3], [20.4, 1.0], [20.86, 1.0], [20.98, 0.4, E.out]]);
    if (t > 17.42 && t < 17.62) { const k = denyut(t, 17.42, 17.48, 17.52, 17.6); s.buka = [1.3, 1.3 - 0.95 * k]; }
    s.tel = kunci(t, [[12.5, -0.15], [20.3, -0.12], [20.5, 0.1], [20.9, 0.15], [21.02, 1.0, E.out]]); s.telTwitch = Math.sin(t * 40) * 0.25 * denyut(t, 16.98, 17.02, 17.12, 17.2);
    s.jaw = kunci(t, [[13.62, 0.22], [13.95, 0.95, E.in], [14.9, 0.85], [15.03, 0.0], [20.86, 0]]);
    s.keringat = t > 16.7 && t < 18.2 ? lin(16.7, 18.1, t) : t > 14.95 && t < 15.6 ? lin(14.95, 16.2, t) : undefined;
    s.kumis = 0.5; P.hp += -0.12 * denyut(t, 20.3, 20.45, 20.75, 20.9); P.hyw += 0.28 * denyut(t, 20.3, 20.45, 20.75, 20.9); P.hr += -0.2 * ss(20.86, 21.0, t);
    const j = t - 12.76, sq = j < 0 ? 0.6 * Math.sin(u * Math.PI) : -Math.exp(-j * 9) * Math.cos(j * 26); s.skala = [1 - 0.09 * sq, 1 + 0.17 * sq, 1 - 0.09 * sq];
    s.pose = P; s.t = lerp(t, 13.05, ss(12.9, 13.1, t));
    return s;
  }
  if (t < TL) {
    // sambar tempe, putar badan, siap lompat
    const w = ss(21.3, 21.42, t), a = ss(21.4, 21.6, t), b = ss(21.66, 21.8, t), c = lin(21.88, TL, t) ** 2, pt = ss(21.66, 21.92, t);
    let P = campur({ ...POSE.duduk, hr: -0.07 }, POSE.berdiri, w); P = campur(P, POSE.ambil, a); P = campur(P, { ...POSE.jongkok, hp: 0.05, e0: 0.8 }, b); P = campur(P, POSE.tolak, c);
    s.yaw = lerp(YP, -0.28, pt); s.pos = V(PB.x, MEJA_Y + 0.07 * Math.sin(lin(21.66, 21.9, t) * Math.PI), PB.z + 0.1 * pt); s.pitch = c * 0.2 + 1e-6; s.pose = P;
    const N = [[NETRAL.DL.x, 0, 0.122], [NETRAL.DR.x, 0, 0.122], [0.04, 0, -0.165], [-0.04, 0, -0.165]], dd = [[0.072, 0.372, 0.1, 1.45], DUDUK[1], DUDUK[2], DUDUK[3]];
    s.kaki = lokalKaki(N.map((n, i) => [0, 1, 2, 3].map((j) => lerp(dd[i][j] || 0, n[j] || 0, ss(21.3 + i * 0.02, 21.44 + i * 0.02, t)))));
    s.tel = 0.6; s.jaw = kunci(t, [[21.4, 0], [21.55, 0.95], [21.64, 0.32]]); s.buka = kunci(t, [[21.3, 0.4], [21.4, 1.2]]); s.pupil = [0.6, 0.72];
    const r = kunci(t, [[21.3, 0], [21.36, -0.8], [21.5, 0.4], [21.8, 0], [21.88, -1], [TL, 0.6]]); s.skala = [1 - 0.05 * r, 1 + 0.1 * r, 1 + 0.04 * r];
    return s;
  }
  if (t < TD) {
    const u = lin(TL, TD, t), dt = t - TL, T = TD - TL, vy = (4.9 * T * T - MEJA_Y) / T, q = J3(0);
    s.pos = V(lerp(PB.x, q.x, u), MEJA_Y + vy * dt - 4.9 * dt * dt, lerp(PB.z + 0.1, q.z, u)); s.yaw = lerp(-0.28, q.yaw, u); s.pitch = kunci(u, [[0, 0.2], [0.35, 0.15], [1, -0.5]]);
    s.pose = campur(campur(POSE.tolak, POSE.melayang, ss(0, 0.4, u)), POSE.mendarat, ss(0.8, 1, u));
    const f = lerp(0.12, 0.22, ss(0.3, 0.9, u)), b = lerp(-0.28, -0.08, ss(0.1, 0.8, u));
    s.kaki = lokalKaki([[0.034, 0.1 - 0.08 * u, f], [-0.034, 0.08 - 0.05 * u, f], [0.038, 0.05, b, -0.8 * (1 - u)], [-0.038, 0.04, b, -0.8 * (1 - u)]]);
    s.skala = [0.95, 0.98, 1.09]; s.tel = 0.6; s.jaw = 0.32; s.buka = 1.25; s.pupil = [0.6, 0.72];
    return s;
  }
  const v = t - TD, d = v < 0.2 ? 5 * v * v : 0.2 + 2.0 * (v - 0.2), q = J3(d), w = ss(0.05, 0.28, v), L = 0.62;
  s.pos = V(q.x, Math.abs(Math.sin((d / L) * Math.PI * 2)) * 0.022 * w, q.z); s.yaw = q.yaw; s.pitch = 0.035 * Math.sin((d / L) * Math.PI * 4) * w + 1e-6;
  const lari = lentur(J3, d, { ...POSE.berdiri, hy: 0.35, hz: 0.21, hp: 0.12, e0: 1.15, e1: 0.05, ew: 0.2 });
  s.pose = campur(POSE.mendarat, lari, w); s.kaki = campurKaki(netral(J3, d), langkah(J3, d, { L, D: 0.5, angkat: 0.08, urut: { BL: 0, DR: 0.03, BR: 0.5, DL: 0.53 } }), ss(0.03, 0.14, v));
  const r = v < 0.4 ? -Math.exp(-v * 9) * Math.cos(v * 22) : 0; s.skala = [1 - 0.06 * r, 1 + 0.16 * r, 1]; s.jaw = 0.32; s.tel = 0.05; s.buka = 0.75; s.pupil = [0.4, 0.66];
  return s;
}

// ---------------- TEMPE ----------------
export function siapkanTempe(kucing, awal) {
  // rekam posisi mulut pada saat gigit & jatuh, sehingga lintasan hanya bergantung pada t
  const miring = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05, 0.42, 0.04)), W = new THREE.Quaternion();
  const mulut = (p, q) => { p.copy(kucing.mulutP); q.copy(kucing.mulutQ).multiply(miring); };
  const p0 = V(), q0 = W.clone(); kucing.atur(kucingPada(T_JATUH)); mulut(p0, q0);
  const g = 7.2, y1 = MEJA_Y + 0.0085, vx = V().subVectors(SISA, p0).setY(0), ruas = [];
  let v = Math.sqrt(2 * g * (p0.y - y1)), tt = T_JATUH + v / g; ruas.push([T_JATUH, tt, 0]);
  for (let i = 0; i < 4; i++) { v *= i === 0 ? 0.6 : 0.5; ruas.push([tt, tt + (2 * v) / g, v]); tt += (2 * v) / g; }
  const akhir = tt, yaw = 0.5, qr = new THREE.Quaternion();
  const diam = (t, p, q) => {
    const u = lin(T_JATUH, akhir + 0.1, t); let y = y1, putar = Math.PI * 2;
    if (t < ruas[0][1]) { const d = t - T_JATUH; y = p0.y - 0.5 * g * d * d; putar = 0.45 * lin(T_JATUH, ruas[0][1], t); }
    else for (let i = 1; i < ruas.length; i++) if (t >= ruas[i][0] && t < ruas[i][1]) { const d = t - ruas[i][0], w = lin(ruas[i][0], ruas[i][1], t); y = y1 + ruas[i][2] * d - 0.5 * g * d * d; putar = i === 1 ? lerp(0.45, Math.PI * 2 - 0.35, w) : Math.PI * 2 + (i === 2 ? lerp(-0.35, 0.14, w) : i === 3 ? lerp(0.14, -0.05, w) : lerp(-0.05, 0, w)); }
    p.copy(p0).addScaledVector(vx, E.out(u)); p.y = Math.max(y, y1 + Math.abs(Math.sin(putar)) * 0.03 * (t > ruas[0][1] ? 1 : 0));
    qr.setFromEuler(new THREE.Euler(putar, yaw + u * 1.1, 0, 'YXZ')); q.copy(q0).slerp(qr, ss(T_JATUH, ruas[0][1], t));
  };
  const pd = V(), qd = W.clone();
  return (t, mesh) => {
    const p = mesh.position, q = mesh.quaternion;
    mesh.scale.setScalar(1);
    if (t < T_GIGIT) { p.copy(awal.p); q.copy(awal.q); return; }
    if (t < T_JATUH) { mulut(p, q); const w = ss(T_GIGIT, 10.62, t); if (w < 1) { pd.copy(awal.p).lerp(p, w); p.copy(pd); qd.copy(awal.q).slerp(q, w); q.copy(qd); } return; }
    if (t < T_AMBIL) { diam(t, p, q); const h = ruas.slice(0, 2).reduce((m, r) => Math.max(m, Math.exp(-(((t - r[1] - 0.012) / 0.03) ** 2))), 0); mesh.scale.set(1 + 0.12 * h, 1 - 0.3 * h, 1 + 0.12 * h); return; }
    mulut(p, q); const w = ss(T_AMBIL, 21.72, t); if (w < 1) { diam(t, pd, qd); p.lerp(pd, 1 - w); q.slerp(qd, 1 - w); }
  };
}

// ---------------- PAPAN "DIJUAL" ----------------
const PP = V(0.4, MEJA_Y, -0.17);
export function papanPada(t, g) {
  g.visible = t > 18.32;
  const p = kunci(t, [[18.32, [0.12, 0.66, -0.42]], [18.66, [0.33, 1.02, -0.3], E.out], [18.96, [PP.x, PP.y, PP.z], E.in]]);
  g.position.set(...p); g.rotation.set(0, kunci(t, [[18.3, 0.7], [18.95, 0.28]]), kunci(t, [[18.3, -0.35], [18.9, 0]]));
  const j = t - 18.96, k = j > 0 ? Math.exp(-j * 14) * Math.cos(j * 40) : 0, kb = t - 21.9, g2 = kb > 0 ? Math.exp(-kb * 3.5) * Math.sin(kb * 24) * 0.28 : 0;
  g.scale.set(1 + 0.06 * k, 1 - 0.14 * k, 1 + 0.06 * k); g.rotation.x = g2;
}

// ---------------- IBU ----------------
export function ibuPada(t) {
  const PI = Math.PI, A = 0.86;
  const putar = (a, b, c, d, e2) => kunci(t, [[a, PI], [b, A, e2 || E.s], [c, A], [d, PI]]);
  const s = {};
  // kepala mendahului dada, dada mendahului pinggul (tumpang tindih gerak)
  s.yk = putar(12.24, 12.52, 19.28, 19.72, E.balik); s.yd = putar(12.36, 12.8, 19.36, 19.86); s.yp = putar(12.46, 13.05, 19.45, 20.0); s.yr = putar(12.5, 13.15, 19.5, 20.05);
  // putaran kedua: menoleh lagi, terlambat!
  if (t > 21) { const B = 0.45; s.yk = kunci(t, [[22.0, PI], [22.24, 0.75, E.out3], [22.5, 0.75], [22.68, 0.15, E.balik], [24, -0.45]]); s.yd = kunci(t, [[22.08, PI], [22.42, B, E.s], [24, 0.05]]); s.yp = kunci(t, [[22.14, PI], [22.56, B]]); s.yr = kunci(t, [[22.18, PI], [22.66, B]]); }
  const hadap = kunci(t, [[12.45, 0], [13.1, 1], [19.4, 1], [20.0, 0], [22.12, 0], [22.6, 1]]), aduk = 1 - hadap;
  s.x = lerp(-0.2, -0.06, hadap); s.z = lerp(-0.8, -0.67, hadap);
  const fr = t * 5.1, berat = Math.sin(t * 1.7), beku = denyut(t, 11.92, 12.0, 12.45, 12.6);
  const ak = aduk * (1 - beku);
  s.x += berat * 0.012 * aduk; s.samping = berat * 0.03 * aduk; s.naik = -Math.abs(Math.sin(t * 1.7)) * 0.006 * aduk + 0.018 * Math.sin(lin(12.46, 13.05, t) * PI) + 0.018 * Math.sin(lin(19.4, 20, t) * PI) + 0.03 * Math.sin(lin(22.1, 22.5, t) * PI);
  s.angkat = [0.05 * Math.sin(lin(12.5, 12.8, t) * PI) + 0.05 * Math.sin(lin(22.15, 22.4, t) * PI), 0.05 * Math.sin(lin(12.78, 13.1, t) * PI) + 0.05 * Math.sin(lin(22.38, 22.65, t) * PI)];
  s.condong = 0.13 * aduk + hadap * 0.06; s.tunduk = lerp(0.3, 0.2, hadap); s.miring = 0.03 * Math.sin(t * 1.3) * aduk;
  s.yd += Math.sin(fr) * 0.035 * ak; s.yk += goyang(t * 0.6, 3) * 0.08 * ak;
  // mencurigai: mencondongkan badan, menyipit, memiringkan kepala
  const curiga = denyut(t, 15.1, 15.9, 17.9, 18.15), taruh = denyut(t, 18.3, 18.85, 19.02, 19.4);
  s.condong += curiga * 0.2 + taruh * 0.3; s.z += taruh * 0.03; s.miring += kunci(t, [[15.2, 0], [15.8, 0.17, E.balik], [16.35, 0.17], [16.8, -0.15], [17.9, -0.15], [18.15, 0]]); s.tunduk += curiga * 0.02 - taruh * 0.18;
  s.tunduk += 0.14 * (Math.sin((t - 18.02) * 19) * 0.5 + 0.5) * denyut(t, 18.0, 18.06, 18.3, 18.42); s.yd -= taruh * 0.62;
  // tangan
  const lok = (x, y, z, yw = s.yd) => V(s.x + Math.cos(yw) * x + Math.sin(yw) * z, y, s.z - Math.sin(yw) * x + Math.cos(yw) * z);
  const fr2 = fr, adR = V(WAJAN.x + Math.cos(fr2) * 0.075, 0.912 + Math.max(0, Math.sin(fr * 0.5)) * 0.02, WAJAN.z + Math.sin(fr2) * 0.055);
  const hR = V(0.1 + Math.cos(fr2 - 0.4) * 0.045, 1.1 + Math.sin(fr2) * 0.012, -1.125 + Math.sin(fr2 - 0.4) * 0.035);
  const kibas = denyut(t, 22.5, 22.62, 24, 25), angkatR = lok(-0.25 + 0.02 * Math.sin(t * 2), 1.18 + s.naik + kibas * (0.2 + 0.05 * Math.sin(t * 17)), 0.2 + kibas * 0.05 + 0.05 * curiga);
  s.tR = { p: hR.lerp(angkatR, hadap), kutub: V(-0.8, -0.7, -0.3) };
  const aw = adR.clone().sub(V(0.1, 1.1, -1.125)).normalize(), au = V(-0.75 + kibas * 0.6, 1, 0.12 + kibas * (0.25 + 0.35 * Math.sin(t * 17))).applyAxisAngle(V(0, 1, 0), s.yd).normalize();
  const lewat = V(-0.95, 0.05, 0.15).normalize(); s.arahSutil = hadap < 0.5 ? aw.lerp(lewat, hadap * 2) : lewat.lerp(au, hadap * 2 - 1);
  const pinggang = lok(0.215, 1.02, 0.05); s.tL = { p: pinggang, kutub: V(1, 0.1, -0.75) };
  if (t > 18 && t < 19.8) { // menaruh papan
    const p = kunci(t, [[18.32, [0.12, 0.66, -0.42]], [18.66, [0.33, 1.02, -0.3], E.out], [18.96, [PP.x, PP.y, PP.z], E.in]]), jr = V(0.42, -0.62, 0.5).normalize();
    const w = ss(18.05, 18.32, t) * (1 - ss(19.05, 19.5, t)), tg = V(p[0], p[1] + 0.112 + 0.05 * ss(19.0, 19.2, t), p[2]).addScaledVector(jr, -0.135); s.tL.p = pinggang.lerp(tg, w); s.tL.kutub = V(1, 0.1 - w * 0.6, -0.75);
    if (w > 0.02) { s.tL.jari = jr; s.tL.punggung = V(-0.3, 0.6, 0.5); }
  }
  if (kibas > 0) s.tL.p.lerp(lok(0.3, 1.2 + 0.03 * Math.sin(t * 15), 0.24), kibas), s.tL.kutub.lerp(V(1, -0.8, -0.2), kibas);
  // ekspresi
  const kd = (a) => 1 - denyut(t, a, a + 0.07, a + 0.09, a + 0.2);
  const kedip = [1.7, 4.2, 13.35, 16.9, 18.02, 23.3].reduce((m, a) => Math.min(m, kd(a)), 1);
  const kaget = denyut(t, 12.2, 12.4, 14.6, 15.2), heran = ss(22.2, 22.4, t), setuju = denyut(t, 17.95, 18.12, 19.5, 20);
  const kr = curiga * (1 - setuju);
  s.eks = {
    buka: [(0.86 + kaget * 0.4 - kr * 0.48 + heran * 0.5 - setuju * 0.2) * kedip, (0.86 + kaget * 0.4 + kr * 0.08 + heran * 0.5 - setuju * 0.2) * kedip],
    lirik: [kunci(t, [[15.9, 0], [16.05, 0.18], [16.4, 0.18], [16.55, -0.05]]) * kr, -0.1 - 0.05 * hadap],
    alis: [kaget * 0.8 - kr * 0.75 + heran + setuju * 0.35, kaget * 0.8 + kr * 0.85 + heran + setuju * 0.35], marah: kr * 0.8 - heran * 0.5 - setuju * 0.2,
    senyum: 0.25 * aduk * (1 - beku) - kr * 0.75 + setuju * 1.15 - heran * 0.4, mangap: kaget * 0.2 + heran * (0.8 + 0.15 * Math.sin(t * 15)) + setuju * 0.22, lebar: 1 - kr * 0.2 - heran * 0.25, geser: kr * 0.004,
  };
  return s;
}

// ---------------- KAMERA ----------------
// tiap bidikan: [mulai, posisi[], sasaran[], fov[], buram latar, detail bulu]
const BIDIK = [
  { a: 0, p: [[0, [2.35, 1.72, 4.35]], [3.4, [0.75, 1.45, 2.95], E.s]], l: [[0, [0.05, 1.22, -0.6]], [3.4, [-0.12, 1.12, -0.5]]], f: [[0, 40], [3.4, 37]], b: 1.4, d: 0 },
  { a: 3.4, p: [[3.4, [-0.85, 1.16, 1.05]], [5, [-0.1, 1.2, 0.98]]], l: [[3.4, [-0.5, 1.06, -0.3]], [5, [-0.02, 1.08, -0.4]]], f: [[3.4, 38]], b: 5, d: 0 },
  { a: 5, p: [[5, [1.62, 0.2, 1.28]], [6.6, [1.85, 0.23, 1.3]], [8, [1.5, 0.36, 2.15]]], l: [[5, [0.62, 0.25, 0.1]], [6.1, [0.98, 0.24, 0.12]], [6.6, [1.02, 0.24, 0.12]], [7.5, [1.42, 0.24, 0.35]], [8, [1.35, 0.3, 0.45]]], f: [[5, 36], [8, 34]], b: 5, d: 1 },
  { a: 8, p: [[8, [1.5, 0.5, 2.55]], [8.45, [1.45, 0.6, 2.55]], [9.45, [1.0, 1.15, 2.2]]], l: [[8.05, [1.3, 0.3, 0.45]], [8.42, [1.28, 0.4, 0.45]], [8.82, [1.0, 0.92, 0.2], E.s], [9.1, [0.85, 0.98, 0.05]], [9.45, [0.72, 0.99, 0.02]]], f: [[8, 35], [9.45, 32]], b: 4.5, d: 1 },
  { a: 9.45, p: [[9.45, [0.42, 1.16, 1.5]], [10.4, [0.0, 1.11, 1.3]], [11.25, [-0.04, 1.1, 1.18]], [11.6, [0.4, 1.1, 1.36], E.s], [12, [0.46, 1.1, 1.34]]], l: [[9.45, [0.45, 1.0, 0]], [10.4, [0.3, 0.97, 0]], [11.25, [0.27, 0.955, 0]], [11.55, [0.5, 1.04, 0], E.out], [12, [0.52, 1.06, 0]]], f: [[9.45, 34], [11.25, 32], [12, 33]], b: 7, d: 1 },
  { a: 12, p: [[12, [1.2, 1.62, 1.12]], [13.05, [1.02, 1.6, 0.98]]], l: [[12, [0.32, 1.17, -0.42]], [13.05, [0.26, 1.2, -0.45]]], f: [[12, 42], [13.05, 39]], b: 6, d: 1 },
  { a: 13.05, pov: 1, p: [[13.05, [0.06, 1.44, -0.86]], [15.1, [0.14, 1.4, -0.78]]], l: [[13.05, [0.7, 1.075, 0.03]], [13.95, [0.7, 1.07, 0.03]], [14.3, [0.67, 1.0, -0.01]], [15.1, [0.67, 1.0, -0.01]]], f: [[13.05, 36], [13.95, 36], [14.3, 41], [15.1, 40]], b: 6, d: 1 },
  { a: 15.1, p: [[15.1, [0.86, 1.24, -0.13]], [16.7, [0.78, 1.26, -0.17]]], l: [[15.1, [0.0, 1.4, -0.56]], [16.7, [0.05, 1.385, -0.52]]], f: [[15.1, 34], [16.7, 30]], b: 7, d: 0 },
  { a: 16.7, pov: 1, p: [[16.7, [0.44, 1.23, -0.72]], [18, [0.49, 1.21, -0.6]]], l: [[16.7, [0.71, 1.16, 0.03]], [18, [0.71, 1.165, 0.03]]], f: [[16.7, 35], [18, 34]], b: 7, d: 1 },
  { a: 18, p: [[18, [1.72, 1.3, -1.02]], [20, [1.6, 1.26, -0.98]]], l: [[18, [0.3, 1.16, -0.3]], [20, [0.38, 1.12, -0.28]]], f: [[18, 38], [20, 36]], b: 5, d: 1 },
  { a: 20, pov: 1, p: [[20, [0.42, 1.18, -0.93]], [20.85, [0.43, 1.18, -0.9]], [21.3, [0.5, 1.2, -0.66], E.out]], l: [[20, [0.575, 1.04, 0.0]], [20.85, [0.58, 1.045, 0.0]], [21.3, [0.7, 1.17, 0.03], E.out]], f: [[20, 42], [20.85, 41], [21.3, 34]], b: 7, d: 1 },
  { a: 21.3, p: [[21.3, [0.55, 1.35, 2.2]], [21.85, [0.5, 1.36, 2.4]], [22.65, [0.0, 1.5, 4.35], E.s], [24, [-0.1, 1.52, 4.75], E.out]], l: [[21.3, [0.5, 1.0, 0]], [21.85, [0.45, 0.98, 0]], [22.65, [-0.05, 0.98, 0]], [24, [-0.12, 0.98, 0]]], f: [[21.3, 38], [22.6, 40], [24, 40]], b: 2.5, d: 0 },
];
export function kameraPada(t, cam) {
  let k = BIDIK[0]; for (const b of BIDIK) if (t >= b.a - 1e-6) k = b;
  const p = kunci(t, k.p), l = kunci(t, k.l), h = 0.0035;
  cam.position.set(p[0] + goyang(t * 0.7, 1) * h, p[1] + goyang(t * 0.8, 2) * h, p[2] + goyang(t * 0.6, 3) * h);
  cam.fov = kunci(t, k.f); cam.updateProjectionMatrix(); cam.lookAt(l[0] + goyang(t * 0.9, 4) * h, l[1] + goyang(t * 0.75, 5) * h, l[2]);
  cam.updateMatrixWorld(true);
  return k;
}
