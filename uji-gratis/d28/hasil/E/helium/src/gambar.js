import {
  LEBAR,
  TINGGI,
  MENU,
  MENU_BY_ID,
  MAKS_NYAWA,
  PEMBELI_PER_LEVEL,
  POSISI_LANTAI_TROTOAR,
  POSISI_JALAN_ATAS,
  POSISI_WARUNG_X,
  POSISI_WARUNG_LEBAR,
  POSISI_MEJA_Y,
  POSISI_SERAH_X,
  POSISI_SERAH_Y,
} from './konstanta.js';
import { gambarIkonMinuman, gambarPembeli } from './pembeli.js';

export function gambarDunia(ctx, state) {
  const { waktu, layarGetar, kilatMerah } = state;

  ctx.save();
  if (layarGetar > 0.01) {
    const kuat = layarGetar * 12;
    const ox = (Math.random() * 2 - 1) * kuat;
    const oy = (Math.random() * 2 - 1) * kuat;
    ctx.translate(ox, oy);
  }

  gambarLatar(ctx, waktu, state.kendaraan);
  gambarWarung(ctx, state);
  gambarPenjual(ctx, state);

  // Gambar minuman yang sedang diracik/dipegang di atas meja serah
  if (state.minumanAktif && state.mode === 'main') {
    const animPop = Math.min(1, state.animMinuman);
    const skalaPop = 0.65 + Math.sin(animPop * Math.PI * 0.65) * 0.55;
    const geserX = state.animSerah > 0 ? state.animSerah * 92 : 0;
    const geserY = state.animSerah > 0 ? -Math.sin(state.animSerah * Math.PI) * 32 : 0;

    ctx.save();
    ctx.translate(POSISI_SERAH_X + geserX, POSISI_SERAH_Y - 16 + geserY);
    ctx.fillStyle = 'rgba(255, 240, 175, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 4, 34 * skalaPop, 0, Math.PI * 2);
    ctx.fill();
    gambarIkonMinuman(ctx, state.minumanAktif, 0, 0, 1.15 * skalaPop, waktu, true);
    ctx.restore();
  }

  // Gambar semua pembeli (keluar dulu di belakang, lalu antrean dari belakang ke depan)
  const tampilGelembung = state.mode === 'main';
  for (const p of state.pembeliKeluar) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    gambarPembeli(ctx, p, waktu, false, false);
    ctx.restore();
  }
  for (let i = state.antrean.length - 1; i >= 0; i--) {
    gambarPembeli(ctx, state.antrean[i], waktu, i === 0 && tampilGelembung, tampilGelembung);
  }

  // Efek partikel & teks melayang
  gambarPartikel(ctx, state.partikel);
  gambarTeksMelayang(ctx, state.teksMelayang);

  // Kilat merah tipis di tepi layar saat nyawa berkurang / salah
  if (kilatMerah > 0.01) {
    const grad = ctx.createRadialGradient(LEBAR / 2, TINGGI / 2, 260, LEBAR / 2, TINGGI / 2, 760);
    grad.addColorStop(0, 'rgba(229,62,62,0)');
    grad.addColorStop(1, `rgba(229,62,62,${(kilatMerah * 0.48).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LEBAR, TINGGI);
  }

  ctx.restore();

  // HUD & overlay di luar getaran layar agar tetap tajam dan mudah dibaca
  if (state.mode === 'main') {
    gambarHUD(ctx, state);
    gambarPanelKontrol(ctx, state);
    if (state.bannerLevelTimer > 0) {
      gambarBannerLevel(ctx, state.level, state.bannerLevelTimer);
    }
  } else if (state.mode === 'judul') {
    gambarLayarJudul(ctx, state);
  } else if (state.mode === 'gameover') {
    gambarHUD(ctx, state);
    gambarLayarGameOver(ctx, state);
  }
}

function gambarLatar(ctx, waktu, kendaraan) {
  // Langit sore cerah hangat (golden hour tropis)
  const langit = ctx.createLinearGradient(0, 0, 0, POSISI_LANTAI_TROTOAR);
  langit.addColorStop(0, '#4ca3d9');
  langit.addColorStop(0.42, '#86ccf0');
  langit.addColorStop(0.75, '#ffe3a8');
  langit.addColorStop(1, '#ffc47d');
  ctx.fillStyle = langit;
  ctx.fillRect(0, 0, LEBAR, POSISI_LANTAI_TROTOAR);

  // Matahari sore lembut
  const mX = 1090;
  const mY = 128;
  const aura = ctx.createRadialGradient(mX, mY, 18, mX, mY, 160);
  aura.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
  aura.addColorStop(0.35, 'rgba(255, 224, 130, 0.42)');
  aura.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(mX, mY, 160, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(mX, mY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Awan bergerak lambat
  gambarAwan(ctx, (waktu * 14 + 140) % (LEBAR + 260) - 130, 118, 1.05);
  gambarAwan(ctx, (waktu * 9 + 620) % (LEBAR + 260) - 130, 92, 0.8);
  gambarAwan(ctx, (waktu * 11 + 980) % (LEBAR + 260) - 130, 175, 0.9);

  // Siluet perbukitan jauh
  ctx.fillStyle = '#89b799';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.quadraticCurveTo(210, 295, 420, 365);
  ctx.quadraticCurveTo(690, 285, 960, 365);
  ctx.quadraticCurveTo(1140, 320, LEBAR, 375);
  ctx.lineTo(LEBAR, POSISI_LANTAI_TROTOAR);
  ctx.lineTo(0, POSISI_LANTAI_TROTOAR);
  ctx.closePath();
  ctx.fill();

  // Deretan ruko/rumah jauh bergaya tropis
  const bangunan = [
    [410, 305, 92, 160, '#e9d8be', '#b86342'],
    [515, 270, 110, 195, '#d8e2dc', '#4b7a78'],
    [640, 318, 86, 147, '#f2d0a4', '#b86b35'],
    [745, 288, 116, 177, '#e2e8f0', '#5b6f8e'],
    [880, 325, 95, 140, '#f4d9c6', '#c05c4f'],
    [995, 295, 120, 170, '#dfeccf', '#4e805b'],
    [1135, 312, 108, 153, '#f3e3bd', '#b57b3c'],
  ];
  for (const [bx, by, bw, bh, warnaDinding, warnaAtap] of bangunan) {
    ctx.fillStyle = warnaDinding;
    ctx.fillRect(bx, by, bw, bh);
    // Atap miring
    ctx.fillStyle = warnaAtap;
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + 6);
    ctx.lineTo(bx + bw / 2, by - 26);
    ctx.lineTo(bx + bw + 10, by + 6);
    ctx.closePath();
    ctx.fill();
    // Jendela kecil
    ctx.fillStyle = 'rgba(255, 240, 195, 0.72)';
    for (let jx = bx + 14; jx < bx + bw - 22; jx += 28) {
      for (let jy = by + 26; jy < by + 100; jy += 34) {
        ctx.fillRect(jx, jy, 16, 20);
      }
    }
  }

  // Pohon tropis rindang di belakang warung dan kanan jalan
  gambarPohon(ctx, 56, 375, 1.15);
  gambarPohon(ctx, 438, 392, 0.92);
  gambarPohon(ctx, 1045, 385, 1.08);
  gambarPohon(ctx, 1218, 398, 0.96);

  // Tiang listrik & kabel melengkung khas pinggir jalan
  ctx.strokeStyle = '#3a424c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(680, 120);
  ctx.lineTo(680, 492);
  ctx.moveTo(1165, 145);
  ctx.lineTo(1165, 492);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(652, 138);
  ctx.lineTo(708, 138);
  ctx.moveTo(1140, 160);
  ctx.lineTo(1190, 160);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(35,40,48,0.52)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    const oy = i * 16;
    ctx.beginPath();
    ctx.moveTo(0, 132 + oy);
    ctx.quadraticCurveTo(340, 178 + oy, 680, 138 + oy);
    ctx.quadraticCurveTo(920, 194 + oy, 1165, 160 + oy);
    ctx.quadraticCurveTo(1240, 178 + oy, LEBAR, 152 + oy);
    ctx.stroke();
  }

  // Pagar tembok rendah pinggir trotoar
  ctx.fillStyle = '#c8b8a2';
  ctx.fillRect(0, 446, LEBAR, 82);
  ctx.fillStyle = '#9c8b75';
  ctx.fillRect(0, 442, LEBAR, 9);
  ctx.fillStyle = 'rgba(80,60,40,0.12)';
  for (let px = 0; px < LEBAR; px += 92) {
    ctx.fillRect(px, 451, 4, 77);
  }

  // Pot tanaman hias di trotoar
  for (const tx of [474, 1205]) {
    ctx.fillStyle = '#b4532a';
    ctx.beginPath();
    ctx.moveTo(tx - 18, 502);
    ctx.lineTo(tx + 18, 502);
    ctx.lineTo(tx + 13, 528);
    ctx.lineTo(tx - 13, 528);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2f855a';
    ctx.beginPath();
    ctx.ellipse(tx - 10, 492, 12, 18, -0.45, 0, Math.PI * 2);
    ctx.ellipse(tx + 10, 492, 12, 18, 0.45, 0, Math.PI * 2);
    ctx.ellipse(tx, 486, 11, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Trotoar berpaving
  const gradTrotoar = ctx.createLinearGradient(0, POSISI_LANTAI_TROTOAR, 0, POSISI_JALAN_ATAS);
  gradTrotoar.addColorStop(0, '#cfc2ae');
  gradTrotoar.addColorStop(1, '#b5a690');
  ctx.fillStyle = gradTrotoar;
  ctx.fillRect(0, POSISI_LANTAI_TROTOAR, LEBAR, POSISI_JALAN_ATAS - POSISI_LANTAI_TROTOAR);

  // Garis paving miring
  ctx.strokeStyle = 'rgba(90,75,60,0.22)';
  ctx.lineWidth = 2;
  for (let x = -40; x < LEBAR + 60; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, POSISI_LANTAI_TROTOAR);
    ctx.lineTo(x - 24, POSISI_JALAN_ATAS);
    ctx.stroke();
  }

  // Kerb hitam-putih pinggir jalan
  for (let x = 0; x < LEBAR; x += 52) {
    ctx.fillStyle = (Math.floor(x / 52) % 2 === 0) ? '#2d3748' : '#edf2f7';
    ctx.fillRect(x, POSISI_JALAN_ATAS - 10, 52, 12);
  }

  // Jalan aspal
  const gradAspal = ctx.createLinearGradient(0, POSISI_JALAN_ATAS, 0, TINGGI);
  gradAspal.addColorStop(0, '#3e444c');
  gradAspal.addColorStop(1, '#2a2f36');
  ctx.fillStyle = gradAspal;
  ctx.fillRect(0, POSISI_JALAN_ATAS, LEBAR, TINGGI - POSISI_JALAN_ATAS);

  // Marka jalan kuning putus-putus (di bawah roda kendaraan)
  gambarGarisJalanDepan(ctx, waktu);

  // Kendaraan dekoratif lewat di latar belakang jalan
  for (const k of kendaraan) {
    gambarKendaraan(ctx, k, waktu);
  }
}

function gambarGarisJalanDepan(ctx, waktu) {
  const geser = (waktu * 0) % 120;
  ctx.fillStyle = 'rgba(246, 224, 94, 0.72)';
  for (let x = -60 + geser; x < LEBAR + 60; x += 130) {
    ctx.fillRect(x, 628, 72, 8);
  }
}

function gambarAwan(ctx, x, y, skala) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(skala, skala);
  ctx.fillStyle = 'rgba(255, 251, 240, 0.9)';
  const gumpal = [
    [0, 0, 26],
    [28, -10, 32],
    [62, -2, 27],
    [84, 8, 20],
    [-22, 8, 19],
  ];
  for (const [cx, cy, r] of gumpal) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function gambarPohon(ctx, x, y, skala) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(skala, skala);
  ctx.fillStyle = '#6f4e37';
  ctx.beginPath();
  ctx.moveTo(-12, 110);
  ctx.lineTo(-8, -15);
  ctx.lineTo(8, -15);
  ctx.lineTo(13, 110);
  ctx.closePath();
  ctx.fill();

  const daunGelap = [
    [-34, -22, 38],
    [34, -20, 36],
    [0, -50, 44],
  ];
  ctx.fillStyle = '#2f6f46';
  for (const [cx, cy, r] of daunGelap) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const daunTerang = [
    [-22, -32, 28],
    [22, -28, 26],
    [-2, -62, 30],
  ];
  ctx.fillStyle = '#48a165';
  for (const [cx, cy, r] of daunTerang) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function gambarKendaraan(ctx, k, waktu) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.scale(k.arah, 1);
  ctx.globalAlpha = 0.82;

  if (k.jenis === 'motor') {
    // Roda
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-18, 0, 9, 0, Math.PI * 2);
    ctx.arc(20, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    // Badan motor
    ctx.fillStyle = k.warna;
    ctx.beginPath();
    ctx.roundRect(-22, -16, 42, 12, 5);
    ctx.fill();
    ctx.fillRect(10, -28, 8, 16);
    // Pengendara
    ctx.fillStyle = '#2d3748';
    ctx.beginPath();
    ctx.roundRect(-10, -34, 16, 20, 5);
    ctx.fill();
    ctx.fillStyle = k.warnaHelm;
    ctx.beginPath();
    ctx.arc(-1, -41, 8.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mobil mungil
    const goyang = Math.sin(waktu * 12 + k.x * 0.05) * 0.7;
    ctx.translate(0, goyang);
    ctx.fillStyle = k.warna;
    ctx.beginPath();
    ctx.roundRect(-48, -28, 96, 26, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-28, -46, 56, 22, [10, 10, 2, 2]);
    ctx.fill();
    ctx.fillStyle = '#cbe7f7';
    ctx.fillRect(-20, -41, 18, 13);
    ctx.fillRect(3, -41, 18, 13);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-28, 0, 10, 0, Math.PI * 2);
    ctx.arc(28, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e0';
    ctx.beginPath();
    ctx.arc(-28, 0, 4.5, 0, Math.PI * 2);
    ctx.arc(28, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function gambarWarung(ctx, state) {
  const x = POSISI_WARUNG_X;
  const w = POSISI_WARUNG_LEBAR;
  const yAtap = 200;
  const waktu = state.waktu;

  // Bayangan warung di trotoar
  ctx.fillStyle = 'rgba(20,15,10,0.22)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 558, w * 0.56, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Papan menu berdiri di sebelah kiri warung (selalu jelas, tidak tertutup pembeli!)
  const px = 14;
  const py = 278;
  // Kaki papan menu A-frame sederhana
  ctx.strokeStyle = '#4a2a12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px + 20, py + 162);
  ctx.lineTo(px + 12, 536);
  ctx.moveTo(px + 88, py + 162);
  ctx.lineTo(px + 96, 536);
  ctx.stroke();

  ctx.fillStyle = '#6b4226';
  ctx.strokeStyle = '#331d0e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(px, py, 108, 166, 10);
  ctx.fill();
  ctx.stroke();

  // Papan tulis kapur hijau tua di dalam bingkai menu
  ctx.fillStyle = '#1f3a2e';
  ctx.beginPath();
  ctx.roundRect(px + 7, py + 7, 94, 152, 6);
  ctx.fill();

  ctx.fillStyle = '#f6e05e';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MENU SEGAR', px + 54, py + 23);

  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + 14, py + 34);
  ctx.lineTo(px + 94, py + 34);
  ctx.stroke();

  MENU.forEach((m, i) => {
    const my = py + 58 + i * 38;
    const aktif = state.minumanAktif === m.id && state.mode === 'main';
    if (aktif) {
      ctx.fillStyle = 'rgba(255, 232, 130, 0.25)';
      ctx.beginPath();
      ctx.roundRect(px + 11, my - 15, 86, 30, 6);
      ctx.fill();
    }
    ctx.fillStyle = m.warnaTombol;
    ctx.beginPath();
    ctx.arc(px + 22, my, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.tombol, px + 22, my + 0.5);

    ctx.fillStyle = '#f7fafc';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(m.nama, px + 36, my + 0.5);
  });

  // Latar belakang dalam warung (terlindung atap)
  ctx.fillStyle = '#f6e7c1';
  ctx.strokeStyle = '#5c3718';
  ctx.lineWidth = 3;
  ctx.fillRect(x + 14, yAtap + 36, w - 28, POSISI_MEJA_Y - (yAtap + 36));

  // Tiang kayu kiri & kanan gerobak
  ctx.fillStyle = '#7a4a24';
  ctx.fillRect(x + 10, yAtap + 26, 16, POSISI_MEJA_Y - yAtap - 20);
  ctx.fillRect(x + w - 26, yAtap + 26, 16, POSISI_MEJA_Y - yAtap - 20);
  ctx.strokeStyle = '#3b210e';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, yAtap + 26, 16, POSISI_MEJA_Y - yAtap - 20);
  ctx.strokeRect(x + w - 26, yAtap + 26, 16, POSISI_MEJA_Y - yAtap - 20);

  // Rak belakang sederhana di dalam warung
  ctx.fillStyle = '#9c6638';
  ctx.fillRect(x + 26, 336, w - 52, 8);
  // Stoples teh, jeruk, dan botol kopi susu di rak
  ctx.fillStyle = '#b85c1b';
  ctx.fillRect(x + 42, 304, 24, 32);
  ctx.fillStyle = '#d69e2e';
  ctx.fillRect(x + 40, 298, 28, 7);

  ctx.fillStyle = '#ff9800';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 92 + i * 13, 327, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x + 98, 316, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 111, 316, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#472814';
  ctx.fillRect(x + 154, 300, 18, 36);
  ctx.fillStyle = '#f7fafc';
  ctx.fillRect(x + 178, 304, 20, 32);
  ctx.fillStyle = '#3182ce';
  ctx.fillRect(x + 178, 316, 20, 10);

  // Tumpukan gelas plastik di rak kanan
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  for (let g = 0; g < 4; g++) {
    ctx.fillRect(x + 258, 324 - g * 6, 20, 12);
    ctx.strokeRect(x + 258, 324 - g * 6, 20, 12);
  }

  // Lampu bohlam gantung hangat
  for (const lx of [x + 95, x + 235]) {
    const ayun = Math.sin(waktu * 1.8 + lx) * 2;
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, yAtap + 38);
    ctx.lineTo(lx + ayun, yAtap + 68);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 240, 160, 0.35)';
    ctx.beginPath();
    ctx.arc(lx + ayun, yAtap + 72, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.arc(lx + ayun, yAtap + 72, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bagian badan gerobak kayu
  const bodyY = POSISI_MEJA_Y;
  const bodyH = 122;
  const gradKayu = ctx.createLinearGradient(x, bodyY, x, bodyY + bodyH);
  gradKayu.addColorStop(0, '#c67d3b');
  gradKayu.addColorStop(1, '#8c511f');
  ctx.fillStyle = gradKayu;
  ctx.strokeStyle = '#3b210e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 6, bodyY, w - 12, bodyH, [6, 6, 10, 10]);
  ctx.fill();
  ctx.stroke();

  // Papan kayu vertikal dekoratif
  ctx.strokeStyle = 'rgba(59,33,14,0.3)';
  ctx.lineWidth = 2;
  for (let kx = x + 42; kx < x + w - 20; kx += 36) {
    ctx.beginPath();
    ctx.moveTo(kx, bodyY + 18);
    ctx.lineTo(kx, bodyY + bodyH - 8);
    ctx.stroke();
  }

  // Spanduk kain depan gerobak
  ctx.fillStyle = '#fff8e1';
  ctx.strokeStyle = '#2f855a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x + 28, bodyY + 28, w - 56, 72, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#22543d';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEGAR & NGEBUT!', x + w / 2, bodyY + 53);

  ctx.fillStyle = '#c05621';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('Es Teh • Es Jeruk • Kopi Susu', x + w / 2, bodyY + 79);

  // Permukaan meja warung (counter)
  ctx.fillStyle = '#f3d5a5';
  ctx.strokeStyle = '#4a2a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 10, bodyY - 8, w + 28, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Termos es biru di sudut kiri meja
  ctx.fillStyle = '#2b6cb0';
  ctx.strokeStyle = '#1a365d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 12, bodyY - 46, 56, 40, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#edf2f7';
  ctx.beginPath();
  ctx.roundRect(x + 9, bodyY - 54, 62, 10, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '800 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ES BATU', x + 40, bodyY - 24);

  // Wadah sedotan di samping termos
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#4a5568';
  ctx.fillRect(x + 76, bodyY - 26, 16, 18);
  ctx.strokeRect(x + 76, bodyY - 26, 16, 18);
  const warnaSedotan = ['#e53e3e', '#ecc94b', '#38a169'];
  warnaSedotan.forEach((ws, i) => {
    ctx.strokeStyle = ws;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 80 + i * 4, bodyY - 24);
    ctx.lineTo(x + 78 + i * 5, bodyY - 40);
    ctx.stroke();
  });

  // Tatakan kayu kecil tempat meletakkan minuman jadi
  ctx.fillStyle = '#8b5a2b';
  ctx.strokeStyle = '#4a2a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(POSISI_SERAH_X, POSISI_MEJA_Y + 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Roda gerobak di bawah
  for (const rx of [x + 62, x + w - 62]) {
    ctx.fillStyle = '#2d3748';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rx, bodyY + bodyH + 2, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a0aec0';
    ctx.beginPath();
    ctx.arc(rx, bodyY + bodyH + 2, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Atap tenda bergaris hijau-krem
  const atapX = x - 18;
  const atapW = w + 52;
  const jumlahStrip = 8;
  const lebarStrip = atapW / jumlahStrip;
  for (let i = 0; i < jumlahStrip; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f855a' : '#fff8e7';
    ctx.strokeStyle = '#1e4e35';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(atapX + i * lebarStrip + 14, yAtap - 30);
    ctx.lineTo(atapX + (i + 1) * lebarStrip - 4, yAtap - 30);
    ctx.lineTo(atapX + (i + 1) * lebarStrip, yAtap + 36);
    ctx.lineTo(atapX + i * lebarStrip, yAtap + 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rumbai setengah lingkaran di bawah tenda
    ctx.beginPath();
    ctx.arc(atapX + (i + 0.5) * lebarStrip, yAtap + 36, lebarStrip * 0.5, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  // Papan nama utama "ES TEH NGEBUT" di atas atap
  ctx.fillStyle = '#1e4e35';
  ctx.strokeStyle = '#f6e05e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x + 4, yAtap - 78, w - 8, 52, 12);
  ctx.fill();
  ctx.stroke();

  // Ilustrasi gelas kecil di kiri papan nama
  gambarIkonMinuman(ctx, 'es_teh', x + 38, yAtap - 50, 0.55, waktu, false);

  ctx.fillStyle = '#fff9d6';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ES TEH NGEBUT', x + w / 2 + 18, yAtap - 51);
}

function gambarPenjual(ctx, state) {
  const x = POSISI_WARUNG_X + 150;
  const y = POSISI_MEJA_Y - 12;
  const waktu = state.waktu;
  const napas = Math.sin(waktu * 3.2) * 2.2;
  const ayunSerah = state.animSerah > 0 ? Math.sin(state.animSerah * Math.PI) * 26 : 0;

  ctx.save();
  ctx.translate(x, y + napas);

  // Badan & apron
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2d3748';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-28, -56, 56, 62, [18, 18, 6, 6]);
  ctx.fill();
  ctx.stroke();

  // Celemek (apron) hijau warung
  ctx.fillStyle = '#2f855a';
  ctx.beginPath();
  ctx.roundRect(-21, -44, 42, 50, 8);
  ctx.fill();
  ctx.stroke();
  // Tali apron
  ctx.fillRect(-16, -54, 6, 14);
  ctx.fillRect(10, -54, 6, 14);
  // Kantong apron
  ctx.fillStyle = '#22543d';
  ctx.fillRect(-11, -24, 22, 12);

  // Tangan kanan (bergerak ke arah meja serah)
  ctx.fillStyle = '#e7b183';
  ctx.strokeStyle = '#2d3748';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(32 + ayunSerah, -26 - ayunSerah * 0.25, 11, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tangan kiri
  ctx.beginPath();
  ctx.ellipse(-28, -22, 9, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Kepala penjual ramah
  ctx.fillStyle = '#e7b183';
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -82, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Topi visor warung oranye-hijau
  ctx.fillStyle = '#dd6b20';
  ctx.beginPath();
  ctx.arc(0, -89, 24.5, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2f855a';
  ctx.beginPath();
  ctx.ellipse(14, -90, 20, 5.5, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wajah: kaget saat salah, senyum lebar saat berhasil/normal
  const ekspresi = state.ekspresiPenjual;
  ctx.fillStyle = '#2d1c16';
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  if (ekspresi === 'senang') {
    ctx.beginPath();
    ctx.arc(-5, -83, 3.8, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -83, 3.8, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(3, -74, 8, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (ekspresi === 'kaget') {
    ctx.beginPath();
    ctx.arc(-4, -82, 3.2, 0, Math.PI * 2);
    ctx.arc(10, -82, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(3, -71, 5.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-4, -82, 2.8, 0, Math.PI * 2);
    ctx.arc(10, -82, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3, -74, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

function gambarPartikel(ctx, daftar) {
  for (const pt of daftar) {
    const alfa = Math.max(0, Math.min(1, pt.umur / pt.umurMaks));
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.globalAlpha = alfa;

    if (pt.jenis === 'koin') {
      const lebarKoin = Math.max(0.2, Math.abs(Math.cos(pt.rotasi))) * pt.ukuran;
      ctx.fillStyle = '#ecc94b';
      ctx.strokeStyle = '#975a16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, lebarKoin, pt.ukuran, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (lebarKoin > pt.ukuran * 0.45) {
        ctx.fillStyle = '#fff9c4';
        ctx.font = `900 ${Math.round(pt.ukuran * 0.9)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Rp', 0, 0.5);
      }
    } else if (pt.jenis === 'es') {
      ctx.rotate(pt.rotasi);
      ctx.fillStyle = '#e6fffa';
      ctx.strokeStyle = '#81e6d9';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-pt.ukuran / 2, -pt.ukuran / 2, pt.ukuran, pt.ukuran);
      ctx.strokeRect(-pt.ukuran / 2, -pt.ukuran / 2, pt.ukuran, pt.ukuran);
    } else if (pt.jenis === 'marah') {
      ctx.fillStyle = pt.warna || '#e53e3e';
      ctx.beginPath();
      ctx.arc(0, 0, pt.ukuran * (0.6 + (1 - alfa) * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bintang/percikan ceria
      ctx.fillStyle = pt.warna || '#f6e05e';
      ctx.beginPath();
      ctx.arc(0, 0, pt.ukuran, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function gambarTeksMelayang(ctx, daftar) {
  for (const t of daftar) {
    const alfa = Math.max(0, Math.min(1, t.umur / t.umurMaks));
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.globalAlpha = alfa;
    ctx.font = `900 ${t.ukuran}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,16,12,0.85)';
    ctx.strokeText(t.teks, 0, 0);
    ctx.fillStyle = t.warna;
    ctx.fillText(t.teks, 0, 0);
    ctx.restore();
  }
}

function gambarHUD(ctx, state) {
  ctx.save();
  // Panel skor kiri atas
  ctx.fillStyle = 'rgba(24, 34, 28, 0.78)';
  ctx.strokeStyle = 'rgba(246, 224, 94, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(22, 18, 250, 74, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbd38d';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SKOR', 42, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(state.skor.toLocaleString('id-ID'), 42, 70);

  ctx.fillStyle = '#a0aec0';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('TERTINGGI', 252, 40);
  ctx.fillStyle = '#f6e05e';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(Math.max(state.skorTertinggi, state.skor).toLocaleString('id-ID'), 252, 68);

  // Panel level tengah atas
  const sisaUntukNaik = state.terlayani % PEMBELI_PER_LEVEL;
  ctx.fillStyle = 'rgba(24, 34, 28, 0.78)';
  ctx.strokeStyle = 'rgba(134, 239, 172, 0.75)';
  ctx.beginPath();
  ctx.roundRect(LEBAR / 2 - 115, 18, 230, 74, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9ae6b4';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LEVEL ${state.level}`, LEBAR / 2, 41);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(`${state.terlayani} pembeli terlayani`, LEBAR / 2, 60);

  // Bar progres level
  const pbW = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(LEBAR / 2 - pbW / 2, 72, pbW, 9, 5);
  ctx.fill();
  ctx.fillStyle = '#48bb78';
  const isiProgres = (sisaUntukNaik / PEMBELI_PER_LEVEL) * pbW;
  if (isiProgres > 0) {
    ctx.beginPath();
    ctx.roundRect(LEBAR / 2 - pbW / 2, 72, Math.max(8, isiProgres), 9, 5);
    ctx.fill();
  }

  // Panel nyawa kanan atas
  ctx.fillStyle = 'rgba(24, 34, 28, 0.78)';
  ctx.strokeStyle = 'rgba(252, 129, 129, 0.75)';
  ctx.beginPath();
  ctx.roundRect(LEBAR - 224, 18, 202, 74, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#feb2b2';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NYAWA', LEBAR - 123, 39);

  for (let i = 0; i < MAKS_NYAWA; i++) {
    const hx = LEBAR - 170 + i * 47;
    const hy = 66;
    const hidup = i < state.nyawa;
    gambarHati(ctx, hx, hy, 15, hidup ? '#f56565' : 'rgba(255,255,255,0.2)');
  }

  ctx.restore();
}

function gambarHati(ctx, x, y, ukuran, warna) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = warna;
  ctx.strokeStyle = 'rgba(20,16,12,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, ukuran * 0.65);
  ctx.bezierCurveTo(-ukuran * 1.15, -ukuran * 0.1, -ukuran * 0.75, -ukuran * 1.1, 0, -ukuran * 0.38);
  ctx.bezierCurveTo(ukuran * 0.75, -ukuran * 1.1, ukuran * 1.15, -ukuran * 0.1, 0, ukuran * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function gambarPanelKontrol(ctx, state) {
  const y = 656;
  const xMulai = LEBAR / 2 - 365;

  ctx.save();
  // Latar panel tombol bawah
  ctx.fillStyle = 'rgba(20, 26, 24, 0.8)';
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(xMulai - 16, y - 34, 762, 68, 18);
  ctx.fill();
  ctx.stroke();

  MENU.forEach((m, i) => {
    const bx = xMulai + i * 176;
    const aktif = state.minumanAktif === m.id;
    ctx.fillStyle = aktif ? m.warnaTombol : 'rgba(255,255,255,0.12)';
    ctx.strokeStyle = aktif ? '#f6e05e' : 'rgba(255,255,255,0.32)';
    ctx.lineWidth = aktif ? 3.5 : 2;
    ctx.beginPath();
    ctx.roundRect(bx, y - 24, 162, 48, 12);
    ctx.fill();
    ctx.stroke();

    // Kunci angka
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(bx + 10, y - 14, 28, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#1a202c';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.tombol, bx + 24, y + 0.5);

    // Nama minuman
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(m.nama, bx + 48, y + 1);
  });

  // Tombol Spasi Serahkan
  const sx = xMulai + 534;
  const siapSerah = Boolean(state.minumanAktif && state.antrean.length > 0);
  const denyut = siapSerah ? 0.5 + 0.5 * Math.sin(state.waktu * 9) : 0;
  ctx.fillStyle = siapSerah
    ? (denyut > 0.5 ? '#ecc94b' : '#d69e2e')
    : 'rgba(255,255,255,0.12)';
  ctx.strokeStyle = siapSerah ? '#fff9d6' : 'rgba(255,255,255,0.3)';
  ctx.lineWidth = siapSerah ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(sx, y - 24, 196, 48, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = siapSerah ? '#1a202c' : '#e2e8f0';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPASI • Serahkan', sx + 98, y + 1);

  ctx.restore();
}

function gambarBannerLevel(ctx, level, sisaWaktu) {
  const alfa = Math.min(1, sisaWaktu * 1.6);
  ctx.save();
  ctx.translate(LEBAR / 2, 165);
  ctx.globalAlpha = alfa;
  const skala = 0.92 + Math.sin(Math.min(1, (1.8 - sisaWaktu) * 3) * Math.PI * 0.5) * 0.12;
  ctx.scale(skala, skala);

  ctx.fillStyle = 'rgba(34, 84, 61, 0.94)';
  ctx.strokeStyle = '#f6e05e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-165, -36, 330, 72, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9d6';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`LEVEL ${level}!`, 0, -4);
  ctx.fillStyle = '#9ae6b4';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('Antrean makin ramai & cepat!', 0, 21);
  ctx.restore();
}

function gambarLayarJudul(ctx, state) {
  ctx.save();
  // Lapisan gelap hangat lembut agar judul tajam tapi warung tetap terlihat hidup
  const gr = ctx.createLinearGradient(0, 0, LEBAR, 0);
  gr.addColorStop(0, 'rgba(18, 28, 22, 0.25)');
  gr.addColorStop(0.45, 'rgba(18, 28, 22, 0.62)');
  gr.addColorStop(1, 'rgba(18, 28, 22, 0.72)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, LEBAR, TINGGI);

  // Kartu judul utama di kanan agar gerobak warung & papan menu tetap jelas di kiri
  const kx = 562;
  const ky = 112;
  const kw = 668;
  const kh = 496;

  ctx.fillStyle = 'rgba(24, 46, 35, 0.88)';
  ctx.strokeStyle = '#f6e05e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(kx, ky, kw, kh, 28);
  ctx.fill();
  ctx.stroke();

  // Judul besar
  ctx.fillStyle = '#fbd38d';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG MINUMAN PINGGIR JALAN', kx + kw / 2, ky + 56);

  ctx.font = '900 68px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#1b3527';
  ctx.strokeText('Es Teh Ngebut', kx + kw / 2, ky + 128);
  ctx.fillStyle = '#fff9d6';
  ctx.fillText('Es Teh Ngebut', kx + kw / 2, ky + 128);

  ctx.fillStyle = '#c6f6d5';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillText('Racik minuman sesuai pesanan & layani sebelum pembeli kabur!', kx + kw / 2, ky + 172);

  // Tiga kartu menu mini
  MENU.forEach((m, i) => {
    const mx = kx + 108 + i * 226;
    const my = ky + 266;
    ctx.fillStyle = 'rgba(255, 250, 235, 0.12)';
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx - 86, my - 56, 172, 118, 16);
    ctx.fill();
    ctx.stroke();

    gambarIkonMinuman(ctx, m.id, mx, my - 10, 0.92, state.waktu, true);

    ctx.fillStyle = m.warnaTombol;
    ctx.beginPath();
    ctx.arc(mx - 58, my - 34, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.tombol, mx - 58, my - 33.5);

    ctx.fillStyle = '#fff9d6';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(m.nama, mx, my + 40);
  });

  // Petunjuk kontrol
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tekan [1] / [2] / [3] untuk meracik  •  Tekan [SPASI] untuk menyerahkan', kx + kw / 2, ky + 368);

  // Tombol mulai berkedip lembut
  const skala = 1 + Math.sin(state.waktu * 5) * 0.035;
  ctx.save();
  ctx.translate(kx + kw / 2, ky + 426);
  ctx.scale(skala, skala);
  ctx.fillStyle = '#ecc94b';
  ctx.strokeStyle = '#744210';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-210, -30, 420, 60, 30);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1a202c';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tekan ENTER untuk Mulai', 0, 1);
  ctx.restore();

  if (state.skorTertinggi > 0) {
    ctx.fillStyle = '#fbd38d';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`Skor Tertinggi: ${state.skorTertinggi.toLocaleString('id-ID')}`, kx + kw / 2, ky + 476);
  }

  ctx.restore();
}

function gambarLayarGameOver(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 20, 18, 0.72)';
  ctx.fillRect(0, 0, LEBAR, TINGGI);

  const kw = 560;
  const kh = 430;
  const kx = LEBAR / 2 - kw / 2;
  const ky = TINGGI / 2 - kh / 2;

  ctx.fillStyle = 'rgba(30, 36, 33, 0.96)';
  ctx.strokeStyle = state.rekorBaru ? '#f6e05e' : '#fc8181';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(kx, ky, kw, kh, 26);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#fc8181';
  ctx.font = '900 50px system-ui, sans-serif';
  ctx.fillText('WARUNG TUTUP', LEBAR / 2, ky + 70);

  ctx.fillStyle = '#cbd5e0';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Nyawa habis — antrean keburu kabur!', LEBAR / 2, ky + 112);

  if (state.rekorBaru) {
    ctx.fillStyle = '#ecc94b';
    ctx.beginPath();
    ctx.roundRect(LEBAR / 2 - 92, ky + 134, 184, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#1a202c';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.fillText('REKOR TERTINGGI BARU!', LEBAR / 2, ky + 149.5);
  }

  // Kotak statistik skor
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(kx + 46, ky + 178, kw - 92, 134, 16);
  ctx.fill();

  ctx.fillStyle = '#a0aec0';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('SKOR AKHIR', kx + 165, ky + 206);
  ctx.fillText('SKOR TERTINGGI', kx + kw - 165, ky + 206);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(state.skor.toLocaleString('id-ID'), kx + 165, ky + 246);

  ctx.fillStyle = '#f6e05e';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(state.skorTertinggi.toLocaleString('id-ID'), kx + kw - 165, ky + 246);

  ctx.fillStyle = '#9ae6b4';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`Level ${state.level}  •  ${state.terlayani} pembeli terlayani`, LEBAR / 2, ky + 292);

  // Tombol main lagi
  const skala = 1 + Math.sin(state.waktu * 5) * 0.03;
  ctx.save();
  ctx.translate(LEBAR / 2, ky + 368);
  ctx.scale(skala, skala);
  ctx.fillStyle = '#48bb78';
  ctx.strokeStyle = '#c6f6d5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-200, -28, 400, 56, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f2918';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText('Tekan ENTER untuk Main Lagi', 0, 1);
  ctx.restore();

  ctx.restore();
}

export function areaTombolKlik(x, y) {
  // Mendukung klik mouse/sentuh pada tombol minuman dan spasi di bawah layar
  const yBawah = 656;
  const xMulai = LEBAR / 2 - 365;
  if (y < yBawah - 28 || y > yBawah + 28) return null;

  for (let i = 0; i < MENU.length; i++) {
    const bx = xMulai + i * 176;
    if (x >= bx && x <= bx + 162) {
      return { aksi: 'buat', id: MENU[i].id, indeks: i };
    }
  }
  const sx = xMulai + 534;
  if (x >= sx && x <= sx + 196) {
    return { aksi: 'serahkan' };
  }
  return null;
}

export { MENU_BY_ID };
