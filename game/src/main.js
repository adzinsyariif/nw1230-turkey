// main.js — GOBBLE RUN shell: screens, HUD, game loop, event feedback, and
// deterministic ?shot= staging so the maker's screenshots are real frames.

import { STAGES, DIFFICULTY, TURKEY, SCORE } from './config.js';
import { attachInput, moveVector, dashHeld, hideHeld, mouseState, wasPressed, endFrame } from './input.js';
import { makeWorld, updateWorld, hurtTurkey, seedRandom, burst } from './world.js';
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
  decoy: document.getElementById('hud-decoy'),
  title: document.getElementById('title-screen'),
  end: document.getElementById('end-screen'),
  endTitle: document.getElementById('end-title'),
  endText: document.getElementById('end-text'),
  endStats: document.getElementById('end-stats'),
  banner: document.getElementById('stage-banner'),
};

const BEST_KEY = 'gobble-run-best';
let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);

const game = {
  screen: 'title',
  difficultyKey: 'spicy',
  stageIndex: 0,
  world: null,
  lives: TURKEY.lives,
  totalScore: 0,
  totalDistance: 0,
  paused: false,
  bannerTimer: 0,
  lastStepAt: 0,
};

function difficulty() { return DIFFICULTY[game.difficultyKey]; }

function startStage(index, keepScore) {
  game.stageIndex = index;
  seedRandom(20261128 + index * 977);
  game.world = makeWorld(STAGES[index], index);
  if (keepScore) {
    game.world.score = game.totalScore;
    game.world.distanceMeters = game.totalDistance;
  }
  game.bannerTimer = 1.6;
  els.banner.textContent = `STAGE ${index + 1} · ${STAGES[index].name}`;
  els.banner.classList.add('show');
}

function startRun() {
  game.lives = TURKEY.lives;
  game.totalScore = 0;
  game.totalDistance = 0;
  game.paused = false;
  startStage(0, false);
  game.screen = 'run';
  els.title.classList.add('hidden');
  els.end.classList.add('hidden');
  els.hud.classList.remove('hidden');
  sfx.unlockAudio();
  sfx.startMusic();
  sfx.gobble();
}

function endRun(escaped) {
  game.screen = 'end';
  game.totalScore = game.world.score;
  game.totalDistance = Math.floor(game.world.distanceMeters);
  const isBest = game.totalScore > bestScore;
  if (isBest) {
    bestScore = game.totalScore;
    localStorage.setItem(BEST_KEY, String(bestScore));
  }
  els.endTitle.textContent = escaped ? '🎉 ESCAPED!' : '🍗 CAUGHT!';
  els.endText.textContent = escaped
    ? 'Percy burst through the kitchen door, tail feathers smoking, and vanished into the autumn woods. Thanksgiving dinner is cancelled — the turkey wins!'
    : 'Farmer Hank finally netted Percy. The oven preheats at 350°… but turkeys are slippery. Run it back!';
  els.endStats.textContent = `SCORE ${game.totalScore} · DISTANCE ${game.totalDistance} m · STAGE ${game.stageIndex + 1}/3${isBest ? ' · NEW BEST!' : ` · BEST ${bestScore}`}`;
  els.end.classList.remove('hidden');
  els.hud.classList.add('hidden');
  sfx.stopMusic();
  if (escaped) {
    sfx.escaped();
    for (let i = 0; i < 5; i += 1) burst(game.world, 200 + i * 140, 120, 'confetti', 22);
  } else {
    sfx.caught();
  }
}

function handleEvents(events) {
  for (const ev of events) {
    if (ev === 'dash') sfx.dash();
    else if (ev === 'corn') sfx.corn();
    else if (ev === 'pie') sfx.pie();
    else if (ev === 'spotted') sfx.spotted();
    else if (ev === 'lost') sfx.lost();
    else if (ev === 'knife-fall') sfx.knifeFall();
    else if (ev === 'decoy') sfx.decoy();
    else if (ev === 'decoy-fooled') sfx.gobble();
    else if (ev === 'gate-open') sfx.gateOpen();
    else if (ev === 'hurt-knife') { sfx.knifeHit(); loseLife('knife'); }
    else if (ev === 'hurt-oven') loseLife('oven');
    else if (ev === 'caught-touch') loseLife('caught');
    else if (ev === 'stage-clear') {
      sfx.stageClear();
      game.world.score += Math.round(SCORE.stageClear * difficulty().scoreMul);
      game.totalScore = game.world.score;
      game.totalDistance = Math.floor(game.world.distanceMeters);
      if (game.stageIndex >= STAGES.length - 1) endRun(true);
      else startStage(game.stageIndex + 1, true);
    }
  }
}

function loseLife() {
  if (game.screen !== 'run') return;
  game.lives -= 1;
  sfx.hurt();
  hurtTurkey(game.world);
  if (game.lives <= 0) endRun(false);
}

function updateHud() {
  const w = game.world;
  if (!w) return;
  els.stage.textContent = `STAGE ${game.stageIndex + 1}/3 · ${w.stage.name}`;
  els.lives.textContent = '🦃'.repeat(Math.max(0, game.lives));
  els.score.textContent = `SCORE ${w.score}`;
  els.distance.textContent = `${Math.floor(w.distanceMeters)} m`;
  els.corn.textContent = `CORN ${Math.min(w.cornCollected, w.stage.cornNeeded)}/${w.stage.cornNeeded}`;
  els.decoy.textContent = w.decoysLeft > 0 ? '🪶 DECOY [Q]' : '🪶 —';
  els.decoy.classList.toggle('spent', w.decoysLeft <= 0);
  els.staminaFill.style.width = `${w.turkey.stamina}%`;
  const mode = w.farmer.mode;
  if (w.decoy && w.farmer.decoyTimer > 0) {
    els.alert.textContent = 'FOOLED!';
    els.alert.className = 'alert fooled';
  } else if (mode === 'corner') {
    els.alert.textContent = 'CORNERED!';
    els.alert.className = 'alert hot';
  } else if (mode === 'chase') {
    els.alert.textContent = 'SPOTTED!';
    els.alert.className = 'alert hot';
  } else if (mode === 'search') {
    els.alert.textContent = 'HANK IS SEARCHING…';
    els.alert.className = 'alert warn';
  } else {
    els.alert.textContent = w.turkey.hidden ? 'HIDDEN' : 'SAFE… FOR NOW';
    els.alert.className = 'alert calm';
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;
  const time = now / 1000;

  if (wasPressed('KeyM')) sfx.toggleMute();

  if (game.screen === 'title') {
    if (wasPressed('Enter')) startRun();
    if (game.world) {
      // Percy paces the farmyard behind the title, Hank on patrol.
      const t = game.world.turkey;
      t.x = 480 + Math.sin(time * 0.35) * 330;
      t.y = 470 + Math.sin(time * 0.9) * 24;
      t.facing = Math.cos(time * 0.35) > 0 ? 0 : Math.PI;
      t.stepPhase += dt * 11;
      const f = game.world.farmer;
      f.x = 480 + Math.sin(time * 0.22 + 2) * 260;
      f.y = 150;
      f.facing = Math.cos(time * 0.22 + 2) > 0 ? 0 : Math.PI;
      f.wobble += dt * 6;
      drawWorld(ctx, game.world, time);
    }
    endFrame();
    return;
  }

  if (game.screen === 'end') {
    if (wasPressed('KeyR') || wasPressed('Enter')) startRun();
    if (game.world) {
      game.world.particles = game.world.particles.filter((p) => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 60 * dt;
        p.rot += p.spin * dt;
        return p.life > 0;
      });
      drawWorld(ctx, game.world, time);
    }
    endFrame();
    return;
  }

  // run screen
  if (wasPressed('KeyP')) game.paused = !game.paused;
  if (wasPressed('KeyR')) { startRun(); endFrame(); return; }
  if (!game.paused && game.world) {
    const input = {
      move: moveVector(),
      dash: dashHeld(),
      hide: hideHeld(),
      decoy: wasPressed('KeyQ'),
      mouse: mouseState(),
    };
    const events = updateWorld(game.world, input, difficulty(), dt);
    handleEvents(events);
    if (game.world && Math.hypot(game.world.turkey.vx, game.world.turkey.vy) > 40 && time - game.lastStepAt > 0.24) {
      game.lastStepAt = time;
      sfx.step();
    }
  }
  if (game.bannerTimer > 0) {
    game.bannerTimer -= dt;
    if (game.bannerTimer <= 0) els.banner.classList.remove('show');
  }
  if (game.world) {
    drawWorld(ctx, game.world, time);
    updateHud();
  }
  endFrame();
}

// --- ?shot= staging: deterministic frames for the maker's screenshots ---
function stageShot(name) {
  seedRandom(424242);
  const idx = name === 'kitchen' || name === 'escaped' ? 2 : 0;
  game.stageIndex = idx;
  game.world = makeWorld(STAGES[idx], idx);
  const w = game.world;
  const t = w.turkey;
  const f = w.farmer;

  if (name === 'title') {
    game.screen = 'title';
    t.x = 150; t.y = 430; t.facing = 0.2;
    f.x = 780; f.y = 180; f.facing = 2.6;
    drawWorld(ctx, w, 3.2);
    return;
  }

  game.screen = 'run';
  els.title.classList.add('hidden');
  els.hud.classList.remove('hidden');

  if (name === 'farm') {
    t.x = 410; t.y = 340; t.facing = 0.5; t.stepPhase = 2.1; t.dashTimer = 0.2;
    f.x = 545; f.y = 265; f.facing = 2.5; f.mode = 'corner';
    w.cornCollected = 4;
    w.score = 800;
    w.distanceMeters = 128;
    w.decoy = { x: 650, y: 390, timer: 3, bob: 1 };
    burst(w, t.x - 20, t.y + 10, 'dust', 10);
    burst(w, t.x, t.y, 'feather', 5);
  } else if (name === 'kitchen') {
    t.x = 470; t.y = 360; t.facing = -0.4; t.stepPhase = 4.2;
    f.x = 545; f.y = 320; f.facing = 3.0; f.mode = 'corner';
    w.cornCollected = 7;
    w.score = 1450;
    w.distanceMeters = 312;
    w.knives.push({ x: 420, y: 250, state: 'warn', timer: 0.5, fallY: 0, spin: 1 });
    w.knives.push({ x: 610, y: 430, state: 'fall', timer: 0, fallY: 380, spin: 2 });
    w.pies.push({ x: 330, y: 420, bob: 1 });
    burst(w, t.x - 16, t.y + 8, 'dust', 8);
  } else if (name === 'escaped') {
    t.x = 470; t.y = 330; t.facing = 0;
    f.x = 700; f.y = 200; f.facing = 3.1;
    w.score = 2875;
    w.distanceMeters = 312;
    w.cornCollected = 10;
    game.screen = 'end';
    els.endTitle.textContent = '🎉 ESCAPED!';
    els.endText.textContent = 'Percy burst through the kitchen door, tail feathers smoking, and vanished into the autumn woods. Thanksgiving dinner is cancelled — the turkey wins!';
    els.endStats.textContent = 'SCORE 2875 · DISTANCE 312 m · STAGE 3/3 · NEW BEST!';
    els.end.classList.remove('hidden');
    els.hud.classList.add('hidden');
    for (let i = 0; i < 5; i += 1) burst(w, 200 + i * 140, 120, 'confetti', 22);
    for (const p of w.particles) { p.x += p.vx * 0.4; p.y += p.vy * 0.4 + 26; }
  }

  drawWorld(ctx, w, 5.7);
  updateHud();
}

function boot() {
  attachInput(canvas);
  document.querySelectorAll('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      game.difficultyKey = btn.dataset.difficulty;
      document.querySelectorAll('[data-difficulty]').forEach((b) => b.classList.toggle('selected', b === btn));
      sfx.unlockAudio();
      sfx.click();
    });
  });
  document.getElementById('start-btn').addEventListener('click', startRun);
  document.getElementById('again-btn').addEventListener('click', startRun);
  document.getElementById('title-btn').addEventListener('click', () => {
    game.screen = 'title';
    els.end.classList.add('hidden');
    els.title.classList.remove('hidden');
    seedRandom(777);
    game.world = makeWorld(STAGES[0], 0);
  });

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    stageShot(shot);
    return;
  }
  seedRandom(777);
  game.world = makeWorld(STAGES[0], 0);
  requestAnimationFrame(frame);
}

boot();
