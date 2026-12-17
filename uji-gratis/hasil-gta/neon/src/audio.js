// Sintesis suara 100% prosedural dengan Web Audio API (tanpa berkas suara):
// mesin mobil dinamis, klakson dua nada, sirene polisi, langkah kaki, benturan, dan lonceng misi.
import { clamp } from './config.js';

export function createAudioSystem() {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let ready = false;

  // Node mesin kontinu
  let engineOsc1 = null;
  let engineOsc2 = null;
  let engineFilter = null;
  let engineGain = null;

  // Node sirene polisi kontinu
  let sirenOsc = null;
  let sirenGain = null;
  let sirenPhase = 0;

  // Node klakson pemain
  let hornOsc1 = null;
  let hornOsc2 = null;
  let hornGain = null;
  let hornActive = false;

  function init() {
    if (ready) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.32;
      masterGain.connect(ctx.destination);

      // --- 1. Mesin Mobil (2 osilator berlapis + filter lowpass hangat) ---
      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 220;
      engineFilter.Q.value = 2.2;

      engineGain = ctx.createGain();
      engineGain.gain.value = 0.0001;

      engineOsc1 = ctx.createOscillator();
      engineOsc1.type = 'sawtooth';
      engineOsc1.frequency.value = 52;

      engineOsc2 = ctx.createOscillator();
      engineOsc2.type = 'triangle';
      engineOsc2.frequency.value = 104;

      engineOsc1.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(masterGain);
      engineOsc1.start();
      engineOsc2.start();

      // --- 2. Sirene Polisi (sweeping wail 580Hz <-> 1120Hz) ---
      const sirenFilter = ctx.createBiquadFilter();
      sirenFilter.type = 'bandpass';
      sirenFilter.frequency.value = 900;
      sirenFilter.Q.value = 1.4;

      sirenGain = ctx.createGain();
      sirenGain.gain.value = 0.0001;

      sirenOsc = ctx.createOscillator();
      sirenOsc.type = 'sawtooth';
      sirenOsc.frequency.value = 650;
      sirenOsc.connect(sirenFilter);
      sirenFilter.connect(sirenGain);
      sirenGain.connect(masterGain);
      sirenOsc.start();

      // --- 3. Klakson Mobil (dua nada harmonis 370Hz + 466Hz) ---
      const hornFilter = ctx.createBiquadFilter();
      hornFilter.type = 'bandpass';
      hornFilter.frequency.value = 750;
      hornFilter.Q.value = 1.6;

      hornGain = ctx.createGain();
      hornGain.gain.value = 0.0001;

      hornOsc1 = ctx.createOscillator();
      hornOsc1.type = 'sawtooth';
      hornOsc1.frequency.value = 370;

      hornOsc2 = ctx.createOscillator();
      hornOsc2.type = 'sawtooth';
      hornOsc2.frequency.value = 466;

      hornOsc1.connect(hornFilter);
      hornOsc2.connect(hornFilter);
      hornFilter.connect(hornGain);
      hornGain.connect(masterGain);
      hornOsc1.start();
      hornOsc2.start();

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      ready = true;
    } catch {
      ready = false;
    }
  }

  function update(dt, { inVehicle, speed, throttle, hornPressed, policeDist, wantedLevel }) {
    if (!ready || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // 1. Suara mesin menyesuaikan RPM/kecepatan
    if (inVehicle) {
      const spdNorm = clamp(Math.abs(speed) / 31, 0, 1);
      // Simulasi perpindahan gigi halus agar terdengar seperti mesin sungguhan
      const gearBand = (spdNorm * 3.4) % 1;
      const baseHz = 44 + spdNorm * 78 + gearBand * 24 + (throttle ? 10 : 0);
      engineOsc1.frequency.setTargetAtTime(baseHz, now, 0.05);
      engineOsc2.frequency.setTargetAtTime(baseHz * 1.98, now, 0.05);
      engineFilter.frequency.setTargetAtTime(190 + spdNorm * 680 + (throttle ? 160 : 0), now, 0.06);
      engineGain.gain.setTargetAtTime(0.14 + spdNorm * 0.14 + (throttle ? 0.04 : 0), now, 0.06);
    } else {
      engineGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }

    // 2. Klakson pemain (tombol H saat di mobil)
    const shouldHorn = Boolean(inVehicle && hornPressed);
    if (shouldHorn !== hornActive) {
      hornActive = shouldHorn;
      hornGain.gain.setTargetAtTime(shouldHorn ? 0.24 : 0.0001, now, 0.025);
    }

    // 3. Sirene polisi berdasarkan jarak polisi terdekat
    if (wantedLevel > 0 && Number.isFinite(policeDist) && policeDist < 110) {
      sirenPhase += dt * (wantedLevel >= 3 ? 4.4 : 3.2);
      const sweep = 0.5 - 0.5 * Math.cos(sirenPhase);
      const freq = 580 + sweep * 560;
      const proximity = clamp(1 - policeDist / 105, 0.06, 1);
      sirenOsc.frequency.setTargetAtTime(freq, now, 0.03);
      sirenGain.gain.setTargetAtTime(proximity * 0.2, now, 0.08);
    } else {
      sirenGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', vol = 0.2) {
    if (!ready || !ctx || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {}
  }

  function playTrafficHonk(volume = 0.3) {
    if (!ready || !ctx || ctx.state !== 'running') return;
    playTone(340, 340, 0.22, 'sawtooth', 0.11 * volume);
    playTone(430, 430, 0.22, 'sawtooth', 0.11 * volume);
  }

  function playCrash(intensity = 0.5) {
    const v = clamp(intensity, 0.15, 1);
    playTone(130, 36, 0.22, 'triangle', 0.34 * v);
    playTone(85, 28, 0.18, 'sawtooth', 0.16 * v);
  }

  function playDoor() {
    playTone(170, 95, 0.09, 'triangle', 0.18);
  }

  function playFootstep() {
    playTone(115, 65, 0.045, 'triangle', 0.06);
  }

  function playPickup() {
    playTone(523, 523, 0.12, 'triangle', 0.22);
    setTimeout(() => playTone(659, 659, 0.18, 'triangle', 0.22), 95);
  }

  function playMissionComplete() {
    playTone(523, 523, 0.12, 'triangle', 0.24);
    setTimeout(() => playTone(659, 659, 0.12, 'triangle', 0.24), 100);
    setTimeout(() => playTone(784, 784, 0.25, 'triangle', 0.26), 200);
  }

  function playWantedAlert() {
    playTone(620, 880, 0.14, 'square', 0.12);
    setTimeout(() => playTone(880, 620, 0.18, 'square', 0.12), 140);
  }

  function toggleMute() {
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.32, ctx.currentTime, 0.03);
    }
    return muted;
  }

  return {
    init,
    update,
    playTrafficHonk,
    playCrash,
    playDoor,
    playFootstep,
    playPickup,
    playMissionComplete,
    playWantedAlert,
    toggleMute,
    isMuted: () => muted,
  };
}
