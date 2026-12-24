(() => {
  const overlay = document.getElementById("libraryEntry");
  if (!overlay) return;
  const status = document.getElementById("libraryEntryStatus");
  const messages = ["Opening the archives", "Loading your books", "Preparing the reading room", "Your library is ready"];
  let step = 0;
  let finished = false;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const advance = () => {
    if (finished || !status) return;
    step = Math.min(step + 1, messages.length - 1);
    status.textContent = messages[step];
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    overlay.classList.add("is-leaving");
    window.setTimeout(() => overlay.remove(), reduced ? 80 : 420);
  };
  if (reduced) {
    window.setTimeout(finish, 260);
    return;
  }
  window.setTimeout(() => { advance(); window.setTimeout(advance, 520); window.setTimeout(advance, 1040); }, 520);
  window.addEventListener("load", () => window.setTimeout(finish, 380), { once: true });
  window.setTimeout(finish, 3100);
})();
