/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolRescue = window.PawPatrolRescue || {};
"use strict";

// =====================================================================
// config.js - Settings, pup definitions, words, saved progress and page elements.
// =====================================================================

/* =====================================================================
   CHRISTOPHER'S PAW PATROL RESCUE!
   A gentle, age-4-friendly catching game set in Adventure Bay.
   Catch big, slow treats (BONE, TREAT, PUP, STAR), giggle past silly
   obstacles, earn a shiny PAW Badge every 5 catches, and celebrate a
   Mission Complete at 10. No game over, ever.
   ===================================================================== */

const SAVE_KEY = "christophers-paw-patrol-v1";
const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", "Segoe UI", system-ui, sans-serif';
const NAME = "Christopher";
const MISSION_GOAL = 10;
const BADGE_EVERY = 5;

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
    says: "Chase is on the case!",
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
    says: "Skye is ready to fly!",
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
    says: "Marshall is fired up!",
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
    says: "Rubble on the double!",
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
    says: "Rocky, let's go green!",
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
    says: "Zuma, let's dive in!",
  },
];

const COUNT_WORDS = [
  "",
  "One!",
  "Two!",
  "Three!",
  "Four!",
  "Five!",
  "Six!",
  "Seven!",
  "Eight!",
  "Nine!",
  "Ten!",
];
const DONE_TITLES = ["Way to go, " + NAME + "!", "Super job, " + NAME + "!", NAME + " saved the day!"];

// Collectibles: big pictures + big simple words.
const GOOD = {
  bone: { word: "BONE", weight: 30 },
  treat: { word: "TREAT", weight: 30 },
  pup: { word: "PUP", weight: 18 },
  star: { word: "STAR", weight: 22 },
};
const SILLY = ["kitten", "puddle", "ball", "chick"];

// ---------------------------------------------------------------- state
const State = {
  mode: "title", // title | play | celebrate
  pup: "chase",
  muted: false,
  endless: false,
  game: "classic",
  mission: 1,
  caught: 0,
  badges: 0,
  totalCaught: 0,
  bumps: 0,
};

let viewW = 390,
  viewH = 844,
  dpr = 1;
let playerX = 195,
  playerVX = 0,
  facing = 1,
  targetX = null;
let bounceT = 0,
  giggleT = 0,
  hopT = 0;
let items = [],
  particles = [],
  confetti = [],
  fireworks = [],
  ripples = [];
let clouds = [];
let spawnIn = 0.6,
  time = 0,
  lastTs = 0;
let banner = { text: "", sub: "", life: 0, color: "#ffd93b" };
let badgePop = { life: 0 };
let celebT = 0,
  fireworkIn = 0;

const keys = { left: false, right: false };
const pad = { left: false, right: false };
let pointerActive = false,
  pointerId = null,
  pointerStartX = 0,
  pointerStartY = 0,
  pointerMoved = false,
  pointerDownAt = 0;

// ---------------------------------------------------------------- DOM
const $ = (id) => document.getElementById(id);
const canvas = $("game");
const ctx = canvas.getContext("2d");
const overlay = $("overlay"),
  panelTitle = $("panel-title"),
  panelDone = $("panel-done");
const missionEl = $("mission"),
  badgeIconsEl = $("badge-icons"),
  badgeCountEl = $("badge-count");
const progressEl = $("progress"),
  progressLabelEl = $("progress-label"),
  progressWrap = $("progress-wrap");
const sfxBtn = $("btn-sfx"),
  homeBtn = $("btn-home"),
  pads = $("pads");
const pupsEl = $("pups"),
  pupSaysEl = $("pup-says"),
  endlessBtn = $("btn-endless"),
  endlessLabel = $("endless-label");
// (Was "return" inside the original single-file wrapper.) Without canvas support, stop here.
if (!ctx) throw new Error("Canvas 2D is not supported in this browser.");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setText = (el, t) => {
  if (el && el.textContent !== t) el.textContent = t;
};
const pupById = (id) => PUPS.find((p) => p.id === id) || PUPS[0];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------------------------------------------------------------- save
function loadSave() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    return {
      muted: Boolean(d.muted),
      endless: Boolean(d.endless),
      pup: PUPS.some((p) => p.id === d.pup) ? d.pup : "chase",
      game: ["classic", "spell", "color"].includes(d.game) ? d.game : "classic",
      badges: Math.max(0, Math.floor(Number(d.badges) || 0)),
      mission: Math.max(1, Math.floor(Number(d.mission) || 1)),
    };
  } catch (e) {
    return { muted: false, endless: false, pup: "chase", badges: 0, mission: 1 };
  }
}
function persist() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        muted: State.muted,
        endless: State.endless,
        pup: State.pup,
        badges: State.badges,
        mission: State.mission,
        game: State.game,
      }),
    );
  } catch (e) {
    /* storage may be blocked */
  }
}
