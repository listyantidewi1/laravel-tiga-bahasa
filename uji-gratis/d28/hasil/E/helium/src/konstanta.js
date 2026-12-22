export const LEBAR = 1280;
export const TINGGI = 720;

export const MENU = [
  {
    id: 'es_teh',
    tombol: '1',
    nama: 'Es Teh',
    warnaIsi: '#b85c1b',
    warnaAtas: '#e3963e',
    warnaBawah: '#7a3309',
    warnaAksen: '#f6d55c',
    warnaTombol: '#2f855a',
  },
  {
    id: 'es_jeruk',
    tombol: '2',
    nama: 'Es Jeruk',
    warnaIsi: '#f58216',
    warnaAtas: '#ffbe3d',
    warnaBawah: '#d95800',
    warnaAksen: '#fff1a8',
    warnaTombol: '#dd6b20',
  },
  {
    id: 'kopi_susu',
    tombol: '3',
    nama: 'Kopi Susu',
    warnaIsi: '#6e4528',
    warnaAtas: '#ebd3b5',
    warnaBawah: '#472814',
    warnaAksen: '#d7b48e',
    warnaTombol: '#6b4226',
  },
];

export const MENU_BY_ID = Object.fromEntries(MENU.map((m) => [m.id, m]));

export const MAKS_NYAWA = 3;
export const MAKS_ANTREAN = 5;
export const PEMBELI_PER_LEVEL = 5;

export const SKOR_DASAR = 100;
export const BONUS_CEPAT_MAKS = 60;
export const AMBANG_CEPAT = 0.55; // sisa kesabaran >= 55% dapat bonus cepat

// Koordinat tata letak panggung (ruang logis 1280x720)
export const POSISI_LANTAI_TROTOAR = 528;
export const POSISI_JALAN_ATAS = 574;
export const POSISI_WARUNG_X = 136;
export const POSISI_WARUNG_LEBAR = 310;
export const POSISI_MEJA_Y = 434;
export const POSISI_SERAH_X = 384;
export const POSISI_SERAH_Y = 414;

// Posisi berdiri antrean (indeks 0 = paling depan di dekat warung)
export const POSISI_ANTREAN_X = [534, 672, 810, 948, 1086];
export const POSISI_ANTREAN_Y = 548;
export const POSISI_MUNCUL_X = 1360;
export const POSISI_PERGI_KIRI_X = -130;
export const POSISI_PERGI_KANAN_X = 1390;

export function hitungKesabaranLevel(level) {
  // Level 1: 16s, makin pendek tiap level, batas bawah 6.5s
  return Math.max(6.5, 16 - (level - 1) * 1.45);
}

export function hitungJedaMunculLevel(level) {
  // Level 1: 3.1s - 4.1s, makin sering tiap level
  const dasar = Math.max(1.15, 3.2 - (level - 1) * 0.34);
  return dasar + Math.random() * 0.85;
}
