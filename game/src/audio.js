// Tiny synthesized sound: clicks with weight, a lock clunk, rain under it all.
// No audio files, no network — WebAudio oscillators and filtered noise only.

let ctx = null;
let rainGain = null;
export let muted = false;

export function toggleMute() {
  muted = !muted;
  if (rainGain) rainGain.gain.value = muted ? 0 : 0.035;
  return muted;
}

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // Rain: looped brown-ish noise through a lowpass, kept very quiet.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = muted ? 0 : 0.035;
  src.connect(filter).connect(rainGain).connect(ctx.destination);
  src.start();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function thock(freq = 140, gain = 0.2) {
  tone(freq, 0.09, 'triangle', gain, 0, freq * 0.55);
  tone(freq * 2.7, 0.04, 'square', gain * 0.25);
}

// Thunder: a low filtered noise rumble. Only if audio already started
// (a user gesture happened) so the storm never forces an AudioContext.
function thunder() {
  if (!ctx || muted || ctx.state !== 'running') return;
  const dur = 2.6;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.03 * white) / 1.03;
    const env = Math.min(1, i / (ctx.sampleRate * 0.08)) * Math.pow(1 - i / len, 1.6);
    data[i] = last * 3.4 * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + dur);
  const g = ctx.createGain();
  g.gain.value = 0.5;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
  tone(48, 1.8, 'sine', 0.10, 0.05, 34);
}

export function play(cue) {
  if (muted) return;
  switch (cue) {
    case 'switch': thock(320, 0.14); tone(1400, 0.03, 'square', 0.05, 0.02); break;
    case 'thunder': thunder(); break;
    case 'pickup': tone(660, 0.1, 'sine', 0.1); tone(990, 0.14, 'sine', 0.1, 0.07); break;
    case 'unlock': thock(110, 0.28); tone(523, 0.16, 'triangle', 0.12, 0.1); tone(784, 0.22, 'triangle', 0.12, 0.2); break;
    case 'deny': tone(160, 0.16, 'sawtooth', 0.06, 0, 120); break;
    case 'dial': tone(1200, 0.03, 'square', 0.05); break;
    case 'key': tone(880, 0.05, 'square', 0.06); break;
    case 'win': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, i * 0.14)); break;
    default: thock(190, 0.1);
  }
}
