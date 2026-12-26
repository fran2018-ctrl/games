/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.BuzzwordDodge = window.BuzzwordDodge || {};
"use strict";

// =====================================================================
// config.js - Settings, buzzword lists, scoring and the optional custom character image.
// =====================================================================

/* ------------------------------------------------------------------
   CUSTOM CHARACTER
   Set PLAYER_IMAGE to a data URL (or any image src) to replace the
   built-in pixel person. The picture is drawn at PLAYER_DRAW_W by
   PLAYER_DRAW_H, feet on the floor. Leave it null for the drawn hero.

   const PLAYER_IMAGE = "data:image/png;base64,....";

   PLAYER_HIT_* is the collision box. Shrink it if a custom picture
   has a lot of transparent padding.
------------------------------------------------------------------ */
const PLAYER_IMAGE = null;
const PLAYER_DRAW_W = 72;
const PLAYER_DRAW_H = 80;
const PLAYER_HIT_W = 44;
const PLAYER_HIT_H = 72;
const PLAYER_HIT_LIFT = 4;

const TOKEN_POINTS = 250;
const POINTS_PER_SEC = 10;
const SAVE_KEY = "ai-buzzword-dodge-v1";
const FONT = '"Press Start 2P", monospace';

const REQUIRED = [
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

const EXTRA = [];

const ALL = Array.from(new Set(REQUIRED.concat(EXTRA)));

const TINTS = ["#ff4d6d", "#ffb000", "#4de8ff", "#d58bff", "#fff3c4"];

const QUIPS = {
  loophole: "NO LOOPHOLE FOR THAT ONE",
  control: "YOU LOST CONTROL",
  goal: "IT SCORED ON YOU",
  enroll: "ENROLLED IN DEFEAT",
  role: "YOUR ROLE: TARGET",
  paralegal: "THE PARALEGAL FILED YOU",
  solve: "UNSOLVED, SADLY",
  frustrated: "FRUSTRATING, RIGHT?",
  conflict: "CONFLICT: 1, YOU: 0",
};

const FALLBACKS = [
  "THE DECK CLAIMS ANOTHER",
  "PLEASE HOLD FOREVER",
  "YOU ARE NOW AN ACTION ITEM",
  "CAMERAS WERE ON",
  "THIS WILL BE A TEACHING MOMENT",
  "THE RECAP WILL BE BRUTAL",
  "ATTENDANCE WAS MANDATORY",
  "HR WILL CIRCLE BACK",
];

const PALETTE = {
  H: "#3a241c",
  h: "#6b4634",
  S: "#ffd0b0",
  W: "#fff8f2",
  E: "#1a1020",
  M: "#e23e5c",
  C: "#3ec8ff",
  c: "#1288bc",
  Y: "#ffe14a",
  L: "#2c3558",
  O: "#120e16",
  K: "#ff8fab",
  X: "#1a1020",
};

const IDLE_ROWS = [
  ".....hhhhhh.....",
  "....HHHHHHHH....",
  "..HHHHHHHHHHHH..",
  "..HHSSSSSSSSHH..",
  "..HHSWESSEWSHH..",
  "..HKSSSSSSSSKH..",
  "..HHSSMMMMSSHH..",
  "...HHSSSSSSHH...",
  "....HHSSSSHH....",
  ".....CCCCCC.....",
  "....CCCCCCCC....",
  "..CCCCCCCCCCCC..",
  "..CCCCYYYYCCCC..",
  "..cCCCCCCCCCCc..",
  "...CCC....CCC...",
  "....LL....LL....",
  "....LL....LL....",
  "...OOO....OOO...",
];

const WALK_ROWS = IDLE_ROWS.slice();
WALK_ROWS[15] = "...LL......LL...";
WALK_ROWS[16] = "....LL....LL....";
WALK_ROWS[17] = "..OOO......OOO..";

const KO_ROWS = IDLE_ROWS.slice();
KO_ROWS[4] = "..HHSXXSSXXSHH..";
KO_ROWS[6] = "..HHSSXXXXSSHH..";
