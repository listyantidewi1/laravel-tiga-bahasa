// Sintesis suara prosedural menggunakan Web Audio API (tanpa berkas suara eksternal).

export function createAudioSystem() {
  let ctx = null;
  let unlocked = false;
  let muted = false;

  // Node mesin mobil kontinu
  let engineOsc1 = null;
  let engineOsc2 = null;
  let engineFilter = null;
  let engineGain = null;

  // Node sirene polisi kontinu
  let sirenOsc = null;
  let sirenGain = null;

  function unlock() {
    if (unlocked) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
      unlocked = true;

      // Setup mesin mobil
      engineOsc1 = ctx.createOscillator();
      engineOsc2 = ctx.createOscillator();
      engineOsc1.type = 'sawtooth';
      engineOsc2.type = 'triangle';
      engineOsc1.frequency.value = 55;
      engineOsc2.frequency.value = 110;

      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 240;

      engineGain = ctx.createGain();
      engineGain.gain.value = 0;

      engineOsc1.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engineOsc1.start();
      engineOsc2.start();

      // Setup sirene polisi
      sirenOsc = ctx.createOscillator();
      sirenOsc.type = 'sawtooth';
      sirenOsc.frequency.value = 660;
      const sirenFilter = ctx.createBiquadFilter();
      sirenFilter.type = 'bandpass';
      sirenFilter.frequency.value = 950;
      sirenFilter.Q.value = 1.6;
      sirenGain = ctx.createGain();
      sirenGain.gain.value = 0;

      sirenOsc.connect(sirenFilter);
      sirenFilter.connect(sirenGain);
      sirenGain.connect(ctx.destination);
      sirenOsc.start();
    } catch {
      // Abaikan jika audio diblokir oleh lingkungan headless
    }
  }

  function update(dt, timeSec, { inCar, speed, throttle, wantedLevel, policeDist }) {
    if (!ctx || !unlocked || muted) {
      if (engineGain && ctx) engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      if (sirenGain && ctx) sirenGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      return;
    }

    const now = ctx.currentTime;
    // Mesin mobil
    if (inCar) {
      const sp = Math.abs(speed);
      const baseFreq = 48 + sp * 3.4 + (throttle > 0 ? 12 : 0);
      engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.06);
      engineOsc2.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.06);
      engineFilter.frequency.setTargetAtTime(220 + sp * 26 + (throttle > 0 ? 180 : 0), now, 0.06);
      engineGain.gain.setTargetAtTime(0.045 + Math.min(0.06, sp * 0.0022), now, 0.08);
    } else {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
    }

    // Sirene polisi (2 nada naik-turun bergantung jarak)
    if (wantedLevel > 0) {
      const wave = Math.sin(timeSec * 5.2);
      const freq = 690 + wave * 240;
      const distFactor = Math.max(0.12, Math.min(1, 1 - (policeDist - 10) / 85));
      sirenOsc.frequency.setTargetAtTime(freq, now, 0.04);
      sirenGain.gain.setTargetAtTime(0.065 * distFactor, now, 0.06);
    } else {
      sirenGain.gain.setTargetAtTime(0, now, 0.08);
    }
  }

  function playHorn() {
    if (!ctx || !unlocked || muted) return;
    const now = ctx.currentTime;
    for (const freq of [370, 466]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = freq;
      f.type = 'lowpass';
      f.frequency.value = 1100;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
      g.gain.setValueAtTime(0.07, now + 0.24);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      o.connect(f);
      f.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.36);
    }
  }

  function playImpact(strength = 1) {
    if (!ctx || !unlocked || muted) return;
    const now = ctx.currentTime;
    const len = 0.16;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.value = Math.min(0.24, 0.08 + strength * 0.08);
    noise.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    noise.start(now);
  }

  function playDoor() {
    if (!ctx || !unlocked || muted) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(160, now);
    o.frequency.exponentialRampToValueAtTime(55, now + 0.09);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.12);
  }

  function playChime(positive = true) {
    if (!ctx || !unlocked || muted) return;
    const now = ctx.currentTime;
    const notes = positive ? [523.25, 659.25, 783.99] : [330, 261.63];
    notes.forEach((n, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = n;
      const t = now + idx * 0.09;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    unlock,
    update,
    playHorn,
    playImpact,
    playDoor,
    playChime,
    toggleMute,
    isMuted: () => muted,
  };
}
