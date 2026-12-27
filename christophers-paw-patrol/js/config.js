(function () {
  "use strict";

  // Shared settings and registries. Classic scripts preserve offline file:// play.

  window.PawPatrolGame = {};
  const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", "Segoe UI", system-ui, sans-serif';
  const OUTL = "#3b2a1a";
  const NAME = "Christopher";
  const GOAL = 10,
    BADGE_EVERY = 5,
    COLOR_GOAL = 5;
  const NAME_LETTERS = NAME.toUpperCase().split("");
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
  const COUNT_WORDS = ["", "One!", "Two!", "Three!", "Four!", "Five!", "Six!", "Seven!", "Eight!", "Nine!", "Ten!"];
  const COUNT_LOWER = ["", "One", "Two", "Three", "Four", "Five"];

  const SAVE_KEY = "christophers-paw-patrol-v2";
  const BACKGROUNDS = {};
  const SOUND_STYLES = {
    adventure: { label: "Adventure jingles", palette: "adventure" },
    christmas: { label: "Christmas jingles", palette: "christmas" },
    // lfang/v2 used the same notes as Fairmont, with a different label and speech preset.
    "new-year": { label: "New Year chimes", palette: "christmas" },
  };
  const VOICES = {
    british: {
      label: "British English", lang: "en-GB", rate: 0.94, pitch: 1.06,
      preferred: /google uk english female|serena|kate|martha|sonia|libby|female/i,
    },
    american: {
      label: "American English", lang: "en-US", rate: 0.95, pitch: 1.25,
      preferred: /samantha|female|google us english/i,
    },
    gentle: {
      label: "British English (gentle)", lang: "en-GB", rate: 0.9, pitch: 1.0,
      preferred: /google uk english female|sonia|serena|kate|martha|hazel/i,
    },
  };
  const OPTIONS = {
    background: { label: "Background", choices: BACKGROUNDS },
    soundStyle: { label: "Sounds", choices: SOUND_STYLES },
    voice: { label: "Voice", choices: VOICES },
  };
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
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const letterColor = (ch) => LETTER_COLORS[ALPHABET.indexOf(ch) % LETTER_COLORS.length];
  const characterScale = (s) => s.W < 520 ? 1 : s.W < 900 ? 1.15 : 1.3;
  const groundY = (s) => s.H - (s.W < 900 ? 104 : 48);
  const spawnY = (s) => s.screen === "play" ? 176 : 150;
  const itemRadius = (s) => s.W < 520 ? 30 : s.W < 900 ? 34 : 38;

  Object.assign(window.PawPatrolGame, {
    FONT, OUTL, NAME, GOAL, BADGE_EVERY, COLOR_GOAL, NAME_LETTERS, ALPHABET, LETTER_COLORS, COLORS,
    COLOR_KEYS, COUNT_WORDS, COUNT_LOWER, SAVE_KEY, BACKGROUNDS, SOUND_STYLES, VOICES, OPTIONS,
    MODES, MODE_SAYS, clamp, pick, letterColor, characterScale, groundY, spawnY, itemRadius
  });
})();
