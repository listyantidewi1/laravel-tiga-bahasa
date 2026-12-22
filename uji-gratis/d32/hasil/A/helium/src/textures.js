// Seluruh tekstur prosedural (PBR albedo, bump, roughness) dibuat dengan kode memakai CanvasTexture.
import * as THREE from 'three';
import { mulberry32 } from './math.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function finalizeTex(canvas, { repeatX = 1, repeatY = 1, colorSpace = THREE.SRGBColorSpace, anisotropy = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

// 1. Kayu jati / meja warung (albedo + bump + roughness)
export function createWoodTextures(variant = 'table', repeatX = 1, repeatY = 1) {
  const W = 512, H = 512;
  const rng = mulberry32(variant === 'table' ? 101 : variant === 'dark' ? 202 : 303);
  const { canvas, ctx } = makeCanvas(W, H);
  const { canvas: bCanvas, ctx: bCtx } = makeCanvas(W, H);

  const base = variant === 'table'
    ? [128, 79, 43]
    : variant === 'dark'
      ? [82, 48, 28]
      : [152, 98, 56];

  ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
  ctx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, W, H);

  // Variasi papan kayu horizontal
  const planks = variant === 'table' ? 4 : 6;
  const plankH = H / planks;
  for (let p = 0; p < planks; p++) {
    const py = p * plankH;
    const tone = (rng() - 0.5) * 26;
    ctx.fillStyle = `rgb(${Math.round(base[0] + tone)},${Math.round(base[1] + tone * 0.72)},${Math.round(base[2] + tone * 0.5)})`;
    ctx.fillRect(0, py, W, plankH);

    // Serat kayu melengkung halus
    const freq = 0.015 + rng() * 0.015;
    const phase = rng() * Math.PI * 2;
    for (let i = 0; i < 60; i++) {
      const ly = py + rng() * plankH;
      const dark = rng() > 0.3;
      ctx.strokeStyle = dark
        ? `rgba(48,26,12,${0.08 + rng() * 0.16})`
        : `rgba(195,140,86,${0.05 + rng() * 0.1})`;
      ctx.lineWidth = 1 + rng() * 2.5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const wy = ly + Math.sin(x * freq + phase + i * 0.15) * (2 + rng() * 2.2);
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      bCtx.strokeStyle = dark ? 'rgba(60,60,60,0.22)' : 'rgba(180,180,180,0.16)';
      bCtx.lineWidth = ctx.lineWidth;
      bCtx.stroke();
    }

    // Mata kayu kecil
    if (rng() > 0.35) {
      const kx = 60 + rng() * (W - 120);
      const ky = py + 16 + rng() * (plankH - 32);
      const krx = 12 + rng() * 14;
      const kry = 5 + rng() * 6;
      const g = ctx.createRadialGradient(kx, ky, 1, kx, ky, krx);
      g.addColorStop(0, 'rgba(38,20,10,0.75)');
      g.addColorStop(0.55, 'rgba(72,40,20,0.35)');
      g.addColorStop(1, 'rgba(72,40,20,0)');
      ctx.save();
      ctx.translate(kx, ky);
      ctx.scale(1, kry / krx);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, krx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sambungan antar papan
    ctx.fillStyle = 'rgba(28,15,6,0.65)';
    ctx.fillRect(0, py, W, 2.5);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, py, W, 3);
    ctx.fillStyle = 'rgba(215,165,112,0.15)';
    ctx.fillRect(0, py + 2.5, W, 1.5);
  }

  // Sedikit noda minyak hangat khas meja gorengan
  if (variant === 'table') {
    for (let i = 0; i < 12; i++) {
      const sx = rng() * W;
      const sy = rng() * H;
      const sr = 20 + rng() * 55;
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      g.addColorStop(0, 'rgba(70,38,14,0.18)');
      g.addColorStop(1, 'rgba(70,38,14,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return {
    map: finalizeTex(canvas, { repeatX, repeatY }),
    bumpMap: finalizeTex(bCanvas, { repeatX, repeatY, colorSpace: THREE.NoColorSpace }),
  };
}

// 2. Aspal jalan sore dengan agregat & retakan halus
export function createAsphaltTextures(repeatX = 8, repeatY = 3) {
  const W = 512, H = 512;
  const rng = mulberry32(404);
  const { canvas, ctx } = makeCanvas(W, H);
  const { canvas: bCanvas, ctx: bCtx } = makeCanvas(W, H);

  ctx.fillStyle = '#3b3c40';
  ctx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#7f7f7f';
  bCtx.fillRect(0, 0, W, H);

  // Patch warna aspal tidak rata
  for (let i = 0; i < 55; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = 30 + rng() * 80;
    const v = 46 + Math.floor(rng() * 26);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v + 2},0.35)`);
    g.addColorStop(1, `rgba(${v},${v},${v + 2},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Butiran batu agregat halus
  for (let i = 0; i < 6500; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const sz = 1 + rng() * 2;
    const l = 42 + Math.floor(rng() * 68);
    ctx.fillStyle = `rgba(${l},${l},${l + 2},0.55)`;
    ctx.fillRect(x, y, sz, sz);
    const bl = 70 + Math.floor(rng() * 140);
    bCtx.fillStyle = `rgb(${bl},${bl},${bl})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  // Retak halus
  ctx.strokeStyle = 'rgba(20,20,22,0.45)';
  bCtx.strokeStyle = '#202020';
  for (let c = 0; c < 4; c++) {
    let cx = rng() * W;
    let cy = rng() * H;
    ctx.lineWidth = 1 + rng() * 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.beginPath();
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 14; s++) {
      cx += (rng() - 0.5) * 28;
      cy += (rng() - 0.35) * 28;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  return {
    map: finalizeTex(canvas, { repeatX, repeatY }),
    bumpMap: finalizeTex(bCanvas, { repeatX, repeatY, colorSpace: THREE.NoColorSpace }),
  };
}

// 3. Keramik / konblok trotoar halus & realistis
export function createTileTextures(repeatX = 11, repeatY = 3.2) {
  const W = 512, H = 512;
  const rng = mulberry32(505);
  const { canvas, ctx } = makeCanvas(W, H);
  const { canvas: bCanvas, ctx: bCtx } = makeCanvas(W, H);

  ctx.fillStyle = '#736a5e';
  ctx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, W, H);

  const cols = 4, rows = 4;
  const cw = W / cols, ch = H / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const warm = (rng() - 0.5) * 18;
      const baseR = 152 + warm;
      const baseG = 140 + warm * 0.9;
      const baseB = 124 + warm * 0.7;
      ctx.fillStyle = `rgb(${Math.round(baseR)},${Math.round(baseG)},${Math.round(baseB)})`;
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      bCtx.fillStyle = '#bababa';
      bCtx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);

      // Tekstur batu & noda tipis
      for (let i = 0; i < 160; i++) {
        const px = c * cw + 3 + rng() * (cw - 6);
        const py = r * ch + 3 + rng() * (ch - 6);
        const d = rng() > 0.5 ? 'rgba(255,248,230,0.06)' : 'rgba(65,56,44,0.08)';
        ctx.fillStyle = d;
        ctx.fillRect(px, py, 2 + rng() * 4, 2 + rng() * 4);
      }
    }
  }

  return {
    map: finalizeTex(canvas, { repeatX, repeatY }),
    bumpMap: finalizeTex(bCanvas, { repeatX, repeatY, colorSpace: THREE.NoColorSpace }),
  };
}

// 4. Keramik backsplash kecil / dinding warung
export function createCeramicWallTexture(repeatX = 3, repeatY = 1) {
  const W = 256, H = 256;
  const rng = mulberry32(606);
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#cfc7ba';
  ctx.fillRect(0, 0, W, H);
  const n = 4;
  const s = W / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const tint = (rng() - 0.5) * 14;
      ctx.fillStyle = `rgb(${Math.round(226 + tint)},${Math.round(218 + tint)},${Math.round(202 + tint)})`;
      ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      // Motif diamond retro hijau tua khas warung
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = 'rgba(72,118,98,0.16)';
        ctx.beginPath();
        ctx.moveTo(x * s + s * 0.5, y * s + s * 0.25);
        ctx.lineTo(x * s + s * 0.75, y * s + s * 0.5);
        ctx.lineTo(x * s + s * 0.5, y * s + s * 0.75);
        ctx.lineTo(x * s + s * 0.25, y * s + s * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  return finalizeTex(canvas, { repeatX, repeatY });
}

// 5. Terpal garis biru-putih khas warung kaki lima
export function createTarpTexture(repeatX = 1, repeatY = 1) {
  const W = 512, H = 256;
  const rng = mulberry32(707);
  const { canvas, ctx } = makeCanvas(W, H);
  const stripes = 12;
  const sw = W / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1d5c96' : '#e6dfd3';
    ctx.fillRect(i * sw, 0, sw, H);
  }
  // Aksen lipatan & tekstur anyaman plastik
  for (let y = 0; y < H; y += 6) {
    ctx.fillStyle = `rgba(0,0,0,${rng() * 0.05})`;
    ctx.fillRect(0, y, W, 2);
  }
  for (let i = 0; i < 6; i++) {
    const x = rng() * W;
    const g = ctx.createLinearGradient(x - 20, 0, x + 20, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 20, 0, 40, H);
  }
  return finalizeTex(canvas, { repeatX, repeatY });
}

// 6. Bulu kucing oranye belang (tabby marmalade)
export function createCatFurTexture() {
  const W = 512, H = 512;
  const rng = mulberry32(808);
  const { canvas, ctx } = makeCanvas(W, H);

  // Gradien dasar oranye hangat
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#e07a24');
  bg.addColorStop(0.5, '#eb8d36');
  bg.addColorStop(1, '#cf661a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Belang tabby gelap kecokelatan
  for (let i = 0; i < 11; i++) {
    const cx = (i / 11) * W;
    const w = 14 + rng() * 14;
    ctx.fillStyle = 'rgba(154,64,12,0.52)';
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    for (let y = 0; y <= H; y += 32) {
      const off = Math.sin(y * 0.02 + i) * 14 + (rng() - 0.5) * 6;
      ctx.lineTo(cx + off + w * 0.5, y);
    }
    for (let y = H; y >= 0; y -= 32) {
      const off = Math.sin(y * 0.02 + i) * 14 + (rng() - 0.5) * 6;
      ctx.lineTo(cx + off - w * 0.5, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Helai bulu tipis
  for (let i = 0; i < 6000; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const len = 5 + rng() * 9;
    const ang = -Math.PI * 0.5 + (rng() - 0.5) * 0.5;
    ctx.strokeStyle = rng() > 0.45
      ? `rgba(255,198,132,${0.12 + rng() * 0.16})`
      : `rgba(128,48,8,${0.1 + rng() * 0.16})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  return finalizeTex(canvas, { repeatX: 1, repeatY: 1 });
}

// 7. Motif kain celemek batik Ibu Penjual (kawung hangat autentik)
export function createBatikTexture() {
  const W = 256, H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#5a2419';
  ctx.fillRect(0, 0, W, H);

  const step = 64;
  for (let y = 0; y <= H; y += step) {
    for (let x = 0; x <= W; x += step) {
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((k * Math.PI) / 2 + Math.PI / 4);
        ctx.fillStyle = k % 2 === 0 ? '#dca856' : '#c4833e';
        ctx.beginPath();
        ctx.ellipse(16, 0, 14, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#f2deb1';
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTex(canvas, { repeatX: 1, repeatY: 1 });
}

// 8. Tekstur Gorengan (tempe, tahu, pisang)
export function createGorenganTextures() {
  const make = (kind) => {
    const W = 256, H = 256;
    const rng = mulberry32(kind === 'tempe' ? 901 : kind === 'tahu' ? 902 : 903);
    const { canvas, ctx } = makeCanvas(W, H);
    const { canvas: bCanvas, ctx: bCtx } = makeCanvas(W, H);

    const base = kind === 'tempe' ? '#d4902e' : kind === 'tahu' ? '#c8802a' : '#dfb040';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, W, H);

    // Tepung & bintik krispi keemasan
    const count = kind === 'tempe' ? 500 : kind === 'tahu' ? 350 : 450;
    for (let i = 0; i < count; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 2 + rng() * (kind === 'tempe' ? 11 : 9);
      const tone = rng();
      if (tone > 0.65) ctx.fillStyle = `rgba(245,196,95,${0.25 + rng() * 0.35})`;
      else if (tone > 0.25) ctx.fillStyle = `rgba(176,102,22,${0.25 + rng() * 0.35})`;
      else ctx.fillStyle = `rgba(116,58,12,${0.3 + rng() * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.65 + rng() * 0.5), rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      const bv = tone > 0.5 ? 200 : 60;
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Bintik kedelai cokelat krem pada tempe goreng
    if (kind === 'tempe') {
      for (let i = 0; i < 42; i++) {
        const x = rng() * W;
        const y = rng() * H;
        ctx.fillStyle = 'rgba(232,195,126,0.72)';
        ctx.beginPath();
        ctx.ellipse(x, y, 6 + rng() * 5, 4 + rng() * 3, rng() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(118,62,16,0.5)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      // Garis irisan pisau ciri khas tempe mendoan/goreng
      ctx.strokeStyle = 'rgba(130,68,14,0.38)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const y = 55 + i * 70;
        ctx.beginPath();
        ctx.moveTo(18, y);
        ctx.lineTo(W - 18, y + (rng() - 0.5) * 10);
        ctx.stroke();
      }
    }

    return {
      map: finalizeTex(canvas, { repeatX: 1, repeatY: 1 }),
      bumpMap: finalizeTex(bCanvas, { repeatX: 1, repeatY: 1, colorSpace: THREE.NoColorSpace }),
    };
  };

  return {
    tempe: make('tempe'),
    tahu: make('tahu'),
    pisang: make('pisang'),
  };
}

// 9. Papan nama warung & label harga
export function createSignTexture(title, subtitle = '', bg = '#f7e6b8', fg = '#7a1c12', border = '#c97b1e') {
  const W = 1024, H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = subtitle ? 'bold 88px Georgia, serif' : 'bold 96px Georgia, serif';
  ctx.fillText(title, W / 2, subtitle ? H * 0.41 : H * 0.52);
  if (subtitle) {
    ctx.fillStyle = '#2e4a2b';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(subtitle, W / 2, H * 0.74);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createPriceCardTexture(line1 = 'Rp 2.000', line2 = 'TEMPE') {
  const W = 256, H = 192;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#fff5d6';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#c83b22';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#a82214';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(line1, W / 2, H * 0.42);
  ctx.fillStyle = '#3b2412';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(line2, W / 2, H * 0.74);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 10. Kertas cokelat / daun pisang alas gorengan
export function createBananaLeafTexture() {
  const W = 256, H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#47722c';
  ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 8) {
    ctx.strokeStyle = y % 16 === 0 ? 'rgba(98,142,52,0.45)' : 'rgba(38,68,22,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + 6);
    ctx.stroke();
  }
  return finalizeTex(canvas, { repeatX: 2, repeatY: 1 });
}

// 11. Puff lembut untuk uap/asap wajan & debu pendaratan
export function createSoftPuffTexture() {
  const W = 128, H = 128;
  const { canvas, ctx } = makeCanvas(W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W / 2);
  g.addColorStop(0, 'rgba(255,248,236,0.95)');
  g.addColorStop(0.35, 'rgba(255,242,224,0.55)');
  g.addColorStop(0.7, 'rgba(240,224,204,0.16)');
  g.addColorStop(1, 'rgba(240,224,204,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 12. Kubah langit sore keemasan (golden hour)
export function createSunsetSkyTexture() {
  const W = 1024, H = 512;
  const rng = mulberry32(1212);
  const { canvas, ctx } = makeCanvas(W, H);

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#2c4d7a');
  g.addColorStop(0.28, '#6679a3');
  g.addColorStop(0.50, '#d88b68');
  g.addColorStop(0.62, '#f5b36d');
  g.addColorStop(0.72, '#ffd89a');
  g.addColorStop(0.84, '#b88b6d');
  g.addColorStop(1.0, '#4a3d36');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Matahari sore rendah di belakang-kiri
  const sunX = W * 0.24, sunY = H * 0.56;
  const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 210);
  sg.addColorStop(0, 'rgba(255,252,232,1)');
  sg.addColorStop(0.18, 'rgba(255,222,148,0.85)');
  sg.addColorStop(0.55, 'rgba(255,152,78,0.28)');
  sg.addColorStop(1, 'rgba(255,120,56,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
  ctx.fill();

  // Awan senja tipis keemasan
  for (let i = 0; i < 24; i++) {
    const cx = rng() * W;
    const cy = H * (0.26 + rng() * 0.30);
    const rw = 55 + rng() * 140;
    const rh = 10 + rng() * 20;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rw);
    const alpha = 0.14 + rng() * 0.22;
    cg.addColorStop(0, `rgba(255,208,148,${alpha})`);
    cg.addColorStop(0.55, `rgba(235,142,102,${alpha * 0.65})`);
    cg.addColorStop(1, 'rgba(235,142,102,0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, rh / rw);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, rw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 13. Refleksi miring halus pada kaca etalase (tanpa transmission mahal)
export function createGlassStreakTexture() {
  const W = 256, H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.clearRect(0, 0, W, H);
  const drawStreak = (x, w, a) => {
    const g = ctx.createLinearGradient(x - w, 0, x + w, H);
    g.addColorStop(0, 'rgba(255,244,220,0)');
    g.addColorStop(0.42, `rgba(255,240,210,${a})`);
    g.addColorStop(0.58, `rgba(255,250,235,${a * 1.15})`);
    g.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w, H);
    ctx.lineTo(x + w * 0.4, 0);
    ctx.lineTo(x + w * 1.4, 0);
    ctx.lineTo(x, H);
    ctx.closePath();
    ctx.fill();
  };
  drawStreak(60, 28, 0.22);
  drawStreak(145, 16, 0.14);
  drawStreak(200, 42, 0.08);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
