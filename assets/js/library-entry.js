(() => {
  const overlay = document.getElementById("libraryEntry");
  if (!overlay) return;
  const status = document.getElementById("libraryEntryStatus");
  const messages = ["Opening the archives", "Loading your books", "Preparing the reading room", "Your library is ready"];
  let step = 0;
  let loaded = false;
  let sequenceComplete = false;
  let finished = false;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finish = () => {
    if (finished) return;
    finished = true;
    overlay.classList.add("is-leaving");
    window.setTimeout(() => overlay.remove(), reduced ? 80 : 420);
  };
  const checkReady = () => {
    if (loaded && sequenceComplete) finish();
  };
  const advance = () => {
    if (finished || !status) return;
    if (step < messages.length - 1) {
      step += 1;
      status.textContent = messages[step];
      window.setTimeout(advance, 560);
    } else {
      sequenceComplete = true;
      checkReady();
    }
  };
  if (reduced) {
    window.setTimeout(finish, 260);
    return;
  }
  window.setTimeout(advance, 560);
  window.addEventListener("load", () => {
    loaded = true;
    checkReady();
  }, { once: true });
  window.setTimeout(finish, 3600);
})();
