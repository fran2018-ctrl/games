# Christopher's Games

Three browser games and a menu page. Everything is plain HTML, CSS and classic JavaScript, with **no build step or internet connection required**.

- [PAW Patrol Rescue](paw-patrol/index.html): ten characters, three modes, and selectable backgrounds, sounds and voices.
- [PAW Patrol: AI Buzzword Dodge](paw-patrol-buzzword-dodge/index.html).
- [AI Buzzword Dodge](buzzword-dodge/index.html).

PAW Patrol Rescue shares its characters and gameplay across three backgrounds: **Adventure Bay**, **Fairmont Christmas**, and **Chinese New Year**. Background, sound style, and voice can be selected independently from its title screen.

## Repository layout

```
games/
├── index.html                    Game menu
├── css/                          Menu styles
├── js/                           Menu navigation
├── paw-patrol/                   PAW Patrol Rescue
│   ├── index.html               Game entry point and script loading order
│   ├── README.md                Game architecture and extension guide
│   ├── actions/                 Movement, items, collisions and game modes
│   ├── audio/                   Sound presets, playback and speech
│   ├── backgrounds/             Per-background code and optional styles
│   ├── characters/              Shared catalog and character artwork
│   ├── core/                    Configuration, engine and saved progress
│   ├── input/                   Mouse, keyboard, remote and touch controls
│   ├── rendering/               Canvas helpers, HUD, portraits and effects
│   ├── ui/                      Menus and common styles
│   └── tests/                   Engine and browser checks
├── paw-patrol-buzzword-dodge/     Separate PAW Patrol buzzword game
└── buzzword-dodge/                Original buzzword game
```

PAW Patrol Rescue's directory guide and extension instructions are in [paw-patrol/README.md](paw-patrol/README.md).

## Play locally

Double-click `index.html` for the menu or `paw-patrol/index.html` for PAW Patrol Rescue. Classic scripts allow play directly through `file://`.

To use a local web server, run this from the repository root:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/> for the menu or <http://localhost:8000/paw-patrol/> for PAW Patrol Rescue.

In PAW Patrol Rescue, menu arrows and OK / Enter work with a keyboard or TV remote. During play, use Left / Right or A / D to steer, and Back / Escape to return to options. Mouse movement steers without clicking; touch supports tapping, dragging and onscreen buttons. Press M or use the Sound button to toggle audio. Sound starts after a user interaction.

## Check PAW Patrol Rescue

```sh
node paw-patrol/tests/engine.cjs
```

This command requires Node.js and no package installation. The checks use in-memory browser and canvas APIs to exercise all backgrounds, characters, modes, controls, audio presets and saved-progress migration; they do not validate the visual layout or audible output.

For browser integration checks, start the server above and open <http://localhost:8000/paw-patrol/tests/browser.html>. Those checks temporarily use the game's save keys and restore their previous values after the run; let them finish before closing the page.

## Publishing

Publish the repository root as a static site. Keep `index.html`, the menu's `css/` and `js/`, and all three game directories together so relative links and assets resolve. There is no generated build output.

For GitHub Pages, publish the root of the branch containing the version you want to deploy. The menu is at the site's base URL, and PAW Patrol Rescue is at `<site-base>/paw-patrol/index.html`.
