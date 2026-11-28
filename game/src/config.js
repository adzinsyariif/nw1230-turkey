// config.js — every tuning number and stage layout for GOBBLE RUN in one place.

export const VIEW = { width: 960, height: 600 };
export const PIXELS_PER_METER = 40;

export const TURKEY = {
  radius: 16,
  runSpeed: 238,
  dashSpeed: 438,
  dashSeconds: 0.28,
  staminaMax: 100,
  staminaDrain: 46,
  staminaRegen: 27,
  invulnSeconds: 1.4,
  lives: 3,
  mudSlowMul: 0.55,
  pieBurstSeconds: 2.2,
  pieBurstMul: 1.35,
  decoysPerStage: 1,
};

export const FARMER = {
  radius: 18,
  patrolSpeed: 106,
  searchSpeed: 152,
  chaseSpeed: 220,
  cornerSpeed: 243,
  sightRange: 268,
  sightHalfAngle: 0.62,
  catchRange: 30,
  loseSightSeconds: 2.4,
  searchSeconds: 4.5,
  mudSlowMul: 0.7,
};

export const DIFFICULTY = {
  chill: { label: 'CHILL', farmerSpeedMul: 0.82, knifeEvery: 3.4, scoreMul: 1 },
  spicy: { label: 'SPICY', farmerSpeedMul: 1.0, knifeEvery: 2.5, scoreMul: 1.5 },
  panic: { label: 'THANKSGIVING PANIC', farmerSpeedMul: 1.18, knifeEvery: 1.8, scoreMul: 2.2 },
};

export const SCORE = { corn: 100, pie: 250, stageClear: 500, nearMiss: 25, perMeter: 1, decoyFool: 150 };

function fence(x, y, w, h) { return { kind: 'fence', x, y, w, h }; }
function crate(x, y, w, h) { return { kind: 'crate', x, y, w, h }; }
function counter(x, y, w, h) { return { kind: 'counter', x, y, w, h }; }
function hay(x, y, r) { return { kind: 'hay', x, y, r }; }
function oven(x, y, w, h) { return { kind: 'oven', x, y, w, h }; }
function mud(x, y, r) { return { kind: 'mud', x, y, r }; }
function tree(x, y, r) { return { kind: 'tree', x, y, r }; }

// Three stages, farmyard to kitchen, each meaner than the last. Coordinates are
// in the 960x600 arena; the gate sits on the right wall, Percy starts left.
export const STAGES = [
  {
    name: 'FARMYARD',
    sky: ['#f7c873', '#e88f3a'],
    ground: '#a8742c',
    groundAlt: '#9c6824',
    cornNeeded: 6,
    farmerStart: { x: 700, y: 300 },
    turkeyStart: { x: 90, y: 300 },
    gate: { x: 918, y: 255, w: 30, h: 90 },
    obstacles: [
      fence(300, 120, 18, 180), fence(300, 380, 18, 120),
      fence(560, 60, 18, 150), fence(560, 330, 18, 190),
      crate(430, 255, 56, 56), crate(760, 110, 52, 52),
    ],
    haystacks: [hay(170, 130, 34), hay(470, 460, 36), hay(820, 440, 34)],
    ovens: [],
    muds: [mud(390, 170, 42), mud(660, 430, 46)],
    trees: [tree(120, 480, 30), tree(850, 90, 32)],
    patrol: [
      { x: 650, y: 140 }, { x: 860, y: 300 }, { x: 640, y: 470 }, { x: 400, y: 300 },
    ],
  },
  {
    name: 'THE BARN',
    sky: ['#8a4b2a', '#5e3018'],
    ground: '#7c4a22',
    groundAlt: '#6e3f1c',
    cornNeeded: 8,
    farmerStart: { x: 760, y: 120 },
    turkeyStart: { x: 90, y: 480 },
    gate: { x: 918, y: 80, w: 30, h: 90 },
    obstacles: [
      crate(240, 200, 64, 64), crate(240, 340, 64, 64),
      crate(480, 120, 56, 56), crate(480, 420, 56, 56),
      fence(620, 250, 160, 16), fence(120, 120, 16, 140),
      crate(800, 330, 52, 52),
    ],
    haystacks: [hay(150, 300, 36), hay(560, 300, 34), hay(860, 500, 36), hay(380, 90, 32)],
    ovens: [],
    muds: [mud(700, 470, 44)],
    trees: [],
    patrol: [
      { x: 800, y: 140 }, { x: 820, y: 470 }, { x: 420, y: 480 }, { x: 180, y: 160 },
    ],
  },
  {
    name: 'THE KITCHEN',
    sky: ['#6b4a3a', '#4a2f24'],
    ground: '#8d7a5f',
    groundAlt: '#7e6c52',
    cornNeeded: 10,
    farmerStart: { x: 480, y: 300 },
    turkeyStart: { x: 90, y: 300 },
    gate: { x: 918, y: 255, w: 30, h: 90 },
    obstacles: [
      counter(270, 110, 180, 34), counter(270, 300, 180, 34), counter(270, 470, 180, 34),
      counter(560, 190, 200, 34), counter(560, 400, 200, 34),
      crate(790, 300, 52, 52),
    ],
    haystacks: [hay(180, 220, 34), hay(500, 510, 34), hay(850, 470, 34)],
    ovens: [oven(110, 90, 92, 62), oven(430, 255, 92, 62), oven(700, 90, 92, 62)],
    muds: [],
    trees: [],
    patrol: [
      { x: 500, y: 140 }, { x: 850, y: 300 }, { x: 500, y: 480 }, { x: 200, y: 300 },
    ],
  },
];
