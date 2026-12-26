/* Shared namespace for this game. The game's code is split across classic
   <script defer> files that share one scope, so it runs from file:// too. */
window.PawPatrolRescue = window.PawPatrolRescue || {};
"use strict";

// =====================================================================
// audio.js - Sound effects (Web Audio) and the spoken voice.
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
function noiseBurst(t, d, v, freq) {
  if (State.muted) return;
  try {
    const a = ensureAudio();
    if (!a || a.state !== "running") return;
    const n = Math.floor(a.sampleRate * d);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = a.createBufferSource();
    src.buffer = buf;
    const flt = a.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = freq || 1200;
    const g = a.createGain();
    g.gain.value = v;
    src.connect(flt);
    flt.connect(g);
    g.connect(a.destination);
    src.start(a.currentTime + t);
  } catch (e) {
    /* optional */
  }
}
const sfxStart = () => {
  ensureAudio();
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.16, 0.13, "triangle"));
};
const sfxCatch = (n) => {
  const base = 560 + (n % 5) * 70;
  tone(base, 0, 0.09, 0.14, "sine");
  tone(base * 1.5, 0.07, 0.16, 0.13, "sine");
  tone(base * 2, 0.14, 0.14, 0.08, "triangle");
};
const sfxStar = () => {
  [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.05, 0.16, 0.11, "sine"));
};
const sfxBoing = () => {
  tone(180, 0, 0.32, 0.18, "sine", 620);
  tone(620, 0.3, 0.12, 0.08, "triangle", 300);
};
const sfxSplash = () => {
  noiseBurst(0, 0.28, 0.18, 1800);
  tone(500, 0.02, 0.2, 0.08, "sine", 200);
};
const sfxGiggle = () => {
  [700, 880, 760, 940, 820].forEach((f, i) => tone(f, i * 0.08, 0.07, 0.1, "square"));
};
const sfxBark = () => {
  tone(420, 0, 0.09, 0.14, "square", 180);
  tone(380, 0.12, 0.09, 0.12, "square", 160);
};
const sfxClick = () => tone(880, 0, 0.05, 0.07, "triangle");
const sfxBadge = () => {
  [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, i * 0.08, 0.22, 0.12, "triangle"));
  sfxBark();
};
const sfxFanfare = () => {
  const seq = [
    [523, 0],
    [659, 0.14],
    [784, 0.28],
    [1046, 0.42],
    [784, 0.62],
    [1046, 0.76],
    [1319, 0.92],
  ];
  seq.forEach(([f, t]) => {
    tone(f, t, 0.26, 0.14, "triangle");
    tone(f / 2, t, 0.26, 0.06, "sine");
  });
  [523, 659, 784].forEach((f) => tone(f, 1.2, 0.7, 0.09, "triangle"));
};
// A distinct happy jingle for each pup.
const PUP_JINGLES = {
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
function sfxPup(id) {
  ensureAudio();
  const j = PUP_JINGLES[id] || PUP_JINGLES.chase;
  const type = id === "rubble" ? "square" : id === "skye" ? "sine" : "triangle";
  j.forEach(([f, t]) => tone(f, t, 0.18, 0.13, type));
}

// ---------------------------------------------------------------- voice
let voiceReady = false,
  voiceObj = null;
function initVoice() {
  try {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
    voiceReady = true;
    const choose = () => {
      try {
        const vs = window.speechSynthesis.getVoices() || [];
        voiceObj =
          vs.find(
            (v) => /en[-_]US/i.test(v.lang) && /samantha|karen|female|google us english/i.test(v.name),
          ) ||
          vs.find((v) => /^en/i.test(v.lang)) ||
          null;
      } catch (e) {
        voiceObj = null;
      }
    };
    choose();
    try {
      window.speechSynthesis.onvoiceschanged = choose;
    } catch (e) {}
  } catch (e) {
    voiceReady = false;
  }
}
function speak(text, opts) {
  if (State.muted || !voiceReady) return;
  try {
    const o = opts || {};
    if (!o.queue) window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = o.rate || 0.95;
    u.pitch = o.pitch || 1.25;
    u.volume = 1;
    if (voiceObj) u.voice = voiceObj;
    window.speechSynthesis.speak(u);
  } catch (e) {
    /* speech optional */
  }
}
function stopSpeaking() {
  try {
    if (voiceReady) window.speechSynthesis.cancel();
  } catch (e) {}
}
