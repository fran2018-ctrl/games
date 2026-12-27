(function () {
  "use strict";

  // Shared item effects, canvas HUD, player animation and portraits, using Fairmont layout.
  const {
    GOAL, BADGE_EVERY, COLOR_GOAL, NAME_LETTERS, COLORS, BACKGROUNDS, clamp, letterColor,
    characterScale, groundY, characterById, drawCharacter, rr, circ, starPath, drawStar, font,
    outlinedText, label, drawPawIcon, drawBadgeShape
  } = window.PawPatrolGame;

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
    BACKGROUNDS[s.background].drawItem(g, s, it);
    g.restore();
    if (it.kind === "color") {
      const c = COLORS[it.color] || COLORS.red;
      label(g, c.name, r * 1.6, Math.round(r * 0.62), c.dark);
    } else if (!it.silly && it.kind !== "letter") {
      label(g, BACKGROUNDS[s.background].good[it.kind].word, r * 1.55, Math.round(r * 0.72), "#8a4a1a");
    }
    g.restore();
  }

  function createRenderer(s) {
    const pill = (g, x, y, w, h, fill, stroke) => {
      g.fillStyle = "rgba(13,59,102,0.25)";
      rr(g, x, y + 3, w, h, h / 2);
      g.fill();
      g.fillStyle = fill;
      g.strokeStyle = stroke;
      g.lineWidth = 3;
      rr(g, x, y, w, h, h / 2);
      g.fill();
      g.stroke();
    };
    const drawHud = (g) => {
      if (s.screen !== "play") return;
      const W = s.W;
      pill(g, 10, 10, 104, 32, "#ffd93b", "#0d3b66");
      g.fillStyle = "#0d3b66";
      font(g, 15, 900);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(
        s.game === "classic" ? "MISSION " + s.mission : s.game === "spell" ? "SPELL NAME" : "COLOR MATCH",
        62,
        27,
      );
      pill(g, 10, 48, 80, 30, "#ffffff", "#0d3b66");
      g.save();
      g.translate(28, 63);
      drawBadgeShape(g, 11, "#ffd93b", "#1f4fa3", "#ffffff");
      g.restore();
      g.fillStyle = "#0d3b66";
      font(g, 15, 900);
      g.textAlign = "left";
      g.fillText("\xD7 " + s.badges, 44, 64);
      const pw = Math.min(W - 20, 380),
        px0 = (W - pw) / 2,
        py0 = 86,
        ph = 82;
      g.fillStyle = "rgba(13,40,90,0.82)";
      g.strokeStyle = "#e2be5a";
      g.lineWidth = 3;
      rr(g, px0, py0, pw, ph, 18);
      g.fill();
      g.stroke();
      if (s.game === "classic") {
        const shown = s.endless && s.caught > 0 ? ((s.caught - 1) % GOAL) + 1 : Math.min(s.caught, GOAL);
        const step = (pw - 24) / GOAL;
        for (let i = 0; i < GOAL; i++) {
          const cx = px0 + 12 + step * (i + 0.5),
            cy = py0 + 28;
          g.save();
          g.translate(cx, cy);
          if (i < shown) {
            if ((i + 1) % BADGE_EVERY === 0) drawBadgeShape(g, 13, "#ffd93b", "#1f4fa3", "#ffffff");
            else {
              g.fillStyle = "#ffd23b";
              g.strokeStyle = "#b8860b";
              g.lineWidth = 2;
              g.lineJoin = "round";
              starPath(g, 0, 0, 13, 5, 0.48);
              g.fill();
              g.stroke();
            }
          } else {
            g.fillStyle = "#e3e9f0";
            g.strokeStyle = "#9fb3c8";
            g.lineWidth = 2;
            g.setLineDash([3, 3]);
            circ(g, 0, 0, 11);
            g.fill();
            g.stroke();
            g.setLineDash([]);
            g.fillStyle = "#7b8fa6";
            font(g, 11, 900);
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText(String(i + 1), 0, 1);
          }
          g.restore();
        }
        g.fillStyle = "#ffffff";
        font(g, 15, 800);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(
          s.endless
            ? "Catch treats " + BACKGROUNDS[s.background].location + "! \u2B50 " + s.caught
            : "Catch " + GOAL + " Treats " + BACKGROUNDS[s.background].location + "!",
          W / 2,
          py0 + 62,
        );
      } else if (s.game === "spell") {
        const step = (pw - 20) / NAME_LETTERS.length;
        NAME_LETTERS.forEach((ch, i) => {
          const cx = px0 + 10 + step * (i + 0.5),
            cy = py0 + 28;
          g.save();
          g.translate(cx, cy);
          const done = i < s.spellIdx,
            cur = i === s.spellIdx;
          const r = Math.min(14, step * 0.46) * (cur ? 1.12 + 0.06 * Math.sin(s.time * 6) : 1);
          g.fillStyle = done ? letterColor(ch) : cur ? "#fff6c2" : "#ffffff";
          g.strokeStyle = cur ? "#ffb400" : "#0d3b66";
          g.lineWidth = cur ? 3.5 : 2;
          circ(g, 0, 0, r);
          g.fill();
          g.stroke();
          g.fillStyle = done ? "#ffffff" : cur ? letterColor(ch) : "#9fb3c8";
          font(g, Math.round(r * 1.2), 900);
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(ch, 0, 1);
          g.restore();
        });
        g.fillStyle = "#ffffff";
        font(g, 15, 800);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(
          "Find the letter " + NAME_LETTERS[Math.min(s.spellIdx, NAME_LETTERS.length - 1)] + "!",
          W / 2,
          py0 + 62,
        );
      } else {
        const c = COLORS[s.color];
        g.save();
        g.translate(px0 + 40, py0 + 40);
        BACKGROUNDS[s.background].drawItem(g, s, { kind: "color", r: 22, color: s.color, shape: BACKGROUNDS[s.background].colorShapes[0] });
        g.restore();
        for (let i = 0; i < COLOR_GOAL; i++) {
          const cx = px0 + 84 + i * 34,
            cy = py0 + 34;
          g.save();
          g.translate(cx, cy);
          if (i < s.colorCount) {
            g.fillStyle = c.hex;
            g.strokeStyle = "#ffffff";
            g.lineWidth = 2.5;
            starPath(g, 0, 0, 14, 5, 0.5);
            g.fill();
            g.stroke();
          } else {
            g.strokeStyle = "#c9d6e6";
            g.lineWidth = 2;
            g.setLineDash([3, 3]);
            circ(g, 0, 0, 12);
            g.stroke();
            g.setLineDash([]);
          }
          g.restore();
        }
        g.fillStyle = "#ffffff";
        font(g, 15, 800);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(
          "Find " + COLOR_GOAL + " " + c.name + "! " + s.colorCount + " / " + COLOR_GOAL,
          px0 + 84 + (pw - 94) / 2 > px0 ? px0 + 80 + (pw - 90) / 2 : W / 2,
          py0 + 64,
        );
      }
    };
    const drawOverlays = (g) => {
      for (const p of s.parts) {
        g.save();
        g.globalAlpha = clamp(p.life / 0.5, 0, 1);
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        if (p.star) drawStar(g, 0, 0, p.size, p.color);
        else {
          g.fillStyle = p.color;
          circ(g, 0, 0, p.size / 2);
          g.fill();
        }
        g.restore();
      }
      for (const c of s.conf) {
        g.save();
        g.globalAlpha = clamp(c.life, 0, 1);
        g.translate(c.x, c.y);
        g.rotate(c.rot);
        g.fillStyle = c.color;
        g.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        g.restore();
      }
      g.globalAlpha = 1;
      for (const f of s.floats) {
        g.save();
        g.globalAlpha = clamp(f.life / 0.4, 0, 1);
        outlinedText(g, f.text, f.x, f.y, "#ffffff", "#0d3b66", f.size, 5);
        g.restore();
      }
      if (s.banner.life > 0 && s.screen === "play") {
        const k = Math.min(1, (s.banner.max - s.banner.life) * 5, s.banner.life * 3);
        g.save();
        g.globalAlpha = clamp(k, 0, 1);
        const cy = s.H * 0.42;
        outlinedText(g, s.banner.text, s.W / 2, cy, "#ffd93b", "#0d3b66", Math.min(40, s.W / 9), 7);
        if (s.banner.sub)
          outlinedText(g, s.banner.sub, s.W / 2, cy + 40, "#ffffff", "#0d3b66", Math.min(22, s.W / 16), 5);
        g.restore();
      }
      if (s.badgePop > 0 && s.screen === "play") {
        const k = clamp(s.badgePop / 0.4, 0, 1),
          pop = Math.min(1, (2 - s.badgePop) * 5);
        g.save();
        g.globalAlpha = k;
        g.translate(s.W / 2, s.H * 0.36);
        g.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop);
        g.save();
        g.rotate(s.time * 0.5);
        for (let i = 0; i < 12; i++) {
          g.rotate(Math.PI / 6);
          g.fillStyle = i % 2 ? "rgba(255,217,59,0.5)" : "rgba(255,217,59,0.22)";
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(-12, -90);
          g.lineTo(12, -90);
          g.closePath();
          g.fill();
        }
        g.restore();
        drawBadgeShape(g, 52, "#ffd93b", "#1f4fa3", "#ffffff");
        outlinedText(g, "PAW BADGE!", 0, 78, "#ffd93b", "#0d3b66", 30, 6);
        g.restore();
      }
    };
    const drawPlayer = (g) => {
      if (s.screen !== "play") return;
      const sc = characterScale(s),
        gy = groundY(s);
      let yOff = 0,
        squash = 1;
      if (s.bounceT > 0) {
        const k = s.bounceT / 0.6;
        yOff = -Math.abs(Math.sin((1 - k) * Math.PI * 2)) * 26 * sc * k;
        squash = 1 + Math.sin((1 - k) * Math.PI * 4) * 0.06;
      }
      if (s.hopT > 0) yOff -= Math.sin((1 - s.hopT / 0.35) * Math.PI) * 14 * sc;
      const moving = Math.abs(s.pvx) > 20;
      g.save();
      g.translate(s.px, gy + yOff);
      g.scale(1 / squash, squash);
      g.translate(-s.px, -(gy + yOff));
      drawCharacter(g, s.px, gy + yOff, characterById(s.character), { scale: sc, time: s.time, moving, facing: s.facing, festive: BACKGROUNDS[s.background].festive });
      g.restore();
      if (s.giggleT > 0) {
        g.save();
        g.globalAlpha = clamp(s.giggleT, 0, 1);
        for (let i = 0; i < 3; i++) {
          const a = s.time * 6 + i * 2.1;
          drawStar(g, s.px + Math.cos(a) * 26 * sc, gy - 96 * sc + yOff + Math.sin(a) * 7 * sc, 6 * sc, "#ffd93b");
        }
        g.restore();
      }
      for (const rp of s.ripples) {
        g.save();
        if (rp.tap) {
          g.globalAlpha = clamp(rp.life / 0.5, 0, 1);
          g.strokeStyle = "#ffd93b";
          g.lineWidth = 5;
          circ(g, rp.x, rp.y, (1 - rp.life / 0.5) * 34 + 10);
          g.stroke();
          drawPawIcon(g, rp.x, rp.y, 12, "rgba(255,255,255,0.9)");
        } else {
          g.globalAlpha = clamp(rp.life / 0.6, 0, 1);
          g.strokeStyle = "#ffffff";
          g.lineWidth = 4;
          const r = (1 - rp.life / 0.6) * 60 * sc + 20;
          g.beginPath();
          g.ellipse(rp.x, rp.y, r, r * 0.6, 0, 0, Math.PI * 2);
          g.stroke();
        }
        g.restore();
      }
    };
    const draw = (g) => {
      g.save();
      BACKGROUNDS[s.background].draw(g, s);
      for (const it of s.items) drawItem(g, s, it);
      drawPlayer(g);
      drawOverlays(g);
      drawHud(g);
      g.restore();
    };

    return { draw };
  }
  function drawTrophyArt(g, s) {
    g.clearRect(0, 0, 220, 200);
    g.save();
    g.translate(110, 92);
    g.save();
    g.rotate(s.time * 0.4);
    for (let i = 0; i < 12; i++) {
      g.rotate(Math.PI / 6);
      g.fillStyle = i % 2 ? "rgba(255,217,59,0.55)" : "rgba(255,217,59,0.25)";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-14, -95);
      g.lineTo(14, -95);
      g.closePath();
      g.fill();
    }
    g.restore();
    const halo = g.createRadialGradient(0, 0, 20, 0, 0, 90);
    halo.addColorStop(0, "rgba(255,255,200,0.9)");
    halo.addColorStop(1, "rgba(255,255,200,0)");
    g.fillStyle = halo;
    circ(g, 0, 0, 90);
    g.fill();
    g.lineJoin = "round";
    g.strokeStyle = "#0d3b66";
    g.lineWidth = 3;
    g.fillStyle = "#d62839";
    g.beginPath();
    g.moveTo(-30, 30);
    g.lineTo(-44, 92);
    g.lineTo(-26, 80);
    g.lineTo(-12, 96);
    g.lineTo(-6, 40);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#1f4fa3";
    g.beginPath();
    g.moveTo(30, 30);
    g.lineTo(44, 92);
    g.lineTo(26, 80);
    g.lineTo(12, 96);
    g.lineTo(6, 40);
    g.closePath();
    g.fill();
    g.stroke();
    drawBadgeShape(g, 62, "#ffd93b", "#1f4fa3", "#ffffff");
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath();
    g.ellipse(-26, -30, 8, 16, 0.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const tw = (Math.sin(s.time * 5) + 1) / 2;
    drawStar(g, 40, 40, 8 + tw * 4, "#ffd93b");
    drawStar(g, 182, 60, 7 + (1 - tw) * 4, "#ff9f1c");
    drawStar(g, 30, 130, 6 + tw * 3, "#3aa0ff");
    drawCharacter(g, 176, 190, characterById(s.character), { scale: 0.95, time: s.time, moving: true, festive: BACKGROUNDS[s.background].festive });
  }

  function drawPortrait(canvas, s, id) {
    const w = Number(canvas.dataset.w), h = Number(canvas.dataset.h);
    const g = canvas.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, w, h);
    const background = BACKGROUNDS[s.background];
    const item = (x, y, properties) => {
      g.save();
      g.translate(x, y);
      background.drawItem(g, s, { phase: 0, rot: 0, ...properties });
      g.restore();
    };
    if (id === "mode-classic") item(w / 2, h / 2 + 2, { kind: background.classicIcon, r: 17 });
    else if (id === "mode-spell") {
      NAME_LETTERS.slice(0, 3).forEach((letter, i) =>
        item(w / 2 + (i - 1) * 17, h / 2, { kind: "letter", r: 12, letter }));
    } else if (id === "mode-color") {
      ["red", "blue", "yellow"].forEach((color, i) =>
        item(w / 2 + (i - 1) * 16, h / 2 + (i === 1 ? -4 : 3), { kind: "color", r: 11, color, shape: "star" }));
    } else if (id === "trophy") drawTrophyArt(g, s);
    else drawCharacter(g, w / 2, h - 3, characterById(id), {
      scale: Math.min(w / 62, h / 104), time: s.time, festive: background.festive,
    });
  }

  Object.assign(window.PawPatrolGame, { createRenderer, drawPortrait });
})();
