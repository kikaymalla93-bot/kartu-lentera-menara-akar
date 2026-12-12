// Original WebAudio bleeps: no audio files, everything is synthesized.
// Sound starts on the first user interaction; M toggles mute.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, gain, slideTo, delay) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  card()  { tone(620, 0.12, 'triangle', 0.10, 940); },
  hit()   { tone(190, 0.16, 'sawtooth', 0.13, 70); tone(90, 0.2, 'square', 0.07, 45); },
  block() { tone(340, 0.14, 'triangle', 0.11, 520); tone(680, 0.1, 'sine', 0.06); },
  poison(){ tone(420, 0.25, 'sine', 0.09, 180); },
  hurt()  { tone(260, 0.22, 'sawtooth', 0.12, 110); },
  gold()  { tone(980, 0.09, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, null, 0.08); },
  turn()  { tone(440, 0.1, 'triangle', 0.07, 560); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.13)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.17)); },
  power() { tone(300, 0.4, 'sine', 0.1, 900); tone(600, 0.4, 'triangle', 0.06, 1200, 0.05); },
  click() { tone(760, 0.05, 'triangle', 0.05); },
};
