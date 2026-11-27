// config.js — every tuning number and stage layout for GOBBLE RUN in one place.

export const VIEW = { width: 960, height: 600 };
export const PIXELS_PER_METER = 40;

export const TURKEY = {
  radius: 16,
  runSpeed: 235,
  dashSpeed: 430,
  dashSeconds: 0.28,
  staminaMax: 100,
  staminaDrain: 46,
  staminaRegen: 26,
  invulnSeconds: 1.4,
  lives: 3,
};

export const FARMER = {
  radius: 18,
  patrolSpeed: 105,
  searchSpeed: 150,
  chaseSpeed: 218,
  cornerSpeed: 240,
  sightRange: 265,
  sightHalfAngle: 0.62,
  catchRange: 30,
  loseSightSeconds: 2.4,
  searchSeconds: 4.5,
};

export const DIFFICULTY = {
  chill: { label: 'CHILL', farmerSpeedMul: 0.82, knifeEvery: 3.4, scoreMul: 1 },
  spicy: { label: 'SPICY', farmerSpeedMul: 1.0, knifeEvery: 2.5, scoreMul: 1.5 },
  panic: { label: 'THANKSGIVING PANIC', farmerSpeedMul: 1.18, knifeEvery: 1.8, scoreMul: 2.2 },
};

export const SCORE = { corn: 100, pie: 250, stageClear: 500, nearMiss: 25, perMeter: 1 };

function fence(x, y, w, h) { return { kind: 'fence', x, y, w, h }; }
function crate(x, y, w, h) { return { kind: 'crate', x, y, w, h }; }
function counter(x, y, w, h) { return { kind: 'counter', x, y, w, h }; }
function hay(x, y, r) { return { kind: 'hay', x, y, r }; }
function oven(x, y, w, h) { return { kind: 'oven', x, y, w, h }; }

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
    haystacks: [hay(190, 140, 34), hay(470, 460, 36), hay(820, 440, 34)],
    ovens: [],
    patrol: [{ x: 700, y: 130 }, { x: 820, y: 300 }, { x: 700, y: 470 }, { x: 470, y: 300 }],
    decor: 'farm',
  },
  {
    name: 'THE BARN',
    sky: ['#c96f2e', '#8a3d10'],
    ground: '#7d5522',
    groundAlt: '#714b1d',
    cornNeeded: 8,
    farmerStart: { x: 760, y: 140 },
    turkeyStart: { x: 90, y: 470 },
    gate: { x: 918, y: 470, w: 30, h: 90 },
    obstacles: [
      crate(240, 90, 70, 70), crate(240, 300, 70, 70), crate(500, 190, 80, 80),
      crate(700, 360, 66, 66), fence(420, 420, 200, 16), fence(120, 210, 16, 140),
    ],
    haystacks: [hay(150, 120, 36), hay(620, 110, 34), hay(830, 250, 36), hay(360, 480, 34)],
    ovens: [oven(830, 70, 74, 54)],
    patrol: [{ x: 760, y: 140 }, { x: 820, y: 430 }, { x: 430, y: 140 }, { x: 180, y: 380 }],
    decor: 'barn',
  },
  {
    name: 'THE KITCHEN',
    sky: ['#5a2c12', '#2b1503'],
    ground: '#8c7a5c',
    groundAlt: '#7f6d51',
    cornNeeded: 10,
    farmerStart: { x: 820, y: 300 },
    turkeyStart: { x: 80, y: 300 },
    gate: { x: 918, y: 40, w: 30, h: 90 },
    obstacles: [
      counter(260, 80, 180, 34), counter(260, 300, 180, 34), counter(560, 180, 190, 34),
      counter(560, 430, 190, 34), counter(120, 430, 150, 34), crate(760, 300, 60, 60),
    ],
    haystacks: [hay(180, 190, 32), hay(470, 500, 34), hay(850, 500, 32)],
    ovens: [oven(90, 60, 92, 62), oven(700, 70, 92, 62), oven(430, 250, 92, 62)],
    patrol: [{ x: 820, y: 300 }, { x: 500, y: 90 }, { x: 200, y: 320 }, { x: 640, y: 520 }],
    decor: 'kitchen',
  },
];
