// Sistem partikel, koin melompat, uap/es, teks melayang, dan layar bergetar

export class EffectsManager {
  constructor() {
    this.coins = [];
    this.floatingTexts = [];
    this.particles = [];
    this.ambientVapors = [];
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;
    this.redFlash = 0;
    this.levelBanner = null;
  }

  reset() {
    this.coins = [];
    this.floatingTexts = [];
    this.particles = [];
    this.ambientVapors = [];
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;
    this.redFlash = 0;
    this.levelBanner = null;
  }

  triggerShake(magnitude = 12, duration = 0.36) {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeDuration = duration;
    this.shakeTime = duration;
    this.redFlash = 0.45;
  }

  showLevelUp(level) {
    this.levelBanner = {
      text: `LEVEL ${level}!`,
      subtext: 'Pembeli makin ramai & tidak sabaran!',
      timer: 2.3,
      maxTimer: 2.3,
    };
    // Konfeti perayaan kecil
    const colors = ['#facc15', '#34d399', '#fb923c', '#38bdf8', '#f472b6'];
    for (let i = 0; i < 28; i++) {
      const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
      const speed = 180 + Math.random() * 260;
      this.particles.push({
        kind: 'confetti',
        x: 640 + (Math.random() - 0.5) * 280,
        y: 230 + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 6 + Math.random() * 5,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
        life: 1.2 + Math.random() * 0.6,
        maxLife: 1.8,
        gravity: 440,
      });
    }
  }

  spawnCoins(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 45 + (Math.random() - 0.5) * 30;
      this.coins.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 14,
        vx: spread,
        vy: -240 - Math.random() * 140,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: 10 + Math.random() * 6,
        radius: 11 + Math.random() * 2,
        life: 0.95 + Math.random() * 0.25,
        maxLife: 1.2,
      });
    }
  }

  spawnDrinkSplash(x, y, color) {
    // Percikan minuman + serpihan es batu berkilau saat membuat minuman
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const speed = 70 + Math.random() * 110;
      const isIce = i % 3 === 0;
      this.particles.push({
        kind: isIce ? 'ice' : 'drop',
        x: x + (Math.random() - 0.5) * 18,
        y: y - 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isIce ? 6 : 4 + Math.random() * 3,
        color: isIce ? '#e0f2fe' : color,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        gravity: 340,
      });
    }
  }

  spawnAngryPuff(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
      const speed = 50 + Math.random() * 75;
      this.particles.push({
        kind: 'smoke',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 8 + Math.random() * 7,
        color: i % 2 === 0 ? '#ef4444' : '#fca5a5',
        rotation: 0,
        vRot: 0,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        gravity: -40,
      });
    }
  }

  spawnFloatingText(x, y, text, color = '#fef08a', size = 26, subtext = null) {
    this.floatingTexts.push({
      x,
      y,
      text,
      subtext,
      color,
      size,
      vy: -68,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  emitDrinkVapor(x, y, isSteam = false) {
    // Dipanggil pelan-pelan tiap frame saat minuman ada di meja saji
    if (Math.random() > (isSteam ? 0.26 : 0.18)) return;
    this.ambientVapors.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y - (isSteam ? 32 : 16) + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 14,
      vy: isSteam ? -32 - Math.random() * 20 : -14 - Math.random() * 14,
      size: isSteam ? 6 + Math.random() * 5 : 3 + Math.random() * 3,
      isSteam,
      life: isSteam ? 0.95 : 0.75,
      maxLife: isSteam ? 0.95 : 0.75,
      phase: Math.random() * Math.PI * 2,
    });
  }

  getShakeOffset() {
    if (this.shakeTime <= 0 || this.shakeDuration <= 0) {
      return { x: 0, y: 0 };
    }
    const ratio = this.shakeTime / this.shakeDuration;
    const amp = this.shakeMagnitude * ratio;
    return {
      x: (Math.random() * 2 - 1) * amp,
      y: (Math.random() * 2 - 1) * amp * 0.7,
    };
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMagnitude = 0;
    }

    if (this.redFlash > 0) {
      this.redFlash = Math.max(0, this.redFlash - dt * 1.4);
    }

    if (this.levelBanner) {
      this.levelBanner.timer -= dt;
      if (this.levelBanner.timer <= 0) {
        this.levelBanner = null;
      }
    }

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 650 * dt;
      c.spin += c.spinSpeed * dt;
      c.life -= dt;
      if (c.life <= 0) this.coins.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.rotation += p.vRot * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.ambientVapors.length - 1; i >= 0; i--) {
      const v = this.ambientVapors[i];
      v.phase += dt * 4;
      v.x += (v.vx + Math.sin(v.phase) * (v.isSteam ? 14 : 6)) * dt;
      v.y += v.vy * dt;
      v.life -= dt;
      if (v.life <= 0) this.ambientVapors.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.25, dt);
      t.life -= dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }
}
