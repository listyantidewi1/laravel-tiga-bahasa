import { c, W, H, ink, cream, gold, place, box, oval, path, line, text, gradient, coin, heart, glint, star } from './draw.js';
import { game as g, drinks, firstX } from './game.js';
import { cup } from './drinks.js';
import { street, stall, title } from './scene.js';
import { customer } from './people.js';

const controls = [
  { x: 24, w: 278, key: '1' }, { x: 318, w: 278, key: '2' },
  { x: 612, w: 298, key: '3' }, { x: 934, w: 322, key: ' ' },
];

export function hitTest(x, y) {
  if (Math.hypot(1222 - x, 54 - y) < 35) return 'm';
  if (g.mode === 'title') return Math.abs(x - 858) < 195 && Math.abs(y - 486) < 48 ? 'enter' : '';
  if (g.mode !== 'play') return Math.abs(x - 640) < 205 && Math.abs(y - 506) < 50 ? 'enter' : '';
  if (Math.hypot(1144 - x, 54 - y) < 35) return 'p';
  if (y >= 597 && y <= 701) return controls.find(btn => x >= btn.x && x <= btn.x + btn.w)?.key;
}

function raised(x, y, w, h, r, fill = cream, shadow = '#d99a62', depth = 6) {
  box(x, y + depth + 4, w, h, r, '#54203243');
  box(x, y + depth, w, h, r, shadow, ink, 4);
  box(x, y, w, h, r, fill, ink, 4);
}
function keycap(key, x, y, w, size = 23) {
  box(x - w / 2, y - 19, w, 44, 10, '#bb8062', ink, 3);
  box(x - w / 2, y - 21, w, 40, 10, '#fff9e5', ink, 3);
  text(key, x, y, size);
}
function sound() {
  place(1222, 52);
  raised(-31, -31, 62, 62, 31, cream, '#edb576', 4);
  path('M-18 -6 H-11 L-2 -14 V14 L-11 6 H-18Z', ink, ink, 3);
  line(g.muted ? 'M6 -6 L17 6 M6 6 L17 -6' : 'M6 -7 Q13 0 6 7 M12 -13 Q25 0 12 13');
  c.restore();
}
function hud() {
  raised(25, 21, 214, 63, 26);
  coin(62, 52, 22);
  text('SKOR', 99, 42, 15, '#9c5140', null, 0, 'left');
  text(String(g.score), 99, 65, 30, ink, null, 0, 'left');
  raised(256, 21, 208, 63, 26);
  star(292, 51, 21, gold, ink, 3);
  text(`LEVEL ${g.level}`, 380, 44, 22);
  for (let i = 0; i < 5; i++) box(325 + i * 23, 61, 19, 9, 4, i < g.served % 5 ? gold : '#d8b297', ink, 2);
  raised(930, 21, 162, 63, 30);
  for (let i = 0; i < 3; i++) heart(962 + i * 49, 54, i < g.lives);
  raised(1113, 21, 62, 62, 31, cream, '#edb576', 4);
  for (const x of [1132, 1148]) box(x, 38, 9, 28, 3, ink);
}
function counter() {
  box(-8, 577, W + 16, 150, 0, gradient(577, 140, '#f0a34f', '#bd5b33'), ink, 5);
  box(0, 580, W, 6, 0, '#ffcf79');
  for (let i = 0; i < 3; i++) {
    const y = 607 + i * 45;
    box(0, y, W, 4, 0, '#9f4931');
    box(0, y + 4, W, 3, 0, '#ffb756');
  }
  controls.forEach(({ x, w, key }, i) => {
    const selected = i === g.selected;
    const serve = i === 3;
    const y = 598 + (serve && g.flash > 0 ? 5 : selected ? -6 : 0);
    const fill = serve ? gold : selected ? '#95edb2' : cream;
    raised(x, y, w, 92, 22, fill, serve ? '#f28a21' : selected ? '#28ab86' : '#e1ad74', 8);
    box(x + 7, y + 7, w - 14, 78, 16, null, '#ffffff80', 3);
    if (serve) {
      keycap('SPASI', x + 78, y + 46, 109, 23);
      text('Sajikan', x + 211, y + 48, 31);
      path(`M${x + 279} ${y + 36} l12 10 -12 10Z`, ink, ink, 4);
    } else {
      keycap(key, x + 48, y + 46, 43, 27);
      cup(i, x + 111, y + 49, 0.74, g.time);
      text(drinks[i], x + w / 2 + 62, y + 48, 28);
      if (selected) glint(x + w - 12, y + 8, 12, '#fff668', ink);
    }
  });
}

function bubble(person, first) {
  const ratio = Math.max(0, person.remaining / person.patience);
  const y = 229 + 3 * Math.sin(g.time * 3 + person.id);
  place(person.x, y);
  const shape = 'M-54 -69 H54 Q79 -69 79 -44 V40 Q79 64 54 64 H15 L0 80 L-15 64 H-54 Q-79 64 -79 40 V-44 Q-79 -69 -54 -69Z';
  c.translate(0, 5);
  path(shape, '#431f3160', ink, 4);
  c.translate(0, -5);
  path(shape, first ? '#ffdf61' : '#fffcf1', ink, 4);
  cup(person.order, 0, -20, 0.68, g.time);
  text(drinks[person.order], 0, 27, 22);
  box(-60, 43, 120, 12, 6, '#643e41', ink, 2);
  const color = ratio < 0.25 ? '#de3947' : ratio < 0.5 ? '#eaa01b' : '#18845e';
  if (ratio > 0) {
    box(-58, 45, 116 * ratio, 8, 4, color);
    box(-58, 45, 116 * ratio, 4.5, 3, ratio > 0.5 ? '#4ce59e' : '#fff7bb55');
  }
  if (ratio < 0.25) text('!', 51, -26, 35, '#ba1e39');
  if (first) {
    place(0, -87 + Math.sin(g.time * 6) * 3);
    path('M-19 -14 L0 -6 L19 -14 V-2 L0 10 L-19 -2Z', gold, ink, 4);
    c.restore();
  }
  c.restore();
}

function feedback(p) {
  const t = p.age;
  place(g.levelUp > 0 ? 820 : 679, 83 - Math.min(1, t) * 26);
  c.globalAlpha = Math.min(1, (1.25 - t) * 3);
  if (p.points) {
    coin(-53, -Math.sin(Math.min(1, t / 0.75) * Math.PI) * 43, 19);
    text(`+${p.points}`, 19, -10, 35, '#ffef63', ink, 7);
    if (p.points === 150) text('Cepat!', 17, 20, 22, 'white', ink, 6);
  } else text(p.reason, 0, -7, 31, '#ff8072', ink, 7);
  c.restore();
}
function play() {
  street(false);
  oval(firstX, 544, 88, 20, '#ffea8188', '#fff5a9', 4);
  for (const p of g.exits) {
    if (p.age < 0.84) customer(p, g.time, true);
  }
  stall(g);
  for (let i = g.queue.length - 1; i >= 0; i--) {
    const p = g.queue[i];
    if (p.x > W + 100) continue;
    customer(p, g.time, false);
    bubble(p, i === 0);
  }
  for (const p of g.exits) {
    if (!p.points || p.age >= 0.18) continue;
    const u = p.age / 0.18;
    cup(p.order, 409 + (p.x - 462) * u, 360 + u * 100 - 56 * Math.sin(u * Math.PI), 1.1 - 0.37 * u, g.time, -0.12 * u);
  }
  counter();
  hud();
  if (g.exits.length) feedback(g.exits.at(-1));
  if (g.levelUp > 0) text(`Level ${g.level}!`, 602, 60, 42, gold, ink, 9);
  if (g.hintTime > 0) text(g.hint, 652, 551, 26, 'white', ink, 7);
}

function startButton(label, x, y, time) {
  place(x, y + 3 * Math.sin(time * 3));
  raised(-194, -43, 388, 83, 38, gradient(-43, 80, '#ffe751', '#ffbd22'), '#f28a21', 8);
  line('M-166 -24 Q-159 -34 -140 -34 H142', '#fff798', 5);
  path('M-155 -14 L-155 14 L-133 0Z', ink, ink, 5);
  text(label, -42, 1, label.length > 6 ? 29 : 37);
  keycap('ENTER', 108, 1, 111);
  c.restore();
}
function dialog(time) {
  const pause = g.mode === 'pause';
  box(0, 0, W, H, 0, '#25172daa');
  raised(345, 136, 590, 448, 40, cream, '#e6a55e', 10);
  box(356, 147, 568, 425, 32, null, '#ffc471', 3);
  if (!pause) {
    for (const dir of [-1, 1]) {
      star(640 + dir * 74, 94, 19, gold, ink, 4);
      glint(640 + dir * 112, 114, 10, cream, ink);
    }
    cup(0, 640, 103, 1.25, time, -0.21, 'sad');
  }
  text(pause ? 'JEDA' : 'GAME OVER', 640, 218, 63, '#ae5237', ink, 11);
  text(pause ? 'JEDA' : 'GAME OVER', 640, 212, 63, gold, ink, 9);
  if (pause) {
    text('Buat minuman dengan 1, 2, atau 3.', 640, 304, 24);
    text('Tekan Spasi untuk menyajikannya', 640, 345, 24);
    text('ke pembeli paling depan.', 640, 378, 24);
  } else {
    text(`Level ${g.level}   •   ${g.served} terlayani`, 640, 272, 23, '#874230');
    box(400, 311, 480, 113, 24, '#ffdf93');
    box(639, 331, 3, 73, 2, '#da9a57');
    text('SKOR', 520, 342, 21);
    text(g.newRecord ? 'REKOR BARU!' : 'REKOR', 760, 342, 21);
    text(String(g.score), 520, 387, 45);
    text(String(g.best), 760, 387, 45);
  }
  startButton(pause ? 'LANJUT' : 'MAIN LAGI', 640, 503, time);
}
export function render(time) {
  if (g.mode === 'title') {
    title(time, g.best);
    startButton('MULAI', 858, 486, time);
  } else {
    play();
    if (g.mode === 'pause' || (g.mode === 'over' && g.overTime >= 0.45)) dialog(time);
  }
  sound();
}
