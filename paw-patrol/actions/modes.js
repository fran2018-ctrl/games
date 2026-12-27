(function () {
  "use strict";

  // Classic, spelling and color rules. Artwork and item sets come from the selected background.
  const {
    NAME, GOAL, BADGE_EVERY, COLOR_GOAL, NAME_LETTERS, ALPHABET, COLORS, COLOR_KEYS, COUNT_WORDS,
    COUNT_LOWER, BACKGROUNDS, groundY, spawnY, pick, letterColor
  } = window.PawPatrolGame;

  const MODES = [
    ["classic", "CLASSIC", "Catch " + GOAL + " treats"],
    ["spell", "SPELL NAME", NAME_LETTERS.slice(0, 5).join("-") + "…"],
    ["color", "COLOR MATCH", "Find the colors"],
  ];
  const MODE_SAYS = {
    classic: "Classic rescue! Catch " + GOAL + " treats!",
    spell: "Spell your name, " + NAME + "!",
    color: "Color match! Find the colors!",
  };

  function createModes(s, actions) {
    const { clearTimers, sync, spawnItem, burst, confettiBurst, floatPush, showBanner,
      persist, later, celebrate, audio } = actions;
    const { sfxStart, sfxCatch, sfxStar, sfxBadge, tone, speak } = audio;
    const background = () => BACKGROUNDS[s.background];
    const startLearning = () => {
      if (s.game === "spell") {
        s.spellIdx = 0;
        s.screen = "play";
        sfxStart();
        showBanner("SPELL YOUR NAME!", NAME.toUpperCase(), 2.2);
        later(() => speak("Spell your name, " + NAME + "! Find " + NAME_LETTERS[0] + "!"), 400);
        spawnItem({ kind: "letter", letter: NAME_LETTERS[0], y: spawnY(s) + 40, x: s.W * 0.35 });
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
          shape: background().colorShapes[1],
          y: spawnY(s) - 40,
          x: s.W * 0.7,
        });
      }
      sync();
    };
    const startMission = (nextNumber) => {
      clearTimers();
      s.items = [];
      s.parts = [];
      s.conf = [];
      s.ripples = [];
      s.floats = [];
      s.spawnIn = 0.5;
      s.sillyIn = 3.5;
      s.px = s.W / 2;
      s.targetX = null;
      s.pvx = 0;
      s.bounceT = s.giggleT = s.hopT = s.badgePop = 0;
      s.stepDir = s.stepT = 0;
      s.keys.left = s.keys.right = s.pad.left = s.pad.right = false;
      s.finishing = false;
      s.caught = 0;
      if (s.game !== "classic") {
        startLearning();
        return;
      }
      if (nextNumber) s.mission = nextNumber;
      persist();
      s.screen = "play";
      sfxStart();
      showBanner("MISSION " + s.mission, "Catch " + GOAL + " treats, " + NAME + "!", 2.2);
      later(() => speak("Mission " + s.mission + "! Catch " + GOAL + " treats, " + NAME + "!"), 400);
      spawnItem({ y: spawnY(s) + 40, x: s.W * 0.3 });
      spawnItem({ y: spawnY(s) - 60, x: s.W * 0.7 });
      sync();
    };
    const missionComplete = () => {
      if (s.screen !== "play") return;
      const title = background().cheers[(s.mission - 1) % background().cheers.length];
      s.done = {
        title,
        line: background().celebrationLine,
        sub:
          "Mission " +
          s.mission +
          " complete " + background().location + "! \u{1F3C5} " +
          s.badges +
          " PAW Badge" +
          (s.badges === 1 ? "" : "s"),
      };
      celebrate();
      later(() => speak(background().celebrationLine), 900);
    };
    const learningComplete = () => {
      if (s.screen !== "play") return;
      if (s.game === "spell") {
        s.done = {
          title: "You spelled your name, " + NAME + "!",
          line: NAME_LETTERS.join("-") + "!",
          sub: "Super spelling, " + NAME + "! \u{1F3C5} " + s.badges,
        };
        later(() => speak(NAME_LETTERS.join("! ") + "! You spelled your name, " + NAME + "!"), 900);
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
      floatPush(it.x, it.y - 10, background().good[it.kind].word + "!", 26);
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
        showBanner(pick(background().cheers), "Keep going, super pup!", 2.2);
      }
      sync();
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
          speak((COUNT_LOWER[n] || String(n)) + " " + cname + "!");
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
        spawnItem({ kind: "color", color: col, shape: pick(background().colorShapes) });
        if (Math.random() < 0.1 && s.items.filter((i) => i.silly && !i.gone).length < 1) spawnItem({ silly: true });
      }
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

    const update = (dt) => {
      if (s.game === "classic") updateSpawns(dt);
      else {
        s.spawnIn -= dt;
        if (s.spawnIn <= 0) {
          s.spawnIn = 1.25 + Math.random() * 0.5;
          learningSpawn();
        }
      }
    };
    return { start: startMission, collect, learningCollect, update };
  }

  Object.assign(window.PawPatrolGame, { MODES, MODE_SAYS, createModes });
})();
