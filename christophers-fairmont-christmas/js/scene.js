(function () {
  "use strict";

  /* Shared namespace for all classic <script> files of this game. */
  window.FairmontGame = window.FairmontGame || {};

  // =====================================================================
  // scene.js - The Fairmont Hotel San Francisco Christmas scene: lobby
  // arches, chandeliers, gingerbread house, Nutcracker, Christmas tree,
  // falling snow, plus every falling item (treats, letters, colours...).
  // =====================================================================
  const {
    FONT,
    OUTL,
    COLORS,
    letterColor,
    GOOD,
    NAME_LETTERS,
    rr,
    circ,
    starPath,
    drawStar,
    font,
    outlinedText,
    drawPawIcon,
    drawBoneShape,
    drawBadgeShape,
    label,
  } = window.FairmontGame;

  function drawSnowflake(g, x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = color;
    g.lineWidth = Math.max(1, r * 0.22);
    g.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      g.moveTo(0, -r * 0.6);
      g.lineTo(-r * 0.3, -r * 0.85);
      g.moveTo(0, -r * 0.6);
      g.lineTo(r * 0.3, -r * 0.85);
      g.stroke();
    }
    g.restore();
  }
  function drawArchWindow(g, x, top, w, h, seed, time) {
    const r = w / 2,
      ay = top + r;
    const path = () => {
      g.beginPath();
      g.moveTo(x, top + h);
      g.lineTo(x, ay);
      g.arc(x + r, ay, r, Math.PI, 0);
      g.lineTo(x + w, top + h);
      g.closePath();
    };
    g.save();
    path();
    const night = g.createLinearGradient(0, top, 0, top + h);
    night.addColorStop(0, "#0b1a45");
    night.addColorStop(0.6, "#1d3270");
    night.addColorStop(1, "#3a4f8f");
    g.fillStyle = night;
    g.fill();
    g.clip();
    for (let i = 0; i < 14; i++) {
      const sx = x + ((i * 37 + seed * 13) % w),
        sy = top + ((i * 23 + seed * 7) % Math.max(10, h * 0.55));
      g.save();
      g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(time * 2 + i + seed));
      drawStar(g, sx, sy, 2 + (i % 3), i % 4 ? "#fff7c2" : "#ffffff");
      g.restore();
    }
    if (seed === 1) {
      g.fillStyle = "#fff3b0";
      circ(g, x + w * 0.62, top + h * 0.22, w * 0.13);
      g.fill();
      g.fillStyle = "#13245a";
      circ(g, x + w * 0.68, top + h * 0.19, w * 0.11);
      g.fill();
    }
    const base = top + h - 4;
    for (let bx = x - 4, k = 0; bx < x + w + 4; bx += 14, k++) {
      const bh = 18 + ((k * 17 + seed * 11) % 34);
      g.fillStyle = "#0a1433";
      g.fillRect(bx, base - bh, 12, bh);
      g.fillStyle = "rgba(255,214,110,0.85)";
      for (let wy = base - bh + 4; wy < base - 4; wy += 8)
        if ((wy + k) % 3) g.fillRect(bx + 3 + ((wy / 8) % 2) * 4, wy, 2.5, 3.5);
    }
    g.fillStyle = "#0a1433";
    g.beginPath();
    g.moveTo(x + w * 0.3, base);
    g.lineTo(x + w * 0.36, base - 58);
    g.lineTo(x + w * 0.42, base);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 16; i++) {
      circ(
        g,
        x + ((i * 29 + seed * 19) % w) + Math.sin(time + i) * 4,
        top + ((i * 41 + time * (18 + (i % 4) * 6)) % h),
        1.4 + (i % 3) * 0.5,
      );
      g.fill();
    }
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i / 10) * Math.PI;
      g.save();
      g.globalAlpha = 0.55 + 0.45 * Math.sin(time * 3 + i * 0.9 + seed);
      g.fillStyle = i % 2 ? "#ffd76a" : "#fff1b8";
      circ(g, x + r + Math.cos(a) * (r - 7), ay + Math.sin(a) * (r - 7) + 6 + Math.sin(i) * 3, 2.6);
      g.fill();
      g.restore();
    }
    g.restore();
    g.save();
    path();
    g.strokeStyle = "#c9a24a";
    g.lineWidth = 6;
    g.stroke();
    path();
    g.strokeStyle = "#f3dd94";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#f6efdc";
    g.fillRect(x - 8, top + h - 2, w + 16, 7);
    g.strokeStyle = "#c9a24a";
    g.lineWidth = 1.5;
    g.strokeRect(x - 8, top + h - 2, w + 16, 7);
    g.restore();
  }
  function drawChandelier(g, x, y, s, time) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.strokeStyle = "#b8923c";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -40);
    g.lineTo(0, -6);
    g.stroke();
    g.fillStyle = "#d9b35a";
    g.beginPath();
    g.ellipse(0, -2, 8, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#c9a24a";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-34, 2);
    g.quadraticCurveTo(-30, 16, 0, 16);
    g.quadraticCurveTo(30, 16, 34, 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-22, 0);
    g.quadraticCurveTo(-18, 10, 0, 10);
    g.quadraticCurveTo(18, 10, 22, 0);
    g.stroke();
    const pts = [
      [-34, 2],
      [-22, 6],
      [-11, 9],
      [0, 10],
      [11, 9],
      [22, 6],
      [34, 2],
      [0, 22],
    ];
    pts.forEach((p, i) => {
      g.save();
      g.globalAlpha = 0.7 + 0.3 * Math.sin(time * 4 + i);
      g.fillStyle = "#fff4c2";
      g.shadowColor = "#ffd76a";
      g.shadowBlur = 10;
      g.beginPath();
      g.ellipse(p[0], p[1] - 5, 2.6, 5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      g.fillStyle = "rgba(230,245,255,0.85)";
      circ(g, p[0], p[1] + 5, 2);
      g.fill();
    });
    g.restore();
  }
  function drawMarbleColumn(g, x, top, bottom, w) {
    g.save();
    const grd = g.createLinearGradient(x, 0, x + w, 0);
    grd.addColorStop(0, "#c9b58a");
    grd.addColorStop(0.25, "#f3e6c4");
    grd.addColorStop(0.55, "#e2cfa3");
    grd.addColorStop(0.85, "#f7ecc9");
    grd.addColorStop(1, "#b9a274");
    g.fillStyle = grd;
    g.fillRect(x, top, w, bottom - top);
    g.strokeStyle = "rgba(176,130,50,0.45)";
    g.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(x + w * (0.15 + i * 0.22), top);
      g.bezierCurveTo(
        x + w * (0.3 + i * 0.2),
        top + (bottom - top) * 0.35,
        x + w * (0.05 + i * 0.22),
        top + (bottom - top) * 0.7,
        x + w * (0.2 + i * 0.2),
        bottom,
      );
      g.stroke();
    }
    g.fillStyle = "#d8b45a";
    g.strokeStyle = "#9a7526";
    g.lineWidth = 1.5;
    g.fillRect(x - 7, top, w + 14, 12);
    g.strokeRect(x - 7, top, w + 14, 12);
    g.fillRect(x - 5, top + 12, w + 10, 5);
    g.strokeRect(x - 5, top + 12, w + 10, 5);
    g.fillRect(x - 6, bottom - 12, w + 12, 12);
    g.strokeRect(x - 6, bottom - 12, w + 12, 12);
    g.restore();
  }
  function icingTree(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(-6, -4);
    g.lineTo(-3, -4);
    g.lineTo(-7, 3);
    g.lineTo(7, 3);
    g.lineTo(3, -4);
    g.lineTo(6, -4);
    g.closePath();
    g.fill();
    g.fillStyle = "#f4f4f4";
    g.fillRect(-1.5, 3, 3, 3);
    g.restore();
  }
  function icingSnowman(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = "#ffffff";
    circ(g, 0, 2, 5);
    g.fill();
    circ(g, 0, -5, 3.6);
    g.fill();
    g.fillStyle = "#d6282f";
    g.fillRect(-3.5, -1.5, 7, 1.6);
    g.fillStyle = "#222";
    circ(g, -1.2, -5.5, 0.7);
    g.fill();
    circ(g, 1.2, -5.5, 0.7);
    g.fill();
    g.fillStyle = "#f28a1e";
    g.beginPath();
    g.moveTo(0, -4.8);
    g.lineTo(3.5, -4.2);
    g.lineTo(0, -3.6);
    g.closePath();
    g.fill();
    g.restore();
  }
  function gumdrop(g, x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(-r, 0);
    g.arc(0, 0, r, Math.PI, 0);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.5)";
    circ(g, -r * 0.3, -r * 0.45, r * 0.22);
    g.fill();
    g.restore();
  }
  function candyCaneColumn(g, x, top, bottom, w) {
    g.save();
    g.fillStyle = "#ffffff";
    g.strokeStyle = "#b9b3a4";
    g.lineWidth = 1.5;
    rr(g, x - w / 2, top, w, bottom - top, w * 0.3);
    g.fill();
    g.save();
    rr(g, x - w / 2, top, w, bottom - top, w * 0.3);
    g.clip();
    g.strokeStyle = "#d6282f";
    g.lineWidth = w * 0.42;
    for (let y = top - w * 2; y < bottom + w * 2; y += w * 1.5) {
      g.beginPath();
      g.moveTo(x - w, y);
      g.lineTo(x + w, y - w * 1.1);
      g.stroke();
    }
    g.restore();
    rr(g, x - w / 2, top, w, bottom - top, w * 0.3);
    g.stroke();
    g.fillStyle = "#f4f2ea";
    g.strokeStyle = "#b9b3a4";
    rr(g, x - w * 0.8, top - 4, w * 1.6, 8, 3);
    g.fill();
    g.stroke();
    rr(g, x - w * 0.85, bottom - 8, w * 1.7, 9, 3);
    g.fill();
    g.stroke();
    g.restore();
  }
  function drawGingerbreadHouse(g) {
    g.save();
    g.lineJoin = "round";
    const GB = "#b5702f",
      GBD = "#8a4f1c",
      IC = "#fffdf6";
    g.fillStyle = GB;
    g.strokeStyle = GBD;
    g.lineWidth = 2.5;
    rr(g, -122, -112, 244, 112, 4);
    g.fill();
    g.stroke();
    rr(g, -70, -186, 140, 76, 3);
    g.fill();
    g.stroke();
    g.strokeStyle = "rgba(255,236,200,0.45)";
    g.lineWidth = 1.4;
    for (let row = 0, y = -104; y < -4; row++, y += 13) {
      g.beginPath();
      g.moveTo(-120, y);
      g.lineTo(120, y);
      g.stroke();
      for (let x = -118 + (row % 2) * 12; x < 118; x += 24) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, Math.min(-2, y + 13));
        g.stroke();
      }
    }
    for (let row = 0, y = -178; y < -116; row++, y += 13) {
      g.beginPath();
      g.moveTo(-68, y);
      g.lineTo(68, y);
      g.stroke();
      for (let x = -66 + (row % 2) * 12; x < 66; x += 24) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, Math.min(-114, y + 13));
        g.stroke();
      }
    }
    const roof = (x0, x1, yb, peak) => {
      g.fillStyle = "#9c5a22";
      g.strokeStyle = GBD;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x0, yb);
      g.lineTo(0, peak);
      g.lineTo(x1, yb);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = IC;
      g.beginPath();
      g.moveTo(x0 - 4, yb + 2);
      for (let x = x0 - 4; x <= x1 + 4; x += 12) g.quadraticCurveTo(x + 6, yb + 12, x + 12, yb + 2);
      g.lineTo(x1 + 4, yb - 4);
      g.lineTo(0, peak - 8);
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.9)";
      g.lineWidth = 2.2;
      for (let k = 1; k <= 3; k++) {
        const yy = peak + (yb - peak) * (k / 4);
        const hw = ((x1 - x0) / 2) * (k / 4) * 0.9;
        g.beginPath();
        g.moveTo(-hw, yy);
        for (let x = -hw; x < hw; x += 10) {
          g.lineTo(x + 5, yy + 5);
          g.lineTo(x + 10, yy);
        }
        g.stroke();
      }
    };
    roof(-134, 134, -110, -164);
    roof(-82, 82, -184, -236);
    const drops = ["#e8232f", "#2faa3f", "#ffd21f", "#f27fb2", "#ff8a1f"];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      gumdrop(g, -130 + t * 260, -108 - (t < 0.5 ? t * 104 : (1 - t) * 104), 4.5, drops[i % 5]);
    }
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      gumdrop(g, -78 + t * 156, -182 - (t < 0.5 ? t * 100 : (1 - t) * 100), 4.2, drops[(i + 2) % 5]);
    }
    const win = (x, y, w, h) => {
      g.fillStyle = "#ffd76a";
      g.strokeStyle = IC;
      g.lineWidth = 3.5;
      rr(g, x, y, w, h, 3);
      g.fill();
      g.stroke();
      g.strokeStyle = "#c98a2a";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x + w / 2, y);
      g.lineTo(x + w / 2, y + h);
      g.moveTo(x, y + h / 2);
      g.lineTo(x + w, y + h / 2);
      g.stroke();
    };
    win(-100, -92, 30, 30);
    win(70, -92, 30, 30);
    win(-52, -170, 26, 26);
    win(26, -170, 26, 26);
    g.strokeStyle = "#2e7d32";
    g.lineWidth = 5;
    circ(g, 0, -196, 9);
    g.stroke();
    g.fillStyle = "#d6282f";
    circ(g, 0, -187, 3);
    g.fill();
    g.fillStyle = "#4a2610";
    g.beginPath();
    g.moveTo(-34, 0);
    g.lineTo(-34, -50);
    g.arc(0, -50, 34, Math.PI, 0);
    g.lineTo(34, 0);
    g.closePath();
    g.fill();
    const glow = g.createRadialGradient(0, -20, 4, 0, -20, 40);
    glow.addColorStop(0, "rgba(255,200,90,0.55)");
    glow.addColorStop(1, "rgba(255,200,90,0)");
    g.fillStyle = glow;
    g.fill();
    g.strokeStyle = IC;
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-37, 0);
    g.lineTo(-37, -50);
    g.arc(0, -50, 37, Math.PI, 0);
    g.lineTo(37, 0);
    g.stroke();
    g.fillStyle = IC;
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      circ(g, Math.cos(a) * 45, -50 + Math.sin(a) * 45, 2.6);
      g.fill();
    }
    for (let y = -44; y <= -4; y += 10) {
      circ(g, -45, y, 2.6);
      g.fill();
      circ(g, 45, y, 2.6);
      g.fill();
    }
    icingTree(g, -58, -8, 1.1);
    icingSnowman(g, 60, -8, 1);
    icingTree(g, -104, -50, 0.9);
    icingSnowman(g, 104, -50, 0.9);
    candyCaneColumn(g, -56, -104, 0, 13);
    candyCaneColumn(g, 56, -104, 0, 13);
    g.fillStyle = IC;
    g.fillRect(-124, -114, 248, 5);
    g.strokeStyle = "#6b4a2a";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-150, 9);
    g.lineTo(150, 9);
    g.moveTo(-150, 14);
    g.lineTo(150, 14);
    g.stroke();
    g.lineWidth = 1.2;
    for (let xx = -148; xx <= 150; xx += 9) {
      g.beginPath();
      g.moveTo(xx, 8);
      g.lineTo(xx, 15);
      g.stroke();
    }
    const tx = -128;
    g.strokeStyle = "#6b1014";
    g.lineWidth = 1.5;
    g.fillStyle = "#d6282f";
    rr(g, tx, -4, 22, 12, 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#1f4fa3";
    rr(g, tx + 14, -12, 10, 9, 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#2e9e44";
    rr(g, tx + 26, -2, 16, 10, 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#222";
    for (const wx of [tx + 4, tx + 12, tx + 20, tx + 30, tx + 38]) {
      circ(g, wx, 8, 2.6);
      g.fill();
    }
    g.restore();
  }
  function drawPicketFence(g, x0, x1, baseY) {
    g.save();
    g.fillStyle = "#fbfbf7";
    g.strokeStyle = "#b9b3a4";
    g.lineWidth = 1.2;
    for (let x = x0; x < x1; x += 11) {
      g.beginPath();
      g.moveTo(x, baseY);
      g.lineTo(x, baseY - 30);
      g.lineTo(x + 4, baseY - 36);
      g.lineTo(x + 8, baseY - 30);
      g.lineTo(x + 8, baseY);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#f4f2ea";
    g.fillRect(x0 - 2, baseY - 26, x1 - x0 + 4, 4);
    g.strokeRect(x0 - 2, baseY - 26, x1 - x0 + 4, 4);
    g.fillRect(x0 - 2, baseY - 10, x1 - x0 + 4, 4);
    g.strokeRect(x0 - 2, baseY - 10, x1 - x0 + 4, 4);
    const px = (x0 + x1) / 2,
      py = baseY - 18;
    g.fillStyle = "#6e1a2b";
    g.strokeStyle = "#e2be5a";
    g.lineWidth = 3;
    rr(g, px - 22, py - 16, 44, 32, 6);
    g.fill();
    g.stroke();
    drawSnowflake(g, px - 12, py, 6, "rgba(240,210,120,0.9)");
    drawSnowflake(g, px + 12, py, 6, "rgba(240,210,120,0.9)");
    g.fillStyle = "#f6df8e";
    g.font = "900 22px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("F", px, py + 1);
    g.restore();
  }
  function drawNutcracker(g, x, baseY, s) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    g.lineJoin = "round";
    g.strokeStyle = "#1d1a1a";
    g.lineWidth = 1.8;
    g.fillStyle = "#1d1a1a";
    rr(g, -16, -12, 13, 12, 3);
    g.fill();
    rr(g, 3, -12, 13, 12, 3);
    g.fill();
    g.fillStyle = "#f4f2ea";
    g.fillRect(-13, -44, 9, 33);
    g.strokeRect(-13, -44, 9, 33);
    g.fillRect(4, -44, 9, 33);
    g.strokeRect(4, -44, 9, 33);
    g.fillStyle = "#c8202c";
    rr(g, -18, -92, 36, 50, 5);
    g.fill();
    g.stroke();
    g.fillStyle = "#1f4fa3";
    g.fillRect(-7, -90, 14, 40);
    g.fillStyle = "#f2c230";
    for (const yy of [-84, -74, -64]) {
      circ(g, 0, yy, 2.2);
      g.fill();
    }
    g.fillStyle = "#1d1a1a";
    g.fillRect(-18, -54, 36, 6);
    g.fillStyle = "#f2c230";
    rr(g, -4, -55, 8, 8, 1.5);
    g.fill();
    g.fillStyle = "#c8202c";
    rr(g, -27, -90, 9, 36, 4);
    g.fill();
    g.stroke();
    rr(g, 18, -90, 9, 36, 4);
    g.fill();
    g.stroke();
    g.fillStyle = "#f4f2ea";
    circ(g, -22.5, -52, 4.5);
    g.fill();
    g.stroke();
    circ(g, 22.5, -52, 4.5);
    g.fill();
    g.stroke();
    g.fillStyle = "#f2c230";
    g.beginPath();
    g.ellipse(-19, -90, 8, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(19, -90, 8, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f6cfa6";
    rr(g, -13, -122, 26, 30, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#2a1a12";
    circ(g, -5, -111, 2);
    g.fill();
    circ(g, 5, -111, 2);
    g.fill();
    g.fillStyle = "#e8a07a";
    circ(g, 0, -106, 2.2);
    g.fill();
    g.strokeStyle = "#f4f2ea";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-9, -103);
    g.quadraticCurveTo(-4, -99, 0, -103);
    g.quadraticCurveTo(4, -99, 9, -103);
    g.stroke();
    g.fillStyle = "#7a1d1d";
    rr(g, -5, -99, 10, 4, 2);
    g.fill();
    g.strokeStyle = "#1d1a1a";
    g.lineWidth = 1.8;
    g.fillStyle = "#1d1a1a";
    rr(g, -15, -150, 30, 30, 3);
    g.fill();
    g.stroke();
    g.fillStyle = "#f2c230";
    g.fillRect(-15, -128, 30, 4);
    g.fillStyle = "#c8202f";
    circ(g, 0, -153, 4);
    g.fill();
    g.restore();
  }
  function drawChristmasTree(g, x, baseY, s, time) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    g.lineJoin = "round";
    const gifts = [
      [-34, "#d6282f", "#ffd93b"],
      [-8, "#1f4fa3", "#ffffff"],
      [18, "#2e9e44", "#d6282f"],
    ];
    for (const [gx, c, rb] of gifts) {
      g.fillStyle = c;
      g.strokeStyle = "#3b2a1a";
      g.lineWidth = 1.5;
      rr(g, gx, -18, 22, 18, 2);
      g.fill();
      g.stroke();
      g.fillStyle = rb;
      g.fillRect(gx + 9, -18, 4, 18);
    }
    g.fillStyle = "#6b4423";
    g.fillRect(-7, -30, 14, 14);
    const tier = (yb, hw, h) => {
      g.fillStyle = "#1f7a3a";
      g.strokeStyle = "#125226";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-hw, yb);
      g.quadraticCurveTo(-hw * 0.4, yb - h * 0.55, 0, yb - h);
      g.quadraticCurveTo(hw * 0.4, yb - h * 0.55, hw, yb);
      g.quadraticCurveTo(0, yb + 8, -hw, yb);
      g.closePath();
      g.fill();
      g.stroke();
    };
    tier(-26, 56, 52);
    tier(-62, 46, 48);
    tier(-96, 34, 44);
    g.strokeStyle = "#f2c230";
    g.lineWidth = 2.2;
    for (const [yy, hw] of [
      [-40, 40],
      [-76, 32],
      [-108, 22],
    ]) {
      g.beginPath();
      g.moveTo(-hw, yy);
      g.quadraticCurveTo(0, yy + 14, hw, yy);
      g.stroke();
    }
    const orns = [
      [-30, -46, "#d6282f"],
      [24, -50, "#3aa0ff"],
      [-6, -36, "#f2c230"],
      [-20, -80, "#f27fb2"],
      [18, -84, "#d6282f"],
      [2, -70, "#ffd93b"],
      [-10, -112, "#3aa0ff"],
      [10, -104, "#d6282f"],
    ];
    for (const [ox, oy, c] of orns) {
      g.fillStyle = c;
      circ(g, ox, oy, 4.2);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.6)";
      circ(g, ox - 1.4, oy - 1.4, 1.3);
      g.fill();
    }
    for (let i = 0; i < 12; i++) {
      g.save();
      g.globalAlpha = 0.6 + 0.4 * Math.sin(time * 5 + i);
      g.fillStyle = i % 2 ? "#fff4b0" : "#ffd76a";
      circ(g, -40 + ((i * 17) % 80), -34 - ((i * 23) % 84), 2);
      g.fill();
      g.restore();
    }
    g.save();
    g.shadowColor = "#ffd93b";
    g.shadowBlur = 14;
    g.fillStyle = "#ffd93b";
    g.strokeStyle = "#c9970a";
    g.lineWidth = 1.5;
    starPath(g, 0, -150, 14, 5, 0.48);
    g.fill();
    g.stroke();
    g.restore();
    g.restore();
  }
  function drawFairmontBanner(g, cx, cy, bw) {
    g.save();
    g.translate(cx, cy);
    g.lineJoin = "round";
    const hw = bw / 2;
    g.strokeStyle = "#1f6b34";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-hw - 14, -6);
    g.quadraticCurveTo(-hw - 30, 26, -hw - 10, 40);
    g.stroke();
    g.beginPath();
    g.moveTo(hw + 14, -6);
    g.quadraticCurveTo(hw + 30, 26, hw + 10, 40);
    g.stroke();
    g.fillStyle = "#9e1b2e";
    g.strokeStyle = "#e2be5a";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-hw, -22);
    g.quadraticCurveTo(0, -12, hw, -22);
    g.lineTo(hw, 34);
    g.lineTo(hw - 14, 26);
    g.lineTo(0, 46);
    g.lineTo(-hw + 14, 26);
    g.lineTo(-hw, 34);
    g.closePath();
    g.fill();
    g.stroke();
    for (const sx of [-hw + 8, hw - 8]) {
      g.fillStyle = "#2e7d32";
      g.beginPath();
      g.ellipse(sx - 5, -20, 6, 3, 0.5, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(sx + 5, -20, 6, 3, -0.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#d6282f";
      circ(g, sx, -17, 2.4);
      g.fill();
    }
    const fs = Math.min(30, bw / 11.5);
    outlinedText(g, "CHRISTOPHER'S", 0, -2, "#fff4d6", "#6e1020", fs, 4);
    outlinedText(g, "FAIRMONT HOTEL CHRISTMAS", 0, fs + 2, "#ffffff", "#6e1020", fs * 0.72, 4);
    g.fillStyle = "#f6e3a1";
    g.strokeStyle = "#b8923c";
    g.lineWidth = 2;
    rr(g, -86, 50, 172, 20, 8);
    g.fill();
    g.stroke();
    g.fillStyle = "#7a5a16";
    font(g, 12, 900);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("\u2726 SAN FRANCISCO \u2726", 0, 60);
    g.restore();
  }
  function drawBackdrop(g, s) {
    const W = s.W,
      H = s.H,
      time = s.time;
    const gy = groundY(s);
    g.fillStyle = "#f3e7cf";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#e6cf96";
    g.fillRect(0, 0, W, 14);
    g.fillStyle = "#c9a24a";
    g.fillRect(0, 14, W, 4);
    const carpetTop = gy + 6;
    const nWin = W < 700 ? 2 : Math.max(3, Math.round(W / 380));
    const gap = 26,
      ww = Math.min(230, (W - gap * (nWin + 1)) / nWin);
    const total = ww * nWin + gap * (nWin - 1);
    const wTop = 34,
      wH = Math.max(150, Math.min(300, H * 0.36));
    for (let i = 0; i < nWin; i++) drawArchWindow(g, (W - total) / 2 + i * (ww + gap), wTop, ww, wH, i, time);
    const cw = W < 520 ? 22 : 34;
    drawMarbleColumn(g, -cw * 0.3, 18, carpetTop, cw);
    drawMarbleColumn(g, W - cw * 0.7, 18, carpetTop, cw);
    const cs = W < 520 ? 0.55 : 0.8;
    drawChandelier(g, W * 0.27, 40, cs, time);
    drawChandelier(g, W * 0.73, 40, cs, time);
    g.fillStyle = "#8e1d2c";
    g.fillRect(0, carpetTop, W, H - carpetTop);
    g.strokeStyle = "rgba(226,190,90,0.35)";
    g.lineWidth = 1.2;
    const cell = 34;
    for (let x = -cell; x < W + cell; x += cell) {
      g.beginPath();
      g.moveTo(x, carpetTop);
      g.lineTo(x + (H - carpetTop), H);
      g.stroke();
      g.beginPath();
      g.moveTo(x, carpetTop);
      g.lineTo(x - (H - carpetTop), H);
      g.stroke();
    }
    g.fillStyle = "rgba(226,190,90,0.55)";
    for (let y = carpetTop + cell / 2; y < H; y += cell)
      for (let x = (((y / cell) % 2) * cell) / 2; x < W; x += cell) {
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillRect(-2, -2, 4, 4);
        g.restore();
      }
    g.fillStyle = "#c9a24a";
    g.fillRect(0, carpetTop - 3, W, 4);
    const baseY = carpetTop + 2;
    const narrow = W < 600;
    const gs = narrow ? Math.min(0.78, W / 500) : Math.min(1.15, W / 900 + 0.2);
    const hx = narrow ? W * 0.27 : W * 0.24;
    g.save();
    g.translate(hx, baseY);
    g.scale(gs, gs);
    drawGingerbreadHouse(g);
    g.restore();
    if (!narrow) drawPicketFence(g, 6, Math.max(20, hx - 140 * gs), baseY);
    const ts = narrow ? gs * 0.95 : gs * 1.05;
    const txp = narrow ? W * 0.82 : W * 0.8;
    drawChristmasTree(g, txp, baseY, ts, time);
    const nx = (hx + 130 * gs + txp - 56 * ts) / 2;
    drawNutcracker(g, nx, baseY, narrow ? 0.66 : 0.95);
    const bw = Math.min(W - 40, narrow ? 330 : 520);
    const by = s.screen === "play" ? 200 : wTop + wH * 0.45;
    drawFairmontBanner(g, W / 2, Math.max(120, Math.min(by, carpetTop - 250)), bw);
    for (const f of s.flakes) {
      f.y += f.v / 60;
      f.x += Math.sin(time * 1.2 + f.ph) * 0.35;
      if (f.y > H + 6) {
        f.y = -6;
        f.x = Math.random() * W;
      }
      if (f.gold) {
        g.save();
        g.globalAlpha = 0.8;
        drawStar(g, f.x, f.y, f.r * 1.6, "#f2d27a");
        g.restore();
      } else {
        g.fillStyle = "rgba(255,255,255,0.9)";
        circ(g, f.x, f.y, f.r);
        g.fill();
      }
    }
  }
  function face(g, r, eye) {
    g.fillStyle = eye;
    circ(g, -r * 0.28, -r * 0.1, r * 0.09);
    g.fill();
    circ(g, r * 0.28, -r * 0.1, r * 0.09);
    g.fill();
    g.strokeStyle = eye;
    g.lineWidth = Math.max(1.5, r * 0.07);
    g.beginPath();
    g.arc(0, r * 0.12, r * 0.25, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.save();
    g.globalAlpha = 0.45;
    g.fillStyle = "#ff8f7a";
    g.beginPath();
    g.ellipse(-r * 0.5, r * 0.15, r * 0.13, r * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(r * 0.5, r * 0.15, r * 0.13, r * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  function drawGingerbreadMan(g, r) {
    g.save();
    g.lineJoin = "round";
    g.strokeStyle = "#7a4518";
    g.lineWidth = 2.5;
    g.fillStyle = "#c9823f";
    g.beginPath();
    g.arc(-r * 0.62, -r * 0.05, r * 0.22, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(r * 0.62, -r * 0.05, r * 0.22, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(-r * 0.38, r * 0.78, r * 0.24, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(r * 0.38, r * 0.78, r * 0.24, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    rr(g, -r * 0.75, -r * 0.2, r * 1.5, r * 0.42, r * 0.2);
    g.fill();
    g.stroke();
    rr(g, -r * 0.42, r * 0.1, r * 0.84, r * 0.8, r * 0.25);
    g.fill();
    g.stroke();
    circ(g, 0, -r * 0.5, r * 0.46);
    g.fill();
    g.stroke();
    g.strokeStyle = "#fffdf6";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-r * 0.8, -r * 0.05);
    g.quadraticCurveTo(-r * 0.65, -r * 0.18, -r * 0.5, -r * 0.05);
    g.stroke();
    g.beginPath();
    g.moveTo(r * 0.5, -r * 0.05);
    g.quadraticCurveTo(r * 0.65, -r * 0.18, r * 0.8, -r * 0.05);
    g.stroke();
    g.fillStyle = "#2a1a12";
    circ(g, -r * 0.16, -r * 0.56, r * 0.06);
    g.fill();
    circ(g, r * 0.16, -r * 0.56, r * 0.06);
    g.fill();
    g.strokeStyle = "#fffdf6";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, -r * 0.46, r * 0.18, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
    g.fillStyle = "#d6282f";
    circ(g, 0, r * 0.22, r * 0.08);
    g.fill();
    circ(g, 0, r * 0.46, r * 0.08);
    g.fill();
    g.fillStyle = "#2e9e44";
    g.beginPath();
    g.moveTo(0, -r * 0.08);
    g.lineTo(-r * 0.26, -r * 0.2);
    g.lineTo(-r * 0.26, r * 0.04);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(0, -r * 0.08);
    g.lineTo(r * 0.26, -r * 0.2);
    g.lineTo(r * 0.26, r * 0.04);
    g.closePath();
    g.fill();
    g.restore();
  }
  function drawCandyCane(g, r) {
    g.save();
    g.lineCap = "round";
    const path = () => {
      g.beginPath();
      g.moveTo(r * 0.2, r * 0.95);
      g.lineTo(r * 0.2, -r * 0.35);
      g.arc(-r * 0.15, -r * 0.35, r * 0.35, 0, Math.PI, true);
      g.lineTo(-r * 0.5, -r * 0.05);
    };
    g.strokeStyle = "#8f0f18";
    g.lineWidth = r * 0.46;
    path();
    g.stroke();
    g.strokeStyle = "#ffffff";
    g.lineWidth = r * 0.36;
    path();
    g.stroke();
    g.save();
    g.strokeStyle = "#d6282f";
    g.lineWidth = r * 0.36;
    g.setLineDash([r * 0.2, r * 0.22]);
    path();
    g.stroke();
    g.restore();
    g.restore();
  }
  function drawGift(g, r, box, ribbon) {
    g.save();
    g.lineJoin = "round";
    g.strokeStyle = "#3b2a1a";
    g.lineWidth = 2.2;
    g.fillStyle = box;
    rr(g, -r * 0.8, -r * 0.35, r * 1.6, r * 1.15, r * 0.1);
    g.fill();
    g.stroke();
    g.fillStyle = box;
    rr(g, -r * 0.92, -r * 0.62, r * 1.84, r * 0.34, r * 0.08);
    g.fill();
    g.stroke();
    g.fillStyle = ribbon;
    g.fillRect(-r * 0.14, -r * 0.62, r * 0.28, r * 1.42);
    g.fillStyle = ribbon;
    g.strokeStyle = "#3b2a1a";
    g.beginPath();
    g.ellipse(-r * 0.3, -r * 0.78, r * 0.3, r * 0.17, -0.3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(r * 0.3, -r * 0.78, r * 0.3, r * 0.17, 0.3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    circ(g, 0, -r * 0.72, r * 0.12);
    g.fill();
    g.restore();
  }
  function drawFestiveBone(g, r) {
    g.save();
    g.rotate(-0.25);
    drawBoneShape(g, r * 2.1, r * 0.9, "#fff6e0", "#b89a62");
    g.fillStyle = "#2e9e44";
    g.strokeStyle = "#176b24";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(-r * 0.25, -r * 0.05, r * 0.26, r * 0.14, -0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(r * 0.25, -r * 0.05, r * 0.26, r * 0.14, 0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#d6282f";
    circ(g, 0, -r * 0.02, r * 0.1);
    g.fill();
    g.restore();
  }
  function drawGoldenStar(g, r, phase) {
    g.save();
    g.lineJoin = "round";
    g.fillStyle = "#ffd23b";
    g.strokeStyle = "#c9970a";
    g.lineWidth = 3;
    starPath(g, 0, 0, r * 1.05, 5, 0.48);
    g.fill();
    g.stroke();
    g.fillStyle = "#fff1a0";
    starPath(g, 0, -r * 0.02, r * 0.62, 5, 0.5);
    g.fill();
    face(g, r * 0.8, "#5a3b00");
    g.restore();
    void phase;
  }
  function drawSnowball(g, r, rot) {
    g.save();
    g.fillStyle = "#f4f9ff";
    g.strokeStyle = "#9fb8d6";
    g.lineWidth = 2.5;
    circ(g, 0, 0, r * 0.85);
    g.fill();
    g.stroke();
    g.save();
    g.rotate(rot);
    g.strokeStyle = "rgba(150,180,215,0.6)";
    g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3;
      circ(g, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.08);
      g.stroke();
    }
    g.restore();
    g.fillStyle = "#2a3a55";
    circ(g, -r * 0.26, -r * 0.15, r * 0.09);
    g.fill();
    circ(g, r * 0.26, -r * 0.15, r * 0.09);
    g.fill();
    g.fillStyle = "#e8657a";
    g.beginPath();
    g.ellipse(0, r * 0.22, r * 0.16, r * 0.2, 0, 0, Math.PI);
    g.fill();
    g.fillStyle = "#ff9fb0";
    g.beginPath();
    g.ellipse(0, r * 0.3, r * 0.09, r * 0.08, 0, 0, Math.PI);
    g.fill();
    g.restore();
  }
  function drawTinselBall(g, r, rot) {
    g.save();
    g.rotate(rot * 0.5);
    g.fillStyle = "#c9558c";
    g.strokeStyle = "#7a2a55";
    g.lineWidth = 2.2;
    rr(g, -r * 0.7, -r * 0.65, r * 1.4, r * 1.3, r * 0.12);
    g.fill();
    g.stroke();
    g.fillStyle = "#f7d0e6";
    g.fillRect(-r * 0.12, -r * 0.65, r * 0.24, r * 1.3);
    g.strokeStyle = "#e8e8f0";
    g.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + rot;
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
      g.quadraticCurveTo(
        Math.cos(a + 0.4) * r * 1.05,
        Math.sin(a + 0.4) * r * 1.05,
        Math.cos(a + 0.2) * r * 1.2,
        Math.sin(a + 0.2) * r * 1.2,
      );
      g.stroke();
    }
    face(g, r * 0.75, "#3b1a2a");
    g.restore();
  }
  function drawHolidayKitten(g, r) {
    g.save();
    g.lineJoin = "round";
    g.strokeStyle = "#5a3a1a";
    g.lineWidth = 2.2;
    g.strokeStyle = "#e0a35a";
    g.lineWidth = r * 0.18;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(r * 0.55, r * 0.45);
    g.quadraticCurveTo(r * 1.05, r * 0.3, r * 0.9, -r * 0.2);
    g.stroke();
    g.strokeStyle = "#5a3a1a";
    g.lineWidth = 2.2;
    g.fillStyle = "#f2b866";
    g.beginPath();
    g.ellipse(0, r * 0.45, r * 0.6, r * 0.45, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-r * 0.62, -r * 0.35);
    g.lineTo(-r * 0.5, -r * 0.95);
    g.lineTo(-r * 0.15, -r * 0.62);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(r * 0.62, -r * 0.35);
    g.lineTo(r * 0.5, -r * 0.95);
    g.lineTo(r * 0.15, -r * 0.62);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(0, -r * 0.2, r * 0.72, r * 0.6, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = "#b87a32";
    g.lineWidth = 2;
    for (const dx of [-0.3, 0, 0.3]) {
      g.beginPath();
      g.moveTo(dx * r, -r * 0.78);
      g.lineTo(dx * r * 1.1, -r * 0.58);
      g.stroke();
    }
    g.fillStyle = "#2a1a12";
    g.beginPath();
    g.ellipse(-r * 0.26, -r * 0.22, r * 0.08, r * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(r * 0.26, -r * 0.22, r * 0.08, r * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e8657a";
    g.beginPath();
    g.moveTo(-r * 0.08, -r * 0.02);
    g.lineTo(r * 0.08, -r * 0.02);
    g.lineTo(0, r * 0.07);
    g.closePath();
    g.fill();
    g.strokeStyle = "#5a3a1a";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(-r * 0.08, r * 0.1, r * 0.09, 0, Math.PI);
    g.arc(r * 0.08, r * 0.1, r * 0.09, 0, Math.PI);
    g.stroke();
    g.strokeStyle = "rgba(90,58,26,0.7)";
    g.lineWidth = 1.2;
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * r * 0.3, r * 0.02);
      g.lineTo(sd * r * 0.85, -r * 0.06);
      g.moveTo(sd * r * 0.3, r * 0.1);
      g.lineTo(sd * r * 0.85, r * 0.16);
      g.stroke();
    }
    g.fillStyle = "#d6282f";
    rr(g, -r * 0.5, r * 0.22, r, r * 0.2, r * 0.08);
    g.fill();
    g.fillStyle = "#ffffff";
    for (let x = -r * 0.4; x < r * 0.5; x += r * 0.25) g.fillRect(x, r * 0.22, r * 0.1, r * 0.2);
    g.restore();
  }
  function drawWinterChick(g, r) {
    g.save();
    g.lineJoin = "round";
    g.strokeStyle = "#8a6a10";
    g.lineWidth = 2.2;
    g.fillStyle = "#f28a1e";
    g.beginPath();
    g.moveTo(-r * 0.2, r * 0.85);
    g.lineTo(-r * 0.3, r);
    g.moveTo(r * 0.2, r * 0.85);
    g.lineTo(r * 0.3, r);
    g.stroke();
    g.fillStyle = "#ffe066";
    g.beginPath();
    g.ellipse(0, r * 0.35, r * 0.62, r * 0.55, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(-r * 0.55, r * 0.35, r * 0.2, r * 0.32, 0.3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(0, -r * 0.3, r * 0.55, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#f28a1e";
    g.beginPath();
    g.moveTo(-r * 0.14, -r * 0.22);
    g.lineTo(r * 0.14, -r * 0.22);
    g.lineTo(0, -r * 0.02);
    g.closePath();
    g.fill();
    g.fillStyle = "#2a1a12";
    circ(g, -r * 0.2, -r * 0.4, r * 0.07);
    g.fill();
    circ(g, r * 0.2, -r * 0.4, r * 0.07);
    g.fill();
    g.fillStyle = "#d6282f";
    g.beginPath();
    g.moveTo(-r * 0.12, -r * 0.82);
    g.quadraticCurveTo(0, -r * 1.05, r * 0.14, -r * 0.84);
    g.fill();
    g.fillStyle = "#2e9e44";
    rr(g, -r * 0.48, r * 0.02, r * 0.96, r * 0.2, r * 0.08);
    g.fill();
    g.fillStyle = "#ffffff";
    for (let x = -r * 0.4; x < r * 0.45; x += r * 0.22) g.fillRect(x, r * 0.02, r * 0.09, r * 0.2);
    g.restore();
  }
  function drawOrnamentLetter(g, r, ch) {
    g.save();
    const col = letterColor(ch);
    g.fillStyle = "#e2be5a";
    rr(g, -r * 0.16, -r * 1.12, r * 0.32, r * 0.22, 2);
    g.fill();
    g.strokeStyle = "#e2be5a";
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(0, -r * 1.22, r * 0.14, Math.PI, 0);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.strokeStyle = col;
    g.lineWidth = Math.max(4, r * 0.17);
    circ(g, 0, 0, r);
    g.fill();
    g.stroke();
    g.strokeStyle = "#0d3b66";
    g.lineWidth = 2.5;
    circ(g, 0, 0, r + Math.max(4, r * 0.17) / 2 + 1);
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    g.ellipse(-r * 0.38, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = col;
    font(g, Math.round(r * 1.25), 900);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, 0, r * 0.06);
    g.restore();
  }
  function drawHolidayColorShape(g, r, colorKey, shape) {
    const c = COLORS[colorKey] || COLORS.red;
    g.save();
    g.lineJoin = "round";
    if (shape === "gift") {
      drawGift(g, r * 0.9, c.hex, "#fff4d6");
    } else if (shape === "ornament") {
      g.fillStyle = "#e2be5a";
      rr(g, -r * 0.14, -r * 1.08, r * 0.28, r * 0.2, 2);
      g.fill();
      g.fillStyle = c.hex;
      g.strokeStyle = c.dark;
      g.lineWidth = 3;
      circ(g, 0, 0, r * 0.95);
      g.fill();
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.55)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, r * 0.62, 0.2, 1.2);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.6)";
      g.beginPath();
      g.ellipse(-r * 0.35, -r * 0.4, r * 0.2, r * 0.1, -0.6, 0, Math.PI * 2);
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
  function drawItem(g, s, it) {
    if (it.gone) return;
    const r = it.r;
    let alpha = 1;
    const passY = groundY(s) - r * 1.25;
    if (it.y > passY) alpha *= Math.max(0, 1 - (it.y - passY) / (it.r * 0.9));
    const bob = Math.sin(s.time * 3 + it.phase) * 3;
    g.save();
    g.globalAlpha = alpha;
    g.translate(it.x, it.y + bob);
    if (!it.silly) {
      const halo = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9);
      halo.addColorStop(0, "rgba(255,255,230,0.85)");
      halo.addColorStop(1, "rgba(255,255,230,0)");
      g.fillStyle = halo;
      circ(g, 0, 0, r * 1.9);
      g.fill();
    }
    if (it.kind === "letter" && s.game === "spell" && it.letter === NAME_LETTERS[s.spellIdx]) {
      const pulse = (Math.sin(s.time * 5 + it.phase) + 1) / 2;
      g.save();
      g.strokeStyle = "rgba(255,200,40," + (0.6 + pulse * 0.4) + ")";
      g.lineWidth = 4;
      g.setLineDash([8, 7]);
      g.lineDashOffset = -s.time * 20;
      circ(g, 0, 0, r * 1.42);
      g.stroke();
      g.setLineDash([]);
      for (let k = 0; k < 4; k++) {
        const a = s.time * 1.6 + (k * Math.PI) / 2;
        drawStar(g, Math.cos(a) * r * 1.55, Math.sin(a) * r * 1.55, 5 + pulse * 3, "#fff6b0");
      }
      g.restore();
    }
    if (it.kind === "color" && s.game === "color" && it.color === s.color) {
      g.save();
      g.strokeStyle = "rgba(255,255,255,0.85)";
      g.lineWidth = 4;
      g.setLineDash([8, 7]);
      g.lineDashOffset = -s.time * 20;
      circ(g, 0, 0, r * 1.5);
      g.stroke();
      g.restore();
    }
    g.save();
    g.rotate(Math.sin(s.time * (it.silly ? 3 : 2) + it.phase) * 0.12);
    if (it.kind === "bone") drawFestiveBone(g, r);
    else if (it.kind === "cookie") drawGingerbreadMan(g, r);
    else if (it.kind === "candy") drawCandyCane(g, r);
    else if (it.kind === "gift") drawGift(g, r, "#d6282f", "#ffd93b");
    else if (it.kind === "star") drawGoldenStar(g, r, it.phase);
    else if (it.kind === "kitten") drawHolidayKitten(g, r);
    else if (it.kind === "snowball") drawSnowball(g, r, it.rot);
    else if (it.kind === "tinsel") drawTinselBall(g, r, it.rot);
    else if (it.kind === "chick") drawWinterChick(g, r);
    else if (it.kind === "letter") drawOrnamentLetter(g, r, it.letter);
    else if (it.kind === "color") drawHolidayColorShape(g, r, it.color, it.shape);
    g.restore();
    if (it.kind === "color") {
      const c = COLORS[it.color] || COLORS.red;
      label(g, c.name, r * 1.6, Math.round(r * 0.62), c.dark);
    } else if (!it.silly && it.kind !== "letter") {
      const fill =
        it.kind === "star" || it.kind === "bone"
          ? "#b8740a"
          : it.kind === "gift"
            ? "#1c6b2a"
            : it.kind === "candy"
              ? "#c8202c"
              : "#8a4a1a";
      label(g, GOOD[it.kind] || "", r * 1.55, Math.round(r * 0.72), fill);
    }
    g.restore();
  }

  Object.assign(window.FairmontGame, {
    drawSnowflake,
    drawBackdrop,
    drawGingerbreadMan,
    drawOrnamentLetter,
    drawHolidayColorShape,
    drawItem,
  });

  // Layout helpers shared with js/game.js
  function pupScale(s) {
    return s.W < 520 ? 1 : s.W < 900 ? 1.15 : 1.3;
  }
  function groundY(s) {
    return s.H - (s.W < 900 ? 104 : 48);
  }
  function spawnY(s) {
    return s.screen === "play" ? 176 : 150;
  }
  function itemRadius(s) {
    return s.W < 520 ? 30 : s.W < 900 ? 34 : 38;
  }

  Object.assign(window.FairmontGame, { pupScale, groundY, spawnY, itemRadius });
})();
