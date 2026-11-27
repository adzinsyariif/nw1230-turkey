// main.js — GOBBLE RUN shell: screens, HUD, game loop, event feedback.

import { STAGES, DIFFICULTY, TURKEY, SCORE } from './config.js';
import { attachInput, moveVector, dashHeld, hideHeld, mouseState, wasPressed, endFrame } from './input.js';
import { makeWorld, updateWorld, hurtTurkey, seedRandom } from './world.js';
import { drawWorld } from './render.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const els = {
  hud: document.getElementById('hud'),
  stage: document.getElementById('hud-stage'),
  lives: document.getElementById('hud-lives'),
  score: document.getElementById('hud-score'),
  distance: document.getElementById('hud-distance'),
  corn: document.getElementById('hud-corn'),
  alert: document.getElementById('hud-alert'),
  staminaFill: document.getElementById('hud-stamina-fill'),
  title: document.getElementById('title-screen'),
  end: document.getElementById('end-screen'),
  endTitle: document.getElementById('end-title'),
  endStory: document.getElementById('end-story'),
  endStats: document.getElementById('end-stats'),
  pause: document.getElementById('pause-screen'),
  best: document.getElementById('best-score'),
};

const BEST_KEY = 'gobble-run-best';
let difficultyKey = 'spicy';
let screen = 'title'; // title | play | pause | end
let world = null;
let lives = TURKEY.lives;
let floats = [];
let narrowCooldown = 0;
let lastTime = 0;

function loadBest() {
  try { return Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest(score) {
  try { window.localStorage.setItem(BEST_KEY, String(score)); } catch { /* private mode */ }
}

function showOnly(name) {
  els.title.hidden = name !== 'title';
  els.end.hidden = name !== 'end';
  els.pause.hidden = name !== 'pause';
  els.hud.hidden = !(name === 'play' || name === 'pause');
  screen = name;
}

function addFloat(x, y, text, color) {
  floats.push({ x, y, text, color, ttl: 1.1 });
}

function startRun(stageIndex = 0, keepScore = null) {
  seedRandom((Date.now() % 1000000000) + stageIndex * 7919);
  world = makeWorld(STAGES[stageIndex], stageIndex);
  world.score = keepScore ?? 0;
  world.distanceMeters = 0;
  if (stageIndex === 0) lives = TURKEY.lives;
  floats = [];
  narrowCooldown = 0;
  showOnly('play');
  sfx.unlockAudio();
  sfx.startMusic();
  sfx.gobble();
  updateHud();
}

function endRun(escaped) {
  showOnly('end');
  sfx.stopMusic();
  const best = loadBest();
  const isBest = world.score > best;
  if (isBest) saveBest(world.score);
  els.endTitle.textContent = escaped ? '🎉 ESCAPED!' : '🍗 CAUGHT!';
  els.endStory.textContent = escaped
    ? 'Percy burst through the kitchen door, tail feathers smoking, and vanished into the autumn woods. Thanksgiving dinner is cancelled — the turkey wins!'
    : 'Farmer Hank finally cornered Percy by the oven. The gravy boat is ready, the table is set… but there is always another run before dinner.';
  els.endStats.textContent = `SCORE ${world.score} · DISTANCE ${Math.floor(world.distanceMeters)} m · STAGE ${world.stageIndex + 1}/3${isBest ? ' · NEW BEST!' : ''}`;
  if (escaped) sfx.escapedFanfare(); else sfx.caughtSting();
}

function handleEvents(events) {
  const t = world.turkey;
  for (const event of events) {
    if (event === 'corn') { sfx.cornChime(); addFloat(t.x, t.y - 24, `+${Math.round(SCORE.corn * DIFFICULTY[difficultyKey].scoreMul)} CORN`, '#f2c63d'); }
    else if (event === 'pie') { sfx.pieChime(); lives = Math.min(5, lives + 1); addFloat(t.x, t.y - 24, '+1 LIFE · PIE!', '#ffb3d9'); }
    else if (event === 'spotted') { sfx.spottedSting(); addFloat(world.farmer.x, world.farmer.y - 40, 'SPOTTED!', '#ff5a4d'); }
    else if (event === 'lost') addFloat(world.farmer.x, world.farmer.y - 40, 'lost him…', '#ffe9bd');
    else if (event === 'dash') sfx.gobble();
    else if (event === 'knife-fall') sfx.knifeWhoosh();
    else if (event === 'near-miss') addFloat(t.x, t.y - 24, 'NEAR MISS +25', '#b8ffc4');
    else if (event === 'gate-open') { sfx.gateFanfare(); addFloat(880, 300, 'GATE OPEN!', '#b8ffc4'); }
    else if (event === 'hurt-knife' || event === 'hurt-oven' || event === 'caught-touch') {
      lives -= 1;
      sfx.hitThud();
      addFloat(t.x, t.y - 28, event === 'hurt-oven' ? 'TOO HOT! −1 LIFE' : event === 'hurt-knife' ? 'CLIPPED! −1 LIFE' : 'GRABBED! −1 LIFE', '#ff5a4d');
      hurtTurkey(world);
      if (lives <= 0) { endRun(false); return; }
    } else if (event === 'narrow-escape' && narrowCooldown <= 0) {
      narrowCooldown = 2.5;
      addFloat(t.x, t.y - 24, 'NARROW ESCAPE!', '#ffe9bd');
      sfx.gobble();
    } else if (event === 'stage-clear') {
      world.score += Math.round(SCORE.stageClear * DIFFICULTY[difficultyKey].scoreMul);
      if (world.stageIndex >= STAGES.length - 1) { endRun(true); return; }
      sfx.gateFanfare();
      startRun(world.stageIndex + 1, world.score);
      return;
    }
  }
}

function updateHud() {
  if (!world) return;
  els.stage.textContent = `STAGE ${world.stageIndex + 1}/3 · ${world.stage.name}`;
  els.lives.textContent = '🦃'.repeat(Math.max(0, lives)) || '—';
  els.score.textContent = `SCORE ${world.score}`;
  els.distance.textContent = `${Math.floor(world.distanceMeters)} m`;
  const needed = world.stage.cornNeeded;
  els.corn.textContent = world.cornCollected >= needed ? 'GATE OPEN!' : `CORN ${world.cornCollected}/${needed}`;
  els.staminaFill.style.width = `${Math.round(world.turkey.stamina)}%`;
  const chased = world.farmer.mode === 'chase' || world.farmer.mode === 'corner';
  els.alert.hidden = !chased;
  els.alert.textContent = world.farmer.mode === 'corner' ? 'CORNERED!' : 'SPOTTED!';
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;

  if (wasPressed('KeyM')) sfx.toggleMute();
  if (screen === 'play' && wasPressed('KeyP')) { showOnly('pause'); sfx.stopMusic(); }
  else if (screen === 'pause' && (wasPressed('KeyP') || wasPressed('Enter'))) { showOnly('play'); sfx.startMusic(); }
  if ((screen === 'play' || screen === 'end') && wasPressed('KeyR')) startRun(0);
  if (screen === 'title' && wasPressed('Enter')) startRun(0);

  if (screen === 'play' && world) {
    narrowCooldown -= dt;
    const events = updateWorld(world, {
      move: moveVector(),
      dash: dashHeld(),
      hide: hideHeld(),
      mouse: mouseState(),
    }, DIFFICULTY[difficultyKey], dt);
    handleEvents(events);
    floats = floats.filter((f) => { f.ttl -= dt; f.y -= 26 * dt; return f.ttl > 0; });
    updateHud();
  }

  // Title screen shows stage 1 behind the panel as a living backdrop.
  if (!world) {
    seedRandom(424242);
    world = makeWorld(STAGES[0], 0);
    world.score = 0;
    world.distanceMeters = 0;
  }
  drawWorld(ctx, world, floats);
  endFrame();
}

// --- Wiring ---
attachInput(canvas);
document.querySelectorAll('.diff-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    difficultyKey = btn.dataset.diff;
    document.querySelectorAll('.diff-btn').forEach((b) => b.classList.toggle('selected', b === btn));
    sfx.unlockAudio();
  });
});
document.getElementById('start-btn').addEventListener('click', () => startRun(0));
document.getElementById('restart-btn').addEventListener('click', () => startRun(0));
document.getElementById('menu-btn').addEventListener('click', () => { showOnly('title'); refreshBest(); });
document.getElementById('resume-btn').addEventListener('click', () => { showOnly('play'); sfx.startMusic(); });

function refreshBest() {
  const best = loadBest();
  els.best.textContent = best > 0 ? `★ BEST SCORE: ${best} — beat it, Percy!` : '';
}
refreshBest();
showOnly('title');

// Screenshot/demo scenes: ?scene=title|play|end renders a staged moment of the
// real game (used for the entry screenshots; harmless in normal play).
const scene = new URLSearchParams(window.location.search).get('scene');
if (scene === 'farm') {
  seedRandom(777001);
  startRun(0, 650);
  world.cornCollected = 3;
  world.distanceMeters = 128;
  world.turkey.x = 420; world.turkey.y = 330; world.turkey.facing = -0.3;
  world.farmer.x = 600; world.farmer.y = 250; world.farmer.mode = 'search'; world.farmer.facing = 2.6;
  world.knives.push({ x: 480, y: 420, state: 'warn', timer: 0.8, fallY: 0, spin: 0 });
  addFloat(420, 290, '+150 CORN', '#f2c63d');
  updateHud();
} else if (scene === 'play' || scene === 'end') {
  seedRandom(20261127);
  startRun(2, 1450);
  world.cornCollected = 7;
  world.distanceMeters = 312;
  lives = 2;
  world.turkey.x = 470; world.turkey.y = 380; world.turkey.facing = 0.4; world.turkey.invuln = 30;
  world.farmer.x = 605; world.farmer.y = 352; world.farmer.mode = 'corner'; world.farmer.facing = Math.PI;
  world.knives.push({ x: 540, y: 430, state: 'warn', timer: 0.8, fallY: 0, spin: 0 });
  world.knives.push({ x: 350, y: 300, state: 'fall', timer: 0, fallY: 250, spin: 1.2 });
  addFloat(470, 340, 'SPOTTED!', '#ff5a4d');
  updateHud();
  if (scene === 'end') { world.score = 2875; endRun(true); }
}

requestAnimationFrame(frame);
