(function () {
  "use strict";

  // Shared pup artwork and dispatch to custom character drawings.
  const { OUTL, rr, circ, drawPawIcon } = window.PawPatrolGame;

  function drawSantaHat(g, x, y, s, tilt) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(s, s);
    g.lineJoin = "round";
    g.strokeStyle = OUTL;
    g.lineWidth = 2.2;
    g.fillStyle = "#d6282f";
    g.beginPath();
    g.moveTo(-15, 0);
    g.quadraticCurveTo(-12, -22, 8, -28);
    g.quadraticCurveTo(20, -30, 24, -20);
    g.quadraticCurveTo(12, -18, 15, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    rr(g, -18, -4, 36, 9, 4.5);
    g.fill();
    g.stroke();
    circ(g, 26, -20, 6);
    g.fill();
    g.stroke();
    g.restore();
  }
  function drawPup(g, cx, feetY, pup, o) {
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
    g.ellipse(0, 1, 30, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.translate(0, -bob);
    const wag = Math.sin(t * (moving ? 18 : 7)) * 0.35;
    g.save();
    g.translate(-17, -30);
    g.rotate(-0.9 + wag);
    g.fillStyle = pup.furDark;
    g.strokeStyle = OUTL;
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(0, -10, 6, 13, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
    const step = moving ? Math.sin(t * 14) * 4 : 0;
    const leg = (x, dx) => {
      g.fillStyle = pup.fur;
      g.strokeStyle = OUTL;
      g.lineWidth = 2.5;
      rr(g, x - 7 + dx, -20, 14, 20, 6);
      g.fill();
      g.stroke();
      g.fillStyle = pup.muzzle;
      g.beginPath();
      g.ellipse(x + dx, -2, 8, 4, 0, 0, Math.PI * 2);
      g.fill();
    };
    leg(-10, step);
    leg(10, -step);
    g.fillStyle = pup.fur;
    g.strokeStyle = OUTL;
    g.lineWidth = 2.5;
    rr(g, -20, -46, 40, 32, 14);
    g.fill();
    g.stroke();
    g.fillStyle = pup.suit;
    rr(g, -18, -45, 36, 26, 11);
    g.fill();
    g.strokeStyle = pup.suitTrim;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-17, -24);
    g.lineTo(17, -24);
    g.stroke();
    g.fillStyle = "#fff";
    circ(g, 0, -33, 7);
    g.fill();
    g.strokeStyle = pup.badge;
    g.lineWidth = 2;
    g.stroke();
    drawPawIcon(g, 0, -33, 4.2, pup.badge);
    const hy = -60;
    g.strokeStyle = OUTL;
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
    g.strokeStyle = OUTL;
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
      circ(g, 24, hy - 6, 3.5);
      g.fill();
      g.beginPath();
      g.ellipse(15, hy + 12, 4, 3, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (pup.id === "skye") {
      g.fillStyle = "#fff3e0";
      g.beginPath();
      g.ellipse(0, hy - 18, 9, 5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = pup.muzzle;
    g.strokeStyle = OUTL;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, hy + 9, 13, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#2a1a12";
    g.beginPath();
    g.ellipse(0, hy + 5, 5, 3.6, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#2a1a12";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, hy + 8);
    g.lineTo(0, hy + 11);
    g.moveTo(-5, hy + 12);
    g.quadraticCurveTo(0, hy + 16, 5, hy + 12);
    g.stroke();
    if (moving) {
      g.fillStyle = "#ff7b9c";
      g.beginPath();
      g.ellipse(0, hy + 15, 3, 2.2, 0, 0, Math.PI);
      g.fill();
    }
    const blink = Math.sin(t * 1.3 + pup.name.length) > 0.985;
    for (const ex of [-9, 9]) {
      if (blink) {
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
        circ(g, ex + 2, hy - 4.5, 1.5);
        g.fill();
      }
    }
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
    g.strokeStyle = OUTL;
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
      circ(g, 0, hy - 20, 3.5);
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
      rr(g, -3, hy - 28, 6, 15, 3);
      g.fill();
      if (pup.gear === "hardhat") {
        g.fillStyle = "#fff";
        circ(g, 0, hy - 20, 3);
        g.fill();
      }
    } else if (pup.gear === "goggles") {
      g.fillStyle = pup.gearColor;
      rr(g, -23, hy - 24, 46, 8, 4);
      g.fill();
      g.stroke();
      g.fillStyle = "#bfe9ff";
      g.strokeStyle = "#c9558c";
      g.lineWidth = 3;
      circ(g, -9, hy - 20, 7);
      g.fill();
      g.stroke();
      circ(g, 9, hy - 20, 7);
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.8)";
      circ(g, -11, hy - 22, 2);
      g.fill();
    }
    if (o.festive) {
      if (pup.gear === "goggles") drawSantaHat(g, -2, hy - 27, 0.72, -0.22);
      else if (pup.gear === "cap") drawSantaHat(g, -3, hy - 27, 0.74, -0.25);
      else drawSantaHat(g, -2, hy - 29, 0.74, -0.22);
    }
    g.restore();
  }

  function drawCharacter(g, x, feetY, character, options) {
    if (character.draw) character.draw(g, x, feetY, options);
    else drawPup(g, x, feetY, character, options);
  }

  Object.assign(window.PawPatrolGame, { drawCharacter });
})();
