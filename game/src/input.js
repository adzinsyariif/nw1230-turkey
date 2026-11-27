// input.js — keyboard + mouse state, sampled once per frame by the game loop.

const keysDown = new Set();
const mouse = { x: 0, y: 0, held: false, seen: false };
let pressedOnce = new Set();

const TRACKED = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'ShiftLeft', 'ShiftRight', 'KeyH', 'KeyP', 'KeyM', 'KeyR', 'Enter',
]);

export function attachInput(canvas) {
  window.addEventListener('keydown', (event) => {
    if (TRACKED.has(event.code)) event.preventDefault();
    if (!keysDown.has(event.code)) pressedOnce.add(event.code);
    keysDown.add(event.code);
  });
  window.addEventListener('keyup', (event) => keysDown.delete(event.code));
  window.addEventListener('blur', () => { keysDown.clear(); mouse.held = false; });

  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    mouse.seen = true;
  };
  canvas.addEventListener('pointermove', toCanvas);
  canvas.addEventListener('pointerdown', (event) => { toCanvas(event); mouse.held = true; });
  window.addEventListener('pointerup', () => { mouse.held = false; });
}

export function moveVector() {
  let x = 0;
  let y = 0;
  if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) x -= 1;
  if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) x += 1;
  if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) y -= 1;
  if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) y += 1;
  if (x !== 0 && y !== 0) { const inv = 1 / Math.SQRT2; x *= inv; y *= inv; }
  return { x, y };
}

export function dashHeld() {
  return keysDown.has('Space') || keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
}

export function hideHeld() { return keysDown.has('KeyH'); }
export function mouseState() { return mouse; }

export function wasPressed(code) { return pressedOnce.has(code); }
export function endFrame() { pressedOnce = new Set(); }
