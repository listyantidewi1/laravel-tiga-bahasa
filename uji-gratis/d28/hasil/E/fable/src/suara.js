// Semua suara dibuat dengan Web Audio API (osilator + derau), tanpa berkas suara.
let ac = null;
let master = null;
let bisu = false;
const VOLUME = 0.3;

export function nyalakanSuara() {
  try {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = bisu ? 0 : VOLUME;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
  } catch {
    ac = null;
  }
}

export function gantiBisu() {
  bisu = !bisu;
  if (master) master.gain.value = bisu ? 0 : VOLUME;
  return bisu;
}

function nada(f, mulai, dur, jenis = 'square', vol = 0.25, fAkhir = 0) {
  if (!ac) return;
  try {
    const t0 = ac.currentTime + mulai;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = jenis;
    o.frequency.setValueAtTime(f, t0);
    if (fAkhir) o.frequency.exponentialRampToValueAtTime(fAkhir, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  } catch { /* abaikan */ }
}

function desis(mulai, dur, vol = 0.2, frek = 1500) {
  if (!ac) return;
  try {
    const n = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = frek;
    const g = ac.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(ac.currentTime + mulai);
  } catch { /* abaikan */ }
}

export const bunyi = {
  mulai() {
    nada(392, 0, 0.1, 'triangle', 0.3);
    nada(523, 0.09, 0.1, 'triangle', 0.3);
    nada(784, 0.18, 0.2, 'triangle', 0.3);
  },
  buat(j) {
    // bunyi menuang: desis pendek + nada naik, beda tinggi untuk tiap minuman
    desis(0, 0.16, 0.18, 1800 + j * 500);
    nada(260 + j * 90, 0, 0.14, 'sine', 0.3, 520 + j * 120);
  },
  kosong() {
    nada(180, 0, 0.07, 'square', 0.12);
  },
  berhasil(cepat) {
    nada(660, 0, 0.09, 'triangle', 0.35);
    nada(880, 0.07, 0.09, 'triangle', 0.35);
    nada(1320, 0.14, 0.22, 'triangle', 0.35);
    if (cepat) {
      nada(1760, 0.24, 0.1, 'sine', 0.25);
      nada(2090, 0.31, 0.18, 'sine', 0.25);
    }
  },
  salah() {
    nada(210, 0, 0.38, 'sawtooth', 0.3, 60);
    nada(150, 0.02, 0.38, 'square', 0.18, 45);
    desis(0, 0.25, 0.25, 500);
  },
  naikLevel() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, 0.25 + i * 0.09, 0.16, 'square', 0.2));
    nada(1568, 0.72, 0.4, 'triangle', 0.3);
  },
  tamat() {
    [392, 349, 294, 220, 147].forEach((f, i) => nada(f, i * 0.2, 0.3, 'triangle', 0.32));
  },
};
