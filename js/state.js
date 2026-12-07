/* ==========================================================================
   Kala v2 — State Store, Balanced XP Growth System & 20-Min Game Cap
   Hydration: 1 glass (250 ml) = +1 XP, reaching 8 glasses (2000 ml) = +5 XP bonus
   ========================================================================== */

window.KalaState = (() => {
  const STORAGE_KEY = "kala_state_v1";
  const DEFAULT_EDD = "2027-06-08"; // corrected date from the dating scan of 6 December 2026
  /* Built-in dates used before. A saved due date equal to one of these was never her own
     choice, so it follows the current one, unless she has set a date herself (meta.eddOwn). */
  const OLD_EDDS = ["2027-06-15"];
  const GAME_DAILY_LIMIT_SEC = 20 * 60;
  const MOVE_DAILY_XP_CAP = 20; // all movement XP together, per day

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function defaultState() {
    return {
      schemaVersion: 2,
      updatedAt: new Date().toISOString(),
      meta: { freshStart: 1 }, // one-time fresh start marker (see normalizeState)
      profile: {
        dueDate: DEFAULT_EDD,
        birthDate: null,
        sixWeekCleared: false,
        phaseOverride: null
      },
      economy: {
        xp: 0, // Starts as Baby Kitten Puppush
        moonbeams: 0,
        totalEarned: 0,
        ownedItems: ["gar_ferns"],
        equippedPuppush: { head: null, eyes: null, neck: null, body: null, aura: null },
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
        customHusbandNotes: []
      },
      gratitude: [], // [{ date: "YYYY-MM-DD", text, theme }], one entry per day
      game: {
        date: todayStr(),
        secondsPlayedToday: 0,
        bestScore: 0
      },
      settings: {
        theme: "light",
        soundEnabled: true,
        roamingPuppush: true,
        gymDays: [0, 2, 4]
      }
    };
  }

  const FRESH_START_VERSION = 1;
  const listeners = new Set();
  let state = load();

  function isPlainObject(v) { return Boolean(v) && typeof v === "object" && !Array.isArray(v); }

  /* Merge a saved or cloud state over the defaults, fill anything an older
     version did not save, and apply the one-time fresh start.
     The marker is read from the RAW object, before the merge, because the
     defaults already carry it. Returns { state, didReset }. */
  function normalizeState(raw) {
    const merged = deepMerge(defaultState(), raw);
    const fresh = defaultState();

    if (!isPlainObject(merged.economy)) merged.economy = fresh.economy;
    const eco = merged.economy;
    if (typeof eco.xp !== "number" || !isFinite(eco.xp)) eco.xp = 0;
    if (typeof eco.moonbeams !== "number" || !isFinite(eco.moonbeams)) eco.moonbeams = 0;
    if (typeof eco.totalEarned !== "number" || !isFinite(eco.totalEarned)) eco.totalEarned = 0;
    if (!Array.isArray(eco.ownedItems)) eco.ownedItems = fresh.economy.ownedItems;
    if (!isPlainObject(eco.equippedPuppush)) eco.equippedPuppush = fresh.economy.equippedPuppush;
    else eco.equippedPuppush = { ...fresh.economy.equippedPuppush, ...eco.equippedPuppush };
    if (!isPlainObject(eco.equippedGarden)) eco.equippedGarden = fresh.economy.equippedGarden;
    else eco.equippedGarden = { ...fresh.economy.equippedGarden, ...eco.equippedGarden };
    if (!Array.isArray(eco.equippedGarden.decor)) eco.equippedGarden.decor = [];

    if (!Array.isArray(merged.gratitude)) merged.gratitude = [];
    /* The "Faith" theme became "My spirit" on 2026-12-07. Older entries move with it so none are lost. */
    merged.gratitude.forEach(g => { if (g && g.theme === "faith") g.theme = "spirit"; });
    if (!isPlainObject(merged.dailyLogs)) merged.dailyLogs = {};
    if (!isPlainObject(merged.meta)) merged.meta = {};

    const rawMarker = isPlainObject(raw) && isPlainObject(raw.meta) ? Number(raw.meta.freshStart) : 0;
    const didReset = isPlainObject(raw) && !(rawMarker >= FRESH_START_VERSION);
    if (didReset) {
      const d = defaultState().economy;
      eco.xp = 0;
      eco.moonbeams = 0;
      eco.totalEarned = 0;
      eco.ownedItems = d.ownedItems;
      eco.equippedPuppush = d.equippedPuppush;
      eco.equippedGarden = d.equippedGarden;
    }
    if (!(Number(merged.meta.freshStart) >= FRESH_START_VERSION)) merged.meta.freshStart = FRESH_START_VERSION;

    let eddMoved = false;
    if (!isPlainObject(merged.profile)) merged.profile = fresh.profile;
    if (!merged.meta.eddOwn && OLD_EDDS.includes(merged.profile.dueDate)) { merged.profile.dueDate = DEFAULT_EDD; eddMoved = true; }
    return { state: merged, didReset, eddMoved };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const res = normalizeState(parsed);
      if (res.didReset || res.eddMoved) {
        /* save() is not usable this early, so write the reset copy directly */
        res.state.updatedAt = new Date().toISOString();
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(res.state)); } catch {}
      }
      return res.state;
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
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    listeners.forEach(fn => fn(state));
    if (triggerSync && window.KalaSync) window.KalaSync.schedulePush();
  }

  function get() { return state; }
  function replaceAll(newState) { state = normalizeState(newState).state; save(false); }
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

  function getTodayLog() {
    const key = todayStr();
    if (!state.dailyLogs[key]) {
      state.dailyLogs[key] = {
        tide: "steady",
        waterGlasses: 0,
        waterBonusClaimed: false,
        vitaminTaken: false,
        completedRituals: [],
        mood: null,
        cupCard: null,
        cupEarned: 0,
        moves: [],
        moveXp: 0,
        cookLogs: 0
      };
    }
    const log = state.dailyLogs[key];
    /* A today-log written by an older version has none of these. Fill them on read. */
    if (!Array.isArray(log.completedRituals)) log.completedRituals = [];
    if (!Array.isArray(log.moves)) log.moves = [];
    if (typeof log.cookLogs !== "number" || !isFinite(log.cookLogs) || log.cookLogs < 0) log.cookLogs = 0;
    if (typeof log.moveXp !== "number" || !isFinite(log.moveXp) || log.moveXp < 0) {
      /* Movement already logged today by the older version counts toward today's cap */
      const rituals = window.KALA_CONTENT.moveRituals;
      const spent = log.completedRituals.reduce((sum, id) => {
        const r = rituals.find(m => m.id === id);
        return sum + (r ? r.xp : 0);
      }, 0);
      log.moveXp = Math.min(MOVE_DAILY_XP_CAP, spent);
    }
    return log;
  }

  /* Movement cap. Every movement award goes through here: free logs, Move rituals,
     the coach, and the movement steps on Today.
     movementXpLeft: what can still be earned today.
     reserveMovementXp: books up to `wanted` against today's cap and returns what was booked. Does not award or save.
     awardMovement: books, then awards exactly that much (Moonbeams equal XP). Returns the amount given, possibly 0.
     onBooked(give) lets the caller write the amount onto its own record before the save. */
  function movementXpLeft() {
    return Math.max(0, MOVE_DAILY_XP_CAP - getTodayLog().moveXp);
  }

  function reserveMovementXp(wanted) {
    const log = getTodayLog();
    const give = Math.max(0, Math.min(Math.floor(Number(wanted) || 0), MOVE_DAILY_XP_CAP - log.moveXp));
    log.moveXp += give;
    return give;
  }

  function awardMovement(wanted, reasonText, onBooked) {
    const give = reserveMovementXp(wanted);
    if (typeof onBooked === "function") onBooked(give); // runs before the save
    if (give > 0) awardProgress(give, give, reasonText);
    else save();
    return give;
  }

  /* 4-Stage Puppush Growth from XP (Baby Kitten -> Toddler -> Teen -> Adult Male at 6,000 XP) */
  function getPuppushStage() {
    const xp = state.economy.xp || 0;
    const stages = window.KALA_CONTENT.growthStages;
    for (let i = stages.length - 1; i >= 0; i--) {
      if (xp >= stages[i].minXp) {
        const cur = stages[i];
        const next = stages[i + 1];
        if (!next) return { ...cur, xp, pct: 100, toNext: 0 };
        const span = next.minXp - cur.minXp;
        const pct = Math.min(100, Math.round(((xp - cur.minXp) / span) * 100));
        return { ...cur, xp, pct, toNext: next.minXp - xp, nextLabel: next.label };
      }
    }
    return { ...stages[0], xp, pct: 0, toNext: stages[1].minXp, nextLabel: stages[1].label };
  }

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
      const phase = window.KALA_CONTENT.phases.find(p => p.id === phaseId) || window.KALA_CONTENT.phases[2];
      const badge = weeksPost < 12 ? `Week ${weeksPost + 1} with Baby` : `${monthsPost} mos with Baby`;
      return { isPostpartum: true, daysPost, weeksPost, monthsPost, phaseId, phase, badge };
    }

    const edd = new Date((state.profile.dueDate || DEFAULT_EDD) + "T00:00:00");
    const daysLeft = Math.round((edd - todayMidnight) / 86400000);
    const gestDays = Math.max(0, Math.min(294, 280 - daysLeft));
    const weeks = Math.floor(gestDays / 7);
    const remDays = gestDays % 7;
    let phaseId = weeks >= 28 ? "p2_late" : "p1_early_mid";
    if (state.profile.phaseOverride) phaseId = state.profile.phaseOverride;
    const phase = window.KALA_CONTENT.phases.find(p => p.id === phaseId) || window.KALA_CONTENT.phases[0];
    return { isPostpartum: false, weeks, remDays, daysLeft: Math.max(0, daysLeft), phaseId, phase, badge: `${weeks}w ${remDays}d` };
  }

  /* Award XP + Moonbeams meaningfully */
  function awardProgress(xpGain, coinGain, reasonText) {
    const prevStage = getPuppushStage().id;
    state.economy.xp = (state.economy.xp || 0) + xpGain;
    state.economy.moonbeams += coinGain;
    state.economy.totalEarned += coinGain;
    const newStage = getPuppushStage().id;
    save();
    window.dispatchEvent(new CustomEvent("kala:ritual-complete", {
      detail: { xpGain, coinGain, reasonText, evolved: prevStage !== newStage }
    }));
    return { evolved: prevStage !== newStage, stage: getPuppushStage() };
  }

  /* Hydration: 1 glass (250ml) = +1 XP/+1 Moonbeam; hitting 8 glasses (2000ml) = +5 XP/+5 Moonbeams bonus */
  function logWaterGlass() {
    const log = getTodayLog();
    log.waterGlasses += 1;
    const ml = log.waterGlasses * 250;
    let bonus = false;
    if (log.waterGlasses >= 8 && !log.waterBonusClaimed) {
      log.waterBonusClaimed = true;
      bonus = true;
      awardProgress(6, 6, "2000ml Hydration Goal!");
    } else {
      awardProgress(1, 1, "Moon Water");
    }
    return { glasses: log.waterGlasses, ml, bonus };
  }

  function buyOrEquip(itemId) {
    const item = window.KALA_CONTENT.boutiqueItems.find(i => i.id === itemId);
    if (!item) return { ok: false, msg: "Item not found" };
    const owned = state.economy.ownedItems.includes(itemId);
    if (!owned) {
      if (state.economy.moonbeams < item.price) {
        return { ok: false, msg: `Need ${item.price - state.economy.moonbeams} more Moonbeams` };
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
        if (list.includes(itemId) && owned) state.economy.equippedGarden.decor = list.filter(x => x !== itemId);
        else if (!list.includes(itemId)) list.push(itemId);
      } else {
        const cur = state.economy.equippedGarden[item.slot];
        state.economy.equippedGarden[item.slot] = (cur === itemId && owned) ? null : itemId;
      }
    }
    save();
    return { ok: true, purchased: !owned, item };
  }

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
    if (state.game.date !== today) { state.game.date = today; state.game.secondsPlayedToday = 0; }
    state.game.secondsPlayedToday = Math.min(GAME_DAILY_LIMIT_SEC, state.game.secondsPlayedToday + sec);
    if (score > state.game.bestScore) state.game.bestScore = score;
    save();
  }

  function getAllHusbandNotes() {
    return [...window.KALA_CONTENT.husbandNotes, ...(state.sanctuary.customHusbandNotes || [])];
  }

  function addCustomHusbandNote(text, tag = "anytime") {
    if (!text.trim()) return;
    state.sanctuary.customHusbandNotes.push({ id: "note_" + Date.now(), tag, text: text.trim() });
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
    if (firstToday) awardProgress(1, 1, "Gentle check-in");
    else save();
  }

  function exportMoodSummaryText() {
    const lc = getLifecycle();
    const recent = state.sanctuary.moodHistory.slice(0, 28);
    if (!recent.length) return "Kala Mood Summary: No check-ins recorded yet.";
    const counts = { calm: 0, tender: 0, heavy: 0, stormy: 0 };
    recent.forEach(r => { if (counts[r.mood] !== undefined) counts[r.mood]++; });
    return [
      `Kala Private Mood Summary (${lc.badge} — ${lc.phase.label})`,
      `Last ${recent.length} check-ins: Calm (${counts.calm}), Tender (${counts.tender}), Heavy (${counts.heavy}), Stormy (${counts.stormy})`,
      "",
      ...recent.slice(0, 14).map(r => `• ${r.date}: ${r.mood}`)
    ].join("\n");
  }

  return {
    get, save, replaceAll, subscribe, todayStr, getTodayLog,
    getPuppushStage, getLifecycle, awardProgress, logWaterGlass, buyOrEquip,
    MOVE_DAILY_XP_CAP, movementXpLeft, reserveMovementXp, awardMovement,
    getGameRemainingSec, addGameSeconds,
    getAllHusbandNotes, addCustomHusbandNote, drawSurpriseNote,
    logMood, exportMoodSummaryText
  };
})();
