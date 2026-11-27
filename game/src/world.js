// world.js — entities, spawning, collisions and stage flow for GOBBLE RUN.

import { VIEW, TURKEY, FARMER, SCORE, PIXELS_PER_METER } from './config.js';
import { makeFarmer, updateFarmer } from './farmer-ai.js';

let rngState = 1234567;
export function seedRandom(seed) { rngState = (seed >>> 0) || 1; }
export function rand() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
}
function randRange(min, max) { return min + rand() * (max - min); }

export function makeWorld(stage, stageIndex) {
  const world = {
    stage,
    stageIndex,
    turkey: {
      x: stage.turkeyStart.x, y: stage.turkeyStart.y, vx: 0, vy: 0,
      facing: 0, stamina: TURKEY.staminaMax, invuln: 0, hidden: false,
      dashTimer: 0, stepPhase: 0, hurtFlash: 0,
    },
    farmer: makeFarmer(stage),
    corn: [],
    pies: [],
    knives: [],
    cornCollected: 0,
    score: 0,
    distanceMeters: 0,
    knifeTimer: 2.2,
    pieTimer: 14,
    time: 0,
    events: [],
  };
  for (let i = 0; i < stage.cornNeeded + 3; i += 1) spawnCorn(world);
  return world;
}

function freeSpot(world, margin) {
  for (let tries = 0; tries < 40; tries += 1) {
    const x = randRange(60, VIEW.width - 60);
    const y = randRange(70, VIEW.height - 50);
    if (Math.hypot(x - world.turkey.x, y - world.turkey.y) < 110) continue;
    if (Math.hypot(x - world.farmer.x, y - world.farmer.y) < 130) continue;
    if (world.stage.obstacles.some((o) => x > o.x - margin && x < o.x + o.w + margin && y > o.y - margin && y < o.y + o.h + margin)) continue;
    if (world.stage.ovens.some((o) => x > o.x - margin && x < o.x + o.w + margin && y > o.y - margin && y < o.y + o.h + margin)) continue;
    return { x, y };
  }
  return { x: VIEW.width / 2, y: VIEW.height / 2 };
}

function spawnCorn(world) {
  const spot = freeSpot(world, 18);
  world.corn.push({ x: spot.x, y: spot.y, bob: randRange(0, Math.PI * 2) });
}

function spawnPie(world) {
  const spot = freeSpot(world, 20);
  world.pies.push({ x: spot.x, y: spot.y, bob: 0 });
}

// A carving knife drops from above: shadow telegraphs, then the blade falls.
function spawnKnife(world) {
  const nearTurkey = rand() < 0.55;
  const x = nearTurkey ? world.turkey.x + randRange(-70, 70) : randRange(70, VIEW.width - 70);
  const y = nearTurkey ? world.turkey.y + randRange(-60, 60) : randRange(80, VIEW.height - 60);
  world.knives.push({ x, y, state: 'warn', timer: 0.85, fallY: -40, spin: randRange(0, 6) });
}

function circleHitsRect(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  return Math.hypot(cx - nx, cy - ny) < r;
}

function collideCircle(world, body, radius) {
  body.x = Math.max(radius + 6, Math.min(VIEW.width - radius - 6, body.x));
  body.y = Math.max(radius + 34, Math.min(VIEW.height - radius - 6, body.y));
  for (const o of world.stage.obstacles) {
    if (!circleHitsRect(body.x, body.y, radius, o)) continue;
    const left = Math.abs(body.x - (o.x - radius));
    const right = Math.abs(body.x - (o.x + o.w + radius));
    const top = Math.abs(body.y - (o.y - radius));
    const bottom = Math.abs(body.y - (o.y + o.h + radius));
    const min = Math.min(left, right, top, bottom);
    if (min === left) body.x = o.x - radius;
    else if (min === right) body.x = o.x + o.w + radius;
    else if (min === top) body.y = o.y - radius;
    else body.y = o.y + o.h + radius;
  }
}

function inHaystack(world, body) {
  return world.stage.haystacks.some((h) => Math.hypot(body.x - h.x, body.y - h.y) < h.r);
}

function inOven(world, body) {
  return world.stage.ovens.some((o) => body.x > o.x && body.x < o.x + o.w && body.y > o.y && body.y < o.y + o.h);
}

function inGate(world, body) {
  const g = world.stage.gate;
  return body.x > g.x - 6 && body.y > g.y && body.y < g.y + g.h;
}

// Advances one frame. `input` is {move:{x,y}, dash, hide, mouse:{x,y,held}}.
// Returns a list of event names the shell turns into sound/HUD feedback.
export function updateWorld(world, input, difficulty, dt) {
  const events = [];
  const t = world.turkey;
  world.time += dt;

  // --- Percy the turkey ---
  let mx = input.move.x;
  let my = input.move.y;
  if (mx === 0 && my === 0 && input.mouse.held) {
    const dx = input.mouse.x - t.x;
    const dy = input.mouse.y - t.y;
    const d = Math.hypot(dx, dy);
    if (d > 10) { mx = dx / d; my = dy / d; }
  }
  const wantDash = input.dash && t.stamina > 4 && (mx !== 0 || my !== 0);
  if (wantDash && t.dashTimer <= 0) { t.dashTimer = TURKEY.dashSeconds; events.push('dash'); }
  const dashing = t.dashTimer > 0;
  if (dashing) { t.dashTimer -= dt; t.stamina = Math.max(0, t.stamina - TURKEY.staminaDrain * dt); }
  else t.stamina = Math.min(TURKEY.staminaMax, t.stamina + TURKEY.staminaRegen * dt);

  t.hidden = input.hide && inHaystack(world, t);
  const speed = t.hidden ? 0 : (dashing ? TURKEY.dashSpeed : TURKEY.runSpeed);
  t.vx = mx * speed;
  t.vy = my * speed;
  t.x += t.vx * dt;
  t.y += t.vy * dt;
  if (mx !== 0 || my !== 0) { t.facing = Math.atan2(my, mx); t.stepPhase += dt * (dashing ? 22 : 13); }
  collideCircle(world, t, TURKEY.radius);
  if (t.invuln > 0) t.invuln -= dt;
  if (t.hurtFlash > 0) t.hurtFlash -= dt;
  world.distanceMeters += (Math.hypot(t.vx, t.vy) * dt) / PIXELS_PER_METER;

  // --- Farmer Hank ---
  const farmerEvent = updateFarmer(world.farmer, t, world.stage, t.hidden, difficulty.farmerSpeedMul, dt);
  if (farmerEvent) events.push(farmerEvent);
  collideCircle(world, world.farmer, FARMER.radius);

  // --- Pickups ---
  world.corn = world.corn.filter((c) => {
    c.bob += dt * 3;
    if (Math.hypot(c.x - t.x, c.y - t.y) < TURKEY.radius + 13) {
      world.cornCollected += 1;
      world.score += Math.round(SCORE.corn * difficulty.scoreMul);
      t.stamina = Math.min(TURKEY.staminaMax, t.stamina + 22);
      events.push('corn');
      if (world.cornCollected === world.stage.cornNeeded) events.push('gate-open');
      spawnCorn(world);
      return false;
    }
    return true;
  });
  world.pies = world.pies.filter((p) => {
    p.bob += dt * 2.4;
    if (Math.hypot(p.x - t.x, p.y - t.y) < TURKEY.radius + 14) {
      world.score += Math.round(SCORE.pie * difficulty.scoreMul);
      events.push('pie');
      return false;
    }
    return true;
  });
  world.pieTimer -= dt;
  if (world.pieTimer <= 0 && world.pies.length === 0) { spawnPie(world); world.pieTimer = randRange(18, 30); }

  // --- Falling carving knives ---
  world.knifeTimer -= dt;
  if (world.knifeTimer <= 0) { spawnKnife(world); world.knifeTimer = difficulty.knifeEvery * randRange(0.75, 1.3); }
  world.knives = world.knives.filter((k) => {
    if (k.state === 'warn') {
      k.timer -= dt;
      if (k.timer <= 0) { k.state = 'fall'; k.fallY = k.y - 260; events.push('knife-fall'); }
      return true;
    }
    if (k.state === 'fall') {
      k.fallY += 900 * dt;
      k.spin += dt * 9;
      if (k.fallY >= k.y) {
        k.state = 'stuck';
        k.timer = 0.7;
        if (Math.hypot(k.x - t.x, k.y - t.y) < TURKEY.radius + 12 && t.invuln <= 0) events.push('hurt-knife');
        else if (Math.hypot(k.x - t.x, k.y - t.y) < 62) { world.score += SCORE.nearMiss; events.push('near-miss'); }
      }
      return true;
    }
    k.timer -= dt;
    return k.timer > 0;
  });

  // --- Oven heat + farmer catch ---
  if (inOven(world, t) && t.invuln <= 0) events.push('hurt-oven');
  const farmerDist = Math.hypot(world.farmer.x - t.x, world.farmer.y - t.y);
  if (farmerDist < FARMER.catchRange && t.invuln <= 0 && !t.hidden) events.push('caught-touch');
  else if (farmerDist < FARMER.catchRange + 26 && world.farmer.mode === 'corner' && t.invuln <= 0 && !t.hidden) {
    events.push('narrow-escape');
  }

  // --- Gate ---
  if (world.cornCollected >= world.stage.cornNeeded && inGate(world, t)) events.push('stage-clear');

  world.score += Math.round(SCORE.perMeter * (Math.hypot(t.vx, t.vy) * dt) / PIXELS_PER_METER);
  return events;
}

export function hurtTurkey(world) {
  const t = world.turkey;
  t.invuln = TURKEY.invulnSeconds;
  t.hurtFlash = 0.35;
  // Hank backs off after a grab so the next escape attempt is fair.
  world.farmer.x = world.stage.farmerStart.x;
  world.farmer.y = world.stage.farmerStart.y;
  world.farmer.mode = 'patrol';
  world.farmer.lastSeen = null;
}
