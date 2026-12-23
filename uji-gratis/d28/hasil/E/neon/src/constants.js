export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const STORAGE_KEY_HIGH_SCORE = 'es_teh_ngebut_high_score';

export const MAX_LIVES = 3;
export const CUSTOMERS_PER_LEVEL = 5;
export const MAX_QUEUE_SIZE = 5;

export const DRINKS = {
  1: {
    id: 'es_teh',
    key: '1',
    name: 'Es Teh',
    shortName: 'Es Teh',
    price: 100,
    liquidColor: '#b85318',
    liquidDark: '#7a2e08',
    liquidHighlight: '#e38a3e',
    accentColor: '#d97706',
    foamColor: null,
    hasIce: true,
    hasLemon: true,
    hasSteam: false,
    strawColor: '#ef4444',
    badgeBg: '#fef3c7',
    badgeBorder: '#d97706',
  },
  2: {
    id: 'es_jeruk',
    key: '2',
    name: 'Es Jeruk',
    shortName: 'Es Jeruk',
    price: 100,
    liquidColor: '#f59e0b',
    liquidDark: '#d97706',
    liquidHighlight: '#fde047',
    accentColor: '#ea580c',
    foamColor: '#fef9c3',
    hasIce: true,
    hasOrangeSlice: true,
    hasSteam: false,
    strawColor: '#16a34a',
    badgeBg: '#ffedd5',
    badgeBorder: '#ea580c',
  },
  3: {
    id: 'kopi_susu',
    key: '3',
    name: 'Kopi Susu',
    shortName: 'Kopi Susu',
    price: 100,
    liquidColor: '#6f4228',
    liquidDark: '#472816',
    liquidHighlight: '#a36e4c',
    accentColor: '#78350f',
    foamColor: '#f5e6d3',
    hasIce: true,
    hasSwirl: true,
    hasSteam: true,
    strawColor: '#f59e0b',
    badgeBg: '#ede0d4',
    badgeBorder: '#78350f',
  },
};

export const DRINK_KEYS = [1, 2, 3];

// Tata letak panggung (1280x720)
export const LAYOUT = {
  horizonY: 315,
  roadTopY: 315,
  roadBottomY: 465,
  sidewalkTopY: 465,
  sidewalkBottomY: 720,

  // Posisi warung di sisi kiri
  stallX: 86,
  stallY: 222,
  stallWidth: 356,
  stallHeight: 392,

  // Posisi meja saji (tempat gelas minuman yang sedang dibuat)
  counterServeX: 432,
  counterServeY: 448,

  // Titik berdiri antrean (slot 0 paling depan dekat warung, dst ke kanan)
  queueY: 575,
  queueSlotsX: [565, 705, 845, 985, 1125],
  spawnX: 1350,
  exitLeftX: -120,
  exitRightX: 1390,
};

export function getLevelConfig(level) {
  const lvl = Math.max(1, level);
  // Interval spawn makin cepat tiap level, minimum 1.15 detik
  const spawnInterval = Math.max(1.15, 3.1 - (lvl - 1) * 0.34);
  // Kesabaran makin pendek tiap level, minimum 5.8 detik
  const patience = Math.max(5.8, 12.5 - (lvl - 1) * 1.15);
  // Kecepatan jalan sedikit meningkat
  const walkSpeed = Math.min(340, 225 + (lvl - 1) * 18);
  return {
    spawnInterval,
    patience,
    walkSpeed,
  };
}
