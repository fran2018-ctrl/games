# Christopher's Games

Four browser games plus a menu page, organised as a small, editable codebase. There is **no build step** and **no internet connection** needed: every game is plain HTML, CSS and classic JavaScript files.

## Folder structure

```
games/
├── index.html                      Menu page linking to all four games
├── css/styles.css                  Menu styles
├── js/menu.js                      Menu TV-remote / keyboard navigation
├── README.md                       This file
├── .gitignore
│
├── christophers-fairmont-christmas/
│   ├── index.html                  Page structure (title, play controls, celebration screens)
│   ├── css/styles.css              Styles, responsive rules, gold Smart TV focus ring
│   └── js/
│       ├── config.js               Settings, the 10 characters, modes, colours, text
│       ├── characters.js           Canvas drawing helpers + art for all 10 characters
│       ├── scene.js                Fairmont Hotel San Francisco scene, gingerbread house,
│       │                           Nutcracker, tree, falling snow, falling items
│       ├── audio.js                Sound effects, sleigh-bell jingles, female British voice
│       └── game.js                 Game loop, catching, the 3 modes, menus, TV remote controls
│
├── christophers-paw-patrol/
│   ├── index.html
│   ├── css/styles.css
│   └── js/  config.js · audio.js · render.js · game.js
│
├── paw-patrol-buzzword-dodge/
│   ├── index.html
│   ├── css/styles.css
│   └── js/  config.js · audio.js · render.js · game.js
│
└── buzzword-dodge/
    ├── index.html
    ├── css/styles.css
    └── js/  config.js · game.js
```

## Where to edit things

| I want to change... | Edit |
| --- | --- |
| Character names, what they say, colours, goals, mode labels (Fairmont Christmas) | `christophers-fairmont-christmas/js/config.js` (the `PUPS` list holds all 10 characters) |
| How a character looks (Fairmont Christmas) | `christophers-fairmont-christmas/js/characters.js` (`drawChristopher`, `drawElise`, `drawYeye`, `drawNainai`, `drawPup`) |
| The hotel background, snow, treats and letters | `christophers-fairmont-christmas/js/scene.js` |
| Sound effects or the voice | `<game>/js/audio.js` (Fairmont Christmas picks a female British `en-GB` voice) |
| Game rules, speed, scoring, menus, TV remote keys | `<game>/js/game.js` |
| Colours, fonts, sizes, layout of the menus | `<game>/css/styles.css` |
| Buttons and text on the screens | `<game>/index.html` |

### How the files fit together

Each game's `index.html` loads its CSS with `<link rel="stylesheet">` and its JavaScript with classic `<script defer src="js/...">` tags, **in order**. ES modules (`<script type="module">`) are deliberately not used, because browsers block them when a page is opened directly from disk (`file://`).

- **Christopher's Fairmont Christmas** shares code through one namespace object, `window.FairmontGame`. Each file adds what it provides, e.g. `window.FairmontGame.PUPS = ...`, and later files read it with `const { PUPS } = window.FairmontGame;`. Each file is wrapped in its own function, so private helpers stay private.
- **The other three games** were split from their original single files. Their scripts share one scope (top-level `const`/`let`/`function` declarations are visible to the scripts loaded after them), and each declares a namespace object (`window.PawPatrolRescue`, `window.PawPatrolBuzzwordDodge`, `window.BuzzwordDodge`). Keep the `<script>` order in `index.html` as it is.

After editing, just reload the page in the browser.

## Play on this computer

- **Double-click** `index.html` in this folder to open the menu, or double-click a game's `index.html` to open that game directly. It opens in Safari, Chrome, Edge or Firefox.
- Or run a small local web server (the same way GitHub Pages serves the files):

  ```
  cd /Users/DeeDee/apps/games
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
3. After a minute the site is live at `https://<your-username>.github.io/games/`. The menu links to each game, and each game also has its own link, for example `https://<your-username>.github.io/games/christophers-fairmont-christmas/index.html`.
