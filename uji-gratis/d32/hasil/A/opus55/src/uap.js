// Uap/asap dari wajan: sprite lembut yang naik, melebar, dan memudar. Posisi dihitung murni dari t.
import * as THREE from 'three';
import { teksturUap } from './textures.js';
import { rng, clamp } from './util.js';

export function buatUap(scene, pos) {
  const tex = teksturUap();
  const r = rng(99);
  const N = 26;
  const list = [];
  for (let i = 0; i < N; i++) {
    const mat = new THREE.SpriteMaterial({ map: tex, color: 0xfff1e0, transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(mat);
    s.renderOrder = 5;
    scene.add(s);
    list.push({ s, fase: i / N, ox: (r() - 0.5) * 0.22, oz: (r() - 0.5) * 0.22, rot: r() * 6, putar: (r() - 0.5) * 0.6, laju: 0.85 + r() * 0.3 });
  }
  const UMUR = 3.2;
  function update(t, intensitas = 1) {
    for (const p of list) {
      const a = ((t / UMUR) * p.laju + p.fase) % 1; // usia 0..1
      const naik = a * 0.95;
      const goyang = Math.sin(t * 1.3 + p.fase * 20) * 0.04 * a + a * a * 0.12; // condong terbawa angin
      p.s.position.set(pos.x + p.ox * (0.5 + a) + goyang, pos.y + 0.08 + naik, pos.z + p.oz * (0.5 + a) - a * 0.05);
      const sk = 0.12 + a * 0.45;
      p.s.scale.set(sk, sk, 1);
      p.s.material.rotation = p.rot + p.putar * a * 3;
      const op = clamp(a / 0.15, 0, 1) * clamp((1 - a) / 0.5, 0, 1) * 0.32 * intensitas;
      p.s.material.opacity = op;
    }
  }
  return { update };
}
