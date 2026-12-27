(function () {
  "use strict";

  // Speech synthesis and cancellation using the selected voice preset.
  const { VOICES } = window.PawPatrolGame;

  function createSpeech(s) {
    function speak(text, queue) {
      if (s.muted) return;
      try {
        if (!("speechSynthesis" in window)) return;
        if (!queue) window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const settings = VOICES[s.voice];
        u.lang = settings.lang;
        u.rate = settings.rate;
        u.pitch = settings.pitch;
        u.volume = 1;
        const voices = window.speechSynthesis.getVoices() || [];
        const matchesLanguage = (v) => v.lang.toLowerCase().replace("_", "-") === settings.lang.toLowerCase();
        const voice = voices.find((v) => matchesLanguage(v) && settings.preferred.test(v.name)) ||
          voices.find(matchesLanguage) || voices.find((v) => /^en/i.test(v.lang));
        if (voice) u.voice = voice;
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
    return { speak, stopSpeaking };
  }

  Object.assign(window.PawPatrolGame, { createSpeech });
})();
