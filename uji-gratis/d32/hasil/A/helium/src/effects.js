// Efek visual deterministik berbasis waktu t (tanpa state terakumulasi!):
// uap/asap wajan, riak/gelembung minyak, debu cahaya senja, debu pendaratan, dan kedip api kompor.
import * as THREE from 'three';
import { mulberry32, clamp } from './math.js';
import { createSoftPuffTexture } from './textures.js';
import { WOK_POS, TABLE_Y } from './stall.js';

export function createEffects(scene) {
  const puffTex = createSoftPuffTexture();
  const rng = mulberry32(4242);

  // 1. Uap / asap wajan (18 sprite lembut naik melengkung tertiup angin sore)
  const steamParticles = [];
  const steamGroup = new THREE.Group();
  scene.add(steamGroup);
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.SpriteMaterial({
      map: puffTex,
      color: i % 3 === 0 ? '#fff5e0' : '#f2ece0',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    steamGroup.add(sp);
    steamParticles.push({
      sprite: sp,
      mat,
      offset: rng(),
      speed: 0.24 + rng() * 0.16,
      driftX: -0.18 + (rng() - 0.5) * 0.22,
      driftZ: (rng() - 0.5) * 0.18,
      baseScale: 0.22 + rng() * 0.14,
      wobbleFreq: 1.5 + rng() * 1.4,
      wobblePhase: rng() * Math.PI * 2,
    });
  }

  // 2. Gelembung minyak mendidih di wajan
  const bubbles = [];
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: '#ffe08a',
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const bubbleGeo = new THREE.SphereGeometry(0.012, 8, 6);
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const a = rng() * Math.PI * 2;
    const rad = 0.03 + rng() * 0.135;
    b.position.set(WOK_POS.x + Math.cos(a) * rad, WOK_POS.y + 0.025, WOK_POS.z + Math.sin(a) * rad);
    scene.add(b);
    bubbles.push({
      mesh: b,
      phase: rng() * 10,
      rate: 2.8 + rng() * 2.4,
      size: 0.45 + rng() * 0.75,
    });
  }

  // 3. Debu emas melayang halus di cahaya sore (golden hour motes)
  const moteCount = 48;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const sx = (rng() - 0.5) * 5.2;
    const sy = 0.5 + rng() * 2.4;
    const sz = -1.6 + rng() * 3.8;
    motePos[i * 3] = sx;
    motePos[i * 3 + 1] = sy;
    motePos[i * 3 + 2] = sz;
    moteSeeds.push({ sx, sy, sz, sp: 0.35 + rng() * 0.55, ph: rng() * Math.PI * 2 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: '#ffd994',
      size: 0.038,
      map: puffTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(motes);

  // 4. Puff debu / remah kecil saat kucing mendarat & saat tempe memantul
  const createBurst = (count, color) => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: puffTex,
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      scene.add(sp);
      const ang = (i / count) * Math.PI * 2 + rng() * 0.4;
      arr.push({
        sprite: sp,
        mat,
        vx: Math.cos(ang) * (0.28 + rng() * 0.25),
        vz: Math.sin(ang) * (0.28 + rng() * 0.25),
        vy: 0.24 + rng() * 0.22,
        scale: 0.08 + rng() * 0.06,
      });
    }
    return arr;
  };
  const landBurst = createBurst(7, '#d9bfa0');
  const bounceBurst = createBurst(6, '#e8c47c');

  function updateBurst(burst, elapsed, originX, originY, originZ, duration = 0.55) {
    const active = elapsed > 0 && elapsed < duration;
    const p = active ? elapsed / duration : 0;
    for (const b of burst) {
      b.sprite.visible = active;
      if (!active) continue;
      b.sprite.position.set(
        originX + b.vx * p,
        originY + b.vy * p - 0.14 * p * p,
        originZ + b.vz * p
      );
      const s = b.scale * (0.55 + p * 1.65);
      b.sprite.scale.set(s, s, 1);
      b.mat.opacity = (1 - p) * (1 - p) * 0.58;
    }
  }

  function update(t, stall) {
    // Update uap wajan deterministik
    for (const s of steamParticles) {
      const life = ((t * s.speed + s.offset) % 1 + 1) % 1;
      const y = WOK_POS.y + 0.06 + life * 1.38;
      const sway = Math.sin(t * s.wobbleFreq + s.wobblePhase) * (0.04 + life * 0.08);
      s.sprite.position.set(
        WOK_POS.x + s.driftX * life + sway,
        y,
        WOK_POS.z + s.driftZ * life
      );
      const sc = s.baseScale * (0.55 + life * 2.15);
      s.sprite.scale.set(sc, sc * 1.08, 1);
      // Muncul cepat lalu memudar lembut
      const fadeIn = clamp(life / 0.18, 0, 1);
      const fadeOut = clamp((1 - life) / 0.45, 0, 1);
      s.mat.opacity = fadeIn * fadeOut * 0.34;
    }

    // Update gelembung minyak
    for (const b of bubbles) {
      const cyc = ((t * b.rate + b.phase) % (Math.PI * 2));
      const pop = Math.max(0, Math.sin(cyc));
      b.mesh.scale.setScalar(b.size * (0.15 + pop * 0.95));
      b.mesh.position.y = WOK_POS.y + 0.02 + pop * 0.018;
    }

    // Update tempe yang sedang digoreng di wajan
    stall.fryingPieces.forEach((fp, idx) => {
      const bob = Math.sin(t * 2.4 + idx * 1.55) * 0.005;
      fp.position.y = 0.174 + bob;
      fp.rotation.z = Math.sin(t * 1.8 + idx) * 0.05;
    });

    // Kedip halus api kompor biru
    const flicker = 0.92 + Math.sin(t * 17.3) * 0.06 + Math.sin(t * 29.1) * 0.04;
    stall.flameGroup.scale.set(1, flicker, 1);
    stall.flameGroup.children.forEach((fl, i) => {
      fl.scale.y = 0.85 + Math.sin(t * 22 + i * 1.3) * 0.22;
    });

    // Ayunan halus terpal & bohlam tertiup angin sore
    stall.awningGroup.rotation.z = Math.sin(t * 1.3) * 0.008;
    stall.signBoard.rotation.z = Math.sin(t * 1.6 + 0.5) * 0.012;

    // Debu emas melayang
    const arr = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      const m = moteSeeds[i];
      arr[i * 3] = m.sx + Math.sin(t * m.sp + m.ph) * 0.18;
      arr[i * 3 + 1] = m.sy + Math.cos(t * m.sp * 0.7 + m.ph) * 0.12;
      arr[i * 3 + 2] = m.sz + Math.sin(t * m.sp * 0.5 + m.ph * 1.7) * 0.12;
    }
    moteGeo.attributes.position.needsUpdate = true;

    // Burst debu saat kucing mendarat di meja (t ≈ 8.68) & tempe memantul (t ≈ 12.60)
    updateBurst(landBurst, t - 8.66, 0.16, TABLE_Y + 0.03, 0.24, 0.58);
    updateBurst(bounceBurst, t - 12.60, 0.18, TABLE_Y + 0.02, 0.34, 0.52);
  }

  return { update };
}
