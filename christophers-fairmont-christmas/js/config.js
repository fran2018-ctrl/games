(function () {
  "use strict";

  /* Shared namespace for all classic <script> files of this game. */
  window.FairmontGame = window.FairmontGame || {};

  // =====================================================================
  // config.js - Game settings, the 10 playable characters, jingles and text.
  // Edit this file to change names, colours, goals or what characters say.
  // =====================================================================
  const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", "Segoe UI", system-ui, sans-serif';
  const OUTL = "#3b2a1a";
  const NAME = "Christopher";
  const GOAL = 10,
    BADGE_EVERY = 5,
    COLOR_GOAL = 5;
  const NAME_LETTERS = "CHRISTOPHER".split("");
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const LETTER_COLORS = ["#e63946", "#f28a1e", "#e0a800", "#2e9e44", "#1d6fe0", "#8e44d6", "#e0457b", "#0f8b8d"];
  const COLORS = {
    red: { name: "RED", hex: "#e8232f", dark: "#8f0f18" },
    green: { name: "GREEN", hex: "#2faa3f", dark: "#176b24" },
    yellow: { name: "YELLOW", hex: "#ffd21f", dark: "#b8860b" },
    blue: { name: "BLUE", hex: "#1f6fe5", dark: "#0d3f8f" },
    purple: { name: "PURPLE", hex: "#8e44d6", dark: "#55228a" },
    orange: { name: "ORANGE", hex: "#ff8a1f", dark: "#b8540a" },
  };
  const COLOR_KEYS = ["red", "green", "yellow", "blue", "purple", "orange"];
  const GOOD = { cookie: "COOKIE", candy: "CANDY", gift: "GIFT", star: "STAR", bone: "BONE" };
  const GOOD_KEYS = ["cookie", "candy", "gift", "star", "bone"];
  const SILLY = ["snowball", "kitten", "tinsel", "chick"];
  const COUNT_WORDS = ["", "One!", "Two!", "Three!", "Four!", "Five!", "Six!", "Seven!", "Eight!", "Nine!", "Ten!"];
  const COUNT_LOWER = ["", "One", "Two", "Three", "Four", "Five"];
  const DONE_TITLES = ["Merry Christmas, " + NAME + "!", "Super job, " + NAME + "!", "Ho ho ho, " + NAME + "!"];
  const MODE_SAYS = {
    classic: "Classic rescue! Catch ten treats!",
    spell: "Spell your name, Christopher!",
    color: "Color match! Find the colors!",
  };
  const PUPS = [
    {
      id: "christopher",
      name: "Christopher",
      human: true,
      fur: "",
      furDark: "",
      muzzle: "",
      ears: "",
      ear: "",
      gear: "",
      gearColor: "",
      gearTrim: "",
      suit: "#6b7a3a",
      suitTrim: "",
      badge: "",
      says: "Hi Christopher! Let's explore the Fairmont Hotel!",
    },
    {
      id: "elise",
      name: "Elise",
      human: true,
      fur: "",
      furDark: "",
      muzzle: "",
      ears: "",
      ear: "",
      gear: "",
      gearColor: "",
      gearTrim: "",
      suit: "#fff6e5",
      suitTrim: "",
      badge: "",
      says: "Hi Elise! Baby sister is ready for the Fairmont Hotel!",
    },
    {
      id: "yeye",
      name: "Yeye",
      role: "Grandpa",
      human: true,
      fur: "",
      furDark: "",
      muzzle: "",
      ears: "",
      ear: "",
      gear: "",
      gearColor: "",
      gearTrim: "",
      suit: "#7a1f2b",
      suitTrim: "",
      badge: "",
      says: "Hi Yeye! Grandpa is ready for Christmas at the Fairmont Hotel!",
    },
    {
      id: "nainai",
      name: "Nainai",
      role: "Grandma",
      human: true,
      fur: "",
      furDark: "",
      muzzle: "",
      ears: "",
      ear: "",
      gear: "",
      gearColor: "",
      gearTrim: "",
      suit: "#c8202c",
      suitTrim: "",
      badge: "",
      says: "Hi Nainai! Grandma is ready for Christmas at the Fairmont Hotel!",
    },
    {
      id: "chase",
      name: "Chase",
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
      says: "Merry Christmas! Chase is on the case!",
    },
    {
      id: "skye",
      name: "Skye",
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
      says: "Merry Christmas! Skye is ready to fly through the snow!",
    },
    {
      id: "marshall",
      name: "Marshall",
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
      says: "Merry Christmas! Marshall is ready for a jolly rescue!",
    },
    {
      id: "rubble",
      name: "Rubble",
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
      says: "Merry Christmas! Rubble on the double, ho ho ho!",
    },
    {
      id: "rocky",
      name: "Rocky",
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
      says: "Merry Christmas! Rocky, let's go green and jolly!",
    },
    {
      id: "zuma",
      name: "Zuma",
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
      says: "Merry Christmas! Zuma, let's dive into the snow!",
    },
  ];
  const JINGLES = {
    christopher: [
      [523, 0],
      [659, 0.09],
      [784, 0.18],
      [1046, 0.27],
    ],
    elise: [
      [659, 0],
      [784, 0.09],
      [988, 0.18],
      [1319, 0.27],
    ],
    yeye: [
      [392, 0],
      [494, 0.1],
      [587, 0.2],
      [784, 0.3],
    ],
    nainai: [
      [587, 0],
      [698, 0.1],
      [880, 0.2],
      [1175, 0.3],
    ],
    chase: [
      [523, 0],
      [659, 0.1],
      [784, 0.2],
    ],
    skye: [
      [880, 0],
      [1175, 0.1],
      [1319, 0.2],
      [1568, 0.3],
    ],
    marshall: [
      [659, 0],
      [880, 0.12],
      [659, 0.24],
      [880, 0.36],
    ],
    rubble: [
      [392, 0],
      [494, 0.12],
      [587, 0.24],
    ],
    rocky: [
      [587, 0],
      [740, 0.09],
      [880, 0.18],
      [740, 0.27],
    ],
    zuma: [
      [440, 0],
      [554, 0.1],
      [659, 0.2],
      [880, 0.3],
    ],
  };
  const SAVE_KEY = "christopherFairmontXmasV1";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pupById = (id) => PUPS.find((p) => p.id === id) || PUPS[0];
  const letterColor = (ch) => LETTER_COLORS[ALPHABET.indexOf(ch) % LETTER_COLORS.length];

  // Game modes shown on the title screen: [id, label, short description]
  const MODES = [
    ["classic", "CLASSIC", "Catch 10 treats"],
    ["spell", "SPELL NAME", "C-H-R-I-S…"],
    ["color", "COLOR MATCH", "Find the colors"],
  ];

  Object.assign(window.FairmontGame, {
    FONT,
    OUTL,
    NAME,
    GOAL,
    BADGE_EVERY,
    COLOR_GOAL,
    NAME_LETTERS,
    ALPHABET,
    LETTER_COLORS,
    COLORS,
    COLOR_KEYS,
    GOOD,
    GOOD_KEYS,
    SILLY,
    COUNT_WORDS,
    COUNT_LOWER,
    DONE_TITLES,
    MODE_SAYS,
    PUPS,
    JINGLES,
    SAVE_KEY,
    MODES,
    clamp,
    pick,
    pupById,
    letterColor,
  });
})();
