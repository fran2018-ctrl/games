(function () {
  "use strict";

  /* Shared namespace for all classic <script> files of this game. */
  window.FairmontGame = window.FairmontGame || {};

  // =====================================================================
  // audio.js - Sound effects made with the Web Audio API (including the
  // sleigh-bell jingles for Christopher, Elise, Yeye and Nainai) and the
  // spoken voice: female British English (en-GB), preferring voices such as
  // Google UK English Female, Serena, Kate or Martha and skipping male ones.
  // =====================================================================
  const { JINGLES } = window.FairmontGame;

  /**
   * Creates the sound + speech helpers for one game.
   * @param {object} s the game state (uses s.muted and s.audio)
   */
  function createAudio(s) {
    function ensureAudio() {
      try {
        if (!s.audio) {
          const w = window;
          const AC = w.AudioContext || w.webkitAudioContext;
          if (!AC) return null;
          s.audio = new AC();
        }
        if (s.audio.state === "suspended") s.audio.resume().catch(() => void 0);
        return s.audio;
      } catch (e) {
        void e;
        return null;
      }
    }
    function tone(f, t, d, v, type, slideTo) {
      if (s.muted) return;
      try {
        const a = ensureAudio();
        if (!a || a.state !== "running") return;
        const t0 = a.currentTime + t,
          o = a.createOscillator(),
          gn = a.createGain();
        o.type = type || "triangle";
        o.frequency.setValueAtTime(Math.max(1, f), t0);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + d);
        gn.gain.setValueAtTime(1e-4, t0);
        gn.gain.exponentialRampToValueAtTime(v, t0 + 0.012);
        gn.gain.exponentialRampToValueAtTime(1e-4, t0 + d);
        o.connect(gn);
        gn.connect(a.destination);
        o.start(t0);
        o.stop(t0 + d + 0.03);
      } catch (e) {
        void e;
      }
    }
    function noiseBurst(t, d, v, freq) {
      if (s.muted) return;
      try {
        const a = ensureAudio();
        if (!a || a.state !== "running") return;
        const n = Math.floor(a.sampleRate * d),
          buf = a.createBuffer(1, n, a.sampleRate),
          data = buf.getChannelData(0);
        for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const src = a.createBufferSource();
        src.buffer = buf;
        const flt = a.createBiquadFilter();
        flt.type = "lowpass";
        flt.frequency.value = freq;
        const gn = a.createGain();
        gn.gain.value = v;
        src.connect(flt);
        flt.connect(gn);
        gn.connect(a.destination);
        src.start(a.currentTime + t);
      } catch (e) {
        void e;
      }
    }
    function sfxBells(t0) {
      [1318, 1760, 2093].forEach((f, i) => tone(f, t0 + i * 0.045, 0.22, 0.05, "sine"));
    }
    function sfxStart() {
      ensureAudio();
      [659, 659, 659].forEach((f, i) => tone(f, i * 0.16, 0.14, 0.12, "triangle"));
      [659, 784, 523, 587, 659].forEach((f, i) => tone(f, 0.5 + i * 0.12, 0.16, 0.12, "triangle"));
      sfxBells(0.5);
    }
    function sfxCatch(n) {
      const base = 560 + (n % 5) * 70;
      tone(base, 0, 0.09, 0.14, "sine");
      tone(base * 1.5, 0.07, 0.16, 0.13, "sine");
      tone(base * 2, 0.14, 0.14, 0.08, "triangle");
      sfxBells(0.05);
    }
    function sfxStar() {
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.05, 0.16, 0.11, "sine"));
    }
    function sfxBoing() {
      tone(180, 0, 0.32, 0.18, "sine", 620);
      tone(620, 0.3, 0.12, 0.08, "triangle", 300);
    }
    function sfxSplash() {
      noiseBurst(0, 0.28, 0.18, 1800);
      tone(500, 0.02, 0.2, 0.08, "sine", 200);
    }
    function sfxGiggle() {
      [700, 880, 760, 940, 820].forEach((f, i) => tone(f, i * 0.08, 0.07, 0.1, "square"));
    }
    function sfxBark() {
      tone(420, 0, 0.09, 0.14, "square", 180);
      tone(380, 0.12, 0.09, 0.12, "square", 160);
    }
    function sfxClick() {
      tone(880, 0, 0.05, 0.07, "triangle");
    }
    function sfxBadge() {
      [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, i * 0.08, 0.22, 0.12, "triangle"));
      sfxBark();
    }
    function sfxFanfare() {
      [
        [523, 0],
        [659, 0.14],
        [784, 0.28],
        [1046, 0.42],
        [784, 0.62],
        [1046, 0.76],
        [1319, 0.92],
      ].forEach((p) => {
        tone(p[0], p[1], 0.26, 0.14, "triangle");
        tone(p[0] / 2, p[1], 0.26, 0.06, "sine");
        sfxBells(p[1]);
      });
      [
        [659, 1.95],
        [659, 2.1],
        [659, 2.25],
        [659, 2.55],
        [659, 2.7],
        [659, 2.85],
        [659, 3.15],
        [784, 3.3],
        [523, 3.45],
        [587, 3.6],
        [659, 3.75],
      ].forEach((p) => {
        tone(p[0], p[1], 0.2, 0.11, "triangle");
        sfxBells(p[1]);
      });
      [523, 659, 784].forEach((f) => tone(f, 1.2, 0.7, 0.09, "triangle"));
    }
    function sfxPup(id) {
      ensureAudio();
      const j = JINGLES[id] || JINGLES.chase;
      const type = id === "rubble" ? "square" : id === "skye" ? "sine" : "triangle";
      j.forEach((p) => tone(p[0], p[1], 0.18, 0.13, type));
      if (id === "christopher" || id === "elise" || id === "yeye" || id === "nainai") sfxBells(0.45);
    }
    function speak(text, queue) {
      if (s.muted) return;
      try {
        if (!("speechSynthesis" in window)) return;
        if (!queue) window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "en-GB";
        u.rate = 0.94;
        u.pitch = 1.06;
        u.volume = 1;
        const vs = window.speechSynthesis.getVoices() || [];
        const isUk = (x) => /en[-_]GB/i.test(x.lang) || /uk english|british/i.test(x.name);
        const isMale = (x) =>
          /\b(male|daniel|arthur|oliver|malcolm|george|ryan|thomas|eddy|reed|rocko|grandpa|albert|fred|ralph)\b/i.test(
            x.name,
          );
        const v =
          vs.find((x) => isUk(x) && /google uk english female/i.test(x.name)) ||
          vs.find(
            (x) => isUk(x) && /\b(serena|kate|martha|stephanie|sonia|libby|maisie|hazel|susan|female)\b/i.test(x.name),
          ) ||
          vs.find((x) => isUk(x) && !isMale(x)) ||
          vs.find(
            (x) =>
              /^en/i.test(x.lang) &&
              /\b(serena|kate|martha|samantha|karen|moira|tessa|victoria|female)\b/i.test(x.name),
          ) ||
          vs.find((x) => isUk(x)) ||
          vs.find((x) => /^en/i.test(x.lang));
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      } catch (e) {
        void e;
      }
    }
    function stopSpeaking() {
      try {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      } catch (e) {
        void e;
      }
    }
    return {
      ensureAudio,
      tone,
      noiseBurst,
      sfxBells,
      sfxStart,
      sfxCatch,
      sfxStar,
      sfxBoing,
      sfxSplash,
      sfxGiggle,
      sfxBark,
      sfxClick,
      sfxBadge,
      sfxFanfare,
      sfxPup,
      speak,
      stopSpeaking,
    };
  }

  window.FairmontGame.createAudio = createAudio;
})();
