/* Voiceoftaade entry gate: require a valid reader session at the main entry point. */
(() => {
  "use strict";
  document.documentElement.classList.add("vt-auth-pending");
  const currentPage = window.location.pathname.split("/").pop() || "community.html";
  const returnablePages = new Set(["community.html","profile.html","profile-settings.html","activity.html","messages.html"]);
  const returnTo = returnablePages.has(currentPage) ? currentPage + window.location.search + window.location.hash : "community.html";
  const ACCOUNT_URL = "account.html?next=" + encodeURIComponent(returnTo);
  const SUPABASE_URL = "https://qnnmbngxunmjerpeoxrr.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67";
  const useLocal = (() => {
    try { return localStorage.getItem("vt_remember_me") !== "false"; }
    catch (_) { return true; }
  })();
  const store = useLocal ? window.localStorage : window.sessionStorage;
  const storage = {
    getItem(key) { try { return store.getItem(key); } catch (_) { return null; } },
    setItem(key, value) { try { store.setItem(key, value); } catch (_) {} },
    removeItem(key) { try { store.removeItem(key); } catch (_) {} }
  };
  function requireSignIn() {
    window.location.replace(ACCOUNT_URL);
  }
  try {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      requireSignIn();
      return;
    }
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    client.auth.getSession().then(({ data, error }) => {
      if (error || !data?.session?.user) {
        requireSignIn();
        return;
      }
      document.documentElement.classList.remove("vt-auth-pending");
    }).catch(requireSignIn);
  } catch (_) {
    requireSignIn();
  }
})();
