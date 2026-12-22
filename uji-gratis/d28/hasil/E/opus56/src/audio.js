// Semua bunyi disintesis dengan Web Audio API.
let ac = null, keluar = null, derau = null;
export let bisu = false;
export function gantiBisu() { bisu = !bisu; if (keluar) keluar.gain.value = bisu ? 0 : 0.5; }

// Dipanggil dari penekanan tombol, karena browser melarang audio sebelum ada interaksi.
export function bangunkan() {
  if (!ac) {
    if (!window.AudioContext) return;
    ac = new AudioContext();
    keluar = ac.createGain();
    keluar.gain.value = bisu ? 0 : 0.5;
    keluar.connect(ac.destination);
    derau = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
    const d = derau.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
}

function selubung(mulai, lama, vol) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, mulai);
  g.gain.exponentialRampToValueAtTime(vol, mulai + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, mulai + lama);
  g.connect(keluar);
  return g;
}
function nada(f, tunda, lama, { tipe = 'triangle', vol = 0.35, ke = f } = {}) {
  const t = ac.currentTime + tunda, o = ac.createOscillator();
  o.type = tipe;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(ke, t + lama);
  o.connect(selubung(t, lama, vol));
  o.start(t); o.stop(t + lama + 0.02);
}
function desis(f, lama, vol) {
  const t = ac.currentTime, b = ac.createBufferSource(), fl = ac.createBiquadFilter();
  b.buffer = derau; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t);
  fl.frequency.exponentialRampToValueAtTime(f * 2.2, t + lama);
  b.connect(fl).connect(selubung(t, lama, vol));
  b.start(t); b.stop(t + lama);
}

const BUNYI = {
  mulai() { [392, 523, 659].forEach((f, i) => nada(f, i * 0.08, 0.18)); },
  buat({ jenis }) {
    desis(jenis === 2 ? 500 : 900, 0.26, 0.3);
    if (jenis !== 2) [2300, 2800].forEach((f, i) => nada(f, 0.05 + i * 0.07, 0.07, { tipe: 'sine', vol: 0.12 })); // denting es
  },
  berhasil() { nada(988, 0, 0.09, { tipe: 'square', vol: 0.13 }); nada(1319, 0.08, 0.3, { tipe: 'square', vol: 0.13 }); },
  salah() { nada(210, 0, 0.22, { tipe: 'sawtooth', vol: 0.25, ke: 120 }); nada(150, 0.18, 0.35, { tipe: 'sawtooth', vol: 0.25, ke: 70 }); },
  level() { [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, 0.15 + i * 0.09, 0.25, { vol: 0.3 })); },
  selesai() { [440, 392, 330, 220].forEach((f, i) => nada(f, 0.45 + i * 0.2, 0.32, { vol: 0.32 })); },
};
export function bunyikan(jenis, data) { if (ac && BUNYI[jenis]) BUNYI[jenis](data); }
