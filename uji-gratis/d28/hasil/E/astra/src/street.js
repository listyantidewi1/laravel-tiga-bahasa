import { c, canvas, W, H, layer, box, path, line, oval, gradient, place } from './draw.js';

// Lapisan terjauh sengaja lebih pucat daripada pembeli di depan.
function cloud(x, y, s) {
  place(x, y, s);
  const shape = 'M-146 0 Q-149 -18 -111 -19 Q-104 -57 -55 -47 C-27 -140 77 -106 78 -48 Q124 -56 133 -18 Q172 -19 173 0Z';
  c.translate(0, 10);
  path(shape, '#c3f5ef');
  c.translate(0, -10);
  path(shape, '#fffce4');
  box(-174, 0, 54, 10, 5, '#fffce4');
  box(132, 0, 67, 9, 4, '#fffce4');
  box(-74, 22, 121, 7, 4, '#fffce4');
  box(55, 22, 18, 7, 4, '#fffce4');
  c.restore();
}
function foliage(x, y, scale, sunny = false) {
  place(x, y, scale);
  const edge = sunny ? '#285a48' : '#438671';
  const shape = 'M-73 0 Q-87 -34 -57 -35 Q-58 -60 -35 -58 C-22 -93 15 -86 23 -61 Q59 -68 56 -33 Q85 -28 71 0Z';
  path(shape, sunny ? '#279266' : '#5fb769', edge, 3);
  path('M-71 -21 Q-72 -34 -55 -34 Q-56 -60 -34 -56 C-22 -90 14 -83 21 -59 Q54 -68 54 -32 Q38 -45 30 -27 Q8 -40 -1 -24 Q-12 -17 -21 -29 Q-37 -40 -46 -23 Q-60 -30 -71 -21', sunny ? '#79c640' : '#a7d954');
  path('M-51 -43 Q-47 -58 -33 -53 Q-12 -94 14 -65 Q-11 -71 -20 -49 Q-40 -55 -51 -43', '#d5e86a');
  for (const [a, b] of [[-38,-40],[-6,-58],[5,-50],[32,-46],[41,-41],[-17,-11]]) {
    oval(a, b, 5, 3, '#e0eb7788');
  }
  c.restore();
}
function palm(x, y, s) {
  place(x, y, s);
  path('M-6 17 Q30 90 -3 216 L31 216 Q49 79 6 5Z', '#b37a51', '#635351', 4);
  for (let i = 2; i < 10; i++) line(`M14 ${i * 21} l14 -6`, '#89594b', 4);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 3; i++) {
      place(0, 0, 1 - i * 0.12, (side < 0 ? -0.67 : -0.49) + i * 0.61);
      path('M-4 10 C6 -34 87 -66 138 12 Q114 -4 98 0 L81 -15 L85 0 H61 L49 -13 L51 2 Q28 0 0 15Z', ['#9cd355', '#68bd58', '#38a16a'][i], '#337963', 3);
      path('M-1 11 Q49 -43 130 5 Q89 -28 49 -18 Q10 -11 -1 11', '#d5e977');
      c.restore();
    }
    c.restore();
  }
  c.restore();
}
function house(x, y, s, walls, roof) {
  place(x, y, s);
  const edge = '#8b5c55';
  box(-91, -106, 182, 106, 0, walls, edge, 3);
  box(-90, -100, 179, 23, 1, '#9e504040');
  box(-90, -14, 179, 14, 0, '#cd7957');
  for (const dx of [-53, 53]) {
    box(dx - 21, -68, 42, 43, 2, '#fff4c6', edge, 3);
    box(dx - 16, -64, 32, 34, 0, '#57acb4');
    path(`M${dx - 16} -38 l30 -26 h-13 l-17 14Z`, '#a9e1ce');
    box(dx - 2, -66, 4, 37, 0, '#fff4c6');
    box(dx - 25, -28, 50, 6, 2, '#ffedb9', edge, 2);
  }
  box(-20, -70, 40, 70, 1, '#a85844', edge, 3);
  box(-14, -63, 28, 63, 1, '#754853');
  for (let i = 0; i < 3; i++) box(-14 + i * 10, -87, 7, 9, 1, edge);
  path('M-110 -99 L-61 -142 H59 L110 -99 Q0 -88 -110 -99Z', roof, edge, 4);
  for (let i = -4; i <= 4; i++) line(`M${i * 14} -137 L${i * 22} -102`, '#ffb264', 4);
  line('M-77 -122 H78 M-96 -109 H94', '#ae5650', 2.2);
  box(-73, -148, 146, 10, 4, '#e67544', edge, 3);
  box(-111, -102, 222, 10, 4, '#ffba68', edge, 3);
  c.restore();
}
function flag(x, y, s) {
  place(x, y, s);
  line('M0 8 V-167', '#78504c', 5);
  oval(0, -167, 4, 5, '#ffd359', '#9e5940', 2);
  path('M0 -162 C22 -176 37 -150 65 -162 L65 -122 C36 -110 26 -136 0 -122Z', '#fffadf', '#aa6554', 2);
  path('M1 -162 C22 -176 37 -150 65 -162 L65 -142 C39 -130 21 -156 1 -142Z', '#f04b40');
  c.restore();
}
function wires(x, y, scale) {
  place(x, y, scale);
  const col = '#65566a';
  box(-5, -7, 11, 326, 2, '#9f7a64', col, 3);
  for (const dx of [-28, 28]) box(dx - 4, -2, 8, 17, 2, '#705968');
  box(-38, 10, 76, 7, 2, col);
  box(-19, 24, 38, 5, 1, col);
  line('M-1000 -100 Q-454 137 -28 2 Q149 63 501 -109 M-940 -50 Q-530 163 28 2 Q223 76 505 -100', '#52475cc9', 2.4);
  c.restore();
}
function paintStreet(hero) {
  const road = hero ? 530 : 375;
  box(0, 0, W, H, 0, gradient(0, road, '#43c7f4', '#92e9f7', '#ffefa6'));
  if (hero) {
    place(848, 273);
    for (let i = 0; i < 24; i++) {
      c.rotate(Math.PI / 12);
      path('M0 0 L-72 -784 L36 -784Z', '#ffffdf35');
    }
    c.restore();
    cloud(474, 180, 0.96);
    cloud(1212, 201, 0.84);
    cloud(653, 364, 1.1);
    cloud(1060, 373, 1.5);
  } else {
    cloud(531, 111, 0.67);
    cloud(991, 158, 1);
    cloud(815, 98, 0.3);
  }
  place(0, road - 21);
  path('M0 0 V-128 Q220 -215 358 -108 Q480 -144 611 -74 Q705 -172 763 -153 T897 -95 Q1046 -266 1154 -165 L1280 -90 V0Z', '#72c9b1');
  path('M0 0 V-40 Q469 -83 574 -41 Q680 -132 839 -88 Q921 -75 1047 -141 T1280 -85 V0Z', '#4eae91');
  for (let i = 0; i < 12; i++) foliage(390 + i * 92, -17, 0.82 + i % 3 * 0.27);
  if (!hero) wires(1110, -277, 0.92);
  else wires(455, -240, 0.82);
  palm(1170, hero ? -209 : -184, hero ? 1.04 : 0.93);
  palm(567, -176, 0.85);
  house(681, 0, 0.93, '#f6c578', '#e86638');
  house(951, 0, 0.7, '#ffdf9c', '#be5344');
  house(1228, 0, 0.83, '#f4af78', '#e46847');
  flag(1073, 0, 0.91);
  for (const [x, s] of [[456, 0.9], [536, 0.52], [767, 0.52], [817, 0.78], [877, 0.63], [1040, 0.36], [1125, 0.75], [1271, 0.5]]) foliage(x, 0, s);
  box(0, -5, W, 9, 0, '#b6d55d');
  box(0, 1, W, 7, 0, '#ffd189');
  for (let i = 0; i < 31; i++) box(43 * i, 8, 43, 13, 0, i % 2 ? '#665866' : '#ffedc6');
  // Lapisan cahaya menjaga kontras siluet karakter dengan latar ramai.
  box(0, -280, W, 301, 0, gradient(-280, 301, '#fff4c400', '#ffedc130', hero ? '#fff7d608' : '#ffefc232'));
  c.restore();
  const curb = hero ? 625 : 473;
  box(0, road, W, curb - road, 0, gradient(road, 106, '#7d717f', '#a08a88'));
  box(0, road, W, 9, 0, '#53476344');
  box(0, road + 14, W, 3, 0, '#ffe0ad');
  for (let i = 0; i < 9; i++) box(i * 156, road + 47, 91, 7, 2, '#fff4d2');
  box(0, curb - 19, W, 4, 0, '#ffe0ad');
  box(0, curb, W, 245, 0, '#ffc982');
  box(0, curb - 3, W, 9, 0, '#ffe6a1');
  for (let i = 0; i < 16; i++) {
    const dx = i * 96, slope = (i - 6) * 8;
    line(`M${dx} ${curb - 3} l${slope} 111`, '#df966e', 2.8);
    line(`M${dx + 4} ${curb - 3} l${slope} 111`, '#ffe3a2', 3);
  }
  box(0, curb + 28, W, 3, 0, '#de9468');
  box(0, curb + 31, W, 4, 0, '#ffdc92');
  for (let i = 0; i < 33; i++) {
    const x = (i * 163) % W, y = curb + 11 + i * 53 % 86;
    box(x, y, 7 + (i * 7) % 9, 4, 2, '#eaa066');
    box(x + 18, y, 4, 4, 2, '#eaa066');
  }
  if (hero) {
    foliage(1275, 735, 1.38, true);
    foliage(1175, 728, 0.81, true);
    foliage(587, 739, 1.03, true);
  }
}

// Gambar ulang latar hanya saat berganti adegan atau ukuran layar.
let backdrop, wasTitle;
export function street(hero) {
  if (!backdrop || wasTitle !== hero || backdrop.width !== canvas.width) {
    backdrop = layer(() => paintStreet(hero));
    wasTitle = hero;
  }
  c.drawImage(backdrop, 0, 0, W, H);
}
