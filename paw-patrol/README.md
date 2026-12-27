# PAW Patrol Rescue

One game with ten shared characters, Classic / Spell Name / Color Match modes, and independent background, sound and voice choices. Everything for this game lives in this directory. The entry point is `index.html`.

## Current options

| Option | Choices |
| --- | --- |
| Background | Adventure Bay, Fairmont Christmas, Chinese New Year |
| Character | Christopher, Elise, Yeye, Nainai, Chase, Skye, Marshall, Rubble, Rocky, Zuma |
| Mode | Classic: catch ten items, with optional Endless Play; Spell Name: collect the configured name in order; Color Match: catch five objects of the target color |
| Sounds | Adventure jingles, Christmas jingles, New Year chimes |
| Voice | British English, American English, British English (gentle) |

The Background, Sounds and Voice buttons cycle through their choices. All characters and modes are available with every background. Character selection changes artwork, greetings and jingles; movement and catching rules are shared.

Direct background links use `index.html?background=adventure-bay`, `index.html?background=fairmont`, or `index.html?background=chinese-new-year`.

## Directory guide

```
paw-patrol/
├── index.html                    Page markup and explicit script loading order
├── README.md                     This guide
├── core/
│   ├── config.js                 Game settings, layout helpers and shared registries
│   ├── engine.js                 State, game loop, lifecycle and public API
│   └── storage.js                Saved choices, badges and migration of old saves
├── actions/
│   ├── movement.js               Movement, gliding and movement animation timing
│   ├── items.js                  Spawning, assisted catching, collisions and obstacle bumps
│   └── modes.js                  Mode definitions, goals, rewards and round completion
├── audio/
│   ├── presets.js                Sound style, voice and character jingle definitions
│   ├── playback.js               Shared Web Audio effects and mute handling
│   └── speech.js                 Voice selection, speech queue and cancellation
├── characters/
│   ├── catalog.js                Character definitions, lookup and greetings
│   ├── renderer.js               Shared pup renderer and dispatch to custom artwork
│   ├── christopher.js            Christopher artwork
│   ├── elise.js                  Elise artwork
│   ├── yeye.js                   Yeye artwork
│   └── nainai.js                 Nainai artwork
├── backgrounds/
│   ├── adventure-bay/background.js
│   ├── fairmont/background.js
│   └── chinese-new-year/
│       ├── background.js
│       └── styles.css            Scoped festival menu palette
├── input/controls.js             Mouse, touch, keyboard and onscreen pads
├── rendering/
│   ├── canvas.js                 Canvas primitives used by all artwork
│   ├── game.js                   HUD, player / item drawing and menu portraits
│   └── effects.js                Particles, confetti, fireworks and transient banners
├── ui/
│   ├── menu.js                   Menu buttons, responsive layout and TV navigation
│   └── styles.css                Common UI styles
└── tests/
    ├── engine.cjs                Deterministic engine / module regression checks
    └── browser.html              Browser integration checks
```

## Module boundaries

Each script has its own function scope and exports through `window.PawPatrolGame`. `core/config.js` creates the namespace and registries; domain modules populate them. The entry page loads scripts in dependency order with classic `<script defer>` tags. Keep that order when adding files so double-clicking the game still works without a server or build step.

`createGame(canvas, onChange, onFrame)` owns one state object and one animation loop. It coordinates the audio, effects, modes, renderer and input modules. Gameplay rules belong in `actions/`; artwork and sound definitions belong in their respective directories. Canvas primitives belong in `rendering/canvas.js` rather than in a particular character or background.

`onChange(state)` updates the menu, while `onFrame(state)` draws visible menu portraits using the same loop. The returned instance exposes `api` and `dispose()`. Disposal cancels timers and animation, disconnects resize observation and removes gameplay input listeners. `window.PawPatrolGame.api` exposes the running instance's actions and state for browser debugging.

The background, sound style, voice and character are independent fields on state. Background animation data belongs in `state.scene`. Selecting a background initializes its scene without changing the other choices.

Input handling in `input/controls.js` records the player's intent; `actions/movement.js` applies movement, and `actions/items.js` handles spawning and collisions. `actions/modes.js` applies each mode's rules and rewards. `rendering/game.js` draws the resulting state, while `rendering/effects.js` updates celebration and feedback effects.

## Editing and extending

| Change | Location |
| --- | --- |
| Player name, goals, colors or world layout | `core/config.js` |
| Character names, colors, greetings or custom renderer selection | `characters/catalog.js` |
| A character's artwork | `characters/<name>.js` or the shared pup renderer in `characters/renderer.js` |
| Selection jingles, sound style labels or voice preferences | `audio/presets.js` |
| Sound playback or speech behavior | `audio/playback.js` or `audio/speech.js` |
| Mode labels, learning prompts, badges or round completion | `actions/modes.js` |
| Speed, spawning, catching or collisions | `actions/movement.js` or `actions/items.js` |
| Background scenery, item artwork or themed greetings | `backgrounds/<name>/background.js` |
| Background-specific menu palette | `backgrounds/<name>/styles.css` |
| HUD, portraits or celebration effects | `rendering/game.js` or `rendering/effects.js` |
| Menu behavior or sizing | `ui/menu.js` and `ui/styles.css` |

### Adding a character

Add its definition to `characters/catalog.js`. Ordinary pups reuse the shared renderer; a custom character supplies `draw(context, x, feetY, options)` through its catalog entry. Put custom artwork in its own file and load it before the catalog in `index.html`. Jingles are keyed by character ID in `audio/presets.js`.

### Adding a background

Register a new entry in `PawPatrolGame.BACKGROUNDS` from `backgrounds/<name>/background.js` and load it before the game starts. The Background button automatically includes the new entry. Co-locate its optional stylesheet and scope selectors under `.game[data-background="<id>"]` so other backgrounds retain their own palettes.

A background supplies:

- Display text: `label`, `eyebrow`, `greeting`, `location`, `celebrationLine`, `cheers`, and optional per-character `greetings`.
- Item definitions: `good` entries with `word` and spawn `weight`; `silly` and `spinning` kind lists; `obstacleEffects`; `colorShapes`; and `classicIcon`.
- `festive`, which enables the pups' Christmas hats.
- `init(state)`, `update(state, dt)` and `draw(context, state)`. Store scene animation data in `state.scene`; `dt` is seconds.
- `drawItem(context, state, item)`, which draws an item centered at the origin using `item.r`. Support the background's item kinds plus `letter` and `color`. The common renderer handles position, glow, target hints and labels.

The Chinese New Year scenery was extracted from `lfang/v2`. It reuses Fairmont's item artwork and particle callbacks, so the Fairmont module loads first. All backgrounds use the same characters, physics and learning rules.

### Audio and saved progress

Sound styles point to palettes in `audio/presets.js`. New Year chimes share the Fairmont notes, matching the standalone source. Voice presets request the available British or American system voices; the gentle British preset uses rate 0.9 and pitch 1.0. Voice selection falls back to another available English voice when needed. There is no continuous soundtrack.

The save key remains `christophers-paw-patrol-v2`. When there is no combined save, `core/storage.js` imports `christophers-paw-patrol-v1` and `christopherFairmontXmasV1`, adds earned badges and retains the higher mission number. It leaves the old keys intact. Saved preferences include character, background, sound style, voice, mode, mute and Endless Play. A background query parameter overrides the saved background while retaining saved sound and voice choices.

## Checks

From the repository root, run `node paw-patrol/tests/engine.cjs`. From this directory, run `node tests/engine.cjs`. Node.js is required; no package installation is needed. These checks use a deterministic clock and in-memory canvas / browser APIs, exercise every registered background and mode, and leave your saves untouched. They check drawing calls and audio scheduling, not visual appearance or audible output.

For browser checks, serve the repository with `python3 -m http.server 8000` and open <http://localhost:8000/paw-patrol/tests/browser.html>. The page temporarily uses the game save keys and restores them after the run; let it finish before closing the page.
