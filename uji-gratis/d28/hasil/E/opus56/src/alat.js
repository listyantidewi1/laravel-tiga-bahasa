const HURUF = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const TINTA = '#2b1d16';

function warnai(c, isi, garisTepi, tebal) {
  if (isi) { c.fillStyle = isi; c.fill(); }
  if (garisTepi) { c.strokeStyle = garisTepi; c.lineWidth = tebal; c.lineJoin = 'round'; c.stroke(); }
}
function lintasan(c, titik) {
  c.beginPath();
  titik.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
}
export function kotak(c, x, y, w, h, r, isi, tepi, tebal = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, r); warnai(c, isi, tepi, tebal);
}
export function bulat(c, x, y, rx, ry, isi, tepi, tebal = 3) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); warnai(c, isi, tepi, tebal);
}
export function poli(c, titik, isi, tepi, tebal = 3) {
  lintasan(c, titik); c.closePath(); warnai(c, isi, tepi, tebal);
}
export function garis(c, titik, warna, tebal) {
  lintasan(c, titik); c.lineCap = 'round'; warnai(c, null, warna, tebal);
}
export function tulis(c, teks, x, y, px, warna, { rata = 'center', tepi, tebalTepi = 6 } = {}) {
  c.font = `bold ${px}px ${HURUF}`; c.textAlign = rata; c.textBaseline = 'middle';
  if (tepi) { c.strokeStyle = tepi; c.lineWidth = tebalTepi; c.lineJoin = 'round'; c.strokeText(teks, x, y); }
  c.fillStyle = warna; c.fillText(teks, x, y);
}
export function tombol(c, teks, x, y, w = 28, h = 28) {
  kotak(c, x - w / 2, y - h / 2 + 3, w, h, 6, '#b9a68c');
  kotak(c, x - w / 2, y - h / 2, w, h, 6, '#fffaf0', TINTA, 2);
  tulis(c, teks, x, y + 1, h * 0.58, TINTA);
}
