// Kucing oranye: badan organik ber-skin, bulu berlapis (shell fur), IK empat kaki, ekor lentur.
import * as THREE from 'three';
import { kapsul, elips, medan, jarak, gabung, kurang, jaring, Rangka } from './sdf.js';
import { V, ss, lerp, clamp, ik2, noise3 } from './util.js';

const C = (h) => new THREE.Color(h).toArray();
const cmix = (a, b, w) => [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)];
export const SKALA = 1.18;
const ORANYE = C('#d9812f'), TUA = C('#a3501a'), PUTIH = C('#f6ead8'), PINK = C('#d98d80');

// Pose dasar, koordinat lokal: +z depan, +y atas, tanah y=0.
// p=panggul, c=dada, h=kepala; e0/e1/ew/es = ekor (sudut pangkal, lengkung, ombak, samping)
export const POSE = {
  berdiri: { px: 0, py: 0.235, pz: -0.15, pp: 0, pyw: 0, cx: 0, cy: 0.235, cz: 0.1, cp: 0, cyw: 0, ar: 0, hx: 0, hy: 0.325, hz: 0.225, hp: 0, hyw: 0, hr: 0, e0: 0.5, e1: 0.12, ew: 0.12, es: 0, rata: 0 },
  endap: { py: 0.2, pz: -0.15, pp: 0.08, cy: 0.165, cz: 0.1, cp: -0.05, ar: -0.004, hy: 0.215, hz: 0.25, hp: 0.05, e0: -0.05, e1: 0.09, ew: 0.13 },
  jongkok: { py: 0.125, pz: -0.13, pp: -0.05, cy: 0.12, cz: 0.085, cp: 0.12, ar: 0.02, hy: 0.215, hz: 0.19, hp: 0.35, e0: -0.12, e1: 0.05, ew: 0.22, rata: 0.45 },
  tolak: { py: 0.25, pz: -0.14, pp: 0.1, cy: 0.27, cz: 0.13, cp: 0, ar: -0.012, hy: 0.33, hz: 0.27, hp: 0.05, e0: -0.35, e1: 0.02, ew: 0.05 },
  melayang: { py: 0.25, pz: -0.14, pp: -0.05, cy: 0.23, cz: 0.12, cp: 0, ar: 0.03, hy: 0.31, hz: 0.25, hp: -0.1, e0: 0.35, e1: 0.08, ew: 0.1 },
  mendarat: { py: 0.17, pz: -0.13, pp: 0, cy: 0.12, cz: 0.09, cp: -0.1, ar: 0.02, hy: 0.185, hz: 0.22, hp: 0.0, e0: 0.9, e1: 0.1, ew: 0.1, rata: 0.2 },
  jangkau: { py: 0.2, pz: -0.15, pp: 0.05, cy: 0.135, cz: 0.1, cp: -0.02, ar: 0, hy: 0.115, hz: 0.285, hp: -0.2, e0: 0.25, e1: 0.16, ew: 0.22 },
  tarik: { py: 0.15, pz: -0.17, pp: -0.05, cy: 0.155, cz: 0.07, cp: 0.12, ar: 0.02, hy: 0.185, hz: 0.245, hp: 0.12, e0: 0.55, e1: 0.05, ew: 0.05, rata: 0.25 },
  duduk: { py: 0.072, pz: -0.1, pp: 0.05, cy: 0.232, cz: 0.02, cp: -0.35, ar: -0.012, hy: 0.352, hz: 0.062, hp: 0, e0: -0.15, e1: 0.02, ew: 0.0, es: 0.33, rata: 1 },
  ambil: { py: 0.14, pz: -0.14, pp: 0, cy: 0.14, cz: 0.09, cp: -0.15, ar: 0.02, hy: 0.075, hz: 0.235, hp: -0.55, e0: 0.4, e1: 0.1, ew: 0.1, rata: 0.4 },
};
for (const k in POSE) POSE[k] = { ...POSE.berdiri, ...POSE[k] };

const Q = () => new THREE.Quaternion();
const XX = V(1, 0, 0), YY = V(0, 1, 0), ZZ = V(0, 0, 1);
const euler = (yaw, pitch, roll = 0) => Q().setFromAxisAngle(YY, yaw).multiply(Q().setFromAxisAngle(XX, -pitch)).multiply(Q().setFromAxisAngle(ZZ, roll));
const KAKI = ['DL', 'DR', 'BL', 'BR']; // depan-kiri, depan-kanan, belakang-kiri, belakang-kanan
export const NETRAL = { DL: V(0.036, 0, 0.122), DR: V(-0.036, 0, 0.122), BL: V(0.04, 0, -0.165), BR: V(-0.04, 0, -0.165) };
const NE = 9, PE = 0.036;

// Hitung semua tulang (koordinat lokal kucing) dari pose + target kaki
function sendi(P, kaki, t, rest) {
  const B = {}, J = {};
  const taruh = (n, pos, q) => { B[n] = { pos: pos.clone(), q: q.clone() }; };
  const busur = (n, dari, ke, qp) => { // orientasi ruas: putaran terpendek dari arah istirahat, relatif induk
    const d = ke.clone().sub(dari).normalize();
    if (!rest) { J['d_' + n] = d; return Q(); }
    const lokal = d.applyQuaternion(qp.clone().invert());
    return qp.clone().multiply(Q().setFromUnitVectors(rest['d_' + n], lokal));
  };
  const p = V(P.px, P.py, P.pz), c = V(P.cx, P.cy, P.cz);
  const miring = Math.atan2(c.y - p.y, Math.hypot(c.z - p.z, c.x - p.x));
  const qp = euler(P.pyw, miring + P.pp), qc = euler(P.cyw, miring + P.cp);
  const m = p.clone().add(c).multiplyScalar(0.5).add(V(0, P.ar, 0));
  taruh('panggul', p, qp); taruh('perut', m, qp.clone().slerp(qc, 0.5)); taruh('dada', c, qc);
  const h = V(P.hx, P.hy, P.hz), qh = euler(P.hyw, P.hp, P.hr);
  const l = c.clone().add(V(0, 0.018, 0.045).applyQuaternion(qc));
  taruh('leher', l, busur('leher', l, h, qc)); taruh('kepala', h, qh);
  J.leher = l;
  for (const k of KAKI) {
    const s = k[1] === 'L' ? 1 : -1, tk = kaki[k];
    if (k[0] === 'D') {
      const A = c.clone().add(V(s * 0.036, -0.02, 0.012).applyQuaternion(qc));
      const qt = euler(tk.yaw || 0, tk.pitch || 0);
      const W = tk.pos.clone().add(V(0, 0.032, -0.012).applyQuaternion(qt));
      const r = ik2(A, W, 0.1, 0.098, V(0, 0, -1).applyQuaternion(qc));
      taruh(k + '1', A, busur(k + '1', A, r.J, qc)); taruh(k + '2', r.J, busur(k + '2', r.J, r.T, qc)); taruh(k + '3', r.T, qt);
      J[k] = [A, r.J, r.T];
    } else {
      const A = p.clone().add(V(s * 0.04, -0.012, -0.005).applyQuaternion(qp));
      const qt = euler(tk.yaw || 0, tk.pitch || 0), a = P.rata * 1.05 + (tk.tumit || 0);
      const H = tk.pos.clone().add(V(0, 0.062 * Math.cos(a) - 0.0 + 0.012 * Math.sin(a), -0.03 - 0.045 * Math.sin(a)).applyQuaternion(qt));
      const r = ik2(A, H, 0.098, 0.1, V(s * 0.25, 0.1, 1).applyQuaternion(qt));
      const bola = tk.pos.clone().add(V(0, 0.014, 0).applyQuaternion(qt)).add(r.T).sub(H);
      taruh(k + '1', A, busur(k + '1', A, r.J, qp)); taruh(k + '2', r.J, busur(k + '2', r.J, r.T, qp));
      taruh(k + '3', r.T, busur(k + '3', r.T, bola, qt)); taruh(k + '4', bola, qt);
      J[k] = [A, r.J, r.T, bola];
    }
  }
  let e = p.clone().add(V(0, 0.022, -0.055).applyQuaternion(qp)), a = P.e0;
  J.ekor = [e];
  for (let i = 0; i < NE; i++) {
    const w = (i + 1) / NE, om = rest ? 1 : 0;
    const sud = (a + Math.sin(t * 4.2 - i * 0.55) * P.ew * w * 1.6) * om, yw = (P.pyw * 0.7 + P.es * i * 0.9 + Math.sin(t * 2.9 - i * 0.62) * P.ew * w * 3.2) * om;
    const d = V(-Math.sin(yw) * Math.cos(sud), Math.sin(sud), -Math.cos(yw) * Math.cos(sud));
    const n = e.clone().addScaledVector(d, PE);
    if (rest && !P.bebas) { n.y = Math.max(n.y, 0.016); }
    const dd = n.clone().sub(e).normalize();
    taruh('e' + i, e, Q().setFromUnitVectors(V(0, 0, -1), dd));
    e = n; J.ekor.push(e); a += P.e1;
  }
  return { B, J };
}

// ---------- Medan kepala (koordinat lokal kepala) ----------
const MATA = V(0.0258, 0.008, 0.0315), RM = 0.0168;
const kepPrim = (T) => [
  elips([0, 0.006, -0.004], [0.053, 0.047, 0.051], T), elips([0.026, -0.013, 0.011], [0.03, 0.026, 0.029], T, 0.02), elips([-0.026, -0.013, 0.011], [0.03, 0.026, 0.029], T, 0.02),
  kapsul([0, 0.012, 0.036], [0, -0.007, 0.052], 0.0125, 0.0085, T, 0.016),
  elips([0.0105, -0.0185, 0.046], [0.0155, 0.0115, 0.0145], T, 0.008), elips([-0.0105, -0.0185, 0.046], [0.0155, 0.0115, 0.0145], T, 0.006),
  elips([0, -0.03, 0.034], [0.0135, 0.0085, 0.0155], T, 0.006),
];
const telPrim = (s) => ({ a: [s * 0.0315, 0.034, -0.006], b: [s * 0.047, 0.1, -0.012] });
function telinga(s, x, y, z) {
  const e = telPrim(s), k = 2.6, za = -0.008;
  const sk = (dz) => (z - za - dz + s * (x - s * 0.036) * 0.35) * k;
  const luar = jarak({ j: 0, a: [e.a[0], e.a[1], 0], b: [e.b[0], e.b[1], 0], ra: 0.025, rb: 0.002 }, x, y, sk(0));
  const dalam = jarak({ j: 0, a: [e.a[0], e.a[1] + 0.002, 0], b: [e.b[0], e.b[1] - 0.008, 0], ra: 0.0195, rb: 0.001 }, x, y, sk(0.0075));
  return kurang(luar, dalam, 0.003) * 0.6;
}
function cekungTelinga(s, x, y, z) { const e = telPrim(s); return jarak({ j: 0, a: [e.a[0], e.a[1] + 0.002, 0], b: [e.b[0], e.b[1] - 0.008, 0], ra: 0.0195, rb: 0.001 }, x, y, (z + 0.0155 + s * (x - s * 0.036) * 0.35) * 2.6 - 0.0195 + 0.0195); }

function matBulu(uH, sisir, jumlah) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, envMapIntensity: 0.9, alphaToCoverage: uH > 0 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uH = { value: uH }; s.uniforms.uS = { value: sisir };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float bulu; uniform float uH; uniform vec3 uS; varying vec3 vR; varying float vB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position; vB = bulu; transformed += normal * bulu * uH + uS * bulu * uH * uH;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uH; varying vec3 vR; varying float vB;
float acak3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 g = vR * 620.0; vec3 sel = floor(g); float rn = acak3(sel + 200.0);
float rk = acak3(floor(vR * vec3(150.0)) + 90.0);
if (uH > 0.0) { if (vB < 0.0006) discard; float d = length(fract(g) - 0.5);
 float af = clamp((rn - uH * 0.82) * 5.0 + 0.55, 0., 1.) * clamp((0.8 - uH * 0.42 - d) * 4.5 + 0.5, 0., 1.); if (af < 0.12) discard; diffuseColor.a = af; }
diffuseColor.rgb *= mix(0.62, 1.12, uH) * (0.84 + 0.3 * rn) * (0.93 + 0.14 * rk);`);
  };
  m.customProgramCacheKey = () => 'bulu';
  return m;
}

function matMata() {
  const u = { uP: { value: new THREE.Vector2(0.3, 0.6) } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.3 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uP = u.uP;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = normalize(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; uniform vec2 uP;')
      .replace('#include <color_fragment>', `#include <color_fragment>
float r = length(vM.xy); float a = atan(vM.y, vM.x);
float garis = .5 + .5 * sin(a * 46. + sin(a * 17.) * 2.);
vec3 ir = mix(vec3(.78,.5,.06), vec3(.36,.52,.1), smoothstep(.25,.8,r)); ir *= .72 + .4 * garis * smoothstep(.2,.7,r);
ir = mix(ir, vec3(.05,.03,.01), smoothstep(.80,.92,r));
float pu = length(vM.xy / uP); ir = mix(vec3(.004), ir, smoothstep(.93,1.05,pu));
diffuseColor.rgb = vM.z > 0. ? ir : vec3(.05,.03,.01);`);
  };
  return { m, u };
}

export class Kucing {
  constructor(lapis = 7) {
    const r0 = sendi(POSE.berdiri, Object.fromEntries(KAKI.map((k) => [k, { pos: NETRAL[k] }])), 0, null);
    this.rest = r0.J;
    const ist = {};
    for (const n in r0.B) ist[n] = r0.B[n].pos;
    const H = ist.kepala, A = (v) => v.toArray();
    this.telBasis = { L: V(0.0315, 0.03, -0.008), R: V(-0.0315, 0.03, -0.008) };
    ist.telL = H.clone().add(this.telBasis.L); ist.telR = H.clone().add(this.telBasis.R);
    this.rangka = new Rangka(ist);
    this.ist = ist;
    this.grup = new THREE.Group();
    this.grup.add(this.rangka.akar);

    // --- badan ---
    const J = r0.J, pr = [
      kapsul([0, 0.232, 0.1], [0, 0.23, 0.03], 0.057, 0.06, 'dada', 0.03), kapsul([0, 0.23, 0.02], [0, 0.23, -0.07], 0.06, 0.056, 'perut', 0.03),
      kapsul([0, 0.232, -0.08], [0, 0.235, -0.165], 0.055, 0.05, 'panggul', 0.03), elips([0, 0.2, -0.03], [0.05, 0.045, 0.09], 'perut', 0.03),
      kapsul(A(J.leher), [0, 0.312, 0.205], 0.05, 0.042, 'leher', 0.035),
    ];
    for (const k of KAKI) {
      const j = J[k].map(A), f = k[0] === 'D';
      if (f) {
        const b = NETRAL[k];
        pr.push(kapsul(j[0], j[1], 0.034, 0.021, k + '1', 0.018), kapsul(j[1], j[2], 0.02, 0.0145, k + '2', 0.012), elips([b.x, 0.013, b.z + 0.004], [0.0185, 0.0135, 0.024], k + '3', 0.01));
        for (const x of [-0.0095, 0, 0.0095]) pr.push(elips([b.x + x, 0.0095, b.z + 0.021 - Math.abs(x) * 0.4], [0.0065, 0.009, 0.0085], k + '3', 0.0035));
      } else {
        const b = NETRAL[k];
        pr.push(kapsul(j[0], j[1], 0.043, 0.027, k + '1', 0.02), kapsul(j[1], j[2], 0.024, 0.0145, k + '2', 0.012), kapsul(j[2], j[3], 0.0135, 0.0125, k + '3', 0.01), elips([b.x, 0.0125, b.z + 0.008], [0.018, 0.013, 0.025], k + '4', 0.01));
        for (const x of [-0.0095, 0, 0.0095]) pr.push(elips([b.x + x, 0.0095, b.z + 0.026 - Math.abs(x) * 0.4], [0.0065, 0.009, 0.0085], k + '4', 0.0035));
      }
    }
    for (let i = 0; i < NE; i++) pr.push(kapsul(A(J.ekor[i]), A(J.ekor[i + 1]), lerp(0.0165, 0.012, i / NE), lerp(0.0165, 0.012, (i + 1) / NE), 'e' + i, i ? 0.004 : 0.03));
    const ekor0 = J.ekor[0].z;
    const loreng = (x, y, z) => {
      const n = noise3(x * 22 + 9, y * 22 + 9, z * 22 + 9) - 0.5;
      return ss(0.1, 0.65, Math.sin(z * 118 + n * 5 + Math.abs(x) * 26 + (0.25 - y) * 10));
    };
    const warnaBadan = (x, y, z, nx, ny) => {
      const n = noise3(x * 45 + 5, y * 45 + 5, z * 45 + 5);
      if (z < ekor0 - 0.005) { const c = cmix(ORANYE, TUA, ss(-0.1, 0.5, Math.sin(z * 150)) * 0.8); return cmix(c, PUTIH, ss(ekor0 - 0.275, ekor0 - 0.3, z)); }
      const kaki = y < 0.165;
      let g = kaki ? ss(0.2, 0.7, Math.sin(y * 170 + n * 2.5)) * 0.6 : loreng(x, y, z) * 0.85;
      g = Math.max(g, ss(0.275, 0.29, y) * ss(0.014, 0.004, Math.abs(x)) * 0.8 * (z < 0.12 ? 1 : 0));
      let c = cmix(ORANYE, TUA, g); c = cmix(c, [c[0] * 1.2, c[1] * 1.15, c[2]], n * 0.6);
      const perut = ss(-0.35, -0.8, ny) * ss(0.13, 0.16, y), dada = ss(0.12, 0.16, z + n * 0.02) * ss(0.045, 0.02, Math.abs(x)) * ss(0.3, 0.25, y);
      const kaus = ss(0.052, 0.034, y + (n - 0.5) * 0.02);
      return cmix(c, PUTIH, Math.max(perut, dada * 0.95, kaus));
    };
    const buluBadan = (x, y, z) => (z < ekor0 - 0.01 ? 0.013 : lerp(0.0035, 0.0115, ss(0.03, 0.17, y)));
    const gb = jaring({ f: medan(pr), min: [-0.1, -0.012, -0.58], max: [0.1, 0.38, 0.27], res: 0.0082, warna: warnaBadan, kulit: { prims: pr, indeks: this.rangka.indeks, s: 0.011 }, ekstra: { bulu: buluBadan } });

    // --- kepala ---
    const kp = kepPrim('kepala'), fk = medan(kp);
    const fKep = (x, y, z) => {
      let d = gabung(fk(x, y, z), Math.min(telinga(1, x, y, z), telinga(-1, x, y, z)), 0.009);
      d = kurang(d, Math.hypot(Math.abs(x) - MATA.x, y - MATA.y, z - MATA.z) - RM * 1.02, 0.004);
      return d;
    };
    this.fKep = fKep;
    const warnaKep = (X, Y, Z, nx, ny, nz) => {
      const x = X - H.x, y = Y - H.y, z = Z - H.z, n = noise3(x * 60 + 5, y * 60 + 5, z * 60 + 5), ax = Math.abs(x);
      if (y > 0.05 && nz > 0.1) { const w = ss(0.003, -0.001, cekungTelinga(Math.sign(x), x, y, z - 0.0152)); return cmix(cmix(ORANYE, TUA, 0.35), cmix(PINK, PUTIH, 0.15 + n * 0.3), w); }
      let g = 0;
      if (y > 0.018 && z > -0.02) g = ss(0.25, 0.75, Math.cos(x * 400 + Math.sin(y * 60) * 0.6)) * ss(0.018, 0.03, y) * 0.9; // huruf M di dahi
      if (z <= -0.02) g = ss(0.2, 0.7, Math.sin(z * 190 + n * 3)) * 0.8;
      if (ax > 0.034 && y < 0.012) g = Math.max(g, ss(0.35, 0.8, Math.sin(y * 330 + ax * 160 + 1.2)) * 0.75);
      const c = cmix(ORANYE, TUA, g);
      const mon = ss(1.05, 0.8, Math.hypot(x / 0.029, (y + 0.026) / 0.021) + (n - 0.5) * 0.25) * ss(0.012, 0.03, z);
      const blaze = ss(0.0065, 0.0035, ax + (n - 0.5) * 0.003) * ss(0.03, 0.02, y) * ss(0.03, 0.04, z);
      const dagu = ss(-0.022, -0.034, y) * ss(-0.01, 0.01, z);
      const dm = Math.hypot(ax - MATA.x, y - MATA.y, z - MATA.z);
      let o = cmix(c, PUTIH, Math.max(mon, blaze * 0.85, dagu));
      o = cmix(o, PUTIH, ss(0.0255, 0.021, dm) * 0.55 * (y < MATA.y + 0.004 ? 1 : 0.4));
      return cmix(o, C('#3a2013'), ss(0.0192, 0.0176, dm) * 0.9);
    };
    const buluKep = (X, Y, Z) => {
      const x = X - H.x, y = Y - H.y, z = Z - H.z, ax = Math.abs(x), dm = Math.hypot(ax - MATA.x, y - MATA.y, z - MATA.z);
      let p = lerp(0.0035, 0.0105, ss(0.03, -0.01, z)); p = lerp(p, 0.0125, ss(0.03, 0.05, ax) * ss(0.02, -0.01, y));
      p = lerp(p, 0.0022, ss(0.045, 0.06, y)); p *= ss(0.0185, 0.026, dm);
      return p * ss(0.008, 0.014, Math.hypot(x, y + 0.008, z - 0.061)) + 0.0003;
    };
    const kulKep = [...kp.map((p) => (p.j === 0 ? { ...p, a: [p.a[0] + H.x, p.a[1] + H.y, p.a[2] + H.z], b: [p.b[0] + H.x, p.b[1] + H.y, p.b[2] + H.z] } : { ...p, c: [p.c[0] + H.x, p.c[1] + H.y, p.c[2] + H.z] }))];
    for (const s of [1, -1]) { const e = telPrim(s); kulKep.push(kapsul([e.a[0] + H.x, e.a[1] + H.y + 0.014, e.a[2] + H.z], [e.b[0] + H.x, e.b[1] + H.y, e.b[2] + H.z], 0.02, 0.008, s > 0 ? 'telL' : 'telR')); }
    const gk = jaring({ f: (x, y, z) => fKep(x - H.x, y - H.y, z - H.z), min: [H.x - 0.075, H.y - 0.06, H.z - 0.075], max: [H.x + 0.075, H.y + 0.115, H.z + 0.08], res: 0.0039, warna: warnaKep, kulit: { prims: kulKep, indeks: this.rangka.indeks, s: 0.004 }, ekstra: { bulu: buluKep } });

    this.lapis = [];
    for (let i = 0; i <= lapis; i++) {
      const h = i / lapis;
      const a = this.rangka.kulit(gb, matBulu(h, V(0, -0.35, -0.85), lapis)), b = this.rangka.kulit(gk, matBulu(h, V(0, -0.25, -0.6), lapis));
      if (i) { a.castShadow = b.castShadow = false; }
      this.lapis.push([a, b]);
    }

    // --- wajah kaku menempel di kepala ---
    this.wajah = new THREE.Group(); this.wajah.matrixAutoUpdate = false; this.grup.add(this.wajah);
    const maju = (x, y, off = 0) => { let z = 0.09; while (z > -0.02 && fk(x, y, z) > off) z -= 0.0004; return z; };
    const { m: mm, u } = matMata(); this.uMata = u;
    const gel = new THREE.MeshStandardMaterial({ color: '#2a130c', roughness: 0.6 });
    this.mata = [1, -1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * MATA.x, MATA.y, MATA.z); g.rotation.y = s * 0.2; this.wajah.add(g);
      const bola = new THREE.Mesh(new THREE.SphereGeometry(RM, 40, 28), mm); g.add(bola);
      const kil = new THREE.Mesh(new THREE.SphereGeometry(0.0019, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff6e6' })); kil.position.set(-0.0055, 0.0065, RM * 0.88); g.add(kil);
      const kel = new THREE.MeshStandardMaterial({ color: '#c06f28', roughness: 0.9 });
      const atas = new THREE.Mesh(new THREE.SphereGeometry(RM * 1.045, 32, 14, 0, 6.2832, 0, Math.PI / 2), kel), bawah = new THREE.Mesh(new THREE.SphereGeometry(RM * 1.04, 32, 14, 0, 6.2832, Math.PI / 2, Math.PI / 2), kel);
      const tepi = new THREE.TorusGeometry(RM * 1.045, 0.0007, 6, 40); tepi.rotateX(Math.PI / 2);
      atas.add(new THREE.Mesh(tepi, gel)); bawah.add(new THREE.Mesh(tepi, gel));
      g.add(atas, bawah);
      return { g, bola, atas, bawah, s };
    });
    const hid = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#cf7f78', roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 }));
    hid.scale.set(0.0074, 0.0052, 0.0045); hid.position.set(0, -0.0068, maju(0, -0.0068) - 0.0008); this.wajah.add(hid);
    const garis = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, maju(x, y) + 0.0002))), 24, r, 6), gel);
    this.wajah.add(garis([[0, -0.0115], [0, -0.0155], [0, -0.0195]], 0.0007));
    for (const s of [1, -1]) this.wajah.add(garis([[0, -0.0195], [s * 0.004, -0.0238], [s * 0.011, -0.0262], [s * 0.018, -0.0245], [s * 0.0225, -0.0195]], 0.00075));
    // rongga mulut + rahang bawah
    this.rongga = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: '#5a1d1c', roughness: 0.5 }));
    this.rongga.position.set(0, -0.0285, 0.042); this.wajah.add(this.rongga);
    this.rahang = new THREE.Group(); this.rahang.position.set(0, -0.025, 0.012); this.wajah.add(this.rahang);
    const dagu = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#e2c9a6', roughness: 0.95 }));
    dagu.scale.set(0.013, 0.0065, 0.016); dagu.position.set(0, -0.0085, 0.025); this.rahang.add(dagu);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: '#d77a78', roughness: 0.4 }));
    lid.scale.set(0.0085, 0.0025, 0.013); lid.position.set(0, -0.0018, 0.027); this.rahang.add(lid);
    // kumis
    const mk = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.5, emissive: '#6b6257', emissiveIntensity: 0.5 });
    this.kumis = [1, -1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.014, -0.0175, 0.053); this.wajah.add(g);
      for (let i = 0; i < 5; i++) {
        const y = (i - 2) * 0.0024, k = 0.078 - Math.abs(i - 2) * 0.006, c = new THREE.QuadraticBezierCurve3(V(0, y, 0), V(s * k * 0.5, y * 3 + 0.007, 0.004), V(s * k, y * 7 - 0.004, -0.018));
        const tb = new THREE.TubeGeometry(c, 14, 0.00055, 5), p = tb.attributes.position;
        for (let q = 0; q <= 14; q++) { const pt = c.getPoint(q / 14), w = 1.25 - q / 14; for (let r = 0; r <= 5; r++) { const o = q * 6 + r; p.setXYZ(o, lerp(pt.x, p.getX(o), w), lerp(pt.y, p.getY(o), w), lerp(pt.z, p.getZ(o), w)); } }
        g.add(new THREE.Mesh(tb, mk));
      }
      return g;
    });
    for (const s of [1, -1]) for (let i = 0; i < 2; i++) {
      const c = new THREE.QuadraticBezierCurve3(V(s * (0.02 + i * 0.005), 0.027, 0.04), V(s * (0.026 + i * 0.008), 0.045, 0.045), V(s * (0.036 + i * 0.01), 0.058, 0.036));
      this.wajah.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.0004, 4), mk));
    }
    // keringat komedi
    this.keringat = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1, envMapIntensity: 2 }));
    this.wajah.add(this.keringat);
    this.maju = maju;
    this.wajah.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
    this.M = new THREE.Matrix4(); this.mulut = new THREE.Matrix4();
  }

  /* s: { pos, yaw, pitch, roll, skala:[x,y,z], pose, kaki:{DL:{pos(dunia),pitch}|{lokal}} , t, tel, buka, pupil:[x,y], lirik:[x,y], jaw, keringat, kumis } */
  atur(s) {
    const S = s.skala || [1, 1, 1], poros = 0.15 * SKALA;
    const M = this.M.compose(V(s.pos.x, s.pos.y + poros * (s.pitch ? 1 : 0), s.pos.z), euler(s.yaw, s.pitch || 0, s.roll || 0), V(S[0] * SKALA, S[1] * SKALA, S[2] * SKALA));
    if (s.pitch) M.multiply(new THREE.Matrix4().makeTranslation(0, -0.15, 0));
    const inv = M.clone().invert(), kaki = {};
    for (const k of KAKI) {
      const f = s.kaki[k];
      const w = f.w === undefined ? (f.pos ? 1 : 0) : f.w; // 1 = target dunia, 0 = lokal
      const d = f.pos ? f.pos.clone().applyMatrix4(inv) : null;
      kaki[k] = { pos: d && w > 0 ? (f.lokal ? f.lokal.clone().lerp(d, w) : d) : f.lokal.clone(), pitch: f.pitch || 0, tumit: f.tumit || 0, yaw: f.yaw === undefined ? 0 : (f.yaw - s.yaw) * w };
    }
    const { B } = sendi(s.pose, kaki, s.t, this.rest), m = new THREE.Matrix4(), satu = V(1, 1, 1);
    const pasang = (n, pos, q) => { const o = M.clone().multiply(m.compose(pos, q, satu)); this.rangka.set(n, o); return o; };
    for (const n in B) pasang(n, B[n].pos, B[n].q);
    const hm = m.compose(B.kepala.pos, B.kepala.q, satu).clone(), hw = M.clone().multiply(hm);
    for (const d of ['L', 'R']) {
      const sg = d === 'L' ? 1 : -1, r = s.tel || 0, tw = s.telTwitch || 0;
      const q = Q().setFromEuler(new THREE.Euler(-0.75 * r, sg * 0.5 * r, sg * (-0.95 * r - (sg > 0 ? tw : 0))));
      this.rangka.set('tel' + d, hw.clone().multiply(new THREE.Matrix4().compose(this.telBasis[d], q, satu)));
    }
    this.wajah.matrix.copy(hw); this.wajah.matrixWorldNeedsUpdate = true;
    const jaw = s.jaw || 0;
    this.rahang.rotation.x = jaw * 0.62; this.rahang.visible = this.rongga.visible = jaw > 0.01;
    this.rongga.scale.set(0.0125, 0.003 + 0.007 * jaw, 0.0145);
    const bk = s.buka === undefined ? 1 : s.buka, lir = s.lirik || [0, 0];
    this.uMata.uP.value.set(s.pupil ? s.pupil[0] : 0.28, s.pupil ? s.pupil[1] : 0.62);
    for (const e of this.mata) {
      e.bola.rotation.set(-lir[1], lir[0], 0);
      const b = Array.isArray(bk) ? bk[e.s > 0 ? 0 : 1] : bk;
      e.atas.rotation.x = lerp(0.34, -0.95, clamp(b)) - Math.max(0, b - 1) * 0.5; e.bawah.rotation.x = lerp(-0.3, 0.85, clamp(b)) + Math.max(0, b - 1) * 0.3;
    }
    for (const [i, g] of this.kumis.entries()) g.rotation.set(0, (i ? -1 : 1) * (s.kumis || 0) * 0.4, Math.sin(s.t * 9) * 0.02 * (i ? -1 : 1));
    const kr = s.keringat;
    this.keringat.visible = kr !== undefined && kr > 0 && kr < 1;
    if (this.keringat.visible) { const x = 0.034 + kr * 0.012, y = 0.04 - kr * 0.055; this.keringat.position.set(x, y, this.maju(x, y) + 0.008); this.keringat.scale.set(0.8, 1 + kr * 0.6, 0.8); }
    this.kepalaM = hw;
    // posisi mulut (untuk tempe), tanpa skala
    const pm = V(0, -0.0255, 0.066).applyMatrix4(hw), qm = Q().setFromRotationMatrix(new THREE.Matrix4().extractRotation(hw));
    this.mulutP = pm; this.mulutQ = qm;
  }
  detail(n) { for (let i = 1; i < this.lapis.length; i++) { const v = n >= this.lapis.length - 1 || i % 3 === 0; this.lapis[i][0].visible = this.lapis[i][1].visible = v; } }
}

// Gait: posisi keempat kaki (dunia) hanya sebagai fungsi jarak tempuh s, sehingga telapak tidak meluncur.
export function langkah(jalur, s, { L = 0.36, D = 0.66, angkat = 0.045, y = 0, urut = { BL: 0, DL: 0.28, BR: 0.5, DR: 0.78 }, sempit = 1 } = {}) {
  const o = {};
  for (const k of KAKI) {
    const f = s / L + urut[k], n = Math.floor(f), w = f - n, z = NETRAL[k].z * SKALA, x = NETRAL[k].x * SKALA * sempit;
    const pijak = (i) => (i - urut[k]) * L + (D * L) / 2;
    let sp = pijak(n), h = 0, pitch = 0;
    if (w > D) { const u = (w - D) / (1 - D), e = u * u * (3 - 2 * u); sp = lerp(sp, pijak(n + 1), e); h = Math.sin(u * Math.PI) * angkat; pitch = -Math.sin(u * Math.PI) * 0.7 * (1 - u) ; }
    const q = jalur(sp + z);
    o[k] = { pos: V(q.x + Math.cos(q.yaw) * x, y + h, q.z - Math.sin(q.yaw) * x), pitch, yaw: q.yaw };
  }
  return o;
}
// Jalur dari titik-titik xz -> fungsi s -> {x,z,yaw}, lurus di luar ujungnya
export function buatJalur(titik) {
  const c = new THREE.CatmullRomCurve3(titik.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), N = 240, p = c.getSpacedPoints(N), T = c.getLength();
  const f = (s) => {
    const u = (s / T) * N, i = clamp(Math.floor(u), 0, N - 1), a = p[i], b = p[i + 1], w = u - i;
    return { x: a.x + (b.x - a.x) * w, z: a.z + (b.z - a.z) * w };
  };
  const g = (s) => { const q = f(s), a = f(s - 0.03), b = f(s + 0.03); return { ...q, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; };
  g.panjang = T;
  return g;
}
