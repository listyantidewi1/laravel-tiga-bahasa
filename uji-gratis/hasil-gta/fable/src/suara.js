// Suara: semuanya disintesis dengan Web Audio API (mesin, klakson, sirene, benturan, denting).
let ac, master, mesin, saring, gMesin, gSirene, derau;

export function mulaiSuara() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
  // Mesin: dua gelombang gergaji lewat tapis lolos-rendah
  saring = ac.createBiquadFilter(); saring.type = 'lowpass'; saring.frequency.value = 300;
  gMesin = ac.createGain(); gMesin.gain.value = 0; saring.connect(gMesin).connect(master);
  mesin = [1, 1.51].map((k) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 45 * k; o.connect(saring); o.start(); return [o, k]; });
  // Sirene: gelombang kotak yang frekuensinya diayun LFO
  const s = ac.createOscillator(), lfo = ac.createOscillator(), gl = ac.createGain(), ts = ac.createBiquadFilter();
  s.type = 'square'; s.frequency.value = 780; lfo.frequency.value = 0.8; gl.gain.value = 190; lfo.connect(gl).connect(s.frequency);
  ts.type = 'lowpass'; ts.frequency.value = 1700; gSirene = ac.createGain(); gSirene.gain.value = 0;
  s.connect(ts).connect(gSirene).connect(master); s.start(); lfo.start();
  // Derau putih untuk benturan
  derau = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

export function suaraMesin(aktif, laju, gas) {
  if (!ac) return; const t = ac.currentTime, f = 42 + Math.abs(laju) * 5.5 + (gas ? 10 : 0);
  for (const [o, k] of mesin) o.frequency.setTargetAtTime(f * k, t, 0.08);
  saring.frequency.setTargetAtTime(260 + Math.abs(laju) * 45 + (gas ? 450 : 0), t, 0.1);
  gMesin.gain.setTargetAtTime(aktif ? 0.09 + (gas ? 0.07 : 0) : 0, t, 0.12);
}
export function suaraSirene(vol) { if (ac) gSirene.gain.setTargetAtTime(vol * 0.1, ac.currentTime, 0.2); }

function bunyi(tipe, f, lama, vol, f2) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = tipe; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + lama);
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + lama * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + lama);
  o.connect(g).connect(master); o.start(t); o.stop(t + lama + 0.05);
}
export function klakson(vol = 1, nada = 1) { bunyi('square', 410 * nada, 0.4, 0.11 * vol); bunyi('square', 515 * nada, 0.4, 0.11 * vol); }
export function denting(naik = true) { [0, 1, 2].forEach((i) => setTimeout(() => bunyi('sine', naik ? 660 * 1.26 ** i : 440 / 1.2 ** i, 0.3, 0.25), i * 120)); }
export function benturan(vol) {
  if (!ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
  s.buffer = derau; f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(Math.min(1, vol) * 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  s.connect(f).connect(g).connect(master); s.start(t);
  bunyi('sine', 110, 0.2, Math.min(1, vol) * 0.5, 40);
}
