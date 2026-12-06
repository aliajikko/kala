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
    water: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4E56" stroke-width="1.7" stroke-linecap="round"><path d="M12 3.5C12 3.5 6 10.5 6 14.5a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5Z" fill="#EBF2EC"/></svg>`,
    leaf: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4E56" stroke-width="1.7" stroke-linecap="round"><path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z" fill="#EBF2EC"/><path d="M5 19l7-7" stroke="#7D9A82"/></svg>`,
    moon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4E56" stroke-width="1.7"><path d="M18 14.5A7 7 0 0 1 9.5 6a7 7 0 1 0 8.5 8.5Z" fill="#FBF4E4"/></svg>`,
    wave: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4E56" stroke-width="1.7" stroke-linecap="round"><path d="M3 13c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3-1 3-1"/><path d="M3 17.5c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0" stroke="#7E6B96"/></svg>`,
    brush: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4E56" stroke-width="1.7" stroke-linecap="round"><path d="M18.5 3.5l2 2-9.5 9.5-3 1 1-3 9.5-9.5Z"/><path d="M7 16c-2 0-3 1.5-3 3.5 2.5 0 4.5-1 4.5-3" fill="#EFEBF5"/></svg>`,
    cup: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4E56" stroke-width="1.7" stroke-linecap="round"><path d="M4 11h12v4a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 15v-4Z" fill="#FBF4E4"/><path d="M16 12h2a2 2 0 0 1 0 4h-2"/></svg>`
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
    document.documentElement.setAttribute("data-theme", window.KalaState.get().settings.theme === "dark" ? "dark" : "light");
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
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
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
      list.push({ id: "gym_together", title: "Tag Along to the Gym Together", xp: 10, coins: 10, why: "Going together removes the friction of starting — even a 15-min walk and light bands is a full win!" });
    }
    list.push(
      { id: "walk_5m", title: "5-Min Post-Meal or Sunset Walk", xp: 5, coins: 5, why: "Smooths blood sugar dips and lifts heavy afternoon fatigue." },
      { id: "band_shoulders", title: "6-Min Band Shoulder & Posture Coach", xp: 5, coins: 5, why: "Unwinds rounded couch shoulders and strengthens your upper back for baby.", action: "coach_bands" },
      { id: "daily_sweep", title: "5-Min Daily Sweep (One Tiny Corner)", xp: 5, coins: 5, why: "Stop when 5 minutes are up — no need to finish the whole house." },
      { id: "cozy_kitchen", title: "Make Something Good in the Kitchen", xp: 5, coins: 5, why: "Nourishing, enjoyable food — eggs, local fish, veggies-first, or a cozy bowl." }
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
    const doneAlready = log.completedRituals.includes(step.id);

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
    const moveDoneCount = log.completedRituals.filter(id => window.KALA_CONTENT.moveRituals.some(m => m.id === id)).length;
    const nourishDoneCount = log.completedRituals.filter(id => window.KALA_CONTENT.nourishCards.some(n => n.id === id)).length;
    const moodLabels = { calm: "Calm", tender: "Tender", heavy: "Heavy", stormy: "Stormy" };
    const moodText = log.mood ? moodLabels[log.mood] : "Not checked in";

    // Build last 7 days gentle mood/activity dots (zero guilt, warm reflection)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weekDots = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const dLog = st.dailyLogs[key];
      const dotCls = dLog?.mood ? `mood-${dLog.mood}` : (dLog && (dLog.waterGlasses > 0 || dLog.completedRituals?.length > 0)) ? "active" : "";
      return `<div class="week-dot-col"><div class="week-dot ${dotCls}"></div><span>${dayNames[d.getDay()]}</span></div>`;
    }).join("");

    el.innerHTML = `
      <h1 class="hero-greeting">${getGreeting()}</h1>
      <p class="subtitle">${lc.phase.label} · ${lc.isPostpartum ? lc.badge : `${lc.daysLeft} days to go`}</p>

      <div class="puppush-stage" id="today-pup-stage">
        <div class="puppush-hero-wrap" id="today-pup-wrap">
          ${window.PuppushRig.renderSVG({ mood: pupMood, equipped: st.economy.equippedPuppush, stage: pupStage.id , allowClip: true })}
        </div>
        <div class="puppush-bubble">${pupSpeech}</div>
        <div class="xp-bar-wrap">
          <div class="xp-bar-meta">
            <span>${pupStage.label}</span>
            <span>${pupStage.toNext > 0 ? `${pupStage.xp} XP · ${pupStage.toNext} XP to grow` : `${pupStage.xp} XP · Fully Grown`}</span>
          </div>
          <div class="xp-track"><div class="xp-fill" style="width:${pupStage.pct}%;"></div></div>
        </div>
      </div>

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
            <div class="dash-val">${log.vitaminTaken ? "Vitamin ✓" : "Vitamin pending"} · ${nourishDoneCount} fuel</div>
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
            ? `<div class="badge badge-sage" style="width:100%;justify-content:center;padding:10px;">Done for now — Puppush is proud of you</div>`
            : `<button class="btn btn-primary" id="complete-step-btn">${step.action === "breathe" ? "Start 60-Sec Breathe" : step.action === "coach_bands" ? "Open Guided Coach" : `Mark Done · +${step.xp} XP`}</button>`
          }
        </div>
      </div>

      <div class="quick-grid">
        <button class="quick-tile" id="quick-water">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.water}
            <span class="badge badge-gold">+1 XP</span>
          </div>
          <div class="quick-tile-title">Moon Water</div>
          <div class="quick-tile-meta">${log.waterGlasses}/8 · ${waterMl} ml ${log.waterBonusClaimed ? "(+5 bonus!)" : ""}</div>
        </button>

        <button class="quick-tile" id="quick-vitamin">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.leaf}
            <span class="badge ${log.vitaminTaken ? "badge-sage" : "badge-gold"}">${log.vitaminTaken ? "Taken" : "+2 XP"}</span>
          </div>
          <div class="quick-tile-title">Daily Vitamin</div>
          <div class="quick-tile-meta">${log.vitaminTaken ? "Lovely rhythm!" : "Tap when taken"}</div>
        </button>
      </div>

      <button class="btn btn-violet" id="today-breathe-btn">Breathe with Puppush · 60-Sec Calm Reset</button>`;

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
        if (step.action === "coach_bands") {
          const r = window.KALA_CONTENT.moveRituals.find(x => x.id === "band_shoulders");
          if (r) window.KalaExperiences.openExerciseCoach(r);
          return;
        }
        log.completedRituals.push(step.id);
        window.KalaState.awardProgress(step.xp, step.coins, step.title);
        window.KalaAudio.chime();
        window.PuppushRig.triggerAnimation(document.getElementById("today-pup-wrap"), "hop");
        showToast(`That's enough for right now · +${step.xp} XP`);
      };
    }

    document.getElementById("quick-water").onclick = () => {
      const res = window.KalaState.logWaterGlass();
      window.KalaAudio.waterPlink();
      showToast(res.bonus ? `2000 ml reached! +1 XP & +5 XP bonus!` : `${res.ml} ml today · +1 XP`);
    };

    document.getElementById("quick-vitamin").onclick = () => {
      if (!log.vitaminTaken) {
        log.vitaminTaken = true;
        window.KalaState.awardProgress(2, 2, "Daily Vitamin");
        window.KalaAudio.chime();
        showToast("Daily vitamin logged · +2 XP");
      } else showToast("Already logged today");
    };

    const dashNest = document.getElementById("dash-nest-cell");
    if (dashNest) dashNest.onclick = () => { gardenSubtab = "nest"; switchTab("garden"); };

    document.getElementById("today-breathe-btn").onclick = () => window.KalaExperiences.openBreatheModal();
  }

  function renderMove() {
    const el = document.getElementById("screen-move");
    const st = window.KalaState.get();
    const log = window.KalaState.getTodayLog();
    const lc = window.KalaState.getLifecycle();
    const isGymDay = st.settings.gymDays.includes(new Date().getDay());

    const rituals = window.KALA_CONTENT.moveRituals.filter(r => r.phases.includes(lc.phaseId));
    const needsClearance = lc.phaseId === "p4_rebuild" && !st.profile.sixWeekCleared;

    el.innerHTML = `
      <h1 class="hero-greeting">Move Softly</h1>
      <p class="subtitle">${lc.phase.gymNote}</p>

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
        return `
          <div class="card card-sage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge badge-sage">${r.tag} · ${r.duration}</span>
              <span class="badge badge-gold">+${r.xp} XP</span>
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
                    : `<button class="btn btn-ghost btn-sm move-done-btn" data-id="${r.id}" data-xp="${r.xp}" data-coins="${r.coins}">Quick Log</button>`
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
        if (r) window.KalaExperiences.openExerciseCoach(r);
      };
    });

    el.querySelectorAll(".move-done-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id, xp = Number(btn.dataset.xp), coins = Number(btn.dataset.coins);
        if (!log.completedRituals.includes(id)) {
          log.completedRituals.push(id);
          window.KalaState.awardProgress(xp, coins, "Movement");
          window.KalaAudio.chime();
          showToast(`Lovely movement! +${xp} XP`);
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
      <p class="subtitle">Steady energy and cozy food you genuinely enjoy — 1 glass (250 ml) earns 1 XP, and hitting 2000 ml unlocks +5 bonus XP.</p>

      <div class="card card-sage" style="text-align:center;">
        <div style="font-family:var(--font-serif);font-size:19px;color:var(--ink-primary);">Moon-Water Glass</div>
        <div style="font-size:13px;color:var(--ink-muted);margin-bottom:10px;">${log.waterGlasses} of 8 glasses · ${ml} / 2000 ml (${pct}%)</div>
        <div style="height:14px;border-radius:999px;background:var(--bg-well);overflow:hidden;margin:0 auto 14px;max-width:260px;">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--accent-sage),#4F8C94);transition:width 0.4s var(--ease-calm);"></div>
        </div>
        <button class="btn btn-primary" id="nourish-water-btn" style="max-width:250px;">Drink 250 ml · +1 XP</button>
      </div>

      <h2 class="section-title">Gentle Fuel Ideas</h2>
      ${window.KALA_CONTENT.nourishCards.map(c => {
        const done = log.completedRituals.includes(c.id);
        return `
          <div class="card card-gold">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-gold">${c.tag}</span>
              <span class="badge badge-sage">+${c.xp} XP</span>
            </div>
            <div style="font-weight:600;font-size:15.5px;color:var(--ink-primary);margin-top:6px;">${c.title}</div>
            <p style="font-size:13.2px;color:var(--ink-muted);margin:6px 0 10px;">${c.why}</p>
            ${done
              ? `<span class="badge badge-sage">Enjoyed today</span>`
              : `<button class="btn btn-ghost btn-sm nourish-done-btn" data-id="${c.id}" data-xp="${c.xp}" data-coins="${c.coins}">Logged · +${c.xp} XP</button>`
            }
          </div>`;
      }).join("")}`;

    document.getElementById("nourish-water-btn").onclick = () => {
      const res = window.KalaState.logWaterGlass();
      window.KalaAudio.waterPlink();
      showToast(res.bonus ? "2000 ml reached! +1 XP & +5 XP bonus!" : `${res.ml} ml today · +1 XP`);
    };

    el.querySelectorAll(".nourish-done-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id, xp = Number(btn.dataset.xp), coins = Number(btn.dataset.coins);
        if (!log.completedRituals.includes(id)) {
          log.completedRituals.push(id);
          window.KalaState.awardProgress(xp, coins, "Nourish");
          window.KalaAudio.chime();
          showToast(`Nourished! +${xp} XP`);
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
    if (!gratDraft || gratDraft.date !== today) {
      gratDraft = { date: today, text: gratEntry ? String(gratEntry.text || "") : "", theme: gratEntry ? gratEntry.theme : null };
    }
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
        <div class="grat-title">One thing I am grateful for today</div>
        <input type="text" id="grat-input" class="input-field" maxlength="140" placeholder="Today I am grateful for" autocomplete="off">
        <div class="grat-chips" role="group" aria-label="What it is about">
          ${window.KALA_CONTENT.gratitudeThemes.map(t => `<button type="button" class="grat-chip ${gratDraft.theme === t.id ? "selected" : ""}" data-theme-id="${t.id}" aria-pressed="${gratDraft.theme === t.id ? "true" : "false"}">${escapeHtml(t.label)}</button>`).join("")}
        </div>
        <div class="grat-actions">
          <button class="btn btn-ghost btn-sm" id="grat-keepsake-btn">Open my keepsake</button>
          <button class="btn btn-sage btn-sm" id="grat-save-btn">Save</button>
        </div>
        ${gratEntry ? `<div class="grat-saved-note">Saved for today. You can change it any time today.</div>` : ""}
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

        <button class="quick-tile" id="open-tide-pool">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${ICONS.wave}
            <span class="badge badge-violet">Calm</span>
          </div>
          <div class="quick-tile-title">Tide Pool & Purrs</div>
          <div class="quick-tile-meta">Ripples & pet Puppush</div>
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
            <span class="badge badge-gold">${cupLeft ? "+3 XP" : "For you"}</span>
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
          <button class="btn btn-sage btn-sm" id="save-dump-btn">Unload & Save (+2 XP)</button>
        </div>
        <div id="brain-dump-list"></div>
      </div>`;

    const dumpList = document.getElementById("brain-dump-list");
    st.sanctuary.brainDumps.slice(0, 3).forEach(d => {
      const div = document.createElement("div");
      div.className = "why-note"; div.style.marginTop = "8px";
      div.textContent = `${d.date} — ${d.text}`;
      dumpList.appendChild(div);
    });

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
        showToast("A gentle note for your pocket · +1 XP");
      }
    };

    document.getElementById("sanc-breathe-btn").onclick = () => window.KalaExperiences.openBreatheModal();
    document.getElementById("sanc-next-card").onclick = () => { compassionIdx++; renderSanctuary(); };
    document.getElementById("open-hop-game").onclick = () => window.KalaExperiences.openMoonlightHop();
    document.getElementById("open-tide-pool").onclick = () => window.KalaExperiences.openSensoryTidePool();
    document.getElementById("open-sketch-pad").onclick = () => window.KalaExperiences.openSketchPad();
    document.getElementById("open-cup-spark").onclick = () => openCupModal();

    /* Gratitude space. Typing and chip taps only touch the draft, never save. */
    const gratInput = document.getElementById("grat-input");
    gratInput.value = gratDraft.text;
    gratInput.oninput = () => { gratDraft.text = gratInput.value; };
    el.querySelectorAll(".grat-chip").forEach(chip => {
      chip.onclick = () => {
        gratDraft.theme = chip.dataset.themeId;
        el.querySelectorAll(".grat-chip").forEach(c => {
          const on = c === chip;
          c.classList.toggle("selected", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
      };
    });
    gratInput.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("grat-save-btn").click(); } };
    document.getElementById("grat-keepsake-btn").onclick = () => openKeepsakeModal();
    document.getElementById("grat-save-btn").onclick = () => {
      const text = gratInput.value.trim().slice(0, 140);
      if (!text) { showToast("Write one small thing first"); gratInput.focus(); return; }
      const validTheme = window.KALA_CONTENT.gratitudeThemes.some(t => t.id === gratDraft.theme);
      if (!validTheme) { showToast("Pick what it is about"); return; }
      const day = window.KalaState.todayStr();
      const existing = st.gratitude.find(g => g && g.date === day);
      gratDraft = { date: day, text, theme: gratDraft.theme };
      window.KalaAudio.waterPlink();
      if (existing) {
        existing.text = text;
        existing.theme = gratDraft.theme;
        window.KalaState.save();
        showToast("Updated in your keepsake");
      } else {
        st.gratitude.unshift({ date: day, text, theme: gratDraft.theme });
        window.KalaState.awardProgress(2, 2, "Gratitude");
        showToast("Kept in your keepsake · +2 XP");
      }
    };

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
      st.sanctuary.brainDumps = st.sanctuary.brainDumps.slice(0, 30);
      inp.value = "";
      window.KalaState.awardProgress(2, 2, "Brain dump");
      window.KalaAudio.waterPlink();
      showToast("Thoughts unloaded safely · +2 XP");
    };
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
        showToast("Lovely. That one was for you · +3 XP");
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
  function shortDate(dateStr) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const parts = String(dateStr || "").split("-").map(Number);
    if (parts.length !== 3 || !parts[0] || !months[parts[1] - 1] || !parts[2]) return "";
    const label = `${parts[2]} ${months[parts[1] - 1]}`;
    return parts[0] === new Date().getFullYear() ? label : `${label} ${parts[0]}`;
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
      box.innerHTML = `
        <div class="garden-canvas-wrap">
          <canvas id="garden-fx-canvas" width="440" height="340"></canvas>
          <div class="garden-puppush-slot" id="garden-pup-slot">
            ${window.PuppushRig.renderSVG({ mood: "awake", equipped: st.economy.equippedPuppush, stage: pupStage.id , allowClip: true })}
          </div>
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
          <div style="font-size:11.5px;color:var(--ink-muted);margin-top:5px;">${pupStage.xp} XP earned · ${st.economy.ownedItems.length} Boutique treasures unlocked</div>
        </div>`;

      document.getElementById("goto-boutique-btn").onclick = () => { gardenSubtab = "boutique"; renderGarden(); };
      document.getElementById("garden-pup-slot").onclick = () => {
        window.KalaAudio.purr();
        window.PuppushRig.triggerAnimation(document.getElementById("garden-pup-slot"), "hop");
        showToast("Puppush loves his Moonlight Garden");
      };
      startGardenCanvas(st.economy.equippedGarden);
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
          <div style="font-weight:600;color:var(--ink-primary);">Our Home Before ${new Date((st.profile.dueDate || "2027-06-08") + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</div>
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
          if (s.done) { window.KalaState.awardProgress(5, 5, "Our Nest"); window.KalaAudio.chime(); showToast("Tiny home win · +5 XP"); }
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
  function startGardenCanvas(equippedGarden) {
    const canvas = document.getElementById("garden-fx-canvas");
    if (!canvas) return;
    /* Stop the previous loop first, or every re-render leaves one more running */
    if (gardenRaf) { cancelAnimationFrame(gardenRaf); gardenRaf = null; }
    const ctx = canvas.getContext("2d");
    const stars = Array.from({ length: 34 }, () => ({ x: Math.random() * 440, y: 12 + Math.random() * 150, r: 0.7 + Math.random() * 1.4, p: Math.random() * 6 }));
    const fireflies = Array.from({ length: 22 }, () => ({
      x: 20 + Math.random() * 400, y: 50 + Math.random() * 230,
      dx: (Math.random() - 0.5) * 0.45, dy: (Math.random() - 0.5) * 0.35, p: Math.random() * 6
    }));

    function draw() {
      ctx.clearRect(0, 0, 440, 340);

      // Twinkling stars
      stars.forEach(s => {
        s.p += 0.03;
        ctx.fillStyle = `rgba(255,253,248,${0.35 + 0.5 * Math.sin(s.p)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });

      // The sky, moon and hill are the painted backdrop on .garden-canvas-wrap (assets/garden/moonlight-backdrop.webp).
      // This canvas only adds the twinkle, the garden treasures and the fireflies on top of it.

      // Ornate Wrought-Iron Moon Arch Gate (always softly framed, ornate when unlocked)
      if (equippedGarden.gate === "gar_moon_gate") {
        ctx.strokeStyle = "#CBD4D9"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(220, 180, 128, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(92, 180); ctx.lineTo(92, 310); ctx.moveTo(348, 180); ctx.lineTo(348, 310); ctx.stroke();
        ctx.strokeStyle = "rgba(203,212,217,0.55)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(220, 180, 114, Math.PI, 0); ctx.stroke();
        // Top ornate scroll flourish
        ctx.beginPath(); ctx.arc(220, 46, 12, 0, Math.PI * 2); ctx.stroke();
      } else if (equippedGarden.gate === "gar_nika_tree") {
        ctx.fillStyle = "rgba(38, 72, 61, 0.85)";
        ctx.beginPath(); ctx.ellipse(220, 42, 200, 68, 0, 0, Math.PI * 2); ctx.fill();
      }

      // Hanging Paper Lanterns
      if (equippedGarden.lights === "gar_lanterns") {
        const t = Date.now() * 0.002;
        [135, 220, 305].forEach((lx, i) => {
          const ly = 112 + (i === 1 ? -16 : 10) + Math.sin(t + i) * 3;
          ctx.strokeStyle = "rgba(230,194,128,0.55)"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(lx, 56); ctx.lineTo(lx, ly - 12); ctx.stroke();
          ctx.fillStyle = "rgba(245,208,138,0.28)"; ctx.beginPath(); ctx.arc(lx, ly, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#F7D996"; ctx.beginPath(); ctx.ellipse(lx, ly, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Lotus Tide Pool
      if (equippedGarden.decor.includes("gar_lotus_pool")) {
        ctx.fillStyle = "rgba(79, 140, 148, 0.5)";
        ctx.beginPath(); ctx.ellipse(92, 294, 72, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#D4A5D9";
        ctx.beginPath(); ctx.arc(76, 290, 7, 0, Math.PI * 2); ctx.arc(108, 296, 6, 0, Math.PI * 2); ctx.fill();
      }

      // Lush Ferns & Blooming Purple Violets
      if (equippedGarden.decor.includes("gar_ferns")) {
        [[30, 306, -0.35], [75, 318, -0.15], [365, 318, 0.15], [410, 306, 0.35]].forEach(([fx, fy, rot]) => {
          ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
          ctx.fillStyle = "#3F6953"; ctx.beginPath(); ctx.ellipse(0, 0, 48, 20, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#5B876C"; ctx.beginPath(); ctx.ellipse(0, -10, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        [[36, 286], [58, 298], [86, 308], [354, 308], [382, 296], [404, 284]].forEach(([vx, vy]) => {
          ctx.fillStyle = "#B59ED4"; ctx.beginPath(); ctx.arc(vx, vy, 5.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#F3D99B"; ctx.beginPath(); ctx.arc(vx, vy, 1.8, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (equippedGarden.decor.includes("gar_cushion")) {
        ctx.fillStyle = "#7D9A82"; ctx.beginPath(); ctx.ellipse(220, 310, 74, 18, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (equippedGarden.lights === "gar_windchimes") {
        ctx.strokeStyle = "#E6C280"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(85, 58); ctx.lineTo(125, 58); ctx.stroke();
        [94, 105, 116].forEach((cx, idx) => {
          ctx.beginPath(); ctx.moveTo(cx, 58); ctx.lineTo(cx, 78 + (idx % 2) * 8); ctx.stroke();
          ctx.fillStyle = idx % 2 === 0 ? "#F3D99B" : "#EFEBF5";
          ctx.beginPath(); ctx.arc(cx, 82 + (idx % 2) * 8, 4, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (equippedGarden.decor.includes("gar_surfboard")) {
        ctx.save(); ctx.translate(390, 248); ctx.rotate(-0.22);
        ctx.fillStyle = "#2A6D77"; ctx.beginPath(); ctx.ellipse(0, 0, 12, 42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#F7F3EC"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, 38); ctx.stroke();
        ctx.restore();
      }
      if (equippedGarden.decor.includes("gar_fishing_dock")) {
        ctx.fillStyle = "#8C6D4F"; ctx.fillRect(28, 254, 72, 9);
        ctx.fillStyle = "#5C493E"; ctx.fillRect(38, 263, 7, 20); ctx.fillRect(82, 263, 7, 20);
        ctx.fillStyle = "#D9B882"; ctx.fillRect(46, 238, 24, 16);
      }
      if (equippedGarden.decor.includes("gar_fairy_bench")) {
        ctx.fillStyle = "#7D6147"; ctx.fillRect(308, 250, 68, 12); ctx.fillRect(304, 266, 76, 8);
        ctx.fillRect(312, 262, 6, 22); ctx.fillRect(366, 262, 6, 22);
      }
      if (equippedGarden.decor.includes("gar_herb_pots")) {
        [[142, 304], [164, 308]].forEach(([px, py]) => {
          ctx.fillStyle = "#C96B4B"; ctx.fillRect(px - 8, py, 16, 14);
          ctx.fillStyle = "#7D9A82"; ctx.beginPath(); ctx.arc(px, py - 3, 9, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (equippedGarden.decor.includes("gar_stargazer_scope")) {
        ctx.strokeStyle = "#5C493E"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(350, 224); ctx.lineTo(338, 262); ctx.moveTo(350, 224); ctx.lineTo(362, 262); ctx.stroke();
        ctx.save(); ctx.translate(350, 222); ctx.rotate(-0.48);
        ctx.fillStyle = "#E6C280"; ctx.fillRect(-16, -4, 34, 8);
        ctx.restore();
      }

      // Floating Golden Fireflies
      fireflies.forEach(f => {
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
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;">
          <span>Soft Acoustic Chimes & Purrs</span>
          <input type="checkbox" id="set-sound" ${st.settings.soundEnabled ? "checked" : ""}>
        </label>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:8px;">Timeline (Pregnancy → 18 Months)</div>
        <label style="font-size:12.5px;color:var(--ink-muted);">Estimated Due Date</label>
        <input type="date" id="set-edd" class="input-field" value="${st.profile.dueDate || "2027-06-08"}" style="margin:4px 0 10px;">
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
