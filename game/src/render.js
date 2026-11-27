// render.js — every pixel of GOBBLE RUN is drawn here on the 2D canvas.

import { VIEW, FARMER } from './config.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGround(ctx, stage) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.16, stage.ground);
  grad.addColorStop(1, stage.groundAlt);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Mowed stripes / floor boards, cheap texture that reads at a glance.
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 0; x < VIEW.width; x += 64) ctx.fillRect(x, 0, 30, VIEW.height);
  // Scattered autumn leaves, fixed pattern per stage.
  ctx.fillStyle = 'rgba(190,90,20,0.5)';
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 173) % 920) + 20;
    const y = ((i * 97) % 540) + 40;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 1.7);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
  if (stage.decor === 'farm') drawFarmBackdrop(ctx);
  else if (stage.decor === 'barn') drawBarnBackdrop(ctx);
  else drawKitchenBackdrop(ctx);
}

function drawFarmBackdrop(ctx) {
  // Red barn silhouette + pumpkin patch along the top edge.
  ctx.fillStyle = '#a8321f';
  ctx.fillRect(660, 6, 120, 52);
  ctx.fillStyle = '#7c2415';
  ctx.beginPath();
  ctx.moveTo(650, 8); ctx.lineTo(720, -16); ctx.lineTo(790, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(706, 28, 28, 30);
  ctx.fillStyle = '#e8641c';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(60 + i * 34, 30, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a6b1f';
    ctx.fillRect(58 + i * 34, 16, 4, 6);
    ctx.fillStyle = '#e8641c';
  }
}

function drawBarnBackdrop(ctx) {
  ctx.fillStyle = 'rgba(60,25,5,0.55)';
  for (let x = 0; x < VIEW.width; x += 90) ctx.fillRect(x, 0, 10, 44);
  ctx.fillRect(0, 40, VIEW.width, 8);
  ctx.fillStyle = '#f2b63d';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.fillText('HAY & HARVEST Co.', 24, 30);
}

function drawKitchenBackdrop(ctx) {
  // Hanging pans + a Thanksgiving banner: dinner is being prepared in here.
  ctx.fillStyle = '#3a3a42';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(150 + i * 170, 30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(146 + i * 170, 0, 8, 16);
  }
  ctx.fillStyle = '#e8641c';
  ctx.font = 'bold 16px Trebuchet MS, sans-serif';
  ctx.fillText('★ THANKSGIVING DINNER ★', 340, 30);
}

function drawObstacle(ctx, o) {
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#a8742c';
    const step = 22;
    if (o.w > o.h) for (let x = o.x; x < o.x + o.w; x += step) ctx.fillRect(x, o.y - 4, 8, o.h + 8);
    else for (let y = o.y; y < o.y + o.h; y += step) ctx.fillRect(o.x - 4, y, o.w + 8, 8);
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#b07f3a';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = '#7a551f';
    ctx.lineWidth = 4;
    ctx.strokeRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6);
    ctx.beginPath();
    ctx.moveTo(o.x + 3, o.y + 3); ctx.lineTo(o.x + o.w - 3, o.y + o.h - 3);
    ctx.moveTo(o.x + o.w - 3, o.y + 3); ctx.lineTo(o.x + 3, o.y + o.h - 3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#d8cdb4';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#8c7a5c';
    ctx.fillRect(o.x, o.y + o.h - 8, o.w, 8);
    ctx.fillStyle = '#c81f1f';
    ctx.fillRect(o.x + 10, o.y + 6, 26, 10);
    ctx.fillStyle = '#4a6b1f';
    ctx.fillRect(o.x + o.w - 36, o.y + 6, 26, 10);
  }
}

function drawHaystack(ctx, h, turkeyHiddenHere) {
  ctx.fillStyle = turkeyHiddenHere ? '#e8c96a' : '#d9b84a';
  ctx.beginPath();
  ctx.ellipse(h.x, h.y, h.r, h.r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8862f';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(h.x - h.r * 0.7, h.y + i * 7);
    ctx.lineTo(h.x + h.r * 0.7, h.y + i * 7 - 4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(43,21,3,0.75)';
  ctx.font = 'bold 10px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [H]', h.x, h.y + h.r + 12);
  ctx.textAlign = 'left';
}

function drawOven(ctx, o, time) {
  const glow = 0.65 + Math.sin(time * 5) * 0.2;
  ctx.fillStyle = '#4a4a52';
  roundedRect(ctx, o.x, o.y, o.w, o.h, 8);
  ctx.fill();
  ctx.fillStyle = `rgba(255,${Math.round(110 + glow * 60)},20,${glow})`;
  roundedRect(ctx, o.x + 10, o.y + 12, o.w - 20, o.h - 26, 6);
  ctx.fill();
  ctx.fillStyle = '#222228';
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(o.x + 16 + i * 18, o.y + o.h - 8, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔥 OVEN', o.x + o.w / 2, o.y + o.h + 14);
  ctx.textAlign = 'left';
}

function drawGate(ctx, stage, open, time) {
  const g = stage.gate;
  ctx.fillStyle = open ? '#3f9e4d' : '#6b4210';
  roundedRect(ctx, g.x, g.y, g.w, g.h, 6);
  ctx.fill();
  ctx.strokeStyle = open ? '#b8ffc4' : '#f2b63d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'ESCAPE →' : 'LOCKED', 0, 4);
  ctx.restore();
  if (open) {
    ctx.fillStyle = `rgba(184,255,196,${0.25 + Math.sin(time * 4) * 0.12})`;
    ctx.fillRect(g.x - 26, g.y, 26, g.h);
  }
}

function drawCorn(ctx, c) {
  const y = c.y + Math.sin(c.bob) * 3;
  ctx.fillStyle = '#f2c63d';
  ctx.beginPath();
  ctx.ellipse(c.x, y, 8, 13, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let i = -1; i <= 1; i += 1) ctx.fillRect(c.x + i * 5 - 2, y - 10, 3, 20);
  ctx.fillStyle = '#4a6b1f';
  ctx.beginPath();
  ctx.ellipse(c.x - 7, y + 8, 5, 9, 0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawPie(ctx, p) {
  const y = p.y + Math.sin(p.bob) * 3;
  ctx.fillStyle = '#e88f3a';
  ctx.beginPath();
  ctx.moveTo(p.x, y);
  ctx.arc(p.x, y, 15, -0.5, 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(p.x + 4, y - 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(43,21,3,0.8)';
  ctx.font = 'bold 10px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIE!', p.x, y + 26);
  ctx.textAlign = 'left';
}

function drawKnife(ctx, k) {
  if (k.state === 'warn') {
    const pulse = 0.3 + Math.sin(k.timer * 18) * 0.18;
    ctx.fillStyle = `rgba(200,31,31,${pulse})`;
    ctx.beginPath();
    ctx.ellipse(k.x, k.y, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c81f1f';
    ctx.font = 'bold 16px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠', k.x, k.y - 16);
    ctx.textAlign = 'left';
    return;
  }
  const y = k.state === 'fall' ? k.fallY : k.y;
  ctx.save();
  ctx.translate(k.x, y);
  ctx.rotate(k.state === 'fall' ? k.spin : 0.5);
  ctx.fillStyle = '#cfd6de';
  ctx.beginPath();
  ctx.moveTo(0, 16); ctx.lineTo(6, -8); ctx.lineTo(-6, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3008';
  ctx.fillRect(-3, -20, 6, 13);
  ctx.restore();
  if (k.state === 'fall') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(k.x, k.y, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  if (t.invuln > 0 && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;
  // Tail feathers fan out behind.
  ctx.rotate(t.facing);
  const featherColors = ['#8a4b16', '#a85f1e', '#c4742a', '#a85f1e', '#8a4b16'];
  featherColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.save();
    ctx.rotate(-0.7 + i * 0.35);
    ctx.beginPath();
    ctx.ellipse(-17, 0, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // Body + wing.
  ctx.fillStyle = t.hurtFlash > 0 ? '#ff6b5e' : '#9c5a24';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7c4214';
  ctx.beginPath();
  ctx.ellipse(-2, 3, 10, 6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle.
  ctx.fillStyle = '#3f6fb5';
  ctx.beginPath();
  ctx.arc(14, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b63d';
  ctx.beginPath();
  ctx.moveTo(20, -3); ctx.lineTo(29, 0); ctx.lineTo(20, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c81f1f';
  ctx.beginPath();
  ctx.ellipse(17, 6, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(16, -3, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c0e02';
  ctx.beginPath();
  ctx.arc(17, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Legs scurry under the body.
  const step = Math.sin(t.stepPhase) * 5;
  ctx.strokeStyle = '#e88f3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(t.x - 4, t.y + 10); ctx.lineTo(t.x - 4 + step, t.y + 17);
  ctx.moveTo(t.x + 4, t.y + 10); ctx.lineTo(t.x + 4 - step, t.y + 17);
  ctx.stroke();
}

function drawFarmer(ctx, f) {
  // Sight cone first, so bodies draw over it.
  const chasing = f.mode === 'chase' || f.mode === 'corner';
  ctx.fillStyle = chasing ? 'rgba(255,60,40,0.20)' : 'rgba(255,220,90,0.16)';
  ctx.beginPath();
  ctx.moveTo(f.x, f.y);
  ctx.arc(f.x, f.y, FARMER.sightRange, f.facing - FARMER.sightHalfAngle, f.facing + FARMER.sightHalfAngle);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.facing);
  const bob = Math.sin(f.wobble) * 2;
  // Overalls body.
  ctx.fillStyle = '#2f5aa8';
  ctx.beginPath();
  ctx.ellipse(0, bob * 0.3, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Arms reaching for the turkey.
  ctx.strokeStyle = '#c98d5a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -9); ctx.lineTo(20, -13 + bob);
  ctx.moveTo(8, 9); ctx.lineTo(20, 13 - bob);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e0a878';
  ctx.beginPath();
  ctx.arc(6, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath();
  ctx.ellipse(6, 0, 14, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  ctx.beginPath();
  ctx.arc(6, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mode tell: ! when chasing, ? when searching.
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  if (chasing) { ctx.fillStyle = '#ff3c28'; ctx.fillText('!', f.x, f.y - 26); }
  else if (f.mode === 'search') { ctx.fillStyle = '#f2b63d'; ctx.fillText('?', f.x, f.y - 26); }
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, world, floats) {
  const stage = world.stage;
  drawGround(ctx, stage);
  drawGate(ctx, stage, world.cornCollected >= stage.cornNeeded, world.time);
  for (const o of stage.ovens) drawOven(ctx, o, world.time);
  for (const h of stage.haystacks) drawHaystack(ctx, h, world.turkey.hidden && Math.hypot(world.turkey.x - h.x, world.turkey.y - h.y) < h.r);
  for (const o of stage.obstacles) drawObstacle(ctx, o);
  for (const c of world.corn) drawCorn(ctx, c);
  for (const p of world.pies) drawPie(ctx, p);
  for (const k of world.knives) drawKnife(ctx, k);
  drawFarmer(ctx, world.farmer);
  if (!world.turkey.hidden) drawTurkey(ctx, world.turkey, world.time);
  else {
    ctx.fillStyle = 'rgba(43,21,3,0.85)';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('…hidden…', world.turkey.x, world.turkey.y - 30);
    ctx.textAlign = 'left';
  }
  // Floating score popups.
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  for (const f of floats) {
    ctx.fillStyle = f.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, f.ttl));
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  // Danger vignette while chased.
  if (world.farmer.mode === 'chase' || world.farmer.mode === 'corner') {
    const grad = ctx.createRadialGradient(480, 300, 320, 480, 300, 620);
    grad.addColorStop(0, 'rgba(200,31,31,0)');
    grad.addColorStop(1, 'rgba(200,31,31,0.35)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

