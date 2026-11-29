// Synthesised sound effects, all WebAudio, no audio files: a thud for a hit, a
// metallic clink for a block, a whoosh for a jump, a bell for the round, a low
// boom for a KO. Everything is lazy and guarded, so a silent headless render
// (or a browser with no audio) never breaks the game.

let ctx = null;
let muted = false;

/** Create the audio context on first use; null when audio is unavailable. */
function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

/** A short burst of filtered noise, the body of a hit or a block. */
function noiseBurst(ac, when, duration, frequency, gainValue) {
  const length = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = frequency;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainValue, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start(when);
}

/** A plain oscillator tone with a fast decay. */
function tone(ac, when, type, from, to, duration, gainValue) {
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), when + duration);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainValue, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(when);
  osc.stop(when + duration + 0.02);
}

function play(fn) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  fn(ac, ac.currentTime);
}

export const sfx = {
  hit() { play((ac, t) => { noiseBurst(ac, t, 0.09, 900, 0.5); tone(ac, t, 'sine', 180, 60, 0.1, 0.5); }); },
  block() { play((ac, t) => { tone(ac, t, 'square', 1400, 900, 0.06, 0.18); noiseBurst(ac, t, 0.05, 3200, 0.2); }); },
  jump() { play((ac, t) => { tone(ac, t, 'sine', 300, 620, 0.14, 0.12); }); },
  bell() { play((ac, t) => { tone(ac, t, 'sine', 880, 880, 0.5, 0.3); tone(ac, t, 'sine', 1320, 1320, 0.4, 0.15); }); },
  ko() { play((ac, t) => { noiseBurst(ac, t, 0.5, 300, 0.7); tone(ac, t, 'sine', 120, 30, 0.5, 0.7); }); },
  select() { play((ac, t) => { tone(ac, t, 'triangle', 660, 660, 0.07, 0.2); tone(ac, t + 0.07, 'triangle', 990, 990, 0.09, 0.2); }); },
  spirit() { play((ac, t) => { tone(ac, t, 'sawtooth', 900, 220, 0.18, 0.16); }); },
  mute() { muted = true; },
  unmute() { muted = false; },
};
