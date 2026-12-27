(function () {
  "use strict";

  // Nainai character artwork.
  const { OUTL, rr, circ } = window.PawPatrolGame;

  function drawNainai(g, cx, feetY, o) {
    const s = (o.scale || 1) * 0.98,
      t = o.time || 0,
      moving = !!o.moving,
      face2 = o.facing || 1;
    const bob = moving ? Math.abs(Math.sin(t * 12)) * 2.5 : Math.sin(t * 2.1) * 1.1;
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
    const step = moving ? Math.sin(t * 12) * 3 : 0;
    const SKIN = "#f4cba8";
    for (const [lx, dx] of [
      [-7, step],
      [7, -step],
    ]) {
      g.fillStyle = "#e9d3b8";
      g.strokeStyle = OUTL;
      g.lineWidth = 2;
      rr(g, lx - 4.5 + dx, -18, 9, 13, 4);
      g.fill();
      g.stroke();
    }
    for (const [lx, dx] of [
      [-7, step],
      [7, -step],
    ]) {
      g.fillStyle = "#6b2a3a";
      g.strokeStyle = OUTL;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(lx + 1 + dx, -4.5, 7.5, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#1f6b3a";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-12, -34);
    g.lineTo(12, -34);
    g.lineTo(21, -9);
    g.quadraticCurveTo(0, -5, -21, -9);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#f2c230";
    rr(g, -20.5, -13, 41, 3, 1.5);
    g.fill();
    const swing = moving ? Math.sin(t * 12) * 3 : 0;
    for (const [ax, dir] of [
      [-1, -1],
      [1, 1],
    ]) {
      g.save();
      g.translate(ax * 16.5, -40);
      g.rotate(dir * 0.28 + swing * dir * 0.04);
      g.fillStyle = "#c8202c";
      g.strokeStyle = OUTL;
      g.lineWidth = 2.2;
      rr(g, -5, -2, 10, 16, 5);
      g.fill();
      g.stroke();
      g.fillStyle = "#f7ecd6";
      rr(g, -5.2, 12, 10.4, 3.5, 1.6);
      g.fill();
      g.fillStyle = SKIN;
      circ(g, 0, 17.5, 4.4);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#fbf1dc";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.4;
    rr(g, -15, -46, 30, 26, 9);
    g.fill();
    g.stroke();
    g.fillStyle = "#c8202c";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-16, -45);
    g.lineTo(-5, -45);
    g.lineTo(-3.5, -38);
    g.lineTo(-3.5, -21);
    g.lineTo(-16, -21);
    g.quadraticCurveTo(-17.5, -33, -16, -45);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(16, -45);
    g.lineTo(5, -45);
    g.lineTo(3.5, -38);
    g.lineTo(3.5, -21);
    g.lineTo(16, -21);
    g.quadraticCurveTo(17.5, -33, 16, -45);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#f2c230";
    g.strokeStyle = "#a67c00";
    g.lineWidth = 1;
    for (const yy of [-36, -30, -24]) {
      circ(g, 6.5, yy, 1.8);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#fff8ea";
    g.strokeStyle = OUTL;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-7, -46);
    g.quadraticCurveTo(0, -39, 7, -46);
    g.quadraticCurveTo(0, -48, -7, -46);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#2e9e44";
    g.strokeStyle = "#176b24";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(-11, -41, 3.6, 2, -0.6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(-9, -38.5, 3.6, 2, 0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#e8232f";
    circ(g, -10.5, -39.5, 1.3);
    g.fill();
    circ(g, -9, -40.6, 1.3);
    g.fill();
    g.fillStyle = "#f7ecd6";
    g.strokeStyle = OUTL;
    g.lineWidth = 1.8;
    rr(g, -11, -49, 22, 6, 3);
    g.fill();
    g.stroke();
    g.strokeStyle = "#c8202c";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-9, -46);
    g.lineTo(9, -46);
    g.stroke();
    const hy = -60;
    g.fillStyle = "#c9ced6";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    circ(g, 0, hy - 22, 7.5);
    g.fill();
    g.stroke();
    g.fillStyle = SKIN;
    g.strokeStyle = OUTL;
    g.lineWidth = 2;
    circ(g, -20.5, hy + 2, 3.8);
    g.fill();
    g.stroke();
    circ(g, 20.5, hy + 2, 3.8);
    g.fill();
    g.stroke();
    g.fillStyle = "#fffdf5";
    g.strokeStyle = "#b9b3a0";
    g.lineWidth = 1;
    circ(g, -20.5, hy + 7, 2.4);
    g.fill();
    g.stroke();
    circ(g, 20.5, hy + 7, 2.4);
    g.fill();
    g.stroke();
    g.fillStyle = SKIN;
    g.strokeStyle = OUTL;
    g.lineWidth = 2.3;
    g.beginPath();
    g.ellipse(0, hy, 20.5, 19.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#c9ced6";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-21.5, hy + 9);
    g.quadraticCurveTo(-24, hy - 23, 0, hy - 23.5);
    g.quadraticCurveTo(24, hy - 23, 21.5, hy + 9);
    g.quadraticCurveTo(19, hy + 4, 18, hy - 4);
    g.quadraticCurveTo(12, hy - 12, 3, hy - 13);
    g.quadraticCurveTo(-8, hy - 15, -18, hy - 4);
    g.quadraticCurveTo(-19, hy + 4, -21.5, hy + 9);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#9aa1ab";
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-14, hy - 17);
    g.quadraticCurveTo(-6, hy - 21, 4, hy - 20);
    g.stroke();
    const blink = Math.sin(t * 1.2 + 4) > 0.985;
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
        g.ellipse(ex, hy + 1, 3, 3.7, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff";
        circ(g, ex + 1, hy - 0.5, 1.2);
        g.fill();
      }
    }
    g.strokeStyle = "#8a6a4a";
    g.lineWidth = 1.5;
    circ(g, -7, hy + 1, 6.2);
    g.stroke();
    circ(g, 7, hy + 1, 6.2);
    g.stroke();
    g.beginPath();
    g.moveTo(-0.8, hy + 0.5);
    g.quadraticCurveTo(0, hy - 1, 0.8, hy + 0.5);
    g.stroke();
    g.strokeStyle = "#9a3b3b";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, hy + 7, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.save();
    g.globalAlpha = 0.6;
    g.fillStyle = "#ff8fa3";
    g.beginPath();
    g.ellipse(-13.5, hy + 7, 4, 2.5, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(13.5, hy + 7, 4, 2.5, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.restore();
  }

  Object.assign(window.PawPatrolGame, { drawNainai });
})();
