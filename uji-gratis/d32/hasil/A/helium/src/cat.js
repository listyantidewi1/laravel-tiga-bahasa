// Kucing oranye belang ("Oren") dengan artikulasi lengkap:
// kepala, telinga, mata dengan pupil celah yang melebar saat kaget, kelopak mata,
// rahang terbuka, pipi menggembung lucu, kumis, 4 kaki melangkah bergantian, dan ekor lentur 7 segmen.
import * as THREE from 'three';
import { createCatFurTexture } from './textures.js';
import { clamp, lerp } from './math.js';

export function createOrangeCat() {
  const furTex = createCatFurTexture();

  const orangeMat = new THREE.MeshStandardMaterial({
    map: furTex,
    roughness: 0.82,
    metalness: 0.02,
  });
  const orangeSolidMat = new THREE.MeshStandardMaterial({
    color: '#e5832c',
    roughness: 0.82,
    metalness: 0.02,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: '#f5e4c8',
    roughness: 0.84,
    metalness: 0.01,
  });
  const pinkMat = new THREE.MeshStandardMaterial({
    color: '#e58e88',
    roughness: 0.62,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: '#a34712',
    roughness: 0.86,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#181412',
    roughness: 0.35,
  });
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: '#f4f0dc',
    roughness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: '#d4a31e',
    roughness: 0.18,
    emissive: '#3e2902',
    emissiveIntensity: 0.18,
  });
  const whiskerMat = new THREE.MeshStandardMaterial({
    color: '#f5ede0',
    roughness: 0.5,
  });

  // Root berada tepat di permukaan tumpuan (y = 0 atau y = TABLE_Y)
  const root = new THREE.Group();
  const squashGroup = new THREE.Group();
  root.add(squashGroup);

  // Body pivot sekitar tinggi pinggul/bahu kucing (~0.21m saat berdiri)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.21, 0);
  squashGroup.add(bodyGroup);

  // Badan utama (oval lembut + dada + punggung)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.108, 22, 18), orangeMat);
  torso.scale.set(0.92, 0.92, 1.85);
  torso.position.set(0, 0.0, -0.02);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Dada depan putih krem lembut
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.084, 18, 14), creamMat);
  chest.scale.set(0.95, 1.05, 0.86);
  chest.position.set(0, -0.008, 0.145);
  chest.castShadow = true;
  bodyGroup.add(chest);

  // Perut krem tipis di bagian bawah
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 12), creamMat);
  belly.scale.set(0.88, 0.62, 1.5);
  belly.position.set(0, -0.052, 0.01);
  bodyGroup.add(belly);

  // Pinggul belakang bulat montok
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.104, 18, 14), orangeMat);
  rump.scale.set(1.0, 0.98, 1.08);
  rump.position.set(0, 0.006, -0.155);
  rump.castShadow = true;
  bodyGroup.add(rump);

  // Pita belang tabby di punggung untuk ketegasan siluet
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.095 - i * 0.004, 0.01, 6, 16, Math.PI * 0.85), stripeMat);
    band.rotation.z = Math.PI * 0.075;
    band.position.set(0, 0.005, 0.06 - i * 0.068);
    band.scale.set(0.98, 0.95, 0.6);
    bodyGroup.add(band);
  }

  // === LEHER & KEPALA ===
  const neck = new THREE.Group();
  neck.position.set(0, 0.048, 0.145);
  bodyGroup.add(neck);

  // Bulu leher lembut penyambung dada-kepala agar tidak tampak patahan/celah
  const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), orangeSolidMat);
  ruff.scale.set(1.06, 0.92, 1.0);
  ruff.position.set(0, 0.008, 0.008);
  neck.add(ruff);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.092, 16), orangeSolidMat);
  neckMesh.rotation.x = 0.28;
  neckMesh.position.set(0, 0.032, 0.018);
  neck.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.072, 0.042);
  neck.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.092, 22, 18), orangeMat);
  skull.scale.set(1.08, 0.96, 1.04);
  skull.castShadow = true;
  skull.receiveShadow = true;
  headGroup.add(skull);

  // Tanda huruf "M" tabby khas dahi kucing oranye
  for (const s of [-1, 1]) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.036, 0.012), stripeMat);
    mark.position.set(s * 0.018, 0.058, 0.078);
    mark.rotation.z = -s * 0.35;
    mark.rotation.x = -0.35;
    headGroup.add(mark);
  }

  // Pipi gembul kiri-kanan (bisa menggembung saat pipi penuh tempe di akhir!)
  const cheeks = [];
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), creamMat);
    cheek.position.set(s * 0.058, -0.024, 0.058);
    cheek.scale.set(0.95, 0.78, 0.85);
    headGroup.add(cheek);
    cheeks.push(cheek);
  }

  // Bantalan moncong krem (whisker pads)
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), creamMat);
    pad.position.set(s * 0.022, -0.026, 0.088);
    pad.scale.set(1.05, 0.85, 0.95);
    headGroup.add(pad);
  }

  // Hidung segitiga merah muda
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.015, 3), pinkMat);
  nose.rotation.x = Math.PI * 0.56;
  nose.rotation.z = Math.PI;
  nose.position.set(0, -0.008, 0.112);
  headGroup.add(nose);

  // Rahang bawah yang bisa membuka (untuk menggigit & menjatuhkan tempe!)
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.036, 0.068);
  headGroup.add(jawGroup);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), creamMat);
  chin.scale.set(1.15, 0.62, 1.15);
  chin.position.set(0, -0.008, 0.016);
  jawGroup.add(chin);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), pinkMat);
  tongue.scale.set(1.0, 0.35, 1.25);
  tongue.position.set(0, 0.004, 0.02);
  jawGroup.add(tongue);

  // Titik tempel tempe di dalam mulut kucing
  const mouthAnchor = new THREE.Object3D();
  mouthAnchor.position.set(0, -0.028, 0.132);
  headGroup.add(mouthAnchor);

  // Potongan remah tempe krispi yang mengintip lucu dari pipi gembung di adegan akhir
  const peekingCrumb = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.022, 0.046),
    new THREE.MeshStandardMaterial({ color: '#d89228', roughness: 0.7 })
  );
  peekingCrumb.position.set(0.048, -0.030, 0.112);
  peekingCrumb.rotation.set(0.12, 0.35, -0.22);
  peekingCrumb.visible = false;
  headGroup.add(peekingCrumb);

  // Mata besar ekspresif + pupil celah + kelopak atas + kilap kornea
  const eyes = [];
  for (const s of [-1, 1]) {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(s * 0.042, 0.018, 0.078);
    eyePivot.rotation.y = s * 0.22;
    headGroup.add(eyePivot);

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 14), scleraMat);
    eyePivot.add(ball);

    const irisGroup = new THREE.Group();
    irisGroup.position.set(0, 0, 0.012);
    eyePivot.add(irisGroup);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0185, 16), irisMat);
    iris.position.set(0, 0, 0.0125);
    irisGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.011, 14), darkMat);
    pupil.scale.set(0.45, 1.15, 1);
    pupil.position.set(0, 0, 0.0135);
    irisGroup.add(pupil);

    // Kilap cahaya di mata (catchlight)
    const catchlight = new THREE.Mesh(
      new THREE.CircleGeometry(0.0046, 10),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    catchlight.position.set(-0.005, 0.006, 0.0145);
    irisGroup.add(catchlight);

    // Kelopak atas untuk kedip / menyipit licik
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      orangeSolidMat
    );
    lid.rotation.x = -Math.PI * 0.42;
    eyePivot.add(lid);

    eyes.push({ eyePivot, irisGroup, pupil, lid });
  }

  // Telinga segitiga runcing + bagian dalam merah muda
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(s * 0.056, 0.068, 0.008);
    earPivot.rotation.z = -s * 0.24;
    earPivot.rotation.x = 0.08;
    headGroup.add(earPivot);

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.082, 4), orangeMat);
    outer.position.y = 0.034;
    outer.rotation.y = Math.PI * 0.25;
    outer.scale.set(1.0, 1.0, 0.62);
    outer.castShadow = true;
    earPivot.add(outer);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.058, 4), pinkMat);
    inner.position.set(0, 0.03, 0.012);
    inner.rotation.y = Math.PI * 0.25;
    inner.scale.set(1.0, 1.0, 0.42);
    earPivot.add(inner);

    ears.push(earPivot);
  }

  // Kumis melengkung (3 per sisi)
  for (const s of [-1, 1]) {
    for (let w = -1; w <= 1; w++) {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(s * 0.035, -0.022 + w * 0.008, 0.092),
        new THREE.Vector3(s * 0.095, -0.018 + w * 0.016, 0.096),
        new THREE.Vector3(s * 0.145, -0.028 + w * 0.026, 0.072)
      );
      headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.0014, 4, false), whiskerMat));
    }
  }

  // === 4 KAKI ARTIKULASI ===
  const createLeg = (isFront, side) => {
    const hip = new THREE.Group();
    hip.position.set(side * (isFront ? 0.064 : 0.068), -0.032, isFront ? 0.118 : -0.142);
    bodyGroup.add(hip);

    const upperLen = isFront ? 0.096 : 0.105;
    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFront ? 0.028 : 0.036, upperLen * 0.72, 6, 12),
      orangeMat
    );
    upper.position.y = -upperLen * 0.45;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -upperLen * 0.88, 0);
    hip.add(knee);

    const lowerLen = isFront ? 0.088 : 0.095;
    const lower = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.022, lowerLen * 0.7, 6, 10),
      orangeSolidMat
    );
    lower.position.y = -lowerLen * 0.45;
    lower.castShadow = true;
    knee.add(lower);

    // Kaus kaki krem putih lucu di telapak
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), creamMat);
    paw.scale.set(0.96, 0.62, 1.32);
    paw.position.set(0, -lowerLen * 0.86, 0.015);
    paw.castShadow = true;
    knee.add(paw);

    return { hip, knee, paw };
  };

  // Cat lokal menghadap +Z -> sisi kiri kucing adalah +X, sisi kanan kucing adalah -X
  const legs = {
    FL: createLeg(true, 1),
    FR: createLeg(true, -1),
    BL: createLeg(false, 1),
    BR: createLeg(false, -1),
  };

  // === EKOR LENTUR 7 SEGMEN ===
  const tailBase = new THREE.Group();
  tailBase.position.set(0, 0.042, -0.22);
  bodyGroup.add(tailBase);

  const tailSegments = [];
  let parent = tailBase;
  const segLen = 0.055;
  for (let i = 0; i < 7; i++) {
    const segPivot = new THREE.Group();
    if (i > 0) segPivot.position.set(0, 0, -segLen);
    parent.add(segPivot);

    const r = lerp(0.024, 0.014, i / 6);
    const mat = i % 2 === 1 ? stripeMat : i === 6 ? creamMat : orangeSolidMat;
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, segLen * 0.72, 6, 10), mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, 0, -segLen * 0.5);
    mesh.castShadow = true;
    segPivot.add(mesh);

    tailSegments.push(segPivot);
    parent = segPivot;
  }

  // Fungsi bantu pose jalan bergantian diagonal (gait kucing meyakinkan)
  function applyWalkGait(phase, stride = 0.45, crouch = 0) {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const lift = (v) => Math.max(0, v);

    // Diagonal pair: FL+BR bersama, FR+BL bersama
    legs.FL.hip.rotation.x = s * stride - crouch * 0.35;
    legs.FL.knee.rotation.x = -lift(c) * stride * 0.95 + crouch * 0.45;
    legs.BR.hip.rotation.x = s * stride * 0.92 - crouch * 0.4;
    legs.BR.knee.rotation.x = lift(-c) * stride * 0.85 + crouch * 0.55;

    legs.FR.hip.rotation.x = -s * stride - crouch * 0.35;
    legs.FR.knee.rotation.x = -lift(-c) * stride * 0.95 + crouch * 0.45;
    legs.BL.hip.rotation.x = -s * stride * 0.92 - crouch * 0.4;
    legs.BL.knee.rotation.x = lift(c) * stride * 0.85 + crouch * 0.55;
  }

  function resetLegs() {
    for (const k of Object.keys(legs)) {
      legs[k].hip.rotation.set(0, 0, 0);
      legs[k].knee.rotation.set(0, 0, 0);
    }
  }

  function setTailCurve(basePitch, baseYaw, curlPitch, waveAmp, waveFreq, t, wavePhase = 0) {
    tailBase.rotation.set(basePitch, baseYaw, 0);
    for (let i = 0; i < tailSegments.length; i++) {
      const f = i / Math.max(1, tailSegments.length - 1);
      tailSegments[i].rotation.x = curlPitch * (0.6 + f * 0.7) + Math.sin(t * waveFreq - i * 0.65 + wavePhase) * waveAmp * 0.35 * (0.4 + f);
      tailSegments[i].rotation.y = Math.sin(t * waveFreq * 0.85 - i * 0.72 + wavePhase) * waveAmp * (0.45 + f * 0.85);
    }
  }

  function setEyes({ dilate = 0.45, lookX = 0, lookY = 0, lidOpen = 1 } = {}) {
    const px = clamp(lookX, -1, 1) * 0.008;
    const py = clamp(lookY, -1, 1) * 0.007;
    const closedRot = -Math.PI * 0.04;
    const openRot = -Math.PI * 0.50;
    const lidRot = lerp(closedRot, openRot, clamp(lidOpen, 0, 1));
    for (const e of eyes) {
      e.pupil.scale.set(lerp(0.32, 0.88, clamp(dilate, 0, 1)), lerp(1.05, 0.96, dilate), 1);
      e.irisGroup.position.set(px, py, 0.012);
      e.lid.rotation.x = lidRot;
    }
  }

  function setCheekPuff(amount = 0) {
    const a = clamp(amount, 0, 1);
    for (let i = 0; i < cheeks.length; i++) {
      const s = i === 0 ? -1 : 1;
      cheeks[i].scale.set(lerp(0.82, 1.48, a), lerp(0.72, 1.18, a), lerp(0.76, 1.24, a));
      cheeks[i].position.set(s * lerp(0.048, 0.072, a), lerp(-0.024, -0.028, a), lerp(0.052, 0.068, a));
    }
  }

  return {
    root,
    squashGroup,
    bodyGroup,
    neck,
    headGroup,
    jawGroup,
    mouthAnchor,
    peekingCrumb,
    ears,
    eyes,
    legs,
    tailBase,
    tailSegments,
    applyWalkGait,
    resetLegs,
    setTailCurve,
    setEyes,
    setCheekPuff,
  };
}
