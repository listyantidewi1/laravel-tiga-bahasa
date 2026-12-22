// Efek suara orisinal yang dibuat langsung dengan Web Audio API (tanpa berkas suara)
class MesinSuara {
  constructor() {
    this.ctx = null;
    this.aktif = true;
  }

  bukaKunci() {
    if (!this.aktif) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  _nada(frekAwal, frekAkhir, durasi, tipe = 'sine', volume = 0.14, tunda = 0) {
    const ctx = this.bukaKunci();
    if (!ctx) return;
    const mulai = ctx.currentTime + tunda;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tipe;
    osc.frequency.setValueAtTime(frekAwal, mulai);
    if (frekAkhir !== frekAwal) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, frekAkhir), mulai + durasi);
    }
    gain.gain.setValueAtTime(0.0001, mulai);
    gain.gain.linearRampToValueAtTime(volume, mulai + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, mulai + durasi);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(mulai);
    osc.stop(mulai + durasi + 0.03);
  }

  _derauPendek(durasi, frekFilter, volume = 0.06, tunda = 0) {
    const ctx = this.bukaKunci();
    if (!ctx) return;
    const panjang = Math.max(1, Math.floor(ctx.sampleRate * durasi));
    const buffer = ctx.createBuffer(1, panjang, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < panjang; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / panjang);
    }
    const sumber = ctx.createBufferSource();
    sumber.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frekFilter;
    filter.Q.value = 2.0;
    const gain = ctx.createGain();
    const mulai = ctx.currentTime + tunda;
    gain.gain.setValueAtTime(volume, mulai);
    gain.gain.exponentialRampToValueAtTime(0.0001, mulai + durasi);
    sumber.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    sumber.start(mulai);
  }

  mulai() {
    this._nada(392, 392, 0.09, 'triangle', 0.14, 0);
    this._nada(523.25, 523.25, 0.11, 'triangle', 0.14, 0.08);
    this._nada(659.25, 783.99, 0.18, 'triangle', 0.15, 0.17);
  }

  buatMinuman(indeks) {
    // Suara es batu & tuang minuman dengan nada berbeda per jenis
    const nadaDasar = [580, 660, 490][indeks] || 560;
    this._derauPendek(0.08, 1900 + indeks * 260, 0.055, 0);
    this._nada(nadaDasar, nadaDasar * 1.28, 0.09, 'sine', 0.11, 0.02);
    this._nada(nadaDasar * 1.5, nadaDasar * 1.55, 0.06, 'triangle', 0.07, 0.06);
  }

  berhasil(cepat = false) {
    // Denting koin ceria
    this._nada(587.33, 587.33, 0.08, 'triangle', 0.14, 0);
    this._nada(880, 880, 0.15, 'sine', 0.15, 0.065);
    if (cepat) {
      this._nada(1174.66, 1318.5, 0.19, 'sine', 0.14, 0.13);
    }
  }

  salah() {
    // Nada kecewa rendah
    this._nada(220, 155, 0.14, 'sawtooth', 0.1, 0);
    this._nada(175, 110, 0.22, 'sawtooth', 0.1, 0.1);
  }

  kabur() {
    // Pembeli habis kesabaran
    this._nada(320, 210, 0.14, 'square', 0.075, 0);
    this._nada(210, 135, 0.24, 'sawtooth', 0.085, 0.11);
  }

  naikLevel() {
    // Arpeggio ceria naik level
    const nada = [523.25, 659.25, 783.99, 1046.5];
    nada.forEach((f, i) => {
      this._nada(f, f * 1.02, 0.16, 'triangle', 0.13, i * 0.075);
    });
  }

  gameOver() {
    const nada = [392, 349.23, 311.13, 261.63];
    nada.forEach((f, i) => {
      this._nada(f, f * 0.96, 0.24, 'triangle', 0.12, i * 0.12);
    });
  }

  kosong() {
    this._nada(240, 190, 0.06, 'sine', 0.07, 0);
  }
}

export const suara = new MesinSuara();
