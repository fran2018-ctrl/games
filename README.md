# Christopher's Games

Three browser games and a menu page. Everything is plain HTML, CSS and classic JavaScript, with **no build step or internet connection required**.

Christopher's PAW Patrol Rescue combines the former Adventure Bay and Fairmont Christmas games. Pick a background, sound style and preferred voice on its title screen; each option button cycles through the available choices. All ten characters and all three game modes work with every background, including the Chinese New Year festival extracted from `lfang/v2`. The old Fairmont URL opens this game with Christmas selected.

## Folder structure

```
games/
├── index.html                         Menu for the three games
├── css/styles.css                     Menu styles
├── js/menu.js                         Menu TV / keyboard navigation
├── christophers-paw-patrol/
│   ├── index.html                     Shared game page and script loading order
│   ├── css/styles.css                 Fairmont-style menus and responsive layout
│   ├── css/backgrounds/               Background-specific menu palettes
│   └── js/
│       ├── config.js                  Goals, colors, mode labels and option registries
│       ├── characters.js              All ten characters, artwork, drawing helpers and jingles
│       ├── backgrounds/
│       │   ├── adventure-bay.js       Adventure Bay scenery and item artwork
│       │   ├── fairmont.js            Hotel, Christmas scenery and item artwork
│       │   └── chinese-new-year.js    Lanterns, pagoda, blossoms and festival fireworks
│       ├── storage.js                 Saved options / progress and import of the two old saves
│       ├── audio.js                   Shared Web Audio effects and speech
│       ├── modes.js                   Classic, spelling and color-matching rules
│       ├── render.js                  Shared canvas HUD, item effects and character animation
│       ├── input.js                   Mouse, touch, keyboard and onscreen pads
│       ├── engine.js                  Game state, loop, physics, timers and public actions
│       └── ui.js                      Character / mode / option buttons and TV navigation
├── christophers-fairmont-christmas/
│   └── index.html                     Compatibility link into PAW Patrol Rescue
├── paw-patrol-buzzword-dodge/           Separate buzzword-dodging game
├── buzzword-dodge/                     Original buzzword-dodging game
└── tests/
    ├── paw-patrol.cjs                  Engine, modes, input, audio and save checks
    └── paw-patrol.html                 Browser regression checks
```

## Where to edit things

The paths below are relative to `christophers-paw-patrol/`.

| Change | File |
| --- | --- |
| Player name, goals, colors, mode labels or voice preferences | `js/config.js` |
| Character names, default greetings, colors, artwork or selection jingles | `js/characters.js` |
| Background artwork, holiday outfits, item weights / artwork or themed greetings | `js/backgrounds/<background>.js` |
| Background-specific menu palette | `css/backgrounds/<background>.css` |
| Sound effects, sound styles or speech playback | `js/audio.js` |
| Game rules, learning prompts, badges or round completion | `js/modes.js` |
| Movement speed, collisions or game lifecycle | `js/engine.js` |
| Pointer / keyboard handling and touch pads | `js/input.js` |
| Gameplay HUD, particle rendering, portraits or trophy | `js/render.js` |
| Menu behavior, option buttons or TV navigation | `js/ui.js` |
| Menu colors, sizing and layout | `css/styles.css` |
| Page markup and script order | `index.html` |

### Module boundaries

Each JavaScript file has its own function scope and exports through `window.PawPatrolGame`. The entry page loads scripts in dependency order with classic `<script defer>` tags, so double-clicking the page still works through `file://`. Keep this order when adding files.

`createGame(canvas, onChange, onFrame)` owns one state object and one animation loop. It creates the audio, mode and renderer helpers and binds input. `onChange(state)` updates the menu; `onFrame(state)` draws visible menu portraits using the same loop. The returned instance exposes `api` and `dispose()`; disposal cancels timers / animation, disconnects resize observation and removes gameplay input listeners. `window.PawPatrolGame.api` exposes the running instance's actions and state for browser debugging.

The background, sound style, voice and character are independent fields on that state. Scene animation data belongs in `state.scene`; game rules belong in `modes.js`. Selecting a background resets its scene without changing the other choices. Controls use Fairmont's short-press glide, hold-to-steer and remote menu navigation, with mouse following available without a click.

### Adding a background

Use one of the existing background files as a reference. Register a new entry in `PawPatrolGame.BACKGROUNDS` and load that file before `storage.js` in the entry page. The Background button automatically includes it. Load any background-specific CSS from the entry page, and scope its selectors under `.game[data-background="<id>"]` so switching backgrounds restores the other palettes.

The Chinese New Year module reuses Fairmont's item definitions, item renderer, and particle initialization / update callbacks. Only its festival scenery, greetings and menu palette are separate; adding it does not duplicate characters, physics or game modes.

A background supplies:

- `label`, `eyebrow`, `greeting`, `location`, `celebrationLine` and `cheers` for display text.
- `festive` to enable the pups' Christmas hats, and optional `greetings` keyed by character ID.
- `good` items keyed by kind, each with a `word` and spawn `weight`; `silly` obstacle kinds; `spinning` item kinds.
- `obstacleEffects`, keyed by obstacle kind, with optional `splash`, `bells` and particle `colors`.
- `colorShapes` and `classicIcon` for learning items and menu previews.
- `init(state)` to initialize `state.scene`, `update(state, dt)` to animate it, and `draw(context, state)` to paint the backdrop. `dt` is seconds; these methods share the engine's canvas coordinates and layout helpers.
- `drawItem(context, state, item)` to draw an item centered at the canvas origin using `item.r`. Implement the background's good / silly kinds plus `letter` and `color`. The shared renderer handles positioning, glow, target hints and labels.

Backgrounds reuse the character library and cannot change the catching / learning rules. A new ordinary pup can use the existing drawing code with a new catalog entry. A custom character can provide `draw(context, x, feetY, options)` on its entry; the shared movement, animation timing and game rules continue to apply.

### Audio and saved progress

The Sounds button selects Adventure jingles, Christmas jingles or New Year chimes. New Year chimes reuse the Christmas notes, matching the standalone `lfang/v2` version. The Voice button requests British English, American English or the slower British preset from that version (rate 0.9, pitch 1.0), using voices available on the device. Sound effects, speech and mute use the same helper across backgrounds; there is no continuous soundtrack. Sound styles in `config.js` point to an audio palette. Styles can share a palette without duplicating playback code; new playback behavior belongs in `audio.js`.

The combined save key is `christophers-paw-patrol-v2`. On first use, `storage.js` imports saved choices from the old games, adds their earned badges and retains the higher mission number. It leaves the old save keys intact. Subsequent loads use the combined save. The legacy Fairmont link overrides the selected background while retaining saved sound and voice choices.

### Checks

Run `node tests/paw-patrol.cjs` for deterministic checks of the engine, rendering calls, modes, inputs, speech preferences and saved-progress migration. These use in-memory canvas / browser stubs and do not change your saves.

Start the local server below, then open `http://localhost:8000/tests/paw-patrol.html`. The page checks every registered background and all three modes, wrong catches, Endless Play, independent options, character selection, input behavior, timer cleanup, saved-progress import and the old Fairmont URL. It temporarily uses the game's save keys and restores their previous values after the run; let the checks finish before closing the page.

## Play on this computer

- **Double-click** `index.html` in this folder to open the menu, or double-click a game's `index.html` to open that game directly. It opens in Safari, Chrome, Edge or Firefox.
- Or run a small local web server (the same way GitHub Pages serves the files):

  ```
  cd /path/to/games
  python3 -m http.server 8000
  ```

  Then open <http://localhost:8000/> in the browser.

Sound starts after the first click, tap or key press, because browsers block audio until you interact with the page.

### Smart TV

Open the GitHub Pages link (below) in the TV's web browser. On the menu and title screens, use the remote's arrow keys to move the gold highlight and press OK / Enter to choose. During play, tap or hold Left / Right to steer, and press Back to return to the title screen.

## Put it on GitHub

1. Create a new repository on GitHub (for example `games`).
2. Upload the contents of this folder so `index.html` and the game folders are at the top level of the repository, then commit. From the command line, inside this folder:

   ```
   git init
   git add .
   git commit -m "Add games"
   git branch -M main
   git remote add origin https://github.com/<your-username>/games.git
   git push -u origin main
   ```

## Play from a web link with GitHub Pages

1. In the repository, open **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose branch **main** and folder **/ (root)**, then click **Save**.
3. After a minute the site is live at `https://<your-username>.github.io/games/`. The menu links to each game, and each game also has its own link, for example `https://<your-username>.github.io/games/christophers-paw-patrol/index.html`.
