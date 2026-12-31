/* ==========================================================================
   Kala v2 — State Store, Balanced XP Growth System & 20-Min Game Cap
   Hydration: 1 glass (250 ml) = +1 XP, reaching 8 glasses (2000 ml) = +5 XP bonus
   ========================================================================== */

window.KalaState = (() => {
  const STORAGE_KEY = "kala_state_v1";
  const DEFAULT_EDD = "2027-06-15"; // the date the first scan gives
  /* Built-in dates used before. A saved due date equal to one of these was never her own
     choice, so it follows the current one, unless she has set a date herself (meta.eddOwn). */
  const OLD_EDDS = ["2027-06-08"];
  const GAME_DAILY_LIMIT_SEC = 20 * 60;
  const MOVE_DAILY_XP_CAP = 20; // all movement XP together, per day
  /* Double XP, a year-end lift. Every XP award is doubled up to and including this date,
     on the phone's own calendar. The year is fixed so it does not come back next December.
     Moonbeams are not doubled. The movement cap and every stored amount stay in base units. */
  /* Base earning rate, set 2026-12-21. Every award is written in the code as its old base figure
     and lifted here by half (rounded up), so one glass is 2 XP and a cooked meal is 12.
     Together with the lower growth steps in content.js, Puppush's first growth comes after
     weeks of ordinary use, not months. Moonbeams are not lifted. */
  const XP_BASE_RATE = 1.5;
  /* A garden star every STAR_EVERY_XP. Stars only ever add up. Each brings a few Moonbeams. */
  const STAR_EVERY_XP = 150;
  const STAR_MOONBEAMS = 10;
  const QUESTION_MAX = 30;
  const NAME_MAX = 60;
  const NAME_TEXT_MAX = 40;
  const NAME_NOTE_MAX = 80;
  const QUESTION_TEXT_MAX = 160;
  const XP_BOOST_UNTIL = "2026-12-31";
  const XP_BOOST_FACTOR = 2;
  const PLAN_MAX_PER_DAY = 2;
  const PLAN_XP = 10; // one planned thing given thirty minutes, the same as thirty minutes of movement
  const PLAN_TEXT_MAX = 80;
  const PLAN_DAY_STARTS_HOUR = 4; // before 04:00 the planning day is still the day before
  const PLAN_KEEP_DAYS = 60;

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  /* New Year 2027: a gift of ten times XP on 1 and 2 January, a wish on those two days,
     and a light festive look for the first week. All of it ends by itself. */
  const NEW_YEAR_GIFT = { from: "2027-01-01", to: "2027-01-02", factor: 10 };
  const NEW_YEAR_LOOK = { from: "2027-01-01", to: "2027-01-07" };
  function newYearGiftOn() { const d = todayStr(); return d >= NEW_YEAR_GIFT.from && d <= NEW_YEAR_GIFT.to; }
  function newYearLookOn() { const d = todayStr(); return d >= NEW_YEAR_LOOK.from && d <= NEW_YEAR_LOOK.to; }
  /* The boost running today, or null: { factor, badge, note } */
  function xpBoost() {
    const d = todayStr();
    if (newYearGiftOn()) return { factor: NEW_YEAR_GIFT.factor, badge: "10x XP", note: d === NEW_YEAR_GIFT.to ? "Your New Year gift, today is the last day" : "Your New Year gift, today and tomorrow" };
    if (d <= XP_BOOST_UNTIL) return { factor: XP_BOOST_FACTOR, badge: "Double XP", note: "Counts twice until 31 December" };
    return null;
  }
  function xpBoostActive() { return Boolean(xpBoost()); }
  function xpMultiplier() { const b = xpBoost(); return b ? b.factor : 1; }
  /* What an award of n base XP really gives right now. Every "+N XP" label goes through this. */
  function xpShown(n) { return Math.ceil((Number(n) || 0) * XP_BASE_RATE) * xpMultiplier(); }

  function defaultState() {
    return {
      schemaVersion: 2,
      updatedAt: new Date().toISOString(),
      meta: { freshStart: 1, nestSteps: 2 }, // one-time fresh start marker (see normalizeState)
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
        starsLit: 0, // garden stars, one per STAR_EVERY_XP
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
      appointment: { date: null, questions: [] }, // questions: [{ text, asked }]
      names: [], // baby names she is collecting: [{ text, note, fav }]
      plans: {}, // { "YYYY-MM-DD": [{ text, done }] }, keyed by the day the plan is for, two a day at most
      game: {
        date: todayStr(),
        secondsPlayedToday: 0,
        bestScore: 0
      },
      settings: {
        theme: "light",
        soundEnabled: true,
        roamingPuppush: true,
        gardenLook: "moonlight", // or "shore", the glowing beach under the Milky Way
        nightQuiet: false, // 23:00 to 06:00: a short, dim Today with no XP on it. Off until switched on in Settings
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
    /* Stars for XP she already has are lit quietly here, so the first award after this
       version arrives does not set off a row of messages. Read from the RAW object. */
    const rawStars = isPlainObject(raw) && isPlainObject(raw.economy) ? raw.economy.starsLit : undefined;
    if (typeof rawStars !== "number" || !isFinite(rawStars) || rawStars < 0) eco.starsLit = Math.floor(eco.xp / STAR_EVERY_XP);
    if (!isPlainObject(merged.settings)) merged.settings = fresh.settings;
    if (typeof merged.settings.nightQuiet !== "boolean") merged.settings.nightQuiet = false;
    if (merged.settings.gardenLook !== "shore") merged.settings.gardenLook = "moonlight";
    if (!isPlainObject(merged.appointment)) merged.appointment = { date: null, questions: [] };
    if (!Array.isArray(merged.appointment.questions)) merged.appointment.questions = [];
    merged.appointment.questions = merged.appointment.questions
      .filter(q => q && typeof q.text === "string" && q.text.trim())
      .slice(0, QUESTION_MAX)
      .map(q => ({ text: q.text.trim().slice(0, QUESTION_TEXT_MAX), asked: Boolean(q.asked) }));
    merged.names = (Array.isArray(merged.names) ? merged.names : [])
      .filter(n => n && typeof n.text === "string" && n.text.trim())
      .slice(0, NAME_MAX)
      .map(n => ({ text: n.text.trim().slice(0, NAME_TEXT_MAX), note: typeof n.note === "string" ? n.note.trim().slice(0, NAME_NOTE_MAX) : "", fav: Boolean(n.fav) }));

    if (!Array.isArray(merged.gratitude)) merged.gratitude = [];
    /* The "Faith" theme became "My spirit" on 2026-12-07. Older entries move with it so none are lost. */
    merged.gratitude.forEach(g => { if (g && g.theme === "faith") g.theme = "spirit"; });
    if (!isPlainObject(merged.dailyLogs)) merged.dailyLogs = {};
    if (!isPlainObject(merged.plans)) merged.plans = {};
    {
      const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - PLAN_KEEP_DAYS);
      const oldest = dateKey(cutoff);
      Object.keys(merged.plans).forEach(k => {
        const list = merged.plans[k];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < oldest || !Array.isArray(list)) { delete merged.plans[k]; return; }
        merged.plans[k] = list
          .filter(it => it && typeof it.text === "string" && it.text.trim())
          .slice(0, PLAN_MAX_PER_DAY)
          .map(it => ({ text: it.text.trim().slice(0, PLAN_TEXT_MAX), done: Boolean(it.done) }));
        if (!merged.plans[k].length) delete merged.plans[k];
      });
    }
    if (!isPlainObject(merged.meta)) merged.meta = {};

    const rawMarker = isPlainObject(raw) && isPlainObject(raw.meta) ? Number(raw.meta.freshStart) : 0;
    const didReset = isPlainObject(raw) && !(rawMarker >= FRESH_START_VERSION);
    if (didReset) {
      const d = defaultState().economy;
      eco.xp = 0;
      eco.moonbeams = 0;
      eco.totalEarned = 0;
      eco.starsLit = 0;
      eco.ownedItems = d.ownedItems;
      eco.equippedPuppush = d.equippedPuppush;
      eco.equippedGarden = d.equippedGarden;
    }
    if (!(Number(merged.meta.freshStart) >= FRESH_START_VERSION)) merged.meta.freshStart = FRESH_START_VERSION;

    /* Our Nest steps added on 2026-12-21 (hospital bag, the day itself) join an existing list once */
    /* The marker is read from the RAW object, because the defaults already carry it */
    const rawNest = isPlainObject(raw) && isPlainObject(raw.meta) ? Number(raw.meta.nestSteps) : 0;
    if (isPlainObject(raw) && !(rawNest >= 2)) {
      if (isPlainObject(merged.nest) && Array.isArray(merged.nest.steps)) {
        const have = new Set(merged.nest.steps.map(x => x && x.id));
        window.KALA_CONTENT.defaultNestSteps.forEach(d => { if (!have.has(d.id)) merged.nest.steps.push({ ...d }); });
      }
      merged.meta.nestSteps = 2;
    }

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
        pairsEarned: 0,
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
    const dueLabel = edd.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    return { isPostpartum: false, weeks, remDays, daysLeft: Math.max(0, daysLeft), phaseId, phase, badge: `${weeks}w ${remDays}d`, dueLabel };
  }

  /* Award XP + Moonbeams meaningfully */
  function awardProgress(xpGain, coinGain, reasonText) {
    const prevStage = getPuppushStage().id;
    xpGain = xpShown(xpGain); // callers pass base XP, the year-end doubling is applied here and nowhere else
    state.economy.xp = (state.economy.xp || 0) + xpGain;
    const starsDue = Math.floor(state.economy.xp / STAR_EVERY_XP);
    const newStars = Math.max(0, starsDue - (Number(state.economy.starsLit) || 0));
    if (newStars > 0) { state.economy.starsLit = starsDue; coinGain += newStars * STAR_MOONBEAMS; }
    state.economy.moonbeams += coinGain;
    state.economy.totalEarned += coinGain;
    const newStage = getPuppushStage().id;
    save();
    window.dispatchEvent(new CustomEvent("kala:ritual-complete", {
      detail: { xpGain, coinGain, reasonText, evolved: prevStage !== newStage, newStars }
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
      /* Two awards, so the total matches the label: one glass plus the bonus, each lifted on its own */
      awardProgress(1, 1, "Moon Water");
      awardProgress(5, 5, "2000 ml reached");
    } else {
      awardProgress(1, 1, "Moon Water");
    }
    return { glasses: log.waterGlasses, ml, bonus };
  }

  /* Plans. She writes one or two things for a day, usually the evening before, and taps
     when she has given one thirty minutes. Nothing is marked as missed and nothing counts days.
     The planning day turns over at 04:00, so a plan written after midnight "for tomorrow"
     is for the day she wakes up into. */
  function planDayKey(offset = 0) {
    const d = new Date();
    d.setHours(d.getHours() - PLAN_DAY_STARTS_HOUR);
    d.setDate(d.getDate() + offset);
    return dateKey(d);
  }

  function getPlans(dayKey) {
    if (!isPlainObject(state.plans)) state.plans = {};
    return Array.isArray(state.plans[dayKey]) ? state.plans[dayKey] : [];
  }

  function addPlan(dayKey, text) {
    const clean = String(text || "").trim().slice(0, PLAN_TEXT_MAX);
    if (!clean) return { ok: false, msg: "Write one small thing first" };
    const list = getPlans(dayKey);
    if (list.length >= PLAN_MAX_PER_DAY) return { ok: false, msg: "Two is plenty for one day" };
    state.plans[dayKey] = [...list, { text: clean, done: false }];
    save();
    return { ok: true };
  }

  function removePlan(dayKey, index) {
    const list = getPlans(dayKey);
    if (!list[index] || list[index].done) return;
    const next = list.filter((_, i) => i !== index);
    if (next.length) state.plans[dayKey] = next; else delete state.plans[dayKey];
    save();
  }

  function completePlan(dayKey, index) {
    const item = getPlans(dayKey)[index];
    if (!item || item.done) return false;
    item.done = true;
    awardProgress(PLAN_XP, PLAN_XP, "My plan");
    return true;
  }

  /* Moves one unfinished thing from one day to another, if that day has room */
  function movePlan(fromKey, index, toKey) {
    const item = getPlans(fromKey)[index];
    if (!item || item.done || getPlans(toKey).length >= PLAN_MAX_PER_DAY) return false;
    const rest = getPlans(fromKey).filter((_, i) => i !== index);
    if (rest.length) state.plans[fromKey] = rest; else delete state.plans[fromKey];
    state.plans[toKey] = [...getPlans(toKey), { text: item.text, done: false }];
    save();
    return true;
  }

  function xpToNextStar() {
    const xp = state.economy.xp || 0;
    return STAR_EVERY_XP - (xp % STAR_EVERY_XP);
  }

  /* Baby names. A list she collects over the months, with a short note and a favourite mark.
     No XP: it is a keepsake, not a task. */
  function addName(text, note) {
    const clean = String(text || "").trim().replace(/\s+/g, " ").slice(0, NAME_TEXT_MAX);
    if (!clean) return { ok: false, msg: "Write the name first" };
    if (state.names.length >= NAME_MAX) return { ok: false, msg: "The list is full. Remove one to add another" };
    if (state.names.some(n => n.text.toLowerCase() === clean.toLowerCase())) return { ok: false, msg: "That name is already on your list" };
    state.names.push({ text: clean, note: String(note || "").trim().slice(0, NAME_NOTE_MAX), fav: false });
    save();
    return { ok: true };
  }
  function toggleNameFav(i) { const n = state.names[i]; if (n) { n.fav = !n.fav; save(); } }
  function removeName(i) { if (state.names[i]) { state.names.splice(i, 1); save(); } }

  /* Questions for the next appointment. A plain list she adds to when something comes up. */
  function addQuestion(text) {
    const clean = String(text || "").trim().slice(0, QUESTION_TEXT_MAX);
    if (!clean) return { ok: false, msg: "Write the question first" };
    const list = state.appointment.questions;
    if (list.length >= QUESTION_MAX) return { ok: false, msg: "The list is full. Clear the ones you have asked" };
    list.push({ text: clean, asked: false });
    save();
    return { ok: true };
  }
  function toggleQuestion(i) { const q = state.appointment.questions[i]; if (q) { q.asked = !q.asked; save(); } }
  function removeQuestion(i) { if (state.appointment.questions[i]) { state.appointment.questions.splice(i, 1); save(); } }
  function clearAskedQuestions() { state.appointment.questions = state.appointment.questions.filter(q => !q.asked); save(); }
  function setAppointmentDate(v) { state.appointment.date = /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? v : null; save(); }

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
    xpBoostActive, xpBoost, newYearGiftOn, newYearLookOn, xpShown, XP_BOOST_UNTIL, STAR_EVERY_XP, STAR_MOONBEAMS, xpToNextStar,
    addName, toggleNameFav, removeName,
    addQuestion, toggleQuestion, removeQuestion, clearAskedQuestions, setAppointmentDate,
    PLAN_MAX_PER_DAY, PLAN_XP, PLAN_TEXT_MAX, planDayKey, getPlans, addPlan, removePlan, completePlan, movePlan,
    getGameRemainingSec, addGameSeconds,
    getAllHusbandNotes, addCustomHusbandNote, drawSurpriseNote,
    logMood, exportMoodSummaryText
  };
})();

/* Short name for labels: kalaXp(3) is what "+3 XP" really gives today */
window.kalaXp = n => window.KalaState.xpShown(n);
