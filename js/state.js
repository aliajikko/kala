/* ==========================================================================
   Kala — State Store, 6-Phase Lifecycle Engine & 20-Min Game Cap
   Strict localStorage isolation: all keys prefixed with `kala_`
   ========================================================================== */

window.KalaState = (() => {
  const STORAGE_KEY = "kala_state_v1";
  const DEFAULT_EDD = "2027-06-15"; // 11w 6d on 2026-11-30
  const GAME_DAILY_LIMIT_SEC = 20 * 60; // 20 minutes per day

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    return {
      schemaVersion: 1,
      updatedAt: new Date().toISOString(),
      profile: {
        dueDate: DEFAULT_EDD,
        birthDate: null,
        sixWeekCleared: false,
        phaseOverride: null
      },
      economy: {
        moonbeams: 45,
        totalEarned: 45,
        ownedItems: ["gar_ferns"],
        equippedPuppush: { head: null, neck: null, aura: null },
        equippedGarden: { gate: null, lights: null, decor: ["gar_ferns"] }
      },
      dailyLogs: {},
      nest: {
        steps: JSON.parse(JSON.stringify(window.KALA_CONTENT.defaultNestSteps))
      },
      sanctuary: {
        brainDumps: [],
        breatheCount: 0,
        moodHistory: [],
        seenHusbandNotes: [],
        customHusbandNotes: [] // Ready for Ali to add personal notes later
      },
      game: {
        date: todayStr(),
        secondsPlayedToday: 0,
        bestScore: 0
      },
      settings: {
        theme: "light", // "light" | "dark"
        soundEnabled: true,
        roamingPuppush: true,
        gymDays: [0, 2, 4] // Sun, Tue, Thu
      }
    };
  }

  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return deepMerge(defaultState(), parsed);
    } catch {
      return defaultState();
    }
  }

  function deepMerge(base, patch) {
    if (!patch || typeof patch !== "object") return base;
    const out = Array.isArray(base) ? [...base] : { ...base };
    for (const k of Object.keys(patch)) {
      if (patch[k] && typeof patch[k] === "object" && !Array.isArray(patch[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
        out[k] = deepMerge(base[k], patch[k]);
      } else {
        out[k] = patch[k];
      }
    }
    return out;
  }

  function save(triggerSync = true) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    listeners.forEach(fn => fn(state));
    if (triggerSync && window.KalaSync) window.KalaSync.schedulePush();
  }

  function get() { return state; }

  function replaceAll(newState) {
    state = deepMerge(defaultState(), newState);
    save(false);
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getTodayLog() {
    const key = todayStr();
    if (!state.dailyLogs[key]) {
      state.dailyLogs[key] = {
        tide: "steady",
        waterGlasses: 0,
        vitaminTaken: false,
        completedRituals: [],
        dailySweepDone: false,
        lowTideRestClaimed: false,
        mood: null
      };
    }
    return state.dailyLogs[key];
  }

  /* 6-Phase Lifecycle Calculation (11w 6d on 2026-11-30 → 18 Months Postpartum) */
  function getLifecycle() {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (state.profile.birthDate) {
      const b = new Date(state.profile.birthDate + "T00:00:00");
      const daysPost = Math.max(0, Math.floor((todayMidnight - b) / 86400000));
      const weeksPost = Math.floor(daysPost / 7);
      const monthsPost = Math.floor(daysPost / 30.4375);
      let phaseId = "p3_fourth_tri";
      if (daysPost >= 365) phaseId = "p6_toddler";
      else if (daysPost >= 183) phaseId = "p5_strength";
      else if (daysPost >= 42) phaseId = "p4_rebuild";

      if (state.profile.phaseOverride) phaseId = state.profile.phaseOverride;
      const phaseObj = window.KALA_CONTENT.phases.find(p => p.id === phaseId) || window.KALA_CONTENT.phases[2];
      const badge = weeksPost < 12 ? `Week ${weeksPost + 1} with Baby` : `${monthsPost} mos with Baby`;
      return { isPostpartum: true, daysPost, weeksPost, monthsPost, phaseId, phase: phaseObj, badge };
    }

    const edd = new Date((state.profile.dueDate || DEFAULT_EDD) + "T00:00:00");
    const daysLeft = Math.round((edd - todayMidnight) / 86400000);
    const gestDays = Math.max(0, Math.min(294, 280 - daysLeft));
    const weeks = Math.floor(gestDays / 7);
    const remDays = gestDays % 7;

    let phaseId = weeks >= 28 ? "p2_late" : "p1_early_mid";
    if (state.profile.phaseOverride) phaseId = state.profile.phaseOverride;
    const phaseObj = window.KALA_CONTENT.phases.find(p => p.id === phaseId) || window.KALA_CONTENT.phases[0];
    return {
      isPostpartum: false,
      weeks,
      remDays,
      daysLeft: Math.max(0, daysLeft),
      phaseId,
      phase: phaseObj,
      badge: `${weeks}w ${remDays}d`
    };
  }

  function addMoonbeams(amount, reasonText) {
    state.economy.moonbeams += amount;
    state.economy.totalEarned += amount;
    save();
    window.dispatchEvent(new CustomEvent("kala:ritual-complete", { detail: { amount, reasonText } }));
  }

  function buyOrEquip(itemId) {
    const item = window.KALA_CONTENT.boutiqueItems.find(i => i.id === itemId);
    if (!item) return { ok: false, msg: "Item not found" };

    const owned = state.economy.ownedItems.includes(itemId);
    if (!owned) {
      if (state.economy.moonbeams < item.price) {
        return { ok: false, msg: `Need ${item.price - state.economy.moonbeams} more Moonbeams ✨` };
      }
      state.economy.moonbeams -= item.price;
      state.economy.ownedItems.push(itemId);
    }

    if (item.category === "puppush") {
      const cur = state.economy.equippedPuppush[item.slot];
      state.economy.equippedPuppush[item.slot] = (cur === itemId && owned) ? null : itemId;
    } else {
      if (item.slot === "decor") {
        const list = state.economy.equippedGarden.decor;
        if (list.includes(itemId) && owned) {
          state.economy.equippedGarden.decor = list.filter(x => x !== itemId);
        } else if (!list.includes(itemId)) {
          list.push(itemId);
        }
      } else {
        const cur = state.economy.equippedGarden[item.slot];
        state.economy.equippedGarden[item.slot] = (cur === itemId && owned) ? null : itemId;
      }
    }
    save();
    return { ok: true, purchased: !owned, item };
  }

  /* 20-Minute Daily Lockout for Moonlight Hop Mini-Game */
  function getGameRemainingSec() {
    const today = todayStr();
    if (state.game.date !== today) {
      state.game.date = today;
      state.game.secondsPlayedToday = 0;
      save(false);
    }
    return Math.max(0, GAME_DAILY_LIMIT_SEC - state.game.secondsPlayedToday);
  }

  function addGameSeconds(sec, score) {
    const today = todayStr();
    if (state.game.date !== today) {
      state.game.date = today;
      state.game.secondsPlayedToday = 0;
    }
    state.game.secondsPlayedToday = Math.min(GAME_DAILY_LIMIT_SEC, state.game.secondsPlayedToday + sec);
    if (score > state.game.bestScore) state.game.bestScore = score;
    save();
  }

  /* Ready-to-populate Husband Notes Hook */
  function getAllHusbandNotes() {
    return [...window.KALA_CONTENT.husbandNotes, ...(state.sanctuary.customHusbandNotes || [])];
  }

  function addCustomHusbandNote(text, tag = "anytime") {
    if (!text.trim()) return;
    state.sanctuary.customHusbandNotes.push({
      id: "note_" + Date.now(),
      tag,
      text: text.trim()
    });
    save();
  }

  function drawSurpriseNote() {
    const all = getAllHusbandNotes();
    if (!all.length) return null;
    const unseen = all.filter(n => !state.sanctuary.seenHusbandNotes.includes(n.id));
    const pool = unseen.length ? unseen : all;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!state.sanctuary.seenHusbandNotes.includes(pick.id)) {
      state.sanctuary.seenHusbandNotes.push(pick.id);
      save();
    }
    return pick;
  }

  function logMood(moodId) {
    const log = getTodayLog();
    const firstToday = !log.mood;
    log.mood = moodId;
    const today = todayStr();
    const idx = state.sanctuary.moodHistory.findIndex(m => m.date === today);
    if (idx >= 0) state.sanctuary.moodHistory[idx].mood = moodId;
    else state.sanctuary.moodHistory.unshift({ date: today, mood: moodId });
    state.sanctuary.moodHistory = state.sanctuary.moodHistory.slice(0, 60);
    if (firstToday) addMoonbeams(5, "Gentle check-in");
    else save();
  }

  function exportMoodSummaryText() {
    const lc = getLifecycle();
    const recent = state.sanctuary.moodHistory.slice(0, 28);
    if (!recent.length) return "Kala Mood Summary: No check-ins recorded yet.";
    const counts = { calm: 0, tender: 0, heavy: 0, stormy: 0 };
    recent.forEach(r => { if (counts[r.mood] !== undefined) counts[r.mood]++; });
    const lines = [
      `Kala Private Mood Summary (${lc.badge} — ${lc.phase.label})`,
      `Last ${recent.length} check-ins: Calm (${counts.calm}), Tender (${counts.tender}), Heavy (${counts.heavy}), Stormy (${counts.stormy})`,
      "",
      ...recent.slice(0, 14).map(r => `• ${r.date}: ${r.mood}`)
    ];
    return lines.join("\n");
  }

  return {
    get, save, replaceAll, subscribe, todayStr, getTodayLog,
    getLifecycle, addMoonbeams, buyOrEquip,
    getGameRemainingSec, addGameSeconds,
    getAllHusbandNotes, addCustomHusbandNote, drawSurpriseNote,
    logMood, exportMoodSummaryText
  };
})();
