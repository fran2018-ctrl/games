(function () {
  "use strict";

  // Elise character artwork.
  const { OUTL, rr, circ } = window.PawPatrolGame;

  function drawElise(g, cx, feetY, o) {
    const s = (o.scale || 1) * 0.92,
      t = o.time || 0,
      moving = !!o.moving,
      face2 = o.facing || 1;
    const bob = moving ? Math.abs(Math.sin(t * 14)) * 3 : Math.sin(t * 2.4) * 1.2;
    g.save();
    g.translate(cx, feetY);
    g.scale(s * (face2 < 0 ? -1 : 1), s);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.save();
    g.globalAlpha = 0.22;
    g.fillStyle = "#000";
    g.beginPath();
    g.ellipse(0, 1, 24, 5.5, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.translate(0, -bob);
    const step = moving ? Math.sin(t * 14) * 3.5 : 0;
    const SKIN = "#f6cfa6";
    for (const [lx, dx] of [
      [-7, step],
      [7, -step],
    ]) {
      g.fillStyle = "#f9d6df";
      g.strokeStyle = OUTL;
      g.lineWidth = 2;
      rr(g, lx - 4.5 + dx, -18, 9, 14, 4);
      g.fill();
      g.stroke();
    }
    for (const [lx, dx] of [
      [-7, step],
      [7, -step],
    ]) {
      g.fillStyle = "#b89558";
      g.strokeStyle = OUTL;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(lx + 1 + dx, -4, 7.5, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.strokeStyle = "#f5df9c";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(lx - 2 + dx, -6);
      g.lineTo(lx + 4 + dx, -6);
      g.stroke();
    }
    const swing = moving ? Math.sin(t * 14) * 3 : 0;
    for (const [ax, dir] of [
      [-1, -1],
      [1, 1],
    ]) {
      g.save();
      g.translate(ax * 15, -37);
      g.rotate(dir * 0.3 + swing * dir * 0.04);
      g.fillStyle = "#fff8eb";
      g.strokeStyle = OUTL;
      g.lineWidth = 2;
      circ(g, 0, 1, 6.2);
      g.fill();
      g.stroke();
      g.fillStyle = SKIN;
      rr(g, -3.5, 4, 7, 10, 3.5);
      g.fill();
      g.stroke();
      circ(g, 0, 14, 4);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#fff5e1";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-13, -41);
    g.lineTo(13, -41);
    g.quadraticCurveTo(23, -24, 24, -14);
    for (let x = 24; x >= -24; x -= 8) g.quadraticCurveTo(x - 4, -10, x - 8, -14);
    g.quadraticCurveTo(-23, -24, -13, -41);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#e2be5a";
    for (const [dx, dy] of [
      [-12, -21],
      [-4, -18],
      [5, -22],
      [13, -18],
      [0, -26],
    ]) {
      circ(g, dx, dy, 1.8);
      g.fill();
    }
    g.fillStyle = "#fffdf7";
    g.strokeStyle = "#c9b592";
    g.lineWidth = 2;
    rr(g, -14, -42, 28, 17, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#f7c7d4";
    g.strokeStyle = OUTL;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-10, -42);
    g.quadraticCurveTo(0, -34, 10, -42);
    g.quadraticCurveTo(0, -45, -10, -42);
    g.closePath();
    g.fill();
    g.stroke();
    const hy = -57;
    g.fillStyle = SKIN;
    g.strokeStyle = OUTL;
    g.lineWidth = 2.3;
    g.beginPath();
    g.ellipse(0, hy, 20, 18.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#2b1e16";
    g.strokeStyle = "#1c120d";
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, hy - 3, 20.5, Math.PI * 0.92, Math.PI * 2.08);
    g.quadraticCurveTo(16, hy - 12, 10, hy - 11);
    g.quadraticCurveTo(4, hy - 16, 0, hy - 11);
    g.quadraticCurveTo(-5, hy - 16, -11, hy - 11);
    g.quadraticCurveTo(-16, hy - 12, -20, hy - 2);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#f7c7d4";
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(0, hy - 2, 19.5, Math.PI * 1.12, Math.PI * 1.88);
    g.stroke();
    g.fillStyle = "#f7c7d4";
    g.strokeStyle = "#c97b93";
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(-6, hy - 22, 7, 4.5, -0.35, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(6, hy - 22, 7, 4.5, 0.35, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#fff5f8";
    circ(g, 0, hy - 21.5, 3.2);
    g.fill();
    g.stroke();
    const blink = Math.sin(t * 1.3 + 5) > 0.985;
    for (const ex of [-7, 7]) {
      if (blink) {
        g.strokeStyle = "#2a1a12";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(ex - 3.2, hy + 1);
        g.lineTo(ex + 3.2, hy + 1);
        g.stroke();
      } else {
        g.fillStyle = "#2e1c11";
        g.beginPath();
        g.ellipse(ex, hy + 1, 3.2, 4, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff";
        circ(g, ex + 1.1, hy - 0.6, 1.3);
        g.fill();
      }
    }
    g.strokeStyle = "#7a3b22";
    g.lineWidth = 1.9;
    g.beginPath();
    g.arc(0, hy + 6.5, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = "#ff8fa3";
    g.beginPath();
    g.ellipse(-13, hy + 6.5, 3.8, 2.4, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(13, hy + 6.5, 3.8, 2.4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.restore();
  }

  Object.assign(window.PawPatrolGame, { drawElise });
})();
