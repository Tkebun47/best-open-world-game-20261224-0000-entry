// audio.js — original WebAudio synthesis: birdsong and waves by day,
// crickets at night, footsteps, splashes, a puttering bike engine,
// chimes for stars and a warm arpeggio when a lantern catches light.

let ctx = null;
let master = null;
let engineOsc = null;
let engineGain = null;
let ambientTimer = 0;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  // Soft looping surf: filtered noise breathing in and out.
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const surf = ctx.createBufferSource();
  surf.buffer = buf;
  surf.loop = true;
  const surfFilter = ctx.createBiquadFilter();
  surfFilter.type = 'lowpass';
  surfFilter.frequency.value = 520;
  const surfGain = ctx.createGain();
  surfGain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain);
  lfoGain.connect(surfGain.gain);
  surf.connect(surfFilter).connect(surfGain).connect(master);
  surf.start();
  lfo.start();
}

function tone(freq, dur, type, vol, slideTo, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export function sfxStep(run) { noiseBurst(0.07, run ? 0.05 : 0.032, 420 + Math.random() * 220); }
export function sfxSplash() { noiseBurst(0.22, 0.09, 900); noiseBurst(0.3, 0.05, 600, 0.05); }
export function sfxJump() { tone(300, 0.16, 'sine', 0.06, 520); }
export function sfxStar() { tone(1318, 0.22, 'sine', 0.11); tone(1760, 0.3, 'sine', 0.09, null, 0.07); }
export function sfxDiscover() { tone(784, 0.3, 'triangle', 0.11); tone(1046, 0.42, 'triangle', 0.1, null, 0.12); }
export function sfxLantern(litCount) {
  noiseBurst(0.4, 0.08, 1400);
  const base = [523, 587, 659, 784, 880, 1046, 1318][Math.min(6, litCount - 1)] || 523;
  tone(base, 0.7, 'triangle', 0.14);
  tone(base * 1.5, 0.8, 'sine', 0.1, null, 0.12);
  tone(base * 2, 1.1, 'sine', 0.08, null, 0.24);
}
export function sfxWin() {
  [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.65, 'triangle', 0.13, null, i * 0.16));
  noiseBurst(0.8, 0.05, 2400, 0.3);
  noiseBurst(0.9, 0.045, 3000, 0.75);
}
export function sfxTalk() { tone(660, 0.09, 'sine', 0.05, 760); tone(760, 0.1, 'sine', 0.045, 690, 0.1); }
export function sfxMount() { tone(220, 0.14, 'triangle', 0.08, 330); }
export function sfxDeny() { tone(196, 0.18, 'square', 0.035, 165); }

export function setEngine(on, speedRatio) {
  if (!ctx) return;
  if (on && !engineOsc) {
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    engineOsc.connect(filter).connect(engineGain).connect(master);
    engineOsc.start();
  }
  if (engineOsc) {
    const target = on ? 0.028 + speedRatio * 0.05 : 0;
    engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.09);
    engineOsc.frequency.setTargetAtTime(52 + speedRatio * 96, ctx.currentTime, 0.09);
    if (!on && engineGain.gain.value < 0.002) {
      engineOsc.stop();
      engineOsc = null;
      engineGain = null;
    }
  }
}

// Sparse wildlife: birds by day, crickets and an owl at night.
export function updateAmbient(dt, night) {
  if (!ctx) return;
  ambientTimer -= dt;
  if (ambientTimer > 0) return;
  ambientTimer = 1.6 + Math.random() * 3.4;
  if (night < 0.45) {
    const base = 2100 + Math.random() * 1400;
    const chirps = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < chirps; i++) {
      tone(base + Math.random() * 500, 0.09, 'sine', 0.022, base * 1.25, i * 0.14);
    }
  } else {
    for (let i = 0; i < 5; i++) tone(4300 + Math.random() * 500, 0.05, 'sine', 0.012, null, i * 0.09);
    if (Math.random() < 0.22) { tone(392, 0.34, 'sine', 0.035); tone(330, 0.44, 'sine', 0.032, null, 0.42); }
  }
}
