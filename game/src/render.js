// render.js — every pixel of GOBBLE RUN is drawn here with canvas paths:
// Percy's fanned tail, Hank's straw hat, mud, ovens, knives and particles.

import { VIEW, FARMER } from './config.js';

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(40,20,5,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function groundTexture(ctx, world) {
  const { stage } = world;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // mowed stripes
  ctx.fillStyle = stage.ground;
  for (let x = 0; x < VIEW.width; x += 64) ctx.fillRect(x, 0, 32, VIEW.height);
  ctx.fillStyle = stage.groundAlt;
  for (let x = 32; x < VIEW.width; x += 64) ctx.fillRect(x, 0, 32, VIEW.height);
  // deterministic scatter: dirt patches, grass tufts, fallen leaves
  let s = 987654321;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 90; i += 1) {
    const x = rnd() * VIEW.width;
    const y = 40 + rnd() * (VIEW.height - 50);
    const kind = rnd();
    if (kind < 0.4) {
      ctx.fillStyle = 'rgba(70,45,18,0.16)';
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + rnd() * 16, 4 + rnd() * 7, rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind < 0.75) {
      ctx.strokeStyle = 'rgba(96,120,40,0.55)';
      ctx.lineWidth = 1.6;
      for (let b = -1; b <= 1; b += 1) {
        ctx.beginPath();
        ctx.moveTo(x + b * 3, y);
        ctx.lineTo(x + b * 4, y - 6 - rnd() * 4);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = ['#c96a1e', '#a84e14', '#d98a2b'][Math.floor(rnd() * 3)];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * Math.PI);
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }
  }
}

function drawMud(ctx, m, time) {
  ctx.fillStyle = 'rgba(74,48,20,0.85)';
  ctx.beginPath();
  ctx.ellipse(m.x, m.y, m.r, m.r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,84,40,0.7)';
  ctx.beginPath();
  ctx.ellipse(m.x - m.r * 0.3, m.y - 3, m.r * 0.4, m.r * 0.2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,120,70,0.5)';
  const wob = Math.sin(time * 2 + m.x) * 2;
  ctx.beginPath();
  ctx.ellipse(m.x + m.r * 0.35, m.y + wob, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, t, time) {
  shadow(ctx, t.x, t.y + t.r * 0.7, t.r * 1.1, t.r * 0.4);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(t.x - 5, t.y - 4, 10, t.r * 0.9);
  const sway = Math.sin(time * 1.3 + t.x * 0.05) * 1.5;
  const blobs = [[0, -t.r * 0.9, t.r], [-t.r * 0.6, -t.r * 0.5, t.r * 0.7], [t.r * 0.6, -t.r * 0.55, t.r * 0.75]];
  const colors = ['#c2571b', '#d97316', '#b45309'];
  blobs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(t.x + dx + sway, t.y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,190,90,0.35)';
  ctx.beginPath();
  ctx.arc(t.x - t.r * 0.3 + sway, t.y - t.r * 1.1, t.r * 0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#a06a33';
  if (o.h > o.w) {
    for (let y = o.y + 6; y < o.y + o.h - 4; y += 22) ctx.fillRect(o.x - 3, y, o.w + 6, 5);
  } else {
    for (let x = o.x + 6; x < o.x + o.w - 4; x += 22) ctx.fillRect(x, o.y - 3, 5, o.h + 6);
  }
  ctx.strokeStyle = 'rgba(60,35,10,0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(o.x, o.y, o.w, o.h);
}

function drawCrate(ctx, o) {
  shadow(ctx, o.x + o.w / 2, o.y + o.h + 4, o.w * 0.55, 7);
  ctx.fillStyle = '#b07f3f';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#c28d49';
  ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, o.h - 8);
  ctx.strokeStyle = '#7c5527';
  ctx.lineWidth = 3;
  ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
  ctx.beginPath();
  ctx.moveTo(o.x + 2, o.y + 2);
  ctx.lineTo(o.x + o.w - 2, o.y + o.h - 2);
  ctx.moveTo(o.x + o.w - 2, o.y + 2);
  ctx.lineTo(o.x + 2, o.y + o.h - 2);
  ctx.stroke();
}

function drawCounter(ctx, o) {
  shadow(ctx, o.x + o.w / 2, o.y + o.h + 4, o.w * 0.52, 7);
  ctx.fillStyle = '#e8e0cf';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#f4eedd';
  ctx.fillRect(o.x, o.y, o.w, 9);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(o.x + 14, o.y + 12, 22, 10);
  ctx.fillStyle = '#27732f';
  ctx.fillRect(o.x + o.w - 36, o.y + 12, 22, 10);
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + o.h / 2 + 3, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(o.x, o.y, o.w, o.h);
}

function drawOven(ctx, o, time) {
  shadow(ctx, o.x + o.w / 2, o.y + o.h + 5, o.w * 0.55, 8);
  ctx.fillStyle = '#3d3a45';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#4a4654';
  ctx.fillRect(o.x, o.y, o.w, 10);
  const glow = 0.75 + Math.sin(time * 5 + o.x) * 0.15;
  const grad = ctx.createLinearGradient(o.x, o.y + 14, o.x, o.y + o.h - 12);
  grad.addColorStop(0, `rgba(255,${Math.floor(150 * glow)},40,1)`);
  grad.addColorStop(1, `rgba(220,${Math.floor(80 * glow)},20,1)`);
  ctx.fillStyle = grad;
  ctx.fillRect(o.x + 10, o.y + 14, o.w - 20, o.h - 26);
  ctx.fillStyle = '#2c2a33';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(o.x + 16 + i * ((o.w - 32) / 3), o.y + o.h - 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔥 OVEN', o.x + o.w / 2, o.y + o.h + 14);
}

function drawHaystack(ctx, h, time) {
  shadow(ctx, h.x, h.y + h.r * 0.5, h.r, h.r * 0.4);
  ctx.fillStyle = '#e3b93c';
  ctx.beginPath();
  ctx.ellipse(h.x, h.y, h.r, h.r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b98f22';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(h.x - h.r * 0.8, h.y + i * h.r * 0.22);
    ctx.lineTo(h.x + h.r * 0.8, h.y + i * h.r * 0.22 + Math.sin(time + i) * 1.5);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(90,60,10,0.85)';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [H]', h.x, h.y + h.r + 14);
}

function drawGate(ctx, world, time) {
  const g = world.stage.gate;
  const open = world.cornCollected >= world.stage.cornNeeded;
  ctx.fillStyle = open ? '#2f9e44' : '#8a5a2b';
  ctx.fillRect(g.x, g.y, g.w, g.h);
  ctx.fillStyle = open ? '#40c057' : '#a06a33';
  for (let y = g.y + 6; y < g.y + g.h - 4; y += 16) ctx.fillRect(g.x + 3, y, g.w - 6, 4);
  if (open) {
    const pulse = 0.5 + Math.sin(time * 4) * 0.3;
    ctx.fillStyle = `rgba(120,255,150,${pulse})`;
    ctx.fillRect(g.x - 8, g.y, 6, g.h);
  }
  ctx.save();
  ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'ESCAPE!' : 'LOCKED', 0, 4);
  ctx.restore();
}

function drawCorn(ctx, c, time) {
  const bobY = Math.sin(c.bob) * 3;
  shadow(ctx, c.x, c.y + 9, 9, 3.5);
  ctx.save();
  ctx.translate(c.x, c.y + bobY);
  ctx.rotate(0.5);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0b90b';
  for (let i = -2; i <= 2; i += 1) ctx.fillRect(-5, i * 4 - 1, 10, 2);
  ctx.fillStyle = '#3d8b2f';
  ctx.beginPath();
  ctx.ellipse(-6, 7, 4, 8, 0.7, 0, Math.PI * 2);
  ctx.ellipse(6, 7, 4, 8, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const glint = (Math.sin(time * 3 + c.bob) + 1) / 2;
  if (glint > 0.8) {
    ctx.fillStyle = 'rgba(255,255,220,0.9)';
    ctx.fillRect(c.x + 5, c.y - 12 + bobY, 2, 6);
    ctx.fillRect(c.x + 3, c.y - 10 + bobY, 6, 2);
  }
}

function drawPie(ctx, p) {
  const bobY = Math.sin(p.bob) * 3;
  shadow(ctx, p.x, p.y + 10, 13, 4);
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  ctx.fillStyle = '#c98d4b';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e08a2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath();
  ctx.ellipse(0, -3, 5, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, k, time) {
  if (k.state === 'warn') {
    const blink = Math.sin(time * 14) > 0 ? 0.5 : 0.22;
    ctx.fillStyle = `rgba(200,30,20,${blink})`;
    ctx.beginPath();
    ctx.ellipse(k.x, k.y, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x, k.y + 4);
    return;
  }
  const y = k.state === 'fall' ? k.fallY : k.y;
  ctx.save();
  ctx.translate(k.x, y);
  ctx.rotate(k.state === 'fall' ? k.spin : 0.6);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(4, 2);
  ctx.lineTo(-3, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-2.5, 2, 5, 9);
  ctx.restore();
  if (k.state === 'stuck') shadow(ctx, k.x, k.y + 3, 8, 3);
}

// Percy's decoy: a feather-stuffed fake turkey on a stick.
function drawDecoy(ctx, d) {
  shadow(ctx, d.x, d.y + 10, 13, 4.5);
  const bobY = Math.sin(d.bob) * 2;
  ctx.save();
  ctx.translate(d.x, d.y + bobY);
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96622f';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.fillRect(-3, -20, 6, 13);
    ctx.restore();
  }
  ctx.fillStyle = '#3b6ea5';
  ctx.beginPath();
  ctx.arc(11, -4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b13a';
  ctx.beginPath();
  ctx.moveTo(15, -4);
  ctx.lineTo(21, -2);
  ctx.lineTo(15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTurkey(ctx, t, time) {
  shadow(ctx, t.x, t.y + 12, 15, 5.5);
  const dashing = t.dashTimer > 0;
  const blink = t.invuln > 0 && Math.sin(time * 24) > 0;
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(t.facing);
  if (blink) ctx.globalAlpha = 0.45;
  if (t.hidden) ctx.globalAlpha = 0.55;

  // tail fan
  const fanSpread = dashing ? 0.5 : 0.9;
  for (let i = -3; i <= 3; i += 1) {
    ctx.save();
    ctx.rotate(Math.PI + i * 0.26 * fanSpread);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a06a33';
    ctx.beginPath();
    ctx.ellipse(14, 0, 13, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.ellipse(24, 0, 4.5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // body
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96622f';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing (flaps while dashing)
  const flap = dashing ? Math.sin(time * 40) * 0.5 : Math.sin(t.stepPhase) * 0.12;
  ctx.save();
  ctx.translate(-2, 6);
  ctx.rotate(flap);
  ctx.fillStyle = '#5f3a17';
  ctx.beginPath();
  ctx.ellipse(0, 4, 10, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // neck + head
  ctx.fillStyle = '#3b6ea5';
  ctx.beginPath();
  ctx.ellipse(12, 0, 7, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a86c4';
  ctx.beginPath();
  ctx.arc(17, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  // wattle + beak
  ctx.fillStyle = '#d63b2f';
  ctx.beginPath();
  ctx.ellipse(19, 3.4, 2.4, 3.6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b13a';
  ctx.beginPath();
  ctx.moveTo(21, -1.6);
  ctx.lineTo(28, 0);
  ctx.lineTo(21, 1.6);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.arc(18, -1.6, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // legs
  const legSwing = Math.sin(t.stepPhase) * 5;
  ctx.strokeStyle = '#c98a3a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-2, 9);
  ctx.lineTo(-2 + legSwing, 15);
  ctx.moveTo(3, 9);
  ctx.lineTo(3 - legSwing, 15);
  ctx.stroke();
  ctx.restore();

  if (t.hurtFlash > 0) {
    ctx.fillStyle = `rgba(230,40,30,${Math.min(0.5, t.hurtFlash)})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  if (t.burstTimer > 0) {
    ctx.strokeStyle = 'rgba(255,210,90,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 20 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFarmer(ctx, f, time) {
  shadow(ctx, f.x, f.y + 13, 16, 6);
  // sight cone
  const coneGrad = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, FARMER.sightRange);
  const hot = f.mode === 'chase' || f.mode === 'corner';
  coneGrad.addColorStop(0, hot ? 'rgba(255,60,40,0.30)' : 'rgba(255,190,60,0.20)');
  coneGrad.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(f.x, f.y);
  ctx.arc(f.x, f.y, FARMER.sightRange, f.facing - FARMER.sightHalfAngle, f.facing + FARMER.sightHalfAngle);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.facing);
  const wob = Math.sin(f.wobble) * 0.06;
  ctx.rotate(wob);
  // overalls body
  ctx.fillStyle = '#2e5aa8';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // shirt arms
  ctx.fillStyle = '#c23b2e';
  ctx.beginPath();
  ctx.ellipse(-4, -13, 9, 5, 0.5, 0, Math.PI * 2);
  ctx.ellipse(-4, 15, 9, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // head (face peeks out from under the hat brim)
  ctx.fillStyle = '#f2c48d';
  ctx.beginPath();
  ctx.arc(12, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.arc(16, -2.5, 1.4, 0, Math.PI * 2);
  ctx.arc(16, 2.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  // straw hat, tilted back
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.ellipse(6, 0, 10.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(6, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // net in hand (front)
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, 10);
  ctx.lineTo(30, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,240,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(36, 21, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(29, 16); ctx.lineTo(43, 26);
  ctx.moveTo(43, 16); ctx.lineTo(29, 26);
  ctx.stroke();
  ctx.restore();

  if (hot) {
    ctx.fillStyle = '#e03131';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', f.x, f.y - 26 + Math.sin(time * 8) * 2);
  } else if (f.mode === 'search') {
    ctx.fillStyle = '#f08c00';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', f.x, f.y - 24);
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / 0.6));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'feather') {
      ctx.fillStyle = `rgba(150,98,47,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'confetti') {
      ctx.fillStyle = `hsla(${p.hue},85%,60%,${alpha})`;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else if (p.kind === 'sparkle') {
      ctx.fillStyle = `rgba(255,230,130,${alpha})`;
      ctx.fillRect(-1, -p.size, 2, p.size * 2);
      ctx.fillRect(-p.size, -1, p.size * 2, 2);
    } else if (p.kind === 'mud') {
      ctx.fillStyle = `rgba(90,60,25,${alpha})`;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(220,190,140,${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawBackdrop(ctx, world) {
  // Stage flavour along the top edge: barn + silo on the farm, shelves in the kitchen.
  if (world.stageIndex === 0) {
    ctx.fillStyle = '#a83226';
    ctx.fillRect(660, 6, 120, 52);
    ctx.fillStyle = '#7c241a';
    ctx.beginPath();
    ctx.moveTo(652, 8);
    ctx.lineTo(720, -22);
    ctx.lineTo(788, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4eedd';
    ctx.fillRect(704, 26, 32, 32);
    ctx.strokeStyle = '#7c241a';
    ctx.lineWidth = 3;
    ctx.strokeRect(704, 26, 32, 32);
    ctx.beginPath();
    ctx.moveTo(704, 26); ctx.lineTo(736, 58);
    ctx.moveTo(736, 26); ctx.lineTo(704, 58);
    ctx.stroke();
    ctx.fillStyle = '#c9ccd1';
    ctx.fillRect(792, 2, 26, 56);
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.arc(805, 2, 13, Math.PI, 0);
    ctx.fill();
  } else if (world.stageIndex === 2) {
    ctx.fillStyle = '#6e5136';
    ctx.fillRect(0, 0, VIEW.width, 26);
    ctx.fillStyle = '#8a6a45';
    for (let x = 30; x < VIEW.width - 40; x += 90) {
      ctx.fillRect(x, 6, 34, 14);
      ctx.fillStyle = '#c9ccd1';
      ctx.fillRect(x + 6, 2, 8, 8);
      ctx.fillRect(x + 20, 2, 8, 8);
      ctx.fillStyle = '#8a6a45';
    }
  }
  // pumpkins by the fence line
  for (const [px, py] of [[60, 560], [880, 560], [90, 70]]) {
    ctx.fillStyle = '#e07b1f';
    ctx.beginPath();
    ctx.ellipse(px, py, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b35c12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(px, py, 6, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#3d8b2f';
    ctx.fillRect(px - 2, py - 14, 4, 5);
  }
}

export function drawWorld(ctx, world, time) {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  groundTexture(ctx, world);
  drawBackdrop(ctx, world);
  for (const m of world.stage.muds || []) drawMud(ctx, m, time);
  for (const h of world.stage.haystacks) drawHaystack(ctx, h, time);
  for (const o of world.stage.obstacles) {
    if (o.kind === 'fence') drawFence(ctx, o);
    else if (o.kind === 'counter') drawCounter(ctx, o);
    else drawCrate(ctx, o);
  }
  for (const o of world.stage.ovens) drawOven(ctx, o, time);
  for (const t of world.stage.trees || []) drawTree(ctx, t, time);
  drawGate(ctx, world, time);
  for (const c of world.corn) drawCorn(ctx, c, time);
  for (const p of world.pies) drawPie(ctx, p);
  for (const k of world.knives) drawKnife(ctx, k, time);
  if (world.decoy) drawDecoy(ctx, world.decoy);
  drawFarmer(ctx, world.farmer, time);
  drawTurkey(ctx, world.turkey, time);
  drawParticles(ctx, world);
  ctx.restore();
}
