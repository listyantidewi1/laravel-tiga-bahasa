import { c, ink, cream, gold, place, path, line, oval, box, star } from './draw.js';
import { cup } from './drinks.js';

const skinTones = ['#ffbd80', '#e3925e', '#ffce95', '#b96c4f', '#f6a36c'];
const shirts = ['#3bafaa', '#ff7152', '#f9c52e', '#8884ed', '#ec6490', '#59b8f4', '#99ca47', '#e67837'];
const hairColors = ['#412936', '#602f2b', '#2c2637', '#844332'];

function face(skin, expression, blink = false) {
  oval(-57, 13, 12, 15, skin, ink);
  oval(57, 13, 12, 15, skin, ink);
  const shape = 'M-56 -4 C-54 -64 51 -64 56 -5 L56 15 C57 65 -57 65 -56 15Z';
  path(shape, skin, ink, 4.5);
  path('M-54 14 Q-54 21 -48 27 C-29 48 37 51 54 13 C54 61 -52 64 -54 14', '#a53b393f');
  for (const i of [-1, 1]) {
    const x = i * 26;
    oval(i * 39, 22, 9, 5, '#ed645c88');
    if (expression === 'angry') {
      line(`M${x - i * 9} 2 l${i * 18} -8`, ink, 5);
      oval(x, 11, 4, 6, ink);
    } else if (expression === 'happy' || blink) {
      line(`M${x - 7} 12 q7 -12 14 0`, ink, 4.5);
    } else {
      oval(x, 9, 5.7, 9, ink);
      oval(x - 1.5, 5.5, 2, 2.3, 'white');
      line(`M${x - 6} -6 q6 -4 12 0`, ink, 3);
    }
  }
  if (expression === 'angry') line('M-9 30 Q0 20 9 30');
  else if (expression === 'happy' || expression === 'smile') {
    path('M-12 20 Q0 23 12 20 C10 41 -10 41 -12 20Z', '#7d3137', ink, 3.5);
    path('M-7 30 Q0 25 7 30 Q0 37 -7 30', '#ff8386');
  } else line('M-7 23 Q0 31 7 23', ink, 3.3);
}
function hair(color, style) {
  const bangs = style % 2 ?
    'Q43 14 17 -24 Q11 -6 -6 -6 L-4 -16 Q-29 4 -48 -4 L-53 10' :
    'Q41 9 32 -19 Q15 2 -17 -4 L-9 -14 Q-31 -2 -46 -4 L-53 10';
  path(`M-53 10 C-84 -81 76 -82 55 10 ${bangs}Z`, color, ink, 4.5);
  line('M-39 -25 Q-31 -37 -16 -39 M-8 -40 L-4 -40', '#ffbe8b51', 6);
}
function cap(color, vendor) {
  path('M-58 -25 C-57 -85 61 -89 59 -15 Q25 -35 -58 -25Z', color, ink, 4.5);
  path('M-43 -33 Q-34 -63 -9 -64 Q-28 -51 -27 -35', '#fff4bb66');
  oval(9, -68, 7, 4, color, ink, 3);
  path('M-58 -26 Q-8 -46 52 -24 L58 -12 Q9 -28 -49 -9 Q-90 1 -77 -14Z', color, ink, 4);
  line('M-69 -11 Q-44 -25 -14 -26', '#fff4bc', 3.5);
  star(2, -48, 10, vendor ? gold : cream, ink, 3);
}
function glasses() {
  for (const i of [-1, 1]) oval(i * 26, 9, 17, 16, '#edf9ff20', ink, 3);
  line('M-9 9 Q0 5 9 9 M43 6 L55 2 M-43 6 L-55 2', ink, 3);
}
export function customer(p, time, leaving) {
  const style = p.id % 8;
  const color = shirts[style], skin = skinTones[p.id % 5], locks = hairColors[p.id % 4];
  const walk = leaving || p.moving;
  const step = Math.sin(time * 18 + p.id);
  const tired = p.remaining / p.patience < 0.25;
  const angry = leaving ? !p.points : tired;
  const slide = leaving ? Math.max(0, p.age - 0.24) * Math.max(870, (p.x - 330) / 0.59) : 0;
  const jump = leaving ? Math.max(0, Math.sin(p.age * 11)) * 25 : 0;
  const size = [1, 0.94, 1.03, 0.98, 0.95, 1, 0.96, 1.02][style];
  place(p.x - slide, 548, size);
  oval(0, -1, 65, 12, '#54243e46');
  c.translate(0, -jump);
  for (const i of [-1, 1]) {
    place(i * 20, -39, 1, walk ? i * step * 0.52 : 0);
    box(-12, -7, 25, 41, 10, '#424264', ink);
    box(-18, 22, 33, 17, 7, cream, ink);
    line('M-15 32 H11', color, 4);
    c.restore();
  }
  const bob = walk ? -Math.abs(step) * 7 : Math.sin(time * 3 + p.id) * 2;
  c.translate(0, bob);
  if (style === 1 || style === 4) box(-57, -175, 118, 101, 42, locks, ink);
  path('M-42 -42 L-36 -86 Q-32 -111 0 -111 Q32 -111 36 -86 L42 -42 Q0 -31 -42 -42Z', color, ink, 4.5);
  path('M-39 -53 Q-13 -41 23 -55 L30 -88 L39 -44 Q-2 -36 -39 -44', '#3e1e3730');
  if (style % 3 === 0) {
    path('M-26 -100 L0 -72 L19 -100Z', cream, ink, 3);
    for (const y of [-63, -52]) oval(-3, y, 2.8, 2.8, ink);
  } else if (style % 3 === 1) {
    line('M-36 -66 H34 M-36 -55 H36', '#fff5d5', 5);
  } else star(-6, -67, 13, cream, ink, 3);
  for (const i of [-1, 1]) {
    place(i * 39, -81, 1, -i * (0.22 + (walk ? step * 0.36 : 0)));
    box(-10, 4, 21, 35, 10, skin, ink);
    box(-13, -10, 27, 30, 10, color, ink);
    c.restore();
  }
  place(-6, -142, 1, angry ? Math.sin(time * 24) * 0.045 : -0.04);
  if (style === 4 || style === 1) {
    oval(42, -40, 27, 28, locks, ink);
    if (style === 4) oval(-42, -40, 27, 28, locks, ink);
  }
  face(skin, angry ? 'angry' : leaving ? 'happy' : '', (time + p.id) % 3.8 < 0.1);
  hair(locks, style);
  if (style === 0 || style === 5) cap(style === 0 ? gold : '#f3664d');
  if (style === 2 || style === 5) glasses();
  if (style === 1 || style === 4) {
    star(42, -19, 12, gold, ink, 3);
    star(30, -29, 7, cream);
  }
  if (style === 3) {
    path('M-51 -22 L-44 -56 Q0 -63 43 -56 L50 -22 Q0 -36 -51 -22', '#373047', ink);
    line('M-35 -48 L-17 -50', '#66526b', 4);
  }
  if (style === 6) {
    path('M-3 22 Q-17 12 -26 28 Q-9 35 0 26 Q13 36 24 28 Q15 12 -3 22', locks, ink, 2);
  }
  if (style === 7) {
    line('M-58 5 C-75 -83 77 -83 58 5', ink, 11);
    for (const i of [-1, 1]) box(i * 60 - 10, -7, 21, 37, 10, gold, ink);
  }
  if (angry) {
    line('M34 -46 Q42 -45 40 -55 M49 -55 Q47 -46 56 -46 M34 -38 Q43 -38 41 -29 M49 -29 Q47 -37 56 -38', cream, 8);
    line('M34 -46 Q42 -45 40 -55 M49 -55 Q47 -46 56 -46 M34 -38 Q43 -38 41 -29 M49 -29 Q47 -37 56 -38', '#dd293c', 4);
  }
  c.restore();
  if (leaving && p.points && p.age >= 0.18) cup(p.order, -53, -75, 0.73, time, -0.12);
  c.restore();
}

export function vendor(x, y, scale, t, hero) {
  place(x, y + Math.sin(3 * t) * 2, scale);
  const skin = '#ffb271';
  oval(-49, 0, 28, 54, '#4d2a32', ink);
  path('M-64 98 Q-73 35 0 37 Q73 35 64 98Z', cream, ink, 4);
  path('M-45 102 L-37 47 L-25 45 L-23 69 H23 L25 45 L37 47 L45 102Z', '#22b79a', ink, 3.7);
  for (const i of [-1, 1]) oval(30 * i, 74, 3, 3, gold, ink, 1.5);
  place(0, 0, 1, hero ? -0.09 : 0.04);
  c.scale(-1, 1);
  face(skin, 'smile', t % 4 > 3.87);
  hair('#4c2a30', 0);
  cap('#fb5342', true);
  c.restore();
  if (hero) {
    place(80, 49, 1, Math.sin(t * 3) * 0.065);
    oval(-10, 10, 23, 19, skin, ink);
    cup(0, 6, -15, 1.15, t, 0.13, true);
    box(-30, 0, 21, 24, 10, skin, ink, 3.5);
    c.restore();
  }
  oval(-48, 94, 17, 12, skin, ink);
  if (hero) {
    line('M-56 104 l1 -6 M-46 105 l1 -6', '#b7553f', 1.9);
    line('M-53 87 l5 -1', '#ffd498', 2);
    path('M-27 90 H18 V96 H-27Z', '#10a38d');
    line('M-23 93 H14', '#81daa8', 1.8);
  } else oval(47, 94, 17, 12, skin, ink);
  c.restore();
}
