/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolRescue = window.PawPatrolRescue || {};
"use strict";

// =====================================================================
// game.js - Game rules, the three learning modes, HUD, pup selector, input and startup.
// =====================================================================

// ---------------------------------------------------------------- HUD
const slotCanvases = [];
function buildProgress() {
  progressEl.innerHTML = "";
  slotCanvases.length = 0;
  for (let i = 0; i < MISSION_GOAL; i++) {
    const c = document.createElement("canvas");
    c.className = "slot";
    c.width = 64;
    c.height = 64;
    progressEl.appendChild(c);
    slotCanvases.push(c);
  }
  const bc = document.createElement("canvas");
  bc.className = "b";
  bc.width = 56;
  bc.height = 60;
  badgeIconsEl.innerHTML = "";
  badgeIconsEl.appendChild(bc);
}
function drawSlot(c, lit, idx) {
  const g = c.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 64, 64);
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.translate(16, 16);
  if (lit) {
    // every 5th slot is a badge slot
    if ((idx + 1) % BADGE_EVERY === 0) {
      drawBadgeShape(g, 13, "#ffd93b", "#1f4fa3", "#ffffff");
    } else {
      g.fillStyle = "#ffd23b";
      g.strokeStyle = "#b8860b";
      g.lineWidth = 2;
      g.lineJoin = "round";
      starPath(g, 0, 0, 14, 5, 0.48);
      g.fill();
      g.stroke();
    }
  } else {
    g.fillStyle = "#e3e9f0";
    g.strokeStyle = "#9fb3c8";
    g.lineWidth = 2;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.arc(0, 0, 12, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = "#7b8fa6";
    g.font = "900 12px " + FONT;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(idx + 1), 0, 1);
  }
}
let lastHudKey = "";
function syncHud() {
  const key = [
    State.mode,
    State.mission,
    State.caught,
    State.badges,
    State.muted,
    State.endless,
    State.game,
    Learn.spellIdx,
    Learn.color,
    Learn.colorCount,
  ].join("|");
  if (key === lastHudKey) return;
  lastHudKey = key;
  if (
    State.game === "classic" &&
    (slotCanvases.length !== MISSION_GOAL || progressEl.children.length !== MISSION_GOAL)
  )
    buildProgress();
  setText(missionEl, "MISSION " + State.mission);
  for (let i = 0; i < slotCanvases.length && State.game === "classic"; i++) {
    const shown = State.endless && State.caught > 0 ? ((State.caught - 1) % MISSION_GOAL) + 1 : State.caught;
    const lit = i < shown;
    const was = slotCanvases[i].dataset.lit === "1";
    drawSlot(slotCanvases[i], lit, i);
    slotCanvases[i].dataset.lit = lit ? "1" : "0";
    if (lit && !was) {
      slotCanvases[i].classList.remove("lit");
      void slotCanvases[i].offsetWidth;
      slotCanvases[i].classList.add("lit");
    }
  }
  setText(
    progressLabelEl,
    State.endless
      ? "Catch treats in Adventure Bay! ⭐ " + State.caught
      : "Catch 10 Treats for Adventure Bay!",
  );
  syncLearningHud();
  const bc = badgeIconsEl.querySelector("canvas");
  if (bc) {
    const g = bc.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 28, 30);
    g.save();
    g.translate(14, 14);
    if (State.badges === 0) g.globalAlpha = 0.35;
    drawBadgeShape(g, 12, "#ffd93b", "#1f4fa3", "#ffffff");
    g.restore();
  }
  setText(badgeCountEl, "× " + State.badges);
  sfxBtn.textContent = State.muted ? "🔇 MUTED" : "🔊 SOUND";
  sfxBtn.setAttribute("aria-pressed", State.muted ? "true" : "false");
  sfxBtn.classList.toggle("muted", State.muted);
  const playing = State.mode === "play";
  homeBtn.hidden = !playing;
  pads.hidden = !playing;
  progressWrap.hidden = State.mode === "title";
  $("hud").hidden = State.mode === "title";
  const st = $("btn-sfx-title");
  st.textContent = State.muted ? "🔇" : "🔊";
  st.classList.toggle("muted", State.muted);
}

// ---------------------------------------------------------------- modes
function setMode(mode) {
  State.mode = mode;
  overlay.hidden = mode === "play";
  overlay.classList.toggle("celebrate", mode === "celebrate");
  panelTitle.hidden = mode !== "title";
  panelDone.hidden = mode !== "celebrate";
  lastHudKey = "";
  syncHud();
}

function startMission(nextNumber) {
  if (State.game !== "classic") {
    startLearning();
    return;
  }
  if (nextNumber) State.mission = nextNumber;
  State.caught = 0;
  items = [];
  particles = [];
  ripples = [];
  spawnIn = 0.5;
  playerX = viewW / 2;
  targetX = null;
  bounceT = 0;
  giggleT = 0;
  persist();
  finishing = false;
  setMode("play");
  sfxStart();
  showBanner("MISSION " + State.mission, "Catch 10 treats, " + NAME + "!", 2.2, "#ffd93b");
  setTimeout(() => speak("Mission " + State.mission + "! Catch ten treats, " + NAME + "!"), 400);
  // a friendly opening: two treats already drifting down
  spawnItem({ y: spawnY() + 40, x: viewW * 0.3 });
  spawnItem({ y: spawnY() - 60, x: viewW * 0.7 });
}

function goTitle() {
  stopSpeaking();
  items = [];
  confetti = [];
  setMode("title");
  updatePupChoices();
  spawnDecor();
}

function spawnDecor() {
  items = items.filter((i) => !i.decor);
  spawnItem({ decor: true, y: viewH * 0.25, x: viewW * 0.08, kind: "star" });
  spawnItem({ decor: true, y: viewH * 0.62, x: viewW * 0.93, kind: "bone" });
  spawnItem({ decor: true, silly: true, kind: "ball", y: viewH * 0.45, x: viewW * 0.95 });
}

function toggleMute() {
  State.muted = !State.muted;
  if (State.muted) stopSpeaking();
  else {
    ensureAudio();
    sfxClick();
  }
  persist();
  lastHudKey = "";
  syncHud();
}
function toggleEndless() {
  State.endless = !State.endless;
  endlessBtn.setAttribute("aria-pressed", State.endless ? "true" : "false");
  setText(endlessLabel, "Endless Play: " + (State.endless ? "ON" : "OFF"));
  ensureAudio();
  sfxClick();
  persist();
}

function showBanner(text, sub, life, color) {
  banner = { text, sub: sub || "", life: life || 1.8, max: life || 1.8, color: color || "#ffd93b" };
}

// ---------------------------------------------------------------- catching
let finishing = false;
function collect(it) {
  it.gone = true;
  if (finishing) return;
  State.caught += 1;
  State.totalCaught += 1;
  hopT = 0.35;
  const n = State.caught;
  if (it.kind === "star") sfxStar();
  else sfxCatch(n);
  burst(it.x, it.y, ["#ffd93b", "#ffffff", "#ff9ecb", "#8fd0ff", "#b6f542"], 16, { speed: 150 });
  floatersPush(it.x, it.y - 10, GOOD[it.kind].word + "!", "#fff", 26);

  const missionDone = !State.endless && n >= MISSION_GOAL;
  const badge = n % BADGE_EVERY === 0 && !(missionDone && n % (BADGE_EVERY * 2) === 0);
  if (n % BADGE_EVERY === 0) State.badges += 1;
  persist();
  lastHudKey = "";
  syncHud();

  if (missionDone) {
    finishing = true;
    setTimeout(() => missionComplete(), 650);
    speak(COUNT_WORDS[Math.min(10, n)] || String(n));
    return;
  }
  if (n % BADGE_EVERY === 0) {
    badgePop = { life: 2.0 };
    sfxBadge();
    confettiBurst(40);
    speak(COUNT_WORDS[n] ? COUNT_WORDS[n] : String(n));
    setTimeout(() => speak("You earned a PAW Badge, " + NAME + "!", { queue: true }), 50);
  } else {
    speak(COUNT_WORDS[n] && n <= 10 ? COUNT_WORDS[n] : String(n) + "!");
  }
  if (State.endless && n > 0 && n % MISSION_GOAL === 0) {
    // endless: small cheer every 10, keep going
    confettiBurst(60);
    showBanner(pick(DONE_TITLES), "Keep going, super pup!", 2.2, "#ffd93b");
  }
}

let floaters = [];
function floatersPush(x, y, text, color, size) {
  floaters.push({
    x: clamp(x, 60, viewW - 60),
    y,
    text,
    life: 1.1,
    color: color || "#fff",
    size: size || 22,
  });
}

function bump(it) {
  it.bumpCool = 1.2;
  State.bumps += 1;
  bounceT = 0.6;
  giggleT = 1.0;
  // gentle push away from the obstacle
  const dir = playerX < it.x ? -1 : 1;
  playerVX = dir * 160;
  targetX = null;
  if (it.kind === "puddle") {
    sfxSplash();
    burst(playerX, groundY() - 6, ["#8a5a2b", "#a9743f", "#c89b5a"], 14, { speed: 130, up: 80 });
  } else sfxBoing();
  setTimeout(sfxGiggle, 120);
  ripples.push({ x: playerX, y: groundY() - 30 * pupScale(), life: 0.6, kind: it.kind });
  floatersPush(
    playerX,
    groundY() - 110 * pupScale(),
    pick(["Boing!", "Hee hee!", "Oopsie!", "Silly!"]),
    "#fff",
    24,
  );
  // obstacle bounces away upward a bit and sideways
  it.vy = -60;
  it.vx = -dir * 60;
}

function missionComplete() {
  if (State.mode !== "play") return;
  setMode("celebrate");
  celebT = 0;
  fireworkIn = 0.2;
  confettiBurst(120);
  sfxFanfare();
  const title = DONE_TITLES[(State.mission - 1) % DONE_TITLES.length];
  setText($("done-title"), title);
  setText($("trophy-line"), "Super Pup " + NAME + "!");
  setText(
    $("done-sub"),
    "Mission " +
      State.mission +
      " complete! " +
      NAME +
      " saved the day! 🏅 " +
      State.badges +
      " PAW Badge" +
      (State.badges === 1 ? "" : "s"),
  );
  drawTrophy();
  setTimeout(() => speak(title + " You are a Super Pup!"), 900);
  items = [];
}

function drawTrophy() {
  const c = $("trophy");
  const g = c.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 220, 200);
  g.save();
  g.translate(110, 92);
  // glow rays
  g.save();
  g.rotate(time * 0.4);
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
  g.beginPath();
  g.arc(0, 0, 90, 0, Math.PI * 2);
  g.fill();
  // ribbon tails
  g.fillStyle = "#d62839";
  g.strokeStyle = "#0d3b66";
  g.lineWidth = 3;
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
  // big shiny badge
  g.save();
  g.scale(1.0, 1.0);
  drawBadgeShape(g, 62, "#ffd93b", "#1f4fa3", "#ffffff");
  g.restore();
  // shine
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.beginPath();
  g.ellipse(-26, -30, 8, 16, 0.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // sparkles
  g.save();
  const tw = (Math.sin(time * 5) + 1) / 2;
  drawSparkle(g, 40, 40, 8 + tw * 4, "#ffd93b");
  drawSparkle(g, 182, 60, 7 + (1 - tw) * 4, "#ff9f1c");
  drawSparkle(g, 30, 130, 6 + tw * 3, "#3aa0ff");
  g.restore();
  // the chosen pup cheering beside it
  drawPup(g, 176, 190, pupById(State.pup), { scale: 0.95, time, moving: true });
}

// ---------------------------------------------------------------- update
function updatePlayer(dt) {
  const s = pupScale();
  const half = 38 * s;
  const speed = 420 * (viewW < 520 ? 0.9 : 1.1);
  let dir = 0;
  if (keys.left || pad.left) dir -= 1;
  if (keys.right || pad.right) dir += 1;
  if (dir !== 0) {
    targetX = null;
    playerVX = dir * speed;
  } else if (targetX != null) {
    const dx = targetX - playerX;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), Math.max(speed * 1.25, Math.abs(dx) * 7) * dt);
    playerX += step;
    playerVX = step / Math.max(dt, 0.001);
    if (Math.abs(dx) < 2) {
      targetX = null;
      playerVX = 0;
    }
  } else {
    playerVX *= Math.pow(0.0005, dt);
    if (Math.abs(playerVX) < 4) playerVX = 0;
  }
  if (dir !== 0 || targetX == null) playerX += playerVX * dt;
  if (Math.abs(playerVX) > 12) facing = playerVX > 0 ? 1 : -1;
  playerX = clamp(playerX, half, viewW - half);
  bounceT = Math.max(0, bounceT - dt);
  giggleT = Math.max(0, giggleT - dt);
  hopT = Math.max(0, hopT - dt);
}

let sillyIn = 3.5;
function updateSpawns(dt) {
  spawnIn -= dt;
  sillyIn -= dt;
  if (spawnIn <= 0) {
    spawnIn = 1.35 + Math.random() * 0.6;
    // mostly treats; a silly obstacle now and then
    const sillyCount = items.filter((i) => i.silly && !i.gone).length;
    if (sillyIn <= 0 && sillyCount < 2 && Math.random() < 0.7) {
      spawnItem({ silly: true });
      sillyIn = 3.2 + Math.random() * 2.2;
    } else spawnItem({});
  }
}

function updateItems(dt) {
  const pr = playerRect();
  const pcx = pr.x + pr.w / 2,
    pcy = pr.y + pr.h / 2;
  const s = pupScale();
  for (const it of items) {
    if (it.decor) {
      it.y += 22 * dt;
      it.rot += dt;
      if (it.y > viewH + 60) it.y = -60;
      continue;
    }
    const sp = fallSpeed();
    it.vy += (sp - it.vy) * Math.min(1, dt * 2.5);
    if (it.bumpCool > 0) it.bumpCool -= dt;
    // gentle magnet pull toward the pup for treats
    const wanted =
      it.kind === "letter"
        ? State.game === "spell" && it.letter === NAME_LETTERS[Learn.spellIdx]
        : it.kind === "color"
          ? State.game === "color" && it.color === Learn.color
          : true;
    if (!it.silly && !it.gone && wanted) {
      const dx = pcx - it.x,
        dy = pcy - it.y;
      const d = Math.hypot(dx, dy);
      if (d < 150 * s && dy > -20) {
        it.x += (dx / d) * 90 * dt * (1 - d / (150 * s)) * 2.2;
      }
    }
    it.x += (it.vx + Math.sin(time * 1.5 + it.phase) * it.drift) * dt;
    it.vx *= Math.pow(0.05, dt);
    it.y += it.vy * dt;
    it.rot += dt * (it.kind === "ball" ? 1.6 : 0.4);
    it.x = clamp(it.x, it.r * 1.7 + 6, viewW - it.r * 1.7 - 6);
    if (it.gone) {
      it.pop += dt;
      continue;
    }
    if (State.mode !== "play") continue;
    const dx = it.x - pcx,
      dy = it.y - pcy;
    const d = Math.hypot(dx, dy * 0.9);
    if (it.kind === "letter" || it.kind === "color") {
      if (d < it.r * 1.25 + 44 * s) learningCollect(it);
    } else if (!it.silly) {
      if (d < it.r * 1.25 + 44 * s) collect(it);
    } else if (it.bumpCool <= 0 && bounceT <= 0.25) {
      if (d < it.r * 0.62 + 22 * s) bump(it);
    }
  }
  // missed items vanish once they slip past the pup, so no faint outline lingers beside it
  const missY = playerRect().y + 22 * s;
  items = items.filter(
    (it) =>
      (it.decor || it.y < (it.silly ? groundY() - it.r * 1.2 : Math.min(missY, groundY() - it.r * 1.2))) &&
      it.y < viewH + 80 &&
      !(it.gone && it.pop > 0.3),
  );
}

function updateEffects(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.grav == null ? 160 : p.grav) * dt;
    p.life -= dt;
    p.rot += p.vr * dt;
  }
  particles = particles.filter((p) => p.life > 0);
  for (const c of confetti) {
    c.x += c.vx * dt + Math.sin(time * 3 + c.rot) * 20 * dt;
    c.y += c.vy * dt;
    c.rot += c.vr * dt;
    c.life -= dt * 0.35;
  }
  confetti = confetti.filter((c) => c.life > 0 && c.y < viewH + 30);
  for (const f of floaters) {
    f.y -= 40 * dt;
    f.life -= dt;
  }
  floaters = floaters.filter((f) => f.life > 0);
  for (const r of ripples) r.life -= dt;
  ripples = ripples.filter((r) => r.life > 0);
  if (banner.life > 0) banner.life -= dt;
  if (badgePop.life > 0) badgePop.life -= dt;
  if (State.mode === "celebrate") {
    celebT += dt;
    fireworkIn -= dt;
    if (fireworkIn <= 0) {
      launchFirework();
      fireworkIn = 0.55 + Math.random() * 0.5;
    }
    if (Math.random() < dt * 1.2) confettiBurst(12);
  }
}

function update(dt) {
  time += dt;
  if (State.mode === "play") {
    updatePlayer(dt);
    if (State.game === "classic") updateSpawns(dt);
    else updateLearningSpawns(dt);
  } else if (State.mode === "title") {
    playerX += (viewW / 2 - playerX) * Math.min(1, dt * 2);
  }
  updateItems(dt);
  updateEffects(dt);
}

// ---------------------------------------------------------------- playful learning modes
const NAME_LETTERS = "CHRISTOPHER".split("");
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LETTER_COLORS = [
  "#e63946",
  "#f28a1e",
  "#e0a800",
  "#2e9e44",
  "#1d6fe0",
  "#8e44d6",
  "#e0457b",
  "#0f8b8d",
];
const COLORS = {
  red: { name: "RED", hex: "#e8232f", dark: "#8f0f18", word: "#ffffff" },
  blue: { name: "BLUE", hex: "#1f6fe5", dark: "#0d3f8f", word: "#ffffff" },
  yellow: { name: "YELLOW", hex: "#ffd21f", dark: "#b8860b", word: "#5a3b00" },
  green: { name: "GREEN", hex: "#2faa3f", dark: "#176b24", word: "#ffffff" },
  purple: { name: "PURPLE", hex: "#8e44d6", dark: "#55228a", word: "#ffffff" },
  orange: { name: "ORANGE", hex: "#ff8a1f", dark: "#b8540a", word: "#ffffff" },
};
const COLOR_KEYS = Object.keys(COLORS);
const COLOR_GOAL = 5;
const COUNT_LOWER = ["", "One", "Two", "Three", "Four", "Five"];
const MODES = {
  classic: { name: "Classic", says: "Classic rescue! Catch ten treats!" },
  spell: { name: "Spell Name", says: "Spell your name, " + NAME + "!" },
  color: { name: "Color Match", says: "Color match! Find the colors!" },
};
const Learn = { spellIdx: 0, color: "blue", colorCount: 0, rounds: 0, wrongNudges: 0, lastWrongAt: 0 };

function letterColor(ch) {
  return LETTER_COLORS[ALPHABET.indexOf(ch) % LETTER_COLORS.length];
}

// big colorful letter bubble
function drawLetterBubble(g, r, ch, opts) {
  opts = opts || {};
  const col = opts.color || letterColor(ch);
  g.save();
  g.fillStyle = "#ffffff";
  g.strokeStyle = col;
  g.lineWidth = Math.max(4, r * 0.17);
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = "#0d3b66";
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(0, 0, r + g.lineWidth * 0.2 + Math.max(4, r * 0.17) / 2, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.beginPath();
  g.ellipse(-r * 0.38, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = col;
  g.font = "900 " + Math.round(r * 1.25) + "px " + FONT;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(ch, 0, r * 0.06);
  g.restore();
}

function drawColorShape(g, r, colorKey, shape) {
  const c = COLORS[colorKey];
  g.save();
  g.lineJoin = "round";
  if (shape === "bone") {
    g.rotate(-0.3);
    drawBoneShape(g, r * 2.2, r * 0.95, c.hex, c.dark);
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.beginPath();
    g.arc(-r * 0.45, -r * 0.12, r * 0.13, 0, Math.PI * 2);
    g.fill();
  } else if (shape === "treat") {
    g.rotate(-0.3);
    drawBoneShape(g, r * 2.1, r * 0.9, c.hex, c.dark);
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.beginPath();
    g.arc(-r * 0.4, -r * 0.12, r * 0.12, 0, Math.PI * 2);
    g.fill();
  } else if (shape === "circle") {
    g.fillStyle = c.hex;
    g.strokeStyle = c.dark;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.beginPath();
    g.ellipse(-r * 0.35, -r * 0.4, r * 0.25, r * 0.13, -0.6, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = c.hex;
    g.strokeStyle = c.dark;
    g.lineWidth = 3;
    starPath(g, 0, 0, r * 1.15, 5, 0.5);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.45)";
    starPath(g, 0, -r * 0.04, r * 0.62, 5, 0.5);
    g.fill();
  }
  g.restore();
}

// ---- spawning for learning modes
function learningSpawn() {
  if (State.game === "spell") {
    const target = NAME_LETTERS[Math.min(Learn.spellIdx, NAME_LETTERS.length - 1)];
    const targetVisible = items.some(
      (i) => i.kind === "letter" && !i.gone && i.letter === target && i.y < groundY() - 60,
    );
    let ch;
    if (!targetVisible || Math.random() < 0.55) ch = target;
    else {
      const others = ALPHABET.filter((l) => l !== target);
      ch = pick(others);
    }
    spawnItem({ kind: "letter", letter: ch });
    // occasional gentle silly obstacle
    if (Math.random() < 0.12 && items.filter((i) => i.silly && !i.gone).length < 1)
      spawnItem({ silly: true });
  } else if (State.game === "color") {
    const targetVisible = items.some(
      (i) => i.kind === "color" && !i.gone && i.color === Learn.color && i.y < groundY() - 60,
    );
    let col;
    if (!targetVisible || Math.random() < 0.55) col = Learn.color;
    else col = pick(COLOR_KEYS.filter((k) => k !== Learn.color));
    spawnItem({ kind: "color", color: col, shape: pick(["star", "bone", "treat", "star"]) });
    if (Math.random() < 0.1 && items.filter((i) => i.silly && !i.gone).length < 1) spawnItem({ silly: true });
  }
}

function updateLearningSpawns(dt) {
  spawnIn -= dt;
  if (spawnIn <= 0) {
    spawnIn = 1.25 + Math.random() * 0.5;
    learningSpawn();
  }
}

// ---- HUD for learning modes
const letterSlots = [];
function buildLearningHud() {
  const cg = $("color-goal");
  if (!cg) return;
}
function buildLetterSlots() {
  progressEl.innerHTML = "";
  letterSlots.length = 0;
  progressEl.classList.add("letters");
  for (let i = 0; i < NAME_LETTERS.length; i++) {
    const c = document.createElement("canvas");
    c.className = "slot";
    c.width = 64;
    c.height = 76;
    progressEl.appendChild(c);
    letterSlots.push(c);
  }
}
function drawLetterSlot(c, idx) {
  const g = c.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 64, 76);
  g.setTransform(2, 0, 0, 2, 0, 0);
  const ch = NAME_LETTERS[idx];
  const lit = idx < Learn.spellIdx;
  const next = idx === Learn.spellIdx && Learn.spellIdx < NAME_LETTERS.length;
  g.lineJoin = "round";
  if (lit) {
    const grad = g.createLinearGradient(0, 0, 32, 38);
    const rc = letterColor(ch);
    grad.addColorStop(0, "#ffe680");
    grad.addColorStop(0.5, "#ffd23b");
    grad.addColorStop(1, rc);
    g.fillStyle = grad;
    g.strokeStyle = "#0d3b66";
    g.lineWidth = 2.5;
    g.beginPath();
    g.roundRect(2, 2, 28, 34, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    g.font = "900 24px " + FONT;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 4;
    g.strokeStyle = "#0d3b66";
    g.strokeText(ch, 16, 20);
    g.fillText(ch, 16, 20);
  } else {
    g.fillStyle = next ? "#fff7d6" : "#eef2f6";
    g.strokeStyle = next ? "#f28a1e" : "#9fb3c8";
    g.lineWidth = next ? 3.5 : 2;
    if (!next) g.setLineDash([3, 3]);
    g.beginPath();
    g.roundRect(2, 2, 28, 34, 7);
    g.fill();
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = next ? letterColor(ch) : "#8a9bb0";
    g.font = "900 23px " + FONT;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, 16, 20);
  }
}
const colorSlotCanvases = [];
function buildColorSlots() {
  const wrap = $("color-slots");
  wrap.innerHTML = "";
  colorSlotCanvases.length = 0;
  for (let i = 0; i < COLOR_GOAL; i++) {
    const c = document.createElement("canvas");
    c.className = "slot";
    c.width = 64;
    c.height = 64;
    wrap.appendChild(c);
    colorSlotCanvases.push(c);
  }
}
function drawColorSlot(c, lit) {
  const g = c.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 32, 32);
  g.translate(16, 16);
  if (lit) drawColorShape(g, 13, Learn.color, "star");
  else {
    const col = COLORS[Learn.color];
    g.fillStyle = "#f4f6f9";
    g.strokeStyle = col.hex;
    g.lineWidth = 2.5;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.arc(0, 0, 12, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.setLineDash([]);
  }
}
function drawColorTargetIcon() {
  const c = $("color-target");
  if (!c) return;
  const g = c.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 48, 48);
  g.save();
  g.translate(24, 24);
  const col = COLORS[Learn.color];
  const pulse = 1 + Math.sin(time * 4) * 0.05;
  g.scale(pulse, pulse);
  drawColorShape(g, 19, Learn.color, "circle");
  g.fillStyle = col.word;
  g.font = "900 11px " + FONT;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(col.name, 0, 1);
  g.restore();
}

let lastLearnKey = "";
function syncLearningHud() {
  const game = State.game;
  const classic = game === "classic";
  progressEl.hidden = game === "color";
  $("color-goal").hidden = game !== "color";
  endlessBtn.hidden = !classic;
  if (classic) {
    progressEl.classList.remove("letters");
    return;
  }
  if (game === "spell") {
    if (letterSlots.length !== NAME_LETTERS.length || progressEl.children.length !== NAME_LETTERS.length)
      buildLetterSlots();
    for (let i = 0; i < letterSlots.length; i++) {
      const was = letterSlots[i].dataset.lit === "1";
      const lit = i < Learn.spellIdx;
      drawLetterSlot(letterSlots[i], i);
      letterSlots[i].dataset.lit = lit ? "1" : "0";
      letterSlots[i].classList.toggle("next", i === Learn.spellIdx && Learn.spellIdx < NAME_LETTERS.length);
      if (lit && !was) {
        letterSlots[i].classList.remove("lit");
        void letterSlots[i].offsetWidth;
        letterSlots[i].classList.add("lit");
      }
    }
    const nxt = NAME_LETTERS[Math.min(Learn.spellIdx, NAME_LETTERS.length - 1)];
    setText(
      progressLabelEl,
      Learn.spellIdx >= NAME_LETTERS.length
        ? "You spelled " + NAME.toUpperCase() + "!"
        : "Spell " + NAME.toUpperCase() + "! Find " + nxt + "!",
    );
    setText(missionEl, "SPELL NAME");
  } else if (game === "color") {
    if (colorSlotCanvases.length !== COLOR_GOAL) buildColorSlots();
    for (let i = 0; i < colorSlotCanvases.length; i++) {
      const lit = i < Learn.colorCount;
      const was = colorSlotCanvases[i].dataset.lit === "1";
      drawColorSlot(colorSlotCanvases[i], lit);
      colorSlotCanvases[i].dataset.lit = lit ? "1" : "0";
      if (lit && !was) {
        colorSlotCanvases[i].classList.remove("lit");
        void colorSlotCanvases[i].offsetWidth;
        colorSlotCanvases[i].classList.add("lit");
      }
    }
    drawColorTargetIcon();
    setText($("color-word"), "Catch " + COLOR_GOAL + " " + COLORS[Learn.color].name + "!");
    $("color-word").style.color = COLORS[Learn.color].dark;
    setText(progressLabelEl, "");
    setText(missionEl, "COLOR MATCH");
  }
}

// ---- mode selection on title
function renderModeIcons() {
  for (const b of document.querySelectorAll("#modes .mode")) {
    const c = b.querySelector("canvas");
    const g = c.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 60, 45);
    g.save();
    g.translate(30, 23);
    if (b.dataset.game === "classic") {
      drawGoldenBone(g, 15);
    } else if (b.dataset.game === "spell") {
      g.save();
      g.translate(-17, 1);
      drawLetterBubble(g, 12, "C");
      g.restore();
      g.save();
      g.translate(0, -2);
      drawLetterBubble(g, 13, "H");
      g.restore();
      g.save();
      g.translate(17, 1);
      drawLetterBubble(g, 12, "R");
      g.restore();
    } else {
      g.save();
      g.translate(-16, 3);
      drawColorShape(g, 11, "red", "star");
      g.restore();
      g.save();
      g.translate(0, -4);
      drawColorShape(g, 13, "blue", "star");
      g.restore();
      g.save();
      g.translate(16, 3);
      drawColorShape(g, 11, "yellow", "star");
      g.restore();
    }
    g.restore();
    b.addEventListener("click", () => chooseGame(b.dataset.game, true));
  }
}
function chooseGame(game, announce) {
  if (!MODES[game]) game = "classic";
  State.game = game;
  persist();
  for (const b of document.querySelectorAll("#modes .mode"))
    b.setAttribute("aria-checked", b.dataset.game === game ? "true" : "false");
  endlessBtn.hidden = game !== "classic";
  if (announce) {
    ensureAudio();
    sfxPup(game === "spell" ? "skye" : game === "color" ? "zuma" : "chase");
    speak(MODES[game].says);
  }
}

// ---- start
function startLearning() {
  items = [];
  particles = [];
  ripples = [];
  floaters = [];
  spawnIn = 0.4;
  finishing = false;
  badgePop.life = 0;
  playerX = viewW / 2;
  targetX = null;
  bounceT = 0;
  giggleT = 0;
  if (State.game === "spell") {
    Learn.spellIdx = 0;
    setMode("play");
    sfxStart();
    showBanner("SPELL YOUR NAME!", NAME.toUpperCase(), 2.2);
    setTimeout(() => speak("Spell your name, " + NAME + "! Find C!"), 400);
    spawnItem({ kind: "letter", letter: "C", y: spawnY() + 40, x: viewW * 0.35 });
    spawnItem({ kind: "letter", letter: pick(["A", "M", "B", "L"]), y: spawnY() - 40, x: viewW * 0.7 });
  } else {
    // fresh color, different from the last one
    const prev = Learn.color;
    let next = pick(COLOR_KEYS);
    if (Learn.rounds > 0) {
      let tries = 0;
      while (next === prev && tries++ < 10) next = pick(COLOR_KEYS);
    }
    Learn.color = next;
    Learn.colorCount = 0;
    Learn.rounds += 1;
    setMode("play");
    sfxStart();
    showBanner("CATCH " + COLOR_GOAL + " " + COLORS[next].name + "!", "", 2.2);
    setTimeout(() => speak("Catch " + COLORS[next].name.toLowerCase() + "!"), 400);
    spawnItem({ kind: "color", color: next, shape: "star", y: spawnY() + 40, x: viewW * 0.35 });
    spawnItem({
      kind: "color",
      color: pick(COLOR_KEYS.filter((k) => k !== next)),
      shape: "bone",
      y: spawnY() - 40,
      x: viewW * 0.7,
    });
  }
  lastHudKey = "";
  syncHud();
}

// ---- wrong catches: gentle nudge, never punishing
function gentleNudge(it, said, promptText) {
  it.bumpCool = 1.4;
  it.vy = -70;
  it.vx = (playerX < it.x ? 1 : -1) * 50;
  bounceT = 0.45;
  tone(520, 0, 0.18, 0.1, "sine", 380);
  tone(660, 0.16, 0.16, 0.08, "sine");
  floatersPush(it.x, it.y - it.r - 8, said, "#fff", 22);
  const now = performance.now();
  if (now - Learn.lastWrongAt > 1400) {
    Learn.lastWrongAt = now;
    speak(promptText);
  }
  Learn.wrongNudges += 1;
}

function learningCollect(it) {
  if (finishing) {
    it.gone = true;
    return;
  }
  if (it.kind === "letter") {
    const target = NAME_LETTERS[Learn.spellIdx];
    if (it.letter !== target) {
      if (it.bumpCool > 0) return;
      gentleNudge(it, it.letter + "!", "That's " + it.letter + "! Look for " + target + "!");
      return;
    }
    it.gone = true;
    Learn.spellIdx += 1;
    hopT = 0.35;
    const k = Learn.spellIdx;
    [523, 659, 784, 988]
      .slice(0, Math.min(4, 1 + (k % 4)))
      .forEach((f, i) => tone(f * (1 + Math.floor(k / 4) * 0.12), i * 0.06, 0.16, 0.12, "triangle"));
    burst(it.x, it.y, [letterColor(it.letter), "#ffd93b", "#ffffff", "#ff9ecb"], 16, { speed: 150 });
    confettiBurst(10);
    floatersPush(it.x, it.y - 10, it.letter + "!", "#fff", 30);
    speak(it.letter + "!");
    lastHudKey = "";
    syncHud();
    if (Learn.spellIdx >= NAME_LETTERS.length) {
      finishing = true;
      State.badges += 1;
      persist();
      setTimeout(() => learningComplete("spell"), 800);
    } else {
      const nxt = NAME_LETTERS[Learn.spellIdx];
      setTimeout(() => speak("Find " + nxt + "!", { queue: true }), 30);
    }
    return;
  }
  if (it.kind === "color") {
    if (it.color !== Learn.color) {
      if (it.bumpCool > 0) return;
      gentleNudge(
        it,
        COLORS[it.color].name + "!",
        "That's " +
          COLORS[it.color].name.toLowerCase() +
          "! Find " +
          COLORS[Learn.color].name.toLowerCase() +
          "!",
      );
      return;
    }
    it.gone = true;
    Learn.colorCount += 1;
    hopT = 0.35;
    const n = Learn.colorCount;
    sfxCatch(n);
    const col = COLORS[Learn.color];
    burst(it.x, it.y, [col.hex, "#ffffff", col.dark, "#ffd93b"], 16, { speed: 150 });
    for (let i = 0; i < 8; i++)
      confetti.push({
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
    floatersPush(it.x, it.y - 10, col.name + "!", "#fff", 26);
    const cname = col.name.toLowerCase();
    if (n >= COLOR_GOAL) {
      finishing = true;
      State.badges += 1;
      persist();
      speak("Five " + cname + "!");
      setTimeout(() => learningComplete("color"), 800);
    } else {
      speak(COUNT_LOWER[n] + " " + cname + "!");
    }
    lastHudKey = "";
    syncHud();
  }
}

function learningComplete(game) {
  if (State.mode !== "play") return;
  setMode("celebrate");
  celebT = 0;
  fireworkIn = 0.2;
  confettiBurst(140);
  sfxFanfare();
  lastHudKey = "";
  syncHud();
  if (game === "spell") {
    setText($("done-title"), "You spelled your name, " + NAME + "!");
    setText($("trophy-line"), "C-H-R-I-S-T-O-P-H-E-R!");
    setText(
      $("done-sub"),
      "Super spelling, " + NAME + "! You earned a special PAW Badge! 🏅 " + State.badges,
    );
    setTimeout(() => speak("C! H! R! I! S! T! O! P! H! E! R! You spelled your name, " + NAME + "!"), 900);
  } else {
    const cname = COLORS[Learn.color].name.toLowerCase();
    setText($("done-title"), "Super job, " + NAME + "!");
    setText($("trophy-line"), "You found all the " + cname + "!");
    setText(
      $("done-sub"),
      NAME + " earned a PAW Badge! 🏅 " + State.badges + " · Play again for a new color!",
    );
    setTimeout(() => speak("Super job, " + NAME + "! You found all the " + cname + "!"), 900);
  }
  drawTrophy();
  items = [];
}

// ---------------------------------------------------------------- pup selector
function renderPupChoices() {
  pupsEl.innerHTML = "";
  for (const p of PUPS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pup";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", p.id === State.pup ? "true" : "false");
    b.setAttribute("aria-label", p.name);
    b.style.setProperty("--pc", lighten(p.suit));
    b.dataset.pup = p.id;
    const c = document.createElement("canvas");
    c.width = 180;
    c.height = 172;
    const g = c.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    drawPup(g, 45, 82, p, { scale: 0.86, time: 0.3 });
    const nm = document.createElement("span");
    nm.className = "nm";
    nm.textContent = p.name;
    b.appendChild(c);
    b.appendChild(nm);
    b.addEventListener("click", () => choosePup(p.id, true));
    pupsEl.appendChild(b);
  }
  updatePupChoices();
}
function choosePup(id, announce) {
  State.pup = id;
  persist();
  ensureAudio();
  updatePupChoices();
  if (announce) {
    const p = pupById(id);
    sfxPup(id);
    setTimeout(sfxBark, 420);
    speak(p.says);
    setText(pupSaysEl, p.says);
  }
}
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  r = Math.round(r + (255 - r) * 0.55);
  g = Math.round(g + (255 - g) * 0.55);
  b = Math.round(b + (255 - b) * 0.55);
  return "rgb(" + r + "," + g + "," + b + ")";
}
function updatePupChoices() {
  for (const b of pupsEl.querySelectorAll(".pup"))
    b.setAttribute("aria-checked", b.dataset.pup === State.pup ? "true" : "false");
  setText(pupSaysEl, pupById(State.pup).says);
}

function renderIconRows() {
  const mk = (parent, label, painter) => {
    const d = document.createElement("div");
    d.className = "it";
    const c = document.createElement("canvas");
    c.width = 120;
    c.height = 120;
    const g = c.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.translate(30, 30);
    painter(g);
    d.appendChild(c);
    if (label) {
      const s = document.createElement("span");
      s.className = "lbl";
      s.textContent = label;
      d.appendChild(s);
    }
    parent.appendChild(d);
  };
  const a = $("catch-icons");
  mk(a, "BONE", (g) => drawGoldenBone(g, 22));
  mk(a, "TREAT", (g) => drawTreatBone(g, 22));
  mk(a, "PUP", (g) => drawPupFace(g, 22, pupById("marshall")));
  mk(a, "STAR", (g) => drawGoldenStar(g, 21, 0));
  const b = $("silly-icons");
  mk(b, "silly kittens", (g) => drawKitten(g, 24));
  mk(b, "muddy puddles", (g) => drawPuddle(g, 22));
  mk(b, "beach balls", (g) => drawBeachBall(g, 22, 0.3));
  mk(b, "Chickaletta", (g) => drawChickaletta(g, 24));
}

// ---------------------------------------------------------------- input
const MOVE = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
function bindPad(id, side) {
  const btn = $(id);
  const down = (e) => {
    e.preventDefault();
    pad[side] = true;
    targetX = null;
    try {
      btn.setPointerCapture(e.pointerId);
    } catch (err) {}
  };
  const up = () => {
    pad[side] = false;
  };
  btn.addEventListener("pointerdown", down);
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointercancel", up);
  btn.addEventListener("lostpointercapture", up);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}
const isUi = (el) => !!(el && el.closest && el.closest("button, #overlay, #hud, #pads"));

function bindInput() {
  window.addEventListener("keydown", (e) => {
    if (MOVE[e.code]) {
      if (State.mode === "play") {
        keys[MOVE[e.code]] = true;
        e.preventDefault();
      }
      return;
    }
    if (e.code === "KeyM") toggleMute();
    if (
      (e.code === "Enter" || e.code === "Space") &&
      State.mode === "title" &&
      !(e.target && e.target.closest && e.target.closest("button"))
    ) {
      e.preventDefault();
      startMission();
    }
    if (
      (e.code === "Enter" || e.code === "Space") &&
      State.mode === "celebrate" &&
      !(e.target && e.target.closest && e.target.closest("button"))
    ) {
      e.preventDefault();
      startMission(State.mission + 1);
    }
    if (e.code === "Escape" && State.mode !== "title") goTitle();
  });
  window.addEventListener("keyup", (e) => {
    if (MOVE[e.code]) keys[MOVE[e.code]] = false;
  });

  // Tap anywhere to send the pup there; drag to steer.
  window.addEventListener("pointerdown", (e) => {
    ensureAudio();
    if (State.mode !== "play" || isUi(e.target)) return;
    pointerActive = true;
    pointerId = e.pointerId;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    pointerMoved = false;
    pointerDownAt = performance.now();
    if (e.pointerType === "mouse") {
      targetX = e.clientX;
      ripples.push({ x: e.clientX, y: e.clientY, life: 0.5, kind: "tap" });
    }
  });
  window.addEventListener("pointermove", (e) => {
    if (State.mode !== "play") return;
    if (pointerActive && e.pointerId === pointerId) {
      if (Math.hypot(e.clientX - pointerStartX, e.clientY - pointerStartY) > 10) pointerMoved = true;
      if (pointerMoved || e.pointerType === "mouse") targetX = e.clientX;
    } else if (e.pointerType === "mouse" && !isUi(e.target)) {
      targetX = e.clientX; // desktop: the pup follows the mouse
    }
  });
  const endPointer = (e) => {
    if (!pointerActive || e.pointerId !== pointerId) return;
    pointerActive = false;
    if (State.mode !== "play") return;
    if (e.type !== "pointercancel") {
      targetX = e.clientX;
      ripples.push({ x: e.clientX, y: Math.min(e.clientY, groundY() - 10), life: 0.5, kind: "tap" });
    }
  };
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);

  bindPad("pad-left", "left");
  bindPad("pad-right", "right");
  sfxBtn.addEventListener("click", toggleMute);
  $("btn-sfx-title").addEventListener("click", toggleMute);
  const setDesk = () => document.body.classList.toggle("desktop-fine", window.innerWidth >= 900 && !coarse());
  window.addEventListener("resize", () => setTimeout(setDesk, 0));
  setTimeout(setDesk, 0);
  homeBtn.addEventListener("click", () => {
    sfxClick();
    goTitle();
  });
  $("btn-start").addEventListener("click", () => {
    ensureAudio();
    startMission(State.mission);
  });
  $("btn-again").addEventListener("click", () => {
    ensureAudio();
    stopSpeaking();
    startMission(State.mission + 1);
  });
  $("btn-change").addEventListener("click", () => {
    stopSpeaking();
    if (State.game === "classic") State.mission += 1;
    persist();
    goTitle();
  });
  endlessBtn.addEventListener("click", toggleEndless);
  window.addEventListener("pointerdown", () => ensureAudio(), { once: false });
  window.addEventListener(
    "touchmove",
    (e) => {
      if (State.mode === "play") e.preventDefault();
    },
    { passive: false },
  );
  window.addEventListener("blur", () => {
    keys.left = keys.right = pad.left = pad.right = false;
    pointerActive = false;
  });
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 150));
  window.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("gesturestart", (e) => e.preventDefault());
}

// ---------------------------------------------------------------- boot
function boot() {
  const save = loadSave();
  State.muted = save.muted;
  State.pup = save.pup;
  State.endless = save.endless;
  State.badges = save.badges;
  State.mission = save.mission;
  State.game = save.game;
  endlessBtn.setAttribute("aria-pressed", State.endless ? "true" : "false");
  setText(endlessLabel, "Endless Play: " + (State.endless ? "ON" : "OFF"));
  initVoice();
  playerX = window.innerWidth / 2;
  buildProgress();
  renderPupChoices();
  renderIconRows();
  renderModeIcons();
  chooseGame(State.game, false);
  bindInput();
  resize();
  setMode("title");
  spawnDecor();
  requestAnimationFrame(frame);
}
boot();

// Debug/testing hook
window.__chris = {
  state: State,
  items: () =>
    items.map((i) => ({
      kind: i.kind,
      silly: i.silly,
      x: Math.round(i.x),
      y: Math.round(i.y),
      gone: i.gone,
      letter: i.letter,
      color: i.color,
      decor: i.decor,
    })),
  learn: () => ({
    spellIdx: Learn.spellIdx,
    color: Learn.color,
    colorCount: Learn.colorCount,
    wrongNudges: Learn.wrongNudges,
  }),
  pupTop: () => playerRect().y,
  player: () => ({ x: Math.round(playerX), targetX }),
  start: startMission,
  title: goTitle,
  setPup: (id) => choosePup(id, true),
  forceCatch: () => {
    const it = items.find((i) => !i.silly && !i.gone && !i.decor);
    if (it) collect(it);
  },
  spawn: (o) => spawnItem(o),
};
