// Sintesis efek suara prosedural menggunakan Web Audio API (tanpa berkas suara)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Abaikan jika browser tidak mendukung audio
    }
  }

  _ready() {
    if (!this.enabled || !this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx.state === 'running';
  }

  _tone(freq, startOffset, duration, type = 'sine', volume = 0.14, slideTo = null) {
    if (!this._ready()) return;
    try {
      const now = this.ctx.currentTime + startOffset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Abaikan kesalahan audio
    }
  }

  _noise(startOffset, duration, volume = 0.05, filterFreq = 1800) {
    if (!this._ready()) return;
    try {
      const now = this.ctx.currentTime + startOffset;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(1.5, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch {
      // Abaikan kesalahan audio
    }
  }

  playStart() {
    this.unlock();
    // Lonceng warung ceria
    this._tone(523.25, 0, 0.12, 'triangle', 0.15);
    this._tone(659.25, 0.09, 0.12, 'triangle', 0.15);
    this._tone(783.99, 0.18, 0.22, 'triangle', 0.16);
  }

  playMakeDrink(drinkKey) {
    this.unlock();
    // Suara tuang + denting es batu (pitch berbeda tiap minuman)
    const baseFreq = drinkKey === 1 ? 740 : drinkKey === 2 ? 860 : 620;
    this._noise(0, 0.09, 0.045, 2200);
    this._tone(baseFreq, 0.02, 0.08, 'sine', 0.1, baseFreq * 1.25);
    this._tone(baseFreq * 1.4, 0.07, 0.09, 'triangle', 0.08);
  }

  playSuccess(isFast = false) {
    this.unlock();
    // Bunyi koin / kasir berhasil
    this._tone(783.99, 0, 0.09, 'triangle', 0.16);
    this._tone(1046.5, 0.07, 0.16, 'triangle', 0.17);
    if (isFast) {
      this._tone(1318.5, 0.14, 0.18, 'sine', 0.14);
      this._tone(1567.98, 0.21, 0.22, 'sine', 0.12);
    }
  }

  playError() {
    this.unlock();
    // Bunyi gagal / pembeli marah
    this._tone(210, 0, 0.15, 'sawtooth', 0.11, 155);
    this._tone(155, 0.12, 0.22, 'sawtooth', 0.11, 105);
  }

  playEmptyServe() {
    this.unlock();
    // Ketukan lembut saat lupa buat minuman
    this._tone(320, 0, 0.08, 'sine', 0.09, 250);
  }

  playLevelUp() {
    this.unlock();
    // Fanfare naik level
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone(n, idx * 0.085, idx === notes.length - 1 ? 0.34 : 0.12, 'triangle', 0.16);
    });
    this._tone(1318.5, 0.28, 0.32, 'sine', 0.1);
  }

  playGameOver() {
    this.unlock();
    // Melodi turun penutup warung
    this._tone(392.0, 0, 0.2, 'triangle', 0.14, 370);
    this._tone(349.23, 0.2, 0.2, 'triangle', 0.14, 330);
    this._tone(311.13, 0.4, 0.24, 'triangle', 0.14, 290);
    this._tone(261.63, 0.65, 0.45, 'sawtooth', 0.09, 220);
  }
}

export const sound = new SoundEngine();
