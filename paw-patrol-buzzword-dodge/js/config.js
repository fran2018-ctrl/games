/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolBuzzwordDodge = window.PawPatrolBuzzwordDodge || {};
"use strict";

// =====================================================================
// config.js - Settings, pup definitions, buzzwords, treats, saved progress and page elements.
// =====================================================================

/* =====================================================================
   PAW PATROL: AI BUZZWORD DODGE
   Single-file canvas game. Mayor Humdinger's Buzzword-Bot drops AI
   buzzwords over Adventure Bay; help a pup dodge them and collect treats.
   ===================================================================== */

const SAVE_KEY = "paw-patrol-buzzword-dodge-v1";
const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", "Segoe UI", system-ui, sans-serif';

const PUPS = [
  {
    id: "chase",
    name: "Chase",
    role: "Chase · Police pup, always on the case!",
    fur: "#d9a35f",
    furDark: "#a8722f",
    muzzle: "#f6e3bf",
    ears: "point",
    ear: "#8a5a24",
    gear: "cap",
    gearColor: "#1f4fa3",
    gearTrim: "#153a7a",
    suit: "#1f4fa3",
    suitTrim: "#f2c230",
    badge: "#f2c230",
  },
  {
    id: "skye",
    name: "Skye",
    role: "Skye · Aviator pup, this puppy's gotta fly!",
    fur: "#f1d6b0",
    furDark: "#d9b183",
    muzzle: "#fff3e0",
    ears: "flop",
    ear: "#e3bd8d",
    gear: "goggles",
    gearColor: "#f27fb2",
    gearTrim: "#c9558c",
    suit: "#f27fb2",
    suitTrim: "#ffffff",
    badge: "#f27fb2",
  },
  {
    id: "marshall",
    name: "Marshall",
    role: "Marshall · Fire pup, ready for action!",
    fur: "#fbfbfb",
    furDark: "#dcdcdc",
    muzzle: "#ffffff",
    ears: "flop",
    ear: "#2b2b2b",
    gear: "helmet",
    gearColor: "#e0312b",
    gearTrim: "#a31d19",
    suit: "#e0312b",
    suitTrim: "#f2c230",
    badge: "#e0312b",
    spots: true,
  },
  {
    id: "rubble",
    name: "Rubble",
    role: "Rubble · Construction pup, on the double!",
    fur: "#c99a5b",
    furDark: "#9c7138",
    muzzle: "#ecd2a6",
    ears: "flop",
    ear: "#8a6230",
    gear: "hardhat",
    gearColor: "#f5c518",
    gearTrim: "#c99a08",
    suit: "#f5c518",
    suitTrim: "#3a3a3a",
    badge: "#f5c518",
  },
  {
    id: "rocky",
    name: "Rocky",
    role: "Rocky · Recycling pup, don't lose it, reuse it!",
    fur: "#b9b3a8",
    furDark: "#8d877c",
    muzzle: "#e8e2d6",
    ears: "point",
    ear: "#6f6a60",
    gear: "cap",
    gearColor: "#3f9b4a",
    gearTrim: "#2b7034",
    suit: "#3f9b4a",
    suitTrim: "#f2c230",
    badge: "#3f9b4a",
  },
  {
    id: "zuma",
    name: "Zuma",
    role: "Zuma · Water pup, let's dive in!",
    fur: "#8a5530",
    furDark: "#643c1f",
    muzzle: "#d9b48a",
    ears: "flop",
    ear: "#5a341a",
    gear: "helmet",
    gearColor: "#f28a1e",
    gearTrim: "#c4660a",
    suit: "#f28a1e",
    suitTrim: "#ffe08a",
    badge: "#f28a1e",
  },
];

const BUZZWORDS = [
  "SYNERGY",
  "AGENTIC",
  "LLM",
  "DISRUPT",
  "BLOCKCHAIN",
  "PIVOT",
  "HALLUCINATION",
  "PROMPT ENGINEERING",
  "GEN AI",
  "CIRCLE BACK",
  "DEEP DIVE",
  "PARADIGM SHIFT",
  "MACHINE LEARNING",
  "BIG DATA",
  "DISRUPTIVE",
  "MOVE THE NEEDLE",
  "LOW-HANGING FRUIT",
  "AGENTIC AI",
  "BANDWIDTH",
  "DIGITAL TRANSFORMATION",
  "THOUGHT LEADERSHIP",
  // kept from the original game
  "loophole",
  "control",
  "goal",
  "enroll",
  "role",
  "paralegal",
  "solve",
  "frustrated",
  "conflict",
];

const PLAQUE_COLORS = ["#d62839", "#7b2cbf", "#1d4ed8", "#b5179e", "#c2410c", "#0f766e"];

const RANKS = [
  { min: 0, title: "Pup in Training" },
  { min: 600, title: "Junior Patroller" },
  { min: 1500, title: "Top Pup" },
  { min: 3000, title: "PAW Patrol Hero" },
  { min: 5000, title: "Legendary Leader of the Lookout" },
];

const OVER_QUIPS_GOOD = ["PAW Patrol is on a roll!", "Yelp for help? Nailed it!", "Ryder is proud of you!"];
const OVER_QUIPS = [
  "Uh-oh! Buzzword bonk!",
  "Mayor Humdinger strikes again!",
  "The kittens got away with it!",
  "Shake it off, pup!",
];

const PICKUPS = {
  treat: { r: 17, points: 100, weight: 56 },
  bone: { r: 18, points: 300, weight: 22 },
  badge: { r: 18, points: 500, weight: 10 },
  shield: { r: 18, points: 50, weight: 5 },
  magnet: { r: 18, points: 50, weight: 4 },
  slow: { r: 18, points: 50, weight: 3 },
};

// ---------------------------------------------------------------- state
const State = {
  mode: "title",
  score: 0,
  best: 0,
  elapsed: 0,
  muted: false,
  pup: "chase",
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
};

let viewW = 390,
  viewH = 844,
  dpr = 1;
let playerX = 195,
  playerVX = 0,
  facing = 1;
let hazards = [],
  pickups = [],
  particles = [],
  floaters = [],
  confetti = [],
  trail = [];
let clouds = [],
  pawDeco = [];
let spawnIn = 0.8,
  pickupIn = 1.6,
  phraseQueue = [];
let shake = 0,
  flash = 0,
  flashColor = "#fff",
  time = 0,
  lastTs = 0;
let banner = { text: "", sub: "", life: 0 };
let botMood = 0; // 0 idle, >0 laughing after a hit

const keys = { left: false, right: false };
const pad = { left: false, right: false };
let dragging = false,
  dragId = null,
  dragOffset = 0;

// ---------------------------------------------------------------- DOM
const $ = (id) => document.getElementById(id);
const canvas = $("game");
const ctx = canvas.getContext("2d");
const overlay = $("overlay"),
  panelTitle = $("panel-title"),
  panelPause = $("panel-pause"),
  panelOver = $("panel-over");
const scoreEl = $("score"),
  hiEl = $("hi"),
  comboEl = $("combo"),
  powersEl = $("powers"),
  titleHiEl = $("title-hi");
const pauseScoreEl = $("pause-score"),
  sfxBtn = $("btn-sfx"),
  pauseBtn = $("btn-pause"),
  restartBtn = $("btn-restart");
const pads = $("pads"),
  pupsEl = $("pups"),
  pupRoleEl = $("pup-role");
// (Was "return" inside the original single-file wrapper.) Without canvas support, stop here.
if (!ctx) throw new Error("Canvas 2D is not supported in this browser.");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setText = (el, t) => {
  if (el && el.textContent !== t) el.textContent = t;
};
const fmt = (n) => String(Math.max(0, Math.floor(n)));
const pupById = (id) => PUPS.find((p) => p.id === id) || PUPS[0];
const shuffle = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------------------------------------------------------------- save
function loadSave() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    return {
      best: Math.max(0, Math.floor(Number(d.best) || 0)),
      muted: Boolean(d.muted),
      pup: PUPS.some((p) => p.id === d.pup) ? d.pup : "chase",
    };
  } catch (e) {
    return { best: 0, muted: false, pup: "chase" };
  }
}
function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ best: State.best, muted: State.muted, pup: State.pup }));
  } catch (e) {
    /* storage may be blocked; game still runs */
  }
}
