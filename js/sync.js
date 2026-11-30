/* ==========================================================================
   Kala — Cloudflare Worker Sync Client (Isolated `kala_sync_*` keys)
   ========================================================================== */

window.KalaSync = (() => {
  const CFG_KEY = "kala_sync_cfg";
  const DEFAULT_URL = "https://kala-sync.ali-ajeel-rasheed.workers.dev";
  let timer = null;

  function getConfig() {
    let cfg;
    try {
      cfg = JSON.parse(localStorage.getItem(CFG_KEY)) || {};
    } catch {
      cfg = {};
    }
    return { enabled: Boolean(cfg.enabled), url: cfg.url || DEFAULT_URL, key: cfg.key || "" };
  }

  function saveConfig(cfg) {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  }

  function generateKey() {
    const chars = "abcdefghijkmnpqrstuvwxyz23456789";
    let out = "kala-";
    for (let i = 0; i < 24; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function schedulePush() {
    const cfg = getConfig();
    if (!cfg.enabled || !cfg.url || !cfg.key) return;
    clearTimeout(timer);
    timer = setTimeout(pushNow, 1500);
  }

  async function pushNow() {
    const cfg = getConfig();
    if (!cfg.enabled || !cfg.url || !cfg.key) return { ok: false, reason: "disabled" };
    try {
      const res = await fetch(cfg.url.replace(/\/$/, "") + "/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Kala-Key": cfg.key },
        body: JSON.stringify(window.KalaState.get())
      });
      return { ok: res.ok };
    } catch {
      return { ok: false, reason: "offline" };
    }
  }

  async function pullNow() {
    const cfg = getConfig();
    if (!cfg.url || !cfg.key) return { ok: false, reason: "missing_config" };
    try {
      const res = await fetch(cfg.url.replace(/\/$/, "") + "/state", {
        method: "GET",
        headers: { "X-Kala-Key": cfg.key }
      });
      if (res.status === 404) return { ok: true, empty: true };
      if (!res.ok) return { ok: false, reason: "http_" + res.status };
      const data = await res.json();
      return { ok: true, data };
    } catch {
      return { ok: false, reason: "offline" };
    }
  }

  return { DEFAULT_URL, getConfig, saveConfig, generateKey, schedulePush, pushNow, pullNow };
})();
