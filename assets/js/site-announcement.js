/* Evergreen site-wide announcement for Voiceoftaade Publications. */
(function () {
  "use strict";
  function init() {
    if (!document.body) return;
    let bar = document.querySelector(".announcement");
    const header = document.querySelector(".site-header");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "announcement vt-global-announcement";
      bar.setAttribute("role", "note");
      if (header && header.parentNode) header.parentNode.insertBefore(bar, header);
      else document.body.insertBefore(bar, document.body.firstChild);
    }
    bar.classList.add("vt-global-announcement");
    bar.removeAttribute("data-seasonal-announcement");
    bar.textContent = "IDEAS · PERSPECTIVES · PURPOSE";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
