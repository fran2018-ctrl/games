(function () {
  "use strict";

  // One game instance: state, timing, movement, collisions and actions. Modes and rendering are separate factories.
  const {
    characterScale, groundY, spawnY, itemRadius, MODE_SAYS, NAME_LETTERS, BACKGROUNDS, OPTIONS,
    clamp, pick, characterGreeting, loadSave, saveProgress, createAudio, createModes,
    createRenderer, bindInput
  } = window.PawPatrolGame;

  function createGame(canvas, onSync, onFrame) {
    const ctx0 = canvas.getContext("2d");
    const s = {
      screen: "title",
      character: "chase",
      background: "adventure-bay",
      soundStyle: "adventure",
      voice: "american",
      scene: {},
      game: "classic",
      muted: false,
      endless: false,
      mission: 1,
      caught: 0,
      badges: 0,
      spellIdx: 0,
      color: "blue",
      colorCount: 0,
      rounds: 0,
      lastWrongAt: 0,
      W: 390,
      H: 844,
      px: 195,
      pvx: 0,
      facing: 1,
      targetX: null,
      bounceT: 0,
      giggleT: 0,
      hopT: 0,
      time: 0,
      spawnIn: 0.6,
      sillyIn: 3.5,
      finishing: false,
      items: [],
      parts: [],
      conf: [],
      floats: [],
      ripples: [],
      banner: { text: "", sub: "", life: 0, max: 1 },
      badgePop: 0,
      fwIn: 0,
      keys: { left: false, right: false },
      pad: { left: false, right: false },
      stepDir: 0,
      stepT: 0,
      timers: [],
      audio: null,
      done: { title: "", line: "", sub: "" },
    };
    Object.assign(s, loadSave());
    const persist = () => saveProgress(s);
    persist();
    const later = (fn, ms) => {
      s.timers.push(window.setTimeout(fn, ms));
    };
    const clearTimers = () => {
      s.timers.forEach((t) => window.clearTimeout(t));
      s.timers = [];
    };
    const sync = () => onSync(s);
    // Sound palettes and speech share one audio helper.
    const audio = createAudio(s);
    const {
      ensureAudio,
      sfxBells,
      sfxBoing,
      sfxSplash,
      sfxGiggle,
      sfxClick,
      sfxFanfare,
      sfxPup,
      speak,
      stopSpeaking,
    } = audio;

    const weightedGood = () => {
      const good = BACKGROUNDS[s.background].good;
      const total = Object.values(good).reduce((sum, item) => sum + item.weight, 0);
      let weight = Math.random() * total;
      for (const kind of Object.keys(good)) {
        weight -= good[kind].weight;
        if (weight <= 0) return kind;
      }
      return Object.keys(good)[0];
    };
    const spawnItem = (o) => {
      const r = itemRadius(s);
      const silly = !!o.silly;
      const kind =
        o.kind === "letter" || o.kind === "color" ? o.kind : silly ? o.kind || pick(BACKGROUNDS[s.background].silly) : o.kind || weightedGood();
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
    };
    const fallSpeed = () => (s.H < 700 ? 62 : 78) + Math.min(18, (s.mission - 1) * 3);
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
    const goTitle = () => {
      clearTimers();
      stopSpeaking();
      s.items = [];
      s.conf = [];
      s.parts = [];
      s.screen = "title";
      sync();
    };
    const celebrate = () => {
      s.screen = "celebrate";
      s.fwIn = 0.2;
      confettiBurst(130);
      sfxFanfare();
      s.items = [];
      sync();
    };
    const modes = createModes(s, {
      clearTimers, sync, spawnItem, burst, confettiBurst, floatPush, showBanner,
      persist, later, celebrate, audio,
    });
    const bump = (it) => {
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
    };
    const updatePlayer = (dt) => {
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
    };
    const updateItems = (dt) => {
      const sc = characterScale(s),
        gy = groundY(s);
      const pcx = s.px,
        pcy = gy - 32 * sc;
      for (const it of s.items) {
        const sp = fallSpeed();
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
          if (d < it.r * 1.25 + 44 * sc) modes.learningCollect(it);
        } else if (!it.silly) {
          if (d < it.r * 1.25 + 44 * sc) modes.collect(it);
        } else if (it.bumpCool <= 0 && s.bounceT <= 0.25) {
          if (d < it.r * 0.62 + 22 * sc) bump(it);
        }
      }
      const missY = gy - 64 * sc + 22 * sc;
      s.items = s.items.filter(
        (it) => it.y < (it.silly ? gy - it.r * 1.2 : Math.min(missY, gy - it.r * 1.2)) && !it.gone,
      );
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
    const update = (dt) => {
      s.time += dt;
      if (s.screen === "play") {
        updatePlayer(dt);
        modes.update(dt);
      }
      updateItems(dt);
      updateEffects(dt);
      BACKGROUNDS[s.background].update(s, dt);
    };
    const renderer = createRenderer(s);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const W = Math.max(280, Math.round(rect.width)),
        H = Math.max(240, Math.round(rect.height));
      const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
      s.W = W;
      s.H = H;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      if (ctx0) ctx0.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.px = clamp(s.px || W / 2, 40, W - 40);
      s.scene = {};
      BACKGROUNDS[s.background].init(s);
    };
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    resize();
    const unbindInput = bindInput(canvas, s, audio);
    let raf = 0,
      last = 0;
    const frame = (ts) => {
      const dt = last ? Math.min(0.05, (ts - last) / 1e3) : 0.016;
      last = ts;
      update(dt);
      if (ctx0) renderer.draw(ctx0);
      onFrame(s);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    sync();
    const api = {
      start: () => {
        ensureAudio();
        modes.start();
      },
      title: () => goTitle(),
      chooseCharacter: (id) => {
        s.character = id;
        persist();
        ensureAudio();
        sfxPup(id);
        speak(characterGreeting(s));
        sync();
      },
      chooseGame: (gm) => {
        s.game = gm;
        persist();
        ensureAudio();
        sfxPup(gm === "spell" ? "skye" : gm === "color" ? "zuma" : "chase");
        speak(MODE_SAYS[gm]);
        sync();
      },
      cycleOption: (key) => {
        const choices = Object.keys(OPTIONS[key].choices);
        s[key] = choices[(choices.indexOf(s[key]) + 1) % choices.length];
        if (key === "background") {
          s.scene = {};
          BACKGROUNDS[s.background].init(s);
        }
        ensureAudio();
        sfxClick();
        if (key === "voice") speak(characterGreeting(s));
        persist();
        sync();
      },
      mute: () => {
        s.muted = !s.muted;
        if (s.muted) stopSpeaking();
        else {
          ensureAudio();
          sfxClick();
        }
        persist();
        sync();
      },
      endless: () => {
        s.endless = !s.endless;
        ensureAudio();
        sfxClick();
        persist();
        sync();
      },
    };
    api.state = s;
    return {
      api,
      dispose: () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        clearTimers();
        stopSpeaking();
        unbindInput();
        try {
          if (s.audio) s.audio.close().catch(() => void 0);
        } catch (e) {
          void e;
        }
      },
    };
  }

  Object.assign(window.PawPatrolGame, { createGame });
})();
