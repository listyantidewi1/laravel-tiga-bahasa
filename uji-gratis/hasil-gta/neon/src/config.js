// Konfigurasi tata letak kota, warna, dan utilitas matematika bersama.

export const GRID_BLOCKS = 4; // 4x4 blok (5x5 jalan)
export const ROAD_WIDTH = 14;
export const LANE_OFFSET = 3.5;
export const SIDEWALK_WIDTH = 3.0;
export const SIDEWALK_HEIGHT = 0.18;
export const BLOCK_SIZE = 40; // termasuk trotoar 3m di sekeliling
export const CELL_PITCH = BLOCK_SIZE + ROAD_WIDTH; // 54 m

// 5 garis tengah jalan: [-108, -54, 0, 54, 108]
export const ROAD_COORDS = Array.from(
  { length: GRID_BLOCKS + 1 },
  (_, i) => (i - GRID_BLOCKS / 2) * CELL_PITCH
);

// Batas kota: ujung jalan luar = 108 + 7 = 115, trotoar luar sampai 121
export const CITY_OUTER_ROAD = ROAD_COORDS[ROAD_COORDS.length - 1] + ROAD_WIDTH / 2; // 115
export const WORLD_LIMIT = CITY_OUTER_ROAD + 2.6; // 117.6

// Blok taman kota (indeks bx=2, bz=1 -> pusat x=27, z=-27, sebelah kanan jalan tengah)
export const PARK_BLOCK = { bx: 2, bz: 1 };

// Posisi awal pemain & mobil starter di jalan utama (x = 3.5, menghadap Utara / -Z)
export const STARTER_CAR_POS = { x: LANE_OFFSET, z: 44, heading: 0 };
export const PLAYER_START_POS = { x: LANE_OFFSET, z: 50.0, heading: 0 };

// Durasi siklus siang-malam: 60 detik = 1 hari (24 jam)
export const DAY_DURATION_SECONDS = 60;
export const START_HOUR = 12.0; // mulai siang cerah (12:00), senja ~16 dtk, malam penuh ~30 dtk

// Sistem buronan
export const MAX_WANTED_LEVEL = 3;
export const WANTED_ESCAPE_SECONDS = 30;

// Palet warna orisinal untuk bangunan kota
export const BUILDING_PALETTES = [
  { wall: '#d9c5a7', accent: '#9c7e5b', roof: '#5a544d' }, // krem batu pasir
  { wall: '#c97a63', accent: '#8e4c3a', roof: '#4e423d' }, // terakota hangat
  { wall: '#6e8c9e', accent: '#496373', roof: '#3c4954' }, // biru sabak modern
  { wall: '#d7a86e', accent: '#9e713e', roof: '#574a3c' }, // oker surya
  { wall: '#8ea68e', accent: '#5c755c', roof: '#465246' }, // hijau sage
  { wall: '#b8b2a6', accent: '#7b766d', roof: '#4c4a46' }, // beton hangat
  { wall: '#c78c8c', accent: '#8d5959', roof: '#524040' }, // koral lembut
  { wall: '#52707a', accent: '#364d55', roof: '#2e3c42' }, // kaca teal
  { wall: '#dfd6c7', accent: '#a89d8b', roof: '#615c54' }, // putih gading
  { wall: '#9a8478', accent: '#69564c', roof: '#473e3a' }, // cokelat taupe
];

export const CAR_COLORS = [
  '#c93838', // merah marun
  '#2f6fb3', // biru samudra
  '#e09f2d', // kuning amber
  '#3c8c64', // hijau zamrud
  '#e5e2dc', // putih mutiara
  '#5d6470', // abu grafit
  '#c96432', // jingga senja
  '#7b5299', // ungu plum
  '#2d8b96', // toska
];

// PRNG deterministik agar tata kota konsisten setiap kali dimuat
export function createRng(seed = 202604) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export function lerpAngle(a, b, t) {
  return a + normalizeAngle(b - a) * t;
}

// Arah hadap dari heading (heading = 0 -> menghadap -Z / Utara, konsisten dgn rotation.y)
export function forwardFromHeading(heading) {
  return { x: -Math.sin(heading), z: -Math.cos(heading) };
}

export function rightFromHeading(heading) {
  return { x: Math.cos(heading), z: -Math.sin(heading) };
}

// Dorong lingkaran (x, z, r) keluar dari AABB { minX, maxX, minZ, maxZ }.
// Mengembalikan info tumbukan jika terjadi penetrasi.
export function resolveCircleAABB(x, z, r, box) {
  const closestX = clamp(x, box.minX, box.maxX);
  const closestZ = clamp(z, box.minZ, box.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= r * r) return null;

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const nz = dz / dist;
    const pen = r - dist;
    return { x: x + nx * pen, z: z + nz * pen, nx, nz, pen };
  }

  // Pusat lingkaran berada di dalam AABB: cari sisi terdekat
  const left = Math.abs(x - box.minX);
  const right = Math.abs(box.maxX - x);
  const top = Math.abs(z - box.minZ);
  const bottom = Math.abs(box.maxZ - z);
  const m = Math.min(left, right, top, bottom);
  if (m === left) return { x: box.minX - r, z, nx: -1, nz: 0, pen: left + r };
  if (m === right) return { x: box.maxX + r, z, nx: 1, nz: 0, pen: right + r };
  if (m === top) return { x, z: box.minZ - r, nx: 0, nz: -1, pen: top + r };
  return { x, z: box.maxZ + r, nx: 0, nz: 1, pen: bottom + r };
}
