/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolBuzzwordDodge = window.PawPatrolBuzzwordDodge || {};
"use strict";

// =====================================================================
// game.js - Spawning, game modes, update loop, pup selector, input and startup.
// =====================================================================

// ---------------------------------------------------------------- spawning
function nextPhrase() {
  if (!phraseQueue.length) phraseQueue = shuffle(BUZZWORDS);
  return phraseQueue.pop();
}

function overlapsAny(x, y, w, h, padY) {
  for (const o of hazards)
    if (y < o.y + o.h + padY && y + h > o.y - padY && x < o.x + o.w + 18 && x + w > o.x - 18) return true;
  for (const o of pickups)
    if (y < o.y + o.r + 30 && y + h > o.y - o.r - 30 && x < o.x + o.r + 10 && x + w > o.x - o.r - 10)
      return true;
  return false;
}

function spawnHazard(opts) {
  const o = opts || {};
  const h = {
    text: o.text || nextPhrase(),
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    vyScale: 0.88 + Math.random() * 0.24,
    color: PLAQUE_COLORS[Math.floor(Math.random() * PLAQUE_COLORS.length)],
    rot: (Math.random() - 0.5) * 0.08,
    sway: Math.random() * 6,
    passed: false,
    killer: false,
    decor: !!o.decor,
  };
  layoutPlaque(h);
  const maxX = Math.max(4, viewW - h.w - 4);
  h.x = o.xFrac != null ? Math.round(4 + o.xFrac * (maxX - 4)) : Math.round(4 + Math.random() * (maxX - 4));
  h.y = o.y != null ? o.y : launcherY() + 64 * (viewW < 520 ? 0.8 : 1) + 6;
  if (!o.force) {
    let tries = 0;
    while (tries < 8 && overlapsAny(h.x, h.y, h.w, h.h, 120)) {
      h.x = Math.round(4 + Math.random() * (maxX - 4));
      tries++;
    }
    if (overlapsAny(h.x, h.y, h.w, h.h, 120)) return null;
  }
  hazards.push(h);
  return h;
}

function pickPickupType() {
  const total = Object.values(PICKUPS).reduce((a, p) => a + p.weight, 0);
  let r = Math.random() * total;
  for (const k of Object.keys(PICKUPS)) {
    r -= PICKUPS[k].weight;
    if (r <= 0) return k;
  }
  return "treat";
}

function spawnPickup(opts) {
  const o = opts || {};
  const type = o.type || pickPickupType();
  const r = PICKUPS[type].r;
  const p = {
    type,
    r,
    x: 0,
    y: 0,
    vyScale: 0.62 + Math.random() * 0.14,
    phase: Math.random() * 6,
    decor: !!o.decor,
  };
  p.x = o.xFrac != null ? 20 + o.xFrac * (viewW - 40) : 20 + Math.random() * (viewW - 40);
  p.y = o.y != null ? o.y : launcherY() + 64 * (viewW < 520 ? 0.8 : 1) - 10;
  if (!o.force) {
    let tries = 0;
    while (tries < 6 && overlapsAny(p.x - r, p.y - r, r * 2, r * 2, 60)) {
      p.x = 20 + Math.random() * (viewW - 40);
      tries++;
    }
  }
  pickups.push(p);
  return p;
}

function fallSpeed() {
  return Math.min(330, 105 + State.elapsed * 2.3);
}

function seedOpening() {
  const top = launcherY() + 70;
  spawnHazard({ y: top, xFrac: 0.05, force: true });
  spawnHazard({ y: top - 190, xFrac: 0.6, force: true });
  spawnPickup({ y: top + 90, xFrac: 0.42, type: "treat", force: true });
}

// ---------------------------------------------------------------- modes
function syncHud() {
  setText(scoreEl, "SCORE " + fmt(State.score));
  setText(hiEl, "BEST " + fmt(State.best));
  setText(titleHiEl, "BEST " + fmt(State.best));
  setText(pauseScoreEl, "SCORE " + fmt(State.score) + "   ·   BEST " + fmt(State.best));
  setText(sfxBtn, State.muted ? "🔇 MUTED" : "🔊 SOUND");
  sfxBtn.setAttribute("aria-pressed", State.muted ? "true" : "false");
  sfxBtn.classList.toggle("muted", State.muted);
  setText(pauseBtn, State.mode === "pause" ? "▶ RESUME" : "⏸ PAUSE");
  pauseBtn.hidden = !(State.mode === "play" || State.mode === "pause");
  restartBtn.hidden = State.mode === "title";
  pads.hidden = !(State.mode === "play" && coarse());
  const showCombo = State.mode === "play" && State.combo >= 2;
  comboEl.hidden = !showCombo;
  if (showCombo) setText(comboEl, "COMBO x" + State.combo);
  let html = "";
  if (State.mode === "play" || State.mode === "pause") {
    if (State.shield) html += '<span class="pill pw shield">🛡️ SHIELD</span>';
    if (State.magnet > 0) html += '<span class="pill pw magnet">🧲 ' + Math.ceil(State.magnet) + "s</span>";
    if (State.slow > 0) html += '<span class="pill pw slow">⏳ ' + Math.ceil(State.slow) + "s</span>";
  }
  if (powersEl.innerHTML !== html) powersEl.innerHTML = html;
}

function setMode(mode) {
  State.mode = mode;
  keys.left = keys.right = pad.left = pad.right = false;
  dragging = false;
  if (mode === "over") fillOver();
  overlay.hidden = mode === "play";
  overlay.classList.toggle("title-mode", mode === "title");
  panelTitle.hidden = mode !== "title";
  panelPause.hidden = mode !== "pause";
  panelOver.hidden = mode !== "over";
  syncHud();
}

function startRun() {
  hazards = [];
  pickups = [];
  particles = [];
  floaters = [];
  trail = [];
  Object.assign(State, {
    score: 0,
    elapsed: 0,
    collected: 0,
    combo: 0,
    bestCombo: 0,
    comboTimer: 0,
    shield: false,
    magnet: 0,
    slow: 0,
    invuln: 0,
    killer: "",
    newBest: false,
    dodged: 0,
  });
  spawnIn = 0.9;
  pickupIn = 1.4;
  botMood = 0;
  playerX = viewW / 2;
  playerVX = 0;
  shake = 0;
  flash = 0;
  seedOpening();
  setMode("play");
  showBanner("PAW Patrol is on a roll!", pupById(State.pup).name + " is on the case!", 1.6);
  sfxStart();
}

function toggleMute() {
  State.muted = !State.muted;
  persist();
  syncHud();
  if (!State.muted) {
    ensureAudio();
    sfxClick();
  }
}
function togglePause() {
  if (State.mode === "play") {
    setMode("pause");
    sfxClick();
  } else if (State.mode === "pause") {
    setMode("play");
    sfxClick();
  }
}

function rankFor(score) {
  let r = RANKS[0];
  for (const x of RANKS) if (score >= x.min) r = x;
  return r;
}

function fillOver() {
  const pup = pupById(State.pup);
  $("over-kicker").textContent = State.newBest ? "🎉 New best score!" : "Rescue over";
  $("quip").textContent =
    State.score >= 1500
      ? OVER_QUIPS_GOOD[Math.floor(Math.random() * OVER_QUIPS_GOOD.length)]
      : OVER_QUIPS[Math.floor(Math.random() * OVER_QUIPS.length)];
  $("killed").textContent = pup.name + ' got bonked by "' + State.killer + '"';
  $("rank").textContent = "🏅 " + rankFor(State.score).title;
  $("final-score").textContent = "SCORE " + fmt(State.score);
  $("final-best").textContent = (State.newBest ? "NEW BEST " : "BEST ") + fmt(State.best);
  $("final-best").classList.toggle("blink", State.newBest);
  const secs = Math.floor(State.elapsed);
  $("final-meta").textContent =
    "Time " +
    Math.floor(secs / 60) +
    ":" +
    String(secs % 60).padStart(2, "0") +
    "  ·  Treats " +
    State.collected +
    "  ·  Best combo x" +
    Math.max(1, State.bestCombo) +
    "  ·  Dodged " +
    State.dodged;
  const c = $("over-pup");
  const g = c.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 80, 75);
  drawPup(g, 40, 72, pup, { scale: 0.8, sad: true, time: 0 });
}

// ---------------------------------------------------------------- update
function updatePlayer(dt) {
  const prev = playerX;
  const half = 34 * pupScale();
  if (dragging) {
    playerX += (dragOffset - playerX) * (1 - Math.exp(-16 * dt));
  } else {
    let dir = 0;
    if (keys.left || pad.left) dir -= 1;
    if (keys.right || pad.right) dir += 1;
    if (dir !== 0) playerVX = dir * 540;
    else playerVX *= Math.exp(-14 * dt);
    playerX += playerVX * dt;
  }
  playerX = clamp(playerX, half, viewW - half);
  playerVX = (playerX - prev) / Math.max(dt, 0.001);
  if (Math.abs(playerVX) > 30) facing = playerVX > 0 ? 1 : -1;
  // pup-colored paw trail while moving
  if (State.mode === "play" && Math.abs(playerVX) > 60) {
    if (
      !trail.length ||
      Math.abs(trail[trail.length - 1].x - playerX) > 26 ||
      time - trail[trail.length - 1].born > 0.25
    ) {
      trail.push({
        x: playerX - facing * 10,
        y: groundY() + 4 + (trail.length % 2 ? 5 : -3),
        born: time,
        color: pupById(State.pup).suit,
      });
      if (trail.length > 24) trail.shift();
    }
  }
}

function updateAttract(dt) {
  spawnIn -= dt;
  pickupIn -= dt;
  if (spawnIn <= 0 && hazards.length < 3) {
    spawnHazard({ decor: true });
    spawnIn = 1.6;
  }
  if (pickupIn <= 0 && pickups.length < 2) {
    spawnPickup({ decor: true });
    pickupIn = 3;
  }
  for (let i = hazards.length - 1; i >= 0; i--) {
    hazards[i].y += 55 * dt;
    if (hazards[i].y > viewH + 40) hazards.splice(i, 1);
  }
  for (let i = pickups.length - 1; i >= 0; i--) {
    pickups[i].y += 45 * dt;
    if (pickups[i].y > viewH + 40) pickups.splice(i, 1);
  }
}

function updateSpawns(dt) {
  spawnIn -= dt;
  pickupIn -= dt;
  const maxH = Math.min(7, 4 + Math.floor(State.elapsed / 25));
  if (spawnIn <= 0) {
    if (hazards.length < maxH) spawnHazard();
    const every = Math.max(0.55, 1.35 - State.elapsed * 0.011);
    spawnIn = hazards.length >= maxH ? 0.25 : every * (0.85 + Math.random() * 0.3);
  }
  if (pickupIn <= 0) {
    if (pickups.length < 3) spawnPickup();
    pickupIn = 2.6 + Math.random() * 1.8;
  }
}

function updateFalls(dt) {
  const slowF = State.slow > 0 ? 0.55 : 1;
  const speed = fallSpeed() * slowF;
  const pr = playerRect();
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    h.y += speed * h.vyScale * dt;
    if (!h.passed && !h.decor && h.y > pr.y + pr.h) {
      h.passed = true;
      State.dodged++;
      // near miss bonus
      const gap = Math.max(pr.x - (h.x + h.w), h.x - (pr.x + pr.w));
      if (gap >= 0 && gap < 26 && State.mode === "play") {
        State.score += 25;
        floater(playerX, pr.y - 10, "NEAR MISS +25", "#fff36b", 13);
        sfxNear();
      }
    }
    if (h.y > viewH + 40) hazards.splice(i, 1);
  }
  const pcx = playerX,
    pcy = pr.y + pr.h / 2;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.y += speed * p.vyScale * (State.slow > 0 ? 1.3 : 1) * dt;
    if (State.magnet > 0 && !p.decor && State.mode === "play") {
      const dx = pcx - p.x,
        dy = pcy - p.y,
        d = Math.hypot(dx, dy);
      if (d < 230 && d > 1) {
        p.x += (dx / d) * 320 * dt;
        p.y += (dy / d) * 320 * dt;
      }
    }
    if (p.y > viewH + 40) pickups.splice(i, 1);
  }
}

function updateEffects(dt) {
  if (shake > 0) shake = Math.max(0, shake - dt * 18);
  if (flash > 0) flash = Math.max(0, flash - dt);
  if (banner.life > 0) banner.life -= dt;
  if (botMood > 0) botMood -= dt;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += 420 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    floaters[i].y -= 40 * dt;
    floaters[i].life -= dt;
    if (floaters[i].life <= 0) floaters.splice(i, 1);
  }
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.x += c.vx * dt + Math.sin(time * 3 + i) * 0.6;
    c.y += c.vy * dt;
    c.rot += c.vr * dt;
    c.life -= dt;
    if (c.life <= 0 || c.y > viewH + 20) confetti.splice(i, 1);
  }
  for (let i = trail.length - 1; i >= 0; i--) if (time - trail[i].born > 1.4) trail.splice(i, 1);
}

function collect(i) {
  const p = pickups[i];
  pickups.splice(i, 1);
  const def = PICKUPS[p.type];
  State.collected++;
  State.combo = State.comboTimer > 0 ? State.combo + 1 : 1;
  State.comboTimer = 3.2;
  State.bestCombo = Math.max(State.bestCombo, State.combo);
  const mult = 1 + Math.floor(Math.max(0, State.combo - 1) / 2) * 0.5; // x1, x1.5, x2 ...
  const pts = Math.round(def.points * Math.min(3, mult));
  State.score += pts;
  const pup = pupById(State.pup);
  if (p.type === "treat") {
    sfxCollect(State.combo);
    burst(p.x, p.y, ["#d9a35f", "#f6e3bf", "#fff"], 10);
    floater(p.x, p.y - 10, "+" + pts, "#fff", 16);
  } else if (p.type === "bone") {
    sfxBone();
    burst(p.x, p.y, ["#ffd93b", "#fff3a8", "#fff"], 16, { kind: "star" });
    floater(p.x, p.y - 10, "GOLDEN BONE +" + pts, "#ffe066", 16);
  } else if (p.type === "badge") {
    sfxBone();
    burst(p.x, p.y, [pup.suit, "#ffd93b", "#fff"], 18, { kind: "paw" });
    floater(p.x, p.y - 10, "PAW BADGE +" + pts, "#9be7ff", 16);
  } else {
    sfxPower();
    if (p.type === "shield") {
      State.shield = true;
      floater(p.x, p.y - 10, "SHIELD UP!", "#9be7ff", 16);
    }
    if (p.type === "magnet") {
      State.magnet = 8;
      floater(p.x, p.y - 10, "TREAT MAGNET!", "#ff9ec4", 16);
    }
    if (p.type === "slow") {
      State.slow = 6;
      floater(p.x, p.y - 10, "SLOW-MO!", "#cbb8ff", 16);
    }
    burst(p.x, p.y, ["#ffffff", "#9be7ff", pup.suit], 16, { kind: "star" });
  }
  if (State.combo >= 3 && State.combo % 2 === 1) {
    floater(playerX, playerTop() - 16, "COMBO x" + State.combo + "!", "#ffd93b", 18);
  }
  if (State.combo === 5) showBanner("PAW Patrol is on a roll!", "Combo x5", 1.3);
  comboEl.classList.remove("pop");
  void comboEl.offsetWidth;
  comboEl.classList.add("pop");
  syncHud();
}

function die(h) {
  h.killer = true;
  State.killer = h.text;
  State.newBest = State.score > State.best;
  if (State.newBest) State.best = Math.floor(State.score);
  persist();
  flash = 0.45;
  flashColor = "#ff4d6d";
  shake = 10;
  botMood = 3;
  burst(playerX, groundY() - 40, ["#ffd93b", "#ff6b6b", "#ffffff"], 26);
  if (State.newBest) confettiBurst(90);
  sfxHit();
  setMode("over");
}

function checkCollisions() {
  const body = playerRect();
  const grab = { x: body.x - 8, y: body.y - 8, w: body.w + 16, h: body.h + 16 };
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    if (hits(grab, { x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 })) collect(i);
  }
  if (State.mode !== "play") return;
  const b = playerRect();
  for (const h of hazards) {
    const box = { x: h.x + 6, y: h.y + 6, w: Math.max(8, h.w - 12), h: Math.max(8, h.h - 12) };
    if (hits(b, box)) {
      if (State.invuln > 0) continue;
      if (State.shield) {
        State.shield = false;
        State.invuln = 1.2;
        h.broken = true;
        hazards.splice(hazards.indexOf(h), 1);
        burst(h.x + h.w / 2, h.y + h.h / 2, [h.color, "#fff", "#9be7ff"], 22);
        floater(playerX, b.y - 12, "SHIELD SAVED YOU!", "#9be7ff", 15);
        flash = 0.2;
        flashColor = "#9be7ff";
        sfxShieldPop();
        syncHud();
        return;
      }
      die(h);
      return;
    }
  }
}

function update(dt) {
  time += dt;
  if (State.mode === "title") {
    updateAttract(dt);
    updateEffects(dt);
    updatePlayer(dt * 0);
    return;
  }
  if (State.mode === "pause") return;
  if (State.mode === "over") {
    updateEffects(dt);
    return;
  }
  State.elapsed += dt;
  State.score += 10 * dt;
  if (State.comboTimer > 0) {
    State.comboTimer -= dt;
    if (State.comboTimer <= 0) State.combo = 0;
  }
  if (State.magnet > 0) State.magnet = Math.max(0, State.magnet - dt);
  if (State.slow > 0) State.slow = Math.max(0, State.slow - dt);
  if (State.invuln > 0) State.invuln = Math.max(0, State.invuln - dt);
  updatePlayer(dt);
  updateSpawns(dt);
  updateFalls(dt);
  updateEffects(dt);
  checkCollisions();
  syncHud();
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
    b.style.setProperty("--pc", p.suit === "#fbfbfb" ? "#ffd93b" : lighten(p.suit));
    b.dataset.pup = p.id;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    drawPup(g, 32, 61, p, { scale: 0.62, time: 0.3 });
    const nm = document.createElement("span");
    nm.className = "nm";
    nm.textContent = p.name;
    b.appendChild(c);
    b.appendChild(nm);
    b.addEventListener("click", () => {
      State.pup = p.id;
      persist();
      ensureAudio();
      sfxClick();
      updatePupChoices();
    });
    pupsEl.appendChild(b);
  }
  updatePupChoices();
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
  setText(pupRoleEl, pupById(State.pup).role);
}

// ---------------------------------------------------------------- input
const MOVE = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
function bindPad(id, side) {
  const btn = $(id);
  const down = (e) => {
    e.preventDefault();
    pad[side] = true;
    dragging = false;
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
}

function bindInput() {
  bindPad("pad-left", "left");
  bindPad("pad-right", "right");
  $("btn-start").addEventListener("click", startRun);
  $("btn-again").addEventListener("click", startRun);
  $("btn-pause-restart").addEventListener("click", startRun);
  restartBtn.addEventListener("click", startRun);
  $("btn-change").addEventListener("click", () => {
    hazards = [];
    pickups = [];
    setMode("title");
    sfxClick();
  });
  $("btn-resume").addEventListener("click", () => setMode("play"));
  pauseBtn.addEventListener("click", togglePause);
  sfxBtn.addEventListener("click", toggleMute);

  window.addEventListener("keydown", (e) => {
    if (MOVE[e.code]) {
      e.preventDefault();
      keys[MOVE[e.code]] = true;
      dragging = false;
      return;
    }
    if (e.repeat) return;
    if (e.code === "KeyP" || e.code === "Escape") {
      if (State.mode === "play" || State.mode === "pause") {
        e.preventDefault();
        togglePause();
      }
    } else if (e.code === "KeyM") toggleMute();
    else if (e.code === "KeyR") {
      if (State.mode !== "title") startRun();
    } else if (e.code === "Enter" || e.code === "Space") {
      if (e.target && e.target.tagName === "BUTTON" && e.code === "Space") return;
      e.preventDefault();
      if (State.mode === "title" || State.mode === "over") startRun();
      else if (State.mode === "pause") setMode("play");
    }
  });
  window.addEventListener("keyup", (e) => {
    if (MOVE[e.code]) keys[MOVE[e.code]] = false;
  });

  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, .panel")) return;
    ensureAudio();
    if (State.mode !== "play") return;
    dragging = true;
    dragId = e.pointerId;
    // keep the pup under the finger with its current offset, so it doesn't jump
    dragOffset = e.clientX;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== dragId) return;
    dragOffset = e.clientX;
  });
  const endDrag = (e) => {
    if (e.pointerId === dragId) dragging = false;
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  window.addEventListener(
    "touchmove",
    (e) => {
      if (State.mode === "play") e.preventDefault();
    },
    { passive: false },
  );
  window.addEventListener("blur", () => {
    keys.left = keys.right = pad.left = pad.right = false;
    dragging = false;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && State.mode === "play") setMode("pause");
  });
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 150));
  window.addEventListener("contextmenu", (e) => e.preventDefault());
}

// ---------------------------------------------------------------- boot
function boot() {
  const save = loadSave();
  State.best = save.best;
  State.muted = save.muted;
  State.pup = save.pup;
  playerX = window.innerWidth / 2;
  renderPupChoices();
  bindInput();
  resize();
  setMode("title");
  // seed a few decorative falling items behind the title
  spawnHazard({ decor: true, y: viewH * 0.3, xFrac: 0.05, force: true });
  spawnPickup({ decor: true, y: viewH * 0.5, xFrac: 0.9, type: "bone", force: true });
  requestAnimationFrame(frame);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot, boot);
else boot();

// Debug/testing hook (read-only friendly)
window.__paw = {
  state: State,
  start: startRun,
  setPup: (id) => {
    State.pup = id;
    updatePupChoices();
  },
  debug: () => {
    const pr = playerRect();
    const dangerTop = pr.y - 330;
    const cands = [];
    for (let x = 36; x <= viewW - 36; x += 6) cands.push(x);
    let best = playerX,
      bestScore = -Infinity;
    for (const x of cands) {
      let sc = -Math.abs(x - playerX) * 0.15;
      for (const h of hazards) {
        if (h.y + h.h < dangerTop || h.y > pr.y + pr.h) continue;
        const near = 1 - Math.max(0, pr.y - (h.y + h.h)) / 330;
        if (x + 30 > h.x && x - 30 < h.x + h.w) sc -= 1000 * (0.3 + near);
        else {
          const gap = Math.max(h.x - (x + 30), x - 30 - (h.x + h.w));
          if (gap < 30) sc -= (30 - gap) * 3 * near;
        }
      }
      for (const p of pickups) {
        if (p.y > pr.y + pr.h || p.y < dangerTop) continue;
        sc += Math.max(0, 60 - Math.abs(p.x - x)) * 0.8;
      }
      if (sc > bestScore) {
        bestScore = sc;
        best = x;
      }
    }
    return {
      mode: State.mode,
      px: playerX,
      target: best,
      score: Math.floor(State.score),
      t: +State.elapsed.toFixed(1),
      collected: State.collected,
      combo: State.bestCombo,
      shield: State.shield,
      hazards: hazards.length,
      killer: State.killer,
    };
  },
};
