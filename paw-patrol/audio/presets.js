(function () {
  "use strict";

  // Sound styles, voice preferences and character selection jingles.
  const { SOUND_STYLES, VOICES } = window.PawPatrolGame;

  Object.assign(SOUND_STYLES, {
    adventure: { label: "Adventure jingles", palette: "adventure" },
    christmas: { label: "Christmas jingles", palette: "christmas" },
    // lfang/v2 used the same notes as Fairmont, with a different label and speech preset.
    "new-year": { label: "New Year chimes", palette: "christmas" },
  });

  Object.assign(VOICES, {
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
  });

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

  Object.assign(window.PawPatrolGame, { JINGLES });
})();
