// Antarmuka HUD & Peta Mini (Canvas 2D) serba-kode tanpa aset eksternal.
import { CITY_OUTER_ROAD, ROAD_COORDS, ROAD_WIDTH, MAX_WANTED_LEVEL } from './config.js';

export function createHud(city) {
  // Suntikkan gaya CSS ringan
  const style = document.createElement('style');
  style.textContent = `
    #hud-root {
      position: fixed;
      inset: 0;
      pointer-events: none;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      color: #f3f6fa;
      user-select: none;
    }
    .hud-panel {
      background: rgba(13, 18, 28, 0.74);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 10px;
      backdrop-filter: blur(6px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
    }
    #hud-brand {
      position: absolute;
      top: 14px;
      left: 16px;
      padding: 8px 14px;
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    #hud-brand .title {
      font-weight: 800;
      font-size: 16px;
      letter-spacing: 0.06em;
      color: #ffcf6b;
    }
    #hud-brand .clock {
      font-size: 13px;
      color: #d0dbe8;
      font-variant-numeric: tabular-nums;
    }
    #hud-mission {
      position: absolute;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      padding: 8px 18px;
      text-align: center;
      min-width: 280px;
    }
    #hud-mission .label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #ffcf6b;
      font-weight: 700;
    }
    #hud-mission .desc {
      font-size: 14px;
      font-weight: 600;
      margin-top: 2px;
    }
    #hud-mission .timer {
      font-size: 13px;
      color: #9ae6b4;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
      font-weight: 700;
    }
    #hud-mission .timer.urgent {
      color: #ff6b6b;
    }
    #hud-stats {
      position: absolute;
      top: 14px;
      right: 16px;
      padding: 10px 15px;
      text-align: right;
      min-width: 165px;
    }
    #hud-money {
      font-size: 22px;
      font-weight: 800;
      color: #63e696;
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
    }
    #hud-stars {
      margin-top: 5px;
      font-size: 20px;
      letter-spacing: 4px;
    }
    #hud-stars .star {
      color: rgba(255, 255, 255, 0.2);
      transition: color 0.15s;
    }
    #hud-stars .star.active {
      color: #ff4b4b;
      text-shadow: 0 0 10px rgba(255, 65, 65, 0.85);
    }
    #hud-escape {
      margin-top: 4px;
      font-size: 11px;
      color: #ffd166;
      min-height: 14px;
      font-variant-numeric: tabular-nums;
    }
    #hud-toast {
      position: absolute;
      top: 94px;
      left: 50%;
      transform: translateX(-50%);
      padding: 8px 18px;
      font-size: 14px;
      font-weight: 700;
      background: rgba(18, 24, 38, 0.88);
      border: 1px solid rgba(255, 207, 107, 0.55);
      border-radius: 999px;
      opacity: 0;
      transition: opacity 0.25s;
      white-space: nowrap;
    }
    #hud-toast.show { opacity: 1; }
    #hud-prompt {
      position: absolute;
      bottom: 92px;
      left: 50%;
      transform: translateX(-50%);
      padding: 7px 15px;
      font-size: 13px;
      font-weight: 700;
      color: #ffdf80;
      opacity: 0;
      transition: opacity 0.15s;
    }
    #hud-prompt.show { opacity: 1; }
    #hud-minimap-wrap {
      position: absolute;
      bottom: 16px;
      left: 16px;
      padding: 6px;
      border-radius: 12px;
    }
    #hud-minimap {
      display: block;
      border-radius: 8px;
      background: #1b2430;
    }
    #hud-drive {
      position: absolute;
      bottom: 16px;
      right: 16px;
      padding: 10px 14px;
      text-align: right;
      min-width: 195px;
    }
    #hud-speed {
      font-size: 26px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      line-height: 1.05;
    }
    #hud-speed span {
      font-size: 12px;
      font-weight: 600;
      color: #a6b7c9;
      margin-left: 3px;
    }
    #hud-mode {
      font-size: 12px;
      color: #ffcf6b;
      font-weight: 600;
      margin-top: 2px;
    }
    #hud-controls {
      margin-top: 8px;
      padding-top: 7px;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      font-size: 11px;
      color: #c2cfde;
      line-height: 1.5;
    }
    #hud-controls kbd {
      background: rgba(255, 255, 255, 0.14);
      padding: 1px 5px;
      border-radius: 4px;
      font-family: inherit;
      font-weight: 700;
      color: #fff;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'hud-root';
  root.innerHTML = `
    <div id="hud-brand" class="hud-panel">
      <div class="title">KOTA SURYA</div>
      <div id="hud-clock" class="clock">12:00 • Siang</div>
    </div>
    <div id="hud-mission" class="hud-panel">
      <div id="hud-m-label" class="label">MISI PENGANTARAN</div>
      <div id="hud-m-desc" class="desc">Ambil Paket di Titik A</div>
      <div id="hud-m-timer" class="timer">Sisa Waktu: 01:30</div>
    </div>
    <div id="hud-stats" class="hud-panel">
      <div id="hud-money">$0</div>
      <div id="hud-stars"></div>
      <div id="hud-escape"></div>
    </div>
    <div id="hud-toast"></div>
    <div id="hud-prompt" class="hud-panel">[E] Masuk Mobil</div>
    <div id="hud-minimap-wrap" class="hud-panel">
      <canvas id="hud-minimap" width="168" height="168"></canvas>
    </div>
    <div id="hud-drive" class="hud-panel">
      <div id="hud-speed">0<span>km/j</span></div>
      <div id="hud-mode">Berjalan Kaki</div>
      <div id="hud-controls">
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Gerak &nbsp; <kbd>E</kbd> Mobil<br>
        <kbd>Spasi</kbd> Rem Tangan &nbsp; <kbd>H</kbd> Klakson &nbsp; <kbd>N</kbd> Suara
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const clockEl = root.querySelector('#hud-clock');
  const mLabelEl = root.querySelector('#hud-m-label');
  const mDescEl = root.querySelector('#hud-m-desc');
  const mTimerEl = root.querySelector('#hud-m-timer');
  const moneyEl = root.querySelector('#hud-money');
  const starsEl = root.querySelector('#hud-stars');
  const escapeEl = root.querySelector('#hud-escape');
  const toastEl = root.querySelector('#hud-toast');
  const promptEl = root.querySelector('#hud-prompt');
  const speedEl = root.querySelector('#hud-speed');
  const modeEl = root.querySelector('#hud-mode');
  const miniCanvas = root.querySelector('#hud-minimap');
  const mCtx = miniCanvas.getContext('2d');

  // Buat 3 elemen bintang buronan
  const starSpans = [];
  for (let i = 0; i < MAX_WANTED_LEVEL; i++) {
    const sp = document.createElement('span');
    sp.className = 'star';
    sp.textContent = '★';
    starsEl.appendChild(sp);
    starSpans.push(sp);
  }

  let toastTimer = 0;
  function showToast(text, duration = 3.2) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    toastTimer = duration;
  }

  function worldToMap(wx, wz) {
    const pad = 8;
    const span = CITY_OUTER_ROAD * 2 + 12;
    const usable = miniCanvas.width - pad * 2;
    const mx = pad + ((wx + span / 2) / span) * usable;
    const my = pad + ((wz + span / 2) / span) * usable;
    return { x: mx, y: my };
  }

  let flashTick = 0;

  function update(dt, state) {
    flashTick += dt;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.remove('show');
    }

    // Jam & fase hari
    clockEl.textContent = `${state.clock.text} • ${state.clock.phase}`;

    // Uang
    moneyEl.textContent = `$${state.mission.money}`;

    // Bintang buronan + timer kabur 30 detik
    const wLevel = state.wantedLevel;
    for (let i = 0; i < starSpans.length; i++) {
      starSpans[i].classList.toggle('active', i < wLevel);
    }
    if (wLevel > 0) {
      if (state.isEvading) {
        escapeEl.textContent = `Menjauh... bebas dlm ${Math.ceil(state.escapeTimer)} dtk`;
      } else {
        escapeEl.textContent = 'Polisi mengejar! Menjauhlah!';
      }
    } else {
      escapeEl.textContent = '';
    }

    // Status misi & waktu
    const m = state.mission;
    if (m.state === 'pickup' && m.target) {
      mLabelEl.textContent = 'MISI: AMBIL PAKET (TITIK A)';
      mLabelEl.style.color = '#ffcf6b';
      mDescEl.textContent = `${m.target.name} • ${m.dist} m`;
    } else if (m.state === 'deliver' && m.target) {
      mLabelEl.textContent = 'MISI: ANTAR PAKET (TITIK B)';
      mLabelEl.style.color = '#5ee896';
      mDescEl.textContent = `${m.target.name} • ${m.dist} m`;
    } else {
      mLabelEl.textContent = 'MISI PENGANTARAN';
      mLabelEl.style.color = '#a8c0d9';
      mDescEl.textContent = 'Menyiapkan misi berikutnya...';
    }

    const sec = Math.ceil(m.timeLeft);
    const mm = Math.floor(sec / 60);
    const ss = sec % 60;
    mTimerEl.textContent = m.state === 'cooldown' ? `Selesai: ${m.completedCount} misi` : `Sisa Waktu: ${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    mTimerEl.classList.toggle('urgent', m.state !== 'cooldown' && sec <= 15);

    // Prompt masuk/keluar mobil
    if (state.canEnterVehicle && !state.player.vehicle) {
      promptEl.textContent = '[E] Masuk Mobil';
      promptEl.classList.add('show');
    } else {
      promptEl.classList.remove('show');
    }

    // Speedometer & mode
    if (state.player.vehicle) {
      const kmh = Math.round(Math.abs(state.player.vehicle.speed) * 3.6);
      speedEl.innerHTML = `${kmh}<span>km/j</span>`;
      modeEl.textContent = state.player.vehicle.isPolice ? 'Mobil Polisi' : 'Mengemudi';
    } else {
      const kmh = state.player.isMoving ? Math.round(state.player.walkSpeed * 3.6) : 0;
      speedEl.innerHTML = `${kmh}<span>km/j</span>`;
      modeEl.textContent = 'Berjalan Kaki';
    }

    // --- Gambar Peta Mini ---
    drawMinimap(state);
  }

  function drawMinimap(state) {
    const w = miniCanvas.width;
    const h = miniCanvas.height;
    mCtx.clearRect(0, 0, w, h);

    // Latar belakang gelap
    mCtx.fillStyle = '#18212b';
    mCtx.fillRect(0, 0, w, h);

    // Skala ukuran
    const span = CITY_OUTER_ROAD * 2 + 12;
    const scale = (w - 16) / span;

    // Blok kota & taman
    for (let i = 0; i < city.blockData.length; i++) {
      const blk = city.blockData[i];
      const topLeft = worldToMap(blk.cx - blk.size / 2, blk.cz - blk.size / 2);
      const sz = blk.size * scale;
      mCtx.fillStyle = blk.isPark ? '#2e6b40' : '#323d4c';
      mCtx.fillRect(topLeft.x, topLeft.y, sz, sz);
    }

    // Garis kisi jalan
    mCtx.fillStyle = '#4e5866';
    const roadPx = Math.max(3, ROAD_WIDTH * scale);
    const startEdge = worldToMap(-CITY_OUTER_ROAD, -CITY_OUTER_ROAD);
    const endEdge = worldToMap(CITY_OUTER_ROAD, CITY_OUTER_ROAD);
    const roadLen = endEdge.x - startEdge.x;

    for (let i = 0; i < ROAD_COORDS.length; i++) {
      const p = worldToMap(ROAD_COORDS[i], ROAD_COORDS[i]);
      mCtx.fillRect(p.x - roadPx / 2, startEdge.y, roadPx, roadLen);
      mCtx.fillRect(startEdge.x, p.y - roadPx / 2, roadLen, roadPx);
    }

    // Titik mobil lalu lintas & parkir
    for (let i = 0; i < state.vehicles.length; i++) {
      const v = state.vehicles[i];
      if (v.isPlayerCar || v.isPolice) continue;
      const p = worldToMap(v.x, v.z);
      mCtx.fillStyle = v.isTraffic ? '#9aa9ba' : '#ffd166';
      mCtx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }

    // Titik mobil polisi berkedip merah-biru
    const policeRed = Math.sin(flashTick * 12) > 0;
    for (let i = 0; i < state.policeCars.length; i++) {
      const v = state.policeCars[i].vehicle;
      if (v.isPlayerCar) continue;
      const p = worldToMap(v.x, v.z);
      mCtx.fillStyle = policeRed ? '#ff3838' : '#388bff';
      mCtx.beginPath();
      mCtx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Target misi (A emas / B hijau) berkedip halus
    if (state.mission.target) {
      const tp = worldToMap(state.mission.target.x, state.mission.target.z);
      const isA = state.mission.state === 'pickup';
      const col = isA ? '#ffbe2e' : '#2be078';
      const pulseR = 5.5 + Math.sin(flashTick * 6) * 1.8;

      mCtx.strokeStyle = col;
      mCtx.lineWidth = 2;
      mCtx.beginPath();
      mCtx.arc(tp.x, tp.y, pulseR, 0, Math.PI * 2);
      mCtx.stroke();

      mCtx.fillStyle = col;
      mCtx.beginPath();
      mCtx.arc(tp.x, tp.y, 3.2, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Panah posisi & arah pemain
    const px = state.player.vehicle ? state.player.vehicle.x : state.player.x;
    const pz = state.player.vehicle ? state.player.vehicle.z : state.player.z;
    const pHeading = state.player.vehicle ? state.player.vehicle.heading : state.player.heading;
    const pp = worldToMap(px, pz);

    mCtx.save();
    mCtx.translate(pp.x, pp.y);
    // heading = 0 adalah Utara (-Y di kanvas), heading positif berputar berlawanan jarum jam -> -heading di kanvas
    mCtx.rotate(-pHeading);
    mCtx.fillStyle = '#ffffff';
    mCtx.strokeStyle = '#0d121c';
    mCtx.lineWidth = 1.4;
    mCtx.beginPath();
    mCtx.moveTo(0, -6.5);
    mCtx.lineTo(4.6, 5.2);
    mCtx.lineTo(0, 2.6);
    mCtx.lineTo(-4.6, 5.2);
    mCtx.closePath();
    mCtx.fill();
    mCtx.stroke();
    mCtx.restore();

    // Label Utara (U) kecil di atas peta mini
    mCtx.fillStyle = 'rgba(255,255,255,0.65)';
    mCtx.font = 'bold 9px system-ui, sans-serif';
    mCtx.fillText('U', w / 2 - 3, 10);
  }

  return {
    update,
    showToast,
  };
}
