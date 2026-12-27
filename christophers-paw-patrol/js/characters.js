(function () {
  "use strict";

  // Character catalog, drawing primitives and character artwork shared by every background.
  const { FONT, OUTL, BACKGROUNDS } = window.PawPatrolGame;

  const CHARACTERS = [
    {
      id: "christopher",
      name: "Christopher",
      human: true,
      draw: drawChristopher,
      suit: "#6b7a3a",
      says: "Hi Christopher! Let's go on an adventure!",
    },
    {
      id: "elise",
      name: "Elise",
      human: true,
      draw: drawElise,
      suit: "#fff6e5",
      says: "Hi Elise! Baby sister is ready for an adventure!",
    },
    {
      id: "yeye",
      name: "Yeye",
      role: "Grandpa",
      human: true,
      draw: drawYeye,
      suit: "#7a1f2b",
      says: "Hi Yeye! Grandpa is ready for an adventure!",
    },
    {
      id: "nainai",
      name: "Nainai",
      role: "Grandma",
      human: true,
      draw: drawNainai,
      suit: "#c8202c",
      says: "Hi Nainai! Grandma is ready for an adventure!",
    },
    {
      id: "chase",
      name: "Chase",
      fur: "#d9a35f",
      furDark: "#a8722f",
      muzzle: "#f6e3bf",
      ears: "point",
      ear: "#8a5a24",
      gear: "cap",
      gearColor: "#1f4fa3",
      gearTrim: "#153a7a",
      suit: "#1f4fa3",
      suitTrim: "#f2c230",
      badge: "#f2c230",
      says: "Chase is on the case!",
    },
    {
      id: "skye",
      name: "Skye",
      fur: "#f1d6b0",
      furDark: "#d9b183",
      muzzle: "#fff3e0",
      ears: "flop",
      ear: "#e3bd8d",
      gear: "goggles",
      gearColor: "#f27fb2",
      gearTrim: "#c9558c",
      suit: "#f27fb2",
      suitTrim: "#ffffff",
      badge: "#f27fb2",
      says: "Skye is ready to fly!",
    },
    {
      id: "marshall",
      name: "Marshall",
      fur: "#fbfbfb",
      furDark: "#dcdcdc",
      muzzle: "#ffffff",
      ears: "flop",
      ear: "#2b2b2b",
      gear: "helmet",
      gearColor: "#e0312b",
      gearTrim: "#a31d19",
      suit: "#e0312b",
      suitTrim: "#f2c230",
      badge: "#e0312b",
      spots: true,
      says: "Marshall is fired up!",
    },
    {
      id: "rubble",
      name: "Rubble",
      fur: "#c99a5b",
      furDark: "#9c7138",
      muzzle: "#ecd2a6",
      ears: "flop",
      ear: "#8a6230",
      gear: "hardhat",
      gearColor: "#f5c518",
      gearTrim: "#c99a08",
      suit: "#f5c518",
      suitTrim: "#3a3a3a",
      badge: "#f5c518",
      says: "Rubble on the double!",
    },
    {
      id: "rocky",
      name: "Rocky",
      fur: "#b9b3a8",
      furDark: "#8d877c",
      muzzle: "#e8e2d6",
      ears: "point",
      ear: "#6f6a60",
      gear: "cap",
      gearColor: "#3f9b4a",
      gearTrim: "#2b7034",
      suit: "#3f9b4a",
      suitTrim: "#f2c230",
      badge: "#3f9b4a",
      says: "Rocky, let's go green!",
    },
    {
      id: "zuma",
      name: "Zuma",
      fur: "#8a5530",
      furDark: "#643c1f",
      muzzle: "#d9b48a",
      ears: "flop",
      ear: "#5a341a",
      gear: "helmet",
      gearColor: "#f28a1e",
      gearTrim: "#c4660a",
      suit: "#f28a1e",
      suitTrim: "#ffe08a",
      badge: "#f28a1e",
      says: "Zuma, let's dive in!",
    },
  ];
  const JINGLES = {
    christopher: [
      [523, 0],
      [659, 0.09],
      [784, 0.18],
      [1046, 0.27],
    ],
    elise: [
      [659, 0],
      [784, 0.09],
      [988, 0.18],
      [1319, 0.27],
    ],
    yeye: [
      [392, 0],
      [494, 0.1],
      [587, 0.2],
      [784, 0.3],
    ],
    nainai: [
      [587, 0],
      [698, 0.1],
      [880, 0.2],
      [1175, 0.3],
    ],
    chase: [
      [523, 0],
      [659, 0.1],
      [784, 0.2],
    ],
    skye: [
      [880, 0],
      [1175, 0.1],
      [1319, 0.2],
      [1568, 0.3],
    ],
    marshall: [
      [659, 0],
      [880, 0.12],
      [659, 0.24],
      [880, 0.36],
    ],
    rubble: [
      [392, 0],
      [494, 0.12],
      [587, 0.24],
    ],
    rocky: [
      [587, 0],
      [740, 0.09],
      [880, 0.18],
      [740, 0.27],
    ],
    zuma: [
      [440, 0],
      [554, 0.1],
      [659, 0.2],
      [880, 0.3],
    ],
  };

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  }
  function circ(g, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
  }
  function starPath(g, x, y, r, points, inner) {
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / points,
        rad = i % 2 ? r * inner : r;
      if (i === 0) g.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      else g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    g.closePath();
  }
  function drawStar(g, x, y, r, color) {
    g.fillStyle = color;
    starPath(g, x, y, r, 4, 0.38);
    g.fill();
  }
  function font(g, size, weight) {
    g.font = (weight || 800) + " " + size + "px " + FONT;
  }
  function outlinedText(g, t, x, y, fill, stroke, size, lw) {
    font(g, size, 900);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = lw == null ? Math.max(3, size / 4) : lw;
    g.strokeStyle = stroke;
    g.strokeText(t, x, y);
    g.fillStyle = fill;
    g.fillText(t, x, y);
  }
  function label(g, word, y, size, fill) {
    font(g, size, 900);
    const tw = g.measureText(word).width;
    g.fillStyle = "rgba(255,255,255,0.95)";
    g.strokeStyle = "#0d3b66";
    g.lineWidth = 3;
    rr(g, -tw / 2 - 9, y - size * 0.72, tw + 18, size * 1.44, size * 0.6);
    g.fill();
    g.stroke();
    g.fillStyle = fill;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(word, 0, y + 1);
  }
  function drawPawIcon(g, x, y, r, color) {
    g.save();
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y + r * 0.35, r * 0.75, r * 0.6, 0, 0, Math.PI * 2);
    g.fill();
    for (const [tx, ty] of [
      [-0.8, -0.35],
      [-0.3, -0.85],
      [0.3, -0.85],
      [0.8, -0.35],
    ]) {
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
  function drawBadgeShape(g, r, fill, ring, paw) {
    g.save();
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(-r * 0.85, -r * 0.8);
    g.lineTo(r * 0.85, -r * 0.8);
    g.quadraticCurveTo(r * 0.95, r * 0.2, 0, r);
    g.quadraticCurveTo(-r * 0.95, r * 0.2, -r * 0.85, -r * 0.8);
    g.closePath();
    g.fillStyle = ring;
    g.fill();
    g.beginPath();
    g.moveTo(-r * 0.66, -r * 0.6);
    g.lineTo(r * 0.66, -r * 0.6);
    g.quadraticCurveTo(r * 0.74, r * 0.15, 0, r * 0.78);
    g.quadraticCurveTo(-r * 0.74, r * 0.15, -r * 0.66, -r * 0.6);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    drawPawIcon(g, 0, -r * 0.02, r * 0.42, paw);
    g.restore();
  }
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

  const characterById = (id) => CHARACTERS.find((character) => character.id === id) || CHARACTERS[0];
  const characterGreeting = (s) => {
    const greetings = BACKGROUNDS[s.background].greetings || {};
    return greetings[s.character] || characterById(s.character).says;
  };

  function drawCharacter(g, x, feetY, character, options) {
    if (character.draw) character.draw(g, x, feetY, options);
    else drawPup(g, x, feetY, character, options);
  }

  Object.assign(window.PawPatrolGame, {
    CHARACTERS, JINGLES, characterById, characterGreeting, drawCharacter, rr, circ, starPath,
    drawStar, font, outlinedText, label, drawPawIcon, drawBoneShape, drawBadgeShape
  });
})();
