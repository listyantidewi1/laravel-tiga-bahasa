export const W = 1280, H = 720;
export const ink = '#402331', cream = '#fff7da', gold = '#ffca32';
export const canvas = document.createElement('canvas');
export let c = canvas.getContext('2d');
export function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  const density = Math.min(2, Math.max(1, scale * devicePixelRatio));
  canvas.width = Math.round(W * density);
  canvas.height = Math.round(H * density);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  c.scale(canvas.width / W, canvas.height / H);
  c.lineCap = c.lineJoin = 'round';
}

export function layer(draw) {
  const image = document.createElement('canvas');
  image.width = canvas.width;
  image.height = canvas.height;
  const old = c;
  c = image.getContext('2d');
  c.scale(image.width / W, image.height / H);
  c.lineCap = c.lineJoin = 'round';
  draw();
  c = old;
  return image;
}

export function place(x, y, scale = 1, rotation = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(scale, scale);
}
export function gradient(y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function paint(shape, fill, stroke, width) {
  if (fill) { c.fillStyle = fill; c.fill(shape); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(shape); }
}
export function path(d, fill, stroke, width = 4) {
  paint(new Path2D(d), fill, stroke, width);
}
export function line(d, stroke = ink, width = 4) { path(d, null, stroke, width); }
export function box(x, y, w, h, r, fill, stroke, width = 4) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  paint(p, fill, stroke, width);
}
export function oval(x, y, rx, ry, fill, stroke, width = 4) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  paint(p, fill, stroke, width);
}
export function text(str, x, y, size, fill = ink, stroke, width = 4, align = 'center') {
  c.font = `900 ${size}px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.strokeText(str, x, y); }
  c.fillStyle = fill;
  c.fillText(str, x, y);
  // Sedikit menebalkan font sistem di browser yang tidak punya bobot 900.
  c.strokeStyle = fill;
  c.lineWidth = size * 0.028;
  c.strokeText(str, x, y);
}
export function glint(x, y, r, fill = '#fffce1', stroke) {
  place(x, y, r / 15);
  path('M0 -19 Q2 -2 15 0 Q2 2 0 19 Q-2 2 -15 0 Q-2 -2 0 -19Z', fill, stroke, 2);
  c.restore();
}
export function star(x, y, r, fill, outline, width = 2) {
  place(x, y, r / 20);
  path('M0 -20 L6 -7 L20 -5 L10 5 L13 19 L0 12 L-13 19 L-10 5 L-20 -5 L-6 -7Z', fill, outline, width);
  c.restore();
}
export function coin(x, y, r) {
  oval(x, y + r * 0.11, r, r, '#db7420', ink, 3);
  oval(x, y, r, r, gold, ink, 3);
  oval(x, y, r * 0.75, r * 0.75, '#ffac20', '#ffec78', 3);
  star(x, y, r * 0.62, '#ffef78', '#d57520', 2.5);
  glint(x - r * 0.64, y - r * 0.64, r * 0.27);
}
export function heart(x, y, live) {
  place(x, y);
  const d = 'M0 -10 C-15 -29 -35 -6 0 17 C35 -6 15 -29 0 -10Z';
  path(d, live ? '#f43d4e' : '#c9a592', ink, 3.5);
  if (live) {
    path('M-17 -6 C-15 0 -8 6 0 10 Q13 2 17 -6 Q19 2 0 15 Q-19 2 -17 -6', '#c82c46');
    line('M-12 -6 Q-12 -11 -7 -11', '#fff5df', 3.5);
  }
  c.restore();
}
