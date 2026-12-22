// Titik awal game. Ganti isi berkas ini (dan tambahkan berkas lain di src/) untuk membuat game-nya.
const kanvas = document.createElement('canvas');
kanvas.width = 1280;
kanvas.height = 720;
document.body.appendChild(kanvas);
const ctx = kanvas.getContext('2d');
ctx.fillStyle = '#20303a';
ctx.fillRect(0, 0, kanvas.width, kanvas.height);
ctx.fillStyle = '#fff';
ctx.font = '48px sans-serif';
ctx.fillText('Es Teh Ngebut (belum dibuat)', 340, 360);
