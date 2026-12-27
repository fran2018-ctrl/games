(function () {
  "use strict";

  // One save for the combined game. Import the two old saves once, keeping their badges.
  const { SAVE_KEY, BACKGROUNDS, SOUND_STYLES, VOICES, MODES, characterById } = window.PawPatrolGame;
  const count = (value, minimum = 0) => Math.max(minimum, Math.floor(Number(value) || 0));

  function readSave(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value && typeof value === "object" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function loadSave() {
    const saved = readSave(SAVE_KEY);
    const paw = saved ? null : readSave("christophers-paw-patrol-v1");
    const fairmont = saved ? null : readSave("christopherFairmontXmasV1");
    const requested = new URLSearchParams(window.location.search).get("background");
    const legacy = requested === "fairmont" ? fairmont || paw : paw || fairmont;
    const data = saved || legacy || {};
    const background = BACKGROUNDS[requested] ? requested :
      BACKGROUNDS[data.background] ? data.background : legacy === fairmont && fairmont ? "fairmont" : "adventure-bay";
    const festive = BACKGROUNDS[background].festive;
    return {
      character: characterById(data.character || data.pup || (festive ? "christopher" : "chase")).id,
      background,
      soundStyle: SOUND_STYLES[data.soundStyle] ? data.soundStyle : festive ? "christmas" : "adventure",
      voice: VOICES[data.voice] ? data.voice : festive ? "british" : "american",
      game: MODES.some((mode) => mode[0] === data.game) ? data.game : "classic",
      muted: Boolean(data.muted),
      endless: Boolean(data.endless),
      badges: saved ? count(saved.badges) : count(paw && paw.badges) + count(fairmont && fairmont.badges),
      mission: saved ? count(saved.mission, 1) : Math.max(count(paw && paw.mission, 1), count(fairmont && fairmont.mission, 1)),
    };
  }

  function saveProgress(s) {
    const { character, background, soundStyle, voice, game, muted, endless, badges, mission } = s;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        character, background, soundStyle, voice, game, muted, endless, badges, mission,
      }));
    } catch (error) {
      // Play still works when the browser disables local storage.
    }
  }

  Object.assign(window.PawPatrolGame, { loadSave, saveProgress });
})();
