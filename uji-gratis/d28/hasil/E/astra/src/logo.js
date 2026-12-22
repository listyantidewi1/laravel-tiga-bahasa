import { c, ink, cream, gold, path, line, gradient, place, glint } from './draw.js';
import { leaf, ice } from './drinks.js';

// Huruf tebal digambar satu per satu agar bentuk judul tidak bergantung pada font lokal.
const glyphs = {
  E: 'M3 3 L67 0 L67 23 L29 25 L29 39 L59 37 L59 58 L29 60 L29 76 L68 74 L68 98 L3 100Z',
  S: 'M65 7 L60 29 Q32 18 29 29 C26 39 70 37 70 67 Q70 113 1 95 L6 70 Q42 84 42 71 C42 61 1 65 1 34 Q1 -11 65 7Z',
  T: 'M0 0 L75 2 L74 28 L52 27 L53 99 L22 100 L23 27 L1 27Z',
  H: 'M2 2 L29 0 L29 36 L48 35 L48 1 L74 0 L74 98 L47 100 L47 61 L28 62 L28 99 L1 100Z',
  N: 'M1 99 L2 2 L29 0 L52 48 L49 2 L74 1 L74 98 L49 100 L25 51 L27 99Z',
  G: 'M72 8 L64 31 C17 6 14 90 51 74 L51 63 L39 64 L39 45 L74 44 L74 92 C-21 140 -23 -34 72 8Z',
  B: 'M2 3 Q70 -10 70 26 Q71 43 58 47 C85 56 82 108 2 99Z M29 22 L29 40 Q45 41 45 31 Q45 21 29 22Z M29 58 L29 78 Q48 79 48 68 Q48 57 29 58Z',
  U: 'M0 2 L28 0 L28 65 Q28 77 38 76 Q48 76 48 65 L48 2 L75 0 L75 66 C75 114 2 113 2 71Z',
};
const highlights = {
  E: 'M10 22 V10 L40 9', S: 'M11 28 Q13 10 37 10', T: 'M8 18 V8 H38',
  H: 'M10 25 V10 L20 9', N: 'M10 31 V10 L21 9', G: 'M14 30 Q20 10 42 10',
  B: 'M10 27 V10 L25 9', U: 'M9 28 V10 L19 9',
};

function word(str, x, y, size, colors) {
  place(x, y, size);
  c.transform(0.935, 0, -0.075, 1, 5, 0);
  const advance = ch => ch === ' ' ? 28 : ch === 'E' || ch === 'S' ? 79 : 85;
  const width = [...str].reduce((sum, ch) => sum + advance(ch), 0);
  const face = gradient(0, 100, ...colors);
  // Bordir putih terluar, kedalaman sisi huruf, lalu kilap di permukaan.
  for (const [dy, stroke, weight] of [[8, ink, 31], [0, ink, 31], [8, '#fffced', 26], [0, '#fffced', 26], [8, ink, 17], [0, ink, 17], [0, face, 3.2]]) {
    let cursor = -width / 2;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch !== ' ') {
        const rise = ((cursor + 38) / width) ** 2 * 34;
        place(cursor, dy + rise, 1, (cursor + 38) / width * 0.115);
        path(glyphs[ch], stroke, stroke, weight);
        if (stroke === face) line(highlights[ch], '#fffff0a8', 4.5);
        c.restore();
      }
      cursor += advance(ch);
    }
  }
  c.restore();
}
export function logo(x, y, scale = 1) {
  place(x, y, scale, -0.063);
  leaf(-44, -131, 2.35, -0.67);
  leaf(-43, -131, 2.18, 0.89);
  path('M-196 113 L251 111 Q-49 157 -276 178 L-222 150 L-289 146Z', '#ef4e34', ink, 8);
  path('M-252 145 L219 121 Q-75 154 -249 171 L-210 148Z', gold);
  word('ES TEH', 0, -138, 1.17, ['#ffffff', '#fffce0', '#ffdc8f']);
  word('NGEBUT', 0, -3, 1.255, ['#fff169', '#ffcf27', '#ff8a15']);
  path('M-251 -95 L-316 -126 L-297 -85 L-330 -88 L-281 -43 L-293 -70 L-265 -62Z', gold, ink, 5);
  path('M251 -71 L295 -120 L296 -87 L333 -104 L278 -40 L283 -70 L257 -48Z', gold, ink, 5);
  glint(-195, -124, 14, 'white');
  glint(219, 11, 14, 'white');
  c.restore();
}
export function accents(t) {
  const drift = Math.sin(t * 2);
  ice(1186, 328 + drift * 7, 1.75, 0.45 + drift * 0.15, ink);
  ice(1139, 383 - drift * 5, 1.16, -0.45 - drift * 0.15, ink);
  glint(551, 94 - drift * 5, 20 + drift * 3, '#fff68c', ink);
  glint(1177, 213, 16 - drift * 4, cream, ink);
  glint(529, 307, 12 - drift * 2, '#fff68c', ink);
  glint(1068, 69, 9 + drift * 3, 'white');
  glint(466, 164, 11 - drift * 2, 'white');
}
