(function () {
  "use strict";

  // Adventure Bay artwork and item definitions using the same background interface as Fairmont.
  const {
    NAME, FONT, COLORS, BACKGROUNDS, clamp, groundY, spawnY, letterColor, characterById,
    drawCharacter, drawStar, starPath, drawPawIcon, drawBoneShape, outlinedText
  } = window.PawPatrolGame;

  function drawCloud(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = "rgba(255,255,255,0.92)";
    g.beginPath();
    g.arc(0, 0, 18, 0, Math.PI * 2);
    g.arc(22, -8, 24, 0, Math.PI * 2);
    g.arc(48, 0, 18, 0, Math.PI * 2);
    g.rect(0, 0, 48, 16);
    g.fill();
    g.restore();
  }

  function drawBackdrop(g, s) {
    const gy = groundY(s);
    const horizon = gy - Math.min(150, s.H * 0.2);
    const waterTop = horizon - Math.min(70, s.H * 0.09);

    const sky = g.createLinearGradient(0, 0, 0, waterTop);
    sky.addColorStop(0, "#3aa0ec");
    sky.addColorStop(0.6, "#7cc8f7");
    sky.addColorStop(1, "#c8ecff");
    g.fillStyle = sky;
    g.fillRect(-20, -20, s.W + 40, waterTop + 20);

    const sx = s.W * 0.14,
      sy = Math.max((spawnY(s) - 10) + 120, s.H * 0.2);
    const glow = g.createRadialGradient(sx, sy, 10, sx, sy, 90);
    glow.addColorStop(0, "rgba(255,240,150,0.85)");
    glow.addColorStop(1, "rgba(255,240,150,0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(sx, sy, 90, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffe66b";
    g.beginPath();
    g.arc(sx, sy, 30, 0, Math.PI * 2);
    g.fill();
    // happy sun face
    g.fillStyle = "#b8860b";
    g.beginPath();
    g.arc(sx - 9, sy - 4, 3, 0, Math.PI * 2);
    g.arc(sx + 9, sy - 4, 3, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#b8860b";
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(sx, sy + 3, 10, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();

    for (const c of s.scene.clouds) {
      drawCloud(g, c.x, c.y, c.s);
    }

    g.fillStyle = "#7cc46a";
    g.beginPath();
    g.moveTo(-20, waterTop + 10);
    g.quadraticCurveTo(s.W * 0.2, waterTop - 40, s.W * 0.45, waterTop + 6);
    g.quadraticCurveTo(s.W * 0.7, waterTop - 30, s.W + 20, waterTop + 8);
    g.lineTo(s.W + 20, waterTop + 20);
    g.lineTo(-20, waterTop + 20);
    g.fill();

    const water = g.createLinearGradient(0, waterTop, 0, horizon);
    water.addColorStop(0, "#2f8fdc");
    water.addColorStop(1, "#1f6fbf");
    g.fillStyle = water;
    g.fillRect(-20, waterTop, s.W + 40, horizon - waterTop + 2);
    g.strokeStyle = "rgba(255,255,255,0.45)";
    g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const yy = waterTop + 10 + i * ((horizon - waterTop - 12) / 3);
      g.beginPath();
      for (let x = -10; x < s.W + 10; x += 8) {
        const y = yy + Math.sin(x * 0.05 + s.time * (1.2 + i * 0.3) + i) * 2;
        if (x === -10) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }

    const lx = s.W * (s.W < 600 ? 0.82 : 0.86);
    const ls = s.W < 520 ? 0.8 : 1.05;
    drawLookout(g, lx, horizon + 6, ls);
    drawNameBanner(g, s, lx, horizon + 6 - 178 * ls);

    g.strokeStyle = "#d9534f";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-5, horizon - 4);
    g.quadraticCurveTo(s.W * 0.12, waterTop - 30, s.W * 0.24, horizon - 4);
    g.stroke();

    g.fillStyle = "#f3dc9a";
    g.fillRect(-20, horizon, s.W + 40, 16);
    const grass = g.createLinearGradient(0, horizon + 12, 0, s.H);
    grass.addColorStop(0, "#6cc04a");
    grass.addColorStop(1, "#4a9a34");
    g.fillStyle = grass;
    g.beginPath();
    g.moveTo(-20, horizon + 14);
    for (let x = -20; x <= s.W + 20; x += 20) g.lineTo(x, horizon + 12 + Math.sin(x * 0.03) * 3);
    g.lineTo(s.W + 20, s.H + 20);
    g.lineTo(-20, s.H + 20);
    g.fill();

    g.fillStyle = "rgba(243,220,154,0.55)";
    g.beginPath();
    g.ellipse(s.W / 2, gy + 6, s.W * 0.7, 20, 0, 0, Math.PI * 2);
    g.fill();

    for (let i = 0; i < 7; i++) {
      const fx = ((i * 97 + 30) % Math.max(1, s.W - 20)) + 10;
      const fy = horizon + 30 + ((i * 53) % Math.max(10, gy - horizon - 40));
      if (i % 2) {
        g.save();
        g.globalAlpha = 0.35;
        drawPawIcon(g, fx, fy, 6, "#3d7f2c");
        g.restore();
      } else {
        g.fillStyle = i % 4 ? "#ff7eb3" : "#fff";
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(fx + Math.cos(k * 1.2566) * 3.5, fy + Math.sin(k * 1.2566) * 3.5, 2.6, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = "#ffd93b";
        g.beginPath();
        g.arc(fx, fy, 2, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  function drawLookout(g, x, baseY, s) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    g.globalAlpha = 0.95;
    const OUT = "#5a3b1e";
    g.lineWidth = 2;
    g.strokeStyle = OUT;
    g.fillStyle = "#f4efe2";
    g.fillRect(-34, -34, 68, 34);
    g.strokeRect(-34, -34, 68, 34);
    g.fillStyle = "#d9534f";
    g.beginPath();
    g.moveTo(-40, -34);
    g.lineTo(0, -50);
    g.lineTo(40, -34);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#3b6fd8";
    g.fillRect(-8, -22, 16, 22);
    g.fillStyle = "#e9e2cf";
    g.fillRect(-15, -120, 30, 72);
    g.strokeRect(-15, -120, 30, 72);
    g.fillStyle = "#8fc6ef";
    for (let i = 0; i < 3; i++) g.fillRect(-5, -112 + i * 22, 10, 12);
    g.fillStyle = "#f4efe2";
    g.fillRect(-30, -150, 60, 30);
    g.strokeRect(-30, -150, 60, 30);
    g.fillStyle = "#8fc6ef";
    g.fillRect(-24, -145, 14, 18);
    g.fillRect(-7, -145, 14, 18);
    g.fillRect(10, -145, 14, 18);
    g.fillStyle = "#d9534f";
    g.beginPath();
    g.moveTo(-36, -150);
    g.lineTo(0, -176);
    g.lineTo(36, -150);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#444";
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, -176);
    g.lineTo(0, -196);
    g.stroke();
    g.fillStyle = "#f2c230";
    g.beginPath();
    g.arc(0, -198, 4, 0, Math.PI * 2);
    g.fill();
    drawPawIcon(g, 24, -42, 5, "#3b6fd8");
    g.restore();
  }

  // Banner strung up beside the Lookout: "CHRISTOPHER'S ADVENTURE BAY"
  function drawNameBanner(g, s, lx, topY) {
    const mobile = s.W < 640;
    const bw = mobile ? Math.min(s.W - 24, 330) : 400;
    const bh = mobile ? 50 : 58;
    const cx = mobile ? s.W / 2 : clamp(lx - 60 - bw / 2, bw / 2 + 10, s.W / 2 + 60);
    const cy = Math.max((spawnY(s) - 10) + bh / 2 + 14, topY + (mobile ? 10 : 30)) + Math.sin(s.time * 1.4) * 2;
    g.save();
    // strings to poles / tower
    g.strokeStyle = "#5a3b1e";
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(cx - bw / 2, cy - bh / 2 + 6);
    g.lineTo(cx - bw / 2 - 14, cy - bh / 2 - 12);
    g.stroke();
    g.beginPath();
    g.moveTo(cx + bw / 2, cy - bh / 2 + 6);
    g.lineTo(mobile ? cx + bw / 2 + 14 : lx, cy - bh / 2 - 12);
    g.stroke();
    for (const px of [cx - bw / 2 - 14, cx + bw / 2 + 14]) {
      if (!mobile && px > cx) break;
      g.fillStyle = "#8a5a2b";
      g.fillRect(px - 3, cy - bh / 2 - 16, 6, bh + 30);
      g.fillStyle = "#ffd93b";
      g.beginPath();
      g.arc(px, cy - bh / 2 - 18, 5, 0, Math.PI * 2);
      g.fill();
    }
    // banner cloth with scalloped bottom
    g.fillStyle = "#fff7d6";
    g.strokeStyle = "#d62839";
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(cx - bw / 2, cy - bh / 2);
    g.lineTo(cx + bw / 2, cy - bh / 2);
    g.lineTo(cx + bw / 2, cy + bh / 2 - 6);
    const sc = 6,
      sw = bw / sc;
    for (let i = sc; i > 0; i--)
      g.quadraticCurveTo(
        cx - bw / 2 + (i - 0.5) * sw,
        cy + bh / 2 + 6,
        cx - bw / 2 + (i - 1) * sw,
        cy + bh / 2 - 6,
      );
    g.closePath();
    g.fill();
    g.stroke();
    // bunting triangles along the top
    const cols = ["#d62839", "#ffd93b", "#3b6fd8", "#5fd35f", "#f27fb2"];
    for (let i = 0; i < 10; i++) {
      const x0 = cx - bw / 2 + 4 + i * ((bw - 8) / 10);
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.moveTo(x0, cy - bh / 2 + 2);
      g.lineTo(x0 + (bw - 8) / 10, cy - bh / 2 + 2);
      g.lineTo(x0 + (bw - 8) / 20, cy - bh / 2 + 11);
      g.closePath();
      g.fill();
    }
    const size = mobile ? 19 : 23;
    outlinedText(g, NAME.toUpperCase() + "'S", cx, cy - 3, "#1565c0", "#ffffff", size, 4);
    outlinedText(g, "ADVENTURE BAY", cx, cy + size - 1, "#d62839", "#ffffff", size - 3, 4);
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

  function drawGoldenBone(g, r, time) {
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
    drawStar(g, r * 0.85, -r * 0.85, r * (0.22 + tw * 0.1), "#ffffff");
    g.restore();
  }

  function drawGoldenStar(g, r, phase, time) {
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

  function drawCharacterToken(g, r, character, time) {
    // round token with a pup face
    g.fillStyle = character.suit;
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
    drawCharacter(g, 0, r * 1.75, character, { scale: r / 36, time: time });
    g.restore();
  }

  // ---- silly obstacles
  function drawKitten(g, r, time) {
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

  function drawPuddle(g, r, time) {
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

  function drawChickaletta(g, r, time) {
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
  function drawLetterBubble(g, r, ch, opts) {
    opts = opts || {};
    const col = opts.color || letterColor(ch);
    g.save();
    g.fillStyle = "#ffffff";
    g.strokeStyle = col;
    g.lineWidth = Math.max(4, r * 0.17);
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = "#0d3b66";
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(0, 0, r + g.lineWidth * 0.2 + Math.max(4, r * 0.17) / 2, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    g.ellipse(-r * 0.38, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = col;
    g.font = "900 " + Math.round(r * 1.25) + "px " + FONT;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, 0, r * 0.06);
    g.restore();
  }

  function drawColorShape(g, r, colorKey, shape) {
    const c = COLORS[colorKey];
    g.save();
    g.lineJoin = "round";
    if (shape === "bone") {
      g.rotate(-0.3);
      drawBoneShape(g, r * 2.2, r * 0.95, c.hex, c.dark);
      g.fillStyle = "rgba(255,255,255,0.7)";
      g.beginPath();
      g.arc(-r * 0.45, -r * 0.12, r * 0.13, 0, Math.PI * 2);
      g.fill();
    } else if (shape === "treat") {
      g.rotate(-0.3);
      drawBoneShape(g, r * 2.1, r * 0.9, c.hex, c.dark);
      g.fillStyle = "rgba(255,255,255,0.7)";
      g.beginPath();
      g.arc(-r * 0.4, -r * 0.12, r * 0.12, 0, Math.PI * 2);
      g.fill();
    } else if (shape === "circle") {
      g.fillStyle = c.hex;
      g.strokeStyle = c.dark;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.beginPath();
      g.ellipse(-r * 0.35, -r * 0.4, r * 0.25, r * 0.13, -0.6, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = c.hex;
      g.strokeStyle = c.dark;
      g.lineWidth = 3;
      starPath(g, 0, 0, r * 1.15, 5, 0.5);
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.45)";
      starPath(g, 0, -r * 0.04, r * 0.62, 5, 0.5);
      g.fill();
    }
    g.restore();
  }

    function init(s) {
      s.scene.clouds = Array.from({ length: Math.max(3, Math.round(s.W / 170)) }, () => ({
        x: Math.random() * s.W, y: 150 + Math.random() * Math.max(60, s.H * 0.22),
        s: 0.7 + Math.random() * 0.7, v: 6 + Math.random() * 8,
      }));
    }
    function update(s, dt) {
      for (const cloud of s.scene.clouds) {
        cloud.x += cloud.v * dt;
        if (cloud.x > s.W + 80) cloud.x = -90;
      }
    }
    function drawItem(g, s, it) {
      const r = it.r;
      if (it.kind === "bone") drawGoldenBone(g, r, s.time);
      else if (it.kind === "treat") drawTreatBone(g, r);
      else if (it.kind === "pup") drawCharacterToken(g, r, characterById(s.character), s.time);
      else if (it.kind === "star") drawGoldenStar(g, r, it.phase, s.time);
      else if (it.kind === "kitten") drawKitten(g, r, s.time);
      else if (it.kind === "puddle") drawPuddle(g, r, s.time);
      else if (it.kind === "ball") drawBeachBall(g, r, it.rot);
      else if (it.kind === "chick") drawChickaletta(g, r, s.time);
      else if (it.kind === "letter") drawLetterBubble(g, r, it.letter);
      else if (it.kind === "color") drawColorShape(g, r, it.color, it.shape);
    }
    BACKGROUNDS["adventure-bay"] = {
      label: "Adventure Bay", festive: false,
      eyebrow: "PAW PATROL IS ON A ROLL!",
      greeting: "Hi " + NAME + "! Pick who plays!",
      location: "in Adventure Bay",
      celebrationLine: "Super Pup " + NAME + "!",
      cheers: ["Way to go, " + NAME + "!", "Super job, " + NAME + "!", NAME + " saved the day!"],
      good: {
        bone: { word: "BONE", weight: 30 }, treat: { word: "TREAT", weight: 30 },
        pup: { word: "PUP", weight: 18 }, star: { word: "STAR", weight: 22 },
      },
      silly: ["kitten", "puddle", "ball", "chick"], spinning: ["ball"],
      obstacleEffects: { puddle: { splash: true, colors: ["#8a5a2b", "#a9743f", "#c89b5a"] } },
      colorShapes: ["star", "bone", "treat", "star"], classicIcon: "treat",
      init, update, draw: drawBackdrop, drawItem,
    };
})();
