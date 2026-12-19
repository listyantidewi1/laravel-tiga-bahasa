import { jalankanGame } from './game.js';

document.body.style.display = 'flex';
document.body.style.alignItems = 'center';
document.body.style.justifyContent = 'center';
document.body.style.background = '#121815';

const kanvas = document.createElement('canvas');
kanvas.style.width = 'min(100vw, calc(100vh * 16 / 9))';
kanvas.style.height = 'min(100vh, calc(100vw * 9 / 16))';
kanvas.style.display = 'block';
kanvas.style.cursor = 'pointer';
kanvas.setAttribute('aria-label', 'Game Es Teh Ngebut');
document.body.appendChild(kanvas);

jalankanGame(kanvas);
