(function () {
  "use strict";

  // Item spawning, assisted catching, collision checks and harmless obstacle bumps.
  const {
    BACKGROUNDS, NAME_LETTERS, characterScale, groundY, spawnY, itemRadius, clamp, pick
  } = window.PawPatrolGame;

  function weightedGood(s) {
    const good = BACKGROUNDS[s.background].good;
    const total = Object.values(good).reduce((sum, item) => sum + item.weight, 0);
    let weight = Math.random() * total;
    for (const kind of Object.keys(good)) {
      weight -= good[kind].weight;
      if (weight <= 0) return kind;
    }
    return Object.keys(good)[0];
  }
  function spawnFallingItem(s, o) {
    const r = itemRadius(s);
    const silly = !!o.silly;
    const kind =
      o.kind === "letter" || o.kind === "color" ? o.kind : silly ? o.kind || pick(BACKGROUNDS[s.background].silly) : o.kind || weightedGood(s);
    const margin = r * 1.9 + 10;
    let x = o.x != null ? o.x : margin + Math.random() * Math.max(10, s.W - margin * 2);
    if (o.x == null)
      for (let tries = 0; tries < 6; tries++) {
        if (!s.items.some((it) => !it.gone && it.y < spawnY(s) + 140 && Math.abs(it.x - x) < r * 2.6)) break;
        x = margin + Math.random() * Math.max(10, s.W - margin * 2);
      }
    s.items.push({
      kind,
      silly,
      x,
      y: o.y != null ? o.y : spawnY(s) - r * 1.4,
      r,
      vy: 0,
      vx: 0,
      phase: Math.random() * 6.28,
      rot: Math.random() * 6.28,
      drift: silly ? (Math.random() - 0.5) * 30 : 0,
      gone: false,
      pop: 0,
      bumpCool: 0,
      letter: o.letter || "",
      color: o.color || "",
      shape: o.shape || "star",
    });
  }
  const fallSpeed = (s) => (s.H < 700 ? 62 : 78) + Math.min(18, (s.mission - 1) * 3);

  function bumpItem(s, it, feedback) {
    const { audio, later, burst, floatPush } = feedback;
    const { sfxBells, sfxSplash, sfxBoing, sfxGiggle } = audio;
    it.bumpCool = 1.2;
    s.bounceT = 0.6;
    s.giggleT = 1;
    const dir = s.px < it.x ? -1 : 1;
    s.pvx = dir * 160;
    s.targetX = null;
    const effect = BACKGROUNDS[s.background].obstacleEffects[it.kind] || {};
    if (effect.splash) sfxSplash();
    else sfxBoing();
    if (effect.bells) sfxBells(0.05);
    if (effect.colors) burst(s.px, groundY(s) - 30 * characterScale(s), effect.colors, 16);
    later(sfxGiggle, 120);
    s.ripples.push({ x: s.px, y: groundY(s) - 30 * characterScale(s), life: 0.6, tap: false });
    floatPush(s.px, groundY(s) - 110 * characterScale(s), pick(["Boing!", "Hee hee!", "Oopsie!", "Silly!"]), 24);
    it.vy = -60;
    it.vx = -dir * 60;
  }

  function updateFallingItems(s, dt, actions) {
    const sc = characterScale(s),
      gy = groundY(s);
    const pcx = s.px,
      pcy = gy - 32 * sc;
    for (const it of s.items) {
      const sp = fallSpeed(s);
      it.vy += (sp - it.vy) * Math.min(1, dt * 2.5);
      if (it.bumpCool > 0) it.bumpCool -= dt;
      const wanted =
        it.kind === "letter"
          ? s.game === "spell" && it.letter === NAME_LETTERS[s.spellIdx]
          : it.kind === "color"
            ? s.game === "color" && it.color === s.color
            : true;
      if (!it.silly && !it.gone && wanted) {
        const dx = pcx - it.x,
          dy = pcy - it.y,
          d2 = Math.hypot(dx, dy);
        if (d2 > 0.1 && d2 < 150 * sc && dy > -20) it.x += (dx / d2) * 90 * dt * (1 - d2 / (150 * sc)) * 2.2;
      }
      it.x += (it.vx + Math.sin(s.time * 1.5 + it.phase) * it.drift) * dt;
      it.vx *= Math.pow(0.05, dt);
      it.y += it.vy * dt;
      it.rot += dt * (BACKGROUNDS[s.background].spinning.includes(it.kind) ? 1.6 : 0.4);
      it.x = clamp(it.x, it.r * 1.7 + 6, s.W - it.r * 1.7 - 6);
      if (it.gone || s.screen !== "play") continue;
      const d = Math.hypot(it.x - pcx, (it.y - pcy) * 0.9);
      if (it.kind === "letter" || it.kind === "color") {
        if (d < it.r * 1.25 + 44 * sc) actions.learningCollect(it);
      } else if (!it.silly) {
        if (d < it.r * 1.25 + 44 * sc) actions.collect(it);
      } else if (it.bumpCool <= 0 && s.bounceT <= 0.25) {
        if (d < it.r * 0.62 + 22 * sc) actions.bump(it);
      }
    }
    const missY = gy - 64 * sc + 22 * sc;
    s.items = s.items.filter(
      (it) => it.y < (it.silly ? gy - it.r * 1.2 : Math.min(missY, gy - it.r * 1.2)) && !it.gone,
    );
  }

  Object.assign(window.PawPatrolGame, { spawnFallingItem, bumpItem, updateFallingItems });
})();
