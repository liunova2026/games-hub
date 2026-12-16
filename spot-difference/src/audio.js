// All sound is synthesised with WebAudio: no audio files, no network.
TL.audio = (() => {
let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type = 'sine', volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

function setMuted(value) { muted = value; }
function isMuted() { return muted; }

function playFound(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
  tone(base, 0, 0.28, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.15);
  tone(base * 2, 0.14, 0.4, 'triangle', 0.1);
}

function playWrong() {
  tone(196, 0, 0.22, 'square', 0.06);
  tone(147, 0.09, 0.3, 'square', 0.06);
}

function playHint() {
  tone(1175, 0, 0.3, 'sine', 0.1);
  tone(1568, 0.1, 0.36, 'sine', 0.09);
  tone(2093, 0.2, 0.42, 'sine', 0.07);
}

function playClick() {
  tone(880, 0, 0.09, 'triangle', 0.07);
}

function playTick() {
  tone(1046, 0, 0.07, 'sine', 0.08);
}

function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.15));
  tone(1568, 0.72, 0.9, 'sine', 0.13);
}

function playLose() {
  [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.12));
}

return { setMuted, isMuted, playFound, playWrong, playHint, playClick, playTick, playWin, playLose };
})();
