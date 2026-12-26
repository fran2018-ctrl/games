/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.BuzzwordDodge = window.BuzzwordDodge || {};
"use strict";

// =====================================================================
// game.js - Game state, sound, drawing, update loop, input and startup.
// =====================================================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const panelTitle = document.getElementById("panel-title");
const panelPause = document.getElementById("panel-pause");
const panelOver = document.getElementById("panel-over");
const scoreEl = document.getElementById("score");
const hiEl = document.getElementById("hi");
const titleHiEl = document.getElementById("title-hi");
const pauseScoreEl = document.getElementById("pause-score");
const sfxBtn = document.getElementById("btn-sfx");
const pauseBtn = document.getElementById("btn-pause");
const restartBtn = document.getElementById("btn-restart");
const pads = document.getElementById("pads");
const overKicker = document.getElementById("over-kicker");
const quipEl = document.getElementById("quip");
const killedEl = document.getElementById("killed");
const finalScoreEl = document.getElementById("final-score");
const finalBestEl = document.getElementById("final-best");
const finalMetaEl = document.getElementById("final-meta");

// (Was "return" inside the original single-file wrapper.) Without canvas support, stop here.
if (!ctx) throw new Error("Canvas 2D is not supported in this browser.");

const State = {
  mode: "title",
  score: 0,
  best: 0,
  elapsed: 0,
  tokens: 0,
  muted: false,
  killer: "",
  quip: "",
  newBest: false,
};

let viewW = 320;
let viewH = 480;
let dpr = 1;
let fontReady = false;
let audioCtx = null;
let customImage = null;
let words = [];
let tokens = [];
let particles = [];
let floaters = [];
let stars = [];
let buildings = [];
let phraseQueue = [];
let spawnIn = 0.6;
let tokenIn = 2;
let attractWordIn = 0.4;
let attractTokenIn = 1.2;
let scoreAcc = 0;
let playerX = 160;
let playerVX = 0;
let shake = 0;
let flash = 0;
let walkFrame = 0;
let walkTime = 0;
let tokenW = 96;
let tokenH = 28;
let tokenSize = 10;
let lastTs = 0;

const keys = { left: false, right: false };
const pad = { left: false, right: false };
let dragging = false;
let dragId = null;
let pointerX = 0;

const sprites = { idle: null, walk: null, ko: null };

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function padScore(n) {
  const v = Math.max(0, Math.min(999999, Math.floor(n)));
  return String(v).padStart(6, "0");
}

function fmtTime(t) {
  const s = Math.max(0, Math.floor(t));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
}

function setText(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { best: 0, muted: false };
    const data = JSON.parse(raw);
    return {
      best: Math.max(0, Math.floor(Number(data.best) || 0)),
      muted: Boolean(data.muted),
    };
  } catch (err) {
    return { best: 0, muted: false };
  }
}

function persist() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        best: State.best,
        muted: State.muted,
      }),
    );
  } catch (err) {
    /* private mode / file restrictions: the game still runs */
  }
}

function floorY() {
  const coarse = window.matchMedia("(pointer: coarse)").matches || viewW < 860;
  const margin = coarse ? 108 : 36;
  return viewH - margin;
}

function hudBottom() {
  const hud = document.getElementById("hud");
  if (!hud) return 64;
  return Math.max(56, Math.ceil(hud.getBoundingClientRect().bottom) + 8);
}

function playerRect() {
  return {
    x: playerX - PLAYER_HIT_W / 2,
    y: floorY() - PLAYER_HIT_LIFT - PLAYER_HIT_H,
    w: PLAYER_HIT_W,
    h: PLAYER_HIT_H,
  };
}

function hits(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function renderSprite(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement("canvas");
  c.width = w + 2;
  c.height = h + 2;
  const g = c.getContext("2d");
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const color = PALETTE[row[x]];
      if (!color) continue;
      g.fillStyle = color;
      g.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  const img = g.getImageData(0, 0, c.width, c.height);
  const src = new Uint8ClampedArray(img.data);
  const data = img.data;
  const width = c.width;
  const height = c.height;
  const alphaAt = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return 0;
    return src[(y * width + x) * 4 + 3];
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (src[i + 3] !== 0) continue;
      if (
        alphaAt(x - 1, y) ||
        alphaAt(x + 1, y) ||
        alphaAt(x, y - 1) ||
        alphaAt(x, y + 1) ||
        alphaAt(x - 1, y - 1) ||
        alphaAt(x + 1, y - 1) ||
        alphaAt(x - 1, y + 1) ||
        alphaAt(x + 1, y + 1)
      ) {
        data[i] = 8;
        data[i + 1] = 6;
        data[i + 2] = 14;
        data[i + 3] = 255;
      }
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function loadCustomPlayer() {
  if (!PLAYER_IMAGE) return;
  const img = new Image();
  img.onload = () => {
    if (img.naturalWidth > 0) customImage = img;
  };
  img.onerror = () => {
    customImage = null;
  };
  img.src = PLAYER_IMAGE;
}

function ensureAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch (err) {
    return null;
  }
}

function sfx(notes) {
  if (State.muted) return;
  try {
    const a = ensureAudio();
    if (!a || a.state !== "running") return;
    const t0 = a.currentTime;
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = n.type || "square";
      o.frequency.setValueAtTime(Math.max(1, n.f), t0 + n.t);
      g.gain.setValueAtTime(n.v, t0 + n.t);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.t + n.d);
      o.connect(g);
      g.connect(a.destination);
      o.start(t0 + n.t);
      o.stop(t0 + n.t + n.d + 0.02);
    }
  } catch (err) {
    /* audio is optional */
  }
}

function unlockAnd(notes) {
  if (State.muted) return;
  const a = ensureAudio();
  if (!a) return;
  const play = () => sfx(notes);
  if (a.state === "running") play();
  else
    a.resume()
      .then(play)
      .catch(() => {});
}

function sfxStart() {
  unlockAnd([
    { f: 523, t: 0, d: 0.08, v: 0.06 },
    { f: 659, t: 0.09, d: 0.08, v: 0.06 },
    { f: 784, t: 0.18, d: 0.08, v: 0.06 },
    { f: 1046, t: 0.27, d: 0.12, v: 0.07 },
  ]);
}

function sfxCollect() {
  sfx([
    { f: 523, t: 0, d: 0.07, v: 0.07 },
    { f: 659, t: 0.06, d: 0.07, v: 0.07 },
    { f: 784, t: 0.12, d: 0.1, v: 0.07 },
  ]);
}

function sfxDie() {
  sfx([
    { f: 440, t: 0, d: 0.1, v: 0.07, type: "square" },
    { f: 330, t: 0.1, d: 0.1, v: 0.07, type: "square" },
    { f: 220, t: 0.2, d: 0.14, v: 0.07, type: "square" },
    { f: 110, t: 0.32, d: 0.22, v: 0.06, type: "sawtooth" },
  ]);
}

function sfxBlip(freq) {
  sfx([{ f: freq, t: 0, d: 0.05, v: 0.05 }]);
}

function setFont(size) {
  ctx.font = size + "px " + FONT;
}

function textWidth(text, size) {
  setFont(size);
  return Math.ceil(ctx.measureText(text).width);
}

function wrapLines(text, size, maxWidth) {
  const parts = text.split(" ");
  const lines = [];
  let cur = "";
  for (let i = 0; i < parts.length; i++) {
    const next = cur ? cur + " " + parts[i] : parts[i];
    if (textWidth(next, size) <= maxWidth) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = parts[i];
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [text];
}

function layoutWord(text) {
  // Always leave a lane wider than the player so a plaque can't wall the screen.
  const lane = Math.max(110, PLAYER_HIT_W + 80);
  const maxOuter = Math.max(96, viewW - lane);
  const maxText = Math.max(48, maxOuter - 28);
  const sizes = [16, 12, 10, 8];
  let chosen = null;
  for (let i = 0; i < sizes.length; i++) {
    const size = sizes[i];
    const lines = wrapLines(text, size, maxText);
    let widest = 0;
    for (let L = 0; L < lines.length; L++) {
      widest = Math.max(widest, textWidth(lines[L], size));
    }
    chosen = { lines: lines, size: size, widest: widest };
    if (widest <= maxText + 1 && lines.length <= 3) break;
  }
  const lineH = chosen.size + 8;
  const w = Math.max(28, Math.min(maxOuter, chosen.widest + 28));
  const h = chosen.lines.length * lineH + 14;
  return { lines: chosen.lines, size: chosen.size, w: w, h: h };
}

function measureToken() {
  tokenSize = viewW < 520 ? 8 : 10;
  const tw = textWidth("no-code", tokenSize);
  tokenW = tw + 22;
  tokenH = tokenSize + 18;
}

function rebuildBackdrop() {
  const rand = mulberry32(7);
  stars = [];
  const count = Math.max(18, Math.floor((viewW * Math.max(viewH, 1)) / 18000));
  const skyBottom = Math.max(20, floorY() - 8);
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.floor(rand() * viewW),
      y: Math.floor(rand() * skyBottom),
      s: rand() > 0.86 ? 2 : 1,
      c: rand() > 0.75 ? "#d7d2ff" : "#6a648c",
    });
  }
  buildings = [];
  let x = -8;
  const ground = floorY();
  let guard = 0;
  while (x < viewW && guard < 80) {
    guard += 1;
    const w = 26 + Math.floor(rand() * 48);
    const h = 28 + Math.floor(rand() * Math.min(120, ground * 0.45));
    buildings.push({ x: x, w: w, h: h, y: ground - h });
    x += w + 8 + Math.floor(rand() * 18);
  }
}

function resize() {
  dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
  viewW = Math.max(280, window.innerWidth);
  viewH = Math.max(240, window.innerHeight);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = viewW + "px";
  canvas.style.height = viewH + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const half = PLAYER_DRAW_W / 2 + 4;
  playerX = clamp(playerX || viewW / 2, half, Math.max(half, viewW - half));
  if (fontReady) {
    measureToken();
    relayoutActors();
  }
  rebuildBackdrop();
  const coarse = window.matchMedia("(pointer: coarse)").matches || viewW < 860;
  if (!coarse) pads.hidden = true;
  else if (State.mode === "play") pads.hidden = false;
}

function relayoutActors() {
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const box = layoutWord(word.text);
    word.lines = box.lines;
    word.size = box.size;
    word.w = box.w;
    word.h = box.h;
    word.x = clamp(word.x, 4, Math.max(4, viewW - word.w - 4));
  }
  for (let i = 0; i < tokens.length; i++) {
    tokens[i].w = tokenW;
    tokens[i].h = tokenH;
    tokens[i].x = clamp(tokens[i].x, 4, Math.max(4, viewW - tokenW - 4));
  }
}

function nextPhrase() {
  if (phraseQueue.length) return phraseQueue.pop();
  return ALL[Math.floor(Math.random() * ALL.length)];
}

function randomPhrase() {
  return ALL[Math.floor(Math.random() * ALL.length)];
}

function randomX(w) {
  const maxX = Math.max(4, viewW - w - 4);
  return Math.round(4 + Math.random() * Math.max(0, maxX - 4));
}

function crowded(x, y, w, h, extraY) {
  const padY = extraY == null ? 110 : extraY;
  for (let i = 0; i < words.length; i++) {
    const o = words[i];
    const v = y < o.y + o.h + padY && y + h > o.y - padY;
    const hz = x < o.x + o.w + 24 && x + w > o.x - 24;
    if (v && hz) return true;
  }
  for (let i = 0; i < tokens.length; i++) {
    const o = tokens[i];
    const v = y < o.y + o.h + 36 && y + h > o.y - 36;
    const hz = x < o.x + o.w + 12 && x + w > o.x - 12;
    if (v && hz) return true;
  }
  return false;
}

function pushAbovePlayer(obj) {
  const hitTop = floorY() - PLAYER_HIT_LIFT - PLAYER_HIT_H;
  const limit = hitTop - 130;
  if (obj.y + obj.h > limit) obj.y = limit - obj.h;
}

function spawnWord(opts) {
  const o = opts || {};
  const text = o.text || (o.decor ? randomPhrase() : nextPhrase());
  const box = layoutWord(text);
  let x = o.xFrac != null ? Math.round(4 + o.xFrac * Math.max(0, viewW - box.w - 8)) : randomX(box.w);
  const word = {
    text: text,
    lines: box.lines,
    size: box.size,
    x: x,
    y: o.y != null ? o.y : -box.h - 8,
    w: box.w,
    h: box.h,
    tint: TINTS[Math.floor(Math.random() * TINTS.length)],
    vyScale: 0.9 + Math.random() * 0.2,
    killer: false,
  };
  if (!o.force) {
    let tries = 0;
    while (tries < 8 && crowded(word.x, word.y, word.w, word.h)) {
      word.x = randomX(word.w);
      tries += 1;
    }
    if (crowded(word.x, word.y, word.w, word.h)) return null;
  }
  pushAbovePlayer(word);
  words.push(word);
  return word;
}

function spawnToken(opts) {
  const o = opts || {};
  measureToken();
  let x = o.xFrac != null ? Math.round(4 + o.xFrac * Math.max(0, viewW - tokenW - 8)) : randomX(tokenW);
  const tok = {
    x: x,
    y: o.y != null ? o.y : -tokenH - 8,
    w: tokenW,
    h: tokenH,
    vyScale: 0.72 + Math.random() * 0.12,
    phase: Math.random() * 6,
  };
  if (!o.force) {
    let tries = 0;
    while (tries < 8 && crowded(tok.x, tok.y, tok.w, tok.h, 70)) {
      tok.x = randomX(tok.w);
      tries += 1;
    }
    if (crowded(tok.x, tok.y, tok.w, tok.h, 70)) return null;
  }
  pushAbovePlayer(tok);
  tokens.push(tok);
  return tok;
}

function seedOpening() {
  const top = hudBottom() + 4;
  spawnWord({ y: top, xFrac: 0.02, force: true });
  spawnWord({ y: top - 170, xFrac: 0.62, force: true });
  spawnToken({ y: top + 150, xFrac: 0.38, force: true });
}

function fallSpeed() {
  return Math.min(250, 90 + State.elapsed * 2.5);
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 40 + Math.random() * 180;
    particles.push({
      x: x,
      y: y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 40,
      life: 0.35 + Math.random() * 0.35,
      color: color,
      size: Math.random() < 0.5 ? 3 : 4,
    });
  }
  if (particles.length > 90) particles.splice(0, particles.length - 90);
}

function spawnFloater(x, y, text) {
  floaters.push({ x: x, y: y, text: text, life: 0.9 });
}

function pickQuip(text) {
  if (QUIPS[text]) return QUIPS[text];
  return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
}

function fillOver() {
  overKicker.textContent = State.newBest ? "NEW HI-SCORE" : "GAME OVER";
  quipEl.textContent = State.quip || "THE DECK WINS";
  killedEl.textContent = 'HIT BY "' + State.killer + '"';
  finalScoreEl.textContent = "SCORE " + padScore(State.score);
  finalBestEl.textContent = (State.newBest ? "NEW HI " : "HI ") + padScore(State.best);
  finalBestEl.classList.toggle("blink", State.newBest);
  finalMetaEl.textContent = "TIME " + fmtTime(State.elapsed) + "    TOKENS " + State.tokens;
}

function syncHud() {
  setText(scoreEl, "SCORE " + padScore(State.score));
  setText(hiEl, "HI " + padScore(State.best));
  setText(titleHiEl, "HI " + padScore(State.best));
  setText(pauseScoreEl, "SCORE " + padScore(State.score) + "    HI " + padScore(State.best));
  const label = State.muted ? "SFX OFF" : "SFX ON";
  setText(sfxBtn, label);
  sfxBtn.setAttribute("aria-pressed", State.muted ? "true" : "false");
  setText(pauseBtn, State.mode === "pause" ? "RESUME" : "PAUSE");
  pauseBtn.hidden = !(State.mode === "play" || State.mode === "pause");
  restartBtn.hidden = State.mode === "title";
  const coarse = window.matchMedia("(pointer: coarse)").matches || viewW < 860;
  pads.hidden = !(State.mode === "play" && coarse);
}

function setMode(mode) {
  State.mode = mode;
  keys.left = false;
  keys.right = false;
  pad.left = false;
  pad.right = false;
  dragging = false;
  if (mode === "over") fillOver();
  overlay.hidden = mode === "play";
  panelTitle.hidden = mode !== "title";
  panelPause.hidden = mode !== "pause";
  panelOver.hidden = mode !== "over";
  syncHud();
  const focusId =
    mode === "title" ? "btn-start" : mode === "pause" ? "btn-resume" : mode === "over" ? "btn-again" : "";
  if (focusId) {
    const el = document.getElementById(focusId);
    requestAnimationFrame(() => el.focus());
  } else if (document.activeElement && document.activeElement.blur) {
    document.activeElement.blur();
  }
}

function startRun() {
  if (!fontReady) return;
  words = [];
  tokens = [];
  particles = [];
  floaters = [];
  State.score = 0;
  State.elapsed = 0;
  State.tokens = 0;
  State.killer = "";
  State.quip = "";
  State.newBest = false;
  scoreAcc = 0;
  spawnIn = 0.55;
  tokenIn = 3.4;
  phraseQueue = shuffle(REQUIRED);
  const half = PLAYER_DRAW_W / 2 + 4;
  playerX = clamp(viewW / 2, half, Math.max(half, viewW - half));
  playerVX = 0;
  shake = 0;
  flash = 0;
  walkFrame = 0;
  seedOpening();
  setMode("play");
  sfxStart();
}

function toggleMute() {
  State.muted = !State.muted;
  persist();
  syncHud();
  if (!State.muted) sfx([{ f: 880, t: 0, d: 0.05, v: 0.05 }]);
  else ensureAudio();
}

function updatePlayer(dt) {
  const prev = playerX;
  if (dragging) {
    playerX += (pointerX - playerX) * (1 - Math.exp(-14 * dt));
  } else {
    let dir = 0;
    if (keys.left || pad.left) dir -= 1;
    if (keys.right || pad.right) dir += 1;
    const maxSpeed = 520;
    if (dir !== 0) playerVX = dir * maxSpeed;
    else playerVX *= Math.exp(-14 * dt);
    playerX += playerVX * dt;
  }
  const half = PLAYER_DRAW_W / 2 + 4;
  playerX = clamp(playerX, half, Math.max(half, viewW - half));
  playerVX = (playerX - prev) / Math.max(dt, 0.001);
  if (Math.abs(playerVX) > 24) {
    walkTime += dt;
    if (walkTime > 0.14) {
      walkTime = 0;
      walkFrame = walkFrame ? 0 : 1;
    }
  } else {
    walkFrame = 0;
    walkTime = 0;
  }
}

function updateFalls(dt, speed) {
  for (let i = words.length - 1; i >= 0; i--) {
    words[i].y += speed * words[i].vyScale * dt;
    if (words[i].y > viewH + 30) words.splice(i, 1);
  }
  for (let i = tokens.length - 1; i >= 0; i--) {
    tokens[i].y += speed * tokens[i].vyScale * dt;
    if (tokens[i].y > viewH + 30) tokens.splice(i, 1);
  }
}

function updateAttract(dt) {
  attractWordIn -= dt;
  attractTokenIn -= dt;
  if (attractWordIn <= 0 && words.length < 4) {
    spawnWord({ decor: true });
    attractWordIn = 1.35;
  }
  if (attractTokenIn <= 0 && tokens.length < 2) {
    spawnToken({ decor: true });
    attractTokenIn = 2.8;
  }
  updateFalls(dt, 52);
}

function updateSpawns(dt) {
  spawnIn -= dt;
  tokenIn -= dt;
  if (spawnIn <= 0) {
    if (words.length < 5) spawnWord();
    const every = Math.max(0.62, 1.28 - State.elapsed * 0.009);
    spawnIn = words.length >= 5 ? 0.28 : every;
  }
  if (tokenIn <= 0) {
    if (tokens.length < 2) spawnToken();
    tokenIn = 4.8 + Math.random() * 2.4;
  }
}

function updateEffects(dt) {
  if (shake > 0) shake = Math.max(0, shake - dt * 16);
  if (flash > 0) flash = Math.max(0, flash - dt);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += 460 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    floaters[i].y -= 34 * dt;
    floaters[i].life -= dt;
    if (floaters[i].life <= 0) floaters.splice(i, 1);
  }
}

function collectToken(index) {
  const tok = tokens[index];
  tokens.splice(index, 1);
  State.score += TOKEN_POINTS;
  State.tokens += 1;
  sfxCollect();
  burst(tok.x + tok.w / 2, tok.y + tok.h / 2, "#b6ff5a", 12);
  spawnFloater(tok.x + tok.w / 2, tok.y, "+" + TOKEN_POINTS);
}

function die(word) {
  if (State.mode !== "play") return;
  word.killer = true;
  State.killer = word.text;
  State.quip = pickQuip(word.text);
  State.newBest = State.score > State.best;
  if (State.newBest) State.best = State.score;
  persist();
  flash = 0.5;
  shake = 9;
  burst(playerX, floorY() - 40, "#ff4d6d", 20);
  burst(word.x + word.w / 2, word.y + 8, word.tint, 10);
  sfxDie();
  setMode("over");
}

function checkCollisions() {
  const body = playerRect();
  for (let i = tokens.length - 1; i >= 0; i--) {
    const t = tokens[i];
    const box = { x: t.x - 6, y: t.y - 6, w: t.w + 12, h: t.h + 12 };
    if (hits(body, box)) collectToken(i);
  }
  if (State.mode !== "play") return;
  const bodyNow = playerRect();
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const box = { x: w.x + 5, y: w.y + 5, w: Math.max(8, w.w - 10), h: Math.max(8, w.h - 10) };
    if (hits(bodyNow, box)) {
      die(w);
      return;
    }
  }
}

function update(dt) {
  if (!fontReady) return;
  if (State.mode === "title") {
    updateAttract(dt);
    updateEffects(dt);
    return;
  }
  if (State.mode === "pause") return;
  if (State.mode === "over") {
    updateEffects(dt);
    return;
  }
  State.elapsed += dt;
  scoreAcc += POINTS_PER_SEC * dt;
  while (scoreAcc >= 1) {
    State.score += 1;
    scoreAcc -= 1;
  }
  updatePlayer(dt);
  updateSpawns(dt);
  updateFalls(dt, fallSpeed());
  updateEffects(dt);
  checkCollisions();
}

function drawPixelText(text, x, y, fill, size) {
  setFont(size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#140e22";
  ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = fill;
  ctx.fillText(text, Math.round(x), Math.round(y));
}

function drawWord(word) {
  // Keep plaques out from under the score and buttons so the words stay readable.
  if (word.y < hudBottom()) return;
  const x = Math.round(word.x);
  const y = Math.round(word.y);
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x + 4, y + 4, word.w, word.h);
  ctx.fillStyle = word.killer ? "#ff3355" : word.tint;
  ctx.fillRect(x, y, word.w, word.h);
  ctx.fillStyle = word.killer ? "#3a0c18" : "#07060f";
  ctx.fillRect(x + 3, y + 3, word.w - 6, word.h - 6);
  const lineH = word.size + 8;
  const total = word.lines.length * lineH;
  let ty = y + (word.h - total) / 2 + lineH / 2;
  for (let i = 0; i < word.lines.length; i++) {
    drawPixelText(word.lines[i], x + word.w / 2, ty, word.killer ? "#ffd5de" : "#fff6e4", word.size);
    ty += lineH;
  }
}

function drawToken(tok, time) {
  if (tok.y < hudBottom()) return;
  const bob = Math.floor(time * 3 + tok.phase) % 2 === 0 ? 0 : -2;
  const x = Math.round(tok.x);
  const y = Math.round(tok.y + bob);
  const pulse = Math.floor(time * 5 + tok.phase) % 2 === 0;
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(x + 3, y + 3, tok.w, tok.h);
  ctx.fillStyle = "#14520f";
  ctx.fillRect(x, y, tok.w, tok.h);
  ctx.fillStyle = pulse ? "#c6ff6a" : "#83f048";
  ctx.fillRect(x + 3, y + 3, tok.w - 6, tok.h - 6);
  drawPixelText("no-code", x + tok.w / 2, y + tok.h / 2, "#10240c", tokenSize);
}

function drawPlayer() {
  const hop = State.mode === "play" && Math.abs(playerVX) > 24 && walkFrame ? -3 : 0;
  const dx = Math.round(playerX - PLAYER_DRAW_W / 2);
  const dy = Math.round(floorY() - PLAYER_DRAW_H + hop);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(Math.round(playerX - 16), floorY() - 4, 32, 4);
  ctx.imageSmoothingEnabled = false;
  if (customImage) {
    ctx.drawImage(customImage, dx, dy, PLAYER_DRAW_W, PLAYER_DRAW_H);
    return;
  }
  let sprite = sprites.idle;
  if (State.mode === "over") sprite = sprites.ko;
  else if (State.mode === "play" && Math.abs(playerVX) > 24 && walkFrame) sprite = sprites.walk;
  if (sprite) ctx.drawImage(sprite, dx, dy, PLAYER_DRAW_W, PLAYER_DRAW_H);
}

function drawBackground() {
  ctx.fillStyle = "#100c1c";
  ctx.fillRect(-30, -30, viewW + 60, viewH + 60);
  const gy = floorY();
  ctx.fillStyle = "#1b1633";
  ctx.fillRect(-30, Math.max(0, gy - 90), viewW + 60, 120);
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    ctx.fillStyle = s.c;
    ctx.fillRect(s.x, s.y, s.s, s.s);
  }
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    ctx.fillStyle = "#221a3c";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    for (let wy = b.y + 8; wy < b.y + b.h - 8; wy += 8) {
      for (let wx = b.x + 5; wx < b.x + b.w - 6; wx += 8) {
        const on = (wx * 13 + wy * 7) % 5 === 0;
        ctx.fillStyle = on ? "#ffd56a" : "#2c2548";
        ctx.fillRect(wx, wy, 3, 3);
      }
    }
  }
  ctx.fillStyle = "#12101c";
  ctx.fillRect(-30, gy, viewW + 60, viewH - gy + 40);
  const tile = 12;
  const offset = Math.floor(playerX * 0.15) % (tile * 2);
  for (let x = -tile * 2; x < viewW + tile * 2; x += tile) {
    const n = Math.floor((x + offset) / tile);
    ctx.fillStyle = n % 2 === 0 ? "#3a3260" : "#2a2348";
    ctx.fillRect(x, gy, tile, 8);
  }
  ctx.fillStyle = "#ffe14a";
  ctx.fillRect(-30, gy, viewW + 60, 2);
}

function draw(time) {
  const mag = shake;
  const sx = mag ? Math.round(Math.sin(time * 42) * mag) : 0;
  const sy = mag ? Math.round(Math.cos(time * 37) * mag) : 0;
  ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
  ctx.imageSmoothingEnabled = false;
  drawBackground();
  for (let i = 0; i < tokens.length; i++) drawToken(tokens[i], time);
  for (let i = 0; i < words.length; i++) drawWord(words[i]);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  drawPlayer();
  for (let i = 0; i < floaters.length; i++) {
    const f = floaters[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    drawPixelText(f.text, f.x, f.y, "#d8ff9a", 10);
  }
  ctx.globalAlpha = 1;
  if (flash > 0) {
    ctx.fillStyle = "rgba(255, 60, 100, " + Math.min(0.45, flash).toFixed(3) + ")";
    ctx.fillRect(-40, -40, viewW + 80, viewH + 80);
  }
}

function loop(ts) {
  requestAnimationFrame(loop);
  if (!lastTs) {
    lastTs = ts;
    draw(ts / 1000);
    syncHud();
    return;
  }
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  update(dt);
  draw(ts / 1000);
  syncHud();
}

function bindHold(btn, side) {
  const down = (e) => {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    pad[side] = true;
    btn.setPointerCapture(e.pointerId);
  };
  const up = (e) => {
    pad[side] = false;
  };
  btn.addEventListener("pointerdown", down);
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointercancel", up);
}

function bindInput() {
  document.getElementById("btn-start").addEventListener("click", startRun);
  document.getElementById("btn-again").addEventListener("click", startRun);
  document.getElementById("btn-pause-restart").addEventListener("click", startRun);
  restartBtn.addEventListener("click", startRun);
  document.getElementById("btn-resume").addEventListener("click", () => {
    sfxBlip(660);
    setMode("play");
  });
  pauseBtn.addEventListener("click", () => {
    if (State.mode === "play") {
      sfxBlip(440);
      setMode("pause");
    } else if (State.mode === "pause") {
      sfxBlip(660);
      setMode("play");
    }
  });
  sfxBtn.addEventListener("click", () => {
    State.muted = !State.muted;
    persist();
    syncHud();
    if (!State.muted) unlockAnd([{ f: 880, t: 0, d: 0.05, v: 0.05 }]);
  });

  bindHold(document.getElementById("pad-left"), "left");
  bindHold(document.getElementById("pad-right"), "right");

  const moveCodes = { ArrowLeft: "left", ArrowRight: "right", KeyA: "left", KeyD: "right" };

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (moveCodes[e.code]) {
      e.preventDefault();
      if (State.mode === "play") keys[moveCodes[e.code]] = true;
      return;
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      e.preventDefault();
      if (State.mode === "play") setMode("pause");
      else if (State.mode === "pause") setMode("play");
      return;
    }
    if (e.code === "KeyM") {
      e.preventDefault();
      toggleMute();
      return;
    }
    if (e.code === "KeyR") {
      e.preventDefault();
      if (State.mode !== "title") startRun();
      else startRun();
      return;
    }
    if (e.code === "Enter" || e.code === "Space") {
      e.preventDefault();
      if (State.mode === "title" || State.mode === "over") startRun();
      else if (State.mode === "pause") setMode("play");
    }
  });

  window.addEventListener("keyup", (e) => {
    if (moveCodes[e.code]) keys[moveCodes[e.code]] = false;
  });

  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, .panel")) return;
    if (State.mode !== "play") return;
    dragging = true;
    dragId = e.pointerId;
    pointerX = e.clientX;
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== dragId) return;
    pointerX = e.clientX;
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
    keys.left = false;
    keys.right = false;
    pad.left = false;
    pad.right = false;
    dragging = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && State.mode === "play") setMode("pause");
  });

  window.addEventListener("resize", resize);
  window.addEventListener("contextmenu", (e) => e.preventDefault());
}

function boot() {
  sprites.idle = renderSprite(IDLE_ROWS);
  sprites.walk = renderSprite(WALK_ROWS);
  sprites.ko = renderSprite(KO_ROWS);
  loadCustomPlayer();
  const save = loadSave();
  State.best = save.best;
  State.muted = save.muted;
  playerX = window.innerWidth / 2;
  bindInput();
  resize();
  setMode("title");
  let started = false;
  const begin = () => {
    if (started) return;
    started = true;
    fontReady = true;
    measureToken();
    requestAnimationFrame(loop);
  };
  if (document.fonts && document.fonts.load) {
    document.fonts.load('16px "Press Start 2P"').then(begin, begin);
  } else {
    begin();
  }
  setTimeout(begin, 1200);
}

boot();
