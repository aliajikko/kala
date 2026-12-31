/* ==========================================================================
   Kala v2 — Main Application Controller
   100% Addressed to Her · XP Growth Bar · Lush Garden · Custom SVG Boutique
   ========================================================================== */

window.KalaUI = (() => {
  let currentTab = "today";
  let gardenSubtab = "garden";
  let nextStepIndex = 0;
  let compassionIdx = 0;
  let poetNoteIdx = Math.floor(Math.random() * 365);
  let gardenRaf = null;
  /* Unsaved gratitude line and theme. Every save re-renders the screen, so the
     draft is held here and put back on each render. */
  let gratDraft = null;
  let planDrafts = { today: "", tomorrow: "" };
  let planDraftDay = null;
  let planTomorrowOpen = null; // null follows the time of day
  let nightShowAll = false; // she asked to see the whole of Today during the quiet hours
  let questionDraft = "";
  let nameDraft = "", nameNoteDraft = "";
  /* Whether she opened "Today so far". Kept here so a re-render does not close it. */
  let todayMoreOpen = false;
  /* Choices in the open movement sheet: { type, minutes } */
  let moveDraft = null;
  /* A coach session that may still pay out: { title, give }. Booked against the movement cap when it finishes. */
  let pendingCoach = null;
  /* Today steps that are movement and share the daily movement cap */
  const MOVE_STEP_IDS = ["walk_5m", "band_shoulders", "gym_together"];

  function escapeHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const ICONS = {
    today: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9Z"/><path d="M17 5v3M15.5 6.5h3" stroke="#E6C280"/></svg>`,
    move: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16c3-3 6-3 9 0s6 3 9 0"/><path d="M5 11c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0" stroke="#7D9A82"/><circle cx="12" cy="6" r="1.5" fill="#E6C280" stroke="none"/></svg>`,
    nourish: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10l-1.2 14.5a2 2 0 0 1-2 1.8h-3.6a2 2 0 0 1-2-1.8L7 4Z"/><path d="M7.6 10.5c2 1 6.8 1 8.8 0" stroke="#7D9A82"/><path d="M13 14.5a2 2 0 0 1-2.4-2.4 2.2 2.2 0 1 0 2.4 2.4Z" fill="#E6C280" stroke="none"/></svg>`,
    sanctuary: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20c-5 0-8-3-8-7 2.5 0 4.5 1 6 3 0-4 2-8 2-11 0 3 2 7 2 11 1.5-2 3.5-3 6-3 0 4-3 7-8 7Z"/><circle cx="12" cy="12" r="1.5" fill="#7E6B96" stroke="none"/></svg>`,
    garden: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V11a7 7 0 0 1 14 0v9"/><path d="M3 20h18"/><path d="M12 11v9"/><circle cx="12" cy="7" r="1.4" fill="#E6C280" stroke="none"/></svg>`,
    settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
    water: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3.5C12 3.5 6 10.5 6 14.5a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5Z" fill="#EBF2EC"/></svg>`,
    leaf: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z" fill="#EBF2EC"/><path d="M5 19l7-7" stroke="#7D9A82"/></svg>`,
    moon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 14.5A7 7 0 0 1 9.5 6a7 7 0 1 0 8.5 8.5Z" fill="#FBF4E4"/></svg>`,
    wave: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 13c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3-1 3-1"/><path d="M3 17.5c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0" stroke="#7E6B96"/></svg>`,
    brush: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M18.5 3.5l2 2-9.5 9.5-3 1 1-3 9.5-9.5Z"/><path d="M7 16c-2 0-3 1.5-3 3.5 2.5 0 4.5-1 4.5-3" fill="#EFEBF5"/></svg>`,
    cup: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 11h12v4a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 15v-4Z" fill="#FBF4E4"/><path d="M16 12h2a2 2 0 0 1 0 4h-2"/></svg>`
  };

  function init() {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    applyTheme();
    renderNav();
    bindGlobalEvents();
    window.PuppushRoamer.init();
    window.KalaState.subscribe(() => {
      applyTheme();
      renderTopBar();
      renderActiveScreen();
      window.PuppushRoamer.renderSprite();
    });
    window.addEventListener("kala:ritual-complete", e => {
      /* The guided coach awards by itself (games-sanctuary.js). Book what it gave against the movement cap. */
      if (pendingCoach && e.detail && e.detail.reasonText === pendingCoach.title) {
        const done = pendingCoach;
        pendingCoach = null;
        if (done.give > 0) { window.KalaState.reserveMovementXp(done.give); window.KalaState.save(); }
      }
      if (e.detail?.newStars > 0) {
        setTimeout(() => showToast(`A new star is lit in your garden · +${e.detail.newStars * window.KalaState.STAR_MOONBEAMS} Moonbeams`, 4200), 3200);
      }
      if (e.detail?.evolved) {
        const stg = window.KalaState.getPuppushStage();
        showToast(`Puppush grew into ${stg.label}!`, 4500);
      }
    });
    /* Painted Puppush clips load after first paint: redraw once they are ready */
    window.addEventListener("kala:clips-ready", () => renderActiveScreen());
    switchTab("today");
  }

  function applyTheme() {
    /* The quiet night view always uses the dark look, whatever her daytime choice is */
    document.documentElement.setAttribute("data-theme", (window.KalaState.get().settings.theme === "dark" || nightQuietOn()) ? "dark" : "light");
    /* The first week of January 2027 wears a little gold */
    if (window.KalaState.newYearLookOn()) document.documentElement.setAttribute("data-season", "newyear");
    else document.documentElement.removeAttribute("data-season");
  }

  function renderNav() {
    const nav = document.getElementById("bottom-nav");
    const items = [
      { id: "today", label: "Today", icon: ICONS.today },
      { id: "move", label: "Move", icon: ICONS.move },
      { id: "nourish", label: "Nourish", icon: ICONS.nourish },
      { id: "sanctuary", label: "Sanctuary", icon: ICONS.sanctuary },
      { id: "garden", label: "Garden", icon: ICONS.garden }
    ];
    nav.innerHTML = items.map(it => `<button class="nav-item ${currentTab === it.id ? "active" : ""}" data-tab="${it.id}">${it.icon}<span>${it.label}</span></button>`).join("");
    nav.querySelectorAll(".nav-item").forEach(btn => { btn.onclick = () => switchTab(btn.dataset.tab); });
    document.getElementById("settings-btn").innerHTML = ICONS.settings;
  }

  function bindGlobalEvents() {
    document.getElementById("settings-btn").onclick = openSettings;
    document.getElementById("coin-pill").onclick = () => { gardenSubtab = "boutique"; switchTab("garden"); };
    document.getElementById("modal-backdrop").addEventListener("click", e => { if (e.target.id === "modal-backdrop") closeModal(); });
  }

  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(`screen-${tabId}`)?.classList.add("active");
    document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    window.PuppushRoamer.setTab(tabId);
    renderTopBar();
    renderActiveScreen();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderTopBar() {
    const st = window.KalaState.get();
    const lc = window.KalaState.getLifecycle();
    document.getElementById("phase-pill").textContent = lc.badge;
    document.getElementById("coin-pill").textContent = `${st.economy.moonbeams} Moonbeams`;
  }

  function renderActiveScreen() {
    if (gardenRaf && currentTab !== "garden") { cancelAnimationFrame(gardenRaf); gardenRaf = null; }
    if (currentTab === "today") renderToday();
    else if (currentTab === "move") renderMove();
    else if (currentTab === "nourish") renderNourish();
    else if (currentTab === "sanctuary") renderSanctuary();
    else if (currentTab === "garden") renderGarden();
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h >= 23 || h < 4) return "Good Night";
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  }

  /* Today is laid out by the time of day. Morning and afternoon lead with the plan and the
     next step. Evening leads with gratitude and tomorrow's plan. Night (the hours Puppush
     sleeps, 23:00 to 06:00) is the quiet view when she has it switched on. */
  function getDayPart() {
    const h = new Date().getHours();
    if (h >= 23 || h < 6) return "night";
    if (h < 17) return "day";
    return "evening";
  }
  function nightQuietOn() {
    return getDayPart() === "night" && window.KalaState.get().settings.nightQuiet === true;
  }

  /* Sky for the Today header. Same hour boundaries as getGreeting, plus night for the
     hours Puppush sleeps (23:00 to 06:00). */
  function getSkyPhase() {
    const h = new Date().getHours();
    if (h >= 23 || h < 6) return "night";
    if (h < 12) return "dawn";
    if (h < 17) return "day";
    return "dusk";
  }

  /* Meals logged today. A today-log from the older version may hold "cozy_kitchen"
     in completedRituals, which counts as one meal. */
  function cookCount(log) {
    if (!log) return 0;
    const n = Number(log.cookLogs) || 0;
    const legacy = Array.isArray(log.completedRituals) && log.completedRituals.includes("cozy_kitchen") ? 1 : 0;
    return n + legacy;
  }

  function movementCount(log) {
    if (!log) return 0;
    const rituals = Array.isArray(log.completedRituals)
      ? log.completedRituals.filter(id => window.KALA_CONTENT.moveRituals.some(m => m.id === id)).length
      : 0;
    return rituals + (Array.isArray(log.moves) ? log.moves.length : 0);
  }

  function movementToast(give, wanted) {
    if (give <= 0) return "Logged. That is a full day of movement, so no more points today.";
    if (give < wanted) return `Logged · +${kalaXp(give)} XP. That is a full day of movement.`;
    return `Logged · +${kalaXp(give)} XP`;
  }

  /* Water and vitamin: one code path each, shared by every button that logs them */
  function logWaterQuick() {
    const res = window.KalaState.logWaterGlass();
    window.KalaAudio.waterPlink();
    showToast(res.bonus ? `2000 ml reached · +${kalaXp(1)} XP and a +${kalaXp(5)} XP bonus` : `${res.ml} ml today · +${kalaXp(1)} XP`);
  }

  function logVitaminQuick() {
    const log = window.KalaState.getTodayLog();
    if (!log.vitaminTaken) {
      log.vitaminTaken = true;
      window.KalaState.awardProgress(2, 2, "Daily Vitamin");
      window.KalaAudio.chime();
      showToast(`Daily vitamin logged · +${kalaXp(2)} XP`);
    } else showToast("Already logged today");
  }

  /* The guided coach awards ritual.xp itself, so it is handed a copy that carries only
     what today's movement cap still allows. */
  function openCoach(r) {
    const log = window.KalaState.getTodayLog();
    const done = log.completedRituals.includes(r.id);
    const give = done ? 0 : Math.min(r.xp, window.KalaState.movementXpLeft());
    pendingCoach = done ? null : { title: r.title, give };
    window.KalaExperiences.openExerciseCoach({ ...r, xp: give, coins: give });
  }

  function getNextStepsForTide(tide, phaseId) {
    const isGymDay = window.KalaState.get().settings.gymDays.includes(new Date().getDay());
    const canGym = phaseId !== "p3_fourth_tri";

    if (tide === "low") {
      return [
        { id: "low_rest", title: "Rest Without Guilt (Growing a Human Counts)", xp: 3, coins: 3, why: "On low-battery days, lying down, sipping water, and letting your body restore is the whole ritual." },
        { id: "walk_5m", title: "2-Min Stretch or Slow Steps Around the Room", xp: 5, coins: 5, why: "Just 2 minutes of gentle movement eases couch stiffness without draining you." },
        { id: "breathe_quick", title: "60-Second Breathe with Puppush", xp: 2, coins: 2, why: "Softens your nervous system when emotions or fatigue feel heavy.", action: "breathe" }
      ];
    }

    const list = [];
    if (isGymDay && canGym) {
      list.push({ id: "gym_together", title: "Tag Along to the Gym Together", xp: 12, coins: 12, why: "Going together removes the friction of starting. Even a 15-min walk and light bands is a full win." });
    }
    list.push(
      { id: "walk_5m", title: "5-Min Post-Meal or Sunset Walk", xp: 5, coins: 5, why: "Smooths blood sugar dips and lifts heavy afternoon fatigue." },
      { id: "band_shoulders", title: "6-Min Band Shoulder & Posture Coach", xp: 5, coins: 5, why: "Unwinds rounded couch shoulders and strengthens your upper back for baby.", action: "coach_bands" },
      { id: "daily_sweep", title: "5-Min Daily Sweep (One Tiny Corner)", xp: 5, coins: 5, why: "Stop when 5 minutes are up — no need to finish the whole house." },
      { id: "cozy_kitchen", title: "Make Something Good in the Kitchen", action: "cook", why: "Nourishing, enjoyable food. Eggs, local fish, veggies first, or a cozy bowl." }
    );
    return list;
  }

  function renderToday() {
    const el = document.getElementById("screen-today");
    const st = window.KalaState.get();
    const log = window.KalaState.getTodayLog();
    const lc = window.KalaState.getLifecycle();
    const pupStage = window.KalaState.getPuppushStage();
    const tide = log.tide || "steady";
    const steps = getNextStepsForTide(tide, lc.phaseId);
    const step = steps[nextStepIndex % steps.length];
    const isMoveStep = MOVE_STEP_IDS.includes(step.id);
    const doneAlready = step.action === "cook" ? cookCount(log) >= 1 : log.completedRituals.includes(step.id);
    const moveLeft = window.KalaState.movementXpLeft();
    const stepXp = isMoveStep ? Math.min(step.xp, moveLeft) : step.xp;

    const sched = window.PuppushRig.getScheduleState();
    const pupMood = sched.sleeping ? "sleep" : (tide === "low" ? "sleep" : (tide === "high" ? "star" : "awake"));
    const pupSpeech = sched.bubble
      ? sched.bubble
      : tide === "low"
      ? "Low tide today — Puppush is curled up resting right beside you."
      : tide === "high"
      ? "Lovely energy today! Tap Puppush to watch him pounce or deliver a note."
      : "One tiny rhythm at a time. You're doing wonderfully.";

    const waterMl = log.waterGlasses * 250;
    const waterPct = Math.min(100, Math.round((waterMl / 2000) * 100));
    const moveDoneCount = movementCount(log);
    const nourishDoneCount = log.completedRituals.filter(id => id !== "cozy_kitchen" && window.KALA_CONTENT.nourishCards.some(n => n.id === id)).length + cookCount(log);
    const moodLabels = { calm: "Calm", tender: "Tender", heavy: "Heavy", stormy: "Stormy" };
    const moodText = log.mood ? moodLabels[log.mood] : "Not checked in";

    // Build last 7 days gentle mood/activity dots (zero guilt, warm reflection)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weekDots = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const dLog = st.dailyLogs[key];
      const dActive = dLog && (dLog.waterGlasses > 0 || dLog.completedRituals?.length > 0 || dLog.moves?.length > 0 || (Number(dLog.cookLogs) || 0) > 0);
      const dotCls = dLog?.mood ? `mood-${dLog.mood}` : dActive ? "active" : "";
      return `<div class="week-dot-col"><div class="week-dot ${dotCls}"></div><span>${dayNames[d.getDay()]}</span></div>`;
    }).join("");

    /* Three holders. The gratitude holder is left alone while she is typing in it,
       so a re-render never takes the keyboard away. */
    const dayPart = getDayPart();
    const typingEl = document.activeElement;
    const typingOnToday = Boolean(typingEl) && el.contains(typingEl) && /^(INPUT|TEXTAREA)$/.test(typingEl.tagName);
    if (dayPart !== "night") nightShowAll = false;
    /* The quiet view never closes over a card she is typing in */
    const quiet = nightQuietOn() && !nightShowAll && !typingOnToday;
    el.dataset.daypart = dayPart;
    el.dataset.quiet = quiet ? "1" : "0";
    applyTheme();

    if (!document.getElementById("today-above") || !document.getElementById("today-plan")) {
      el.innerHTML = `<div id="today-above"></div><div id="today-grat" class="card card-sage today-grat"></div><div id="today-plan" class="card today-plan"></div><div id="today-below"></div>`;
    }

    document.getElementById("today-above").innerHTML = `
      <div class="today-sky" data-sky="${getSkyPhase()}">
        <h1 class="hero-greeting">${getGreeting()}</h1>
        <p class="subtitle">${lc.phase.label} · ${lc.isPostpartum ? lc.badge : `${lc.daysLeft} days to go`}</p>
        ${lc.isPostpartum ? "" : `<p class="due-line">${lc.badge} · Due ${escapeHtml(lc.dueLabel)}</p>`}
      </div>
      ${window.KalaState.newYearGiftOn() ? `
      <div class="card ny-wish">
        <span class="badge badge-gold">New Year 2027</span>
        <h2 class="ny-wish-title">Happy New Year, Aima</h2>
        <p class="ny-wish-text">Here is to a gentle and bright 2027, the year we meet our little one. Thank you for everything you carry so quietly.</p>
        <p class="ny-wish-text">A small gift: everything you do ${window.KalaState.xpBoost().note.includes("last day") ? "today still counts ten times" : "today and tomorrow counts ten times"}.</p>
        <p class="ny-wish-sign">With all my love, and a purr from Puppush</p>
      </div>` : ""}

      <div class="puppush-stage" id="today-pup-stage">
        <div class="puppush-hero-wrap" id="today-pup-wrap">
          ${window.PuppushRig.renderSVG({ mood: pupMood, equipped: st.economy.equippedPuppush, stage: pupStage.id , allowClip: true })}
        </div>
        <div class="puppush-bubble">${pupSpeech}</div>
        ${quiet ? `
        <div class="quiet-actions">
          <button class="btn btn-violet" id="quiet-breathe-btn">Breathe with Puppush for a minute</button>
          <button class="btn btn-ghost" id="quiet-note-btn">Read a gentle note</button>
          <button class="btn btn-ghost btn-sm" id="quiet-all-btn">Show me the rest of today</button>
        </div>` : ""}
        <div class="xp-bar-wrap">
          ${(b => b ? `<div class="xp-boost-note"><span class="badge badge-gold">${b.badge}</span><span>${b.note}</span></div>` : "")(window.KalaState.xpBoost())}
          <div class="xp-bar-meta">
            <span>${pupStage.label}</span>
            <span>${pupStage.toNext > 0 ? `${pupStage.xp} XP · ${pupStage.toNext} XP to grow` : `${pupStage.xp} XP · Fully Grown`}</span>
          </div>
          <div class="xp-track"><div class="xp-fill" style="width:${pupStage.pct}%;"></div></div>
          <div class="xp-star-note">Next garden star in ${window.KalaState.xpToNextStar()} XP</div>
        </div>
      </div>`;

    if (quiet) {
      document.getElementById("quiet-breathe-btn").onclick = () => window.KalaExperiences.openBreatheModal();
      document.getElementById("quiet-note-btn").onclick = () => {
        const note = window.KalaState.drawSurpriseNote();
        if (note) showToast(note.text, 9000);
      };
      document.getElementById("quiet-all-btn").onclick = () => { nightShowAll = true; renderToday(); };
    }

    renderTodayGratitude();
    renderTodayPlan();

    const stepBtnLabel = step.action === "breathe" ? "Start 60-Sec Breathe"
      : step.action === "coach_bands" ? "Open Guided Coach"
      : step.action === "cook" ? "Log a meal"
      : stepXp > 0 ? `Mark Done · +${kalaXp(stepXp)} XP` : "Mark Done";

    document.getElementById("today-below").innerHTML = `
      <div class="today-block">
        <div class="tide-row">
          <button class="tide-btn ${tide === "low" ? "active" : ""}" data-tide="low">Low Tide<span class="tide-sub">Rest & Soft</span></button>
          <button class="tide-btn ${tide === "steady" ? "active" : ""}" data-tide="steady">Steady<span class="tide-sub">Gentle Pace</span></button>
          <button class="tide-btn ${tide === "high" ? "active" : ""}" data-tide="high">High Tide<span class="tide-sub">Bright Flow</span></button>
        </div>

        <div class="card card-terracotta">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="badge badge-terracotta">Next Little Step</span>
            <button class="btn btn-ghost btn-sm" id="swap-step-btn" style="padding:4px 10px;font-size:12px;">Swap</button>
          </div>
          <div style="font-weight:600;font-size:16px;color:var(--ink-primary);">${step.title}</div>
          <div class="why-note">${step.why}</div>
          <div style="margin-top:12px;">
            ${doneAlready
              ? `<div class="badge badge-sage" style="width:100%;justify-content:center;padding:10px;">Done for now. Puppush is proud of you</div>`
              : `<button class="btn btn-primary" id="complete-step-btn">${stepBtnLabel}</button>`
            }
          </div>
        </div>
      </div>

      <div class="quick-grid quick-grid-3 today-block">
        <button class="quick-tile" id="quick-water">
          <div class="quick-tile-top">
            ${ICONS.water}
            <span class="badge badge-gold">+${kalaXp(1)} XP</span>
          </div>
          <div class="quick-tile-title">Water</div>
          <div class="quick-tile-meta">${log.waterGlasses} of 8 glasses</div>
        </button>

        <button class="quick-tile" id="quick-vitamin">
          <div class="quick-tile-top">
            ${ICONS.leaf}
            <span class="badge ${log.vitaminTaken ? "badge-sage" : "badge-gold"}">${log.vitaminTaken ? "Taken" : `+${kalaXp(2)} XP`}</span>
          </div>
          <div class="quick-tile-title">Vitamin</div>
          <div class="quick-tile-meta">${log.vitaminTaken ? "Done today" : "Tap when taken"}</div>
        </button>

        <button class="quick-tile" id="quick-move">
          <div class="quick-tile-top">
            ${ICONS.wave}
            ${moveDoneCount ? `<span class="badge badge-sage">${moveDoneCount} today</span>` : ""}
          </div>
          <div class="quick-tile-title">Log movement</div>
          <div class="quick-tile-meta">Any kind counts</div>
        </button>
      </div>

      <details class="today-more" id="today-more" ${todayMoreOpen ? "open" : ""}>
        <summary>Today so far</summary>
        <div class="today-more-body">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span style="font-family:var(--font-serif);font-size:17px;color:var(--ink-primary);">How You're Doing Today</span>
              <span class="badge badge-violet">${moodText}</span>
            </div>
            <div class="dash-grid">
              <div class="dash-cell">
                <div class="dash-label">Hydration</div>
                <div class="dash-val">${waterMl} / 2000 ml</div>
                <div class="dash-bar"><div class="dash-bar-fill" style="width:${waterPct}%;"></div></div>
              </div>
              <div class="dash-cell">
                <div class="dash-label">Movement</div>
                <div class="dash-val">${moveDoneCount} session${moveDoneCount === 1 ? "" : "s"}</div>
                <div class="dash-bar"><div class="dash-bar-fill" style="width:${Math.min(100, moveDoneCount * 50)}%;"></div></div>
              </div>
              <div class="dash-cell">
                <div class="dash-label">Nourish & Vitamin</div>
                <div class="dash-val">${log.vitaminTaken ? "Vitamin taken" : "Vitamin pending"} · ${nourishDoneCount} fuel</div>
              </div>
              <div class="dash-cell" id="dash-nest-cell" style="cursor:pointer;">
                <div class="dash-label">Next Nest Corner</div>
                <div class="dash-val" style="font-size:12.5px;font-weight:600;line-height:1.3;">${(() => {
                  const nextNest = st.nest.steps.find(s => !s.done);
                  return nextNest ? `${nextNest.zone}` : "All cozy for now";
                })()}</div>
              </div>
            </div>
            <div style="font-size:11.5px;color:var(--ink-muted);font-weight:600;">Last 7 Days Rhythm</div>
            <div class="week-dots">${weekDots}</div>
          </div>

          <button class="btn btn-violet" id="today-breathe-btn">Breathe with Puppush · 60-Sec Calm Reset</button>
        </div>
      </details>`;

    el.querySelectorAll(".tide-btn").forEach(btn => {
      btn.onclick = () => { log.tide = btn.dataset.tide; nextStepIndex = 0; window.KalaState.save(); window.KalaAudio.waterPlink(); };
    });

    document.getElementById("today-pup-stage").onclick = () => {
      window.KalaAudio.purr();
      window.PuppushRig.triggerAnimation(document.getElementById("today-pup-wrap"), "cycle");
      const note = window.KalaState.drawSurpriseNote();
      if (note) showToast(note.text, 4400);
    };

    document.getElementById("swap-step-btn").onclick = () => { nextStepIndex++; renderToday(); };

    const completeBtn = document.getElementById("complete-step-btn");
    if (completeBtn) {
      completeBtn.onclick = () => {
        if (step.action === "breathe") { window.KalaExperiences.openBreatheModal(); return; }
        if (step.action === "cook") { openCookModal(); return; }
        if (step.action === "coach_bands") {
          const r = window.KALA_CONTENT.moveRituals.find(x => x.id === "band_shoulders");
          if (r) openCoach(r);
          return;
        }
        if (log.completedRituals.includes(step.id)) return;
        log.completedRituals.push(step.id);
        if (isMoveStep) {
          const give = window.KalaState.awardMovement(step.xp, "Movement");
          window.KalaAudio.chime();
          window.PuppushRig.triggerAnimation(document.getElementById("today-pup-wrap"), "hop");
          showToast(give === step.xp ? `That's enough for right now · +${kalaXp(give)} XP` : movementToast(give, step.xp), give > 0 ? 3000 : 4200);
          return;
        }
        window.KalaState.awardProgress(step.xp, step.coins, step.title);
        window.KalaAudio.chime();
        window.PuppushRig.triggerAnimation(document.getElementById("today-pup-wrap"), "hop");
        showToast(`That's enough for right now · +${kalaXp(step.xp)} XP`);
      };
    }

    document.getElementById("quick-water").onclick = logWaterQuick;
    document.getElementById("quick-vitamin").onclick = logVitaminQuick;
    document.getElementById("quick-move").onclick = openMoveModal;

    const more = document.getElementById("today-more");
    more.addEventListener("toggle", () => { todayMoreOpen = more.open; });

    const dashNest = document.getElementById("dash-nest-cell");
    if (dashNest) dashNest.onclick = () => { gardenSubtab = "nest"; switchTab("garden"); };

    document.getElementById("today-breathe-btn").onclick = () => window.KalaExperiences.openBreatheModal();
  }

  /* The one editable gratitude line. Typing and chip taps only touch the draft, never save.
     While the input has focus this card is not rebuilt, so her text, caret and keyboard stay put. */
  function renderTodayGratitude() {
    const host = document.getElementById("today-grat");
    if (!host) return;
    const st = window.KalaState.get();
    const today = window.KalaState.todayStr();
    if (!Array.isArray(st.gratitude)) st.gratitude = [];
    const gratEntry = st.gratitude.find(g => g && g.date === today) || null;
    const fresh = !gratDraft || gratDraft.date !== today;
    if (fresh) {
      gratDraft = { date: today, text: gratEntry ? String(gratEntry.text || "") : "", theme: gratEntry ? gratEntry.theme : null };
    }

    const prev = host.querySelector("#grat-input");
    const hadFocus = Boolean(prev) && document.activeElement === prev;
    if (hadFocus && !fresh) {
      const note = host.querySelector("#grat-saved-note");
      if (note) note.hidden = !gratEntry;
      return;
    }
    const selStart = hadFocus ? prev.selectionStart : null;
    const selEnd = hadFocus ? prev.selectionEnd : null;

    host.innerHTML = `
      <label class="grat-title" for="grat-input">One thing I am grateful for today</label>
      <div class="grat-line">
        <input type="text" id="grat-input" class="input-field" maxlength="140" placeholder="Today I am grateful for" autocomplete="off">
        <button class="btn btn-sage btn-sm" id="grat-save-btn">Save</button>
      </div>
      <div class="grat-chips" role="group" aria-label="What it is about">
        ${window.KALA_CONTENT.gratitudeThemes.map(t => `<button type="button" class="grat-chip ${gratDraft.theme === t.id ? "selected" : ""}" data-theme-id="${t.id}" aria-pressed="${gratDraft.theme === t.id ? "true" : "false"}">${escapeHtml(t.label)}</button>`).join("")}
      </div>
      <div class="grat-saved-note" id="grat-saved-note" ${gratEntry ? "" : "hidden"}>Saved for today. You can change it any time today.</div>`;

    const gratInput = host.querySelector("#grat-input");
    const saveBtn = host.querySelector("#grat-save-btn");
    gratInput.value = gratDraft.text;
    if (hadFocus) {
      gratInput.focus({ preventScroll: true });
      try { gratInput.setSelectionRange(Math.min(selStart, gratInput.value.length), Math.min(selEnd, gratInput.value.length)); } catch {}
    }
    gratInput.oninput = () => { if (gratDraft) gratDraft.text = gratInput.value; };
    host.querySelectorAll(".grat-chip").forEach(chip => {
      chip.onclick = () => {
        if (!gratDraft) return;
        gratDraft.theme = chip.dataset.themeId;
        host.querySelectorAll(".grat-chip").forEach(c => {
          const on = c === chip;
          c.classList.toggle("selected", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
      };
    });
    gratInput.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); saveBtn.click(); } };
    saveBtn.onclick = () => {
      const state = window.KalaState.get();
      if (!Array.isArray(state.gratitude)) state.gratitude = [];
      const text = gratInput.value.trim().slice(0, 140);
      if (!text) { showToast("Write one small thing first"); gratInput.focus(); return; }
      const theme = gratDraft ? gratDraft.theme : null;
      const validTheme = window.KALA_CONTENT.gratitudeThemes.some(t => t.id === theme);
      if (!validTheme) { showToast("Pick what it is about"); return; }
      const day = window.KalaState.todayStr();
      const existing = state.gratitude.find(g => g && g.date === day);
      gratDraft = { date: day, text, theme };
      window.KalaAudio.waterPlink();
      if (existing) {
        existing.text = text;
        existing.theme = theme;
        window.KalaState.save();
        showToast("Updated in your keepsake");
      } else {
        state.gratitude.unshift({ date: day, text, theme });
        window.KalaState.awardProgress(3, 3, "Gratitude");
        showToast(`Kept in your keepsake · +${kalaXp(3)} XP`);
        if (window.PuppushRig && window.PuppushRig.queueAction) window.PuppushRig.queueAction("play");
      }
    };
  }

  /* My plan. One or two things for today and for tomorrow. A thing she has given thirty
     minutes earns PLAN_XP. Nothing is shown as missed. Like the gratitude line, the card
     has its own holder and is left alone while she is typing in it. */
  function renderTodayPlan() {
    const host = document.getElementById("today-plan");
    if (!host) return;
    const KS = window.KalaState;
    const days = { today: KS.planDayKey(0), tomorrow: KS.planDayKey(1) };
    const yesterday = KS.planDayKey(-1);
    const dayTurned = planDraftDay !== days.today;
    if (dayTurned) { planDrafts = { today: "", tomorrow: "" }; planDraftDay = days.today; }

    const active = document.activeElement;
    const typing = Boolean(active) && host.contains(active) && active.classList.contains("plan-input");
    if (typing && !dayTurned) return;

    const max = KS.PLAN_MAX_PER_DAY;
    const todayList = KS.getPlans(days.today);
    const carry = todayList.length < max
      ? KS.getPlans(yesterday).map((it, i) => ({ it, i })).filter(x => !x.it.done)
      : [];

    /* Tomorrow is open in the evening and at night, folded earlier in the day, until she opens or folds it herself */
    const tomorrowOpen = planTomorrowOpen === null ? getDayPart() !== "day" : planTomorrowOpen;
    const rowsFor = (which) => KS.getPlans(days[which]).map((it, i) => `
        <div class="plan-row ${it.done ? "is-done" : ""}">
          <div class="plan-text">${escapeHtml(it.text)}</div>
          <div class="plan-row-actions">
            ${it.done
              ? `<span class="badge badge-sage">Thirty minutes given</span>`
              : `${which === "today" ? `<button type="button" class="btn btn-sage btn-sm plan-done-btn" data-which="${which}" data-i="${i}">I gave this 30 minutes · +${kalaXp(KS.PLAN_XP)} XP</button>` : ""}
                 <button type="button" class="btn btn-ghost btn-sm plan-remove-btn" data-which="${which}" data-i="${i}" aria-label="Remove ${escapeHtml(it.text)}">Remove</button>`}
          </div>
        </div>`).join("");

    const addFor = (which, placeholder) => KS.getPlans(days[which]).length < max ? `
        <div class="grat-line plan-add">
          <input type="text" class="input-field plan-input" data-which="${which}" maxlength="${KS.PLAN_TEXT_MAX}" placeholder="${placeholder}" autocomplete="off" aria-label="${placeholder}">
          <button type="button" class="btn btn-ghost btn-sm plan-add-btn" data-which="${which}">Add</button>
        </div>` : "";

    host.innerHTML = `
      <div class="grat-title">My plan</div>
      <p class="plan-helper">One or two things that matter to you. Thirty minutes on one is plenty.</p>
      <div class="plan-section">
        <div class="plan-label">Today</div>
        ${rowsFor("today")}
        ${carry.map(x => `
        <div class="plan-row plan-carry">
          <div class="plan-text">${escapeHtml(x.it.text)}</div>
          <div class="plan-row-actions"><button type="button" class="btn btn-ghost btn-sm plan-carry-btn" data-i="${x.i}">Bring to today</button></div>
        </div>`).join("")}
        ${addFor("today", "Something for today")}
      </div>
      <details class="plan-section plan-tomorrow" id="plan-tomorrow" ${tomorrowOpen ? "open" : ""}>
        <summary class="plan-label">Tomorrow${KS.getPlans(days.tomorrow).length ? ` · ${KS.getPlans(days.tomorrow).length} planned` : ""}</summary>
        ${rowsFor("tomorrow")}
        ${addFor("tomorrow", "Something for tomorrow")}
      </details>`;
    /* Remember only her own tap. The toggle event also fires when the card is drawn open. */
    host.querySelector("#plan-tomorrow > summary").onclick = () => { planTomorrowOpen = !host.querySelector("#plan-tomorrow").open; };

    host.querySelectorAll(".plan-input").forEach(inp => {
      const which = inp.dataset.which;
      inp.value = planDrafts[which] || "";
      inp.oninput = () => { planDrafts[which] = inp.value; };
      inp.onkeydown = e => {
        if (e.key === "Enter") { e.preventDefault(); host.querySelector(`.plan-add-btn[data-which="${which}"]`).click(); }
      };
    });
    host.querySelectorAll(".plan-add-btn").forEach(btn => {
      btn.onclick = () => {
        const which = btn.dataset.which;
        const inp = host.querySelector(`.plan-input[data-which="${which}"]`);
        const res = KS.addPlan(days[which], inp ? inp.value : "");
        if (!res.ok) { showToast(res.msg); if (inp) inp.focus(); return; }
        planDrafts[which] = "";
        if (inp) inp.blur();
        window.KalaAudio.waterPlink();
        showToast(which === "today" ? "Added to today" : "Kept for tomorrow");
        renderTodayPlan();
      };
    });
    host.querySelectorAll(".plan-done-btn").forEach(btn => {
      btn.onclick = () => {
        if (!KS.completePlan(days[btn.dataset.which], Number(btn.dataset.i))) return;
        window.KalaAudio.chime();
        showToast(`Thirty minutes given · +${kalaXp(KS.PLAN_XP)} XP`);
        if (window.PuppushRig && window.PuppushRig.queueAction) window.PuppushRig.queueAction("play");
        renderTodayPlan();
      };
    });
    host.querySelectorAll(".plan-remove-btn").forEach(btn => {
      btn.onclick = () => { KS.removePlan(days[btn.dataset.which], Number(btn.dataset.i)); renderTodayPlan(); };
    });
    host.querySelectorAll(".plan-carry-btn").forEach(btn => {
      btn.onclick = () => { KS.movePlan(yesterday, Number(btn.dataset.i), days.today); renderTodayPlan(); };
    });
  }

  /* Cooking picker. Opened from the Nourish card and from the Today step. Pays per meal,
     for at most cookDailyMax meals a day. */
  function openCookModal() {
    const sheet = document.getElementById("modal-sheet");
    const max = window.KALA_CONTENT.cookDailyMax;
    if (cookCount(window.KalaState.getTodayLog()) >= max) { showToast("Cooked today"); return; }

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">What did you make</h2>
        <button class="btn btn-ghost btn-sm" id="cook-close-btn">Close</button>
      </div>
      <p class="sheet-helper">Pick the one that fits. Cooking counts, however simple.</p>
      <div class="choice-list">
        ${window.KALA_CONTENT.cookChoices.map(c => `
          <button type="button" class="choice-btn" data-cook-id="${c.id}">
            <span>${escapeHtml(c.label)}</span>
            <span class="badge badge-gold">+${kalaXp(c.xp)} XP</span>
          </button>`).join("")}
      </div>`;

    document.getElementById("cook-close-btn").onclick = closeModal;
    sheet.querySelectorAll(".choice-btn").forEach(btn => {
      btn.onclick = () => {
        const choice = window.KALA_CONTENT.cookChoices.find(c => c.id === btn.dataset.cookId);
        const log = window.KalaState.getTodayLog();
        closeModal();
        if (!choice || cookCount(log) >= max) return;
        log.cookLogs += 1;
        window.KalaState.awardProgress(choice.xp, choice.xp, "Cooking");
        window.KalaAudio.chime();
        showToast(`Lovely. That counts · +${kalaXp(choice.xp)} XP`);
      };
    });
    sheet.scrollTop = 0;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  /* Log any movement. Opened from the Move screen and from Today. */
  function moveMinutesLabel(minutes) {
    const opt = window.KALA_CONTENT.moveMinuteOptions.find(o => o.minutes === Number(minutes));
    return `${opt ? opt.label : Number(minutes) || 0} min`;
  }

  function openMoveModal() {
    const sheet = document.getElementById("modal-sheet");
    const OTHER = "Something else";
    moveDraft = { type: null, minutes: null };

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">What did you do</h2>
        <button class="btn btn-ghost btn-sm" id="move-close-btn">Close</button>
      </div>
      <p class="sheet-helper">Five minutes counts. Go at the pace that feels good today.</p>
      <div class="sheet-label" id="move-act-label">Activity</div>
      <div class="grat-chips" role="group" aria-labelledby="move-act-label">
        ${window.KALA_CONTENT.moveActivities.map(a => `<button type="button" class="grat-chip move-act-chip" data-act="${escapeHtml(a)}" aria-pressed="false">${escapeHtml(a)}</button>`).join("")}
      </div>
      <input type="text" id="move-other-input" class="input-field" maxlength="30" placeholder="What was it" autocomplete="off" aria-label="What was it" hidden style="margin-top:10px;">
      <div class="sheet-label" id="move-min-label">Minutes</div>
      <div class="grat-chips" role="group" aria-labelledby="move-min-label">
        ${window.KALA_CONTENT.moveMinuteOptions.map(o => `<button type="button" class="grat-chip move-min-chip" data-min="${o.minutes}" aria-pressed="false">${escapeHtml(o.label)}</button>`).join("")}
      </div>
      <button class="btn btn-primary" id="move-log-it-btn" style="margin-top:16px;">Log it</button>`;

    const otherInput = document.getElementById("move-other-input");
    const pick = (selector, chip) => {
      sheet.querySelectorAll(selector).forEach(c => {
        const on = c === chip;
        c.classList.toggle("selected", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    };
    sheet.querySelectorAll(".move-act-chip").forEach(chip => {
      chip.onclick = () => {
        moveDraft.type = chip.dataset.act;
        pick(".move-act-chip", chip);
        otherInput.hidden = moveDraft.type !== OTHER;
        if (!otherInput.hidden) otherInput.focus();
      };
    });
    sheet.querySelectorAll(".move-min-chip").forEach(chip => {
      chip.onclick = () => { moveDraft.minutes = Number(chip.dataset.min); pick(".move-min-chip", chip); };
    });
    document.getElementById("move-close-btn").onclick = closeModal;
    document.getElementById("move-log-it-btn").onclick = () => {
      if (!moveDraft || !moveDraft.type) { showToast("Pick what you did first"); return; }
      const opt = window.KALA_CONTENT.moveMinuteOptions.find(o => o.minutes === moveDraft.minutes);
      if (!opt) { showToast("Pick how many minutes"); return; }
      let type = moveDraft.type;
      if (type === OTHER) {
        const custom = otherInput.value.trim().slice(0, 30);
        if (custom) type = custom;
      }
      const log = window.KalaState.getTodayLog();
      const entry = { type, minutes: opt.minutes, xp: 0 };
      log.moves.push(entry);
      moveDraft = null;
      closeModal();
      const give = window.KalaState.awardMovement(opt.xp, "Movement", g => { entry.xp = g; });
      if (give > 0) window.KalaAudio.chime(); else window.KalaAudio.waterPlink();
      showToast(movementToast(give, opt.xp), give > 0 ? 3000 : 4200);
    };
    sheet.scrollTop = 0;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  function renderMove() {
    const el = document.getElementById("screen-move");
    const st = window.KalaState.get();
    const log = window.KalaState.getTodayLog();
    const lc = window.KalaState.getLifecycle();
    const isGymDay = st.settings.gymDays.includes(new Date().getDay());

    const rituals = window.KALA_CONTENT.moveRituals.filter(r => r.phases.includes(lc.phaseId));
    const moveLeft = window.KalaState.movementXpLeft();
    const needsClearance = lc.phaseId === "p4_rebuild" && !st.profile.sixWeekCleared;

    el.innerHTML = `
      <h1 class="hero-greeting">Move Softly</h1>
      <p class="subtitle">${lc.phase.gymNote}</p>

      <div class="card card-sage move-log-card">
        <button class="btn btn-primary" id="move-log-btn">Log movement</button>
        <p class="sheet-helper" style="margin:10px 0 0;">Five minutes counts. Go at the pace that feels good today.</p>
        ${log.moves.length ? `
          <div class="move-log-list">
            <div class="sheet-label" style="margin-top:12px;">Logged today</div>
            ${log.moves.map(m => `<div class="move-log-row"><span>${escapeHtml(m && m.type)}</span><span>${escapeHtml(moveMinutesLabel(m && m.minutes))}</span></div>`).join("")}
          </div>` : ""}
      </div>

      ${needsClearance ? `
        <div class="card card-violet">
          <div style="font-weight:600;color:var(--ink-primary);">6-Week Postnatal Check-Up Gate</div>
          <p style="font-size:13px;margin:6px 0 10px;">Wait until your doctor clears you before returning to gym sessions or ocean swims.</p>
          <button class="btn btn-sage btn-sm" id="clear-6wk-btn">My doctor cleared me</button>
        </div>` : ""}

      ${isGymDay && lc.phaseId !== "p3_fourth_tri" ? `
        <div class="card card-gold">
          <span class="badge badge-gold">Today is a Gym Day (Sun / Tue / Thu)</span>
          <div style="font-weight:600;font-size:16px;margin-top:6px;color:var(--ink-primary);">Tag Along Together</div>
          <p style="font-size:13px;margin:4px 0 0;color:var(--ink-muted);">Even a 15-minute incline walk and a few light band rows is a full win.</p>
        </div>` : ""}

      ${rituals.map(r => {
        const locked = needsClearance && r.requiresSixWeekClear;
        const done = log.completedRituals.includes(r.id);
        const xpNow = Math.min(r.xp, moveLeft);
        return `
          <div class="card card-sage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge badge-sage">${r.tag} · ${r.duration}</span>
              <span class="badge badge-gold">${done ? "Done" : xpNow > 0 ? `+${kalaXp(xpNow)} XP` : "For you"}</span>
            </div>
            <div style="font-weight:600;font-size:16px;color:var(--ink-primary);margin-top:7px;">${r.title}</div>
            <div class="why-note"><strong>Why this helps:</strong> ${r.why}</div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
              ${locked
                ? `<div style="font-size:12.5px;color:var(--accent-violet);">Unlocks after your 6-week check-up clearance above.</div>`
                : `
                  <button class="btn btn-primary btn-sm coach-open-btn" data-id="${r.id}" style="width:auto;flex:1;">Preview Poses & Coach</button>
                  ${done
                    ? `<span class="badge badge-sage" style="padding:8px 12px;">Done today</span>`
                    : `<button class="btn btn-ghost btn-sm move-done-btn" data-id="${r.id}" data-xp="${r.xp}">Quick Log</button>`
                  }`
              }
            </div>
          </div>`;
      }).join("")}`;

    const clrBtn = document.getElementById("clear-6wk-btn");
    if (clrBtn) clrBtn.onclick = () => { st.profile.sixWeekCleared = true; window.KalaState.save(); showToast("Gym & Ocean Swim unlocked gently"); };

    el.querySelectorAll(".coach-open-btn").forEach(btn => {
      btn.onclick = () => {
        const r = window.KALA_CONTENT.moveRituals.find(x => x.id === btn.dataset.id);
        if (r) openCoach(r);
      };
    });

    document.getElementById("move-log-btn").onclick = openMoveModal;

    el.querySelectorAll(".move-done-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id, xp = Number(btn.dataset.xp);
        if (!log.completedRituals.includes(id)) {
          log.completedRituals.push(id);
          const give = window.KalaState.awardMovement(xp, "Movement");
          window.KalaAudio.chime();
          showToast(give === xp ? `Lovely movement · +${kalaXp(give)} XP` : movementToast(give, xp), give > 0 ? 3000 : 4200);
        }
      };
    });
  }

  function renderNourish() {
    const el = document.getElementById("screen-nourish");
    const log = window.KalaState.getTodayLog();
    const ml = log.waterGlasses * 250;
    const pct = Math.min(100, Math.round((ml / 2000) * 100));

    el.innerHTML = `
      <h1 class="hero-greeting">Nourish & Hydrate</h1>
      <p class="subtitle">Steady energy and cozy food you genuinely enjoy — 1 glass (250 ml) earns ${kalaXp(1)} XP, and hitting 2000 ml unlocks +${kalaXp(5)} bonus XP.</p>

      <div class="card card-sage" style="text-align:center;">
        <div style="font-family:var(--font-serif);font-size:19px;color:var(--ink-primary);">Moon-Water Glass</div>
        <div style="font-size:13px;color:var(--ink-muted);margin-bottom:10px;">${log.waterGlasses} of 8 glasses · ${ml} / 2000 ml (${pct}%)</div>
        <div style="height:14px;border-radius:999px;background:var(--bg-well);overflow:hidden;margin:0 auto 14px;max-width:260px;">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--accent-sage),#4F8C94);transition:width 0.4s var(--ease-calm);"></div>
        </div>
        <button class="btn btn-primary" id="nourish-water-btn" style="max-width:250px;">Drink 250 ml · +${kalaXp(1)} XP</button>
      </div>

      <h2 class="section-title">Gentle Fuel Ideas</h2>
      ${window.KALA_CONTENT.nourishCards.map(c => {
        if (c.cooking) {
          const cooked = cookCount(log);
          return `
          <div class="card card-gold">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-gold">${c.tag}</span>
              <span class="badge badge-sage">+${kalaXp(4)} to +${kalaXp(12)} XP</span>
            </div>
            <div style="font-weight:600;font-size:15.5px;color:var(--ink-primary);margin-top:6px;">${c.title}</div>
            <p style="font-size:13.2px;color:var(--ink-muted);margin:6px 0 10px;">${c.why}</p>
            ${cooked >= window.KALA_CONTENT.cookDailyMax
              ? `<span class="badge badge-sage">Cooked today</span>`
              : `<button class="btn btn-ghost btn-sm" id="nourish-cook-btn">Log a meal</button>`
            }
          </div>`;
        }
        const done = log.completedRituals.includes(c.id);
        return `
          <div class="card card-gold">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-gold">${c.tag}</span>
              <span class="badge badge-sage">+${kalaXp(c.xp)} XP</span>
            </div>
            <div style="font-weight:600;font-size:15.5px;color:var(--ink-primary);margin-top:6px;">${c.title}</div>
            <p style="font-size:13.2px;color:var(--ink-muted);margin:6px 0 10px;">${c.why}</p>
            ${done
              ? `<span class="badge badge-sage">Enjoyed today</span>`
              : `<button class="btn btn-ghost btn-sm nourish-done-btn" data-id="${c.id}" data-xp="${c.xp}" data-coins="${c.coins}">Logged · +${kalaXp(c.xp)} XP</button>`
            }
          </div>`;
      }).join("")}`;

    document.getElementById("nourish-water-btn").onclick = logWaterQuick;
    const cookBtn = document.getElementById("nourish-cook-btn");
    if (cookBtn) cookBtn.onclick = openCookModal;

    el.querySelectorAll(".nourish-done-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id, xp = Number(btn.dataset.xp), coins = Number(btn.dataset.coins);
        if (!log.completedRituals.includes(id)) {
          log.completedRituals.push(id);
          window.KalaState.awardProgress(xp, coins, "Nourish");
          window.KalaAudio.chime();
          showToast(`Nourished! +${kalaXp(xp)} XP`);
        }
      };
    });
  }

  function renderSanctuary() {
    const el = document.getElementById("screen-sanctuary");
    const st = window.KalaState.get();
    const log = window.KalaState.getTodayLog();
    const card = window.KALA_CONTENT.compassionCards[compassionIdx % window.KALA_CONTENT.compassionCards.length];
    const gameMin = Math.ceil(window.KalaState.getGameRemainingSec() / 60);

    const today = window.KalaState.todayStr();
    if (!Array.isArray(st.gratitude)) st.gratitude = [];
    const gratEntry = st.gratitude.find(g => g && g.date === today) || null;
    const cupLeft = (log.cupEarned || 0) < 3;

    el.innerHTML = `
      <h1 class="hero-greeting">Sanctuary</h1>
      <p class="subtitle">A quiet corner to exhale, create, play softly, and fill your own cup.</p>

      <div class="card card-violet">
        <span class="badge badge-violet">Self-Compassion</span>
        <p style="font-family:var(--font-serif);font-size:18.5px;color:var(--ink-primary);margin:10px 0 6px;line-height:1.35;">“${card.quote}”</p>
        <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">${card.prompt}</p>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-violet btn-sm" id="sanc-breathe-btn" style="flex:1;">60-Sec Breathe</button>
          <button class="btn btn-ghost btn-sm" id="sanc-next-card">Another Card</button>
        </div>
      </div>

      <div class="card card-gold" id="poet-jar-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="badge badge-gold" id="poet-jar-badge">Gentle Note Jar · 365</span>
          <button class="btn btn-primary btn-sm" id="pull-poet-note-btn" style="width:auto;padding:6px 14px;">Pull a Note</button>
        </div>
        <div id="poet-note-paper" class="poet-paper">
          <p id="poet-quote" style="font-family:var(--font-serif);font-size:16.5px;color:var(--ink-primary);margin:0 0 6px;line-height:1.42;"></p>
          <div id="poet-attr" style="font-size:12px;font-weight:600;color:var(--accent-terracotta);margin-bottom:6px;"></div>
          <div id="poet-prompt" style="font-size:12.5px;color:var(--ink-muted);"></div>
        </div>
      </div>

      <div class="card card-sage" id="gratitude-card">
        <div class="grat-title">My gratitude keepsake</div>
        ${gratEntry && typeof gratEntry.text === "string" && gratEntry.text.trim()
          ? `<div class="grat-today-line">${escapeHtml(gratEntry.text)}</div>`
          : `<p class="grat-saved-note" style="margin:0;">Your line for today is written on the Today screen.</p>`}
        <div class="grat-actions" style="justify-content:flex-start;">
          <button class="btn btn-ghost btn-sm" id="grat-keepsake-btn">Open my keepsake</button>
        </div>
      </div>

      <h2 class="section-title">Play & Fill Your Cup</h2>
      <div class="quick-grid">
        <button class="quick-tile" id="open-hop-game">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.moon}
            <span class="badge badge-gold">${gameMin > 0 ? `${gameMin}m left` : "Napping"}</span>
          </div>
          <div class="quick-tile-title">Moonlight Hop</div>
          <div class="quick-tile-meta">Jump with Puppush (20m cap)</div>
        </button>

        <button class="quick-tile" id="open-pairs-game">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.garden}
            <span class="badge badge-sage">${(log.pairsEarned || 0) < PAIRS_EARN_PER_DAY ? `+${kalaXp(PAIRS_XP)} XP` : "For fun"}</span>
          </div>
          <div class="quick-tile-title">Quiet Pairs</div>
          <div class="quick-tile-meta">Match the night garden cards</div>
        </button>

        <button class="quick-tile" id="open-questions">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.wave}
            <span class="badge badge-violet">${openQuestionCount(st) ? `${openQuestionCount(st)} to ask` : "For the doctor"}</span>
          </div>
          <div class="quick-tile-title">My Questions</div>
          <div class="quick-tile-meta">Keep them for the next appointment</div>
        </button>

        <button class="quick-tile" id="open-names">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.leaf}
            <span class="badge badge-gold">${(st.names || []).length ? `${st.names.length} ${st.names.length === 1 ? "name" : "names"}` : "Start a list"}</span>
          </div>
          <div class="quick-tile-title">Baby Names</div>
          <div class="quick-tile-meta">Collect the ones you like</div>
        </button>

        <button class="quick-tile" id="open-sketch-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.brush}
            <span class="badge badge-sage">Paintbrush</span>
          </div>
          <div class="quick-tile-title">Cozy Sketch Pad</div>
          <div class="quick-tile-meta">Opacity, brush & Undo</div>
        </button>

        <button class="quick-tile" id="open-cup-spark">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.cup}
            <span class="badge badge-gold">${cupLeft ? `+${kalaXp(3)} XP` : "For you"}</span>
          </div>
          <div class="quick-tile-title">Fill Your Cup</div>
          <div class="quick-tile-meta">${log.cupCard ? "Open today's card" : "Draw a 5-min joy spark"}</div>
        </button>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="font-weight:600;color:var(--ink-primary);">How Do You Feel Right Now?</div>
          <button class="btn btn-ghost btn-sm" id="copy-mood-summary" style="padding:4px 10px;font-size:11.5px;">View Summary</button>
        </div>
        <div class="mood-row">
          ${[
            { id: "calm", label: "Calm" },
            { id: "tender", label: "Tender" },
            { id: "heavy", label: "Heavy" },
            { id: "stormy", label: "Stormy" }
          ].map(m => `<button class="mood-btn ${log.mood === m.id ? "active" : ""}" data-mood="${m.id}">${m.label}</button>`).join("")}
        </div>
        <pre id="mood-summary-box" hidden style="margin-top:10px;padding:10px;border-radius:10px;background:var(--bg-well);font-size:12px;white-space:pre-wrap;color:var(--ink-primary);"></pre>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:6px;">Quiet Brain Dump</div>
        <textarea id="brain-dump-input" class="input-field" rows="3" placeholder="Unload any racing thoughts here so your head can rest..."></textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:8px;">
          <button class="btn btn-sage btn-sm" id="save-dump-btn">Unload & Save (+${kalaXp(2)} XP)</button>
        </div>
        <div id="brain-dump-list"></div>
      </div>`;

    /* Brain dumps stay folded: date and a short preview, tap to open. The latest three show here,
       and everything is in the vault. */
    const dumpList = document.getElementById("brain-dump-list");
    const allDumps = validDumps(st);
    dumpList.innerHTML = allDumps.slice(0, DUMPS_ON_SCREEN).map(dumpRowMarkup).join("") +
      (allDumps.length > DUMPS_ON_SCREEN
        ? `<button class="btn btn-ghost btn-sm" id="open-dump-vault-btn" style="margin-top:10px;">Open my brain dump vault</button>`
        : "");
    const vaultBtn = document.getElementById("open-dump-vault-btn");
    if (vaultBtn) vaultBtn.onclick = openDumpVault;

    function showPoetNote(animate = false) {
      const notes = window.KALA_CONTENT.poetNotes;
      const pn = notes[poetNoteIdx % notes.length];
      if (!pn) return; // note jar not loaded: keep the rest of the screen working
      const paper = document.getElementById("poet-note-paper");
      document.getElementById("poet-quote").textContent = `“${pn.quote}”`;
      document.getElementById("poet-attr").textContent = `— ${pn.author} · ${pn.work}`;
      const b = document.getElementById("poet-jar-badge"); if (b) b.textContent = `Note #${(poetNoteIdx % notes.length) + 1} of ${notes.length}`;
      document.getElementById("poet-prompt").textContent = pn.prompt;
      if (animate && paper) {
        paper.classList.remove("unfold");
        void paper.offsetWidth;
        paper.classList.add("unfold");
      }
    }
    showPoetNote(false);

    document.getElementById("pull-poet-note-btn").onclick = () => {
      if (!window.KALA_CONTENT.poetNotes.length) return;
      poetNoteIdx = (poetNoteIdx + 1 + Math.floor(Math.random() * 3)) % window.KALA_CONTENT.poetNotes.length;
      showPoetNote(true);
      window.KalaAudio.waterPlink();
      if (!log.completedRituals.includes("poet_note_today")) {
        log.completedRituals.push("poet_note_today");
        window.KalaState.awardProgress(1, 1, "Pulled a Gentle Note");
        showToast(`A gentle note for your pocket · +${kalaXp(1)} XP`);
      }
    };

    document.getElementById("sanc-breathe-btn").onclick = () => window.KalaExperiences.openBreatheModal();
    document.getElementById("sanc-next-card").onclick = () => { compassionIdx++; renderSanctuary(); };
    document.getElementById("open-hop-game").onclick = () => window.KalaExperiences.openMoonlightHop();
    document.getElementById("open-questions").onclick = openQuestionsModal;
    document.getElementById("open-names").onclick = openNamesModal;
    document.getElementById("open-sketch-pad").onclick = () => window.KalaExperiences.openSketchPad();
    document.getElementById("open-cup-spark").onclick = () => openCupModal();
    document.getElementById("open-pairs-game").onclick = openPairsGame;

    document.getElementById("grat-keepsake-btn").onclick = () => openKeepsakeModal();

    el.querySelectorAll(".mood-btn").forEach(btn => {
      btn.onclick = () => { window.KalaState.logMood(btn.dataset.mood); window.KalaAudio.waterPlink(); showToast("Gentle check-in saved"); };
    });

    document.getElementById("copy-mood-summary").onclick = () => {
      const box = document.getElementById("mood-summary-box");
      const txt = window.KalaState.exportMoodSummaryText();
      box.textContent = txt; box.hidden = !box.hidden;
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      showToast("Doctor-ready summary ready");
    };

    document.getElementById("save-dump-btn").onclick = () => {
      const inp = document.getElementById("brain-dump-input");
      if (!inp.value.trim()) return;
      st.sanctuary.brainDumps.unshift({ id: Date.now(), date: window.KalaState.todayStr(), text: inp.value.trim() });
      /* Her writing is kept. The old limit of 30 silently dropped older entries. */
      st.sanctuary.brainDumps = st.sanctuary.brainDumps.slice(0, DUMPS_KEPT);
      inp.value = "";
      window.KalaState.awardProgress(2, 2, "Brain dump");
      window.KalaAudio.waterPlink();
      showToast(`Thoughts unloaded safely · +${kalaXp(2)} XP`);
    };
  }

  /* Quiet Pairs: a calm memory game. Twelve cards, six pairs, no timer and no way to lose.
     Finishing a board earns a little, three boards a day at most. After that it is only for fun. */
  const PAIRS_EARN_PER_DAY = 3, PAIRS_XP = 2, PAIRS_MOONBEAMS = 2;
  const PAIR_ART = {
    moon: `<path d="M17.5 14.5A7 7 0 0 1 9.5 6.5a7 7 0 1 0 8 8Z" fill="#E6C280"/>`,
    star: `<path d="M12 4l2.3 4.8 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.500l5.2-.7L12 4Z" fill="#F2C48D"/>`,
    leaf: `<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14Z" fill="#7D9A82"/><path d="M5 19l9-9" stroke="#F7F3EC" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
    wave: `<path d="M3 10c3-3 6-3 9 0s6 3 9 0M3 16c3-3 6-3 9 0s6 3 9 0" stroke="#6FB7C9" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    paw: `<circle cx="7.500" cy="10" r="2" fill="#5C4460"/><circle cx="12" cy="7.500" r="2" fill="#5C4460"/><circle cx="16.500" cy="10" r="2" fill="#5C4460"/><path d="M12 12c-3 0-5 2.500-4.500 4.800.4 1.800 2.400 2 4.500 2s4.100-.2 4.500-2C17 14.500 15 12 12 12Z" fill="#5C4460"/>`,
    flower: `<circle cx="12" cy="7" r="3" fill="#E7A6B8"/><circle cx="7" cy="11" r="3" fill="#E7A6B8"/><circle cx="17" cy="11" r="3" fill="#E7A6B8"/><circle cx="9" cy="16.500" r="3" fill="#E7A6B8"/><circle cx="15" cy="16.500" r="3" fill="#E7A6B8"/><circle cx="12" cy="12" r="2.600" fill="#E6C280"/>`,
    shell: `<path d="M12 5c5 0 8 4 8 8 0 3-2 5-4 5H8c-2 0-4-2-4-5 0-4 3-8 8-8Z" fill="#F1D3C2"/><path d="M12 5v13M8 6.500l2 11.500M16 6.500l-2 11.500" stroke="#C98F7A" stroke-width="1.100" fill="none" stroke-linecap="round"/>`,
    lantern: `<rect x="8" y="7" width="8" height="11" rx="3" fill="#F2A65A"/><path d="M10 7V5h4v2M10 18v1.500h4V18" stroke="#8A5A3C" stroke-width="1.400" fill="none" stroke-linecap="round"/><path d="M12 9.500v6" stroke="#FBE6B8" stroke-width="1.600" stroke-linecap="round"/>`
  };
  const PAIR_NAMES = { moon: "Moon", star: "Star", leaf: "Leaf", wave: "Wave", paw: "Paw print", flower: "Flower", shell: "Shell", lantern: "Lantern" };

  function openPairsGame() {
    const KS = window.KalaState;
    const sheet = document.getElementById("modal-sheet");
    let cards = [], open = [], moves = 0, busy = false, hideTimer = null, finished = false, earnedNote = "";
    const deal = () => {
      const kinds = Object.keys(PAIR_ART).sort(() => Math.random() - 0.5).slice(0, 6);
      cards = kinds.concat(kinds).map(k => ({ kind: k, up: false, matched: false }));
      for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      open = []; moves = 0; busy = false; finished = false; earnedNote = "";
      clearTimeout(hideTimer);
    };
    const draw = () => {
      if (!document.getElementById("pairs-grid") && sheet.dataset.game !== "pairs") return; // the sheet moved on to something else
      const found = cards.filter(c => c.matched).length / 2;
      sheet.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">Quiet Pairs</h2>
          <button class="btn btn-ghost btn-sm" id="pairs-close-btn">Close</button>
        </div>
        <p class="sheet-helper">${finished ? escapeHtml(earnedNote) : "Turn two cards. If they match, they stay. No timer, take as long as you like."}</p>
        <div class="pairs-grid" id="pairs-grid">
          ${cards.map((c, i) => `
            <button class="pair-card ${c.up || c.matched ? "is-up" : ""} ${c.matched ? "is-matched" : ""}" data-i="${i}" aria-label="${c.up || c.matched ? PAIR_NAMES[c.kind] : "Card " + (i + 1) + ", face down"}" ${c.matched ? "disabled" : ""}>
              ${c.up || c.matched ? `<svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true">${PAIR_ART[c.kind]}</svg>` : `<span class="pair-back" aria-hidden="true"></span>`}
            </button>`).join("")}
        </div>
        <div class="pairs-foot">
          <span>${found} of 6 pairs · ${moves} ${moves === 1 ? "turn" : "turns"}</span>
          <button class="btn ${finished ? "btn-primary" : "btn-ghost"} btn-sm" id="pairs-new-btn" style="width:auto;">${finished ? "Play again" : "Shuffle"}</button>
        </div>`;
      document.getElementById("pairs-close-btn").onclick = () => { clearTimeout(hideTimer); delete sheet.dataset.game; closeModal(); renderActiveScreen(); };
      document.getElementById("pairs-new-btn").onclick = () => { deal(); draw(); };
      sheet.querySelectorAll(".pair-card").forEach(b => { b.onclick = () => turn(Number(b.dataset.i)); });
    };
    const turn = i => {
      const c = cards[i];
      if (busy || finished || !c || c.up || c.matched) return;
      c.up = true; open.push(i);
      window.KalaAudio.waterPlink();
      if (open.length === 2) {
        moves++;
        const [a, b] = open.map(n => cards[n]);
        if (a.kind === b.kind) {
          a.matched = b.matched = true; open = [];
          window.KalaAudio.chime([659.25, 880]);
          if (cards.every(k => k.matched)) finish();
        } else {
          busy = true;
          hideTimer = setTimeout(() => { a.up = b.up = false; open = []; busy = false; draw(); }, 900);
        }
      }
      draw();
    };
    const finish = () => {
      finished = true;
      const l = KS.getTodayLog();
      if ((l.pairsEarned || 0) < PAIRS_EARN_PER_DAY) {
        l.pairsEarned = (l.pairsEarned || 0) + 1;
        KS.awardProgress(PAIRS_XP, PAIRS_MOONBEAMS, "Quiet Pairs");
        earnedNote = `All six pairs found in ${moves} turns. +${kalaXp(PAIRS_XP)} XP and ${PAIRS_MOONBEAMS} Moonbeams.`;
      } else {
        earnedNote = `All six pairs found in ${moves} turns. No more points today, and it was still a nice pause.`;
      }
      if (window.PuppushRig && window.PuppushRig.queueAction) window.PuppushRig.queueAction("play");
    };
    sheet.dataset.game = "pairs";
    deal();
    draw();
    sheet.scrollTop = 0;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  /* Fill Your Cup: drawing a card is free, "Mark complete" earns (3 cards a day at most) */
  function drawCupJoy(avoidText) {
    const all = window.KALA_CONTENT.cupJoys;
    const pool = all.filter(j => j !== avoidText);
    const from = pool.length ? pool : all;
    return from[Math.floor(Math.random() * from.length)];
  }

  function openCupModal() {
    const log = window.KalaState.getTodayLog();
    if (!log.cupCard || typeof log.cupCard.text !== "string") {
      log.cupCard = { text: drawCupJoy(null), done: false };
      window.KalaState.save();
    }
    renderCupSheet();
    document.getElementById("modal-backdrop").classList.add("open");
  }

  function renderCupSheet() {
    const sheet = document.getElementById("modal-sheet");
    const log = window.KalaState.getTodayLog();
    const cupCard = log.cupCard;
    if (!cupCard) { closeModal(); return; }

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">Fill Your Cup</h2>
        <button class="btn btn-ghost btn-sm" id="cup-close-btn">Close</button>
      </div>
      <div class="card card-gold cup-card ${cupCard.done ? "done" : ""}">
        ${cupCard.done ? `<span class="badge badge-sage">Done</span>` : `<span class="badge badge-gold">Today's card</span>`}
        <p class="cup-card-text">${escapeHtml(cupCard.text)}</p>
      </div>
      <p class="cup-helper">These are ideas, not tasks. Mark one complete only if you did it.</p>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary" id="cup-done-btn" style="flex:1;" ${cupCard.done ? "disabled" : ""}>${cupCard.done ? "Done today" : "Mark complete"}</button>
        <button class="btn btn-ghost" id="cup-another-btn" style="flex:1;">Draw another</button>
      </div>`;

    document.getElementById("cup-close-btn").onclick = closeModal;
    document.getElementById("cup-done-btn").onclick = () => {
      const l = window.KalaState.getTodayLog();
      if (!l.cupCard || l.cupCard.done) return;
      l.cupCard.done = true;
      if ((l.cupEarned || 0) < 3) {
        l.cupEarned = (l.cupEarned || 0) + 1;
        window.KalaState.awardProgress(3, 3, "Fill Your Cup");
        window.KalaAudio.chime();
        showToast(`Lovely. That one was for you · +${kalaXp(3)} XP`);
      } else {
        window.KalaState.save();
        showToast("Lovely. No more points today, and it still counts for you.", 4200);
      }
      renderCupSheet();
    };
    document.getElementById("cup-another-btn").onclick = () => {
      const l = window.KalaState.getTodayLog();
      l.cupCard = { text: drawCupJoy(l.cupCard ? l.cupCard.text : null), done: false };
      window.KalaState.save();
      window.KalaAudio.waterPlink();
      renderCupSheet();
    };
  }

  /* Gratitude keepsake: her own entries grouped by theme, newest first */
  /* ---- Brain dump rows and vault ---- */
  const DUMPS_ON_SCREEN = 3;
  const DUMPS_KEPT = 400;

  function validDumps(st) {
    return (Array.isArray(st.sanctuary.brainDumps) ? st.sanctuary.brainDumps : [])
      .filter(d => d && typeof d.text === "string" && d.text.trim());
  }

  function dumpRowMarkup(d) {
    const text = d.text.trim();
    const flat = text.replace(/\s+/g, " ");
    const preview = flat.length > 64 ? flat.slice(0, 64).replace(/\s+\S*$/, "") + "…" : flat;
    return `<details class="dump-row">
        <summary>
          <span class="dump-date">${escapeHtml(shortDate(d.date) || String(d.date || ""))}</span>
          <span class="dump-preview">${escapeHtml(preview)}</span>
          <span class="dump-chevron" aria-hidden="true"></span>
        </summary>
        <div class="dump-full">${escapeHtml(text)}</div>
      </details>`;
  }

  function openDumpVault() {
    const st = window.KalaState.get();
    const sheet = document.getElementById("modal-sheet");
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const dumps = validDumps(st);
    const groups = [];
    dumps.forEach(d => {
      const parts = String(d.date || "").split("-").map(Number);
      const label = months[parts[1] - 1] && parts[0] ? `${months[parts[1] - 1]} ${parts[0]}` : "Earlier";
      const last = groups[groups.length - 1];
      if (last && last.label === label) last.items.push(d);
      else groups.push({ label, items: [d] });
    });
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">My brain dump vault</h2>
        <button class="btn btn-ghost btn-sm" id="dump-vault-close">Close</button>
      </div>
      <p class="cup-helper">Everything you have unloaded, newest first. Tap one to open it.</p>
      ${dumps.length
        ? groups.map(g => `<div class="keepsake-group"><div class="keepsake-group-title">${escapeHtml(g.label)}</div>${g.items.map(dumpRowMarkup).join("")}</div>`).join("")
        : `<p class="keepsake-empty">Nothing here yet.</p>`}`;
    document.getElementById("modal-backdrop").classList.add("open");
    document.getElementById("dump-vault-close").onclick = closeModal;
  }

  function shortDate(dateStr) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const parts = String(dateStr || "").split("-").map(Number);
    if (parts.length !== 3 || !parts[0] || !months[parts[1] - 1] || !parts[2]) return "";
    const label = `${parts[2]} ${months[parts[1] - 1]}`;
    return parts[0] === new Date().getFullYear() ? label : `${label} ${parts[0]}`;
  }

  /* Baby names log. A quiet list: a name, an optional note, and a mark for favourites.
     Favourites sit first. Kept on this phone with the rest of her data, no XP. */
  function openNamesModal() {
    const KS = window.KalaState;
    const sheet = document.getElementById("modal-sheet");
    const star = on => `<svg width="20" height="20" viewBox="0 0 24 24" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z"/></svg>`;
    const draw = () => {
      const list = KS.get().names.map((n, i) => ({ ...n, i }));
      const ordered = list.filter(n => n.fav).concat(list.filter(n => !n.fav));
      const favCount = list.filter(n => n.fav).length;
      sheet.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">Baby names</h2>
          <button class="btn btn-ghost btn-sm" id="n-close-btn">Close</button>
        </div>
        <p class="sheet-helper">Any name that catches you, keep it here. There is no need to choose yet.</p>
        <input type="text" id="n-input" class="input-field" maxlength="40" placeholder="A name" autocomplete="off" autocapitalize="words" aria-label="A name">
        <div class="grat-line" style="margin-top:8px;">
          <input type="text" id="n-note" class="input-field" maxlength="80" placeholder="What it means, or why you like it" autocomplete="off" aria-label="What it means, or why you like it">
          <button class="btn btn-sage btn-sm" id="n-add-btn">Add</button>
        </div>
        ${list.length ? `<p class="n-count">${list.length} ${list.length === 1 ? "name" : "names"}${favCount ? ` · ${favCount} ${favCount === 1 ? "favourite" : "favourites"}` : ""}</p>` : ""}
        <div class="q-list">
          ${list.length === 0 ? `<p class="keepsake-empty">Nothing here yet.</p>` : ordered.map(n => `
            <div class="q-row n-row ${n.fav ? "is-fav" : ""}">
              <button class="n-fav-btn" data-i="${n.i}" aria-pressed="${n.fav ? "true" : "false"}" aria-label="${n.fav ? "Remove from favourites" : "Mark as a favourite"}">${star(n.fav)}</button>
              <div class="n-body"><span class="n-name">${escapeHtml(n.text)}</span>${n.note ? `<span class="n-note">${escapeHtml(n.note)}</span>` : ""}</div>
              <button class="btn btn-ghost btn-sm n-remove-btn" data-i="${n.i}" aria-label="Remove this name">Remove</button>
            </div>`).join("")}
        </div>`;
      const input = document.getElementById("n-input"), note = document.getElementById("n-note");
      input.value = nameDraft; note.value = nameNoteDraft;
      input.oninput = () => { nameDraft = input.value; };
      note.oninput = () => { nameNoteDraft = note.value; };
      const add = () => {
        const res = KS.addName(input.value, note.value);
        if (!res.ok) { showToast(res.msg); input.focus(); return; }
        nameDraft = ""; nameNoteDraft = "";
        draw();
        document.getElementById("n-input").focus();
      };
      document.getElementById("n-add-btn").onclick = add;
      [input, note].forEach(f => { f.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } }; });
      sheet.querySelectorAll(".n-fav-btn").forEach(b => { b.onclick = () => { KS.toggleNameFav(Number(b.dataset.i)); draw(); }; });
      sheet.querySelectorAll(".n-remove-btn").forEach(b => { b.onclick = () => { KS.removeName(Number(b.dataset.i)); draw(); }; });
      document.getElementById("n-close-btn").onclick = () => { closeModal(); renderActiveScreen(); };
    };
    draw();
    sheet.scrollTop = 0;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  function openQuestionCount(st) {
    const list = st.appointment && Array.isArray(st.appointment.questions) ? st.appointment.questions : [];
    return list.filter(q => q && !q.asked).length;
  }

  /* Questions for the next appointment. Took the place of the Tide Pool game on 2026-12-21.
     No XP here. It is a list, kept on this phone with the rest of her data. */
  function openQuestionsModal() {
    const KS = window.KalaState;
    const sheet = document.getElementById("modal-sheet");
    const draw = () => {
      const ap = KS.get().appointment;
      const list = ap.questions;
      const anyAsked = list.some(q => q.asked);
      sheet.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">My questions</h2>
          <button class="btn btn-ghost btn-sm" id="q-close-btn">Close</button>
        </div>
        <p class="sheet-helper">When something crosses your mind, put it here. It will be waiting at the appointment.</p>
        <label class="q-date-label" for="q-date">Next appointment</label>
        <input type="date" id="q-date" class="input-field" value="${escapeHtml(ap.date || "")}" style="margin:4px 0 12px;">
        <div class="grat-line">
          <input type="text" id="q-input" class="input-field" maxlength="160" placeholder="Something I want to ask" autocomplete="off" aria-label="Something I want to ask">
          <button class="btn btn-sage btn-sm" id="q-add-btn">Add</button>
        </div>
        <div class="q-list">
          ${list.length === 0 ? `<p class="keepsake-empty">Nothing here yet.</p>` : list.map((q, i) => `
            <div class="q-row ${q.asked ? "is-asked" : ""}">
              <label class="q-check"><input type="checkbox" data-i="${i}" ${q.asked ? "checked" : ""} aria-label="Asked"><span class="q-text">${escapeHtml(q.text)}</span></label>
              <button class="btn btn-ghost btn-sm q-remove-btn" data-i="${i}" aria-label="Remove this question">Remove</button>
            </div>`).join("")}
        </div>
        ${anyAsked ? `<button class="btn btn-ghost btn-sm" id="q-clear-btn" style="width:auto;margin-top:10px;">Clear the ones I have asked</button>` : ""}`;
      const input = document.getElementById("q-input");
      input.value = questionDraft;
      input.oninput = () => { questionDraft = input.value; };
      const add = () => {
        const res = KS.addQuestion(input.value);
        if (!res.ok) { showToast(res.msg); input.focus(); return; }
        questionDraft = "";
        draw();
        document.getElementById("q-input").focus();
      };
      document.getElementById("q-add-btn").onclick = add;
      input.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };
      document.getElementById("q-date").onchange = e => KS.setAppointmentDate(e.target.value);
      sheet.querySelectorAll(".q-check input").forEach(c => { c.onchange = () => { KS.toggleQuestion(Number(c.dataset.i)); draw(); }; });
      sheet.querySelectorAll(".q-remove-btn").forEach(b => { b.onclick = () => { KS.removeQuestion(Number(b.dataset.i)); draw(); }; });
      const clearBtn = document.getElementById("q-clear-btn");
      if (clearBtn) clearBtn.onclick = () => { KS.clearAskedQuestions(); draw(); };
      document.getElementById("q-close-btn").onclick = () => { closeModal(); renderActiveScreen(); };
    };
    draw();
    sheet.scrollTop = 0;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  /* A copy of the keepsake as one small page she can keep, print or send to herself.
     Built on the phone and handed to the phone's own share or save sheet. Nothing is uploaded. */
  function saveKeepsakeCopy(groups, reflectionText) {
    const esc = escapeHtml;
    const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>My gratitude keepsake</title>
<style>body{font-family:Georgia,serif;color:#4A2F52;background:#FDF1EC;max-width:640px;margin:0 auto;padding:32px 22px;line-height:1.5}
h1{font-size:28px;margin:0 0 4px}h2{font-size:17px;margin:28px 0 8px;color:#8E78B5}.when{font-size:12px;color:#7A6476}
.entry{padding:10px 0;border-bottom:1px solid rgba(74,47,82,.12)}.reflect{background:#FFFAF7;border-radius:14px;padding:14px 16px;margin:18px 0;white-space:pre-line}
@media print{body{background:#fff}}</style></head><body>
<h1>My gratitude keepsake</h1><div class="when">Saved on ${esc(shortDate(window.KalaState.todayStr()))}</div>
${reflectionText ? `<div class="reflect">${esc(reflectionText)}</div>` : ""}
${groups.map(g => `<h2>${esc(g.theme.label)}</h2>${g.items.map(it => `<div class="entry">${esc(it.text)}<div class="when">${esc(shortDate(it.date))}</div></div>`).join("")}`).join("")}
</body></html>`;
    const name = `kala-keepsake-${window.KalaState.todayStr()}.html`;
    const file = new File([page], name, { type: "text/html" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: "My gratitude keepsake" }).catch(() => {});
      return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast("A copy of your keepsake is saved");
  }

  function openKeepsakeModal() {
    const st = window.KalaState.get();
    const sheet = document.getElementById("modal-sheet");
    const themes = window.KALA_CONTENT.gratitudeThemes;
    const entries = (Array.isArray(st.gratitude) ? st.gratitude : [])
      .filter(g => g && typeof g.text === "string" && g.text.trim() && themes.some(t => t.id === g.theme))
      .slice()
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    const groups = themes
      .map(t => ({ theme: t, items: entries.filter(g => g.theme === t.id) }))
      .filter(g => g.items.length);

    let reflection = "";
    if (entries.length >= 5) {
      /* Most used theme first. A tie goes to the theme with the most recent entry. */
      const ranked = groups.slice().sort((a, b) =>
        (b.items.length - a.items.length) || String(b.items[0].date).localeCompare(String(a.items[0].date)));
      const paras = [];
      const texts = window.KALA_CONTENT.gratitudeReflections;
      if (ranked[0] && texts[ranked[0].theme.id]) paras.push(texts[ranked[0].theme.id]);
      if (ranked[1] && ranked[1].items.length >= 3 && texts[ranked[1].theme.id]) paras.push(texts[ranked[1].theme.id]);
      if (paras.length) {
        reflection = `
          <div class="keepsake-reflection">
            ${paras.map(p => `<p>${escapeHtml(p)}</p>`).join("")}
            <p class="keepsake-closing">${escapeHtml(window.KALA_CONTENT.gratitudeClosing)}</p>
          </div>`;
      }
    }

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">My gratitude keepsake</h2>
        <button class="btn btn-ghost btn-sm" id="keepsake-close-btn">Close</button>
      </div>
      ${entries.length ? `<button class="btn btn-sage btn-sm" id="keepsake-save-btn" style="width:auto;margin-bottom:12px;">Save a copy of my keepsake</button>` : ""}
      ${entries.length === 0
        ? `<p class="keepsake-empty">Your keepsake grows as you add to it.</p>`
        : `${reflection}
           ${groups.map(g => `
             <div class="keepsake-group">
               <div class="keepsake-group-title">${escapeHtml(g.theme.label)}</div>
               ${g.items.map(it => `
                 <div class="keepsake-entry">
                   <div class="keepsake-entry-text">${escapeHtml(it.text)}</div>
                   <div class="keepsake-entry-date">${escapeHtml(shortDate(it.date))}</div>
                 </div>`).join("")}
             </div>`).join("")}`
      }`;

    document.getElementById("keepsake-close-btn").onclick = closeModal;
    const saveCopyBtn = document.getElementById("keepsake-save-btn");
    if (saveCopyBtn) saveCopyBtn.onclick = () => saveKeepsakeCopy(groups, reflection ? sheet.querySelector(".keepsake-reflection").innerText : "");
    sheet.scrollTop = 0;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  function renderGarden() {
    const el = document.getElementById("screen-garden");
    const st = window.KalaState.get();
    const pupStage = window.KalaState.getPuppushStage();

    el.innerHTML = `
      <h1 class="hero-greeting">Moonlight Garden</h1>
      <p class="subtitle">Everything you do helps Puppush grow and blooms here permanently.</p>

      <div class="seg-row">
        <button class="seg-btn ${gardenSubtab === "garden" ? "active" : ""}" data-sub="garden">Garden</button>
        <button class="seg-btn ${gardenSubtab === "boutique" ? "active" : ""}" data-sub="boutique">Boutique</button>
        <button class="seg-btn ${gardenSubtab === "nest" ? "active" : ""}" data-sub="nest">Our Nest</button>
      </div>
      <div id="garden-sub-content"></div>`;

    el.querySelectorAll(".seg-btn").forEach(b => { b.onclick = () => { gardenSubtab = b.dataset.sub; renderGarden(); }; });
    const box = document.getElementById("garden-sub-content");

    if (gardenSubtab === "garden") {
      const ethereal = st.settings.gardenLook === "shore"; // the second look: a glowing shore at night
      const bodyWorn = window.KALA_CONTENT.boutiqueItems.find(i => i.id === st.economy.equippedPuppush.body) || null;
      box.innerHTML = `
        <div class="garden-canvas-wrap ${ethereal ? "is-shore" : ""}">
          <canvas id="garden-fx-canvas" width="440" height="340"></canvas>
          <div class="garden-items" aria-hidden="true">${gardenItemsMarkup(st.economy.equippedGarden)}</div>
          <div class="garden-lights">${gardenLightsMarkup(st)}</div>
          <canvas id="garden-life-canvas" width="440" height="340"></canvas>
          <div class="garden-puppush-slot" id="garden-pup-slot">
            ${window.PuppushRig.renderSVG({ mood: "awake", equipped: st.economy.equippedPuppush, stage: pupStage.id, allowClip: true, respectSchedule: false, alwaysPainted: true })}
          </div>
        </div>
        ${bodyWorn ? `<p class="garden-body-note">His ${escapeHtml(bodyWorn.name)} is put away while he plays in the garden.</p>` : ""}
        <div class="seg-row garden-look-row" role="group" aria-label="Garden look">
          <button class="seg-btn ${ethereal ? "" : "active"}" data-look="moonlight">Moonlight</button>
          <button class="seg-btn ${ethereal ? "active" : ""}" data-look="shore">Glowing Shore</button>
        </div>
        <div class="card garden-lights-card">
          <div class="garden-lights-line">${gardenLightsLine(st)}</div>
          <button class="btn btn-ghost btn-sm" id="garden-keepsake-btn" style="width:auto;">Open my keepsake</button>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div>
              <div style="font-weight:600;color:var(--ink-primary);">${pupStage.label}</div>
              <div style="font-size:12.5px;color:var(--ink-muted);">${pupStage.note}</div>
            </div>
            <button class="btn btn-primary btn-sm" id="goto-boutique-btn" style="width:auto;">Boutique</button>
          </div>
          <div class="xp-track"><div class="xp-fill" style="width:${pupStage.pct}%;"></div></div>
          <div style="font-size:11.5px;color:var(--ink-muted);margin-top:5px;">${pupStage.xp} XP earned · ${st.economy.starsLit || 0} garden stars lit · next star in ${window.KalaState.xpToNextStar()} XP</div>
        </div>`;

      document.getElementById("goto-boutique-btn").onclick = () => { gardenSubtab = "boutique"; renderGarden(); };
      document.getElementById("garden-pup-slot").onclick = () => {
        window.KalaAudio.purr();
        window.PuppushRig.triggerAnimation(document.getElementById("garden-pup-slot"), "hop");
        showToast("Puppush loves his Moonlight Garden");
      };
      document.getElementById("garden-keepsake-btn").onclick = openKeepsakeModal;
      box.querySelectorAll(".garden-look-row .seg-btn").forEach(b => {
        b.onclick = () => { st.settings.gardenLook = b.dataset.look; window.KalaState.save(); renderGarden(); };
      });
      box.querySelectorAll(".garden-light").forEach(b => {
        b.onclick = e => {
          e.stopPropagation();
          const g = gardenLightEntries(st)[Number(b.dataset.i)];
          if (!g) return;
          window.KalaAudio.chime();
          showToast(`${shortDate(g.date)} · ${g.text}`, 6000);
        };
      });
      startGardenCanvas(st.economy.equippedGarden, st.economy.starsLit || 0, ethereal);
    } else if (gardenSubtab === "boutique") {
      box.innerHTML = `
        <div class="card card-gold" style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:600;color:var(--ink-primary);">Your Moonbeams</span>
          <span class="badge badge-gold" style="font-size:13.5px;">${st.economy.moonbeams} Moonbeams</span>
        </div>
        <div class="boutique-grid">
          ${window.KALA_CONTENT.boutiqueItems.map(item => {
            const owned = st.economy.ownedItems.includes(item.id);
            const equipped = item.category === "puppush"
              ? st.economy.equippedPuppush[item.slot] === item.id
              : (item.slot === "decor" ? st.economy.equippedGarden.decor.includes(item.id) : st.economy.equippedGarden[item.slot] === item.id);
            return `
              <div class="shop-card">
                <div>
                  <div class="shop-art">${window.KALA_CONTENT.getBoutiqueArt(item.id)}</div>
                  <div class="shop-name">${item.name}</div>
                  <div class="shop-desc">${item.desc}</div>
                </div>
                <button class="btn btn-sm ${equipped ? "btn-sage" : owned ? "btn-ghost" : "btn-primary"} shop-buy-btn" data-id="${item.id}" style="width:100%;">
                  ${equipped ? "Equipped" : owned ? "Equip" : `Unlock · ${item.price}`}
                </button>
              </div>`;
          }).join("")}
        </div>`;

      box.querySelectorAll(".shop-buy-btn").forEach(btn => {
        btn.onclick = () => {
          const res = window.KalaState.buyOrEquip(btn.dataset.id);
          if (!res.ok) { showToast(res.msg); return; }
          window.KalaAudio.chime();
          showToast(res.purchased ? `Unlocked ${res.item.name}!` : `Updated ${res.item.name}`);
        };
      });
    } else {
      const steps = st.nest.steps;
      box.innerHTML = `
        <div class="card card-sage">
          <div style="font-weight:600;color:var(--ink-primary);">Our Home Before ${new Date((st.profile.dueDate || "2027-06-15") + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</div>
          <p style="font-size:13px;color:var(--ink-muted);margin:4px 0 0;">Tiny 10-minute corners — big room & cupboard milestones are tagged <strong>Together</strong> so you never carry it alone.</p>
        </div>
        <div id="nest-list"></div>
        <div class="card">
          <div style="font-weight:600;font-size:14px;color:var(--ink-primary);margin-bottom:6px;">Add a Tiny 10-Min Nesting Step</div>
          <div style="display:flex;gap:8px;">
            <input id="new-nest-input" class="input-field" placeholder="e.g., Clear one drawer in the Studio">
            <button class="btn btn-sage btn-sm" id="add-nest-btn">Add</button>
          </div>
        </div>`;

      const listEl = document.getElementById("nest-list");
      steps.forEach(s => {
        const card = document.createElement("div");
        card.className = "card";
        card.style.cssText = "display:flex;gap:12px;align-items:flex-start;";
        const chk = document.createElement("input");
        chk.type = "checkbox"; chk.checked = s.done;
        chk.style.cssText = "width:20px;height:20px;margin-top:2px;accent-color:var(--accent-sage);cursor:pointer;";
        chk.onchange = () => {
          s.done = chk.checked;
          if (s.done) { window.KalaState.awardProgress(8, 8, "Our Nest"); window.KalaAudio.chime(); showToast(`Tiny home win · +${kalaXp(8)} XP`); }
          else window.KalaState.save();
        };
        const body = document.createElement("div"); body.style.flex = "1";
        body.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;"><span class="badge badge-sage">${s.zone}</span><span class="badge badge-gold">${s.window}</span>${s.together ? `<span class="badge badge-violet">Together</span>` : ""}</div>`;
        const txt = document.createElement("div");
        txt.style.cssText = `font-size:14px;color:var(--ink-primary);${s.done ? "text-decoration:line-through;opacity:0.65;" : ""}`;
        txt.textContent = s.text;
        body.appendChild(txt); card.append(chk, body); listEl.appendChild(card);
      });

      document.getElementById("add-nest-btn").onclick = () => {
        const inp = document.getElementById("new-nest-input");
        if (!inp.value.trim()) return;
        st.nest.steps.unshift({ id: "n_" + Date.now(), zone: "Our Nest", window: "Anytime", text: inp.value.trim(), together: false, done: false });
        inp.value = "";
        window.KalaState.save();
      };
    }
  }

  /* Lush Moonlight Garden Canvas matching our visual mockup */
  /* Garden treasures are painted images placed over the backdrop (see .gi-* in styles.css).
     They are real elements, not canvas drawings, so they stay sharp and keep their shape on any phone width. */
  function gardenItemsMarkup(eq) {
    const ids = [eq && eq.gate, eq && eq.lights].concat((eq && eq.decor) || []).filter(Boolean);
    const img = (id, extra) => `<img class="gi gi-${id}${extra || ""}" src="./assets/garden/${id}.webp" alt="" decoding="async" onerror="this.remove()">`;
    return ids.map(id => (id === "gar_ferns" ? img(id) + img(id, " gi-flip") : img(id))).join("");
  }

  /* Gratitude lights. Every line she has saved is a small light in the garden, and a tap
     reads it back. Lights are only ever added. The newest GARDEN_LIGHTS_SHOWN are on screen
     and the keepsake holds all of them. Each sits at a fixed place worked out from its date. */
  const GARDEN_LIGHTS_SHOWN = 14;
  function gardenLightEntries(st) {
    return (Array.isArray(st.gratitude) ? st.gratitude : [])
      .filter(g => g && typeof g.text === "string" && g.text.trim() && typeof g.date === "string")
      .slice()
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, GARDEN_LIGHTS_SHOWN);
  }
  function gardenLightsMarkup(st) {
    return gardenLightEntries(st).map((g, i) => {
      let h = 7;
      for (const ch of g.date) h = (h * 31 + ch.charCodeAt(0)) % 9973;
      const side = h % 2; // keep the middle clear for Puppush
      const x = side ? 66 + (h % 29) : 5 + (h % 29);
      const y = 52 + ((h >> 3) % 34);
      return `<button type="button" class="garden-light" data-i="${i}" data-theme-id="${escapeHtml(g.theme || "")}" style="left:${x}%;top:${y}%;animation-delay:${(h % 40) / 10}s;" aria-label="Read what I was grateful for on ${escapeHtml(shortDate(g.date))}"></button>`;
    }).join("");
  }
  function gardenLightsLine(st) {
    const n = (Array.isArray(st.gratitude) ? st.gratitude : []).filter(g => g && typeof g.text === "string" && g.text.trim()).length;
    if (n === 0) return "Each thing you are grateful for becomes a light in this garden.";
    return `${n} ${n === 1 ? "light" : "lights"} in your garden, one for each thing you were grateful for. Tap a light to read it.`;
  }

  /* Painted creatures as sprite sheets with their own transparency (assets/garden-life/,
     cached on demand like the Puppush clips). None are in use yet: the heron and the shore
     life below are drawn in code until their painted clips are made. */
  const GARDEN_LIFE = {};
  const gardenLifeSheets = {};
  function gardenLifeSheet(kind) {
    let rec = gardenLifeSheets[kind];
    if (!rec) {
      rec = gardenLifeSheets[kind] = { img: new Image(), ok: false };
      rec.img.onload = () => { rec.ok = true; };
      rec.img.src = GARDEN_LIFE[kind].url;
    }
    return rec;
  }

  function startGardenCanvas(equippedGarden, starsLit = 0, ethereal = false) {
    const canvas = document.getElementById("garden-fx-canvas");
    if (!canvas) return;
    /* Stop the previous loop first, or every re-render leaves one more running */
    if (gardenRaf) { cancelAnimationFrame(gardenRaf); gardenRaf = null; }
    const ctx = canvas.getContext("2d");
    const stars = Array.from({ length: 34 }, () => ({ x: Math.random() * 440, y: 12 + Math.random() * 150, r: 0.7 + Math.random() * 1.4, p: Math.random() * 6 }));
    /* Garden stars she has earned: larger, gold, and always in the same place */
    const earned = Array.from({ length: Math.min(60, starsLit) }, (_, i) => {
      const a = Math.sin((i + 1) * 12.9898) * 43758.5453, b = Math.sin((i + 1) * 78.233) * 12543.137;
      return { x: 24 + (a - Math.floor(a)) * 392, y: 14 + (b - Math.floor(b)) * 96, p: i * 0.7 };
    });
    const fireflies = Array.from({ length: 22 }, () => ({
      x: 20 + Math.random() * 400, y: 50 + Math.random() * 230,
      dx: (Math.random() - 0.5) * 0.45, dy: (Math.random() - 0.5) * 0.35, p: Math.random() * 6
    }));

    const lifeCanvas = document.getElementById("garden-life-canvas");
    const lifeCtx = lifeCanvas ? lifeCanvas.getContext("2d") : null;
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let lastPounce = t0 - 10000; // the first reaction can come about four seconds after the garden opens
    const life = [];
    const shore = ethereal;
    /* Glowing Shore. A grey heron crosses the sky as a dark shape now and then, the surf
       line breathes with blue light, and specks glow in the wet sand. Scene is 440 x 340,
       the waterline of the painted backdrop sits near y = 222. */
    /* The heron is a far-off shadow. He flies in low over the water, lands on the wet sand near
       the palm or further along the shore, stands a while, then lifts off again. */
    const HERON_SCALE = 0.56, HERON_FEET_Y = 237;
    const heron = { state: "away", next: t0 + 4000, start: 0, dir: 1, x: 0, fromX: 0, fromY: 0, standFor: 0 };
    const surfSpecks = Array.from({ length: 30 }, (_, i) => ({ x: 8 + Math.random() * 424, y: 226 + Math.random() * 26, p: Math.random() * 6, r: 0.8 + Math.random() * 1.3 }));
    let heronSeen = false;

    function heronAt(x, y, dir, paint) {
      /* The bird itself is drawn by js/heron.js. Here it is only placed, sized and turned.
         The canvas is 440 x 340 stretched over a nearly square box, so the height is corrected. */
      const squash = canvas.clientHeight && canvas.clientWidth ? (canvas.clientWidth / canvas.clientHeight) * (340 / 440) : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(HERON_SCALE * dir, HERON_SCALE * squash);
      paint(squash);
      ctx.restore();
    }

    function drawHeronVisit(now) {
      const H = window.KalaHeron;
      const bodyY = HERON_FEET_Y - 24 * HERON_SCALE; // where the flying body sits when the feet touch down
      if (still) { heronAt(352, HERON_FEET_Y, -1, () => H.drawStanding(ctx, 0, { settle: 0 })); return; }
      if (heron.state === "away") {
        if (now < heron.next) return;
        /* Near the palm he arrives from the right. Further along the shore he arrives from the left. */
        const nearTree = Math.random() < 0.5;
        heron.dir = nearTree ? -1 : 1;
        heron.x = nearTree ? 92 + Math.random() * 26 : 330 + Math.random() * 44;
        heron.fromX = nearTree ? 480 : -40;
        heron.fromY = 118 + Math.random() * 36;
        heron.state = "arrive"; heron.start = now; heronSeen = false;
      }
      const el = now - heron.start;
      if (heron.state === "arrive") {
        const dur = 11000, k = Math.min(1, el / dur);
        const glide = 1 - Math.pow(1 - k, 1.7);            // he slows as he comes in
        const x = heron.fromX + (heron.x - heron.fromX) * glide;
        const y = heron.fromY + (bodyY - heron.fromY) * Math.pow(k, 1.5);
        const brake = Math.max(0, (k - 0.8) / 0.2);        // the last stretch: legs down, wings braking
        heronAt(x, y, heron.dir, () => H.draw(ctx, el / (300 - 110 * brake), { legs: brake, flare: brake }));
        if (k >= 1) {
          heron.state = "stand"; heron.start = now; heron.standFor = 24000 + Math.random() * 22000;
          /* Puppush notices him land */
          const slot = document.getElementById("garden-pup-slot");
          if (slot && !heronSeen) { heronSeen = true; window.PuppushRig.playAction(slot, "hunt"); }
        }
      } else if (heron.state === "stand") {
        heronAt(heron.x, HERON_FEET_Y, heron.dir, () => H.drawStanding(ctx, el, { settle: Math.max(0, 1 - el / 900) }));
        if (el >= heron.standFor) { heron.state = "leave"; heron.start = now; }
      } else if (heron.state === "leave") {
        const dur = 9000, k = Math.min(1, el / dur);
        if (el < 500) {                                     // wings open before he pushes off
          heronAt(heron.x, HERON_FEET_Y, heron.dir, () => H.drawStanding(ctx, 0, { settle: el / 500 }));
          return;
        }
        const g = (el - 500) / (dur - 500);
        const toX = heron.dir > 0 ? 490 : -50;
        const x = heron.x + (toX - heron.x) * g * g * 0.6 + (toX - heron.x) * g * 0.4;
        const y = bodyY - (bodyY - 96) * Math.pow(g, 0.8);
        const lift = Math.max(0, 1 - g / 0.16);             // legs tuck up soon after take-off
        heronAt(x, y, heron.dir, () => H.draw(ctx, el / (210 + 90 * Math.min(1, g * 3)), { legs: lift, flare: lift * 0.7 }));
        if (k >= 1) { heron.state = "away"; heron.next = now + 22000 + Math.random() * 26000; }
      }
    }

    function drawShore(now) {
      const el = still ? 0 : now - t0;
      // surf: two soft bands of light that swell and fade along the painted waterline
      for (let b = 0; b < 2; b++) {
        const base = 221 + b * 11, glow = 0.16 + 0.14 * Math.sin(el / 1700 + b * 1.9);
        ctx.beginPath();
        for (let x = 0; x <= 440; x += 8) {
          const y = base + Math.sin(x / 46 + el / 2300 + b * 2.1) * 3.2 + Math.sin(x / 17 - el / 1500) * 1.1;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(120, 235, 255, ${glow})`;
        ctx.lineWidth = 2.6; ctx.shadowColor = "rgba(70, 215, 255, 0.9)"; ctx.shadowBlur = 9;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      surfSpecks.forEach(k => {
        const a = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(k.p + el / 620));
        ctx.fillStyle = `rgba(150, 240, 255, ${a})`;
        ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2); ctx.fill();
      });
      drawHeronVisit(now);
    }


    /* The life canvas is sized from its real box and the screen density, so sprites stay
       sharp and are never stretched. Positions are still worked out in the 440 x 340 scene. */
    let lifeW = 440, lifeH = 340;
    if (lifeCanvas) {
      const box = lifeCanvas.getBoundingClientRect();
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      if (box.width > 0 && box.height > 0) {
        lifeCanvas.width = Math.round(box.width * dpr);
        lifeCanvas.height = Math.round(box.height * dpr);
      }
      lifeW = lifeCanvas.width; lifeH = lifeCanvas.height;
    }

    function drawLife(now) {
      if (!lifeCtx) return;
      lifeCtx.clearRect(0, 0, lifeW, lifeH);
      life.forEach(c => {
        const def = GARDEN_LIFE[c.kind], sheet = gardenLifeSheet(c.kind);
        if (!sheet.ok) return;
        const el = still ? 0 : now - t0;
        const a = el * c.speed * Math.PI * 2 + c.ph;
        const x = c.cx + Math.sin(a) * c.ax, y = c.cy + Math.sin(a * 2.3) * c.ay;
        const f = still ? 0 : Math.floor(el * def.fps / 1000) % def.frames;
        const d = 150 * c.scale * (lifeH / 340); // one scale for both axes
        lifeCtx.drawImage(sheet.img, (f % def.cols) * def.size, Math.floor(f / def.cols) * def.size, def.size, def.size, x * (lifeW / 440) - d / 2, y * (lifeH / 340) - d / 2, d, d);
        /* Close to Puppush (centre, low): he reacts, at most once every 14 seconds */
        if (!still && Math.abs(x - 220) < 46 && y > 190 && now - lastPounce > 14000) {
          lastPounce = now;
          const slot = document.getElementById("garden-pup-slot");
          if (slot) window.PuppushRig.playAction(slot, Math.random() < 0.5 ? "play" : "hunt");
        }
      });
    }

    /* New Year week: now and then a soft burst of gold and rose opens high in the sky and fades.
       Slow and quiet, more like lanterns of light than fireworks. */
    const newYear = window.KalaState.newYearLookOn();
    const bursts = [];
    let nextBurst = t0 + 1500;
    function drawNewYearSky(now) {
      if (now >= nextBurst && bursts.length < 3) {
        const hues = [[242, 196, 141], [231, 166, 184], [230, 194, 128], [190, 170, 235]];
        bursts.push({ x: 60 + Math.random() * 320, y: 34 + Math.random() * 78, start: now, dur: 2600 + Math.random() * 900, r: 20 + Math.random() * 16, n: 12 + Math.floor(Math.random() * 5), c: hues[Math.floor(Math.random() * hues.length)], spin: Math.random() * 6 });
        nextBurst = now + 2200 + Math.random() * 3200;
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i], k = (now - b.start) / b.dur;
        if (k >= 1) { bursts.splice(i, 1); continue; }
        const grow = 1 - Math.pow(1 - k, 3), fade = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75;
        for (let j = 0; j < b.n; j++) {
          const a = b.spin + (j / b.n) * Math.PI * 2;
          const px = b.x + Math.cos(a) * b.r * grow, py = b.y + Math.sin(a) * b.r * grow + k * k * 7;
          ctx.fillStyle = `rgba(${b.c[0]}, ${b.c[1]}, ${b.c[2]}, ${0.85 * fade})`;
          ctx.beginPath(); ctx.arc(px, py, 1.5 * (1 - k * 0.4), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(${b.c[0]}, ${b.c[1]}, ${b.c[2]}, ${0.28 * fade})`;
          ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * b.r * grow * 0.6, b.y + Math.sin(a) * b.r * grow * 0.6 + k * k * 4, 1, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    function draw(now = performance.now()) {
      ctx.clearRect(0, 0, 440, 340);
      drawLife(now);

      if (shore) drawShore(now);
      if (newYear && !still) drawNewYearSky(now);

      // Twinkling stars (the painted Milky Way carries the shore sky, so only a few there)
      (shore ? stars.slice(0, 9) : stars).forEach(s => {
        s.p += 0.03;
        ctx.fillStyle = `rgba(255,253,248,${0.35 + 0.5 * Math.sin(s.p)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });

      earned.forEach(s => {
        s.p += 0.02;
        const g = 0.65 + 0.35 * Math.sin(s.p);
        ctx.fillStyle = `rgba(246, 214, 140, ${g})`;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 ? 1.5 : 4.2, ang = (Math.PI / 4) * k - Math.PI / 2;
          ctx.lineTo(s.x + Math.cos(ang) * r, s.y + Math.sin(ang) * r);
        }
        ctx.closePath(); ctx.fill();
      });

      // The sky, moon and hill are the painted backdrop on .garden-canvas-wrap (assets/garden/moonlight-backdrop.webp).
      // This canvas only adds the twinkle, the garden treasures and the fireflies on top of it.

      // Floating Golden Fireflies (not on the shore)
      (shore ? [] : fireflies).forEach(f => {
        f.x += f.dx; f.y += f.dy; f.p += 0.04;
        if (f.x < 10 || f.x > 430) f.dx *= -1;
        if (f.y < 30 || f.y > 280) f.dy *= -1;
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(f.p));
        ctx.fillStyle = `rgba(243, 217, 155, ${alpha})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, 2.7, 0, Math.PI * 2); ctx.fill();
      });

      gardenRaf = requestAnimationFrame(draw);
    }
    draw();
  }

  function openSettings() {
    const st = window.KalaState.get();
    const cfg = window.KalaSync.getConfig();
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);">Kala Settings</h2>
        <button class="btn btn-ghost btn-sm" onclick="KalaUI.closeModal()">Done</button>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:8px;">Appearance & Puppush</div>
        <div style="display:flex;gap:8px;margin-bottom:10px;">
          <button class="btn btn-sm ${st.settings.theme === "light" ? "btn-sage" : "btn-ghost"}" id="set-theme-light" style="flex:1;">Warm Linen</button>
          <button class="btn btn-sm ${st.settings.theme === "dark" ? "btn-violet" : "btn-ghost"}" id="set-theme-dark" style="flex:1;">Twilight Ocean</button>
        </div>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;margin-bottom:8px;">
          <span>Tiny Roaming Puppush on Pages</span>
          <input type="checkbox" id="set-roam" ${st.settings.roamingPuppush ? "checked" : ""}>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;margin-bottom:8px;">
          <span>Quiet night view (11 PM to 6 AM)</span>
          <input type="checkbox" id="set-night-quiet" ${st.settings.nightQuiet === true ? "checked" : ""}>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;">
          <span>Soft Acoustic Chimes & Purrs</span>
          <input type="checkbox" id="set-sound" ${st.settings.soundEnabled ? "checked" : ""}>
        </label>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:8px;">Timeline (Pregnancy → 18 Months)</div>
        <label style="font-size:12.5px;color:var(--ink-muted);">Estimated Due Date</label>
        <input type="date" id="set-edd" class="input-field" value="${st.profile.dueDate || "2027-06-15"}" style="margin:4px 0 10px;">
        <label style="font-size:12.5px;color:var(--ink-muted);">Baby's Birth Date (leave blank until baby arrives)</label>
        <input type="date" id="set-birth" class="input-field" value="${st.profile.birthDate || ""}" style="margin:4px 0 10px;">
        <label style="font-size:12.5px;color:var(--ink-muted);">Preview / Override Phase</label>
        <select id="set-phase" class="input-field" style="margin-top:4px;">
          <option value="">Auto-detect from date</option>
          ${window.KALA_CONTENT.phases.map(p => `<option value="${p.id}" ${st.profile.phaseOverride === p.id ? "selected" : ""}>${p.label}</option>`).join("")}
        </select>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:6px;">Secret Notes Tucked Away for You</div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin:0 0 8px;">Add a loving note for Puppush to surprise her with when she taps him.</p>
        <div style="display:flex;gap:8px;">
          <input id="add-note-input" class="input-field" placeholder="Write a gentle note...">
          <button class="btn btn-violet btn-sm" id="add-note-btn">Add</button>
        </div>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:6px;">Cloudflare Private Sync</div>
        <input id="sync-url" class="input-field" placeholder="kala-sync.your-subdomain.workers.dev" value="${cfg.url || ""}" style="margin-bottom:8px;">
        <div style="display:flex;gap:8px;margin-bottom:8px;">
          <input id="sync-key" class="input-field" placeholder="Private Sync Key" value="${cfg.key || ""}">
          <button class="btn btn-ghost btn-sm" id="gen-key-btn">New Key</button>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-sage btn-sm" id="save-sync-btn" style="flex:1;">Save & Sync Now</button>
          <button class="btn btn-ghost btn-sm" id="pull-sync-btn">Restore Cloud</button>
        </div>
      </div>`;

    modal.classList.add("open");

    document.getElementById("set-theme-light").onclick = () => { st.settings.theme = "light"; window.KalaState.save(); openSettings(); };
    document.getElementById("set-theme-dark").onclick = () => { st.settings.theme = "dark"; window.KalaState.save(); openSettings(); };
    document.getElementById("set-roam").onchange = e => { st.settings.roamingPuppush = e.target.checked; window.KalaState.save(); window.PuppushRoamer.setTab(currentTab); };
    document.getElementById("set-night-quiet").onchange = e => { st.settings.nightQuiet = e.target.checked; window.KalaState.save(); applyTheme(); renderActiveScreen(); };
    document.getElementById("set-sound").onchange = e => { st.settings.soundEnabled = e.target.checked; window.KalaState.save(); };
    document.getElementById("set-edd").onchange = e => { st.profile.dueDate = e.target.value; st.meta = st.meta || {}; st.meta.eddOwn = true; window.KalaState.save(); };
    document.getElementById("set-birth").onchange = e => { st.profile.birthDate = e.target.value || null; window.KalaState.save(); };
    document.getElementById("set-phase").onchange = e => { st.profile.phaseOverride = e.target.value || null; window.KalaState.save(); };

    document.getElementById("add-note-btn").onclick = () => {
      const inp = document.getElementById("add-note-input");
      if (!inp.value.trim()) return;
      window.KalaState.addCustomHusbandNote(inp.value);
      inp.value = "";
      showToast("Secret note tucked into Puppush's pouch");
    };

    document.getElementById("gen-key-btn").onclick = () => { document.getElementById("sync-key").value = window.KalaSync.generateKey(); };

    document.getElementById("save-sync-btn").onclick = async () => {
      let url = document.getElementById("sync-url").value.trim();
      if (url && !url.startsWith("http")) url = "https://" + url;
      const key = document.getElementById("sync-key").value.trim();
      window.KalaSync.saveConfig({ enabled: Boolean(url && key), url, key });
      const res = await window.KalaSync.pushNow();
      showToast(res.ok ? "Synced to Cloudflare" : "Saved locally (check Worker URL)");
    };

    document.getElementById("pull-sync-btn").onclick = async () => {
      let url = document.getElementById("sync-url").value.trim();
      if (url && !url.startsWith("http")) url = "https://" + url;
      const key = document.getElementById("sync-key").value.trim();
      window.KalaSync.saveConfig({ enabled: Boolean(url && key), url, key });
      const res = await window.KalaSync.pullNow();
      if (res.ok && res.data) { gratDraft = null; window.KalaState.replaceAll(res.data); showToast("Cloud copy restored"); }
      else showToast("No cloud copy found yet");
    };
  }

  function closeModal() { document.getElementById("modal-backdrop").classList.remove("open"); }

  let toastTimer = null;
  function showToast(msg, ms = 3000) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  return { init, switchTab, closeModal, showToast };
})();

document.addEventListener("DOMContentLoaded", () => window.KalaUI.init());
