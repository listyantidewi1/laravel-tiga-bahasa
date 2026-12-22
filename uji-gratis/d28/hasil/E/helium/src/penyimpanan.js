const KUNCI_SKOR = 'es_teh_ngebut_skor_tertinggi';

export function muatSkorTertinggi() {
  try {
    const mentah = window.localStorage.getItem(KUNCI_SKOR);
    const angka = Number(mentah);
    return Number.isFinite(angka) && angka > 0 ? Math.floor(angka) : 0;
  } catch {
    return 0;
  }
}

export function simpanSkorTertinggi(skor) {
  const bersih = Math.max(0, Math.floor(skor));
  try {
    window.localStorage.setItem(KUNCI_SKOR, String(bersih));
  } catch {
    // Abaikan bila localStorage tidak tersedia
  }
  return bersih;
}
