(function () {
  "use strict";

  // Game state, lifecycle and public actions. Domain modules implement gameplay, audio and rendering.
  const {
    MODE_SAYS, BACKGROUNDS, OPTIONS, clamp, characterGreeting, loadSave, saveProgress,
    createAudio, createModes, createRenderer, createEffects, bindInput, movePlayer,
    spawnFallingItem, bumpItem, updateFallingItems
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
      sfxClick,
      sfxFanfare,
      sfxPup,
      speak,
      stopSpeaking,
    } = audio;

    const effects = createEffects(s, audio);
    const { burst, confettiBurst, floatPush, showBanner } = effects;
    const spawnItem = (options) => spawnFallingItem(s, options);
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
    const itemActions = {
      collect: modes.collect,
      learningCollect: modes.learningCollect,
      bump: (item) => bumpItem(s, item, { audio, later, burst, floatPush }),
    };
    const update = (dt) => {
      s.time += dt;
      if (s.screen === "play") {
        movePlayer(s, dt);
        modes.update(dt);
      }
      updateFallingItems(s, dt, itemActions);
      effects.update(dt);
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
