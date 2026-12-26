/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolBuzzwordDodge = window.PawPatrolBuzzwordDodge || {};
"use strict";

// =====================================================================
// audio.js - Sound effects (Web Audio).
// =====================================================================

// ---------------------------------------------------------------- audio
let audioCtx = null;
function ensureAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch (e) {
    return null;
  }
}
function tone(f, t, d, v, type, slideTo) {
  if (State.muted) return;
  try {
    const a = ensureAudio();
    if (!a || a.state !== "running") return;
    const t0 = a.currentTime + t;
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = type || "triangle";
    o.frequency.setValueAtTime(Math.max(1, f), t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g);
    g.connect(a.destination);
    o.start(t0);
    o.stop(t0 + d + 0.03);
  } catch (e) {
    /* audio optional */
  }
}
const sfxStart = () => {
  ensureAudio();
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.14, 0.12, "triangle"));
};
const sfxCollect = (mult) => {
  const base = 620 + Math.min(6, mult) * 60;
  tone(base, 0, 0.08, 0.12, "sine");
  tone(base * 1.5, 0.06, 0.12, 0.12, "sine");
};
const sfxBone = () => {
  [784, 988, 1319].forEach((f, i) => tone(f, i * 0.06, 0.12, 0.12, "triangle"));
};
const sfxPower = () => {
  tone(300, 0, 0.25, 0.12, "sawtooth", 1200);
  tone(900, 0.2, 0.15, 0.1, "sine");
};
const sfxShieldPop = () => {
  tone(900, 0, 0.18, 0.14, "sine", 200);
  tone(1500, 0, 0.08, 0.08, "triangle");
};
const sfxBark = () => {
  tone(420, 0, 0.09, 0.16, "square", 180);
  tone(380, 0.12, 0.09, 0.14, "square", 160);
};
const sfxHit = () => {
  sfxBark();
  [330, 262, 196, 147].forEach((f, i) => tone(f, 0.25 + i * 0.1, 0.16, 0.1, "sawtooth"));
};
const sfxNear = () => tone(1200, 0, 0.06, 0.05, "sine", 1600);
const sfxClick = () => tone(880, 0, 0.05, 0.07, "triangle");
