(function () {
  "use strict";

  // Chinese New Year artwork extracted from lfang/v2's standalone Fairmont variant.
  const { NAME, BACKGROUNDS, groundY, rr, circ, drawStar, font, outlinedText } = window.PawPatrolGame;

  function drawLantern(g, x, y, r, time) {
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(time * 1.4 + x) * 0.045);
    g.strokeStyle = "#e6b84c";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -r * 1.7);
    g.lineTo(0, -r * 0.88);
    g.stroke();
    g.shadowColor = "rgba(255,183,48,0.8)";
    g.shadowBlur = r * 0.65;
    g.fillStyle = "#c82032";
    g.strokeStyle = "#f6cf67";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(0, 0, r * 0.78, r, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = "rgba(255,220,135,0.8)";
    g.lineWidth = 1;
    for (const dx of [-r * 0.38, 0, r * 0.38]) {
      g.beginPath();
      g.moveTo(dx, -r * 0.8);
      g.quadraticCurveTo(dx * 1.15, 0, dx * 0.75, r * 0.8);
      g.stroke();
    }
    g.fillStyle = "#f8d56d";
    g.fillRect(-r * 0.62, -r * 0.78, r * 1.24, r * 0.12);
    g.fillRect(-r * 0.62, r * 0.66, r * 1.24, r * 0.12);
    g.fillStyle = "#fff1bf";
    font(g, Math.max(10, r * 0.82), 900);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("福", 0, 0);
    g.fillStyle = "#f6cf62";
    g.fillRect(-r * 0.35, r * 1.02, r * 0.7, r * 0.12);
    g.fillRect(-1.5, r * 1.12, 3, r * 0.75);
    g.restore();
  }
  function drawPlumFlower(g, x, y, r, rotation, color) {
    g.save();
    g.translate(x, y);
    g.rotate(rotation);
    g.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((i * Math.PI * 2) / 5);
      g.beginPath();
      g.ellipse(0, -r * 0.58, r * 0.38, r * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#f6cb56";
    circ(g, 0, 0, Math.max(1.5, r * 0.2));
    g.fill();
    g.restore();
  }
  function drawPlumBranch(g, x, y, length, flip) {
    g.save();
    g.translate(x, y);
    g.scale(flip, 1);
    g.strokeStyle = "#542536";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(length * 0.48, -42, length, -92);
    g.stroke();
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(length * 0.38, -35);
    g.quadraticCurveTo(length * 0.55, -76, length * 0.56, -112);
    g.moveTo(length * 0.69, -64);
    g.quadraticCurveTo(length * 0.92, -63, length * 1.05, -46);
    g.stroke();
    const flowers = [
      [length * 0.23, -20, 8],
      [length * 0.48, -44, 9],
      [length * 0.72, -71, 8],
      [length * 0.98, -91, 10],
      [length * 0.55, -100, 7],
      [length * 0.98, -49, 7],
    ];
    flowers.forEach((p, i) => drawPlumFlower(g, p[0], p[1], p[2], i * 0.4, i % 2 ? "#ffd4dc" : "#f49aae"));
    g.restore();
  }
  function drawPagodaRoof(g, cx, y, width, rise) {
    const left = cx - width / 2,
      right = cx + width / 2;
    g.save();
    g.lineJoin = "round";
    g.fillStyle = "#a6162d";
    g.strokeStyle = "#f1c354";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(left, y);
    g.quadraticCurveTo(left + width * 0.12, y - 2, left + width * 0.16, y - rise * 0.42);
    g.quadraticCurveTo(cx - width * 0.12, y - rise * 0.72, cx, y - rise);
    g.quadraticCurveTo(cx + width * 0.12, y - rise * 0.72, right - width * 0.16, y - rise * 0.42);
    g.quadraticCurveTo(right - width * 0.12, y - 2, right, y);
    g.lineTo(right - width * 0.08, y + 8);
    g.quadraticCurveTo(cx, y - rise * 0.48, left + width * 0.08, y + 8);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#ffe39a";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(left + width * 0.08, y + 3);
    g.quadraticCurveTo(cx, y - rise * 0.45, right - width * 0.08, y + 3);
    g.stroke();
    g.fillStyle = "#f7d36b";
    for (const tx of [left + width * 0.08, right - width * 0.08]) {
      circ(g, tx, y - 1, 4);
      g.fill();
    }
    g.restore();
  }
  function drawPagoda(g, cx, baseY, scale) {
    g.save();
    g.translate(cx, baseY);
    g.scale(scale, scale);
    g.fillStyle = "#b51d31";
    g.strokeStyle = "#f1c354";
    g.lineWidth = 2;
    rr(g, -76, -72, 152, 72, 3);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffd875";
    for (const x of [-57, 43]) {
      rr(g, x, -54, 14, 24, 5);
      g.fill();
      g.fillStyle = "#752033";
      rr(g, x + 3, -50, 8, 20, 4);
      g.fill();
      g.fillStyle = "#ffd875";
    }
    g.fillStyle = "#6b1328";
    rr(g, -20, -57, 40, 57, 4);
    g.fill();
    g.strokeStyle = "#f7d36b";
    g.lineWidth = 2;
    g.stroke();
    drawPagodaRoof(g, 0, -68, 250, 54);
    g.fillStyle = "#b51d31";
    g.fillRect(-54, -125, 108, 56);
    g.strokeStyle = "#f1c354";
    g.strokeRect(-54, -125, 108, 56);
    g.fillStyle = "#ffd875";
    for (const x of [-37, 23]) {
      rr(g, x, -112, 14, 23, 5);
      g.fill();
      g.fillStyle = "#752033";
      rr(g, x + 3, -108, 8, 19, 4);
      g.fill();
      g.fillStyle = "#ffd875";
    }
    drawPagodaRoof(g, 0, -122, 190, 48);
    g.fillStyle = "#b51d31";
    g.fillRect(-32, -178, 64, 55);
    g.strokeStyle = "#f1c354";
    g.strokeRect(-32, -178, 64, 55);
    g.fillStyle = "#ffd875";
    rr(g, -7, -165, 14, 25, 5);
    g.fill();
    g.fillStyle = "#752033";
    rr(g, -4, -161, 8, 21, 4);
    g.fill();
    drawPagodaRoof(g, 0, -175, 132, 42);
    g.strokeStyle = "#f4cf64";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -217);
    g.lineTo(0, -239);
    g.stroke();
    drawStar(g, 0, -244, 7, "#ffe28b");
    g.restore();
  }
  function drawFirework(g, x, y, r, phase, time) {
    const pulse = (Math.sin(time * 2.4 + phase) + 1) / 2;
    g.save();
    g.globalAlpha = 0.35 + pulse * 0.55;
    g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const inner = r * 0.35,
        outer = r * (0.82 + 0.18 * Math.sin(time * 3 + i + phase));
      g.strokeStyle = i % 3 ? "#ffd976" : "#ff8191";
      g.beginPath();
      g.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
      g.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
      g.stroke();
      circ(g, x + Math.cos(a) * outer, y + Math.sin(a) * outer, 2.2);
      g.fillStyle = "#fff0b5";
      g.fill();
    }
    drawStar(g, x, y, 5 + pulse * 2, "#fff2bd");
    g.restore();
  }
  function drawNewYearBanner(g, cx, cy, width) {
    const height = 48,
      x = cx - width / 2;
    g.save();
    g.lineJoin = "round";
    g.fillStyle = "#a9162f";
    g.strokeStyle = "#f6d16d";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, cy - height / 2);
    g.lineTo(x + width, cy - height / 2);
    g.lineTo(x + width, cy + height / 2 - 8);
    g.lineTo(cx + width * 0.34, cy + height / 2 - 8);
    g.lineTo(cx, cy + height / 2 + 10);
    g.lineTo(cx - width * 0.34, cy + height / 2 - 8);
    g.lineTo(x, cy + height / 2 - 8);
    g.closePath();
    g.fill();
    g.stroke();
    const size = Math.min(23, width / 15);
    outlinedText(g, "HAPPY CHINESE NEW YEAR!", cx, cy, "#fff0ba", "#721327", size, 3);
    g.restore();
  }
  function drawBackdrop(g, s) {
    const W = s.W,
      H = s.H,
      time = s.time;
    const gy = groundY(s);
    const sky = g.createLinearGradient(0, 0, 0, gy + 40);
    sky.addColorStop(0, "#35102b");
    sky.addColorStop(0.48, "#8b1d34");
    sky.addColorStop(1, "#e36d3d");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    const moon = g.createRadialGradient(W * 0.78, H * 0.22, 4, W * 0.78, H * 0.22, Math.max(70, W * 0.2));
    moon.addColorStop(0, "rgba(255,220,141,0.42)");
    moon.addColorStop(1, "rgba(255,220,141,0)");
    g.fillStyle = moon;
    circ(g, W * 0.78, H * 0.22, Math.max(70, W * 0.2));
    g.fill();
    g.fillStyle = "#ffe8ad";
    circ(g, W * 0.78, H * 0.22, Math.max(22, W * 0.07));
    g.fill();
    g.fillStyle = "rgba(126,22,43,0.2)";
    for (const [x, y, r] of [
      [W * 0.76, H * 0.205, 4],
      [W * 0.8, H * 0.235, 3],
      [W * 0.77, H * 0.25, 2],
    ]) {
      circ(g, x, y, r);
      g.fill();
    }
    drawFirework(g, W * 0.18, H * 0.24, Math.min(34, W * 0.09), 0.4, time);
    drawFirework(g, W * 0.84, H * 0.4, Math.min(29, W * 0.075), 2.1, time);
    drawPlumBranch(g, -5, H * 0.37, Math.min(142, W * 0.35), 1);
    drawPlumBranch(g, W + 5, H * 0.34, Math.min(140, W * 0.34), -1);
    const lanternCount = Math.max(5, Math.min(9, Math.round(W / 150)));
    g.strokeStyle = "rgba(246,207,98,0.75)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 16);
    g.quadraticCurveTo(W / 2, 64, W, 16);
    g.stroke();
    for (let i = 0; i < lanternCount; i++) {
      const x = (W * (i + 0.5)) / lanternCount;
      const y = 30 + Math.sin((i / lanternCount) * Math.PI) * 20;
      drawLantern(g, x, y, Math.max(12, Math.min(23, W / (lanternCount * 2.2))), time);
    }
    const scale = Math.max(0.68, Math.min(1.15, W / 500));
    drawPagoda(g, W * 0.5, gy + 18, scale);
    const floor = g.createLinearGradient(0, gy - 2, 0, H);
    floor.addColorStop(0, "#a12a3b");
    floor.addColorStop(1, "#52152a");
    g.fillStyle = floor;
    g.fillRect(0, gy + 4, W, H - gy);
    g.fillStyle = "rgba(255,218,126,0.5)";
    g.fillRect(0, gy + 4, W, 4);
    g.strokeStyle = "rgba(255,219,139,0.2)";
    g.lineWidth = 1;
    const tile = 42;
    for (let y = gy + 28; y < H + tile; y += tile) {
      for (let x = -tile; x < W + tile; x += tile) {
        const offset = ((Math.floor(y / tile) % 2) * tile) / 2;
        g.beginPath();
        g.moveTo(x + offset, y);
        g.lineTo(x + offset + tile / 2, y + tile / 2);
        g.lineTo(x + offset, y + tile);
        g.stroke();
      }
    }
    drawNewYearBanner(g, W / 2, Math.max(190, Math.min(242, gy - 300)), Math.min(W - 34, 440));
    for (const f of s.scene.flakes) {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(time * 0.8 + f.ph);
      g.fillStyle = f.gold ? "rgba(255,221,125,0.9)" : "rgba(255,213,221,0.85)";
      g.beginPath();
      g.ellipse(0, 0, f.r * 1.5, f.r * 0.65, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  // The standalone version used the same collectibles and drifting particles as Fairmont.
  // Reuse their definitions and callbacks; this module only adds festival scenery and text.
  const fairmont = BACKGROUNDS.fairmont;
  BACKGROUNDS["chinese-new-year"] = {
    ...fairmont,
    label: "Chinese New Year", festive: false,
    eyebrow: "PAW PATROL CELEBRATES CHINESE NEW YEAR!",
    greeting: "Happy Chinese New Year, " + NAME + "! Pick who plays!",
    location: "at the New Year festival",
    celebrationLine: "Happy Chinese New Year, Super Pup " + NAME + "!",
    cheers: ["Happy Chinese New Year, " + NAME + "!", "Super job, " + NAME + "!", "Great work, " + NAME + "!"],
    greetings: {
      christopher: "Hi Christopher! Let's celebrate Chinese New Year!",
      elise: "Hi Elise! Baby sister is ready for the New Year festival!",
      yeye: "Hi Yeye! Grandpa is ready to celebrate Chinese New Year!",
      nainai: "Hi Nainai! Grandma is ready to celebrate Chinese New Year!",
      chase: "Happy New Year! Chase is on the case!",
      skye: "Happy New Year! Skye is ready to fly over the lanterns!",
      marshall: "Happy New Year! Marshall is ready for a joyful rescue!",
      rubble: "Happy New Year! Rubble on the double!",
      rocky: "Happy New Year! Rocky, let's make this festival shine!",
      zuma: "Happy New Year! Zuma, let's splash into the celebration!",
    },
    draw: drawBackdrop,
  };
})();
