/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolRescue = window.PawPatrolRescue || {};
"use strict";

// =====================================================================
// render.js - Drawing: layout, text, Adventure Bay backdrop, pups, treats and silly obstacles.
// =====================================================================

// ---------------------------------------------------------------- layout
const coarse = () => {
  try {
    if (window.matchMedia("(pointer: coarse)").matches) return true;
    if (window.matchMedia("(any-pointer: fine)").matches && viewW >= 900) return false;
  } catch (e) {}
  return viewW < 900;
};
function pupScale() {
  return viewW < 520 ? 1.0 : viewW < 900 ? 1.15 : 1.3;
}
function groundY() {
  return viewH - (coarse() ? 110 : 48);
}
function hudBottom() {
  let b = 56;
  for (const el of [$("hud"), progressWrap]) {
    if (!el || el.hidden || getComputedStyle(el).display === "none") continue;
    b = Math.max(b, Math.ceil(el.getBoundingClientRect().bottom));
  }
  return b + 6;
}
function spawnY() {
  return hudBottom() + 10;
}
function playerRect() {
  const s = pupScale();
  return { x: playerX - 26 * s, y: groundY() - 64 * s, w: 52 * s, h: 60 * s };
}

function resize() {
  dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  viewW = Math.max(280, window.innerWidth);
  viewH = Math.max(240, window.innerHeight);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = viewW + "px";
  canvas.style.height = viewH + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const half = 40 * pupScale();
  playerX = clamp(playerX || viewW / 2, half, viewW - half);
  buildBackdrop();
  syncHud();
  document.body.classList.toggle("desktop-fine", window.innerWidth >= 900 && !coarse());
}

function buildBackdrop() {
  clouds = [];
  const n = Math.max(3, Math.round(viewW / 170));
  for (let i = 0; i < n; i++)
    clouds.push({
      x: Math.random() * viewW,
      y: 150 + Math.random() * Math.max(60, viewH * 0.22),
      s: 0.7 + Math.random() * 0.7,
      v: 6 + Math.random() * 8,
    });
}

// ---------------------------------------------------------------- text helpers
function font(size, weight) {
  ctx.font = (weight || 800) + " " + size + "px " + FONT;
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

  const sky = ctx.createLinearGradient(0, 0, 0, waterTop);
  sky.addColorStop(0, "#3aa0ec");
  sky.addColorStop(0.6, "#7cc8f7");
  sky.addColorStop(1, "#c8ecff");
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, viewW + 40, waterTop + 20);

  const sx = viewW * 0.14,
    sy = Math.max(hudBottom() + 120, viewH * 0.2);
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
  // happy sun face
  ctx.fillStyle = "#b8860b";
  ctx.beginPath();
  ctx.arc(sx - 9, sy - 4, 3, 0, Math.PI * 2);
  ctx.arc(sx + 9, sy - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sx, sy + 3, 10, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  for (const c of clouds) {
    c.x += c.v * dt;
    if (c.x > viewW + 80) c.x = -90;
    drawCloud(c.x, c.y, c.s);
  }

  ctx.fillStyle = "#7cc46a";
  ctx.beginPath();
  ctx.moveTo(-20, waterTop + 10);
  ctx.quadraticCurveTo(viewW * 0.2, waterTop - 40, viewW * 0.45, waterTop + 6);
  ctx.quadraticCurveTo(viewW * 0.7, waterTop - 30, viewW + 20, waterTop + 8);
  ctx.lineTo(viewW + 20, waterTop + 20);
  ctx.lineTo(-20, waterTop + 20);
  ctx.fill();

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

  const lx = viewW * (viewW < 600 ? 0.82 : 0.86);
  const ls = viewW < 520 ? 0.8 : 1.05;
  drawLookout(lx, horizon + 6, ls);
  drawNameBanner(lx, horizon + 6 - 178 * ls);

  ctx.strokeStyle = "#d9534f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-5, horizon - 4);
  ctx.quadraticCurveTo(viewW * 0.12, waterTop - 30, viewW * 0.24, horizon - 4);
  ctx.stroke();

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

  ctx.fillStyle = "rgba(243,220,154,0.55)";
  ctx.beginPath();
  ctx.ellipse(viewW / 2, gy + 6, viewW * 0.7, 20, 0, 0, Math.PI * 2);
  ctx.fill();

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
  ctx.fillStyle = "#e9e2cf";
  ctx.fillRect(-15, -120, 30, 72);
  ctx.strokeRect(-15, -120, 30, 72);
  ctx.fillStyle = "#8fc6ef";
  for (let i = 0; i < 3; i++) ctx.fillRect(-5, -112 + i * 22, 10, 12);
  ctx.fillStyle = "#f4efe2";
  ctx.fillRect(-30, -150, 60, 30);
  ctx.strokeRect(-30, -150, 60, 30);
  ctx.fillStyle = "#8fc6ef";
  ctx.fillRect(-24, -145, 14, 18);
  ctx.fillRect(-7, -145, 14, 18);
  ctx.fillRect(10, -145, 14, 18);
  ctx.fillStyle = "#d9534f";
  ctx.beginPath();
  ctx.moveTo(-36, -150);
  ctx.lineTo(0, -176);
  ctx.lineTo(36, -150);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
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
  drawPawIcon(ctx, 24, -42, 5, "#3b6fd8");
  ctx.restore();
}

// Banner strung up beside the Lookout: "CHRISTOPHER'S ADVENTURE BAY"
function drawNameBanner(lx, topY) {
  const mobile = viewW < 640;
  const bw = mobile ? Math.min(viewW - 24, 330) : 400;
  const bh = mobile ? 50 : 58;
  const cx = mobile ? viewW / 2 : clamp(lx - 60 - bw / 2, bw / 2 + 10, viewW / 2 + 60);
  const cy = Math.max(hudBottom() + bh / 2 + 14, topY + (mobile ? 10 : 30)) + Math.sin(time * 1.4) * 2;
  ctx.save();
  // strings to poles / tower
  ctx.strokeStyle = "#5a3b1e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2, cy - bh / 2 + 6);
  ctx.lineTo(cx - bw / 2 - 14, cy - bh / 2 - 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + bw / 2, cy - bh / 2 + 6);
  ctx.lineTo(mobile ? cx + bw / 2 + 14 : lx, cy - bh / 2 - 12);
  ctx.stroke();
  for (const px of [cx - bw / 2 - 14, cx + bw / 2 + 14]) {
    if (!mobile && px > cx) break;
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(px - 3, cy - bh / 2 - 16, 6, bh + 30);
    ctx.fillStyle = "#ffd93b";
    ctx.beginPath();
    ctx.arc(px, cy - bh / 2 - 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // banner cloth with scalloped bottom
  ctx.fillStyle = "#fff7d6";
  ctx.strokeStyle = "#d62839";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2, cy - bh / 2);
  ctx.lineTo(cx + bw / 2, cy - bh / 2);
  ctx.lineTo(cx + bw / 2, cy + bh / 2 - 6);
  const sc = 6,
    sw = bw / sc;
  for (let i = sc; i > 0; i--)
    ctx.quadraticCurveTo(
      cx - bw / 2 + (i - 0.5) * sw,
      cy + bh / 2 + 6,
      cx - bw / 2 + (i - 1) * sw,
      cy + bh / 2 - 6,
    );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // bunting triangles along the top
  const cols = ["#d62839", "#ffd93b", "#3b6fd8", "#5fd35f", "#f27fb2"];
  for (let i = 0; i < 10; i++) {
    const x0 = cx - bw / 2 + 4 + i * ((bw - 8) / 10);
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(x0, cy - bh / 2 + 2);
    ctx.lineTo(x0 + (bw - 8) / 10, cy - bh / 2 + 2);
    ctx.lineTo(x0 + (bw - 8) / 20, cy - bh / 2 + 11);
    ctx.closePath();
    ctx.fill();
  }
  const size = mobile ? 19 : 23;
  outlinedText("CHRISTOPHER'S", cx, cy - 3, "#1565c0", "#ffffff", size, 4);
  outlinedText("ADVENTURE BAY", cx, cy + size - 1, "#d62839", "#ffffff", size - 3, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- item art
function starPath(g, x, y, r, points, inner) {
  const n = points || 5,
    k = inner || 0.48;
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 ? r * k : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
}
function drawStar(g, x, y, r, color) {
  g.save();
  g.fillStyle = color;
  starPath(g, x, y, r, 4, 0.4);
  g.fill();
  g.restore();
}
function drawSparkle(g, x, y, r, color) {
  drawStar(g, x, y, r, color);
}

// shield-shaped PAW badge
function drawBadgeShape(g, r, fill, ring, paw) {
  g.fillStyle = fill;
  g.strokeStyle = "#0d3b66";
  g.lineWidth = Math.max(2.5, r * 0.1);
  g.beginPath();
  g.moveTo(-r * 0.85, -r * 0.8);
  g.lineTo(r * 0.85, -r * 0.8);
  g.lineTo(r * 0.85, r * 0.1);
  g.quadraticCurveTo(r * 0.7, r * 0.8, 0, r * 1.05);
  g.quadraticCurveTo(-r * 0.7, r * 0.8, -r * 0.85, r * 0.1);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = ring;
  g.beginPath();
  g.arc(0, -r * 0.05, r * 0.55, 0, Math.PI * 2);
  g.fill();
  drawPawIcon(g, 0, -r * 0.05, r * 0.38, paw);
}

function drawRainbowBadge(g, r) {
  const cols = ["#ff5a5f", "#ff9f1c", "#ffd93b", "#5fd35f", "#3aa0ff", "#9b5de5"];
  g.save();
  for (let i = cols.length - 1; i >= 0; i--) {
    g.strokeStyle = cols[i];
    g.lineWidth = r * 0.13;
    g.beginPath();
    g.arc(0, r * 0.35, r * (0.55 + i * 0.12), Math.PI, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = "#fff";
  g.strokeStyle = "#cfd8e3";
  g.lineWidth = 1.5;
  for (const cx of [-r * 0.95, r * 0.95]) {
    g.beginPath();
    g.arc(cx, r * 0.38, r * 0.22, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.translate(0, r * 0.12);
  drawBadgeShape(g, r * 0.78, "#ffd93b", "#1f4fa3", "#ffffff");
  g.restore();
}

function drawTreatBone(g, r) {
  g.save();
  g.rotate(-0.35);
  drawBoneShape(g, r * 2.1, r * 0.85, "#e8b46a", "#7a4e1d");
  g.fillStyle = "#fff3d6";
  g.beginPath();
  g.arc(-r * 0.35, -r * 0.12, r * 0.12, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // little red bow so it reads as a "treat"
  g.fillStyle = "#e63946";
  g.strokeStyle = "#8f1d1d";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, -r * 0.55);
  g.lineTo(-r * 0.42, -r * 0.85);
  g.lineTo(-r * 0.42, -r * 0.3);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(0, -r * 0.55);
  g.lineTo(r * 0.42, -r * 0.85);
  g.lineTo(r * 0.42, -r * 0.3);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(0, -r * 0.55, r * 0.14, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

function drawGoldenBone(g, r) {
  g.save();
  g.rotate(-0.3);
  drawBoneShape(g, r * 2.2, r * 0.9, "#ffd23b", "#a8760a");
  g.fillStyle = "#fffbe0";
  g.beginPath();
  g.arc(-r * 0.45, -r * 0.12, r * 0.13, 0, Math.PI * 2);
  g.fill();
  g.restore();
  const tw = (Math.sin(time * 6) + 1) / 2;
  g.save();
  g.globalAlpha = 0.5 + tw * 0.5;
  drawSparkle(g, r * 0.85, -r * 0.85, r * (0.22 + tw * 0.1), "#ffffff");
  g.restore();
}

function drawGoldenStar(g, r, phase) {
  g.save();
  g.rotate(Math.sin(time * 2 + (phase || 0)) * 0.2);
  g.fillStyle = "#ffd23b";
  g.strokeStyle = "#b8860b";
  g.lineWidth = 3;
  g.lineJoin = "round";
  starPath(g, 0, 0, r * 1.15, 5, 0.48);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff3a0";
  starPath(g, 0, -r * 0.05, r * 0.7, 5, 0.48);
  g.fill();
  // cute face
  g.fillStyle = "#5a3b1e";
  g.beginPath();
  g.arc(-r * 0.22, -r * 0.05, r * 0.08, 0, Math.PI * 2);
  g.arc(r * 0.22, -r * 0.05, r * 0.08, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#5a3b1e";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, r * 0.08, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  g.restore();
}

function drawPupFace(g, r, pup) {
  // round token with a pup face
  g.fillStyle = pup.suit;
  g.strokeStyle = "#0d3b66";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, r * 1.05, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.beginPath();
  g.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  g.clip();
  drawPup(g, 0, r * 1.75, pup, { scale: r / 36, time: time });
  g.restore();
}

// ---- silly obstacles
function drawKitten(g, r) {
  const OUT = "#3b2a3a";
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.lineJoin = "round";
  // tail
  g.strokeStyle = "#8d939b";
  g.lineWidth = r * 0.22;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(r * 0.6, r * 0.5);
  g.quadraticCurveTo(r * 1.25, r * 0.4, r * 1.05, -r * 0.25 + Math.sin(time * 5) * r * 0.1);
  g.stroke();
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  // body
  g.fillStyle = "#a7adb5";
  g.beginPath();
  g.ellipse(0, r * 0.45, r * 0.62, r * 0.5, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#e3e6ea";
  g.beginPath();
  g.ellipse(0, r * 0.55, r * 0.34, r * 0.3, 0, 0, Math.PI * 2);
  g.fill();
  // ears
  g.fillStyle = "#a7adb5";
  g.beginPath();
  g.moveTo(-r * 0.75, -r * 0.35);
  g.lineTo(-r * 0.62, -r * 1.05);
  g.lineTo(-r * 0.2, -r * 0.68);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(r * 0.75, -r * 0.35);
  g.lineTo(r * 0.62, -r * 1.05);
  g.lineTo(r * 0.2, -r * 0.68);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = "#f5a9c0";
  g.beginPath();
  g.moveTo(-r * 0.64, -r * 0.45);
  g.lineTo(-r * 0.58, -r * 0.88);
  g.lineTo(-r * 0.34, -r * 0.66);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(r * 0.64, -r * 0.45);
  g.lineTo(r * 0.58, -r * 0.88);
  g.lineTo(r * 0.34, -r * 0.66);
  g.closePath();
  g.fill();
  // head
  g.fillStyle = "#a7adb5";
  g.beginPath();
  g.ellipse(0, -r * 0.25, r * 0.82, r * 0.66, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // stripes
  g.strokeStyle = "#7c828b";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(-r * 0.12, -r * 0.86);
  g.lineTo(-r * 0.08, -r * 0.66);
  g.moveTo(r * 0.12, -r * 0.86);
  g.lineTo(r * 0.08, -r * 0.66);
  g.moveTo(0, -r * 0.9);
  g.lineTo(0, -r * 0.7);
  g.stroke();
  // mischievous eyes
  g.fillStyle = "#b6f542";
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(-r * 0.3, -r * 0.3, r * 0.18, r * 0.2, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(r * 0.3, -r * 0.3, r * 0.18, r * 0.2, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#1b1b1b";
  g.beginPath();
  g.ellipse(-r * 0.27, -r * 0.29, r * 0.07, r * 0.15, 0, 0, Math.PI * 2);
  g.ellipse(r * 0.33, -r * 0.29, r * 0.07, r * 0.15, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-r * 0.5, -r * 0.55);
  g.lineTo(-r * 0.14, -r * 0.45);
  g.moveTo(r * 0.5, -r * 0.55);
  g.lineTo(r * 0.14, -r * 0.45);
  g.stroke();
  // nose + smirk
  g.fillStyle = "#f28aa8";
  g.beginPath();
  g.moveTo(-r * 0.09, -r * 0.08);
  g.lineTo(r * 0.09, -r * 0.08);
  g.lineTo(0, r * 0.02);
  g.closePath();
  g.fill();
  g.strokeStyle = OUT;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-r * 0.2, r * 0.1);
  g.quadraticCurveTo(0, r * 0.24, r * 0.26, r * 0.06);
  g.stroke();
  // whiskers
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-r * 0.35, 0);
  g.lineTo(-r * 0.85, -r * 0.08);
  g.moveTo(-r * 0.35, r * 0.08);
  g.lineTo(-r * 0.85, r * 0.14);
  g.moveTo(r * 0.35, 0);
  g.lineTo(r * 0.85, -r * 0.08);
  g.moveTo(r * 0.35, r * 0.08);
  g.lineTo(r * 0.85, r * 0.14);
  g.stroke();
  // paws
  g.fillStyle = "#e3e6ea";
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(-r * 0.3, r * 0.9, r * 0.2, r * 0.12, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(r * 0.3, r * 0.9, r * 0.2, r * 0.12, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

function drawPuddle(g, r) {
  g.save();
  const wob = Math.sin(time * 3) * r * 0.04;
  g.fillStyle = "#8a5a2b";
  g.strokeStyle = "#5a3b1e";
  g.lineWidth = 3;
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(-r * 1.15, r * 0.1);
  g.quadraticCurveTo(-r * 1.2, -r * 0.35 - wob, -r * 0.6, -r * 0.4);
  g.quadraticCurveTo(-r * 0.3, -r * 0.75, r * 0.1, -r * 0.45 + wob);
  g.quadraticCurveTo(r * 0.6, -r * 0.7, r * 0.85, -r * 0.3);
  g.quadraticCurveTo(r * 1.25, -r * 0.2, r * 1.15, r * 0.15);
  g.quadraticCurveTo(r * 1.1, r * 0.6, r * 0.5, r * 0.55);
  g.quadraticCurveTo(0, r * 0.8, -r * 0.5, r * 0.55);
  g.quadraticCurveTo(-r * 1.1, r * 0.6, -r * 1.15, r * 0.1);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = "#a9743f";
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.1, r * 0.35, r * 0.14, -0.2, 0, Math.PI * 2);
  g.fill();
  // silly face with tongue out
  g.fillStyle = "#fff";
  g.strokeStyle = "#3b2a1a";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(-r * 0.3, r * 0.02, r * 0.17, 0, Math.PI * 2);
  g.arc(r * 0.3, r * 0.02, r * 0.17, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#222";
  g.beginPath();
  g.arc(-r * 0.27, r * 0.05, r * 0.08, 0, Math.PI * 2);
  g.arc(r * 0.33, r * 0.05, r * 0.08, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#3b2a1a";
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(0, r * 0.18, r * 0.22, 0.1 * Math.PI, 0.9 * Math.PI);
  g.stroke();
  g.fillStyle = "#ff7b9c";
  g.strokeStyle = "#b5476a";
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(-r * 0.08, r * 0.34, r * 0.2, r * 0.22, r * 0.1);
  g.fill();
  g.stroke();
  // drips
  g.fillStyle = "#8a5a2b";
  g.beginPath();
  g.arc(-r * 0.7, r * 0.72 + Math.sin(time * 4) * 2, r * 0.08, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(r * 0.75, r * 0.66 + Math.cos(time * 4) * 2, r * 0.07, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawBeachBall(g, r, rot) {
  g.save();
  g.rotate(rot || 0);
  const R = r * 1.0;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.clip();
  const cols = ["#ff5a5f", "#ffffff", "#ffd93b", "#ffffff", "#3aa0ff", "#ffffff"];
  for (let i = 0; i < 6; i++) {
    g.fillStyle = cols[i];
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, R, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
    g.closePath();
    g.fill();
  }
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(0, 0, R * 0.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.beginPath();
  g.ellipse(-R * 0.4, -R * 0.45, R * 0.22, R * 0.12, -0.7, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = "#0d3b66";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.stroke();
  // smile
  g.save();
  g.rotate((rot || 0) * 0.3);
  g.fillStyle = "#0d3b66";
  g.beginPath();
  g.arc(-R * 0.25, -R * 0.05, R * 0.07, 0, Math.PI * 2);
  g.arc(R * 0.25, -R * 0.05, R * 0.07, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#0d3b66";
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(0, R * 0.08, R * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  g.restore();
}

function drawChickaletta(g, r) {
  const OUT = "#6b4a12";
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.lineJoin = "round";
  const step = Math.sin(time * 10) * r * 0.08;
  // feet
  g.strokeStyle = "#f28a1e";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-r * 0.25, r * 0.7);
  g.lineTo(-r * 0.25 + step, r * 0.98);
  g.moveTo(r * 0.25, r * 0.7);
  g.lineTo(r * 0.25 - step, r * 0.98);
  g.stroke();
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  // tail feathers
  g.fillStyle = "#f6c945";
  g.beginPath();
  g.moveTo(-r * 0.6, r * 0.1);
  g.lineTo(-r * 1.1, -r * 0.25);
  g.lineTo(-r * 0.95, r * 0.05);
  g.lineTo(-r * 1.15, r * 0.2);
  g.lineTo(-r * 0.6, r * 0.45);
  g.closePath();
  g.fill();
  g.stroke();
  // body
  g.fillStyle = "#ffd84d";
  g.beginPath();
  g.ellipse(0, r * 0.3, r * 0.72, r * 0.58, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // wing
  g.fillStyle = "#f2c230";
  g.beginPath();
  g.ellipse(r * 0.2, r * 0.35, r * 0.32, r * 0.22, -0.3, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // head
  g.fillStyle = "#ffd84d";
  g.beginPath();
  g.arc(r * 0.05, -r * 0.35, r * 0.52, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // comb
  g.fillStyle = "#e63946";
  g.beginPath();
  g.arc(-r * 0.15, -r * 0.86, r * 0.13, 0, Math.PI * 2);
  g.arc(r * 0.05, -r * 0.95, r * 0.15, 0, Math.PI * 2);
  g.arc(r * 0.26, -r * 0.84, r * 0.12, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // eyes
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(-r * 0.14, -r * 0.42, r * 0.14, 0, Math.PI * 2);
  g.arc(r * 0.24, -r * 0.42, r * 0.14, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#222";
  g.beginPath();
  g.arc(-r * 0.11, -r * 0.4, r * 0.07, 0, Math.PI * 2);
  g.arc(r * 0.27, -r * 0.4, r * 0.07, 0, Math.PI * 2);
  g.fill();
  // beak
  g.fillStyle = "#f28a1e";
  g.beginPath();
  g.moveTo(r * 0.0, -r * 0.24);
  g.lineTo(r * 0.2, -r * 0.12);
  g.lineTo(r * 0.0, -r * 0.02);
  g.closePath();
  g.fill();
  g.stroke();
  // wattle
  g.fillStyle = "#e63946";
  g.beginPath();
  g.ellipse(r * 0.02, r * 0.08, r * 0.08, r * 0.12, 0, 0, Math.PI * 2);
  g.fill();
}

// ---------------------------------------------------------------- items
function itemRadius() {
  return viewW < 520 ? 30 : viewW < 900 ? 34 : 38;
}

function weightedGood() {
  const total = Object.values(GOOD).reduce((a, b) => a + b.weight, 0);
  let x = Math.random() * total;
  for (const k of Object.keys(GOOD)) {
    x -= GOOD[k].weight;
    if (x <= 0) return k;
  }
  return "treat";
}

function spawnItem(opts) {
  opts = opts || {};
  const r = itemRadius();
  const silly = opts.silly != null ? opts.silly : false;
  const kind =
    opts.kind && (opts.kind === "letter" || opts.kind === "color")
      ? opts.kind
      : silly
        ? opts.kind || pick(SILLY)
        : opts.kind || weightedGood();
  const margin = r * 1.9 + 10;
  let x = opts.x != null ? opts.x : margin + Math.random() * Math.max(10, viewW - margin * 2);
  // keep new items from stacking right on top of recent ones
  if (opts.x == null) {
    for (let tries = 0; tries < 6; tries++) {
      const clash = items.some((it) => !it.gone && it.y < spawnY() + 140 && Math.abs(it.x - x) < r * 2.6);
      if (!clash) break;
      x = margin + Math.random() * Math.max(10, viewW - margin * 2);
    }
  }
  items.push({
    kind,
    silly,
    x,
    y: opts.y != null ? opts.y : spawnY() - r * 1.4,
    r,
    vy: opts.vy || 0,
    vx: 0,
    phase: Math.random() * 6.28,
    rot: Math.random() * 6.28,
    drift: silly ? (Math.random() - 0.5) * 30 : 0,
    gone: false,
    pop: 0,
    bumpCool: 0,
    pup: opts.pup || State.pup,
    decor: !!opts.decor,
    letter: opts.letter || null,
    color: opts.color || null,
    shape: opts.shape || "star",
  });
}

function fallSpeed() {
  // gentle and slow; endless missions get only a tiny bit livelier
  const base = viewH < 700 ? 62 : 78;
  return base + Math.min(18, (State.mission - 1) * 3);
}

function burst(x, y, colors, n, opts) {
  opts = opts || {};
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (opts.speed || 120) * (0.4 + Math.random() * 0.8);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - (opts.up || 40),
      life: 0.6 + Math.random() * 0.4,
      max: 1,
      size: 4 + Math.random() * 6,
      color: pick(colors),
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 8,
      kind: Math.random() < 0.35 ? "star" : Math.random() < 0.5 ? "paw" : "dot",
      grav: opts.grav == null ? 160 : opts.grav,
    });
  }
}
function confettiBurst(n) {
  const cols = ["#ffd93b", "#ff5a5f", "#3aa0ff", "#5fd35f", "#f27fb2", "#ff9f1c", "#ffffff"];
  for (let i = 0; i < n; i++)
    confetti.push({
      x: Math.random() * viewW,
      y: -20 - Math.random() * viewH * 0.4,
      vx: (Math.random() - 0.5) * 60,
      vy: 80 + Math.random() * 120,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 10,
      color: pick(cols),
      life: 3 + Math.random() * 2,
    });
}
function launchFirework() {
  const x = viewW * (0.15 + Math.random() * 0.7),
    y = viewH * (0.15 + Math.random() * 0.3);
  const col = pick(["#ffd93b", "#ff5a5f", "#8fd0ff", "#ff9ecb", "#b6f542", "#ffffff"]);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2,
      sp = 90 + Math.random() * 70;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1.1 + Math.random() * 0.4,
      size: 4 + Math.random() * 3,
      color: i % 3 ? col : "#fff",
      rot: 0,
      vr: 0,
      kind: i % 2 ? "star" : "dot",
      grav: 50,
    });
  }
  tone(300, 0, 0.25, 0.05, "sine", 900);
  noiseBurst(0.2, 0.2, 0.05, 2500);
}

// ---------------------------------------------------------------- drawing
function drawItem(it) {
  if (it.gone) return; // caught items vanish at once; particles + confetti show the catch
  const r = it.r;
  let alpha = 1;
  if (it.gone) alpha = Math.max(0, 1 - it.pop / 0.3);
  const passY = groundY() - it.r * 1.25;
  if (!it.decor && it.y > passY) alpha *= Math.max(0, 1 - (it.y - passY) / (it.r * 0.9));
  const bob = Math.sin(time * 3 + it.phase) * 3;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(it.x, it.y + bob);
  if (it.gone) ctx.scale(1 + it.pop * 2, 1 + it.pop * 2);
  if (!it.silly) {
    const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9);
    halo.addColorStop(0, "rgba(255,255,230,0.85)");
    halo.addColorStop(1, "rgba(255,255,230,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  if (!it.silly) ctx.rotate(Math.sin(time * 2 + it.phase) * 0.12);
  if (it.silly && it.kind !== "ball") ctx.rotate(Math.sin(time * 3 + it.phase) * 0.12);
  if (it.kind === "bone") drawGoldenBone(ctx, r);
  else if (it.kind === "treat") drawTreatBone(ctx, r);
  else if (it.kind === "star") drawGoldenStar(ctx, r, it.phase);
  else if (it.kind === "pup") drawPupFace(ctx, r, pupById(it.pup));
  else if (it.kind === "kitten") drawKitten(ctx, r);
  else if (it.kind === "puddle") drawPuddle(ctx, r);
  else if (it.kind === "ball") drawBeachBall(ctx, r, it.rot);
  else if (it.kind === "chick") drawChickaletta(ctx, r);
  else if (it.kind === "letter") drawLetterBubble(ctx, r * 1.02, it.letter);
  else if (it.kind === "color") drawColorShape(ctx, r, it.color, it.shape);
  ctx.restore();

  if (
    it.kind === "letter" &&
    !it.gone &&
    State.game === "spell" &&
    it.letter === NAME_LETTERS[Learn.spellIdx]
  ) {
    const pulse = (Math.sin(time * 5 + it.phase) + 1) / 2;
    ctx.save();
    const hg = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 2.1);
    hg.addColorStop(0, "rgba(255,236,120," + (0.55 + pulse * 0.3) + ")");
    hg.addColorStop(1, "rgba(255,236,120,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,200,40," + (0.6 + pulse * 0.4) + ")";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -time * 20;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let k = 0; k < 4; k++) {
      const a = time * 1.6 + (k * Math.PI) / 2;
      drawSparkle(ctx, Math.cos(a) * r * 1.55, Math.sin(a) * r * 1.55, 5 + pulse * 3, "#fff6b0");
    }
    ctx.restore();
  }
  if (it.kind === "color" && !it.gone && State.game === "color" && it.color === Learn.color) {
    const pulse = (Math.sin(time * 5 + it.phase) + 1) / 2;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255," + (0.55 + pulse * 0.4) + ")";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -time * 20;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (it.kind === "color") {
    const word = COLORS[it.color].name;
    const size = Math.round(r * 0.62);
    const wy = r * 1.6;
    font(size, 900);
    const tw = ctx.measureText(word).width;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.strokeStyle = "#0d3b66";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-tw / 2 - 10, wy - size * 0.72, tw + 20, size * 1.4, size * 0.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS[it.color].dark;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(word, 0, wy + 1);
  } else if (!it.silly && it.kind !== "letter") {
    // big simple word label under the picture
    const word = GOOD[it.kind].word;
    const size = Math.round(r * 0.72);
    const wy = r * 1.55;
    font(size, 900);
    const tw = ctx.measureText(word).width;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.strokeStyle = "#0d3b66";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-tw / 2 - 10, wy - size * 0.72, tw + 20, size * 1.4, size * 0.6);
    ctx.fill();
    ctx.stroke();
    const fill =
      it.kind === "star" || it.kind === "bone" ? "#e07b00" : it.kind === "pup" ? "#1565c0" : "#c2410c";
    ctx.fillStyle = fill;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(word, 0, wy + 1);
  }
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = clamp(p.life / 0.5, 0, 1);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === "paw") drawPawIcon(ctx, 0, 0, p.size * 0.8, p.color);
    else if (p.kind === "star") drawSparkle(ctx, 0, 0, p.size, p.color);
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
  if (State.mode === "title" || State.mode === "celebrate") return;
  const s = pupScale();
  const gy = groundY();
  let yOff = 0,
    squash = 1;
  if (bounceT > 0) {
    const k = bounceT / 0.6;
    yOff = -Math.abs(Math.sin((1 - k) * Math.PI * 2)) * 26 * s * k;
    squash = 1 + Math.sin((1 - k) * Math.PI * 4) * 0.06;
  }
  if (hopT > 0) yOff -= Math.sin((1 - hopT / 0.35) * Math.PI) * 14 * s;
  const moving = Math.abs(playerVX) > 20;
  ctx.save();
  ctx.translate(playerX, gy + yOff);
  ctx.scale(1 / squash, squash);
  ctx.translate(-playerX, -(gy + yOff));
  drawPup(ctx, playerX, gy + yOff, pupById(State.pup), { scale: s, time, moving, facing });
  ctx.restore();

  // giggle: floating "hee hee" bubbles and a dizzy star swirl
  if (giggleT > 0) {
    const k = giggleT;
    ctx.save();
    ctx.globalAlpha = clamp(k, 0, 1);
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + i * 2.1;
      drawSparkle(
        ctx,
        playerX + Math.cos(a) * 26 * s,
        gy - 96 * s + yOff + Math.sin(a) * 7 * s,
        6 * s,
        "#ffd93b",
      );
    }
    ctx.restore();
  }
  for (const rp of ripples) {
    if (rp.kind === "tap") {
      ctx.save();
      ctx.globalAlpha = clamp(rp.life / 0.5, 0, 1);
      ctx.strokeStyle = "#ffd93b";
      ctx.lineWidth = 5;
      const tr = (1 - rp.life / 0.5) * 34 + 10;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, tr, 0, Math.PI * 2);
      ctx.stroke();
      drawPawIcon(ctx, rp.x, rp.y, 12, "rgba(255,255,255,0.9)");
      ctx.restore();
      continue;
    }
    ctx.save();
    ctx.globalAlpha = clamp(rp.life / 0.6, 0, 1);
    ctx.strokeStyle = rp.kind === "puddle" ? "#8a5a2b" : "#ffffff";
    ctx.lineWidth = 4;
    const rr = (1 - rp.life / 0.6) * 60 * s + 20;
    ctx.beginPath();
    ctx.ellipse(rp.x, rp.y, rr, rr * 0.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFloaters() {
  for (const f of floaters) {
    ctx.save();
    ctx.globalAlpha = clamp(f.life / 0.4, 0, 1);
    outlinedText(f.text, f.x, f.y, "#ffd93b", "#0d3b66", f.size, 5);
    ctx.restore();
  }
}

function drawBanner() {
  if (banner.life <= 0 || State.mode !== "play") return;
  const k = banner.life / (banner.max || 1.8);
  const a = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k / 0.25);
  const size = viewW < 520 ? 30 : 40;
  const y = hudBottom() + (viewH - hudBottom()) * 0.3;
  ctx.save();
  ctx.globalAlpha = clamp(a, 0, 1);
  font(size, 900);
  const w = Math.min(
    viewW - 20,
    Math.max(ctx.measureText(banner.text).width, banner.sub ? ctx.measureText(banner.sub).width * 0.62 : 0) +
      60,
  );
  const h = banner.sub ? size * 2.3 : size * 1.7;
  ctx.fillStyle = "rgba(255,253,245,0.95)";
  ctx.strokeStyle = "#0d3b66";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(viewW / 2 - w / 2, y - h / 2, w, h, 22);
  ctx.fill();
  ctx.stroke();
  outlinedText(banner.text, viewW / 2, banner.sub ? y - size * 0.42 : y, "#1565c0", "#ffd93b", size, 5);
  if (banner.sub) {
    font(size * 0.55, 900);
    ctx.fillStyle = "#d62839";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(banner.sub, viewW / 2, y + size * 0.62);
  }
  ctx.restore();
}

function drawBadgePop() {
  if (badgePop.life <= 0 || State.mode !== "play") return;
  const t = 2.0 - badgePop.life;
  const a = badgePop.life > 1.7 ? (2.0 - badgePop.life) / 0.3 : Math.min(1, badgePop.life / 0.4);
  const scale = t < 0.3 ? 0.5 + (t / 0.3) * 0.6 : 1.1 - Math.min(0.1, (t - 0.3) * 0.3);
  const s = (viewW < 520 ? 1 : 1.2) * scale;
  const y = hudBottom() + (viewH - hudBottom()) * 0.32;
  ctx.save();
  ctx.globalAlpha = clamp(a, 0, 1);
  ctx.translate(viewW / 2, y);
  ctx.scale(s, s);
  ctx.save();
  ctx.rotate(time * 0.8);
  for (let i = 0; i < 14; i++) {
    ctx.rotate(Math.PI / 7);
    ctx.fillStyle = i % 2 ? "rgba(255,217,59,0.6)" : "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-12, -120);
    ctx.lineTo(12, -120);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "rgba(255,253,245,0.96)";
  ctx.strokeStyle = "#0d3b66";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-130, -105, 260, 215, 28);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -28);
  drawBadgeShape(ctx, 52, "#ffd93b", "#1f4fa3", "#ffffff");
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.ellipse(-22, -26, 6, 13, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  outlinedText("PAW BADGE!", 0, 56, "#d62839", "#ffd93b", 28, 5);
  font(17, 900);
  ctx.fillStyle = "#0d3b66";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Great job, " + NAME + "!", 0, 86);
  ctx.restore();
}

function draw(dt) {
  ctx.save();
  drawBackdrop(dt);
  // items: silly behind, treats in front
  for (const it of items) if (it.silly) drawItem(it);
  for (const it of items) if (!it.silly) drawItem(it);
  drawPlayer();
  drawParticles();
  drawFloaters();
  if (badgePop.life > 0) drawBadgePop();
  else drawBanner();
  if (State.mode === "celebrate" && !panelDone.hidden) drawTrophy();
  ctx.restore();
}

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  try {
    update(dt);
    draw(dt);
  } catch (e) {
    if (!window.__chrisErr) {
      window.__chrisErr = String((e && e.stack) || e);
      console.error(e);
    }
  }
  requestAnimationFrame(frame);
}
