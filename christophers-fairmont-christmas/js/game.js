(function () {
  "use strict";

  /* Shared namespace for all classic <script> files of this game. */
  window.FairmontGame = window.FairmontGame || {};

  // =====================================================================
  // game.js - Game engine (loop, spawning, catching, the three learning
  // modes, scoring and celebrations) plus the menu screens, portraits and
  // Smart TV remote / keyboard navigation. Starts the game on page load.
  // =====================================================================
  const {
    pupScale,
    groundY,
    spawnY,
    itemRadius,
    FONT,
    NAME,
    GOAL,
    BADGE_EVERY,
    COLOR_GOAL,
    NAME_LETTERS,
    COLORS,
    COLOR_KEYS,
    GOOD,
    COUNT_WORDS,
    COUNT_LOWER,
    DONE_TITLES,
    MODE_SAYS,
    PUPS,
    MODES,
    SAVE_KEY,
    SILLY,
    ALPHABET,
    clamp,
    pick,
    pupById,
    letterColor,
    rr,
    circ,
    starPath,
    drawStar,
    font,
    outlinedText,
    drawPawIcon,
    drawBadgeShape,
    drawPup,
    drawBackdrop,
    drawItem,
    drawGingerbreadMan,
    drawOrnamentLetter,
    drawHolidayColorShape,
    drawSnowflake,
  } = window.FairmontGame;

  function createGame(canvas, onSync) {
    const ctx0 = canvas.getContext("2d");
    const s = {
      screen: "title",
      pup: "christopher",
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
      flakes: [],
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
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
      s.muted = Boolean(d.muted);
      s.endless = Boolean(d.endless);
      if (typeof d.pup === "string" && PUPS.some((p) => p.id === d.pup)) s.pup = d.pup;
      if (d.game === "classic" || d.game === "spell" || d.game === "color") s.game = d.game;
      s.badges = Math.max(0, Math.floor(Number(d.badges) || 0));
      s.mission = Math.max(1, Math.floor(Number(d.mission) || 1));
    } catch (e) {
      void e;
    }
    const persist = () => {
      try {
        localStorage.setItem(
          SAVE_KEY,
          JSON.stringify({
            muted: s.muted,
            endless: s.endless,
            pup: s.pup,
            badges: s.badges,
            mission: s.mission,
            game: s.game,
          }),
        );
      } catch (e) {
        void e;
      }
    };
    const later = (fn, ms) => {
      s.timers.push(window.setTimeout(fn, ms));
    };
    const clearTimers = () => {
      s.timers.forEach((t) => window.clearTimeout(t));
      s.timers = [];
    };
    const sync = () => onSync(s);
    // Sound effects and the female British voice live in js/audio.js.
    const audio = window.FairmontGame.createAudio(s);
    const {
      ensureAudio,
      tone,
      noiseBurst,
      sfxBells,
      sfxStart,
      sfxCatch,
      sfxStar,
      sfxBoing,
      sfxSplash,
      sfxGiggle,
      sfxBark,
      sfxClick,
      sfxBadge,
      sfxFanfare,
      sfxPup,
      speak,
      stopSpeaking,
    } = audio;

    const weightedGood = () => {
      const r = Math.random();
      return r < 0.25 ? "cookie" : r < 0.48 ? "candy" : r < 0.69 ? "gift" : r < 0.84 ? "star" : "bone";
    };
    const spawnItem = (o) => {
      const r = itemRadius(s);
      const silly = !!o.silly;
      const kind =
        o.kind === "letter" || o.kind === "color" ? o.kind : silly ? o.kind || pick(SILLY) : o.kind || weightedGood();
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
    const startLearning = () => {
      s.items = [];
      s.parts = [];
      s.ripples = [];
      s.floats = [];
      s.spawnIn = 0.4;
      s.finishing = false;
      s.badgePop = 0;
      s.px = s.W / 2;
      s.targetX = null;
      s.bounceT = 0;
      s.giggleT = 0;
      if (s.game === "spell") {
        s.spellIdx = 0;
        s.screen = "play";
        sfxStart();
        showBanner("SPELL YOUR NAME!", NAME.toUpperCase(), 2.2);
        later(() => speak("Spell your name, " + NAME + "! Find C!"), 400);
        spawnItem({ kind: "letter", letter: "C", y: spawnY(s) + 40, x: s.W * 0.35 });
        spawnItem({ kind: "letter", letter: pick(["A", "M", "B", "L"]), y: spawnY(s) - 40, x: s.W * 0.7 });
      } else {
        const prev = s.color;
        let next = pick(COLOR_KEYS);
        if (s.rounds > 0) {
          let tries = 0;
          while (next === prev && tries++ < 10) next = pick(COLOR_KEYS);
        }
        s.color = next;
        s.colorCount = 0;
        s.rounds += 1;
        s.screen = "play";
        sfxStart();
        showBanner("CATCH " + COLOR_GOAL + " " + COLORS[next].name + "!", "", 2.2);
        later(() => speak("Catch " + COLORS[next].name.toLowerCase() + "!"), 400);
        spawnItem({ kind: "color", color: next, shape: "star", y: spawnY(s) + 40, x: s.W * 0.35 });
        spawnItem({
          kind: "color",
          color: pick(COLOR_KEYS.filter((k) => k !== next)),
          shape: "gift",
          y: spawnY(s) - 40,
          x: s.W * 0.7,
        });
      }
      sync();
    };
    const startMission = (nextNumber) => {
      clearTimers();
      if (s.game !== "classic") {
        startLearning();
        return;
      }
      if (nextNumber) s.mission = nextNumber;
      s.caught = 0;
      s.items = [];
      s.parts = [];
      s.ripples = [];
      s.conf = [];
      s.spawnIn = 0.5;
      s.sillyIn = 3.5;
      s.px = s.W / 2;
      s.targetX = null;
      s.bounceT = 0;
      s.giggleT = 0;
      s.finishing = false;
      persist();
      s.screen = "play";
      sfxStart();
      showBanner("MISSION " + s.mission, "Catch 10 treats, " + NAME + "!", 2.2);
      later(() => speak("Mission " + s.mission + "! Catch ten treats, " + NAME + "!"), 400);
      spawnItem({ y: spawnY(s) + 40, x: s.W * 0.3 });
      spawnItem({ y: spawnY(s) - 60, x: s.W * 0.7 });
      sync();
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
    const missionComplete = () => {
      if (s.screen !== "play") return;
      const title = DONE_TITLES[(s.mission - 1) % DONE_TITLES.length];
      s.done = {
        title,
        line: "Merry Christmas, Super Pup " + NAME + "!",
        sub:
          "Mission " +
          s.mission +
          " complete at the Fairmont Hotel! \u{1F384} \u{1F3C5} " +
          s.badges +
          " PAW Badge" +
          (s.badges === 1 ? "" : "s"),
      };
      celebrate();
      later(() => speak("Merry Christmas, Super Pup " + NAME + "!"), 900);
    };
    const learningComplete = () => {
      if (s.screen !== "play") return;
      if (s.game === "spell") {
        s.done = {
          title: "You spelled your name, " + NAME + "!",
          line: "C-H-R-I-S-T-O-P-H-E-R!",
          sub: "Merry Christmas, " + NAME + "! Super spelling! \u{1F384} \u{1F3C5} " + s.badges,
        };
        later(() => speak("C! H! R! I! S! T! O! P! H! E! R! Merry Christmas, " + NAME + "!"), 900);
      } else {
        const cname = COLORS[s.color].name.toLowerCase();
        s.done = {
          title: "Super job, " + NAME + "!",
          line: "You found all the " + cname + "!",
          sub: NAME + " earned a PAW Badge! \u{1F3C5} " + s.badges + " \xB7 Play again for a new color!",
        };
        later(() => speak("Super job, " + NAME + "! You found all the " + cname + "!"), 900);
      }
      celebrate();
    };
    const collect = (it) => {
      it.gone = true;
      if (s.finishing) return;
      s.caught += 1;
      s.hopT = 0.35;
      const n = s.caught;
      if (it.kind === "star") sfxStar();
      else sfxCatch(n);
      burst(it.x, it.y, ["#ffd93b", "#ffffff", "#ff9ecb", "#8fd0ff", "#b6f542"], 16);
      floatPush(it.x, it.y - 10, (GOOD[it.kind] || "") + "!", 26);
      const missionDone = !s.endless && n >= GOAL;
      if (n % BADGE_EVERY === 0) s.badges += 1;
      persist();
      if (missionDone) {
        s.finishing = true;
        later(() => missionComplete(), 650);
        speak(COUNT_WORDS[Math.min(10, n)] || String(n));
        sync();
        return;
      }
      if (n % BADGE_EVERY === 0) {
        s.badgePop = 2;
        sfxBadge();
        confettiBurst(40);
        speak(COUNT_WORDS[n] || String(n));
        later(() => speak("You earned a PAW Badge, " + NAME + "!", true), 50);
      } else speak(COUNT_WORDS[n] && n <= 10 ? COUNT_WORDS[n] : String(n) + "!");
      if (s.endless && n > 0 && n % GOAL === 0) {
        confettiBurst(60);
        showBanner(pick(DONE_TITLES), "Keep going, super pup!", 2.2);
      }
      sync();
    };
    const bump = (it) => {
      it.bumpCool = 1.2;
      s.bounceT = 0.6;
      s.giggleT = 1;
      const dir = s.px < it.x ? -1 : 1;
      s.pvx = dir * 160;
      s.targetX = null;
      if (it.kind === "snowball") {
        sfxSplash();
        burst(s.px, groundY(s) - 30 * pupScale(s), ["#ffffff", "#e6f2ff", "#cfe3f5"], 16);
      } else if (it.kind === "tinsel") {
        sfxBoing();
        sfxBells(0.05);
      } else sfxBoing();
      later(sfxGiggle, 120);
      s.ripples.push({ x: s.px, y: groundY(s) - 30 * pupScale(s), life: 0.6, tap: false });
      floatPush(s.px, groundY(s) - 110 * pupScale(s), pick(["Boing!", "Hee hee!", "Oopsie!", "Silly!"]), 24);
      it.vy = -60;
      it.vx = -dir * 60;
    };
    const gentleNudge = (it, said, promptText) => {
      it.bumpCool = 1.4;
      it.vy = -70;
      it.vx = (s.px < it.x ? 1 : -1) * 50;
      s.bounceT = 0.45;
      tone(520, 0, 0.18, 0.1, "sine", 380);
      tone(660, 0.16, 0.16, 0.08, "sine");
      floatPush(it.x, it.y - it.r - 8, said, 22);
      const now = performance.now();
      if (now - s.lastWrongAt > 1400) {
        s.lastWrongAt = now;
        speak(promptText);
      }
    };
    const learningCollect = (it) => {
      if (s.finishing) {
        it.gone = true;
        return;
      }
      if (it.kind === "letter") {
        const target = NAME_LETTERS[Math.min(s.spellIdx, NAME_LETTERS.length - 1)];
        if (it.letter !== target) {
          if (it.bumpCool > 0) return;
          gentleNudge(it, it.letter + "!", "That's " + it.letter + "! Look for " + target + "!");
          return;
        }
        it.gone = true;
        s.spellIdx += 1;
        s.hopT = 0.35;
        const k = s.spellIdx;
        [523, 659, 784, 988]
          .slice(0, Math.min(4, 1 + (k % 4)))
          .forEach((f, i) => tone(f * (1 + Math.floor(k / 4) * 0.12), i * 0.06, 0.16, 0.12, "triangle"));
        burst(it.x, it.y, [letterColor(it.letter), "#ffd93b", "#ffffff", "#ff9ecb"], 16);
        confettiBurst(10);
        floatPush(it.x, it.y - 10, it.letter + "!", 30);
        speak(it.letter + "!");
        if (s.spellIdx >= NAME_LETTERS.length) {
          s.finishing = true;
          s.badges += 1;
          persist();
          later(() => learningComplete(), 800);
        } else {
          const nxt = NAME_LETTERS[s.spellIdx];
          later(() => speak("Find " + nxt + "!", true), 30);
        }
        sync();
        return;
      }
      if (it.kind === "color") {
        if (it.color !== s.color) {
          if (it.bumpCool > 0) return;
          const cc = COLORS[it.color] || COLORS.red;
          gentleNudge(
            it,
            cc.name + "!",
            "That's " + cc.name.toLowerCase() + "! Find " + COLORS[s.color].name.toLowerCase() + "!",
          );
          return;
        }
        it.gone = true;
        s.colorCount += 1;
        s.hopT = 0.35;
        const n = s.colorCount;
        sfxCatch(n);
        const col = COLORS[s.color];
        burst(it.x, it.y, [col.hex, "#ffffff", col.dark, "#ffd93b"], 16);
        for (let i = 0; i < 8; i++)
          s.conf.push({
            x: it.x + (Math.random() - 0.5) * 30,
            y: it.y,
            vx: (Math.random() - 0.5) * 120,
            vy: -60 - Math.random() * 80,
            w: 7,
            h: 10,
            rot: Math.random() * 6,
            vr: 4,
            color: col.hex,
            life: 2,
          });
        floatPush(it.x, it.y - 10, col.name + "!", 26);
        const cname = col.name.toLowerCase();
        if (n >= COLOR_GOAL) {
          s.finishing = true;
          s.badges += 1;
          persist();
          speak("Five " + cname + "!");
          later(() => learningComplete(), 800);
        } else speak(COUNT_LOWER[n] + " " + cname + "!");
        sync();
      }
    };
    const learningSpawn = () => {
      if (s.game === "spell") {
        const target = NAME_LETTERS[Math.min(s.spellIdx, NAME_LETTERS.length - 1)];
        const vis = s.items.some((i) => i.kind === "letter" && !i.gone && i.letter === target && i.y < groundY(s) - 60);
        const ch = !vis || Math.random() < 0.55 ? target : pick(ALPHABET.filter((l) => l !== target));
        spawnItem({ kind: "letter", letter: ch });
        if (Math.random() < 0.12 && s.items.filter((i) => i.silly && !i.gone).length < 1) spawnItem({ silly: true });
      } else if (s.game === "color") {
        const vis = s.items.some((i) => i.kind === "color" && !i.gone && i.color === s.color && i.y < groundY(s) - 60);
        const col = !vis || Math.random() < 0.55 ? s.color : pick(COLOR_KEYS.filter((k) => k !== s.color));
        spawnItem({ kind: "color", color: col, shape: pick(["ornament", "gift", "star", "ornament"]) });
        if (Math.random() < 0.1 && s.items.filter((i) => i.silly && !i.gone).length < 1) spawnItem({ silly: true });
      }
    };
    const updatePlayer = (dt) => {
      const sc = pupScale(s),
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
    const updateSpawns = (dt) => {
      s.spawnIn -= dt;
      s.sillyIn -= dt;
      if (s.spawnIn <= 0) {
        s.spawnIn = 1.35 + Math.random() * 0.6;
        const sillyCount = s.items.filter((i) => i.silly && !i.gone).length;
        if (s.sillyIn <= 0 && sillyCount < 2 && Math.random() < 0.7) {
          spawnItem({ silly: true });
          s.sillyIn = 3.2 + Math.random() * 2.2;
        } else spawnItem({});
      }
    };
    const updateItems = (dt) => {
      const sc = pupScale(s),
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
        it.rot += dt * (it.kind === "snowball" || it.kind === "tinsel" ? 1.6 : 0.4);
        it.x = clamp(it.x, it.r * 1.7 + 6, s.W - it.r * 1.7 - 6);
        if (it.gone || s.screen !== "play") continue;
        const d = Math.hypot(it.x - pcx, (it.y - pcy) * 0.9);
        if (it.kind === "letter" || it.kind === "color") {
          if (d < it.r * 1.25 + 44 * sc) learningCollect(it);
        } else if (!it.silly) {
          if (d < it.r * 1.25 + 44 * sc) collect(it);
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
        if (s.game === "classic") updateSpawns(dt);
        else {
          s.spawnIn -= dt;
          if (s.spawnIn <= 0) {
            s.spawnIn = 1.25 + Math.random() * 0.5;
            learningSpawn();
          }
        }
      }
      updateItems(dt);
      updateEffects(dt);
    };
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
            ? "Catch treats at the Fairmont Hotel! \u2B50 " + s.caught
            : "Catch 10 Treats at the Fairmont Hotel!",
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
        drawHolidayColorShape(g, 22, s.color, "ornament");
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
      const sc = pupScale(s),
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
      drawPup(g, s.px, gy + yOff, pupById(s.pup), { scale: sc, time: s.time, moving, facing: s.facing });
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
      drawBackdrop(g, s);
      for (const it of s.items) drawItem(g, s, it);
      drawPlayer(g);
      drawOverlays(g);
      drawHud(g);
    };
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
      s.flakes = [];
      const n = Math.max(34, Math.round(W / 14));
      for (let i = 0; i < n; i++)
        s.flakes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1.2 + Math.random() * 2.6,
          v: 14 + Math.random() * 26,
          ph: Math.random() * 6.28,
          gold: Math.random() < 0.38,
        });
    };
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    resize();
    let active = false,
      pid = -1;
    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e) => {
      ensureAudio();
      if (s.screen !== "play") return;
      active = true;
      pid = e.pointerId;
      const p = local(e);
      s.targetX = p.x;
      s.ripples.push({ x: p.x, y: p.y, life: 0.5, tap: true });
      e.preventDefault();
    };
    const onMove = (e) => {
      if (!active || e.pointerId !== pid || s.screen !== "play") return;
      s.targetX = local(e).x;
    };
    const onUp = (e) => {
      if (e.pointerId === pid) {
        active = false;
        pid = -1;
      }
    };
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const heldSince = { left: 0, right: 0 };
    const onKey = (e, down) => {
      const side =
        e.key === "ArrowLeft" || e.key === "a" || e.key === "A"
          ? "left"
          : e.key === "ArrowRight" || e.key === "d" || e.key === "D"
            ? "right"
            : null;
      if (!side) return;
      if (s.screen !== "play") {
        s.keys.left = false;
        s.keys.right = false;
        s.stepDir = 0;
        return;
      }
      const dir = side === "left" ? -1 : 1;
      if (down) {
        e.preventDefault();
        if (e.repeat) return;
        heldSince[side] = performance.now();
        if (!s.keys[side]) {
          const wasStepping = s.stepDir === dir && s.targetX != null;
          const from = wasStepping && s.targetX != null ? s.targetX : s.px;
          s.stepDir = dir;
          s.stepT = 0.9;
          s.targetX = clamp(from + dir * Math.max(110, s.W * 0.16), 30, s.W - 30);
        }
        s.keys[side] = true;
      } else {
        const held = performance.now() - heldSince[side];
        s.keys[side] = false;
        if (s.stepDir === dir && held > 260) {
          s.stepDir = 0;
          s.stepT = 0;
          s.targetX = null;
        }
      }
    };
    const kd = (e) => onKey(e, true);
    const ku = (e) => onKey(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    let raf = 0,
      last = 0;
    const frame = (ts) => {
      const dt = last ? Math.min(0.05, (ts - last) / 1e3) : 0.016;
      last = ts;
      update(dt);
      if (ctx0) draw(ctx0);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    sync();
    const api = {
      start: () => {
        ensureAudio();
        startMission();
      },
      title: () => goTitle(),
      choosePup: (id) => {
        s.pup = id;
        persist();
        ensureAudio();
        sfxPup(id);
        speak(pupById(id).says);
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
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        window.removeEventListener("keydown", kd);
        window.removeEventListener("keyup", ku);
        try {
          if (s.audio) s.audio.close().catch(() => void 0);
        } catch (e) {
          void e;
        }
      },
    };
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
    drawPup(g, 176, 190, pupById(s.pup), { scale: 0.95, time: s.time, moving: true });
  }

  // =====================================================================
  // Menu screens (title, play controls, celebration) - plain HTML in
  // index.html, styled by css/styles.css. This code fills in the
  // character cards, keeps the screens in sync with the game state and
  // handles Smart TV remote / keyboard navigation.
  // =====================================================================

  /** Draws one animated portrait (character, mode icon or trophy) on a small canvas. */
  function startPortrait(canvas, id, getApi) {
    const w = Number(canvas.dataset.w),
      h = Number(canvas.dataset.h);
    const dpr = 2;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const paint = () => {
      const g = canvas.getContext("2d");
      const api = getApi();
      if (g) {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, w, h);
        const t = api ? api.state.time : 0;
        if (id === "mode-classic") {
          g.save();
          g.translate(w / 2, h / 2 + 2);
          drawGingerbreadMan(g, 17);
          g.restore();
        } else if (id === "mode-spell") {
          [
            ["C", -17, 1, 12],
            ["H", 0, -2, 13],
            ["R", 17, 1, 12],
          ].forEach((p) => {
            g.save();
            g.translate(w / 2 + Number(p[1]), h / 2 + Number(p[2]));
            drawOrnamentLetter(g, Number(p[3]), String(p[0]));
            g.restore();
          });
        } else if (id === "mode-color") {
          g.save();
          g.translate(w / 2 - 16, h / 2 + 3);
          drawHolidayColorShape(g, 11, "red", "star");
          g.restore();
          g.save();
          g.translate(w / 2, h / 2 - 4);
          drawHolidayColorShape(g, 13, "blue", "star");
          g.restore();
          g.save();
          g.translate(w / 2 + 16, h / 2 + 3);
          drawHolidayColorShape(g, 11, "yellow", "star");
          g.restore();
        } else if (id === "trophy") {
          if (api) drawTrophyArt(g, api.state);
        } else {
          drawPup(g, w / 2, h - 3, pupById(id), { scale: Math.min(w / 62, h / 104), time: t });
        }
      }
      canvas.__raf = requestAnimationFrame(paint);
    };
    canvas.__raf = requestAnimationFrame(paint);
  }

  function startApp() {
    const root = document.getElementById("game");
    const canvas = document.getElementById("playfield");
    const $ = (sel) => root.querySelector(sel);
    const $$ = (sel) => Array.from(root.querySelectorAll(sel));

    let api = null;
    const view = {
      screen: "title",
      pup: "christopher",
      game: "classic",
      muted: false,
      endless: false,
      done: { title: "", line: "", sub: "" },
    };
    const vp = { w: 390, h: 844 };

    // ---- character cards (built from PUPS in config.js) ----
    const pupGrid = $("#pup-grid");
    PUPS.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pup-card";
      b.dataset.tv = "pup-" + p.id;
      b.dataset.pup = p.id;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.setAttribute("aria-label", p.role ? p.name + " " + p.role : p.name);
      b.innerHTML =
        '<span class="star" aria-hidden="true">\u2605</span><canvas class="portrait" data-portrait="' +
        p.id +
        '" aria-hidden="true"></canvas>' +
        '<span class="pup-name"></span>' +
        (p.role ? '<span class="pup-role"></span>' : "");
      b.querySelector(".pup-name").textContent = p.name;
      if (p.role) b.querySelector(".pup-role").textContent = p.role;
      b.addEventListener("click", () => call((a) => a.choosePup(p.id)));
      pupGrid.appendChild(b);
    });

    // ---- mode cards ----
    const modeGrid = $("#mode-grid");
    MODES.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mode-card";
      b.dataset.tv = "mode-" + m[0];
      b.dataset.mode = m[0];
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.innerHTML =
        '<span class="star" aria-hidden="true">\u2605</span><canvas class="portrait" data-portrait="mode-' +
        m[0] +
        '" aria-hidden="true"></canvas>' +
        '<span class="mode-name"></span><span class="mode-desc"></span>';
      b.querySelector(".mode-name").textContent = m[1];
      b.querySelector(".mode-desc").textContent = m[2];
      b.addEventListener("click", () => call((a) => a.chooseGame(m[0])));
      modeGrid.appendChild(b);
    });

    const call = (fn) => {
      if (api) fn(api);
    };

    // ---- buttons ----
    $$("[data-action=mute]").forEach((b) => b.addEventListener("click", () => call((a) => a.mute())));
    $("[data-action=title]").addEventListener("click", () => call((a) => a.title()));
    $("[data-action=play]").addEventListener("click", () => call((a) => a.start()));
    $("[data-action=endless]").addEventListener("click", () => call((a) => a.endless()));
    $("[data-action=again]").addEventListener("click", () =>
      call((a) => {
        const st = a.state;
        if (st.game === "classic") st.mission += 1;
        a.start();
      }),
    );
    $("[data-action=ctitle]").addEventListener("click", () => call((a) => a.title()));

    // On-screen left / right buttons (touch and mouse)
    [
      ["pad-left", "left"],
      ["pad-right", "right"],
    ].forEach(([id, side]) => {
      const b = document.getElementById(id);
      const set = (on) => (e) => {
        e.preventDefault();
        call((a) => {
          a.state.pad[side] = on;
        });
      };
      b.addEventListener("pointerdown", set(true));
      b.addEventListener("pointerup", set(false));
      b.addEventListener("pointerleave", set(false));
      b.addEventListener("pointercancel", set(false));
    });

    // ---- responsive sizing (same rules as the online version) ----
    const portraits = [];
    function layout() {
      const r = root.getBoundingClientRect();
      vp.w = r.width;
      vp.h = r.height;
      const big = vp.w >= 1000 && vp.h >= 600;
      const short = vp.h < 720;
      const k = big
        ? Math.max(1, Math.min(1.4, vp.h / 800, vp.w / 1000))
        : vp.w < 380
          ? 0.86
          : vp.h < 640
            ? 0.82
            : short
              ? 0.9
              : 1;
      const cardW = big ? Math.round(Math.min(vp.w * 0.86, 640 * k + 60)) : 520;
      const narrow = vp.w < 380;
      const pk = vp.h < 680 ? 0.72 : vp.h < 800 ? 0.7 : 1;
      const compact = vp.h < 800;
      root.classList.toggle("big", big);
      root.classList.toggle("compact", compact);
      root.style.setProperty("--k", String(k));
      root.style.setProperty("--card-w", big ? cardW + "px" : "min(100%, 520px)");
      root.style.setProperty("--cele-w", big ? Math.round(cardW * 0.9) + "px" : "min(100%, 480px)");
      root.style.setProperty("--cele-title", (big ? 34 * k : Math.min(32, vp.w / 12)) + "px");
      const pw = Math.round((narrow ? 50 : 64) * k * pk),
        ph = Math.round((narrow ? 64 : 78) * k * pk);
      const mh = Math.round(42 * k),
        th = Math.round(Math.min(200, vp.h * 0.28));
      $$("canvas.portrait").forEach((c) => {
        const id = c.dataset.portrait;
        let w = pw,
          h = ph;
        if (id.indexOf("mode-") === 0) {
          w = 60;
          h = mh;
        }
        if (id === "trophy") {
          w = 220;
          h = th;
        }
        if (c.dataset.w !== String(w) || c.dataset.h !== String(h)) {
          c.dataset.w = String(w);
          c.dataset.h = String(h);
          if (!portraits.includes(c)) {
            portraits.push(c);
            startPortrait(c, id, () => api);
          } else {
            c.width = w * 2;
            c.height = h * 2;
            c.style.width = w + "px";
            c.style.height = h + "px";
          }
        }
      });
    }

    // ---- keep the screens in sync with the game state ----
    let lastScreen = null;
    function render() {
      root.dataset.screen = view.screen;
      $("#title-screen").hidden = view.screen !== "title";
      $("#celebrate-screen").hidden = view.screen !== "celebrate";
      $("#play-controls").hidden = view.screen !== "play";

      $$(".pup-card").forEach((b) => {
        const sel = b.dataset.pup === view.pup;
        b.classList.toggle("selected", sel);
        b.setAttribute("aria-checked", String(sel));
      });
      $$(".mode-card").forEach((b) => {
        const sel = b.dataset.mode === view.game;
        b.classList.toggle("selected", sel);
        b.setAttribute("aria-checked", String(sel));
      });
      const p = pupById(view.pup);
      $("#pup-says").textContent = p.says;
      const human = ["christopher", "elise", "yeye", "nainai"].includes(view.pup);
      $("#hint-text").textContent =
        "\ud83d\udc46 Tap anywhere to send " + (human ? p.name : "your pup") + "! Catch the treats!";
      $$("[data-action=mute]").forEach((b) => {
        if (b.dataset.where === "title") b.textContent = view.muted ? "\ud83d\udd07" : "\ud83d\udd0a";
        else b.textContent = view.muted ? "\ud83d\udd07 MUTED" : "\ud83d\udd0a SOUND";
      });
      $("#endless-toggle").hidden = view.game !== "classic";
      $("#endless-toggle").setAttribute("aria-pressed", String(view.endless));
      $("#endless-toggle").classList.toggle("on", view.endless);
      $("#endless-label").textContent = "Endless Play: " + (view.endless ? "ON" : "OFF");
      $("#done-title").textContent = view.done.title;
      $("#done-line").textContent = view.done.line;
      $("#done-sub").textContent = view.done.sub;

      if (lastScreen !== view.screen) {
        lastScreen = view.screen;
        setTimeout(focusDefault, 60);
        setTimeout(focusDefault, 350);
      }
    }

    const inst = createGame(canvas, (s) => {
      view.screen = s.screen;
      view.pup = s.pup;
      view.game = s.game;
      view.muted = s.muted;
      view.endless = s.endless;
      view.done = { ...s.done };
      render();
    });
    api = inst.api;
    // Pick up saved choices (character, mode, mute, endless) before the first draw of the menus.
    const st0 = api.state;
    view.screen = st0.screen;
    view.pup = st0.pup;
    view.game = st0.game;
    view.muted = st0.muted;
    view.endless = st0.endless;
    view.done = { ...st0.done };
    window.FairmontGame.api = api; // handy for debugging in the browser console

    layout();
    render();
    new ResizeObserver(layout).observe(root);

    // ---- Smart TV remote / keyboard D-pad navigation for the menu screens ----
    const items = () => $$("[data-tv]").filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
    const current = () => {
      const a = document.activeElement;
      if (a && root.contains(a) && a.hasAttribute("data-tv")) return a;
      return null;
    };
    function focusDefault() {
      const scr = view.screen;
      if (scr === "play") {
        const a = document.activeElement;
        if (a && a !== document.body && a.blur) a.blur();
        return;
      }
      const el = root.querySelector('[data-tv="' + (scr === "celebrate" ? "again" : "play") + '"]');
      if (el) el.focus({ preventScroll: true });
    }
    function move(dir) {
      const list = items();
      if (!list.length) return;
      const cur = current();
      if (!cur) {
        focusDefault();
        return;
      }
      const c = cur.getBoundingClientRect(),
        cx = c.left + c.width / 2,
        cy = c.top + c.height / 2;
      let best = null,
        bestScore = Infinity;
      for (const el of list) {
        if (el === cur) continue;
        const r = el.getBoundingClientRect(),
          x = r.left + r.width / 2,
          y = r.top + r.height / 2;
        const dx = x - cx,
          dy = y - cy;
        let primary = 0,
          secondary = 0;
        if (dir === "left") {
          primary = -dx;
          secondary = Math.abs(dy);
        } else if (dir === "right") {
          primary = dx;
          secondary = Math.abs(dy);
        } else if (dir === "up") {
          primary = -dy;
          secondary = Math.abs(dx);
        } else {
          primary = dy;
          secondary = Math.abs(dx);
        }
        if (primary < 6) continue;
        const score = primary + secondary * 2.5;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      if (best) best.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", (e) => {
      const scr = view.screen;
      const k = e.key;
      const isBack = k === "Escape" || k === "Backspace" || k === "GoBack" || k === "BrowserBack";
      if (scr === "play") {
        if (isBack) {
          e.preventDefault();
          if (api) api.title();
        }
        return; // left / right steering is handled by the game engine
      }
      const dir =
        k === "ArrowUp"
          ? "up"
          : k === "ArrowDown"
            ? "down"
            : k === "ArrowLeft"
              ? "left"
              : k === "ArrowRight"
                ? "right"
                : null;
      if (dir) {
        e.preventDefault();
        move(dir);
        return;
      }
      if (k === "Enter" || k === " " || k === "Spacebar") {
        const cur = current();
        e.preventDefault();
        if (e.repeat) return;
        if (cur) cur.click();
        else focusDefault();
        return;
      }
      if (isBack && scr === "celebrate" && api) {
        e.preventDefault();
        api.title();
      }
    });
    setTimeout(focusDefault, 60);
    setTimeout(focusDefault, 350);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startApp);
  else startApp();
})();
