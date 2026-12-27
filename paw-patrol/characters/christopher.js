(function () {
  "use strict";

  // Christopher character artwork.
  const { OUTL, rr, circ } = window.PawPatrolGame;

  function drawChristopher(g, cx, feetY, o) {
    const s = o.scale || 1,
      t = o.time || 0,
      moving = !!o.moving,
      face2 = o.facing || 1;
    const bob = moving ? Math.abs(Math.sin(t * 14)) * 3 : Math.sin(t * 2.2) * 1.2;
    g.save();
    g.translate(cx, feetY);
    g.scale(s * (face2 < 0 ? -1 : 1), s);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.save();
    g.globalAlpha = 0.22;
    g.fillStyle = "#000";
    g.beginPath();
    g.ellipse(0, 1, 26, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.translate(0, -bob);
    const step = moving ? Math.sin(t * 14) * 4 : 0;
    const SKIN = "#f6cfa6";
    for (const [lx, dx] of [
      [-8, step],
      [8, -step],
    ]) {
      g.fillStyle = "#3b4a63";
      g.strokeStyle = OUTL;
      g.lineWidth = 2.2;
      rr(g, lx - 5.5 + dx, -22, 11, 18, 4);
      g.fill();
      g.stroke();
    }
    for (const [lx, dx] of [
      [-8, step],
      [8, -step],
    ]) {
      g.fillStyle = "#e8262f";
      g.strokeStyle = OUTL;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(lx - 6 + dx, -8);
      g.lineTo(lx + 5 + dx, -8);
      g.quadraticCurveTo(lx + 12 + dx, -7, lx + 12 + dx, -2);
      g.lineTo(lx - 6 + dx, -2);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#ffffff";
      rr(g, lx - 6.5 + dx, -3.2, 19, 3.4, 1.6);
      g.fill();
      g.strokeStyle = "#ffffff";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(lx - 3 + dx, -6.5);
      g.lineTo(lx + 3 + dx, -6.5);
      g.stroke();
    }
    const swing = moving ? Math.sin(t * 14) * 3 : 0;
    for (const [ax, dir] of [
      [-1, -1],
      [1, 1],
    ]) {
      g.save();
      g.translate(ax * 17, -40);
      g.rotate(dir * 0.25 + swing * dir * 0.04);
      g.fillStyle = "#b3262e";
      g.strokeStyle = OUTL;
      g.lineWidth = 2.2;
      rr(g, -5, -2, 10, 16, 5);
      g.fill();
      g.stroke();
      g.fillStyle = SKIN;
      circ(g, 0, 16, 4.6);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#b3262e";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.4;
    rr(g, -16, -46, 32, 27, 9);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    for (const [dx, dy] of [
      [-11, -40],
      [11, -40],
      [-12, -27],
      [12, -27],
    ]) {
      circ(g, dx, dy, 1.5);
      g.fill();
    }
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.fillStyle = "#6b7a3a";
    g.beginPath();
    g.moveTo(-16, -45);
    g.lineTo(-6, -45);
    g.lineTo(-4, -38);
    g.lineTo(-4, -20);
    g.lineTo(-16, -20);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(16, -45);
    g.lineTo(6, -45);
    g.lineTo(4, -38);
    g.lineTo(4, -20);
    g.lineTo(16, -20);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#4f5c28";
    g.lineWidth = 1.6;
    for (const yy of [-38, -32, -26]) {
      g.beginPath();
      g.moveTo(-15.5, yy);
      g.lineTo(-4.5, yy);
      g.moveTo(4.5, yy);
      g.lineTo(15.5, yy);
      g.stroke();
    }
    g.strokeStyle = "#d9c27a";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, -37);
    g.lineTo(0, -21);
    g.stroke();
    const hy = -60;
    g.fillStyle = SKIN;
    g.strokeStyle = OUTL;
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(0, hy, 21, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    const blink = Math.sin(t * 1.3 + 3) > 0.985;
    for (const ex of [-7.5, 7.5]) {
      if (blink) {
        g.strokeStyle = "#2a1a12";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(ex - 3.5, hy + 1);
        g.lineTo(ex + 3.5, hy + 1);
        g.stroke();
      } else {
        g.fillStyle = "#3a2415";
        g.beginPath();
        g.ellipse(ex, hy + 1, 3.2, 4, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff";
        circ(g, ex + 1.1, hy - 0.6, 1.3);
        g.fill();
      }
    }
    g.strokeStyle = "#7a3b22";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, hy + 7, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    if (moving) {
      g.fillStyle = "#e8657a";
      g.beginPath();
      g.ellipse(0, hy + 11.5, 2.6, 1.8, 0, 0, Math.PI);
      g.fill();
    }
    g.save();
    g.globalAlpha = 0.45;
    g.fillStyle = "#ff8f7a";
    g.beginPath();
    g.ellipse(-14, hy + 7, 3.8, 2.4, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(14, hy + 7, 3.8, 2.4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.save();
    g.beginPath();
    g.moveTo(-21, hy - 4);
    g.quadraticCurveTo(-22, hy - 28, 0, hy - 29);
    g.quadraticCurveTo(22, hy - 28, 21, hy - 4);
    g.closePath();
    g.fillStyle = "#8d939c";
    g.fill();
    g.save();
    g.clip();
    for (const [c, yy] of [
      ["#d6282f", -17],
      ["#f28a1e", -13],
      ["#f5cf3a", -9],
    ]) {
      g.fillStyle = c;
      g.fillRect(-24, hy + yy, 48, 4);
    }
    g.restore();
    g.strokeStyle = OUTL;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-21, hy - 4);
    g.quadraticCurveTo(-22, hy - 28, 0, hy - 29);
    g.quadraticCurveTo(22, hy - 28, 21, hy - 4);
    g.stroke();
    g.fillStyle = "#7b818a";
    rr(g, -22.5, hy - 8, 45, 8, 4);
    g.fill();
    g.stroke();
    g.fillStyle = "#8d939c";
    rr(g, -26, hy - 5, 9, 20, 4.5);
    g.fill();
    g.stroke();
    rr(g, 17, hy - 5, 9, 20, 4.5);
    g.fill();
    g.stroke();
    const px = 0,
      py = hy - 34;
    g.fillStyle = "#f7d43c";
    g.strokeStyle = "#b8900c";
    g.lineWidth = 1.8;
    g.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2,
        r = i % 2 ? 8.5 : 11;
      g.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#fff1a0";
    circ(g, px - 3, py - 3, 3);
    g.fill();
    g.restore();
    g.restore();
  }

  Object.assign(window.PawPatrolGame, { drawChristopher });
})();
