(function () {
  "use strict";

  // Fairmont menus, responsive layout and TV navigation, shared across all backgrounds.
  const {
    CHARACTERS, MODES, BACKGROUNDS, OPTIONS, characterById, characterGreeting, drawPortrait,
    createGame
  } = window.PawPatrolGame;

  function startApp() {
    const root = document.getElementById("game");
    const canvas = document.getElementById("playfield");
    const $ = (sel) => root.querySelector(sel);
    const $$ = (sel) => Array.from(root.querySelectorAll(sel));

    let api = null;
    let view = null;
    const vp = { w: 390, h: 844 };

    // ---- character cards (built from the shared character catalog) ----
    const characterGrid = $("#character-grid");
    CHARACTERS.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "character-card";
      b.dataset.tv = "character-" + p.id;
      b.dataset.character = p.id;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.setAttribute("aria-label", p.role ? p.name + " " + p.role : p.name);
      b.innerHTML =
        '<span class="star" aria-hidden="true">\u2605</span><canvas class="portrait" data-portrait="' +
        p.id +
        '" aria-hidden="true"></canvas>' +
        '<span class="character-name"></span>' +
        (p.role ? '<span class="character-role"></span>' : "");
      b.querySelector(".character-name").textContent = p.name;
      if (p.role) b.querySelector(".character-role").textContent = p.role;
      b.addEventListener("click", () => call((a) => a.chooseCharacter(p.id)));
      characterGrid.appendChild(b);
    });

    // ---- mode cards ----
    const modeGrid = $("#mode-grid");
    MODES.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mode-card";
      b.dataset.tv = "mode-" + m[0];
      b.dataset.mode = m[0];
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.innerHTML =
        '<span class="star" aria-hidden="true">\u2605</span><canvas class="portrait" data-portrait="mode-' +
        m[0] +
        '" aria-hidden="true"></canvas>' +
        '<span class="mode-name"></span><span class="mode-desc"></span>';
      b.querySelector(".mode-name").textContent = m[1];
      b.querySelector(".mode-desc").textContent = m[2];
      b.addEventListener("click", () => call((a) => a.chooseGame(m[0])));
      modeGrid.appendChild(b);
    });

    const call = (fn) => {
      if (api) fn(api);
    };

    // Options use ordinary buttons so arrow keys and a TV remote work consistently.
    Object.entries(OPTIONS).forEach(([key, option]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option-button";
      button.dataset.tv = "option-" + key;
      button.dataset.option = key;
      const label = document.createElement("span");
      label.className = "option-label";
      label.textContent = option.label;
      const value = document.createElement("span");
      value.className = "option-value";
      button.append(label, value);
      button.addEventListener("click", () => call((a) => a.cycleOption(key)));
      $("#game-options").appendChild(button);
    });

    // ---- buttons ----
    $$("[data-action=mute]").forEach((b) => b.addEventListener("click", () => call((a) => a.mute())));
    $("[data-action=title]").addEventListener("click", () => call((a) => a.title()));
    $("[data-action=play]").addEventListener("click", () => call((a) => a.start()));
    $("[data-action=endless]").addEventListener("click", () => call((a) => a.endless()));
    $("[data-action=again]").addEventListener("click", () =>
      call((a) => {
        const st = a.state;
        if (st.game === "classic") st.mission += 1;
        a.start();
      }),
    );
    $("[data-action=ctitle]").addEventListener("click", () => call((a) => a.title()));

    // ---- responsive sizing (same rules as the online version) ----
    const portraits = $$("canvas.portrait");
    function layout() {
      const r = root.getBoundingClientRect();
      vp.w = r.width;
      vp.h = r.height;
      const big = vp.w >= 1000 && vp.h >= 600;
      const short = vp.h < 720;
      const k = big
        ? Math.max(1, Math.min(1.4, vp.h / 800, vp.w / 1000))
        : vp.w < 380
          ? 0.86
          : vp.h < 640
            ? 0.82
            : short
              ? 0.9
              : 1;
      const cardW = big ? Math.round(Math.min(vp.w * 0.86, 640 * k + 60)) : 520;
      const narrow = vp.w < 380;
      const pk = vp.h < 680 ? 0.72 : vp.h < 800 ? 0.7 : 1;
      const compact = vp.h < 800;
      root.classList.toggle("big", big);
      root.classList.toggle("compact", compact);
      root.style.setProperty("--k", String(k));
      root.style.setProperty("--card-w", big ? cardW + "px" : "min(100%, 520px)");
      root.style.setProperty("--cele-w", big ? Math.round(cardW * 0.9) + "px" : "min(100%, 480px)");
      root.style.setProperty("--cele-title", (big ? 34 * k : Math.min(32, vp.w / 12)) + "px");
      const pw = Math.round((narrow ? 50 : 64) * k * pk),
        ph = Math.round((narrow ? 64 : 78) * k * pk);
      const mh = Math.round(42 * k),
        th = Math.round(Math.min(200, vp.h * 0.28));
      $$("canvas.portrait").forEach((c) => {
        const id = c.dataset.portrait;
        let w = pw,
          h = ph;
        if (id.indexOf("mode-") === 0) {
          w = 60;
          h = mh;
        }
        if (id === "trophy") {
          w = 220;
          h = th;
        }
        if (c.dataset.w !== String(w) || c.dataset.h !== String(h)) {
          c.dataset.w = String(w);
          c.dataset.h = String(h);
          c.width = w * 2;
          c.height = h * 2;
          c.style.width = w + "px";
          c.style.height = h + "px";
        }
      });
    }

    // ---- keep the screens in sync with the game state ----
    let lastScreen = null;
    function render() {
      root.dataset.screen = view.screen;
      root.dataset.background = view.background;
      const background = BACKGROUNDS[view.background];
      $(".eyebrow").textContent = background.eyebrow;
      $(".greeting").textContent = background.greeting;
      $$("[data-option]").forEach((button) => {
        const key = button.dataset.option;
        const option = OPTIONS[key];
        const label = option.choices[view[key]].label;
        button.querySelector(".option-value").textContent = label;
        button.setAttribute("aria-label", option.label + ": " + label + ". Press to change.");
      });
      $("#title-screen").hidden = view.screen !== "title";
      $("#celebrate-screen").hidden = view.screen !== "celebrate";
      $("#play-controls").hidden = view.screen !== "play";

      $$(".character-card").forEach((b) => {
        const sel = b.dataset.character === view.character;
        b.classList.toggle("selected", sel);
        b.setAttribute("aria-checked", String(sel));
      });
      $$(".mode-card").forEach((b) => {
        const sel = b.dataset.mode === view.game;
        b.classList.toggle("selected", sel);
        b.setAttribute("aria-checked", String(sel));
      });
      const p = characterById(view.character);
      $("#character-says").textContent = characterGreeting(view);
      const human = p.human;
      $("#hint-text").textContent =
        "Move your mouse or tap to send " + (human ? p.name : "your pup") + "! Catch the treats!";
      $$("[data-action=mute]").forEach((b) => {
        if (b.dataset.where === "title") b.textContent = view.muted ? "\ud83d\udd07" : "\ud83d\udd0a";
        else b.textContent = view.muted ? "\ud83d\udd07 MUTED" : "\ud83d\udd0a SOUND";
        b.setAttribute("aria-pressed", String(view.muted));
      });
      $("#endless-toggle").hidden = view.game !== "classic";
      $("#endless-toggle").setAttribute("aria-pressed", String(view.endless));
      $("#endless-toggle").classList.toggle("on", view.endless);
      $("#endless-label").textContent = "Endless Play: " + (view.endless ? "ON" : "OFF");
      $("#done-title").textContent = view.done.title;
      $("#done-line").textContent = view.done.line;
      $("#done-sub").textContent = view.done.sub;

      if (lastScreen !== view.screen) {
        lastScreen = view.screen;
        setTimeout(focusDefault, 60);
        setTimeout(focusDefault, 350);
      }
    }

    const inst = createGame(canvas, (s) => {
      view = s;
      render();
    }, (s) => {
      if (s.screen !== "play") {
        portraits.forEach((c) => {
          if (c.getClientRects().length) drawPortrait(c, s, c.dataset.portrait);
        });
      }
    });
    api = inst.api;
    window.PawPatrolGame.api = api;
    layout();
    new ResizeObserver(layout).observe(root);

    // ---- Smart TV remote / keyboard D-pad navigation for the menu screens ----
    const items = () => $$("[data-tv]").filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
    const current = () => {
      const a = document.activeElement;
      if (a && root.contains(a) && a.hasAttribute("data-tv")) return a;
      return null;
    };
    function focusDefault() {
      const scr = view.screen;
      if (scr === "play") {
        const a = document.activeElement;
        if (a && a !== document.body && a.blur) a.blur();
        return;
      }
      const el = root.querySelector('[data-tv="' + (scr === "celebrate" ? "again" : "play") + '"]');
      if (el) el.focus({ preventScroll: true });
    }
    function move(dir) {
      const list = items();
      if (!list.length) return;
      const cur = current();
      if (!cur) {
        focusDefault();
        return;
      }
      const c = cur.getBoundingClientRect(),
        cx = c.left + c.width / 2,
        cy = c.top + c.height / 2;
      let best = null,
        bestScore = Infinity;
      for (const el of list) {
        if (el === cur) continue;
        const r = el.getBoundingClientRect(),
          x = r.left + r.width / 2,
          y = r.top + r.height / 2;
        const dx = x - cx,
          dy = y - cy;
        let primary = 0,
          secondary = 0;
        if (dir === "left") {
          primary = -dx;
          secondary = Math.abs(dy);
        } else if (dir === "right") {
          primary = dx;
          secondary = Math.abs(dy);
        } else if (dir === "up") {
          primary = -dy;
          secondary = Math.abs(dx);
        } else {
          primary = dy;
          secondary = Math.abs(dx);
        }
        if (primary < 6) continue;
        const score = primary + secondary * 2.5;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      if (best) {
        best.focus({ preventScroll: true });
        best.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    window.addEventListener("keydown", (e) => {
      if ((e.key === "m" || e.key === "M") && !e.repeat) {
        e.preventDefault();
        api.mute();
        return;
      }
      const scr = view.screen;
      const k = e.key;
      const isBack = k === "Escape" || k === "Backspace" || k === "GoBack" || k === "BrowserBack";
      if (scr === "play") {
        if (isBack) {
          e.preventDefault();
          if (api) api.title();
        }
        return; // left / right steering is handled by the game engine
      }
      const dir =
        k === "ArrowUp"
          ? "up"
          : k === "ArrowDown"
            ? "down"
            : k === "ArrowLeft"
              ? "left"
              : k === "ArrowRight"
                ? "right"
                : null;
      if (dir) {
        e.preventDefault();
        move(dir);
        return;
      }
      if (k === "Enter" || k === " " || k === "Spacebar") {
        const cur = current();
        e.preventDefault();
        if (e.repeat) return;
        if (cur) cur.click();
        else focusDefault();
        return;
      }
      if (isBack && scr === "celebrate" && api) {
        e.preventDefault();
        api.title();
      }
    });
    setTimeout(focusDefault, 60);
    setTimeout(focusDefault, 350);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startApp);
  else startApp();
})();
