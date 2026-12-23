// Langit sore, cahaya matahari, tanah, jalan aspal, trotoar, ruko seberang, tiang listrik, pohon.
import * as THREE from 'three';
import { teksturAspal, teksturBeton, teksturRuko } from './textures.js';
import { rng } from './util.js';

export const ARAH_MATAHARI = new THREE.Vector3(-0.78, 0.30, -0.55).normalize();

function bayangan(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }

export function buatLangit() {
  const geo = new THREE.SphereGeometry(400, 48, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uSun: { value: ARAH_MATAHARI.clone() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vDir; uniform vec3 uSun;
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 zenith = vec3(0.20,0.32,0.62);
        vec3 mid = vec3(0.78,0.55,0.55);
        vec3 horizon = vec3(1.0,0.62,0.30);
        vec3 col = mix(horizon, mid, smoothstep(0.0,0.18,h));
        col = mix(col, zenith, smoothstep(0.15,0.6,h));
        float s = max(dot(d, normalize(uSun)), 0.0);
        col += vec3(1.0,0.55,0.2) * pow(s, 8.0) * 0.6;
        col += vec3(1.0,0.75,0.4) * pow(s, 64.0) * 1.2;
        col += vec3(1.0,0.95,0.8) * smoothstep(0.9993,0.9997,s) * 6.0;
        // awan tipis berlapis
        float band = sin(d.x*9.0 + sin(d.z*7.0)*1.5) * sin(d.z*5.0 + d.x*3.0);
        float cl = smoothstep(0.35,0.9,band) * smoothstep(0.03,0.12,h) * (1.0-smoothstep(0.2,0.4,h));
        col = mix(col, vec3(1.0,0.72,0.55) + vec3(0.6,0.3,0.1)*pow(s,4.0), cl*0.45);
        if (h < 0.0) col = mix(horizon*0.8, vec3(0.35,0.28,0.25), smoothstep(0.0,-0.2,h));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  return m;
}

export function buatCahaya(scene) {
  const sun = new THREE.DirectionalLight(0xffb27a, 3.4);
  sun.position.copy(ARAH_MATAHARI).multiplyScalar(12);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = sun.shadow.camera;
  s.left = -3.2; s.right = 3.2; s.top = 3.2; s.bottom = -3.2; s.near = 1; s.far = 30;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.015;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  const hemi = new THREE.HemisphereLight(0x9fb4e0, 0x6a4a30, 0.75);
  scene.add(hemi);
  return { sun, hemi };
}

export function buatLingkungan(scene) {
  const g = new THREE.Group();
  scene.add(g);

  // tanah/trotoar beton di sekitar warung
  const beton = teksturBeton();
  beton.map.repeat.set(10, 4);
  const tanah = bayangan(new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshStandardMaterial({ map: beton.map, roughness: 0.95, color: 0xd8cfc0 })), false, true);
  tanah.rotation.x = -Math.PI / 2; tanah.position.set(0, -0.005, 1.0);
  g.add(tanah);

  // kerb trotoar
  const kerb = bayangan(new THREE.Mesh(new THREE.BoxGeometry(60, 0.15, 0.25), new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.9 })), true, true);
  kerb.position.set(0, -0.05, -3.45);
  g.add(kerb);
  // cat kerb belang hitam putih
  for (let i = -30; i < 30; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.152, 0.252), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe8e4dc : 0x222222, roughness: 0.8 }));
    p.position.set(i * 0.5 + 0.25, -0.05, -3.45);
    g.add(p);
  }

  // jalan aspal
  const aspal = teksturAspal();
  for (const k of ['map', 'roughnessMap', 'bumpMap']) aspal[k].repeat.set(16, 2.2);
  const jalan = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), new THREE.MeshStandardMaterial({ map: aspal.map, roughnessMap: aspal.roughnessMap, bumpMap: aspal.bumpMap, bumpScale: 0.6, roughness: 1, color: 0xffffff }));
  jalan.rotation.x = -Math.PI / 2; jalan.position.set(0, -0.12, -7.55);
  jalan.receiveShadow = true;
  g.add(jalan);
  // marka jalan putus-putus
  const markaMat = new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.7 });
  for (let i = -20; i < 20; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.12), markaMat);
    m.rotation.x = -Math.PI / 2; m.position.set(i * 3.2, -0.115, -7.55);
    g.add(m);
  }
  // trotoar seberang
  const trot2 = new THREE.Mesh(new THREE.BoxGeometry(80, 0.2, 3), new THREE.MeshStandardMaterial({ map: beton.map, color: 0xc8beb0, roughness: 0.95 }));
  trot2.position.set(0, -0.05, -13.0);
  g.add(trot2);

  // ruko seberang jalan
  const warna = ['#e8d6b0', '#cfe0d8', '#f0c8a0', '#d8d8e8', '#f2e2a0', '#e0b8b0', '#c8d8b0', '#e8e0d0'];
  const r = rng(42);
  for (let i = 0; i < 12; i++) {
    const lebar = 4.2;
    const x = -24 + i * lebar;
    const tinggi = 6 + r() * 2.5;
    const tex = teksturRuko(100 + i, warna[i % warna.length]);
    const mats = [
      new THREE.MeshStandardMaterial({ color: warna[i % warna.length], roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: warna[i % warna.length], roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: warna[i % warna.length], roughness: 0.9 }),
    ];
    const b = new THREE.Mesh(new THREE.BoxGeometry(lebar - 0.05, tinggi, 6), mats);
    b.position.set(x, tinggi / 2 - 0.1, -17.5);
    g.add(b);
    // atap genteng
    const atap = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.4, 1.5, 4, 1), new THREE.MeshStandardMaterial({ color: 0x8a3a22, roughness: 0.85 }));
    atap.rotation.y = Math.PI / 4; atap.scale.set(1, 1, 1.25);
    atap.position.set(x, tinggi + 0.6, -17.5);
    g.add(atap);
    // kanopi teras
    const kan = new THREE.Mesh(new THREE.BoxGeometry(lebar - 0.1, 0.06, 1.2), new THREE.MeshStandardMaterial({ color: i % 3 ? 0x4a6a8a : 0x8a4a3a, roughness: 0.6, metalness: 0.3 }));
    kan.position.set(x, 3.0, -14.2); kan.rotation.x = -0.15;
    g.add(kan);
  }

  // tiang listrik + kabel
  const tiangMat = new THREE.MeshStandardMaterial({ color: 0x6d6a66, roughness: 0.7, metalness: 0.2 });
  const tiangX = [-9, 0.5, 10];
  for (const x of tiangX) {
    const tg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 8, 10), tiangMat);
    tg.position.set(x, 4, -3.9);
    tg.castShadow = false;
    g.add(tg);
    const lengan = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), tiangMat);
    lengan.position.set(x, 7.6, -3.9);
    g.add(lengan);
  }
  const kabelMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < tiangX.length - 1; j++) {
      const a = new THREE.Vector3(tiangX[j] - 0.7 + k * 0.7, 7.6, -3.9);
      const b = new THREE.Vector3(tiangX[j + 1] - 0.7 + k * 0.7, 7.6, -3.9);
      const pts = [];
      for (let s = 0; s <= 20; s++) {
        const u = s / 20;
        const p = a.clone().lerp(b, u);
        p.y -= Math.sin(u * Math.PI) * 0.7;
        pts.push(p);
      }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.012, 4), kabelMat);
      g.add(tube);
    }
  }

  // pohon (kelompok bola daun)
  const daunMat = new THREE.MeshStandardMaterial({ color: 0x5a8a3c, roughness: 0.9 });
  const batangMat = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.95 });
  const posPohon = [[-11, -3.0], [6.5, -12.5], [-14, -12.5], [14, -2.9]];
  for (const [x, z] of posPohon) {
    const pg = new THREE.Group();
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 3, 8), batangMat);
    bt.position.y = 1.5; pg.add(bt);
    for (let i = 0; i < 7; i++) {
      const s = 0.9 + r() * 0.8;
      const d = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), daunMat);
      d.position.set((r() - 0.5) * 1.8, 3.2 + r() * 1.4, (r() - 0.5) * 1.8);
      d.castShadow = false;
      pg.add(d);
    }
    pg.position.set(x, 0, z);
    g.add(pg);
  }

  // dinding/pagar rumah di belakang kamera (sisi +z) untuk bidikan dari sudut pandang penjual
  const dindingMat = new THREE.MeshStandardMaterial({ color: 0xe6d8bd, roughness: 0.95, map: beton.map });
  const dinding = bayangan(new THREE.Mesh(new THREE.BoxGeometry(20, 2.6, 0.2), dindingMat), false, true);
  dinding.position.set(0, 1.3, 5.4);
  g.add(dinding);
  const pagar = new THREE.Mesh(new THREE.BoxGeometry(20, 0.12, 0.25), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.8 }));
  pagar.position.set(0, 2.62, 5.4);
  g.add(pagar);
  // pot tanaman di sisi
  for (const x of [-2.6, 3.0]) {
    const pot = bayangan(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.8 })));
    pot.position.set(x, 0.15, 4.9);
    g.add(pot);
    const semak = bayangan(new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), daunMat));
    semak.position.set(x, 0.55, 4.9);
    g.add(semak);
  }
  return g;
}

// Motor yang lewat di jalan (latar hidup)
export function buatMotor() {
  const g = new THREE.Group();
  const hitam = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.6 });
  const merah = new THREE.MeshStandardMaterial({ color: 0xb01818, roughness: 0.35, metalness: 0.3 });
  const kulit = new THREE.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 0.7 });
  const baju = new THREE.MeshStandardMaterial({ color: 0x2a4a7a, roughness: 0.8 });
  for (const x of [-0.55, 0.55]) {
    const roda = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 20), hitam);
    roda.position.set(x, 0.3, 0); g.add(roda);
  }
  const badan = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.3), merah); badan.position.set(0, 0.55, 0); g.add(badan);
  const jok = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.28), hitam); jok.position.set(-0.15, 0.75, 0); g.add(jok);
  const stang = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6), hitam); stang.rotation.x = Math.PI / 2; stang.position.set(0.45, 0.95, 0); g.add(stang);
  const lampu = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffee, emissive: 0xffeeaa, emissiveIntensity: 2 }));
  lampu.position.set(0.58, 0.85, 0); g.add(lampu);
  const tubuh = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.4, 4, 10), baju); tubuh.position.set(-0.15, 1.12, 0); tubuh.rotation.z = -0.25; g.add(tubuh);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.3 }));
  helm.position.set(-0.05, 1.55, 0); g.add(helm);
  const kaki = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.4, 4, 8), new THREE.MeshStandardMaterial({ color: 0x333344 }));
  kaki.position.set(0.05, 0.7, 0.17); kaki.rotation.z = 1.2; g.add(kaki);
  const kaki2 = kaki.clone(); kaki2.position.z = -0.17; g.add(kaki2);
  const lengan = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.4, 4, 8), kulit);
  lengan.position.set(0.2, 1.1, 0.18); lengan.rotation.z = 1.1; g.add(lengan);
  const lengan2 = lengan.clone(); lengan2.position.z = -0.18; g.add(lengan2);
  return g;
}
