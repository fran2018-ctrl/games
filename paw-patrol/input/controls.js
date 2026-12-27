(function () {
  "use strict";

  // Fairmont tap/hold steering, plus mouse hover steering. Coordinates are local to the canvas.
  const { clamp } = window.PawPatrolGame;

  function bindInput(canvas, s, audio) {
    const listeners = [];
    const listen = (target, event, handler) => {
      target.addEventListener(event, handler);
      listeners.push(() => target.removeEventListener(event, handler));
    };
    let active = false;
    let pointerId = null;
    const heldSince = { left: 0, right: 0 };
    const local = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * s.W / rect.width,
        y: (e.clientY - rect.top) * s.H / rect.height,
      };
    };

    listen(canvas, "pointerdown", (e) => {
      audio.ensureAudio();
      if (s.screen !== "play") return;
      active = true;
      pointerId = e.pointerId;
      const point = local(e);
      s.stepDir = s.stepT = 0;
      s.targetX = point.x;
      s.ripples.push({ ...point, life: 0.5, tap: true });
      e.preventDefault();
    });
    listen(window, "pointermove", (e) => {
      if (s.screen !== "play") return;
      const dragging = active && e.pointerId === pointerId;
      const hovering = e.pointerType === "mouse" && e.target === canvas;
      if (dragging || hovering) {
        s.stepDir = s.stepT = 0;
        s.targetX = local(e).x;
      }
    });
    const releasePointer = (e) => {
      if (e.pointerId === pointerId) {
        active = false;
        pointerId = null;
      }
    };
    listen(window, "pointerup", releasePointer);
    listen(window, "pointercancel", releasePointer);

    const onKey = (e, down) => {
      const side = e.key === "ArrowLeft" || e.key.toLowerCase() === "a" ? "left" :
        e.key === "ArrowRight" || e.key.toLowerCase() === "d" ? "right" : null;
      if (!side) return;
      if (s.screen !== "play") {
        s.keys.left = s.keys.right = false;
        s.stepDir = 0;
        return;
      }
      const dir = side === "left" ? -1 : 1;
      if (down) {
        e.preventDefault();
        if (e.repeat) return;
        heldSince[side] = performance.now();
        if (!s.keys[side]) {
          const from = s.stepDir === dir && s.targetX != null ? s.targetX : s.px;
          s.stepDir = dir;
          s.stepT = 0.9;
          s.targetX = clamp(from + dir * Math.max(110, s.W * 0.16), 30, s.W - 30);
        }
        s.keys[side] = true;
      } else {
        s.keys[side] = false;
        if (s.stepDir === dir && performance.now() - heldSince[side] > 260) {
          s.stepDir = s.stepT = 0;
          s.targetX = null;
        }
      }
    };
    listen(window, "keydown", (e) => onKey(e, true));
    listen(window, "keyup", (e) => onKey(e, false));

    for (const side of ["left", "right"]) {
      const button = document.getElementById("pad-" + side);
      listen(button, "pointerdown", (e) => {
        e.preventDefault();
        s.pad[side] = true;
        s.targetX = null;
        button.setPointerCapture(e.pointerId);
      });
      const release = () => { s.pad[side] = false; };
      listen(button, "pointerup", release);
      listen(button, "pointercancel", release);
      listen(button, "lostpointercapture", release);
    }
    listen(window, "blur", () => {
      s.keys.left = s.keys.right = s.pad.left = s.pad.right = false;
      s.stepDir = s.stepT = s.pvx = 0;
      s.targetX = null;
      active = false;
      pointerId = null;
    });

    return () => listeners.forEach((remove) => remove());
  }

  Object.assign(window.PawPatrolGame, { bindInput });
})();
