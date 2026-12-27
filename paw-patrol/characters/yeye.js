(function () {
  "use strict";

  // Yeye character artwork.
  const { OUTL, rr, circ } = window.PawPatrolGame;

  function drawYeye(g, cx, feetY, o) {
    const s = (o.scale || 1) * 1.02,
      t = o.time || 0,
      moving = !!o.moving,
      face2 = o.facing || 1;
    const bob = moving ? Math.abs(Math.sin(t * 12)) * 2.5 : Math.sin(t * 2) * 1.1;
    g.save();
    g.translate(cx, feetY);
    g.scale(s * (face2 < 0 ? -1 : 1), s);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.save();
    g.globalAlpha = 0.22;
    g.fillStyle = "#000";
    g.beginPath();
    g.ellipse(0, 1, 27, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.translate(0, -bob);
    const step = moving ? Math.sin(t * 12) * 3.5 : 0;
    const SKIN = "#f1c9a5";
    for (const [lx, dx] of [
      [-8, step],
      [8, -step],
    ]) {
      g.fillStyle = "#3a3f4f";
      g.strokeStyle = OUTL;
      g.lineWidth = 2.2;
      rr(g, lx - 5.5 + dx, -22, 11, 17, 4);
      g.fill();
      g.stroke();
    }
    for (const [lx, dx] of [
      [-8, step],
      [8, -step],
    ]) {
      g.fillStyle = "#5a3a22";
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
    }
    const swing = moving ? Math.sin(t * 12) * 3 : 0;
    for (const [ax, dir] of [
      [-1, -1],
      [1, 1],
    ]) {
      g.save();
      g.translate(ax * 18, -41);
      g.rotate(dir * 0.25 + swing * dir * 0.04);
      g.fillStyle = "#7a1f2b";
      g.strokeStyle = OUTL;
      g.lineWidth = 2.2;
      rr(g, -5.5, -2, 11, 17, 5);
      g.fill();
      g.stroke();
      g.fillStyle = SKIN;
      circ(g, 0, 17, 4.6);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#eef3fb";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.4;
    rr(g, -17, -47, 34, 28, 8);
    g.fill();
    g.stroke();
    g.fillStyle = "#23355f";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-17, -46);
    g.lineTo(-6, -46);
    g.lineTo(-4, -39);
    g.lineTo(-4, -20);
    g.lineTo(-17, -20);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(17, -46);
    g.lineTo(6, -46);
    g.lineTo(4, -39);
    g.lineTo(4, -20);
    g.lineTo(17, -20);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#e2be5a";
    for (const [dx, dy] of [
      [-13, -36],
      [-8, -36],
      [8, -36],
      [13, -36],
      [-13, -27],
      [-8, -27],
      [8, -27],
      [13, -27],
    ]) {
      circ(g, dx, dy, 1.3);
      g.fill();
    }
    g.strokeStyle = "#c8202c";
    g.lineWidth = 1.6;
    for (const yy of [-32, -23]) {
      g.beginPath();
      g.moveTo(-16.5, yy);
      g.lineTo(-4.5, yy);
      g.moveTo(4.5, yy);
      g.lineTo(16.5, yy);
      g.stroke();
    }
    g.fillStyle = "#ffffff";
    g.strokeStyle = OUTL;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-6, -47);
    g.lineTo(-1.5, -41);
    g.lineTo(-5, -39);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(6, -47);
    g.lineTo(1.5, -41);
    g.lineTo(5, -39);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#c8202c";
    g.beginPath();
    g.moveTo(-2, -45);
    g.lineTo(2, -45);
    g.lineTo(2.6, -35);
    g.lineTo(0, -32.5);
    g.lineTo(-2.6, -35);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#d6282f";
    g.strokeStyle = OUTL;
    g.lineWidth = 2;
    rr(g, -12, -50, 24, 7, 3.5);
    g.fill();
    g.stroke();
    rr(g, 3, -46, 7, 17, 3);
    g.fill();
    g.stroke();
    g.strokeStyle = "#f2c230";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(3.5, -34);
    g.lineTo(9.5, -34);
    g.moveTo(3.5, -31.5);
    g.lineTo(9.5, -31.5);
    g.stroke();
    const hy = -62;
    g.fillStyle = SKIN;
    g.strokeStyle = OUTL;
    g.lineWidth = 2;
    circ(g, -21, hy + 2, 4);
    g.fill();
    g.stroke();
    circ(g, 21, hy + 2, 4);
    g.fill();
    g.stroke();
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(0, hy, 21, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#c9ced6";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-21.5, hy + 1);
    g.quadraticCurveTo(-23, hy - 24, 0, hy - 24.5);
    g.quadraticCurveTo(23, hy - 24, 21.5, hy + 1);
    g.quadraticCurveTo(21, hy - 9, 17, hy - 11);
    g.quadraticCurveTo(8, hy - 15, 0, hy - 13.5);
    g.quadraticCurveTo(-8, hy - 15, -17, hy - 11);
    g.quadraticCurveTo(-21, hy - 9, -21.5, hy + 1);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#9aa1ab";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-12, hy - 20);
    g.quadraticCurveTo(-6, hy - 22, 0, hy - 21);
    g.stroke();
    const blink = Math.sin(t * 1.1 + 2) > 0.985;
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
        g.ellipse(ex, hy + 1, 3, 3.7, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff";
        circ(g, ex + 1, hy - 0.5, 1.2);
        g.fill();
      }
    }
    g.strokeStyle = "#4a3a2a";
    g.lineWidth = 1.8;
    circ(g, -7.5, hy + 1, 6.6);
    g.stroke();
    circ(g, 7.5, hy + 1, 6.6);
    g.stroke();
    g.beginPath();
    g.moveTo(-1, hy + 0.5);
    g.quadraticCurveTo(0, hy - 1, 1, hy + 0.5);
    g.stroke();
    g.beginPath();
    g.moveTo(-14, hy);
    g.lineTo(-20.5, hy - 1);
    g.moveTo(14, hy);
    g.lineTo(20.5, hy - 1);
    g.stroke();
    g.strokeStyle = "#7a3b22";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, hy + 7.5, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.save();
    g.globalAlpha = 0.45;
    g.fillStyle = "#ff8f7a";
    g.beginPath();
    g.ellipse(-14.5, hy + 7.5, 3.6, 2.3, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(14.5, hy + 7.5, 3.6, 2.3, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.restore();
  }

  Object.assign(window.PawPatrolGame, { drawYeye });
})();
