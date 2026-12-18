/* Tiny WebAudio synth for weapon sounds. No audio files needed. */
let ctx = null;
let master = null;
let noiseBuf = null;
let muted = false;
let volume = 0.7;

function applyGain() {
  if (master) master.gain.value = muted ? 0 : volume * 0.72;
}

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
    master = ctx.createGain();
    applyGain();
    master.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 1.2);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  applyGain();
  return muted;
}

export function isMuted() {
  return muted;
}

export function setMuted(m) {
  muted = !!m;
  applyGain();
  return muted;
}

export function setVolume(v) {
  volume = Math.max(0, Math.min(1, Number(v) / 100));
  applyGain();
}

export function getVolume() {
  return Math.round(volume * 100);
}

function noise({ dur = 0.2, freq = 2000, q = 0.8, type = 'lowpass', gain = 0.5, when = 0, sweepTo = null, attack = 0.002 }) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t0);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), t0 + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  } catch {
    /* ignore audio errors */
  }
}

function tone({ f0 = 120, f1 = 45, dur = 0.15, gain = 0.5, when = 0, type = 'sine' }) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch {
    /* ignore audio errors */
  }
}

export function playShot(kind, vol = 1) {
  if (!ctx || muted) return;
  const v = (g) => g * vol;
  switch (kind) {
    case 'm4':
      noise({ dur: 0.16, freq: 2600, q: 0.7, gain: v(0.55) });
      noise({ dur: 0.05, freq: 5200, q: 0.6, gain: v(0.3), type: 'highpass' });
      tone({ f0: 150, f1: 48, dur: 0.13, gain: v(0.5) });
      break;
    case 'ak':
      noise({ dur: 0.22, freq: 1700, q: 0.8, gain: v(0.62) });
      noise({ dur: 0.06, freq: 4200, q: 0.6, gain: v(0.28), type: 'highpass' });
      tone({ f0: 115, f1: 38, dur: 0.18, gain: v(0.6) });
      break;
    case 'mp5':
      noise({ dur: 0.11, freq: 3200, q: 0.7, gain: v(0.42) });
      noise({ dur: 0.04, freq: 6000, q: 0.6, gain: v(0.22), type: 'highpass' });
      tone({ f0: 180, f1: 60, dur: 0.09, gain: v(0.35) });
      break;
    case 'spas':
      noise({ dur: 0.38, freq: 1200, q: 0.6, gain: v(0.75) });
      noise({ dur: 0.08, freq: 3600, q: 0.5, gain: v(0.35), type: 'highpass' });
      tone({ f0: 90, f1: 30, dur: 0.3, gain: v(0.7) });
      // pump action
      noise({ dur: 0.05, freq: 1800, q: 2.0, gain: v(0.18), when: 0.42, type: 'bandpass' });
      noise({ dur: 0.06, freq: 1300, q: 2.0, gain: v(0.2), when: 0.56, type: 'bandpass' });
      break;
    case 'sniper':
      noise({ dur: 0.55, freq: 1500, q: 0.5, gain: v(0.8) });
      noise({ dur: 0.1, freq: 4200, q: 0.5, gain: v(0.35), type: 'highpass' });
      tone({ f0: 85, f1: 26, dur: 0.45, gain: v(0.75) });
      noise({ dur: 0.5, freq: 700, q: 0.4, gain: v(0.16), when: 0.12 });
      // bolt cycle
      noise({ dur: 0.05, freq: 2000, q: 2.5, gain: v(0.16), when: 0.72, type: 'bandpass' });
      noise({ dur: 0.05, freq: 1500, q: 2.5, gain: v(0.16), when: 0.9, type: 'bandpass' });
      break;
    case 'pistol':
      noise({ dur: 0.09, freq: 3400, q: 0.8, gain: v(0.46) });
      noise({ dur: 0.035, freq: 6400, q: 0.6, gain: v(0.24), type: 'highpass' });
      tone({ f0: 220, f1: 75, dur: 0.08, gain: v(0.36) });
      break;
    case 'revolver':
      noise({ dur: 0.24, freq: 1900, q: 0.6, gain: v(0.72) });
      noise({ dur: 0.07, freq: 4300, q: 0.5, gain: v(0.32), type: 'highpass' });
      tone({ f0: 105, f1: 34, dur: 0.2, gain: v(0.66) });
      noise({ dur: 0.04, freq: 2600, q: 3, gain: v(0.14), when: 0.3, type: 'bandpass' });
      break;
    default:
      noise({ dur: 0.16, freq: 2400, gain: v(0.5) });
      tone({ f0: 140, f1: 45, dur: 0.12, gain: v(0.45) });
  }
}

export function playFanfare() {
  const notes = [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.38]];
  for (const [f, when] of notes) {
    tone({ f0: f, f1: f * 1.01, dur: 0.26, gain: 0.2, type: 'triangle', when });
    tone({ f0: f * 2, f1: f * 2, dur: 0.2, gain: 0.07, type: 'sine', when });
  }
  noise({ dur: 0.5, freq: 5200, q: 0.6, gain: 0.08, when: 0.38, type: 'highpass' });
}

export function playHurt() {
  tone({ f0: 190, f1: 70, dur: 0.16, gain: 0.32, type: 'sawtooth' });
  noise({ dur: 0.09, freq: 700, q: 1.2, gain: 0.22, type: 'lowpass' });
}

export function playKnife() {
  noise({ dur: 0.16, freq: 900, q: 1.4, gain: 0.28, type: 'bandpass', sweepTo: 3400, attack: 0.03 });
  noise({ dur: 0.07, freq: 2600, q: 1.0, gain: 0.12, type: 'highpass', when: 0.05 });
}

export function playHit() {
  tone({ f0: 1500, f1: 900, dur: 0.07, gain: 0.22, type: 'triangle' });
  noise({ dur: 0.05, freq: 3200, q: 1.5, gain: 0.16, type: 'bandpass' });
}

export function playEmpty() {
  noise({ dur: 0.035, freq: 2400, q: 3.0, gain: 0.22, type: 'bandpass' });
}

export function playReload(dur = 2) {
  noise({ dur: 0.05, freq: 1700, q: 2.5, gain: 0.22, when: 0.12, type: 'bandpass' });
  noise({ dur: 0.07, freq: 1100, q: 2.0, gain: 0.26, when: Math.max(0.3, dur * 0.55), type: 'bandpass' });
  noise({ dur: 0.05, freq: 2200, q: 2.5, gain: 0.24, when: Math.max(0.45, dur - 0.28), type: 'bandpass' });
  noise({ dur: 0.06, freq: 1500, q: 2.0, gain: 0.26, when: Math.max(0.5, dur - 0.12), type: 'bandpass' });
}

export function playDraw() {
  noise({ dur: 0.14, freq: 700, q: 1.2, gain: 0.18, type: 'bandpass', sweepTo: 2200, attack: 0.04 });
  noise({ dur: 0.04, freq: 2000, q: 2.5, gain: 0.16, when: 0.16, type: 'bandpass' });
}

export function playHolster() {
  noise({ dur: 0.12, freq: 1800, q: 1.2, gain: 0.14, type: 'bandpass', sweepTo: 600, attack: 0.03 });
}

export function playMedkitOpen() {
  noise({ dur: 0.06, freq: 1900, q: 3, gain: 0.22, type: 'bandpass' });
  noise({ dur: 0.09, freq: 900, q: 1.5, gain: 0.16, type: 'bandpass', when: 0.09 });
  tone({ f0: 520, f1: 760, dur: 0.09, gain: 0.1, type: 'triangle', when: 0.1 });
}

export function playPillRattle() {
  noise({ dur: 0.05, freq: 3600, q: 4, gain: 0.15, type: 'bandpass' });
  noise({ dur: 0.04, freq: 4200, q: 4, gain: 0.11, type: 'bandpass', when: 0.07 });
}

export function playGulp() {
  tone({ f0: 210, f1: 90, dur: 0.11, gain: 0.2, type: 'sine', when: 0 });
  tone({ f0: 190, f1: 85, dur: 0.11, gain: 0.17, type: 'sine', when: 0.2 });
  tone({ f0: 180, f1: 80, dur: 0.12, gain: 0.15, type: 'sine', when: 0.4 });
}

export function playMedkitClose() {
  noise({ dur: 0.05, freq: 1500, q: 3, gain: 0.18, type: 'bandpass' });
  noise({ dur: 0.04, freq: 2300, q: 3, gain: 0.14, type: 'bandpass', when: 0.07 });
}

export function playDropFall() {
  noise({ dur: 0.9, freq: 420, q: 0.8, gain: 0.11, type: 'lowpass', attack: 0.25, sweepTo: 160 });
}

export function playDropLand() {
  tone({ f0: 95, f1: 38, dur: 0.32, gain: 0.5, type: 'sine' });
  noise({ dur: 0.3, freq: 600, q: 0.7, gain: 0.34, type: 'lowpass', sweepTo: 180 });
  noise({ dur: 0.08, freq: 2600, q: 1.2, gain: 0.18, type: 'bandpass', when: 0.05 });
}

export function playSupplyOpen() {
  noise({ dur: 0.05, freq: 1700, q: 3, gain: 0.24, type: 'bandpass' });
  tone({ f0: 440, f1: 660, dur: 0.12, gain: 0.13, type: 'triangle', when: 0.14 });
  tone({ f0: 660, f1: 990, dur: 0.16, gain: 0.13, type: 'triangle', when: 0.26 });
}

export function playPickup() {
  tone({ f0: 700, f1: 1050, dur: 0.1, gain: 0.1, type: 'triangle' });
  tone({ f0: 1050, f1: 1400, dur: 0.12, gain: 0.09, type: 'triangle', when: 0.09 });
}
