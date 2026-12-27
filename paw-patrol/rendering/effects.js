(function () {
  "use strict";

  // Particles, confetti, fireworks and transient banners share one effect lifecycle.
  const { clamp, pick } = window.PawPatrolGame;

  function createEffects(s, audio) {
    const { tone, noiseBurst } = audio;
    const burst = (x, y, colors, n) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2,
          sp = 150 * (0.4 + Math.random() * 0.8);
        s.parts.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 40,
          life: 0.6 + Math.random() * 0.4,
          size: 4 + Math.random() * 6,
          color: pick(colors),
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 8,
          star: Math.random() < 0.5,
          grav: 160,
        });
      }
    };
    const confettiBurst = (n) => {
      const cols = ["#ffd93b", "#ff5a5f", "#3aa0ff", "#5fd35f", "#f27fb2", "#ff9f1c", "#ffffff"];
      for (let i = 0; i < n; i++)
        s.conf.push({
          x: Math.random() * s.W,
          y: -20 - Math.random() * s.H * 0.4,
          vx: (Math.random() - 0.5) * 60,
          vy: 80 + Math.random() * 120,
          w: 7 + Math.random() * 6,
          h: 10 + Math.random() * 8,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 10,
          color: pick(cols),
          life: 3 + Math.random() * 2,
        });
    };
    const launchFirework = () => {
      const x = s.W * (0.15 + Math.random() * 0.7),
        y = s.H * (0.15 + Math.random() * 0.3);
      const col = pick(["#ffd93b", "#ff5a5f", "#8fd0ff", "#ff9ecb", "#b6f542", "#ffffff"]);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2,
          sp = 90 + Math.random() * 70;
        s.parts.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1.1 + Math.random() * 0.4,
          size: 4 + Math.random() * 3,
          color: i % 3 ? col : "#fff",
          rot: 0,
          vr: 0,
          star: i % 2 === 1,
          grav: 50,
        });
      }
      tone(300, 0, 0.25, 0.05, "sine", 900);
      noiseBurst(0.2, 0.2, 0.05, 2500);
    };
    const floatPush = (x, y, text, size) => {
      s.floats.push({ x: clamp(x, 60, s.W - 60), y, text, life: 1.1, size });
    };
    const showBanner = (text, sub, life) => {
      s.banner = { text, sub, life, max: life };
    };
    const updateEffects = (dt) => {
      for (const p of s.parts) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.grav * dt;
        p.life -= dt;
        p.rot += p.vr * dt;
      }
      s.parts = s.parts.filter((p) => p.life > 0);
      for (const c of s.conf) {
        c.x += c.vx * dt + Math.sin(s.time * 3 + c.rot) * 20 * dt;
        c.y += c.vy * dt;
        c.rot += c.vr * dt;
        c.life -= dt * 0.35;
      }
      s.conf = s.conf.filter((c) => c.life > 0 && c.y < s.H + 30);
      for (const f of s.floats) {
        f.y -= 40 * dt;
        f.life -= dt;
      }
      s.floats = s.floats.filter((f) => f.life > 0);
      for (const r of s.ripples) r.life -= dt;
      s.ripples = s.ripples.filter((r) => r.life > 0);
      if (s.banner.life > 0) s.banner.life -= dt;
      if (s.badgePop > 0) s.badgePop -= dt;
      if (s.screen === "celebrate") {
        s.fwIn -= dt;
        if (s.fwIn <= 0) {
          launchFirework();
          s.fwIn = 0.55 + Math.random() * 0.5;
        }
        if (Math.random() < dt * 1.2) confettiBurst(12);
      }
    };

    return { burst, confettiBurst, floatPush, showBanner, update: updateEffects };
  }

  Object.assign(window.PawPatrolGame, { createEffects });
})();
