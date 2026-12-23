import { c, ink, place, path, line, gradient, oval, box, glint } from './draw.js';

export function leaf(x, y, size, angle) {
  place(x, y, size, angle);
  path('M0 0 Q-24 -11 -9 -36 Q14 -25 0 0Z', '#74cc44', ink, 3);
  line('M0 -1 L-6 -23', '#238248', 2.5);
  c.restore();
}

export function orange(x, y, r) {
  place(x, y, r / 20);
  oval(0, 0, 20, 20, '#ff911c', ink, 3);
  oval(0, 0, 16, 16, '#ffb71d', '#fff0ac', 3);
  for (let i = 0; i < 8; i++) {
    line('M0 0 L0 15', '#fff0ac', 1.7);
    c.rotate(Math.PI / 4);
  }
  c.restore();
}

export function ice(x, y, s, angle, outline) {
  place(x, y, s, angle);
  box(-10, -10, 20, 20, 5, '#bdf6ffad', outline || '#fff9e5', outline ? 2.5 : 1.6);
  line('M-6 -2 L-6 -5 Q-6 -6 -4 -6 L0 -6', 'white', 2.3);
  path('M-6 7 L7 -5 L7 4 Q6 8 -6 7', '#79c4e7a8');
  c.restore();
}

// Pusat gelas di (0,0), dasar di y=46, ujung sedotan di y=-62.
export function cup(type, x, y, scale, time = 0, tilt = 0, mascot = false) {
  place(x, y, scale, tilt);
  const coffee = type === 2;
  const tea = type === 0;
  const shades = tea ? ['#ffbc2e', '#da570f', '#9e3018']
    : coffee ? ['#592937', '#a46039', '#ffe1aa', '#ffdda4'] : ['#ffeb46', '#ffb514', '#ff7715'];
  if (coffee && time) {
    for (let i = -1; i <= 1; i += 2) {
      const sway = Math.sin(time * 3 + i) * 6;
      line(`M${i * 9} -43 q${-sway - 5} -6 0 -14 t${sway} -13`, '#fff7dfdb', 3);
    }
  }
  const glass = 'M-30 -26 L-23 39 Q-22 47 0 47 Q22 47 23 39 L30 -26Z';
  path(glass, '#fff4cf', ink, 4);
  const liquid = 'M-26 -23 L-20 37 Q-18 43 0 43 Q18 43 20 37 L26 -23Z';
  path(liquid, gradient(-22, 64, ...shades));
  if (coffee) {
    path('M-25 -17 Q-11 -13 -5 -3 T8 -2 Q13 -8 11 -13 Q20 5 6 10 Q-3 12 -8 3 T-24 -2', '#89442c');
    path('M-20 20 Q-12 11 -4 18 T21 7 L20 28 Q6 29 -20 20', '#fff1c3');
  }
  oval(0, -24, 29, 7, shades[0], ink, 2.7);
  if (!coffee) {
    place(11, -24, 1, 0.32);
    box(-4.2, -40, 8.4, 42, 1.5, '#fff9e6', ink, 3);
    for (let h = -37; h < -3; h += 11) path(`M-3 ${h} l6 3 v5 l-6 -3Z`, tea ? '#f3464d' : '#11ab78');
    c.restore();
    const bob = Math.sin(time * 4) * 1.8;
    ice(-13, -22 + bob, 0.87, -0.36);
    ice(5, -26 - bob, 0.83, 0.32);
    ice(13, -10 + bob, 0.68, -0.28);
    if (!mascot) ice(-6, 8 - bob, 0.64, 0.46);
    if (tea) {
      leaf(-14, -27, 0.55, -0.84);
      leaf(-12, -27, 0.51, 0.06);
    } else orange(-19, -30, 16);
  } else {
    path('M-24 -26 Q-28 -33 -15 -35 Q-10 -36 -6 -44 Q12 -46 13 -37 Q26 -37 25 -26 Q0 -20 -24 -26', '#fff4d3', ink, 3);
    line('M-14 -28 Q-6 -35 8 -31 M1 -38 L6 -37', '#db9956', 3);
  }
  path('M-32 -26 Q0 -18 32 -26 L32 -19 Q0 -11 -32 -19Z', '#fffcf0da', ink, 2.7);
  line('M-20 -10 L-17 17 M-16 24 L-15 28', '#fffdf0c9', 3.5);
  line('M20 1 L18 19', '#fff4c96b', 2.5);
  if (mascot) {
    for (const i of [-1, 1]) {
      oval(i * 10, 6, 3, 4.8, ink);
      oval(i * 10 - 1, 4, 1, 1.4, 'white');
      oval(i * 15, 13, 4, 2.2, '#ff8875');
    }
    if (mascot === 'sad') {
      line('M-5 16 Q0 10 5 16', ink, 2.2);
      line('M-15 -1 L-9 -4 M15 -1 L9 -4', ink, 2);
      oval(11, 14, 2, 3.5, '#a8f3fc', ink, 0.9);
    } else path('M-6 12 Q0 14 6 12 C6 22 -6 22 -6 12Z', '#ff8180', ink, 2.2);
  }
  glint(19, -16, 5 + Math.sin(time * 3));
  c.restore();
}
