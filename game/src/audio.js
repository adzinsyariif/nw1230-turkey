// audio.js — all sound is synthesized with WebAudio: no files, no network.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  ctx = new AudioCtor();
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, seconds, type, gainPeak, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

export function gobble() {
  tone(620, 0.09, 'square', 0.05, 0, 380);
  tone(700, 0.08, 'square', 0.045, 0.1, 420);
  tone(760, 0.12, 'square', 0.05, 0.2, 300);
}
export function cornChime() { tone(880, 0.1, 'triangle', 0.06); tone(1318, 0.14, 'triangle', 0.05, 0.07); }
export function pieChime() { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.12, 'triangle', 0.055, i * 0.07)); }
export function spottedSting() { tone(220, 0.16, 'sawtooth', 0.07, 0, 440); tone(233, 0.2, 'sawtooth', 0.06, 0.05, 466); }
export function hitThud() { tone(140, 0.22, 'sine', 0.12, 0, 55); tone(90, 0.3, 'triangle', 0.08, 0.02, 40); }
export function knifeWhoosh() { tone(1500, 0.16, 'sawtooth', 0.025, 0, 300); }
export function gateFanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, i * 0.09)); }
export function caughtSting() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.24, 'sawtooth', 0.05, i * 0.16)); }
export function escapedFanfare() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.11)); }

// A lazy banjo-ish loop: pentatonic plucks, cheerful until the farmer spots you.
const MELODY = [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 523, 440, 392, 330];
export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = window.setInterval(() => {
    if (muted) return;
    const note = MELODY[musicStep % MELODY.length];
    tone(note, 0.22, 'triangle', 0.028);
    if (musicStep % 4 === 0) tone(note / 2, 0.4, 'sine', 0.03);
    musicStep += 1;
  }, 240);
}
export function stopMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = null;
}
