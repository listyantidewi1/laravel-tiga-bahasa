// Efek kecil: koin melompat, teks melayang, kepulan marah, percikan.
import { tulis } from './gambar.js';

let daftar = [];

export function bersihkanEfek() {
  daftar = [];
}

export function koin(x, y, lantai, n = 4) {
  for (let i = 0; i < n; i++) {
    daftar.push({
      jenis: 'koin', x, y, lantai,
      vx: (Math.random() - 0.5) * 300,
      vy: -380 - Math.random() * 260,
      umur: 0, maks: 1.0 + Math.random() * 0.4, putar: Math.random() * 6,
    });
  }
}

export function teks(isi, x, y, warna = '#fff', ukuran = 26) {
  daftar.push({ jenis: 'teks', isi, x, y, vx: 0, vy: -70, umur: 0, maks: 1.2, warna, ukuran });
}

export function kepul(x, y, warna, n = 6) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    daftar.push({
      jenis: 'kepul', x, y, warna,
      vx: Math.cos(a) * (40 + Math.random() * 70),
      vy: Math.sin(a) * (40 + Math.random() * 70) - 40,
      umur: 0, maks: 0.5 + Math.random() * 0.4, r: 6 + Math.random() * 8,
    });
  }
}

export function percik(x, y, warna, n = 8, daya = 220) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = daya * (0.4 + Math.random() * 0.6);
    daftar.push({
      jenis: 'percik', x, y, warna: Array.isArray(warna) ? warna[i % warna.length] : warna,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - daya * 0.5,
      umur: 0, maks: 0.5 + Math.random() * 0.5, r: 3 + Math.random() * 4, putar: Math.random() * 6,
    });
  }
}

export function updateEfek(dt) {
  for (const e of daftar) {
    e.umur += dt;
    if (e.jenis === 'koin') {
      e.vy += 1300 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.y > e.lantai) { e.y = e.lantai; e.vy *= -0.5; e.vx *= 0.7; }
    } else if (e.jenis === 'percik') {
      e.vy += 600 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    } else {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.jenis === 'teks') e.vy *= 1 - Math.min(1, dt * 2);
    }
  }
  daftar = daftar.filter((e) => e.umur < e.maks);
}

export function gambarEfek(ctx) {
  for (const e of daftar) {
    const k = e.umur / e.maks;
    ctx.save();
    ctx.globalAlpha = k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1;
    if (e.jenis === 'koin') {
      ctx.translate(e.x, e.y - 10);
      ctx.scale(Math.abs(Math.cos(e.umur * 12 + e.putar)) * 0.85 + 0.15, 1);
      ctx.fillStyle = '#f6c945';
      ctx.strokeStyle = '#b07d0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-2, -5, 4, 10);
    } else if (e.jenis === 'teks') {
      const s = e.umur < 0.12 ? 0.5 + (e.umur / 0.12) * 0.7 : 1 + Math.max(0, 0.2 - (e.umur - 0.12)) ;
      ctx.translate(e.x, e.y);
      ctx.scale(s, s);
      tulis(ctx, e.isi, 0, 0, e.ukuran, e.warna, { garis: '#2a1f2d', tebalGaris: 6 });
    } else if (e.jenis === 'kepul') {
      ctx.globalAlpha *= 0.7;
      ctx.fillStyle = e.warna;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (0.6 + k * 1.2), 0, 7); ctx.fill();
    } else {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.putar + e.umur * 8);
      ctx.fillStyle = e.warna;
      ctx.fillRect(-e.r, -e.r / 2, e.r * 2, e.r);
    }
    ctx.restore();
  }
}
