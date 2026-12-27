(function () {
  "use strict";

  // Horizontal movement, keyboard gliding and movement animation timing.
  const { characterScale, clamp } = window.PawPatrolGame;

  function movePlayer(s, dt) {
    const sc = characterScale(s),
      half = 38 * sc,
      speed = 420 * (s.W < 520 ? 0.9 : 1.1);
    let dir = 0;
    if (s.keys.left || s.pad.left) dir -= 1;
    if (s.keys.right || s.pad.right) dir += 1;
    const glide = () => {
      s.stepT -= dt;
      const dx = (s.targetX == null ? s.px : s.targetX) - s.px;
      if (s.stepT <= 0 || Math.abs(dx) < 3) {
        s.stepDir = 0;
        s.stepT = 0;
        s.targetX = null;
        s.pvx = 0;
      } else {
        const want = s.stepDir * speed * 0.95;
        s.pvx += (want - s.pvx) * Math.min(1, dt * 14);
      }
    };
    if (dir !== 0 && s.stepDir === dir && s.stepT > 0.66 && s.targetX != null) glide();
    else if (dir !== 0) {
      s.stepDir = 0;
      s.stepT = 0;
      s.targetX = null;
      s.pvx = dir * speed;
    } else if (s.stepDir !== 0) {
      glide();
    } else if (s.targetX != null) {
      const dx = s.targetX - s.px;
      if (Math.abs(dx) < 3) {
        s.targetX = null;
        s.pvx = 0;
      } else s.pvx = clamp(dx * 9, -speed * 1.25, speed * 1.25);
    } else {
      s.pvx *= Math.pow(5e-4, dt);
      if (Math.abs(s.pvx) < 4) s.pvx = 0;
    }
    s.px += s.pvx * dt;
    if (Math.abs(s.pvx) > 12) s.facing = s.pvx > 0 ? 1 : -1;
    s.px = clamp(s.px, half, s.W - half);
    s.bounceT = Math.max(0, s.bounceT - dt);
    s.giggleT = Math.max(0, s.giggleT - dt);
    s.hopT = Math.max(0, s.hopT - dt);
  }

  Object.assign(window.PawPatrolGame, { movePlayer });
})();
