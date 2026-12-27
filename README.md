# Christopher's Games

Three browser games and a menu page. Everything is plain HTML, CSS and classic JavaScript, with **no build step or internet connection required**.

- [PAW Patrol Rescue](paw-patrol/index.html): ten characters, three modes, and selectable backgrounds, sounds and voices.
- [PAW Patrol: AI Buzzword Dodge](paw-patrol-buzzword-dodge/index.html).
- [AI Buzzword Dodge](buzzword-dodge/index.html).

## Repository layout

```
games/
├── index.html                    Game menu
├── css/                          Menu styles
├── js/                           Menu navigation
├── paw-patrol/                   PAW Patrol Rescue: all source, backgrounds, tests and developer docs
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

Open <http://localhost:8000/>. Sound starts after the first click, tap or key press. PAW Patrol menus support remote arrows and OK / Enter; use Left / Right during play and Back to return to options. Mouse movement steers without clicking, and touch supports tapping and dragging.

## Check PAW Patrol Rescue

```sh
node paw-patrol/tests/engine.cjs
```

The dependency-free checks use in-memory browser and canvas APIs. For the browser checks, start the server above and open <http://localhost:8000/paw-patrol/tests/browser.html>. Those checks temporarily use the game's save keys and restore their previous values after the run; let them finish before closing the page.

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
3. After a minute the site is live at `https://<your-username>.github.io/games/`. The menu links to each game, and each game also has its own link, for example `https://<your-username>.github.io/games/paw-patrol/index.html`.
