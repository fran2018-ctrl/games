// =====================================================================
// menu.js - Smart TV remote / keyboard navigation for the games menu.
// Arrow keys move the gold highlight between the four game cards,
// Enter / OK opens the highlighted game.
// =====================================================================
(function () {
  "use strict";

  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-tv]"));

  function focusFirst() {
    if (cards.length && document.activeElement === document.body) cards[0].focus({ preventScroll: true });
  }
  window.setTimeout(focusFirst, 60);

  window.addEventListener("keydown", function (e) {
    var k = e.key;
    var i = cards.indexOf(document.activeElement);
    var cols = window.innerWidth > 640 ? 2 : 1;
    var next = null;
    if (k === "ArrowRight") next = i < 0 ? 0 : Math.min(cards.length - 1, i + 1);
    else if (k === "ArrowLeft") next = i < 0 ? 0 : Math.max(0, i - 1);
    else if (k === "ArrowDown") next = i < 0 ? 0 : Math.min(cards.length - 1, i + cols);
    else if (k === "ArrowUp") next = i < 0 ? 0 : Math.max(0, i - cols);
    if (next !== null) {
      e.preventDefault();
      cards[next].focus({ preventScroll: true });
      return;
    }
    if ((k === "Enter" || k === " ") && i < 0) {
      e.preventDefault();
      cards[0].focus();
    }
  });
})();
