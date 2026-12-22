import { c, place, path, line, gradient, oval, box, text, ink, cream, gold, glint, star } from './draw.js';
import { drinks } from './game.js';
import { cup, leaf, orange } from './drinks.js';
import { vendor } from './people.js';
import { logo, accents } from './logo.js';
import { street } from './street.js';
export { street };

function canopy(count, width, y, height) {
  // Atap miring, tiap lipatan kain punya warna sisi dan pantulan sendiri.
  const start = -26;
  const edge = y + height;
  const bottom = width * 0.69;
  box(-10, edge + 7, start + width * count - 14, bottom, 14, '#2f162866');
  for (let i = 0; i < count; i++) {
    const x = start + i * width;
    const red = i % 2 === 0;
    const fill = red ? '#ff5542' : '#fff4d1';
    const shade = red ? '#d53639' : '#efbb84';
    const top = x * 0.92;
    const face = `M${x} ${edge} L${top} ${y} h${width * 0.92} L${x + width} ${edge}Z`;
    path(face, gradient(y, height, fill, red ? '#ff8260' : '#fffdf0'), ink, 4);
    place(x, edge);
    const ends = [0, 0, width * 0.48, width * 0.48];
    box(0, 0, width, bottom, ends, shade, ink, 4);
    box(2, 2, width - 4, bottom - 11, ends, fill);
    box(4, 3, width - 8, 6, 2, red ? '#ff9372' : '#fffef2');
    line(`M${width * 0.16} 16 v${width * 0.09}`, red ? '#ff9773' : '#ffffff', 5);
    c.restore();
  }
}
function wood(w, h, plank) {
  box(-10, 0, w + 10, h, 0, gradient(0, h, '#622e33', '#9b5035'), ink, 5);
  for (let y = 0; y < h; y += plank) {
    box(-4, y, w, 6, 2, '#612d2e');
    box(-4, y + 6, w, 4, 2, '#ffb35740');
    for (let k = 0; k < 4; k++) box(k * 119 + 9, y + 0.64 * plank, 39 + k * 10, 4, 2, '#72312d');
  }
  box(w - 19, 0, 32, h, 2, '#ce6936', ink, 5);
  box(w - 13, 0, 7, h, 0, '#ffac58');
  for (let dy = 143; dy < h; dy += 133) oval(w - 4, dy, 5, 5, '#e8ac6e', '#833a30', 2);
}
function cart(w, y, hero) {
  const center = (w - 16) / 2;
  box(-16, y, w, 224, 7, '#129d91', ink, 5);
  for (let pos = -154; pos < w - 170; pos += 63) {
    path(`M${pos} ${y + 177} l119 -155 h32 l-119 155Z`, '#1ab5a1');
  }
  box(-16, y, w, 30, 0, '#116673');
  box(-18, y - 9, w + 16, 24, 8, '#d76b32', ink, 5);
  box(-18, y - 22, w + 16, 22, 7, '#ffbd60', ink, 5);
  box(-10, y - 19, w - 1, 6, 3, '#ffec97');
  for (let i = 0; i < w; i += 93) box(i, y + 6, 56, 4, 2, '#a94529');
  box(12, y + 40, w - 57, hero ? 169 : 85, 14, null, '#ffed94', 4);
  if (hero) {
    place(center, y + 106, 1.41);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      path('M54 -18 H128 L117 -5 H54Z M54 1 H107 L96 14 H54Z M54 20 H87 L76 33 H54Z', '#ffdc51', ink, 3);
      leaf(21, 32, 1.15, 1.37);
      glint(141, 10, 8, '#fffad0');
      c.restore();
    }
    cup(0, 0, 0, 1.11, 0, 0.1, true);
    c.restore();
  } else {
    text('ES TEH NGEBUT', center, y + 85, 40, gold, ink, 8);
    for (const x of [39, w - 72]) glint(x, y + 83, 10, cream);
  }
}
function straws(x, y, s) {
  place(x, y, s);
  for (let i = 0; i < 5; i++) {
    place(-11 + 5 * i, -15, 1, (i - 2) * 0.22);
    box(-3, -72 + i % 2 * 9, 7, 63, 1, i % 2 ? '#6ddcca' : '#ff6654', ink, 2);
    for (let k = 0; k < 3; k++) line(`M-2 ${-60 + k * 10} l5 -3`, '#fff4ce', 2.5);
    c.restore();
  }
  path('M-26 -47 H26 L20 -3 Q0 3 -20 -3Z', '#56cfca', ink, 3.5);
  box(-29, -50, 58, 9, 3, '#a2f0cf', ink, 3.5);
  line('M-16 -34 L-13 -13', '#d4ffeb', 4);
  c.restore();
}
function citrus(x, y, s) {
  place(x, y, s);
  oval(0, 0, 49, 7, '#813a2e55');
  oval(0, -20, 24, 23, '#ff9322', ink, 3);
  leaf(2, -39, 0.7, 1.42);
  line('M-14 -25 Q-14 -30 -10 -32', '#ffdf6c', 4);
  orange(23, -15, 18);
  leaf(-15, 0, 0.77, -0.94);
  leaf(-21, 0, 0.65, -1.51);
  c.restore();
}
function chalkboard() {
  box(9, 213, 170, 162, 10, '#ed9d51', ink, 4);
  box(16, 220, 156, 148, 6, '#254d4e', '#843f30', 3);
  text('MENU', 94, 242, 21, '#ffdd6c');
  line('M34 242 H51 M137 242 H154 M32 258 Q92 255 156 258', '#fff1a4', 2);
  drinks.forEach((drink, i) => {
    const y = 279 + i * 34;
    oval(42, y, 12, 12, '#fff3c2');
    text(`${i + 1}`, 42, y + 1, 16, '#244447');
    text(drink, 65, y + 1, 18, cream, null, 0, 'left');
  });
}
export function stall(g) {
  wood(425, 414, 55);
  chalkboard();
  canopy(7, 69, 104, 49);
  cart(475, 435, false);
  straws(17, 417, 0.62);
  citrus(83, 417, 0.88);
  vendor(275, 299, 1.21, g.time, false);
  oval(409, 415, 60, 13, '#177371', ink);
  oval(409, 410, 60, 13, '#76dccc', ink);
  oval(409, 409, 46, 7, '#3da59f', '#d0f4cb', 2);
  if (g.selected >= 0) {
    const pop = Math.min(1, (g.time - g.made) / 0.25);
    const size = 1.1 + 0.1 * Math.sin(pop * Math.PI);
    cup(g.selected, 409, 410 - 46 * size, size, g.time);
    glint(451, 332, 7 + 4 * Math.sin(g.time * 6), '#fff3a7', ink);
  }
}
function trophy(x, y) {
  place(x, y);
  path('M-12 -9 H-21 Q-20 4 -8 4 H8 Q20 4 21 -9 H12', gold, ink, 3);
  path('M-14 -14 H14 Q14 4 3 7 L4 12 L11 13 L11 17 H-11 V13 L-4 12 L-3 7 Q-14 4 -14 -14Z', '#ffbc1c', ink, 3);
  star(0, -4, 6, '#fff6b5');
  c.restore();
}
export function title(time, best) {
  street(true);
  wood(420, 529, 81);
  canopy(5, 101, -30, 81);
  cart(546, 529, true);
  vendor(212, 299, 2.23, time, true);
  straws(18, 513, 1.28);
  citrus(473, 520, 1.28);
  glint(487, 338 + Math.sin(time * 3) * 5, 11, '#fff993', ink);
  logo(857, 228);
  accents(time);
  box(750, 562, 216, 52, 26, '#482635', cream, 3);
  trophy(787, 587);
  text('REKOR', 862, 590, 21, cream);
  text(String(best), 925, 590, best >= 1000 ? 17 : 23, gold);
}
