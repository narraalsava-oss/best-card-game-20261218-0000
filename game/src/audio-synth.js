// Tiny WebAudio synth: plucked-string card plays, paper flips, bell wins.
// No audio files, no network — every sound is a few oscillators and a filter.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.06, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  deal() { noiseBurst(0.09, 0.05); },
  flip() { noiseBurst(0.07, 0.04); tone(660, 0.08, 'triangle', 0.05, 880); },
  snap() { tone(220, 0.1, 'triangle', 0.14, 140); noiseBurst(0.05, 0.07); },
  play(chain = 1) { tone(392 * Math.pow(1.059, Math.min(chain, 8)), 0.16, 'triangle', 0.12); },
  hit() { tone(140, 0.14, 'sawtooth', 0.1, 70); noiseBurst(0.08, 0.06); },
  hurt() { tone(196, 0.2, 'sawtooth', 0.1, 98); },
  heal() { tone(523, 0.18, 'sine', 0.09); tone(784, 0.22, 'sine', 0.08, null, 0.08); },
  block() { tone(330, 0.12, 'square', 0.05, 262); },
  coin() { tone(1318, 0.09, 'square', 0.05); tone(1760, 0.14, 'square', 0.05, null, 0.07); },
  error() { tone(160, 0.14, 'square', 0.06, 120); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, null, i * 0.16)); },
  click() { tone(880, 0.05, 'triangle', 0.05); },
};
