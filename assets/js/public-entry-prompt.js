/* Public homepage entry prompt: keeps the publishing site crawlable while inviting new readers to sign in first. */
(() => {
  "use strict";
  const SUPABASE_URL = "https://qnnmbngxunmjerpeoxrr.supabase.co";
  const SUPABASE_KEY = "sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67";
  const dismissedKey = "vt-public-entry-prompt-dismissed";
  const safeStore = (store, method, key, value) => {
    try { return method === "get" ? store.getItem(key) : store.setItem(key, value); }
    catch (_) { return null; }
  };
  function showPrompt() {
    if (safeStore(window.sessionStorage, "get", dismissedKey) === "yes") return;
    if (document.getElementById("vtPublicEntryPrompt")) return;
    const root = document.createElement("div");
    root.className = "vt-public-entry-prompt";
    root.id = "vtPublicEntryPrompt";
    root.innerHTML = '<section class="vt-public-entry-card" role="dialog" aria-modal="true" aria-labelledby="vtPublicEntryTitle"><span class="vt-public-entry-mark" aria-hidden="true">V</span><p class="vt-public-entry-eyebrow">VOICEOFTAADE PUBLICATIONS</p><h2 id="vtPublicEntryTitle">A place for ideas worth sharing.</h2><p>Sign in or create your reader account to enter the Voiceoftaade community. You can also explore the public books, journals and publications without an account.</p><a class="vt-public-entry-primary" href="account.html?next=community.html">Sign in or create an account <span aria-hidden="true">&nbsp;→</span></a><button class="vt-public-entry-guest" type="button" id="vtPublicEntryGuest">Explore the public website</button><small class="vt-public-entry-foot">Your reading community, conversations and reader profile are available after sign-in.</small></section>';
    document.body.appendChild(root);
    const dismiss = () => {
      safeStore(window.sessionStorage, "set", dismissedKey, "yes");
      root.remove();
    };
    document.getElementById("vtPublicEntryGuest")?.addEventListener("click", dismiss);
    root.addEventListener("keydown", event => {
      if (event.key === "Escape") dismiss();
    });
    document.getElementById("vtPublicEntryGuest")?.focus();
  }
  async function checkSession() {
    try {
      if (!window.supabase || typeof window.supabase.createClient !== "function") {
        showPrompt(); return;
      }
      const useLocal = safeStore(window.localStorage, "get", "vt_remember_me") !== "false";
      const selectedStore = useLocal ? window.localStorage : window.sessionStorage;
      const storage = {
        getItem(key) { return safeStore(selectedStore, "get", key); },
        setItem(key, value) { safeStore(selectedStore, "set", key, value); },
        removeItem(key) { try { selectedStore.removeItem(key); } catch (_) {} }
      };
      const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      const { data, error } = await client.auth.getSession();
      if (error || !data?.session?.user) showPrompt();
    } catch (_) { showPrompt(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", checkSession, { once: true });
  else checkSession();
})();
