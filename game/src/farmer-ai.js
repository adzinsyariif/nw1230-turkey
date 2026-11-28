// farmer-ai.js — Farmer Hank's brain: patrol, search, chase, corner, and fall
// for a feather decoy like the Thanksgiving fool he is.

import { FARMER } from './config.js';

export function makeFarmer(stage) {
  return {
    x: stage.farmerStart.x,
    y: stage.farmerStart.y,
    vx: 0,
    vy: 0,
    facing: Math.PI,
    mode: 'patrol',
    patrolIndex: 0,
    lastSeen: null,
    loseTimer: 0,
    searchTimer: 0,
    stuckTimer: 0,
    lastX: stage.farmerStart.x,
    lastY: stage.farmerStart.y,
    wobble: 0,
    decoyTimer: 0,
  };
}

function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

// Percy is visible inside Hank's sight cone, unless he is hiding in hay.
export function canSeeTurkey(farmer, turkey, turkeyHidden) {
  if (turkeyHidden) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > FARMER.sightRange) return false;
  if (dist < 46) return true;
  return angleGap(Math.atan2(dy, dx), farmer.facing) <= FARMER.sightHalfAngle;
}

function steerToward(farmer, tx, ty, speed, dt) {
  const dx = tx - farmer.x;
  const dy = ty - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) { farmer.vx = 0; farmer.vy = 0; return true; }
  farmer.facing = Math.atan2(dy, dx);
  farmer.vx = (dx / dist) * speed;
  farmer.vy = (dy / dist) * speed;
  farmer.x += farmer.vx * dt;
  farmer.y += farmer.vy * dt;
  return dist < 22;
}

// Returns 'spotted', 'lost' or 'decoy-fooled', else null. Movement and
// collision live in world.js. `decoy` is {x, y} or null; `speedMul` already
// folds in difficulty and mud.
export function updateFarmer(farmer, turkey, stage, turkeyHidden, speedMul, dt, decoy) {
  farmer.wobble += dt * 6;
  let event = null;

  // A fresh feather decoy outranks everything: Hank charges the fake bird.
  if (decoy && farmer.decoyTimer <= 0) {
    farmer.decoyTimer = 3.2;
    event = 'decoy-fooled';
  }
  if (farmer.decoyTimer > 0 && decoy) {
    farmer.decoyTimer -= dt;
    steerToward(farmer, decoy.x, decoy.y, FARMER.chaseSpeed * speedMul, dt);
    return event;
  }
  farmer.decoyTimer = 0;

  const sees = canSeeTurkey(farmer, turkey, turkeyHidden);

  if (sees) {
    if (farmer.mode !== 'chase' && farmer.mode !== 'corner') event = 'spotted';
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    farmer.loseTimer = 0;
    const dist = Math.hypot(turkey.x - farmer.x, turkey.y - farmer.y);
    farmer.mode = dist < 150 ? 'corner' : 'chase';
  } else if (farmer.mode === 'chase' || farmer.mode === 'corner') {
    farmer.loseTimer += dt;
    if (farmer.loseTimer >= FARMER.loseSightSeconds) {
      farmer.mode = 'search';
      farmer.searchTimer = FARMER.searchSeconds;
      event = 'lost';
    }
  }

  const speeds = {
    patrol: FARMER.patrolSpeed * speedMul,
    search: FARMER.searchSpeed * speedMul,
    chase: FARMER.chaseSpeed * speedMul,
    corner: FARMER.cornerSpeed * speedMul,
  };

  if (farmer.mode === 'patrol') {
    const point = stage.patrol[farmer.patrolIndex % stage.patrol.length];
    if (steerToward(farmer, point.x, point.y, speeds.patrol, dt)) farmer.patrolIndex += 1;
  } else if (farmer.mode === 'search') {
    farmer.searchTimer -= dt;
    const target = farmer.lastSeen || stage.patrol[0];
    const arrived = steerToward(farmer, target.x, target.y, speeds.search, dt);
    if (arrived) farmer.facing += dt * 1.9; // look around, suspicious
    if (farmer.searchTimer <= 0) { farmer.mode = 'patrol'; farmer.lastSeen = null; }
  } else if (farmer.mode === 'chase') {
    steerToward(farmer, turkey.x, turkey.y, speeds.chase, dt);
  } else if (farmer.mode === 'corner') {
    // Cut Percy off: aim where he is heading, not where he is.
    const lead = 0.55;
    steerToward(farmer, turkey.x + turkey.vx * lead, turkey.y + turkey.vy * lead, speeds.corner, dt);
  }

  // Unstick: if Hank barely moved while trying, sidestep around the obstacle.
  farmer.stuckTimer += dt;
  if (farmer.stuckTimer > 0.6) {
    const moved = Math.hypot(farmer.x - farmer.lastX, farmer.y - farmer.lastY);
    if (moved < 6 && farmer.mode !== 'patrol') {
      farmer.facing += Math.PI / 2;
      farmer.x += Math.cos(farmer.facing) * 26;
      farmer.y += Math.sin(farmer.facing) * 26;
    }
    farmer.lastX = farmer.x;
    farmer.lastY = farmer.y;
    farmer.stuckTimer = 0;
  }
  return event;
}
