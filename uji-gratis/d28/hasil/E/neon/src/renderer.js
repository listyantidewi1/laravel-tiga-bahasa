import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  DRINKS,
  DRINK_KEYS,
  LAYOUT,
  MAX_LIVES,
  CUSTOMERS_PER_LEVEL,
} from './constants.js';

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawDrinkIcon(ctx, drinkKey, cx, cy, scale = 1, time = 0, showEffects = false) {
  const drink = DRINKS[drinkKey];
  if (!drink) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Sedotan
  ctx.save();
  ctx.strokeStyle = drink.strawColor;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -22);
  ctx.lineTo(13, -44);
  ctx.lineTo(22, -46);
  ctx.stroke();
  // Garis putih di sedotan
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(6, -26);
  ctx.lineTo(13, -43);
  ctx.stroke();
  ctx.restore();

  // Gelas luar (trapesium)
  const topW = 40;
  const botW = 28;
  const cupH = 50;
  const topY = -26;
  const botY = topY + cupH;

  // Isi cairan
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-topW / 2 + 2.5, topY + 6);
  ctx.lineTo(topW / 2 - 2.5, topY + 6);
  ctx.lineTo(botW / 2 - 2, botY - 2);
  ctx.lineTo(-botW / 2 + 2, botY - 2);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, topY + 6, 0, botY);
  grad.addColorStop(0, drink.liquidHighlight);
  grad.addColorStop(0.35, drink.liquidColor);
  grad.addColorStop(1, drink.liquidDark);
  ctx.fillStyle = grad;
  ctx.fill();

  // Motif swirl susu untuk Kopi Susu
  if (drink.hasSwirl) {
    ctx.fillStyle = 'rgba(245, 230, 211, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-4, botY - 12, 10, 6, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(5, botY - 20, 8, 4.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Es batu mengapung di dalam gelas
  if (drink.hasIce) {
    const bob1 = showEffects ? Math.sin(time * 4.2) * 1.4 : 0;
    const bob2 = showEffects ? Math.cos(time * 3.7 + 1) * 1.4 : 0;
    const cubes = [
      { x: -9, y: topY + 13 + bob1, rot: -0.2 },
      { x: 4, y: topY + 15 + bob2, rot: 0.25 },
      { x: -2, y: topY + 24 + bob1 * 0.6, rot: 0.1 },
    ];
    for (const c of cubes) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      roundRectPath(ctx, -6, -5.5, 12, 11, 2.5);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Irisan lemon (Es Teh) atau jeruk (Es Jeruk)
  if (drink.hasLemon || drink.hasOrangeSlice) {
    ctx.save();
    ctx.translate(10, topY + 14);
    ctx.rotate(0.35);
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle = drink.hasLemon ? '#fde047' : '#fb923c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = drink.hasLemon ? '#fef9c3' : '#fed7aa';
    ctx.fill();
    ctx.restore();
  }

  // Busa atas (Es Jeruk / Kopi Susu)
  if (drink.foamColor) {
    ctx.fillStyle = drink.foamColor;
    ctx.beginPath();
    ctx.ellipse(0, topY + 6, topW / 2 - 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Garis tepi gelas bening + kilau
  ctx.beginPath();
  ctx.moveTo(-topW / 2, topY);
  ctx.lineTo(topW / 2, topY);
  ctx.lineTo(botW / 2, botY);
  ctx.lineTo(-botW / 2, botY);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Bibir tutup gelas
  roundRectPath(ctx, -topW / 2 - 2, topY - 3, topW + 4, 6, 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Kilau kaca vertikal
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-topW / 2 + 7, topY + 10);
  ctx.lineTo(-botW / 2 + 5, botY - 8);
  ctx.stroke();

  // Uap halus untuk kopi susu / kilau dingin untuk es
  if (showEffects) {
    if (drink.hasSteam) {
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.65)';
      ctx.lineWidth = 2.2;
      for (let i = -1; i <= 1; i++) {
        const sx = i * 9;
        const wave = Math.sin(time * 4 + i * 1.4) * 3;
        ctx.beginPath();
        ctx.moveTo(sx, topY - 6);
        ctx.quadraticCurveTo(sx + wave, topY - 17, sx - wave * 0.6, topY - 28);
        ctx.stroke();
      }
    } else {
      // Titik embun dingin berkilau
      const sparkle = 0.5 + 0.5 * Math.sin(time * 6);
      ctx.fillStyle = `rgba(224, 242, 254, ${0.45 + sparkle * 0.45})`;
      ctx.beginPath();
      ctx.arc(-topW / 2 - 5, topY + 8, 2.6, 0, Math.PI * 2);
      ctx.arc(topW / 2 + 6, topY + 16, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export class GameRenderer {
  constructor() {
    this.clouds = [
      { x: 140, y: 78, scale: 1.0, speed: 12 },
      { x: 480, y: 58, scale: 1.25, speed: 9 },
      { x: 860, y: 92, scale: 0.9, speed: 14 },
      { x: 1150, y: 66, scale: 1.1, speed: 10 },
    ];
    this.vehicles = [
      { x: 320, y: 368, speed: 135, dir: 1, color: '#ef4444', type: 'car' },
      { x: 980, y: 416, speed: 175, dir: -1, color: '#0284c7', type: 'scooter' },
    ];
  }

  updateAmbient(dt) {
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > CANVAS_WIDTH + 140) c.x = -140;
    }
    for (const v of this.vehicles) {
      v.x += v.speed * v.dir * dt;
      if (v.dir === 1 && v.x > CANVAS_WIDTH + 220) {
        v.x = -220 - Math.random() * 260;
        v.color = ['#ef4444', '#eab308', '#22c55e', '#3b82f6', '#f97316'][Math.floor(Math.random() * 5)];
      } else if (v.dir === -1 && v.x < -220) {
        v.x = CANVAS_WIDTH + 220 + Math.random() * 280;
        v.color = ['#0284c7', '#ec4899', '#14b8a6', '#8b5cf6'][Math.floor(Math.random() * 4)];
      }
    }
  }

  render(ctx, state) {
    const { effects, time } = state;
    const shake = effects.getShakeOffset();

    ctx.save();
    ctx.translate(shake.x, shake.y);

    // 1. Latar jalan & lingkungan
    this._drawSkyAndCity(ctx, time);
    this._drawRoadAndSidewalk(ctx);

    // 2. Warung & Papan Menu & Penjual
    this._drawMenuBoard(ctx, state);
    this._drawStallAndVendor(ctx, state);

    // 3. Pembeli (urutkan berdasarkan y agar tumpukan natural)
    const allCustomers = [...state.leavingCustomers, ...state.queue];
    allCustomers.sort((a, b) => a.y - b.y);
    for (const cust of allCustomers) {
      this._drawCustomer(ctx, cust, cust === state.queue[0], time);
    }

    // 4. Gelembung pesanan & bar kesabaran (di atas semua karakter agar tidak tertutup)
    for (let i = state.queue.length - 1; i >= 0; i--) {
      this._drawCustomerBubble(ctx, state.queue[i], i === 0, time);
    }

    // 5. Efek partikel, uap, koin, teks melayang
    this._drawEffects(ctx, effects);

    ctx.restore();

    // 6. Kilatan merah saat salah / kehilangan nyawa
    if (effects.redFlash > 0) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2,
        240,
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2,
        740
      );
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, `rgba(220, 38, 38, ${effects.redFlash * 0.72})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();
    }

    // 7. Overlay UI sesuai mode
    if (state.mode === 'playing') {
      this._drawHUD(ctx, state);
      this._drawControlBar(ctx, state);
      if (effects.levelBanner) {
        this._drawLevelBanner(ctx, effects.levelBanner);
      }
    } else if (state.mode === 'title') {
      this._drawTitleOverlay(ctx, state);
    } else if (state.mode === 'gameover') {
      this._drawHUD(ctx, state);
      this._drawGameOverOverlay(ctx, state);
    }
  }

  _drawSkyAndCity(ctx, time) {
    // Gradien langit sore tropis yang hangat
    const sky = ctx.createLinearGradient(0, 0, 0, LAYOUT.horizonY);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.55, '#93c5fd');
    sky.addColorStop(0.86, '#fde68a');
    sky.addColorStop(1, '#fdba74');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, LAYOUT.horizonY);

    // Matahari hangat
    const sunX = 1045;
    const sunY = 98;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 96);
    sunGlow.addColorStop(0, 'rgba(254, 249, 195, 0.98)');
    sunGlow.addColorStop(0.4, 'rgba(253, 224, 71, 0.5)');
    sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Awan bergerak
    for (const c of this.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      const puffs = [
        [-28, 6, 20],
        [-4, -4, 27],
        [24, 4, 22],
        [44, 10, 14],
      ];
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Siluet bangunan / ruko seberang jalan
    const buildings = [
      { x: 0, w: 120, h: 118, col: '#f5d0a9', roof: '#c2410c' },
      { x: 118, w: 145, h: 148, col: '#e2e8f0', roof: '#475569' },
      { x: 262, w: 112, h: 105, col: '#fde68a', roof: '#b45309' },
      { x: 374, w: 165, h: 135, col: '#fed7aa', roof: '#9a3412' },
      { x: 540, w: 130, h: 112, col: '#d1fae5', roof: '#047857' },
      { x: 670, w: 155, h: 152, col: '#e0e7ff', roof: '#4338ca' },
      { x: 824, w: 128, h: 120, col: '#fef3c7', roof: '#b45309' },
      { x: 952, w: 168, h: 140, col: '#f1f5f9', roof: '#334155' },
      { x: 1120, w: 170, h: 118, col: '#ffedd5', roof: '#c2410c' },
    ];
    for (const b of buildings) {
      const top = LAYOUT.horizonY - b.h;
      ctx.fillStyle = b.col;
      ctx.fillRect(b.x, top, b.w - 4, b.h);
      // Atap miring/trapesium
      ctx.fillStyle = b.roof;
      ctx.fillRect(b.x - 2, top - 10, b.w, 12);
      // Jendela ruko
      ctx.fillStyle = 'rgba(51, 65, 85, 0.32)';
      const cols = Math.max(2, Math.floor((b.w - 24) / 34));
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillRect(b.x + 14 + c * 32, top + 18 + r * 36, 18, 22);
        }
      }
    }

    // Pepohonan pinggir jalan seberang
    const trees = [95, 355, 650, 915, 1185];
    for (let i = 0; i < trees.length; i++) {
      const tx = trees[i];
      const sway = Math.sin(time * 1.4 + i) * 2.5;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 7, LAYOUT.horizonY - 56, 14, 56);

      ctx.fillStyle = '#15803d';
      const foliage = [
        [tx + sway, LAYOUT.horizonY - 76, 36],
        [tx - 24 + sway, LAYOUT.horizonY - 62, 26],
        [tx + 24 + sway, LAYOUT.horizonY - 62, 26],
      ];
      for (const [fx, fy, fr] of foliage) {
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(tx - 8 + sway, LAYOUT.horizonY - 84, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiang lampu jalan
    const lamps = [490, 815, 1130];
    for (const lx of lamps) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx - 3, LAYOUT.horizonY - 124, 6, 124);
      ctx.fillRect(lx - 3, LAYOUT.horizonY - 124, 26, 5);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(lx + 18, LAYOUT.horizonY - 117, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawRoadAndSidewalk(ctx) {
    // Trotoar seberang tipis
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, LAYOUT.roadTopY - 12, CANVAS_WIDTH, 12);

    // Aspal jalan raya
    const roadGrad = ctx.createLinearGradient(0, LAYOUT.roadTopY, 0, LAYOUT.roadBottomY);
    roadGrad.addColorStop(0, '#475569');
    roadGrad.addColorStop(1, '#334155');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, LAYOUT.roadTopY, CANVAS_WIDTH, LAYOUT.roadBottomY - LAYOUT.roadTopY);

    // Garis tepi jalan putih
    ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
    ctx.fillRect(0, LAYOUT.roadTopY + 5, CANVAS_WIDTH, 3);
    ctx.fillRect(0, LAYOUT.roadBottomY - 8, CANVAS_WIDTH, 3);

    // Marka garis tengah putus-putus
    ctx.fillStyle = '#fde047';
    const midY = (LAYOUT.roadTopY + LAYOUT.roadBottomY) / 2 - 3;
    for (let x = 20; x < CANVAS_WIDTH; x += 92) {
      ctx.fillRect(x, midY, 50, 6);
    }

    // Kendaraan lewat di jalan raya
    for (const v of this.vehicles) {
      this._drawVehicle(ctx, v);
    }

    // Pembatas trotoar (kanstin hitam-putih khas pinggir jalan)
    const curbY = LAYOUT.sidewalkTopY;
    for (let x = 0; x < CANVAS_WIDTH; x += 64) {
      ctx.fillStyle = (x / 64) % 2 === 0 ? '#f8fafc' : '#1e293b';
      ctx.fillRect(x, curbY, 64, 14);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, curbY + 12, CANVAS_WIDTH, 4);

    // Permukaan trotoar / area warung & antrean
    const swGrad = ctx.createLinearGradient(0, curbY + 14, 0, CANVAS_HEIGHT);
    swGrad.addColorStop(0, '#e7dcc8');
    swGrad.addColorStop(0.6, '#d6c7ad');
    swGrad.addColorStop(1, '#c2b195');
    ctx.fillStyle = swGrad;
    ctx.fillRect(0, curbY + 14, CANVAS_WIDTH, CANVAS_HEIGHT - (curbY + 14));

    // Garis ubin paving trotoar halus
    ctx.strokeStyle = 'rgba(120, 99, 72, 0.16)';
    ctx.lineWidth = 1.5;
    for (let y = curbY + 50; y < CANVAS_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    for (let x = 40; x < CANVAS_WIDTH; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, curbY + 14);
      ctx.lineTo(x - 32, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // Tanda posisi antrean depan di trotoar (keset kecil di depan meja saji)
    ctx.save();
    roundRectPath(ctx, LAYOUT.queueSlotsX[0] - 46, LAYOUT.queueY - 12, 92, 26, 10);
    ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();
  }

  _drawVehicle(ctx, v) {
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.scale(v.dir, 1);

    if (v.type === 'car') {
      // Bayangan
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 14, 52, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Badan mobil
      roundRectPath(ctx, -48, -16, 96, 26, 8);
      ctx.fillStyle = v.color;
      ctx.fill();

      // Atap mobil
      ctx.beginPath();
      ctx.moveTo(-26, -16);
      ctx.lineTo(-14, -34);
      ctx.lineTo(20, -34);
      ctx.lineTo(32, -16);
      ctx.closePath();
      ctx.fillStyle = v.color;
      ctx.fill();

      // Kaca
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-20, -17);
      ctx.lineTo(-11, -30);
      ctx.lineTo(17, -30);
      ctx.lineTo(26, -17);
      ctx.closePath();
      ctx.fill();

      // Roda
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-26, 10, 10, 0, Math.PI * 2);
      ctx.arc(26, 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(-26, 10, 4.5, 0, Math.PI * 2);
      ctx.arc(26, 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Skuter / motor sederhana
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 30, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-16, 8, 8, 0, Math.PI * 2);
      ctx.arc(16, 8, 8, 0, Math.PI * 2);
      ctx.fill();

      roundRectPath(ctx, -20, -8, 38, 13, 6);
      ctx.fillStyle = v.color;
      ctx.fill();

      // Pengendara
      ctx.fillStyle = '#334155';
      ctx.fillRect(-10, -26, 14, 18);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-2, -33, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -35, 6, 4);
    }
    ctx.restore();
  }

  _drawMenuBoard(ctx, state) {
    // Papan menu kayu berdiri di sebelah kiri gerobak
    const bx = 12;
    const by = 428;
    const bw = 132;
    const bh = 172;

    ctx.save();
    // Bayangan papan
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(bx + bw / 2, by + bh + 18, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kaki penyangga papan tulis A-frame
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + 18, by + bh - 8);
    ctx.lineTo(bx + 8, by + bh + 18);
    ctx.moveTo(bx + bw - 18, by + bh - 8);
    ctx.lineTo(bx + bw - 8, by + bh + 18);
    ctx.stroke();

    // Bingkai kayu
    roundRectPath(ctx, bx, by, bw, bh, 10);
    ctx.fillStyle = '#92400e';
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Papan tulis hijau tua di dalam
    roundRectPath(ctx, bx + 7, by + 7, bw - 14, bh - 14, 6);
    ctx.fillStyle = '#14532d';
    ctx.fill();

    // Judul papan menu
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAFTAR MENU', bx + bw / 2, by + 27);

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + 16, by + 35);
    ctx.lineTo(bx + bw - 16, by + 35);
    ctx.stroke();

    // Daftar 3 minuman
    DRINK_KEYS.forEach((key, idx) => {
      const drink = DRINKS[key];
      const ry = by + 58 + idx * 39;
      const isActive = state.currentDrink === key;

      if (isActive) {
        roundRectPath(ctx, bx + 11, ry - 15, bw - 22, 32, 6);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.fill();
      }

      // Badge angka
      roundRectPath(ctx, bx + 14, ry - 10, 20, 20, 5);
      ctx.fillStyle = isActive ? '#facc15' : '#fef3c7';
      ctx.fill();
      ctx.fillStyle = '#451a03';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(key), bx + 24, ry + 5);

      // Ikon gelas mini
      drawDrinkIcon(ctx, key, bx + 48, ry + 2, 0.37, state.time, false);

      // Nama minuman
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(drink.shortName, bx + 61, ry + 4);
    });

    ctx.restore();
  }

  _drawStallAndVendor(ctx, state) {
    const x = LAYOUT.stallX + 70; // 156 (beri ruang lega dari papan menu)
    const y = LAYOUT.stallY; // 222
    const w = 300;
    const h = 382;

    ctx.save();

    // Bayangan gerobak di trotoar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 6, w * 0.54, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiang belakang tenda (kayu)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y + 66, 12, 185);
    ctx.fillRect(x + w - 24, y + 66, 12, 185);

    // Papan belakang warung (etalase latar dalam)
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x + 20, y + 100, w - 40, 150);

    // --- PENJUAL DI BELAKANG GEROBAK ---
    this._drawVendor(ctx, x + 150, y + 190, state);

    // --- 3 DISPENSER / TEKO MINUMAN DI ETALASE ---
    const dispenserX = [x + 56, x + 114, x + 172];
    DRINK_KEYS.forEach((key, idx) => {
      const dx = dispenserX[idx];
      const dy = y + 236;
      const drink = DRINKS[key];
      const selected = state.currentDrink === key;

      // Tabung dispenser kaca
      roundRectPath(ctx, dx - 18, dy - 42, 36, 40, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fill();
      // Cairan di dalam
      roundRectPath(ctx, dx - 15, dy - 30, 30, 26, 4);
      ctx.fillStyle = drink.liquidColor;
      ctx.fill();
      // Tutup
      roundRectPath(ctx, dx - 20, dy - 47, 40, 8, 3);
      ctx.fillStyle = selected ? '#facc15' : '#94a3b8';
      ctx.fill();
      // Label nomor
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(key), dx, dy - 12);
    });

    // Tumpukan gelas plastik bersih
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(x + 220, y + 224 - i * 7, 22, 9);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 220, y + 224 - i * 7, 22, 9);
    }

    // --- BADAN GEROBAK KAYU ---
    // Meja counter atas (lebih lebar ke kanan untuk area saji)
    roundRectPath(ctx, x - 8, y + 238, w + 36, 20, 6);
    ctx.fillStyle = '#d97706';
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Panel badan gerobak utama
    roundRectPath(ctx, x + 6, y + 256, w - 12, 114, 6);
    ctx.fillStyle = '#b45309';
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Garis papan kayu vertikal
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.35)';
    ctx.lineWidth = 2;
    for (let px = x + 36; px < x + w - 20; px += 32) {
      ctx.beginPath();
      ctx.moveTo(px, y + 258);
      ctx.lineTo(px, y + 368);
      ctx.stroke();
    }

    // Papan nama depan gerobak
    roundRectPath(ctx, x + 26, y + 276, w - 52, 62, 10);
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#14532d';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ES TEH NGEBUT', x + w / 2, y + 305);
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('SEGAR • CEPAT • NIKMAT', x + w / 2, y + 325);

    // Roda gerobak di bawah
    const wheelCenters = [x + 56, x + w - 56];
    for (const wx of wheelCenters) {
      const wy = y + 372;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, wy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.arc(wx, wy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(wx, wy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- KANOPI / TENDA BERGARIS ATAS ---
    const canopyX = x - 18;
    const canopyY = y + 24;
    const canopyW = w + 50;
    const canopyH = 60;
    const stripeCount = 10;
    const stripeW = canopyW / stripeCount;

    for (let i = 0; i < stripeCount; i++) {
      const sx = canopyX + i * stripeW;
      ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(sx + 6, canopyY);
      ctx.lineTo(sx + stripeW + 6, canopyY);
      ctx.lineTo(sx + stripeW, canopyY + canopyH);
      ctx.lineTo(sx, canopyY + canopyH);
      ctx.closePath();
      ctx.fill();

      // Lengkungan rumbai bawah tenda
      ctx.beginPath();
      ctx.arc(sx + stripeW / 2, canopyY + canopyH, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }

    // Lampu gantung hangat di bawah tenda
    const lampXs = [x + 86, x + w - 86];
    for (const lx of lampXs) {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, canopyY + canopyH);
      ctx.lineTo(lx, canopyY + canopyH + 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath();
      ctx.arc(lx, canopyY + canopyH + 18, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(lx, canopyY + canopyH + 18, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Papan header kecil di puncak kanopi
    roundRectPath(ctx, x + 52, y - 6, w - 90, 34, 8);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARUNG MINUMAN', x + w / 2 + 7, y + 17);

    // --- MEJA SAJI & MINUMAN YANG SEDANG DIBUAT ---
    const serveX = LAYOUT.counterServeX;
    const serveY = LAYOUT.counterServeY;

    // Alas tatakan saji
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(serveX, serveY + 14, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (state.currentDrink) {
      const pop = 1 + Math.sin(Math.min(1, state.drinkPopAnim) * Math.PI) * 0.22;
      drawDrinkIcon(ctx, state.currentDrink, serveX, serveY - 12, 1.12 * pop, state.time, true);

      // Label kecil "SIAP! [SPASI]"
      const pulse = 0.88 + 0.12 * Math.sin(state.time * 8);
      ctx.save();
      ctx.translate(serveX, serveY - 68);
      ctx.scale(pulse, pulse);
      roundRectPath(ctx, -50, -14, 100, 24, 8);
      ctx.fillStyle = '#15803d';
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPASI -> SAJI', 0, 2);
      ctx.restore();
    } else if (state.mode === 'title') {
      // Pajangan Es Teh segar di meja saji pada layar judul
      drawDrinkIcon(ctx, 1, serveX, serveY - 12, 1.08, state.time, true);
    }

    ctx.restore();
  }

  _drawVendor(ctx, vx, vy, state) {
    const bounce = Math.sin(state.time * 3.2) * 2 + (state.vendorActionTimer > 0 ? -4 : 0);

    ctx.save();
    ctx.translate(vx, vy + bounce);

    // Badan + kaus + celemek hijau
    roundRectPath(ctx, -26, -10, 52, 62, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    roundRectPath(ctx, -20, 4, 40, 48, 8);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    // Tali celemek
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-10, -10);
    ctx.moveTo(14, 6);
    ctx.lineTo(10, -10);
    ctx.stroke();

    // Kepala
    ctx.fillStyle = '#e6b88a';
    ctx.beginPath();
    ctx.arc(0, -34, 24, 0, Math.PI * 2);
    ctx.fill();

    // Topi penjual (hijau & kuning)
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(0, -40, 24, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-24, -44, 48, 7);
    // Lidah topi ke kanan
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.ellipse(16, -39, 18, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Mata & ekspresi
    if (state.vendorMood === 'sad') {
      // Kaget / sedih
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-7, -33, 3, 0, Math.PI * 2);
      ctx.arc(9, -33, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(1, -20, 6, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (state.vendorMood === 'happy') {
      // Senyum lebar
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-7, -33, 4, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, -33, 4, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(1, -24, 7, 0, Math.PI);
      ctx.fill();
    } else {
      // Ramah siap melayani
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-7, -33, 3, 0, Math.PI * 2);
      ctx.arc(9, -33, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(1, -25, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // Tangan kanan bergerak saat meracik / menyaji
    ctx.strokeStyle = '#e6b88a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    const armAngle = state.vendorActionTimer > 0 ? -0.5 : 0.25;
    ctx.beginPath();
    ctx.moveTo(22, 6);
    ctx.lineTo(22 + Math.cos(armAngle) * 28, 6 + Math.sin(armAngle) * 28);
    ctx.stroke();

    ctx.restore();
  }

  _drawCustomer(ctx, customer, isFront, time) {
    const app = customer.appearance;
    const walkSin = customer.isMoving ? Math.sin(customer.walkCycle) : 0;
    const bob = customer.isMoving ? Math.abs(Math.cos(customer.walkCycle)) * 6 : Math.sin(time * 2.6 + customer.id) * 1.5;
    const patienceRatio = customer.getPatienceRatio();
    const isUrgent = customer.state === 'queue' && patienceRatio < 0.28;
    const shiver = isUrgent ? Math.sin(time * 36) * 2.2 : 0;

    ctx.save();
    ctx.translate(customer.x + shiver, customer.y);

    // Bayangan di trotoar
    ctx.fillStyle = isFront ? 'rgba(217, 119, 6, 0.32)' : 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 6, isFront ? 34 : 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(customer.facing * app.bodyWidth, app.heightScale);
    ctx.translate(0, -bob);

    // Kaki (animasi langkah)
    const legSwing = walkSin * 11;
    ctx.strokeStyle = app.pantsColor;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-8, -32);
    ctx.lineTo(-8 - legSwing, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, -32);
    ctx.lineTo(8 + legSwing, 0);
    ctx.stroke();

    // Sepatu
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(-6 - legSwing, 2, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10 + legSwing, 2, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Badan / baju
    roundRectPath(ctx, -22, -88, 44, 60, 14);
    ctx.fillStyle = app.shirtColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Variasi motif baju
    if (app.pattern === 'stripes') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(-20, -74, 40, 6);
      ctx.fillRect(-20, -60, 40, 6);
      ctx.fillRect(-20, -46, 40, 6);
    } else if (app.pattern === 'collar') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-10, -88);
      ctx.lineTo(0, -74);
      ctx.lineTo(10, -88);
      ctx.closePath();
      ctx.fill();
    } else if (app.pattern === 'vest') {
      ctx.fillStyle = app.accentColor;
      ctx.fillRect(-22, -84, 12, 54);
      ctx.fillRect(10, -84, 12, 54);
    }

    // Tas selempang opsional
    if (app.hasBag) {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -86);
      ctx.lineTo(16, -44);
      ctx.stroke();
      roundRectPath(ctx, 10, -48, 16, 18, 4);
      ctx.fillStyle = '#92400e';
      ctx.fill();
    }

    // Lengan
    ctx.strokeStyle = app.skinColor;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    if (customer.state === 'leaving_happy' && customer.heldDrink) {
      // Mengangkat tangan memegang minuman!
      ctx.beginPath();
      ctx.moveTo(14, -74);
      ctx.lineTo(30, -62);
      ctx.stroke();
      drawDrinkIcon(ctx, customer.heldDrink, 36, -68, 0.62, time, false);
    } else {
      const armSwing = walkSin * 9;
      ctx.beginPath();
      ctx.moveTo(12, -74);
      ctx.lineTo(16 - armSwing, -44);
      ctx.stroke();
    }

    // Kepala (jika hijab, gambar kerudung di belakang kepala dulu agar wajah tetap terlihat!)
    const faceColor = customer.state === 'leaving_angry' ? '#fca5a5' : app.skinColor;
    if (app.headStyle === 'hijab') {
      ctx.fillStyle = app.accentColor;
      ctx.beginPath();
      ctx.arc(-2, -112, 27, 0, Math.PI * 2);
      ctx.fill();
      roundRectPath(ctx, -26, -104, 42, 30, 12);
      ctx.fill();

      // Wajah bagian depan terbuka
      ctx.fillStyle = faceColor;
      ctx.beginPath();
      ctx.arc(5, -111, 19, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = faceColor;
      ctx.beginPath();
      ctx.arc(0, -112, 23, 0, Math.PI * 2);
      ctx.fill();

      // Gaya rambut / topi / peci / bandana
      this._drawCustomerHeadgear(ctx, app);
    }

    // Wajah (menghadap arah +x lokal, karena sudah di-scale oleh facing)
    if (customer.state === 'leaving_angry') {
      // Alis marah menukik
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(2, -120);
      ctx.lineTo(10, -116);
      ctx.moveTo(18, -120);
      ctx.lineTo(12, -116);
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(6, -113, 2.8, 0, Math.PI * 2);
      ctx.arc(15, -113, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Mulut cemberut/teriak
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(10, -99, 6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Simbol urat marah di kepala
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-14, -138);
      ctx.lineTo(-8, -132);
      ctx.moveTo(-8, -138);
      ctx.lineTo(-14, -132);
      ctx.stroke();
    } else if (customer.state === 'leaving_happy') {
      // Mata melengkung senang + senyum
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(6, -113, 3.6, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, -113, 3.6, Math.PI, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(10, -104, 6, 0, Math.PI);
      ctx.fill();
    } else {
      // Mata normal
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(6, -113, 2.8, 0, Math.PI * 2);
      ctx.arc(15, -113, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Mulut sesuai tingkat kesabaran
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2.2;
      if (patienceRatio > 0.55) {
        ctx.beginPath();
        ctx.arc(10, -104, 5, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else if (patienceRatio > 0.25) {
        // Mulut datar mulai gelisah
        ctx.beginPath();
        ctx.moveTo(5, -102);
        ctx.lineTo(15, -102);
        ctx.stroke();
      } else {
        // Cemberut & tetes keringat
        ctx.beginPath();
        ctx.arc(10, -98, 5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-8, -116, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Kacamata opsional (pas di atas posisi mata)
    if (app.hasGlasses) {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(6, -113, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16, -113, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, -113);
      ctx.lineTo(11.8, -113);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawCustomerHeadgear(ctx, app) {
    ctx.save();
    switch (app.headStyle) {
      case 'short':
        ctx.fillStyle = app.hairColor;
        ctx.beginPath();
        ctx.arc(0, -117, 23, Math.PI * 0.95, Math.PI * 2.05);
        ctx.fill();
        break;
      case 'spiky':
        ctx.fillStyle = app.hairColor;
        ctx.beginPath();
        ctx.moveTo(-22, -118);
        ctx.lineTo(-16, -142);
        ctx.lineTo(-6, -130);
        ctx.lineTo(2, -146);
        ctx.lineTo(10, -130);
        ctx.lineTo(20, -140);
        ctx.lineTo(22, -118);
        ctx.closePath();
        ctx.fill();
        break;
      case 'bob':
        ctx.fillStyle = app.hairColor;
        ctx.beginPath();
        ctx.arc(-2, -118, 24, Math.PI * 0.9, Math.PI * 1.98);
        ctx.fill();
        roundRectPath(ctx, -25, -118, 16, 28, 7);
        ctx.fill();
        break;
      case 'ponytail':
        ctx.fillStyle = app.hairColor;
        ctx.beginPath();
        ctx.arc(0, -118, 23, Math.PI * 0.9, Math.PI * 2.05);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-25, -112, 8, 16, 0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'curly':
        ctx.fillStyle = app.hairColor;
        for (let a = 0; a < 6; a++) {
          const ang = Math.PI + (a / 5) * Math.PI;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 18, -118 + Math.sin(ang) * 18, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      case 'cap':
        ctx.fillStyle = app.accentColor;
        ctx.beginPath();
        ctx.arc(0, -118, 24, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(16, -118, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'hijab':
        ctx.fillStyle = app.accentColor;
        ctx.beginPath();
        ctx.arc(-2, -114, 26, Math.PI * 0.45, Math.PI * 2.15);
        ctx.fill();
        roundRectPath(ctx, -26, -104, 34, 28, 10);
        ctx.fill();
        break;
      case 'peci':
        ctx.fillStyle = '#18181b';
        roundRectPath(ctx, -20, -142, 40, 20, 5);
        ctx.fill();
        break;
      case 'bandana':
        ctx.fillStyle = app.hairColor;
        ctx.beginPath();
        ctx.arc(0, -117, 23, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = app.accentColor;
        ctx.fillRect(-23, -126, 46, 8);
        break;
    }
    ctx.restore();
  }

  _drawCustomerBubble(ctx, customer, isFront, time) {
    if (customer.bubblePop <= 0.01) return;
    const drink = DRINKS[customer.order];
    if (!drink) return;

    const popScale = customer.bubblePop;
    const bx = customer.x;
    const by = customer.y - 236 * customer.appearance.heightScale;
    const bw = isFront ? 108 : 86;
    const bh = isFront ? 112 : 90;

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(popScale, popScale);

    // Penunjuk "DEPAN" emas untuk pembeli pertama
    if (isFront) {
      const arrowBob = Math.sin(time * 7) * 4;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -bh / 2 - 8 + arrowBob);
      ctx.lineTo(-10, -bh / 2 - 22 + arrowBob);
      ctx.lineTo(10, -bh / 2 - 22 + arrowBob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Ekor gelembung
    ctx.fillStyle = isFront ? '#ffffff' : 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.moveTo(-10, bh / 2 - 2);
    ctx.lineTo(0, bh / 2 + 13);
    ctx.lineTo(10, bh / 2 - 2);
    ctx.closePath();
    ctx.fill();

    // Badan gelembung pesanan
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 16);
    ctx.fillStyle = isFront ? '#ffffff' : 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.strokeStyle = isFront ? drink.badgeBorder : '#94a3b8';
    ctx.lineWidth = isFront ? 4 : 2.5;
    ctx.stroke();

    // Ikon minuman di dalam gelembung
    drawDrinkIcon(ctx, customer.order, 0, isFront ? -12 : -10, isFront ? 0.82 : 0.64, time, isFront);

    // Badge nomor tombol di pojok kiri atas gelembung
    const badgeR = isFront ? 13 : 10;
    ctx.beginPath();
    ctx.arc(-bw / 2 + 12, -bh / 2 + 12, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = drink.badgeBorder;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${isFront ? 14 : 11}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(customer.order), -bw / 2 + 12, -bh / 2 + (isFront ? 17 : 16));

    // Nama singkat minuman
    ctx.fillStyle = '#1e293b';
    ctx.font = `bold ${isFront ? 13 : 11}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(drink.shortName, 0, bh / 2 - 25);

    // --- BAR KESABARAN (terintegrasi rapi di bagian bawah gelembung, tidak menabrak kepala) ---
    const ratio = customer.getPatienceRatio();
    const barW = bw - 20;
    const barH = isFront ? 10 : 8;
    const barX = -barW / 2;
    const barY = bh / 2 - 16;

    roundRectPath(ctx, barX - 1.5, barY - 1.5, barW + 3, barH + 3, 5);
    ctx.fillStyle = '#1e293b';
    ctx.fill();

    let barColor = '#22c55e';
    if (ratio < 0.28) {
      barColor = Math.sin(time * 22) > 0 ? '#ef4444' : '#fca5a5';
    } else if (ratio < 0.58) {
      barColor = '#f59e0b';
    }

    if (ratio > 0) {
      roundRectPath(ctx, barX, barY, Math.max(4, barW * ratio), barH, 4);
      ctx.fillStyle = barColor;
      ctx.fill();
    }

    ctx.restore();
  }

  _drawEffects(ctx, effects) {
    // Uap / embun minuman
    for (const v of effects.ambientVapors) {
      const alpha = Math.max(0, v.life / v.maxLife);
      ctx.save();
      ctx.fillStyle = v.isSteam
        ? `rgba(255, 248, 235, ${alpha * 0.45})`
        : `rgba(224, 242, 254, ${alpha * 0.55})`;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.size * (1 + (1 - alpha) * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Partikel (percikan, es batu, asap marah, konfeti)
    for (const p of effects.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.kind === 'ice') {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else if (p.kind === 'confetti') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Koin melompat & berputar
    for (const c of effects.coins) {
      const alpha = Math.max(0, Math.min(1, c.life / 0.3));
      const scaleX = Math.max(0.2, Math.abs(Math.cos(c.spin)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.scale(scaleX, 1);

      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#b45309';
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-2, -2, c.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#92400e';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Rp', 0, 4);
      ctx.restore();
    }

    // Teks melayang
    for (const t of effects.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, t.life / (t.maxLife * 0.45)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${t.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);

      if (t.subtext) {
        ctx.font = 'bold 15px sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeText(t.subtext, t.x, t.y + 22);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(t.subtext, t.x, t.y + 22);
      }
      ctx.restore();
    }
  }

  _drawHUD(ctx, state) {
    ctx.save();
    // Bar HUD atas
    roundRectPath(ctx, 16, 14, CANVAS_WIDTH - 32, 62, 14);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Skor
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('SKOR', 38, 35);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 28px sans-serif';
    ctx.fillText(String(state.score), 38, 63);

    // Rekor Tertinggi
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('REKOR', 210, 35);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 24px sans-serif';
    ctx.fillText(String(Math.max(state.highScore, state.score)), 210, 62);

    // Level + Progres bar
    const lvlX = 430;
    ctx.fillStyle = '#34d399';
    ctx.font = '900 22px sans-serif';
    ctx.fillText(`LEVEL ${state.level}`, lvlX, 46);

    const progressInLevel = state.servedCount % CUSTOMERS_PER_LEVEL;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`Terlayani: ${state.servedCount}  (${progressInLevel}/${CUSTOMERS_PER_LEVEL} ke level baru)`, lvlX, 64);

    // Bar progres mini
    const pBarX = lvlX + 125;
    roundRectPath(ctx, pBarX, 29, 130, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (progressInLevel > 0) {
      roundRectPath(ctx, pBarX, 29, (130 * progressInLevel) / CUSTOMERS_PER_LEVEL, 14, 7);
      ctx.fillStyle = '#34d399';
      ctx.fill();
    }

    // Nyawa (3 Hati di kanan)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('NYAWA', CANVAS_WIDTH - 42, 34);

    for (let i = 0; i < MAX_LIVES; i++) {
      const hx = CANVAS_WIDTH - 140 + i * 42;
      const hy = 52;
      const alive = i < state.lives;
      this._drawHeart(ctx, hx, hy, 14, alive);
    }

    ctx.restore();
  }

  _drawHeart(ctx, x, y, size, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.45);
    ctx.bezierCurveTo(-size, -size * 0.25, -size * 0.9, -size * 1.05, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.9, -size * 1.05, size, -size * 0.25, 0, size * 0.45);
    ctx.closePath();
    ctx.fillStyle = filled ? '#ef4444' : 'rgba(148, 163, 184, 0.28)';
    ctx.fill();
    ctx.strokeStyle = filled ? '#fecaca' : 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  _drawControlBar(ctx, state) {
    ctx.save();
    const barW = 680;
    const barH = 74;
    const bx = (CANVAS_WIDTH - barW) / 2;
    const by = CANVAS_HEIGHT - barH - 12;

    roundRectPath(ctx, bx, by, barW, barH, 16);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3 tombol minuman
    DRINK_KEYS.forEach((key, idx) => {
      const drink = DRINKS[key];
      const cx = bx + 16 + idx * 164;
      const cy = by + 10;
      const cw = 152;
      const ch = 54;
      const active = state.currentDrink === key;

      roundRectPath(ctx, cx, cy, cw, ch, 11);
      ctx.fillStyle = active ? drink.badgeBg : 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      ctx.strokeStyle = active ? '#facc15' : 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.stroke();

      // Badge tombol angka
      roundRectPath(ctx, cx + 8, cy + 13, 28, 28, 7);
      ctx.fillStyle = active ? drink.badgeBorder : '#334155';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(key), cx + 22, cy + 33);

      // Ikon gelas
      drawDrinkIcon(ctx, key, cx + 56, cy + 28, 0.46, state.time, false);

      // Nama minuman
      ctx.fillStyle = active ? '#1e293b' : '#f8fafc';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(drink.shortName, cx + 76, cy + 32);
    });

    // Tombol Spasi
    const sx = bx + 16 + 3 * 164;
    const sy = by + 10;
    const sw = 156;
    const sh = 54;
    const ready = state.currentDrink !== null;

    roundRectPath(ctx, sx, sy, sw, sh, 11);
    ctx.fillStyle = ready ? '#16a34a' : 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.strokeStyle = ready ? '#fef08a' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = ready ? 3 : 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('[ SPASI ]', sx + sw / 2, sy + 24);
    ctx.fillStyle = ready ? '#fef9c3' : '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Serahkan Pesanan', sx + sw / 2, sy + 43);

    ctx.restore();
  }

  _drawLevelBanner(ctx, banner) {
    const progress = 1 - banner.timer / banner.maxTimer;
    const alpha = banner.timer < 0.4 ? banner.timer / 0.4 : Math.min(1, progress * 5);
    const scale = progress < 0.15 ? 0.8 + (progress / 0.15) * 0.26 : 1.0;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(CANVAS_WIDTH / 2, 165);
    ctx.scale(scale, scale);

    roundRectPath(ctx, -220, -48, 440, 92, 18);
    ctx.fillStyle = 'rgba(20, 83, 45, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(banner.text, 0, -4);

    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(banner.subtext, 0, 26);

    ctx.restore();
  }

  _drawTitleOverlay(ctx, state) {
    ctx.save();
    // Lapisan gelap halus agar latar warung & jalan tetap jelas terlihat di sebelah kiri
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Kartu utama layar judul di sisi kanan agar gerobak warung & papan menu di kiri terlihat utuh
    const cw = 650;
    const ch = 482;
    const cx = 568;
    const cy = (CANVAS_HEIGHT - ch) / 2;
    const centerX = cx + cw / 2;

    // Bayangan kartu
    roundRectPath(ctx, cx + 6, cy + 10, cw, ch, 24);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fill();

    // Kartu krem hangat bergaya papan warung
    roundRectPath(ctx, cx, cy, cw, ch, 24);
    ctx.fillStyle = '#fffbeb';
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Pita header hijau
    roundRectPath(ctx, cx + 22, cy + 20, cw - 44, 108, 16);
    ctx.fillStyle = '#15803d';
    ctx.fill();

    // Judul besar
    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15';
    ctx.font = '900 52px sans-serif';
    ctx.fillText('ES TEH NGEBUT', centerX, cy + 80);

    ctx.fillStyle = '#dcfce7';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Layani antrean warung pinggir jalan secepat mungkin!', centerX, cy + 110);

    // 3 ilustrasi minuman unggulan + tombol
    const cardY = cy + 150;
    DRINK_KEYS.forEach((key, idx) => {
      const drink = DRINKS[key];
      const itemX = cx + 48 + idx * 192;
      roundRectPath(ctx, itemX, cardY, 170, 142, 14);
      ctx.fillStyle = drink.badgeBg;
      ctx.fill();
      ctx.strokeStyle = drink.badgeBorder;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      drawDrinkIcon(ctx, key, itemX + 85, cardY + 62, 1.0, state.time, true);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(drink.name, itemX + 85, cardY + 115);

      ctx.fillStyle = drink.badgeBorder;
      ctx.font = '900 13px sans-serif';
      ctx.fillText(`Tombol [ ${key} ]`, itemX + 85, cardY + 133);
    });

    // Petunjuk cara bermain
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'Tekan [1] [2] [3] untuk meracik minuman  •  Tekan [SPASI] untuk menyerahkan',
      centerX,
      cy + 328
    );
    ctx.fillStyle = '#64748b';
    ctx.font = '15px sans-serif';
    ctx.fillText(
      'Jangan sampai pembeli menunggu terlalu lama atau salah pesanan (3 Nyawa)',
      centerX,
      cy + 354
    );

    if (state.highScore > 0) {
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`Skor Tertinggi: ${state.highScore}`, centerX, cy + 384);
    }

    // Tombol ajakan berkedip "Tekan ENTER untuk Mulai"
    const pulse = 1 + Math.sin(state.time * 5.2) * 0.04;
    ctx.save();
    ctx.translate(centerX, cy + 430);
    ctx.scale(pulse, pulse);
    roundRectPath(ctx, -195, -27, 390, 54, 14);
    ctx.fillStyle = '#ea580c';
    ctx.fill();
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TEKAN ENTER UNTUK MULAI', 0, 8);
    ctx.restore();

    ctx.restore();
  }

  _drawGameOverOverlay(ctx, state) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const cw = 540;
    const ch = 400;
    const cx = (CANVAS_WIDTH - cw) / 2;
    const cy = (CANVAS_HEIGHT - ch) / 2 + 12;

    roundRectPath(ctx, cx, cy, cw, ch, 22);
    ctx.fillStyle = '#fffbeb';
    ctx.fill();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Header merah
    roundRectPath(ctx, cx + 22, cy + 20, cw - 44, 82, 14);
    ctx.fillStyle = '#dc2626';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 40px sans-serif';
    ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, cy + 68);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Nyawa habis — warung tutup sementara!', CANVAS_WIDTH / 2, cy + 92);

    // Lencana rekor baru
    if (state.isNewRecord) {
      roundRectPath(ctx, CANVAS_WIDTH / 2 - 88, cy + 114, 176, 28, 14);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.font = '900 14px sans-serif';
      ctx.fillText('★ REKOR BARU! ★', CANVAS_WIDTH / 2, cy + 133);
    }

    // Kotak skor & rekor
    const boxY = cy + 154;
    roundRectPath(ctx, cx + 36, boxY, 224, 96, 14);
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('SKOR AKHIR', cx + 148, boxY + 28);
    ctx.fillStyle = '#1e293b';
    ctx.font = '900 40px sans-serif';
    ctx.fillText(String(state.score), cx + 148, boxY + 76);

    roundRectPath(ctx, cx + cw - 260, boxY, 224, 96, 14);
    ctx.fillStyle = '#dcfce7';
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#166534';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('SKOR TERTINGGI', cx + cw - 148, boxY + 28);
    ctx.fillStyle = '#14532d';
    ctx.font = '900 40px sans-serif';
    ctx.fillText(String(state.highScore), cx + cw - 148, boxY + 76);

    // Statistik ringkas
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      `Level Tercapai: ${state.level}   •   Pembeli Terlayani: ${state.servedCount}`,
      CANVAS_WIDTH / 2,
      cy + 284
    );

    // Ajakan main lagi
    const pulse = 1 + Math.sin(state.time * 5.2) * 0.04;
    ctx.save();
    ctx.translate(CANVAS_WIDTH / 2, cy + 342);
    ctx.scale(pulse, pulse);
    roundRectPath(ctx, -205, -26, 410, 52, 14);
    ctx.fillStyle = '#15803d';
    ctx.fill();
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 21px sans-serif';
    ctx.fillText('TEKAN ENTER UNTUK MAIN LAGI', 0, 8);
    ctx.restore();

    ctx.restore();
  }
}
