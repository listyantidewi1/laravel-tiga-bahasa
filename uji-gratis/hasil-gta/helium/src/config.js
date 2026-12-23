// Konstanta global & utilitas RNG deterministik untuk Kota Surya.

export const ROAD_POS = [-100, -50, 0, 50, 100];
export const BLOCK_CENTERS = [-75, -25, 25, 75];
export const ROAD_WIDTH = 14;
export const LANE_OFFSET = 3.5; // pusat masing-masing lajur dari tengah jalan
export const SIDEWALK_WIDTH = 3.5;
export const BLOCK_SIZE = 36; // termasuk trotoar
export const INNER_BLOCK = BLOCK_SIZE - SIDEWALK_WIDTH * 2; // 29m area bangunan/taman
export const SIDEWALK_HEIGHT = 0.16;
export const WORLD_HALF = 113; // batas jalan + trotoar luar
export const PLAY_LIMIT = 110; // batas gerak kendaraan & pemain

// Durasi 1 hari penuh = 60 detik. Mulai di pagi cerah (~08:24) supaya
// awal tampak cerah dan sekitar detik ke-30 (tangkapan layar akhir) sudah malam.
export const DAY_DURATION = 60;
export const START_TIME_OF_DAY = 0.35;

export const CAR_SPAWN = { x: 3.5, z: 33.5, yaw: 0 }; // yaw 0 menghadap -Z
export const PLAYER_SPAWN = { x: 3.5, z: 42.0, yaw: 0 };

// Konstanta gameplay
export const INTERACT_DISTANCE = 7.2;
export const PLAYER_WALK_SPEED = 6.8;
export const WANTED_MAX = 3;
export const WANTED_ESCAPE_TIME = 30.0;
export const WANTED_SAFE_DISTANCE = 52;
export const WANTED_RESET_DISTANCE = 36;

export const MISSION_START_TIME = 50;
export const MISSION_DELIVER_TIME = 65;

// Palet warna orisinal gedung & mobil
export const BUILDING_PALETTES = [
  { wall: '#d8cbb8', trim: '#7a6c5d', glass: '#3a546d', accent: '#c97b5d' },
  { wall: '#c7d3dc', trim: '#596a78', glass: '#2d4b66', accent: '#4a8ea8' },
  { wall: '#e2cfc6', trim: '#7c5d56', glass: '#3c5268', accent: '#b85c4f' },
  { wall: '#d3d9cc', trim: '#5f6b5a', glass: '#34525c', accent: '#6b946a' },
  { wall: '#e5dfc8', trim: '#827652', glass: '#395570', accent: '#c89b3c' },
  { wall: '#b8c4cf', trim: '#4b5a69', glass: '#26435c', accent: '#3d708c' },
  { wall: '#cfc6d4', trim: '#62566b', glass: '#384664', accent: '#8e6b9e' },
  { wall: '#ebe4d8', trim: '#6b655d', glass: '#304c63', accent: '#d17843' },
];

export const CAR_COLORS = [
  '#c9483b', // merah bata
  '#2f73a6', // biru laut
  '#e0a82e', // kuning oker
  '#3f8a65', // hijau zamrud
  '#d9d7d0', // putih mutiara
  '#454c54', // abu grafit
  '#d67038', // oranye tembaga
  '#5d7e8f', // biru baja
  '#7c4f78', // ungu plum
  '#8c9c4a', // hijau zaitun
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(a, b, t) {
  return a + normalizeAngle(b - a) * t;
}

export function distSq(ax, az, bx, bz) {
  const dx = ax - bx;
  const dz = az - bz;
  return dx * dx + dz * dz;
}

export function formatRupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}
