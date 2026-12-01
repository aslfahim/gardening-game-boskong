// Moonpetal Nights — all sound is synthesized with WebAudio: soft plucks,
// watery noise, chimes and a night pad. No audio files, no network.
let ctx = null;
let muted = false;
let padNodes = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (padNodes) padNodes.gain.gain.value = m ? 0 : 0.05;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, freq, when = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'sine', 0.12); },
  plant() { tone(392, 0.12, 'triangle', 0.16); tone(523, 0.16, 'triangle', 0.14, 0.07); },
  water() { noise(0.45, 0.22, 1400); tone(220, 0.3, 'sine', 0.05, 0, 160); },
  harvest() { tone(523, 0.14, 'sine', 0.16); tone(659, 0.14, 'sine', 0.16, 0.09); tone(784, 0.22, 'sine', 0.16, 0.18); },
  coin() { tone(988, 0.1, 'square', 0.07); tone(1319, 0.18, 'square', 0.07, 0.08); },
  error() { tone(160, 0.18, 'sawtooth', 0.08, 0, 110); },
  shoo() { noise(0.2, 0.14, 2600); tone(880, 0.12, 'sine', 0.1, 0, 1400); },
  night() { tone(330, 0.5, 'sine', 0.12); tone(415, 0.5, 'sine', 0.1, 0.18); tone(494, 0.7, 'sine', 0.12, 0.36); },
  fullMoon() { tone(523, 0.3, 'sine', 0.14); tone(659, 0.3, 'sine', 0.14, 0.12); tone(784, 0.3, 'sine', 0.14, 0.24); tone(1047, 0.5, 'sine', 0.14, 0.36); },
};

/** A soft two-note night pad that starts on the first user gesture. */
export function startPad() {
  if (muted || padNodes) return;
  const ac = ensure();
  if (!ac) return;
  const g = ac.createGain();
  g.gain.value = 0.05;
  g.connect(ac.destination);
  const oscs = [196, 294, 392].map((f) => {
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.connect(g);
    o.start();
    return o;
  });
  padNodes = { gain: g, oscs };
}
