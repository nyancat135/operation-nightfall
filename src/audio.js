/* WebAudio gun synth: layered shots (crack + body + thump + tail + action).
   No audio files are loaded, so the game stays small and fast on phones.
   Every gun has fixed parameters and uses the same noise buffer, so the same
   gun always sounds the same. A compressor on the master bus keeps loud shots
   from clipping and keeps them balanced with footsteps and other effects. */
let ctx = null;
let master = null;
let noiseBuf = null;
let muted = false;
let volume = 0.7;
let lastShotKind = null;
let lastShotCount = 0;
let lastReloadKind = null;
let lastReloadCount = 0;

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
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 20;
    comp.ratio.value = 5;
    comp.attack.value = 0.003;
    comp.release.value = 0.18;
    master.connect(comp);
    comp.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 1.5);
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

/* Last requested gun sounds (used by tests and debugging). */
export function getGunSoundState() {
  return { lastShotKind, shotCount: lastShotCount, lastReloadKind, reloadCount: lastReloadCount, hasContext: !!ctx, muted };
}

function noise({ dur = 0.2, freq = 2000, q = 0.8, type = 'lowpass', gain = 0.5, when = 0, sweepTo = null, attack = 0.002, hold = 0 }) {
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
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    if (hold > 0) g.gain.setValueAtTime(Math.max(0.0002, gain), t0 + Math.min(dur * 0.9, attack + hold));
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

function tone({ f0 = 120, f1 = 45, dur = 0.15, gain = 0.5, when = 0, type = 'sine', attack = 0.004 }) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch {
    /* ignore audio errors */
  }
}

/* One gunshot = sharp crack + filtered noise body + low thump + short tail + action clack. */
function shot({ crack = 0, crackF = 4200, body = 0.6, bodyF = 2200, bodyTo = 600, bodyDur = 0.16, thump = 0.55, thumpF = 150, thumpTo = 50, thumpDur = 0.12, tail = 0.1, tailF = 700, tailDur = 0.25, clack = 0, clackF = 1700, clackWhen = 0.03 }, vol) {
  const v = (g) => g * vol;
  if (crack > 0) noise({ dur: 0.03, freq: crackF, q: 0.6, gain: v(crack), type: 'highpass', attack: 0.0008 });
  noise({ dur: bodyDur, freq: bodyF, q: 0.7, gain: v(body), sweepTo: bodyTo, attack: 0.0015, hold: bodyDur * 0.12 });
  tone({ f0: thumpF, f1: thumpTo, dur: thumpDur, gain: v(thump), attack: 0.002 });
  if (tail > 0) noise({ dur: tailDur, freq: tailF, q: 0.5, gain: v(tail), when: 0.035, attack: 0.02, sweepTo: tailF * 0.45 });
  if (clack > 0) {
    noise({ dur: 0.035, freq: clackF, q: 3.2, gain: v(clack), when: clackWhen, type: 'bandpass' });
    noise({ dur: 0.03, freq: clackF * 1.5, q: 4, gain: v(clack * 0.6), when: clackWhen + 0.035, type: 'bandpass' });
  }
}

export function playShot(kind, vol = 1) {
  lastShotKind = kind;
  lastShotCount += 1;
  if (!ctx || muted) return;
  switch (kind) {
    case 'pistol':
      // Short bright pop.
      shot({ crack: 0.5, crackF: 3600, body: 0.5, bodyF: 2400, bodyTo: 800, bodyDur: 0.1, thump: 0.46, thumpF: 250, thumpTo: 90, thumpDur: 0.07, tail: 0.08, tailF: 900, tailDur: 0.18, clack: 0.16, clackF: 2400, clackWhen: 0.025 }, vol);
      break;
    case 'revolver':
      // Heavier pop with a longer low end and a cylinder click.
      shot({ crack: 0.42, crackF: 3800, body: 0.66, bodyF: 1900, bodyTo: 520, bodyDur: 0.2, thump: 0.68, thumpF: 150, thumpTo: 48, thumpDur: 0.15, tail: 0.11, tailF: 750, tailDur: 0.3, clack: 0.14, clackF: 1900, clackWhen: 0.3 }, vol);
      break;
    case 'mp5':
      // Tight, dry rattle.
      shot({ crack: 0.42, crackF: 4400, body: 0.42, bodyF: 2900, bodyTo: 1100, bodyDur: 0.075, thump: 0.34, thumpF: 210, thumpTo: 85, thumpDur: 0.055, tail: 0.05, tailF: 1000, tailDur: 0.12, clack: 0.2, clackF: 1800, clackWhen: 0.02 }, vol);
      break;
    case 'm4':
      // Sharp rifle crack with a tight body.
      shot({ crack: 0.52, crackF: 4600, body: 0.6, bodyF: 2500, bodyTo: 650, bodyDur: 0.14, thump: 0.54, thumpF: 165, thumpTo: 55, thumpDur: 0.11, tail: 0.1, tailF: 800, tailDur: 0.24, clack: 0.16, clackF: 2000, clackWhen: 0.03 }, vol);
      break;
    case 'ak':
      // Deeper, rounder bang.
      shot({ crack: 0.44, crackF: 3600, body: 0.68, bodyF: 1750, bodyTo: 430, bodyDur: 0.2, thump: 0.68, thumpF: 122, thumpTo: 42, thumpDur: 0.16, tail: 0.12, tailF: 650, tailDur: 0.32, clack: 0.18, clackF: 1500, clackWhen: 0.035 }, vol);
      break;
    case 'ak_miku':
      // Hatsune Miku AK-47: a brighter, tighter AK bang with a quick electronic synth chirp.
      shot({ crack: 0.6, crackF: 5400, body: 0.5, bodyF: 3200, bodyTo: 1200, bodyDur: 0.13, thump: 0.42, thumpF: 190, thumpTo: 85, thumpDur: 0.1, tail: 0.12, tailF: 1250, tailDur: 0.24, clack: 0.15, clackF: 3000, clackWhen: 0.03 }, vol);
      tone({ f0: 1480, f1: 740, dur: 0.11, gain: 0.16 * vol, type: 'square', when: 0.012, attack: 0.002 });
      tone({ f0: 2220, f1: 1110, dur: 0.09, gain: 0.1 * vol, type: 'triangle', when: 0.03, attack: 0.002 });
      noise({ dur: 0.08, freq: 4200, q: 4.5, gain: 0.18 * vol, when: 0.02, type: 'bandpass', sweepTo: 2200 });
      break;
    case 'spas':
      // Big boom, then the pump action.
      shot({ crack: 0.4, crackF: 3000, body: 0.84, bodyF: 1150, bodyTo: 220, bodyDur: 0.4, thump: 0.84, thumpF: 96, thumpTo: 30, thumpDur: 0.3, tail: 0.14, tailF: 520, tailDur: 0.45 }, vol);
      noise({ dur: 0.06, freq: 1700, q: 2.4, gain: 0.22 * vol, when: 0.42, type: 'bandpass' });
      noise({ dur: 0.07, freq: 1200, q: 2.2, gain: 0.24 * vol, when: 0.56, type: 'bandpass' });
      break;
    case 'sniper':
      // Heavy crack with a long boom and bolt cycle.
      shot({ crack: 0.66, crackF: 5200, body: 0.84, bodyF: 1450, bodyTo: 300, bodyDur: 0.5, thump: 0.84, thumpF: 82, thumpTo: 24, thumpDur: 0.45, tail: 0.16, tailF: 560, tailDur: 0.7 }, vol);
      noise({ dur: 0.06, freq: 2100, q: 2.6, gain: 0.18 * vol, when: 0.72, type: 'bandpass' });
      noise({ dur: 0.06, freq: 1500, q: 2.6, gain: 0.18 * vol, when: 0.9, type: 'bandpass' });
      break;
    default:
      shot({ crack: 0.45, crackF: 4200, body: 0.58, bodyF: 2300, bodyTo: 650, bodyDur: 0.15, thump: 0.5, thumpF: 150, thumpTo: 50, thumpDur: 0.12, tail: 0.09, tailF: 750, tailDur: 0.22 }, vol);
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
  // Dry fire: firing pin click, then the spring ping.
  noise({ dur: 0.022, freq: 2800, q: 5, gain: 0.3, type: 'bandpass', attack: 0.0008 });
  noise({ dur: 0.03, freq: 1700, q: 4, gain: 0.16, when: 0.02, type: 'bandpass' });
  tone({ f0: 320, f1: 170, dur: 0.03, gain: 0.1, attack: 0.001 });
}

export function playReload(dur = 2, kind = null) {
  lastReloadKind = kind || 'default';
  lastReloadCount += 1;
  if (kind === 'ak_miku') {
    // Miku AK-47 reload: lighter, synth-tinted clicks and rising electronic chirps.
    noise({ dur: 0.03, freq: 3200, q: 5, gain: 0.2, when: 0.1, type: 'bandpass' });
    tone({ f0: 980, f1: 1320, dur: 0.06, gain: 0.08, when: 0.12, type: 'triangle' });
    noise({ dur: 0.1, freq: 2300, q: 2.2, gain: 0.14, when: 0.16, type: 'bandpass', sweepTo: 1200 });
    const inT = Math.max(0.32, dur * 0.55);
    noise({ dur: 0.045, freq: 2100, q: 3, gain: 0.24, when: inT, type: 'bandpass' });
    tone({ f0: 1480, f1: 1960, dur: 0.07, gain: 0.12, when: inT, type: 'triangle' });
    tone({ f0: 185, f1: 95, dur: 0.05, gain: 0.16, when: inT });
    const rackT = Math.max(0.48, dur - 0.3);
    noise({ dur: 0.045, freq: 3600, q: 4, gain: 0.22, when: rackT, type: 'bandpass' });
    noise({ dur: 0.06, freq: 2600, q: 3, gain: 0.24, when: rackT + 0.11, type: 'bandpass' });
    tone({ f0: 1320, f1: 990, dur: 0.09, gain: 0.11, when: rackT + 0.11, type: 'triangle' });
    return;
  }
  // Magazine release, magazine out, magazine in, bolt / slide rack.
  noise({ dur: 0.03, freq: 2400, q: 4, gain: 0.24, when: 0.1, type: 'bandpass' });
  noise({ dur: 0.12, freq: 1500, q: 1.6, gain: 0.16, when: 0.16, type: 'bandpass', sweepTo: 700 });
  const inT = Math.max(0.32, dur * 0.55);
  noise({ dur: 0.05, freq: 1300, q: 2.4, gain: 0.28, when: inT, type: 'bandpass' });
  tone({ f0: 150, f1: 70, dur: 0.06, gain: 0.22, when: inT });
  const rackT = Math.max(0.48, dur - 0.3);
  noise({ dur: 0.05, freq: 2300, q: 3, gain: 0.26, when: rackT, type: 'bandpass' });
  noise({ dur: 0.07, freq: 1600, q: 2.4, gain: 0.28, when: rackT + 0.11, type: 'bandpass' });
  tone({ f0: 190, f1: 90, dur: 0.05, gain: 0.16, when: rackT + 0.11 });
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
