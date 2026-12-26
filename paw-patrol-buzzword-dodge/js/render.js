/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolBuzzwordDodge = window.PawPatrolBuzzwordDodge || {};
"use strict";

// =====================================================================
// render.js - Drawing: layout, text, pup art, backdrop, villains and effects.
// =====================================================================

// ---------------------------------------------------------------- layout
const coarse = () => window.matchMedia("(pointer: coarse)").matches || viewW < 860;
function pupScale() {
  return viewW < 520 ? 0.86 : viewW < 900 ? 1 : 1.1;
}
function groundY() {
  return viewH - (coarse() ? 104 : 44);
}
function hudBottom() {
  const h = $("hud");
  return h ? Math.max(52, Math.ceil(h.getBoundingClientRect().bottom) + 6) : 60;
}
function launcherY() {
  return hudBottom() + 4;
}
function playerTop() {
  return groundY() - 78 * pupScale();
}
function playerRect() {
  const s = pupScale();
  return { x: playerX - 24 * s, y: groundY() - 62 * s, w: 48 * s, h: 58 * s };
}
const hits = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function resize() {
  dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  viewW = Math.max(280, window.innerWidth);
  viewH = Math.max(240, window.innerHeight);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = viewW + "px";
  canvas.style.height = viewH + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const half = 36 * pupScale();
  playerX = clamp(playerX || viewW / 2, half, viewW - half);
  for (const h of hazards) {
    layoutPlaque(h);
    h.x = clamp(h.x, 4, Math.max(4, viewW - h.w - 4));
  }
  buildBackdrop();
  syncHud();
}

function buildBackdrop() {
  clouds = [];
  const n = Math.max(3, Math.round(viewW / 170));
  for (let i = 0; i < n; i++)
    clouds.push({
      x: Math.random() * viewW,
      y: 70 + Math.random() * Math.max(60, viewH * 0.28),
      s: 0.7 + Math.random() * 0.7,
      v: 6 + Math.random() * 8,
    });
  pawDeco = [];
}

// ---------------------------------------------------------------- text helpers
function font(size, weight) {
  ctx.font = (weight || 800) + " " + size + "px " + FONT;
}
function textW(t, size) {
  font(size);
  return Math.ceil(ctx.measureText(t).width);
}
function wrap(text, size, maxW) {
  const parts = text.split(" ");
  const lines = [];
  let cur = "";
  for (const p of parts) {
    const n = cur ? cur + " " + p : p;
    if (textW(n, size) <= maxW || !cur) cur = n;
    else {
      lines.push(cur);
      cur = p;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function layoutPlaque(h) {
  const lane = Math.max(120, 60 * pupScale() + 80);
  const maxOuter = Math.max(96, viewW - lane);
  const maxText = Math.max(50, maxOuter - 34);
  let chosen = null;
  for (const size of viewW < 520 ? [15, 13, 11] : [18, 15, 13]) {
    const lines = wrap(h.text, size, maxText);
    const widest = Math.max(...lines.map((l) => textW(l, size)));
    chosen = { lines, size, widest };
    if (widest <= maxText && lines.length <= 2) break;
  }
  const lineH = chosen.size + 7;
  h.lines = chosen.lines;
  h.size = chosen.size;
  h.w = Math.min(maxOuter, chosen.widest + 34);
  h.h = chosen.lines.length * lineH + 14;
}
function outlinedText(t, x, y, fill, stroke, size, lw) {
  font(size, 900);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = lw == null ? Math.max(3, size / 4) : lw;
  ctx.strokeStyle = stroke;
  ctx.strokeText(t, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(t, x, y);
}

// ---------------------------------------------------------------- pup art
// Draws a pup standing with feet at (cx, feetY). Local units ~ 80 tall.
function drawPup(g, cx, feetY, pup, o) {
  o = o || {};
  const s = o.scale || 1;
  const t = o.time || 0;
  const moving = !!o.moving;
  const bob = moving ? Math.abs(Math.sin(t * 14)) * 3 : Math.sin(t * 2.2) * 1.2;
  const face = o.facing || 1;
  const sad = !!o.sad;
  g.save();
  g.translate(cx, feetY);
  g.scale(s * (face < 0 ? -1 : 1), s);
  g.lineJoin = "round";
  g.lineCap = "round";
  const OUT = "#3b2a1a";

  // shadow
  g.save();
  g.globalAlpha = 0.22;
  g.fillStyle = "#000";
  g.beginPath();
  g.ellipse(0, 1, 30, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.translate(0, -bob);

  // tail
  const wag = Math.sin(t * (moving ? 18 : 7)) * 0.35;
  g.save();
  g.translate(-17, -30);
  g.rotate(-0.9 + wag);
  g.fillStyle = pup.furDark;
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(0, -10, 6, 13, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();

  // legs animation
  const step = moving ? Math.sin(t * 14) * 4 : 0;
  const leg = (x, dx) => {
    g.fillStyle = pup.fur;
    g.strokeStyle = OUT;
    g.lineWidth = 2.5;
    g.beginPath();
    g.roundRect(x - 7 + dx, -20, 14, 20, 6);
    g.fill();
    g.stroke();
    g.fillStyle = pup.muzzle;
    g.beginPath();
    g.ellipse(x + dx, -2, 8, 4, 0, 0, Math.PI * 2);
    g.fill();
  };
  leg(-10, step);
  leg(10, -step);

  // body + vest
  g.fillStyle = pup.fur;
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(-20, -46, 40, 32, 14);
  g.fill();
  g.stroke();
  g.fillStyle = pup.suit;
  g.beginPath();
  g.roundRect(-18, -45, 36, 26, 11);
  g.fill();
  g.strokeStyle = pup.suitTrim;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-17, -24);
  g.lineTo(17, -24);
  g.stroke();
  // vest badge
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(0, -33, 7, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = pup.badge;
  g.lineWidth = 2;
  g.stroke();
  drawPawIcon(g, 0, -33, 4.2, pup.badge);

  // head
  const hy = -60;
  // ears (behind head)
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.fillStyle = pup.ear;
  if (pup.ears === "point") {
    g.beginPath();
    g.moveTo(-20, hy - 8);
    g.lineTo(-24, hy - 34);
    g.lineTo(-6, hy - 20);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(20, hy - 8);
    g.lineTo(24, hy - 34);
    g.lineTo(6, hy - 20);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    const flop = moving ? Math.sin(t * 14) * 2 : 0;
    g.beginPath();
    g.ellipse(-23, hy + 2 + flop, 8, 17, 0.25, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(23, hy + 2 - flop, 8, 17, -0.25, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  g.fillStyle = pup.fur;
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(0, hy, 25, 22, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  if (pup.spots) {
    g.fillStyle = "#2b2b2b";
    g.beginPath();
    g.ellipse(-15, hy - 8, 6, 5, 0.4, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(24, hy - 6, 3.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(15, hy + 12, 4, 3, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (pup.id === "skye") {
    // lighter tuft
    g.fillStyle = "#fff3e0";
    g.beginPath();
    g.ellipse(0, hy - 18, 9, 5, 0, 0, Math.PI * 2);
    g.fill();
  }

  // muzzle
  g.fillStyle = pup.muzzle;
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(0, hy + 9, 13, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // nose
  g.fillStyle = "#2a1a12";
  g.beginPath();
  g.ellipse(0, hy + 5, 5, 3.6, 0, 0, Math.PI * 2);
  g.fill();
  // mouth
  g.strokeStyle = "#2a1a12";
  g.lineWidth = 1.8;
  g.beginPath();
  if (sad) {
    g.arc(0, hy + 16, 5, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    g.moveTo(0, hy + 8);
    g.lineTo(0, hy + 11);
    g.moveTo(-5, hy + 12);
    g.quadraticCurveTo(0, hy + 16, 5, hy + 12);
  }
  g.stroke();
  if (!sad && moving) {
    g.fillStyle = "#ff7b9c";
    g.beginPath();
    g.ellipse(0, hy + 15, 3, 2.2, 0, 0, Math.PI);
    g.fill();
  }

  // eyes
  const blink = Math.sin(t * 1.3 + pup.name.length) > 0.985;
  for (const ex of [-9, 9]) {
    if (sad) {
      g.strokeStyle = "#2a1a12";
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(ex - 3.5, hy - 6.5);
      g.lineTo(ex + 3.5, hy + 0.5);
      g.moveTo(ex + 3.5, hy - 6.5);
      g.lineTo(ex - 3.5, hy + 0.5);
      g.stroke();
    } else if (blink) {
      g.strokeStyle = "#2a1a12";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ex - 4, hy - 3);
      g.lineTo(ex + 4, hy - 3);
      g.stroke();
    } else {
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(ex, hy - 3, 5.5, 6.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = pup.id === "chase" ? "#3b6fd8" : "#4a2c17";
      g.beginPath();
      g.ellipse(ex + 0.6, hy - 2.5, 3.6, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#111";
      g.beginPath();
      g.ellipse(ex + 0.8, hy - 2.5, 2, 2.8, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(ex + 2, hy - 4.5, 1.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  // cheeks
  g.save();
  g.globalAlpha = 0.35;
  g.fillStyle = "#ff8fa3";
  g.beginPath();
  g.ellipse(-17, hy + 6, 4, 2.5, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(17, hy + 6, 4, 2.5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // gear
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  if (pup.gear === "cap") {
    g.fillStyle = pup.gearColor;
    g.beginPath();
    g.ellipse(0, hy - 15, 21, 11, 0, Math.PI, 0);
    g.lineTo(21, hy - 14);
    g.lineTo(-21, hy - 14);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = pup.gearTrim;
    g.beginPath();
    g.ellipse(7, hy - 13, 19, 4, 0.08, 0, Math.PI);
    g.fill();
    g.stroke();
    g.fillStyle = "#f2c230";
    g.beginPath();
    g.arc(0, hy - 20, 3.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (pup.gear === "helmet" || pup.gear === "hardhat") {
    g.fillStyle = pup.gearColor;
    g.beginPath();
    g.ellipse(0, hy - 12, 23, 16, 0, Math.PI, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = pup.gearTrim;
    g.beginPath();
    g.ellipse(0, hy - 12, 26, 4.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = pup.gear === "hardhat" ? "#ffe680" : "#ffffff";
    g.beginPath();
    g.roundRect(-3, hy - 28, 6, 15, 3);
    g.fill();
    if (pup.gear === "hardhat") {
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(0, hy - 20, 3, 0, Math.PI * 2);
      g.fill();
    }
  } else if (pup.gear === "goggles") {
    g.fillStyle = pup.gearColor;
    g.beginPath();
    g.roundRect(-23, hy - 24, 46, 8, 4);
    g.fill();
    g.stroke();
    g.fillStyle = "#bfe9ff";
    g.strokeStyle = "#c9558c";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(-9, hy - 20, 7, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(9, hy - 20, 7, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.8)";
    g.beginPath();
    g.arc(-11, hy - 22, 2, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawPawIcon(g, x, y, r, color) {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y + r * 0.35, r * 0.75, r * 0.6, 0, 0, Math.PI * 2);
  g.fill();
  const toes = [
    [-0.8, -0.35],
    [-0.3, -0.85],
    [0.3, -0.85],
    [0.8, -0.35],
  ];
  for (const [tx, ty] of toes) {
    g.beginPath();
    g.ellipse(x + tx * r, y + ty * r, r * 0.3, r * 0.38, tx * 0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// ---------------------------------------------------------------- backdrop
function drawCloud(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.arc(22, -8, 24, 0, Math.PI * 2);
  ctx.arc(48, 0, 18, 0, Math.PI * 2);
  ctx.rect(0, 0, 48, 16);
  ctx.fill();
  ctx.restore();
}

function drawBackdrop(dt) {
  const gy = groundY();
  const horizon = gy - Math.min(150, viewH * 0.2);
  const waterTop = horizon - Math.min(70, viewH * 0.09);

  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, waterTop);
  sky.addColorStop(0, "#3aa0ec");
  sky.addColorStop(0.6, "#7cc8f7");
  sky.addColorStop(1, "#c8ecff");
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, viewW + 40, waterTop + 20);

  // sun
  const sx = viewW * 0.16,
    sy = Math.max(hudBottom() + 70, viewH * 0.17);
  const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 90);
  glow.addColorStop(0, "rgba(255,240,150,0.85)");
  glow.addColorStop(1, "rgba(255,240,150,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe66b";
  ctx.beginPath();
  ctx.arc(sx, sy, 30, 0, Math.PI * 2);
  ctx.fill();

  // clouds
  for (const c of clouds) {
    c.x += c.v * dt;
    if (c.x > viewW + 80) c.x = -90;
    drawCloud(c.x, c.y, c.s);
  }

  // distant hills
  ctx.fillStyle = "#7cc46a";
  ctx.beginPath();
  ctx.moveTo(-20, waterTop + 10);
  ctx.quadraticCurveTo(viewW * 0.2, waterTop - 40, viewW * 0.45, waterTop + 6);
  ctx.quadraticCurveTo(viewW * 0.7, waterTop - 30, viewW + 20, waterTop + 8);
  ctx.lineTo(viewW + 20, waterTop + 20);
  ctx.lineTo(-20, waterTop + 20);
  ctx.fill();

  // bay water
  const water = ctx.createLinearGradient(0, waterTop, 0, horizon);
  water.addColorStop(0, "#2f8fdc");
  water.addColorStop(1, "#1f6fbf");
  ctx.fillStyle = water;
  ctx.fillRect(-20, waterTop, viewW + 40, horizon - waterTop + 2);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const yy = waterTop + 10 + i * ((horizon - waterTop - 12) / 3);
    ctx.beginPath();
    for (let x = -10; x < viewW + 10; x += 8) {
      const y = yy + Math.sin(x * 0.05 + time * (1.2 + i * 0.3) + i) * 2;
      if (x === -10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Lookout tower (right side, behind play)
  drawLookout(viewW * (viewW < 600 ? 0.82 : 0.84), horizon + 6, viewW < 520 ? 0.8 : 1.05);

  // bridge hint on left
  ctx.strokeStyle = "#d9534f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-5, horizon - 4);
  ctx.quadraticCurveTo(viewW * 0.12, waterTop - 30, viewW * 0.24, horizon - 4);
  ctx.stroke();

  // shore
  ctx.fillStyle = "#f3dc9a";
  ctx.fillRect(-20, horizon, viewW + 40, 16);
  const grass = ctx.createLinearGradient(0, horizon + 12, 0, viewH);
  grass.addColorStop(0, "#6cc04a");
  grass.addColorStop(1, "#4a9a34");
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.moveTo(-20, horizon + 14);
  for (let x = -20; x <= viewW + 20; x += 20) ctx.lineTo(x, horizon + 12 + Math.sin(x * 0.03) * 3);
  ctx.lineTo(viewW + 20, viewH + 20);
  ctx.lineTo(-20, viewH + 20);
  ctx.fill();

  // path where pups run
  ctx.fillStyle = "rgba(243,220,154,0.55)";
  ctx.beginPath();
  ctx.ellipse(viewW / 2, gy + 6, viewW * 0.7, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // flowers / paw prints on grass
  for (let i = 0; i < 7; i++) {
    const fx = ((i * 97 + 30) % Math.max(1, viewW - 20)) + 10;
    const fy = horizon + 30 + ((i * 53) % Math.max(10, gy - horizon - 40));
    if (i % 2) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      drawPawIcon(ctx, fx, fy, 6, "#3d7f2c");
      ctx.restore();
    } else {
      ctx.fillStyle = i % 4 ? "#ff7eb3" : "#fff";
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.arc(fx + Math.cos(k * 1.2566) * 3.5, fy + Math.sin(k * 1.2566) * 3.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffd93b";
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLookout(x, baseY, s) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  ctx.globalAlpha = 0.95;
  const OUT = "#5a3b1e";
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUT;
  // base building
  ctx.fillStyle = "#f4efe2";
  ctx.fillRect(-34, -34, 68, 34);
  ctx.strokeRect(-34, -34, 68, 34);
  ctx.fillStyle = "#d9534f";
  ctx.beginPath();
  ctx.moveTo(-40, -34);
  ctx.lineTo(0, -50);
  ctx.lineTo(40, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3b6fd8";
  ctx.fillRect(-8, -22, 16, 22);
  // tower shaft
  ctx.fillStyle = "#e9e2cf";
  ctx.fillRect(-15, -120, 30, 72);
  ctx.strokeRect(-15, -120, 30, 72);
  ctx.fillStyle = "#8fc6ef";
  for (let i = 0; i < 3; i++) ctx.fillRect(-5, -112 + i * 22, 10, 12);
  // observation deck
  ctx.fillStyle = "#f4efe2";
  ctx.fillRect(-30, -150, 60, 30);
  ctx.strokeRect(-30, -150, 60, 30);
  ctx.fillStyle = "#8fc6ef";
  ctx.fillRect(-24, -145, 14, 18);
  ctx.fillRect(-7, -145, 14, 18);
  ctx.fillRect(10, -145, 14, 18);
  // roof
  ctx.fillStyle = "#d9534f";
  ctx.beginPath();
  ctx.moveTo(-36, -150);
  ctx.lineTo(0, -176);
  ctx.lineTo(36, -150);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // antenna + periscope
  ctx.strokeStyle = "#444";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -176);
  ctx.lineTo(0, -196);
  ctx.stroke();
  ctx.fillStyle = "#f2c230";
  ctx.beginPath();
  ctx.arc(0, -198, 4, 0, Math.PI * 2);
  ctx.fill();
  // paw emblem
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(0, -42, 0.1, 0, 1);
  ctx.fill();
  drawPawIcon(ctx, 24, -42, 5, "#3b6fd8");
  ctx.restore();
}

// ---------------------------------------------------------------- villains
function drawLauncher() {
  const y = launcherY();
  const cx = viewW / 2;
  const s = viewW < 520 ? 0.8 : 1;
  ctx.save();
  // Buzzword-Bot: hovering box drone
  const hover = Math.sin(time * 3) * 3;
  ctx.translate(cx, y + 26 * s + hover);
  ctx.scale(s, s);
  const mood = botMood > 0;
  // rotor
  ctx.strokeStyle = "#444";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, -30);
  ctx.stroke();
  ctx.fillStyle = "#9ad0f5";
  const rw = 22 + Math.sin(time * 30) * 8;
  ctx.beginPath();
  ctx.ellipse(0, -31, rw, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // body
  ctx.fillStyle = "#6b4fa8";
  ctx.strokeStyle = "#2d1f4d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-30, -22, 60, 42, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#1b1233";
  ctx.beginPath();
  ctx.roundRect(-22, -15, 44, 20, 6);
  ctx.fill();
  // eyes
  ctx.fillStyle = mood ? "#ff4d6d" : "#5cff9d";
  ctx.beginPath();
  ctx.arc(-10, -6, 4.5, 0, Math.PI * 2);
  ctx.arc(10, -6, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5cff9d";
  if (mood) ctx.strokeStyle = "#ff4d6d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (mood) {
    ctx.moveTo(-8, 9);
    ctx.quadraticCurveTo(0, 3, 8, 9);
  } else {
    ctx.moveTo(-8, 4);
    ctx.quadraticCurveTo(0, 10, 8, 4);
  }
  ctx.stroke();
  // label
  ctx.fillStyle = "#ffd93b";
  font(7, 900);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BUZZWORD-BOT", 0, 15);
  // arms that drop words
  ctx.strokeStyle = "#2d1f4d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-42, 10 + Math.sin(time * 5) * 2);
  ctx.moveTo(30, 0);
  ctx.lineTo(42, 10 - Math.sin(time * 5) * 2);
  ctx.stroke();
  ctx.restore();

  // Mayor Humdinger in a little purple blimp to the side (desktop / wide) or small on left
  if (viewW >= 360) {
    const hx = viewW >= 700 ? cx - 190 : Math.max(46, cx - 120);
    const hy = y + 30 + Math.sin(time * 2 + 1) * 4;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(s * 0.9, s * 0.9);
    ctx.fillStyle = "#7a3fb5";
    ctx.strokeStyle = "#3d1d63";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.lineTo(-56, -12);
    ctx.lineTo(-52, 0);
    ctx.lineTo(-56, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // basket
    ctx.fillStyle = "#c89b5a";
    ctx.fillRect(-12, 24, 24, 14);
    ctx.strokeRect(-12, 24, 24, 14);
    ctx.beginPath();
    ctx.moveTo(-10, 22);
    ctx.lineTo(-8, 25);
    ctx.moveTo(10, 22);
    ctx.lineTo(8, 25);
    ctx.stroke();
    // Humdinger head
    ctx.fillStyle = "#f1c9a5";
    ctx.beginPath();
    ctx.arc(0, 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e8e0d0";
    ctx.beginPath();
    ctx.ellipse(0, 15, 11, 5, 0, Math.PI, 0);
    ctx.fill(); // hair
    ctx.fillStyle = "#222";
    ctx.fillRect(-4, 21, 2, 2);
    ctx.fillRect(2, 21, 2, 2);
    ctx.fillStyle = "#fff";
    font(9, 900);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("HA!", 0, -1);
    ctx.restore();
  }
  // kittens on the other side (small)
  if (viewW >= 360) {
    const kx = viewW >= 700 ? cx + 190 : Math.min(viewW - 40, cx + 120);
    const ky = y + 30 + Math.sin(time * 2.4 + 2) * 4;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.scale(s * 0.85, s * 0.85);
    const cols = ["#9aa0a6", "#f4a460", "#555"];
    for (let i = 0; i < 3; i++) {
      const ox = (i - 1) * 22,
        oy = i === 1 ? -6 : 4;
      ctx.fillStyle = cols[i];
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox - 9, oy - 5);
      ctx.lineTo(ox - 7, oy - 15);
      ctx.lineTo(ox - 2, oy - 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox + 9, oy - 5);
      ctx.lineTo(ox + 7, oy - 15);
      ctx.lineTo(ox + 2, oy - 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b6f542";
      ctx.beginPath();
      ctx.arc(ox - 3.5, oy - 1, 2, 0, Math.PI * 2);
      ctx.arc(ox + 3.5, oy - 1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- effects
function burst(x, y, colors, n, opts) {
  const o = opts || {};
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (o.speed || 60) + Math.random() * (o.spread || 200);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 50,
      life: 0.45 + Math.random() * 0.45,
      max: 0.9,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 4 + Math.random() * 5,
      kind: o.kind || (Math.random() < 0.35 ? "paw" : "dot"),
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 8,
    });
  }
  if (particles.length > 220) particles.splice(0, particles.length - 220);
}
function confettiBurst(n) {
  const colors = ["#ffd93b", "#ff6b6b", "#4dabf7", "#69db7c", "#f783ac", "#ffffff"];
  for (let i = 0; i < n; i++)
    confetti.push({
      x: Math.random() * viewW,
      y: -20 - Math.random() * viewH * 0.4,
      vx: (Math.random() - 0.5) * 60,
      vy: 90 + Math.random() * 120,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 10,
      color: colors[i % colors.length],
      life: 4,
    });
}
function floater(x, y, text, color, size) {
  floaters.push({
    x: clamp(x, 50, viewW - 50),
    y,
    text,
    life: 1.0,
    color: color || "#fff",
    size: size || 16,
  });
}
function showBanner(text, sub, life) {
  banner = { text, sub: sub || "", life: life || 1.8 };
}

// ---------------------------------------------------------------- drawing
function drawHazard(h) {
  if (h.y + h.h < hudBottom() - 10) return;
  // fade hazards once they have safely passed the pup, so they don't pile up behind the touch buttons
  const fadeStart = groundY() + 6;
  ctx.save();
  if (h.y > fadeStart) ctx.globalAlpha = Math.max(0, 1 - (h.y - fadeStart) / 40);
  const cx = h.x + h.w / 2,
    cy = h.y + h.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(h.rot + Math.sin(time * 2 + h.sway) * 0.02);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.roundRect(-h.w / 2 + 3, -h.h / 2 + 5, h.w, h.h, 10);
  ctx.fill();
  ctx.fillStyle = h.killer ? "#ff2d55" : h.color;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-h.w / 2, -h.h / 2, h.w, h.h, 10);
  ctx.fill();
  ctx.stroke();
  // little kitten ears on top to show the Kitten Catastrophe Crew dropped it
  ctx.fillStyle = h.killer ? "#ff2d55" : h.color;
  ctx.beginPath();
  ctx.moveTo(-h.w / 2 + 8, -h.h / 2 + 1);
  ctx.lineTo(-h.w / 2 + 13, -h.h / 2 - 8);
  ctx.lineTo(-h.w / 2 + 19, -h.h / 2 + 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(h.w / 2 - 19, -h.h / 2 + 1);
  ctx.lineTo(h.w / 2 - 13, -h.h / 2 - 8);
  ctx.lineTo(h.w / 2 - 8, -h.h / 2 + 1);
  ctx.closePath();
  ctx.fill();
  const lineH = h.size + 7;
  let ty = -(h.lines.length * lineH) / 2 + lineH / 2;
  for (const l of h.lines) {
    outlinedText(l.toUpperCase(), 0, ty + 1, "#ffffff", "rgba(0,0,0,0.35)", h.size, 3);
    ty += lineH;
  }
  ctx.restore();
  ctx.restore();
}

function drawBoneShape(g, len, thick, color, outline) {
  g.fillStyle = color;
  g.strokeStyle = outline;
  g.lineWidth = 2.5;
  g.beginPath();
  const L = len / 2,
    r = thick * 0.62;
  g.moveTo(-L + r * 0.6, -thick / 2);
  g.lineTo(L - r * 0.6, -thick / 2);
  g.arc(L - r * 0.4, -r * 0.55, r * 0.7, -Math.PI * 0.6, Math.PI * 0.5);
  g.arc(L - r * 0.4, r * 0.55, r * 0.7, -Math.PI * 0.5, Math.PI * 0.6);
  g.lineTo(-L + r * 0.6, thick / 2);
  g.arc(-L + r * 0.4, r * 0.55, r * 0.7, Math.PI * 0.4, Math.PI * 1.5);
  g.arc(-L + r * 0.4, -r * 0.55, r * 0.7, Math.PI * 0.5, Math.PI * 1.6);
  g.closePath();
  g.fill();
  g.stroke();
}

function drawPickup(p) {
  if (p.y + p.r < hudBottom() - 10) return;
  const pFade = groundY() + 6;
  ctx.save();
  if (p.y > pFade) ctx.globalAlpha = Math.max(0, 1 - (p.y - pFade) / 40);
  const bob = Math.sin(time * 4 + p.phase) * 3;
  const x = p.x,
    y = p.y + bob,
    r = p.r;
  ctx.save();
  ctx.translate(x, y);
  // glow halo so pickups pop against the background
  const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.7);
  halo.addColorStop(0, "rgba(255,255,255,0.75)");
  halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
  ctx.fill();

  if (p.type === "treat") {
    ctx.rotate(Math.sin(time * 3 + p.phase) * 0.2);
    drawBoneShape(ctx, r * 2, r * 0.8, "#d9a35f", "#7a4e1d");
    ctx.fillStyle = "#f6e3bf";
    ctx.beginPath();
    ctx.arc(-3, -1, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.type === "bone") {
    ctx.rotate(Math.sin(time * 3 + p.phase) * 0.25);
    drawBoneShape(ctx, r * 2.1, r * 0.85, "#ffd23b", "#a8760a");
    ctx.fillStyle = "#fffbe0";
    ctx.beginPath();
    ctx.arc(-r * 0.4, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    const tw = (Math.sin(time * 6 + p.phase) + 1) / 2;
    ctx.globalAlpha = 0.4 + tw * 0.6;
    drawStar(ctx, r * 0.8, -r * 0.8, 4 + tw * 2, "#ffffff");
    ctx.globalAlpha = 1;
  } else if (p.type === "badge") {
    // shield badge
    ctx.fillStyle = "#f2c230";
    ctx.strokeStyle = "#0d3b66";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 0.8);
    ctx.lineTo(r * 0.85, -r * 0.8);
    ctx.lineTo(r * 0.85, r * 0.1);
    ctx.quadraticCurveTo(r * 0.7, r * 0.8, 0, r * 1.05);
    ctx.quadraticCurveTo(-r * 0.7, r * 0.8, -r * 0.85, r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1f4fa3";
    ctx.beginPath();
    ctx.arc(0, -r * 0.05, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    drawPawIcon(ctx, 0, -r * 0.05, r * 0.38, "#ffffff");
  } else {
    // Pup Pad power-up: little tablet with colored screen + icon
    const col = p.type === "shield" ? "#3aa0ff" : p.type === "magnet" ? "#e0457b" : "#7b5cff";
    ctx.fillStyle = "#ffd93b";
    ctx.strokeStyle = "#0d3b66";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-r * 0.85, -r, r * 1.7, r * 2, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(-r * 0.62, -r * 0.72, r * 1.24, r * 1.3, 3);
    ctx.fill();
    drawPawIcon(ctx, 0, r * 0.8, 2.6, "#0d3b66");
    ctx.fillStyle = "#fff";
    font(15, 900);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.type === "shield" ? "🛡" : p.type === "magnet" ? "🧲" : "⏳", 0, -r * 0.05);
  }
  ctx.restore();
  ctx.restore();
}

function drawStar(g, x, y, r, color) {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 ? r * 0.4 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.restore();
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = clamp(p.life / 0.4, 0, 1);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === "paw") drawPawIcon(ctx, 0, 0, p.size * 0.8, p.color);
    else if (p.kind === "star") drawStar(ctx, 0, 0, p.size, p.color);
    else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const c of confetti) {
    ctx.save();
    ctx.globalAlpha = clamp(c.life, 0, 1);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawPlayer() {
  const pup = pupById(State.pup);
  const s = pupScale();
  const moving = State.mode === "play" && Math.abs(playerVX) > 30;
  // trail
  for (const t of trail) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - (time - t.born) / 1.4, 0, 1) * 0.55;
    drawPawIcon(ctx, t.x, t.y, 5, t.color);
    ctx.restore();
  }
  ctx.save();
  if (State.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  drawPup(ctx, playerX, groundY(), pup, { scale: s, time, moving, facing, sad: State.mode === "over" });
  ctx.restore();
  if (State.shield && State.mode !== "title") {
    ctx.save();
    const rr = 50 * s;
    const cy = groundY() - 42 * s;
    const grad = ctx.createRadialGradient(playerX, cy, rr * 0.6, playerX, cy, rr);
    grad.addColorStop(0, "rgba(120,200,255,0.05)");
    grad.addColorStop(1, "rgba(120,200,255,0.38)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(playerX, cy, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 30;
    ctx.beginPath();
    ctx.arc(playerX, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (State.magnet > 0 && State.mode === "play") {
    ctx.save();
    ctx.strokeStyle = "rgba(224,69,123,0.55)";
    ctx.lineWidth = 2;
    const rad = 60 * s + ((time * 60) % 40);
    ctx.globalAlpha = 1 - ((time * 60) % 40) / 40;
    ctx.beginPath();
    ctx.arc(playerX, groundY() - 40 * s, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFloaters() {
  for (const f of floaters) {
    ctx.save();
    ctx.globalAlpha = clamp(f.life * 1.4, 0, 1);
    outlinedText(f.text, f.x, f.y, f.color, "#0d3b66", f.size, 4);
    ctx.restore();
  }
}

function drawBanner() {
  if (banner.life <= 0 || State.mode !== "play") return;
  const a = clamp(banner.life / 0.4, 0, 1);
  const y = viewH * 0.36;
  ctx.save();
  ctx.globalAlpha = a;
  font(viewW < 520 ? 18 : 26, 900);
  const w = Math.min(viewW - 24, ctx.measureText(banner.text).width + 44);
  ctx.fillStyle = "rgba(255,253,245,0.94)";
  ctx.strokeStyle = "#0d3b66";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(viewW / 2 - w / 2, y - 30, w, banner.sub ? 64 : 50, 18);
  ctx.fill();
  ctx.stroke();
  outlinedText(banner.text, viewW / 2, y - 6, "#1565c0", "#ffd93b", viewW < 520 ? 18 : 26, 3);
  if (banner.sub) {
    font(12, 800);
    ctx.fillStyle = "#d62839";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(banner.sub, viewW / 2, y + 20);
  }
  ctx.restore();
}

function draw(dt) {
  const sx = shake ? Math.sin(time * 45) * shake : 0;
  const sy = shake ? Math.cos(time * 39) * shake : 0;
  ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
  drawBackdrop(dt);
  drawLauncher();
  if (State.slow > 0 && State.mode === "play") {
    ctx.fillStyle = "rgba(123,92,255,0.12)";
    ctx.fillRect(-20, -20, viewW + 40, viewH + 40);
  }
  for (const p of pickups) drawPickup(p);
  for (const h of hazards) drawHazard(h);
  drawPlayer();
  drawParticles();
  drawFloaters();
  drawBanner();
  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = flash * 0.7;
    ctx.fillStyle = flashColor;
    ctx.fillRect(-20, -20, viewW + 40, viewH + 40);
    ctx.restore();
  }
}

function frame(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
  lastTs = ts;
  update(dt);
  draw(dt);
  requestAnimationFrame(frame);
}
