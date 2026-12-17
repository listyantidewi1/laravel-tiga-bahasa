import { interpolate, spring } from "remotion";

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION = 15 * FPS; // 450 frame

export const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** spring yang aman untuk frame sebelum `start` (selalu 0). */
export const springAt = (
  frame: number,
  start: number,
  config: Parameters<typeof spring>[0]["config"] = {},
  durationInFrames?: number,
) =>
  spring({
    frame: Math.max(0, frame - start),
    fps: FPS,
    config,
    durationInFrames,
  });

// ---------------------------------------------------------------------------
// Skala ukuran: 1 GB = 6000 px² LUAS. Semua balok dan isi wadah memakai skala
// yang sama, jadi luas di layar selalu sebanding dengan angka GB-nya.
// ---------------------------------------------------------------------------
export const PX2_PER_GB = 6000;
export const gbToArea = (gb: number) => gb * PX2_PER_GB;
/** Tinggi lapisan bila `gb` dituang ke wadah selebar `w` px. */
export const layerHeight = (gb: number, w: number) => gbToArea(gb) / w;
/** Balok model dengan rasio 4:3 dan luas = gb × skala. */
export const blockSize = (gb: number) => {
  const w = Math.sqrt((gbToArea(gb) * 4) / 3);
  return { w, h: (w * 3) / 4 };
};

// Angka cerita
export const MODEL_4B_GB = 3.3;
export const MODEL_30B_GB = 25;
export const GPU_SHARE = 0.29;
export const VRAM_GB = 4;
export const RAM_GB = 16;
// VRAM & RAM tidak kosong: sebagian sudah dipakai sistem/konteks/aplikasi.
// Ruang VRAM yang tersisa persis 29% dari model 4B.
export const VRAM_FREE_GB = MODEL_4B_GB * GPU_SHARE; // ±0,96 GB
export const VRAM_USED_GB = VRAM_GB - VRAM_FREE_GB; // ±3,04 GB
export const RAM_USED_GB = 6;
export const RAM_FREE_GB = RAM_GB - RAM_USED_GB; // 10 GB
export const MODEL_4B_CPU_GB = MODEL_4B_GB - VRAM_FREE_GB; // ±2,34 GB (71%)
export const MODEL_30B_LEFTOVER_GB =
  MODEL_30B_GB - VRAM_FREE_GB - RAM_FREE_GB; // ±14 GB

// ---------------------------------------------------------------------------
// Geometri laptop (koordinat lokal grup laptop)
// ---------------------------------------------------------------------------
export const LAPTOP = { w: 1060, h: 700, y: 205 };
export const BEZEL = 18;
export const LID = { x: 72, y: 0, w: 916, h: 666 };
export const SCREEN = {
  x: LID.x + BEZEL,
  y: LID.y + BEZEL,
  w: LID.w - 2 * BEZEL,
  h: LID.h - 2 * BEZEL,
}; // 880 × 630
export const BASE = { x: 0, y: LID.h, w: LAPTOP.w, h: LAPTOP.h - LID.h };

export const WALL = 8;
export const TANK_H = 200;
export const TANK_TOP = SCREEN.y + 340; // bibir wadah (y lokal 358)
export const TANK_BOTTOM = TANK_TOP + TANK_H; // dasar bagian dalam (558)

export type TankGeom = { x: number; w: number };
// Lebar dalam wadah = kapasitas × skala / tinggi → luas dalam ∝ GB
export const VRAM_TANK: TankGeom = {
  x: SCREEN.x + 102,
  w: gbToArea(VRAM_GB) / TANK_H,
}; // 120 px
export const RAM_TANK: TankGeom = {
  x: SCREEN.x + 298,
  w: gbToArea(RAM_GB) / TANK_H,
}; // 480 px
export const tankCx = (t: TankGeom) => t.x + t.w / 2;

export const VRAM_USED_H = layerHeight(VRAM_USED_GB, VRAM_TANK.w);
export const RAM_USED_H = layerHeight(RAM_USED_GB, RAM_TANK.w);

// ---------------------------------------------------------------------------
// Warna
// ---------------------------------------------------------------------------
export const COLORS = {
  text: "#f1f5f9",
  muted: "#94a3b8",
  vram: "#22c55e",
  ram: "#3b82f6",
  danger: "#ef4444",
  model4b: { light: "#fcd34d", dark: "#d97706", edge: "#92400e", text: "#451a03" },
  model30b: { light: "#d8b4fe", dark: "#7c3aed", edge: "#4c1d95", text: "#ffffff" },
};
export type BlockPalette = typeof COLORS.model4b;

// ---------------------------------------------------------------------------
// Garis waktu (frame absolut, 30 fps)
// ---------------------------------------------------------------------------
export const T = {
  scene2: 90, // 3 s
  scene3: 210, // 7 s
  scene4: 330, // 11 s
  badge: 372,
  closing: 376,
  fadeOut: 425,
};

/** Posisi grup laptop (kiri-atas, piksel kanvas) termasuk getaran. */
export const laptopPose = (f: number) => {
  const toLeft = springAt(f, T.scene2, { damping: 200 }, 18);
  const further = springAt(f, T.scene4, { damping: 200 }, 20);
  const baseX =
    interpolate(toLeft, [0, 1], [(WIDTH - LAPTOP.w) / 2, 100]) +
    interpolate(further, [0, 1], [0, -100]);
  const shake = interpolate(f, [262, 270, 324, 336], [0, 1, 1, 0], CLAMP);
  const x = baseX + (Math.sin(f * 2.7) * 10 + Math.sin(f * 5.3) * 3) * shake;
  const y = LAPTOP.y + Math.cos(f * 3.1) * 4 * shake;
  return { x, y, shake };
};

/** Laptop meredup saat adegan cloud. */
export const laptopDim = (f: number) =>
  interpolate(f, [T.scene4 + 4, T.scene4 + 22], [1, 0.4], CLAMP);

/** Tingkat "alarm" merah saat kehabisan memori (berkedip). */
export const alarmLevel = (f: number) =>
  interpolate(f, [266, 274, 326, 338], [0, 1, 1, 0], CLAMP) *
  (0.55 + 0.45 * Math.sin(f * 0.55));

// Awan (koordinat kanvas)
export const CLOUD = { x: 1070, y: 230, w: 820, h: 560 };
export const cloudFloat = (f: number) => Math.sin((f - T.scene4) * 0.06) * 6;
/** Titik bawah-tengah balok 30B saat berada di dalam awan. */
export const CLOUD_BLOCK_ANCHOR = {
  x: CLOUD.x + 410,
  y: CLOUD.y + 345 + blockSize(MODEL_30B_GB).h / 2,
};
