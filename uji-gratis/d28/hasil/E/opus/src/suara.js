// Semua suara dibuat langsung dengan Web Audio API (tanpa berkas suara).
let ac = null;
let master = null;

export function aktifkanSuara() {
  if (!ac) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.6;
      master.connect(ac.destination);
    } catch {
      ac = null;
      return;
    }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}

function nada(frek, mulai, durasi, tipe = 'sine', vol = 0.2, frekAkhir = null) {
  if (!ac) return;
  const t = ac.currentTime + mulai;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = tipe;
  o.frequency.setValueAtTime(frek, t);
  if (frekAkhir) o.frequency.exponentialRampToValueAtTime(frekAkhir, t + durasi);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durasi);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + durasi + 0.05);
}

function desis(mulai, durasi, vol = 0.15, frek = 1200) {
  if (!ac) return;
  const t = ac.currentTime + mulai;
  const n = Math.floor(ac.sampleRate * durasi);
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(frek, t);
  f.frequency.linearRampToValueAtTime(frek * 1.8, t + durasi);
  f.Q.value = 1.2;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durasi);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + durasi + 0.05);
}

export const suara = {
  tuang(jenis) {
    desis(0, 0.3, 0.12, 700 + jenis * 250);
    nada(300 + jenis * 60, 0, 0.08, 'triangle', 0.08, 500 + jenis * 60);
    if (jenis < 2) { nada(2400, 0.18, 0.05, 'sine', 0.05); nada(2900, 0.25, 0.05, 'sine', 0.04); }
  },
  berhasil() {
    nada(660, 0, 0.12, 'square', 0.08);
    nada(880, 0.09, 0.12, 'square', 0.08);
    nada(1320, 0.18, 0.3, 'triangle', 0.14);
  },
  koin() {
    nada(1568, 0, 0.08, 'square', 0.05);
    nada(2093, 0.07, 0.22, 'square', 0.05);
  },
  salah() {
    nada(220, 0, 0.4, 'sawtooth', 0.14, 90);
    nada(165, 0.04, 0.4, 'square', 0.08, 70);
  },
  naikLevel() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, i * 0.08, 0.22, 'triangle', 0.13));
    nada(1047, 0.42, 0.45, 'square', 0.05);
  },
  mulai() {
    [392, 523, 659].forEach((f, i) => nada(f, i * 0.07, 0.15, 'triangle', 0.12));
  },
  gameOver() {
    [523, 440, 349, 262].forEach((f, i) => nada(f, i * 0.18, 0.3, 'triangle', 0.13));
    nada(130, 0.72, 0.6, 'sawtooth', 0.06, 80);
  },
  tolak() {
    nada(300, 0, 0.07, 'square', 0.05);
    nada(250, 0.07, 0.09, 'square', 0.05);
  },
};
