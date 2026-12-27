(function () {
  "use strict";

  // Canvas drawing primitives shared by artwork and the HUD.
  const { FONT } = window.PawPatrolGame;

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

  Object.assign(window.PawPatrolGame, { rr, circ, starPath, drawStar, font, outlinedText, label, drawPawIcon, drawBoneShape, drawBadgeShape });
})();
