// Procedural sound: every cue is a few WebAudio oscillators, so the game ships no audio
// files and plays offline. Created lazily on the first user gesture; silent in shot mode.
let context = null;

function audio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    return context;
  } catch {
    return null;
  }
}

/** One tone: frequency, seconds from now, length, shape and volume. */
function tone(when, frequency, length, type, volume) {
  const ctx = audio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime + when);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + length + 0.05);
  } catch {
    // Sound is garnish: a failed tone never stops the game.
  }
}

/** Unlock the context on a gesture so later tones are allowed to sound. */
export function unlockAudio() {
  const ctx = audio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function playClick() {
  tone(0, 660, 0.07, 'square', 0.05);
}

export function playPickup() {
  tone(0, 523, 0.12, 'sine', 0.09);
  tone(0.09, 784, 0.18, 'sine', 0.09);
}

export function playUnlock() {
  tone(0, 392, 0.1, 'triangle', 0.1);
  tone(0.1, 523, 0.1, 'triangle', 0.1);
  tone(0.2, 659, 0.22, 'triangle', 0.1);
}

/** The clock strikes seven: seven low bell tones, one a second apart. */
export function playChime() {
  for (let strike = 0; strike < 7; strike += 1) {
    tone(strike * 0.55, 196, 0.9, 'sine', 0.12);
    tone(strike * 0.55, 392, 0.6, 'triangle', 0.05);
  }
}

export function playWin() {
  [523, 659, 784, 1047].forEach((frequency, index) => tone(index * 0.12, frequency, 0.35, 'sine', 0.09));
}

export function playLose() {
  tone(0, 220, 0.5, 'sawtooth', 0.05);
  tone(0.3, 165, 0.9, 'sawtooth', 0.05);
}
