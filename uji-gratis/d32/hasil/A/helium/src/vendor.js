// Ibu Penjual ("Bu Sari") dengan proporsi tubuh manusia wajar (~1.58m),
// celemek batik, rambut cepol/konde, wajah ekspresif, dan tangan memegang sodet/spatula kayu.
import * as THREE from 'three';
import { createBatikTexture } from './textures.js';
import { clamp, lerp } from './math.js';

export function createVendor() {
  const batikTex = createBatikTexture();

  const skinMat = new THREE.MeshStandardMaterial({
    color: '#c98e62',
    roughness: 0.62,
    metalness: 0.02,
  });
  const blouseMat = new THREE.MeshStandardMaterial({
    color: '#2d6e66', // teal hangat klasik
    roughness: 0.85,
  });
  const apronMat = new THREE.MeshStandardMaterial({
    map: batikTex,
    roughness: 0.86,
  });
  const skirtMat = new THREE.MeshStandardMaterial({
    color: '#2d2926',
    roughness: 0.9,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#1e1714',
    roughness: 0.58,
  });
  const sandalMat = new THREE.MeshStandardMaterial({
    color: '#523421',
    roughness: 0.72,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: '#c4c9cc',
    metalness: 0.85,
    roughness: 0.28,
  });
  const woodHandleMat = new THREE.MeshStandardMaterial({
    color: '#8f5932',
    roughness: 0.74,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1614', roughness: 0.35 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#f7f4eb', roughness: 0.25 });
  const lipMat = new THREE.MeshStandardMaterial({ color: '#9c4e43', roughness: 0.52 });

  const root = new THREE.Group();

  // Pinggul & kaki (kaki menapak y = 0)
  const hips = new THREE.Group();
  hips.position.set(0, 0.86, 0);
  root.add(hips);

  // Rok / kulot gelap panjang betis (DoubleSide + tutup bawah rapi agar tidak berlubang!)
  const skirtMatDouble = skirtMat.clone();
  skirtMatDouble.side = THREE.DoubleSide;
  const skirtPts = [
    new THREE.Vector2(0.01, -0.58),
    new THREE.Vector2(0.20, -0.58),
    new THREE.Vector2(0.21, -0.42),
    new THREE.Vector2(0.19, -0.18),
    new THREE.Vector2(0.165, 0.06),
    new THREE.Vector2(0.01, 0.06),
  ];
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 24), skirtMatDouble);
  skirt.scale.set(1.06, 1, 0.88);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  hips.add(skirt);

  // Betis & sandal kiri-kanan
  for (const s of [-1, 1]) {
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.28, 12), skinMat);
    calf.position.set(s * 0.088, -0.71, 0.0);
    calf.castShadow = true;
    hips.add(calf);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.038, 0.18), skinMat);
    foot.position.set(s * 0.088, -0.835, 0.032);
    hips.add(foot);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.018, 0.195), sandalMat);
    sole.position.set(s * 0.088, -0.851, 0.034);
    hips.add(sole);
  }

  // Celemek batik bagian bawah (melingkar rapi di depan rok tanpa celah/clipping)
  const apronMatDouble = apronMat.clone();
  apronMatDouble.side = THREE.DoubleSide;
  const apronLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.228, 0.50, 18, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    apronMatDouble
  );
  apronLower.position.set(0, -0.20, 0.028);
  apronLower.scale.set(1.02, 1, 0.92);
  apronLower.castShadow = true;
  hips.add(apronLower);

  // === TORSO ATAS (overlap sedikit dengan pinggul agar tidak ada celah!) ===
  const torso = new THREE.Group();
  torso.position.set(0, 0.01, 0);
  hips.add(torso);

  const chestPts = [
    new THREE.Vector2(0.01, -0.02),
    new THREE.Vector2(0.162, -0.02),
    new THREE.Vector2(0.156, 0.16),
    new THREE.Vector2(0.182, 0.36),
    new THREE.Vector2(0.168, 0.45),
    new THREE.Vector2(0.068, 0.48),
  ];
  const upperBody = new THREE.Mesh(new THREE.LatheGeometry(chestPts, 24), blouseMat);
  upperBody.scale.set(1.08, 1, 0.80);
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  torso.add(upperBody);

  // Celemek batik bagian dada & ikat pinggang
  const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 22), apronMatDouble);
  waistBand.rotation.x = Math.PI / 2;
  waistBand.scale.set(1.08, 0.88, 1);
  waistBand.position.set(0, 0.04, 0);
  torso.add(waistBand);

  const bib = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.024), apronMatDouble);
  bib.position.set(0, 0.22, 0.145);
  bib.rotation.x = -0.04;
  torso.add(bib);
  const apronStrap = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 6, 16), apronMatDouble);
  apronStrap.rotation.x = Math.PI * 0.42;
  apronStrap.position.set(0, 0.42, 0.015);
  torso.add(apronStrap);

  // Handuk kecil tersampir di bahu kiri
  const towel = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.17, 0.026),
    new THREE.MeshStandardMaterial({ color: '#e8d7bc', roughness: 0.92 })
  );
  towel.position.set(0.135, 0.38, 0.075);
  towel.rotation.z = -0.18;
  torso.add(towel);

  // === LEHER & KEPALA ===
  const neck = new THREE.Group();
  neck.position.set(0, 0.46, 0);
  torso.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 14), skinMat);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.175, 0.01);
  neck.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), skinMat);
  skull.scale.set(0.92, 1.06, 0.98);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Telinga kiri & kanan
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
    ear.scale.set(0.48, 0.92, 0.72);
    ear.position.set(s * 0.102, 0.0, -0.005);
    head.add(ear);
  }

  // Rambut hitam rapi + cepol/konde belakang (siluet belakang vs depan super jelas!)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.116, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.95, 1.06, 1.02);
  hairCap.rotation.x = -0.25;
  hairCap.position.set(0, 0.015, -0.012);
  hairCap.castShadow = true;
  head.add(hairCap);

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), hairMat);
  hairBack.scale.set(0.96, 1.04, 0.85);
  hairBack.position.set(0, -0.01, -0.045);
  head.add(hairBack);

  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.064, 16, 14), hairMat);
  bun.position.set(0, 0.025, -0.14);
  bun.castShadow = true;
  head.add(bun);

  const hairTie = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.01, 6, 14),
    new THREE.MeshStandardMaterial({ color: '#c43b2a', roughness: 0.6 })
  );
  hairTie.position.set(0, 0.025, -0.11);
  head.add(hairTie);

  // Mata ekspresif + pupil + alis yang bisa naik saat kaget
  const eyes = [];
  const brows = [];
  for (const s of [-1, 1]) {
    const eyeBg = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), scleraMat);
    eyeBg.scale.set(1.1, 0.85, 0.65);
    eyeBg.position.set(s * 0.041, 0.018, 0.095);
    head.add(eyeBg);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 8), darkMat);
    pupil.position.set(s * 0.041, 0.018, 0.105);
    head.add(pupil);
    eyes.push({ eyeBg, pupil });

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.009, 0.012), hairMat);
    brow.position.set(s * 0.042, 0.048, 0.098);
    head.add(brow);
    brows.push(brow);
  }

  // Hidung sederhana proporsional
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.038, 10), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, -0.008, 0.112);
  head.add(nose);

  // Mulut ekspresif (lebar saat senyum/netral, bundar "O" saat kaget!)
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), lipMat);
  mouth.scale.set(1.2, 0.35, 0.45);
  mouth.position.set(0, -0.052, 0.098);
  head.add(mouth);

  // === DUA LENGAN ARTIKULASI ===
  const createArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.195, 0.39, 0.0);
    torso.add(shoulder);

    // Lengan baju pendek
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.15, 12), blouseMat);
    sleeve.position.y = -0.065;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.14, 6, 10), skinMat);
    upperArm.position.y = -0.17;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.255, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), skinMat);
    elbow.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.18, 6, 10), skinMat);
    forearm.position.y = -0.11;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), skinMat);
    hand.scale.set(0.86, 1.08, 0.68);
    hand.position.y = -0.23;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };

  const leftArm = createArm(1);
  const rightArm = createArm(-1);

  // === SODET / SPATULA KAYU-STAINLESS DI TANGAN KANAN IBU ===
  const spatula = new THREE.Group();
  spatula.position.set(0, -0.23, 0.025);
  spatula.rotation.x = Math.PI * 0.36;
  spatula.rotation.z = -0.12;
  const spHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.14, 8), woodHandleMat);
  spHandle.position.y = -0.02;
  spatula.add(spHandle);
  const spStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.24, 8), metalMat);
  spStem.position.y = -0.19;
  spatula.add(spStem);
  const spBlade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.10, 0.006), metalMat);
  spBlade.position.set(0, -0.32, 0.01);
  spBlade.rotation.x = -0.26;
  spatula.add(spBlade);
  rightArm.elbow.add(spatula);

  // Ekspresi wajah Ibu
  function setExpression({ surprise = 0, squint = 0, smile = 0 } = {}) {
    const su = clamp(surprise, 0, 1);
    const sq = clamp(squint, 0, 1);
    const sm = clamp(smile, 0, 1);

    for (let i = 0; i < eyes.length; i++) {
      const s = i === 0 ? -1 : 1;
      const openY = lerp(0.85, 1.28, su) * lerp(1, 0.56, sq);
      eyes[i].eyeBg.scale.set(1.1, openY, 0.65);
      eyes[i].pupil.scale.setScalar(lerp(1, 1.18, su));

      brows[i].position.y = lerp(0.048, 0.068, su) - sq * 0.009;
      brows[i].rotation.z = s * (sq * 0.22 - su * 0.14);
    }

    // Mulut "O" kaget vs senyum tipis vs garis serius curiga
    mouth.scale.set(
      lerp(lerp(1.2, 0.72, su), 1.38, sm),
      lerp(0.32, 0.92, su),
      0.45
    );
  }

  return {
    root,
    hips,
    torso,
    neck,
    head,
    leftArm,
    rightArm,
    spatula,
    eyes,
    brows,
    mouth,
    setExpression,
  };
}
