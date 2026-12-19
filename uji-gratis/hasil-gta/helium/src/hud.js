// Antarmuka HUD lengkap (uang, waktu misi, bintang buronan, jam kota, speedometer, peta mini 2D).
import { ROAD_POS, ROAD_WIDTH, WORLD_HALF, formatRupiah } from './config.js';

export function createHUD() {
  const style = document.createElement('style');
  style.textContent = `
    #hud-root {
      position: fixed;
      inset: 0;
      pointer-events: none;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #f4f6f8;
      user-select: none;
    }
    .hud-panel {
      background: rgba(14, 20, 29, 0.74);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 10px;
      backdrop-filter: blur(6px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
    }
    #hud-top-left {
      position: absolute;
      top: 14px;
      left: 16px;
      padding: 10px 14px;
      min-width: 195px;
    }
    #hud-title {
      font-size: 11px;
      letter-spacing: 1.8px;
      text-transform: uppercase;
      color: #9ec0de;
      font-weight: 700;
      margin-bottom: 4px;
    }
    #hud-money {
      font-size: 22px;
      font-weight: 800;
      color: #6ef09c;
      line-height: 1.1;
    }
    #hud-clock {
      font-size: 12px;
      color: #dbe4ee;
      margin-top: 5px;
      display: flex;
      gap: 8px;
      align-items: center;
    }
    #hud-top-right {
      position: absolute;
      top: 14px;
      right: 16px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    #hud-stars {
      padding: 6px 12px;
      font-size: 22px;
      letter-spacing: 4px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .star-off { color: rgba(255,255,255,0.22); }
    .star-on { color: #ffcc33; text-shadow: 0 0 10px rgba(255, 190, 40, 0.85); }
    .star-flash { animation: starPulse 0.6s infinite alternate; }
    @keyframes starPulse {
      from { color: #ff4747; text-shadow: 0 0 12px #ff3333; }
      to { color: #4d94ff; text-shadow: 0 0 12px #3385ff; }
    }
    #hud-escape {
      font-size: 12px;
      font-weight: 700;
      color: #9ad1ff;
      letter-spacing: 0.4px;
    }
    #hud-mission {
      padding: 9px 14px;
      text-align: right;
      min-width: 215px;
    }
    #hud-mission-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: #ffcf52;
      font-weight: 700;
    }
    #hud-mission-text {
      font-size: 14px;
      font-weight: 600;
      margin-top: 2px;
    }
    #hud-mission-timer {
      font-size: 19px;
      font-weight: 800;
      margin-top: 3px;
      color: #ffffff;
    }
    #hud-minimap-wrap {
      position: absolute;
      bottom: 16px;
      left: 16px;
      padding: 6px;
      border-radius: 12px;
    }
    #hud-minimap {
      display: block;
      width: 168px;
      height: 168px;
      border-radius: 8px;
      background: #1b242c;
    }
    #hud-bottom-right {
      position: absolute;
      bottom: 16px;
      right: 16px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    #hud-speed {
      padding: 8px 16px;
      text-align: right;
      min-width: 120px;
    }
    #hud-speed-val {
      font-size: 30px;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    #hud-speed-unit {
      font-size: 11px;
      color: #a9bacb;
      letter-spacing: 1px;
    }
    #hud-controls {
      padding: 7px 12px;
      font-size: 11px;
      color: #cfdbe6;
      line-height: 1.45;
      text-align: right;
    }
    #hud-controls kbd {
      background: rgba(255,255,255,0.16);
      border-radius: 4px;
      padding: 1px 5px;
      font-family: inherit;
      font-weight: 700;
      color: #fff;
    }
    #hud-prompt {
      position: absolute;
      bottom: 92px;
      left: 50%;
      transform: translateX(-50%);
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 700;
      color: #ffe380;
      display: none;
    }
    #hud-toast {
      position: absolute;
      top: 22px;
      left: 50%;
      transform: translateX(-50%);
      padding: 9px 18px;
      font-size: 14px;
      font-weight: 700;
      color: #fff;
      opacity: 0;
      transition: opacity 0.25s ease;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'hud-root';
  root.innerHTML = `
    <div id="hud-top-left" class="hud-panel">
      <div id="hud-title">KOTA SURYA</div>
      <div id="hud-money">Rp 0</div>
      <div id="hud-clock">☀ 08:30</div>
    </div>

    <div id="hud-top-right">
      <div id="hud-stars" class="hud-panel">
        <span id="star-icons"></span>
        <span id="hud-escape"></span>
      </div>
      <div id="hud-mission" class="hud-panel">
        <div id="hud-mission-label">MISI PAKET</div>
        <div id="hud-mission-text">Ambil paket di Titik A</div>
        <div id="hud-mission-timer">50d</div>
      </div>
    </div>

    <div id="hud-toast" class="hud-panel"></div>
    <div id="hud-prompt" class="hud-panel">Tekan <b>E</b> untuk masuk mobil</div>

    <div id="hud-minimap-wrap" class="hud-panel">
      <canvas id="hud-minimap" width="168" height="168"></canvas>
    </div>

    <div id="hud-bottom-right">
      <div id="hud-speed" class="hud-panel">
        <div id="hud-speed-val">0</div>
        <div id="hud-speed-unit">KM/J</div>
      </div>
      <div id="hud-controls" class="hud-panel">
        <kbd>WASD</kbd> Gerak / Stir &nbsp; <kbd>E</kbd> Masuk/Keluar<br>
        <kbd>Space</kbd> Rem Tangan &nbsp; <kbd>H</kbd> Klakson &nbsp; <kbd>M</kbd> Suara
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const moneyEl = document.getElementById('hud-money');
  const clockEl = document.getElementById('hud-clock');
  const starIconsEl = document.getElementById('star-icons');
  const escapeEl = document.getElementById('hud-escape');
  const mLabelEl = document.getElementById('hud-mission-label');
  const mTextEl = document.getElementById('hud-mission-text');
  const mTimerEl = document.getElementById('hud-mission-timer');
  const speedBoxEl = document.getElementById('hud-speed');
  const speedValEl = document.getElementById('hud-speed-val');
  const promptEl = document.getElementById('hud-prompt');
  const toastEl = document.getElementById('hud-toast');
  const mapCanvas = document.getElementById('hud-minimap');
  const mapCtx = mapCanvas.getContext('2d');

  let toastTimer = 0;

  function showToast(msg, color = '#ffffff', duration = 2.6) {
    toastEl.textContent = msg;
    toastEl.style.color = color;
    toastEl.style.opacity = '1';
    toastTimer = duration;
  }

  function update(dt, state) {
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.style.opacity = '0';
    }

    // Uang & jam kota
    moneyEl.textContent = formatRupiah(state.mission.money);
    const totalHours = (state.timeOfDay * 24) % 24;
    const hh = String(Math.floor(totalHours)).padStart(2, '0');
    const mm = String(Math.floor((totalHours % 1) * 60)).padStart(2, '0');
    const icon = state.nightFactor > 0.45 ? '☾' : '☀';
    const label =
      totalHours >= 19 || totalHours < 5
        ? 'Malam'
        : totalHours >= 16.5
        ? 'Senja'
        : totalHours >= 10
        ? 'Siang'
        : 'Pagi';
    clockEl.textContent = `${icon} ${hh}:${mm} • ${label}`;

    // Bintang buronan
    const wLevel = state.police.level;
    let starsHtml = '';
    for (let i = 1; i <= 3; i++) {
      if (i <= wLevel) {
        starsHtml += `<span class="${state.police.escaping ? 'star-on' : 'star-flash'}">★</span>`;
      } else {
        starsHtml += `<span class="star-off">★</span>`;
      }
    }
    starIconsEl.innerHTML = starsHtml;
    if (wLevel > 0) {
      const sec = Math.ceil(state.police.escapeTimer);
      escapeEl.textContent = state.police.escaping ? `Lepas ${sec}d` : 'Dikejar';
    } else {
      escapeEl.textContent = '';
    }

    // Status misi
    const m = state.mission;
    if (m.phase === 'pickup') {
      mLabelEl.textContent = 'MISI • TITIK A';
      mLabelEl.style.color = '#ffcf52';
      mTextEl.textContent = 'Ambil paket kuning';
      mTimerEl.textContent = `${Math.ceil(m.timeLeft)}d`;
      mTimerEl.style.color = m.timeLeft < 12 ? '#ff6b6b' : '#ffffff';
    } else if (m.phase === 'deliver') {
      mLabelEl.textContent = 'MISI • TITIK B';
      mLabelEl.style.color = '#4cf08c';
      mTextEl.textContent = `Antar paket (${formatRupiah(m.reward)})`;
      mTimerEl.textContent = `${Math.ceil(m.timeLeft)}d`;
      mTimerEl.style.color = m.timeLeft < 12 ? '#ff6b6b' : '#ffffff';
    } else {
      mLabelEl.textContent = 'MISI BARU';
      mLabelEl.style.color = '#9ec0de';
      mTextEl.textContent = `Selesai: ${m.completed} pengiriman`;
      mTimerEl.textContent = '—';
      mTimerEl.style.color = '#9ec0de';
    }

    // Speedometer & prompt interaksi
    speedBoxEl.style.display = state.inVehicle ? 'block' : 'none';
    speedValEl.textContent = Math.round(Math.abs(state.playerCar.speed) * 3.6);
    if (state.canEnterCar) {
      promptEl.style.display = 'block';
      promptEl.innerHTML = 'Tekan <b>E</b> untuk masuk mobil';
    } else {
      promptEl.style.display = 'none';
    }

    // Peta mini
    drawMinimap(state);
  }

  function drawMinimap(state) {
    const W = mapCanvas.width;
    const H = mapCanvas.height;
    const scale = W / (WORLD_HALF * 2);
    const toX = (wx) => (wx + WORLD_HALF) * scale;
    const toY = (wz) => (wz + WORLD_HALF) * scale;

    mapCtx.clearRect(0, 0, W, H);
    mapCtx.fillStyle = '#24332a';
    mapCtx.fillRect(0, 0, W, H);

    // Jalan raya
    mapCtx.fillStyle = '#40464e';
    const rw = ROAD_WIDTH * scale;
    for (const r of ROAD_POS) {
      mapCtx.fillRect(toX(r) - rw / 2, 0, rw, H);
      mapCtx.fillRect(0, toY(r) - rw / 2, W, rw);
    }

    // Gedung
    for (const b of state.buildingRects) {
      mapCtx.fillStyle = b.color === '#4d7d47' ? '#3a6e43' : '#657282';
      mapCtx.fillRect(toX(b.x - b.w / 2), toY(b.z - b.d / 2), b.w * scale, b.d * scale);
    }

    // Lalu lintas
    mapCtx.fillStyle = '#cfd6de';
    for (const c of state.trafficCars) {
      mapCtx.fillRect(toX(c.x) - 1.5, toY(c.z) - 1.5, 3, 3);
    }

    // Pejalan kaki (titik kecil lembut)
    mapCtx.fillStyle = 'rgba(255, 220, 175, 0.7)';
    for (const p of state.peds) {
      mapCtx.fillRect(toX(p.x) - 0.8, toY(p.z) - 0.8, 1.6, 1.6);
    }

    // Mobil pemain (jika sedang parkir)
    if (!state.inVehicle) {
      mapCtx.fillStyle = '#ff8844';
      mapCtx.fillRect(toX(state.playerCar.x) - 2.5, toY(state.playerCar.z) - 2.5, 5, 5);
    }

    // Titik misi A/B
    const target = state.mission.target;
    if (target) {
      const tx = toX(target.x);
      const ty = toY(target.z);
      mapCtx.fillStyle = state.mission.phase === 'pickup' ? '#ffcf33' : '#2ee87c';
      mapCtx.beginPath();
      mapCtx.arc(tx, ty, 5.2, 0, Math.PI * 2);
      mapCtx.fill();
      mapCtx.strokeStyle = '#ffffff';
      mapCtx.lineWidth = 1.4;
      mapCtx.stroke();
    }

    // Mobil polisi (berkedip merah-biru)
    const flashRed = Math.sin(state.timeSec * 14) > 0;
    for (const u of state.policeUnits) {
      mapCtx.fillStyle = flashRed ? '#ff3333' : '#3399ff';
      mapCtx.beginPath();
      mapCtx.arc(toX(u.x), toY(u.z), 3.6, 0, Math.PI * 2);
      mapCtx.fill();
    }

    // Posisi & arah pemain (panah putih terang)
    const px = toX(state.focus.x);
    const py = toY(state.focus.z);
    mapCtx.save();
    mapCtx.translate(px, py);
    mapCtx.rotate(-state.focus.yaw);
    mapCtx.fillStyle = '#ffffff';
    mapCtx.strokeStyle = '#111827';
    mapCtx.lineWidth = 1.4;
    mapCtx.beginPath();
    mapCtx.moveTo(0, -6.5);
    mapCtx.lineTo(4.5, 5);
    mapCtx.lineTo(0, 2.5);
    mapCtx.lineTo(-4.5, 5);
    mapCtx.closePath();
    mapCtx.fill();
    mapCtx.stroke();
    mapCtx.restore();
  }

  return { update, showToast };
}
