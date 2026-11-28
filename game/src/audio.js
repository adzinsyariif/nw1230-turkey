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
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noise(seconds, gainPeak, when = 0, freq = 1200) {
  if (!ctx || muted) return;
  const start = ctx.currentTime + when;
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

// A turkey gobble: two quick descending warbles.
export function gobble() {
  tone(620, 0.09, 'square', 0.05, 0, 380);
  tone(560, 0.09, 'square', 0.05, 0.1, 340);
  tone(500, 0.13, 'square', 0.045, 0.2, 300);
}

export function dash() { noise(0.16, 0.06, 0, 900); }
export function corn() { tone(880, 0.08, 'sine', 0.07); tone(1318, 0.1, 'sine', 0.05, 0.05); }
export function pie() { [659, 880, 1108].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, i * 0.06)); }
export function spotted() { tone(196, 0.22, 'sawtooth', 0.09, 0, 147); tone(196, 0.22, 'sawtooth', 0.09, 0.24, 147); }
export function lost() { tone(392, 0.15, 'triangle', 0.05, 0, 330); }
export function knifeFall() { tone(1568, 0.18, 'sine', 0.045, 0, 2093); }
export function knifeHit() { noise(0.08, 0.09, 0, 2400); tone(220, 0.12, 'square', 0.06); }
export function hurt() { tone(160, 0.2, 'sawtooth', 0.09, 0, 90); noise(0.12, 0.05, 0, 500); }
export function decoy() { tone(740, 0.07, 'triangle', 0.06); tone(740, 0.07, 'triangle', 0.06, 0.09); }
export function gateOpen() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.08)); }
export function stageClear() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.09)); }
export function caught() { tone(110, 0.5, 'sawtooth', 0.1, 0, 55); noise(0.3, 0.06, 0.05, 300); }
export function escaped() { [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.11)); gobble(); }
export function step() { noise(0.04, 0.018, 0, 700); }
export function click() { tone(660, 0.05, 'sine', 0.05); }

// A tiny banjo-ish loop: plucked notes over a walking bass, autumn-fair style.
const MELODY = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 494, 440];
const BASS = [98, 98, 110, 98, 87, 87, 98, 110];

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const step = musicStep % MELODY.length;
    tone(MELODY[step], 0.16, 'triangle', 0.028);
    if (step % 2 === 0) tone(BASS[(step / 2) % BASS.length], 0.24, 'sine', 0.045);
    musicStep += 1;
  }, 210);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
