/* ==========================================================================
   Kala — Main Application Controller (5 Screens, Garden, Boutique, Nest)
   ========================================================================== */

window.KalaUI = (() => {
  let currentTab = "today";
  let gardenSubtab = "garden";
  let nextStepIndex = 0;
  let compassionIdx = 0;
  let gardenRaf = null;

  const ICONS = {
    today: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9Z"/><path d="M17 5v3M15.5 6.5h3" stroke="#E6C280"/></svg>`,
    move: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16c3-3 6-3 9 0s6 3 9 0"/><path d="M5 11c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0" stroke="#7D9A82"/><circle cx="12" cy="6" r="1.5" fill="#E6C280" stroke="none"/></svg>`,
    nourish: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10l-1.2 14.5a2 2 0 0 1-2 1.8h-3.6a2 2 0 0 1-2-1.8L7 4Z"/><path d="M7.6 10.5c2 1 6.8 1 8.8 0" stroke="#7D9A82"/><path d="M13 14.5a2 2 0 0 1-2.4-2.4 2.2 2.2 0 1 0 2.4 2.4Z" fill="#E6C280" stroke="none"/></svg>`,
    sanctuary: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20c-5 0-8-3-8-7 2.5 0 4.5 1 6 3 0-4 2-8 2-11 0 3 2 7 2 11 1.5-2 3.5-3 6-3 0 4-3 7-8 7Z"/><circle cx="12" cy="12" r="1.5" fill="#7E6B96" stroke="none"/></svg>`,
    garden: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V11a7 7 0 0 1 14 0v9"/><path d="M3 20h18"/><path d="M12 11v9"/><path d="M12 7.5a1.5 1.5 0 1 0 0-3" stroke="#E6C280"/></svg>`,
    settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`
  };

  function init() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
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
    switchTab("today");
  }

  function applyTheme() {
    const theme = window.KalaState.get().settings.theme;
    document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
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
    nav.innerHTML = items.map(it => `
      <button class="nav-item ${currentTab === it.id ? "active" : ""}" data-tab="${it.id}">
        ${it.icon}<span>${it.label}</span>
      </button>`).join("");
    nav.querySelectorAll(".nav-item").forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });
    document.getElementById("settings-btn").innerHTML = ICONS.settings;
  }

  function bindGlobalEvents() {
    document.getElementById("settings-btn").onclick = openSettings;
    document.getElementById("coin-pill").onclick = () => {
      gardenSubtab = "boutique";
      switchTab("garden");
    };
    document.getElementById("modal-backdrop").addEventListener("click", e => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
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
    document.getElementById("phase-pill").textContent = `${lc.phase.moonIcon} ${lc.badge}`;
    document.getElementById("coin-pill").textContent = `✨ ${st.economy.moonbeams}`;
  }

  function renderActiveScreen() {
    if (gardenRaf && currentTab !== "garden") {
      cancelAnimationFrame(gardenRaf);
      gardenRaf = null;
    }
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
        { id: "low_rest", title: "Rest Without Guilt (Growing a Human Counts)", coins: 10, why: "On low-battery days, lying down, sipping water, and letting your body restore is the whole ritual." },
        { id: "walk_5m", title: "2-Min Stretch or Slow Steps Around the Room", coins: 15, why: "Just 2 minutes of gentle movement eases couch stiffness without draining you." },
        { id: "breathe_quick", title: "60-Second Breathe with Puppush", coins: 10, why: "Softens your nervous system when emotions or fatigue feel heavy.", action: "breathe" }
      ];
    }

    const list = [];
    if (isGymDay && canGym) {
      list.push({ id: "gym_together", title: "Tag Along to the Gym with You", coins: 25, why: "Showing up together takes away the friction of starting — even a 15-min walk counts!" });
    }
    list.push(
      { id: "walk_5m", title: "5-Min Post-Meal or Sunset Walk", coins: 15, why: "Smooths blood sugar dips and lifts heavy afternoon fatigue." },
      { id: "band_shoulders", title: "5-Min Band Shoulder & Posture Opener", coins: 15, why: "Unwinds rounded couch shoulders and strengthens your upper back for baby." },
      { id: "daily_sweep", title: "5-Min Daily Sweep (One Tiny Corner)", coins: 15, why: "Stop when the 5-minute timer ends — no need to finish the whole house." },
      { id: "cozy_kitchen", title: "Make Something Good in the Kitchen", coins: 15, why: "Nourishing, enjoyable food — eggs, local fish, veggies-first, or a cozy bowl." }
    );
    return list;
  }

  function renderToday() {
    const el = document.getElementById("screen-today");
    const st = window.KalaState.get();
    const log = window.KalaState.getTodayLog();
    const lc = window.KalaState.getLifecycle();
    const tide = log.tide || "steady";
    const steps = getNextStepsForTide(tide, lc.phaseId);
    const step = steps[nextStepIndex % steps.length];
    const doneAlready = log.completedRituals.includes(step.id);

    const pupMood = tide === "low" ? "sleep" : (tide === "high" ? "star" : "awake");
    const pupSpeech = tide === "low"
      ? "Low tide today — Puppush is curled up resting with you."
      : tide === "high"
      ? "Lovely energy today! Tap Puppush for a purr or secret note."
      : "One tiny rhythm at a time. You're doing wonderfully.";

    el.innerHTML = `
      <h1 class="hero-greeting">${getGreeting()}</h1>
      <p class="subtitle">${lc.phase.label} · ${lc.isPostpartum ? lc.badge : `${lc.daysLeft} days to go`}</p>

      <div class="puppush-stage" id="today-pup-stage">
        <div class="puppush-hero-wrap" id="today-pup-wrap">
          ${window.PuppushRig.renderSVG({ mood: pupMood, equipped: st.economy.equippedPuppush })}
        </div>
        <div class="puppush-bubble">${pupSpeech}</div>
      </div>

      <div class="tide-row">
        <button class="tide-btn ${tide === "low" ? "active" : ""}" data-tide="low">
          Low Tide<span class="tide-sub">Rest & Soft</span>
        </button>
        <button class="tide-btn ${tide === "steady" ? "active" : ""}" data-tide="steady">
          Steady<span class="tide-sub">Gentle Pace</span>
        </button>
        <button class="tide-btn ${tide === "high" ? "active" : ""}" data-tide="high">
          High Tide<span class="tide-sub">Bright Flow</span>
        </button>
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
            ? `<div class="badge badge-sage" style="width:100%;justify-content:center;padding:10px;">Done for now — Puppush is proud of you ✨</div>`
            : `<button class="btn btn-primary" id="complete-step-btn">${step.action === "breathe" ? "Start 60-Sec Breathe" : `Mark Done · +${step.coins} ✨`}</button>`
          }
        </div>
      </div>

      <div class="quick-grid">
        <button class="quick-tile" id="quick-water">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:20px;">💧</span>
            <span class="badge badge-gold">+5 ✨</span>
          </div>
          <div class="quick-tile-title">Moon Water</div>
          <div class="quick-tile-meta">${log.waterGlasses} / 8 glasses today</div>
        </button>

        <button class="quick-tile" id="quick-vitamin">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:20px;">🌿</span>
            <span class="badge ${log.vitaminTaken ? "badge-sage" : "badge-gold"}">${log.vitaminTaken ? "Taken ✓" : "+10 ✨"}</span>
          </div>
          <div class="quick-tile-title">Daily Vitamin</div>
          <div class="quick-tile-meta">${log.vitaminTaken ? "Lovely rhythm!" : "Tap when taken"}</div>
        </button>
      </div>

      <button class="btn btn-violet" id="today-breathe-btn">
        Breathe with Puppush · 60-Sec Calm Reset
      </button>`;

    el.querySelectorAll(".tide-btn").forEach(btn => {
      btn.onclick = () => {
        log.tide = btn.dataset.tide;
        nextStepIndex = 0;
        window.KalaState.save();
        window.KalaAudio.waterPlink();
      };
    });

    document.getElementById("today-pup-stage").onclick = () => {
      window.KalaAudio.purr();
      window.PuppushRig.triggerAnimation(document.getElementById("today-pup-wrap"), "hop");
      const note = window.KalaState.drawSurpriseNote();
      if (note) showToast(`💌 ${note.text}`, 4400);
    };

    document.getElementById("swap-step-btn").onclick = () => {
      nextStepIndex++;
      renderToday();
    };

    const completeBtn = document.getElementById("complete-step-btn");
    if (completeBtn) {
      completeBtn.onclick = () => {
        if (step.action === "breathe") {
          window.KalaExperiences.openBreatheModal();
          return;
        }
        log.completedRituals.push(step.id);
        window.KalaState.addMoonbeams(step.coins, step.title);
        window.KalaAudio.chime();
        window.PuppushRig.triggerAnimation(document.getElementById("today-pup-wrap"), "hop");
        showToast(`That's enough for right now · +${step.coins} ✨`);
      };
    }

    document.getElementById("quick-water").onclick = () => {
      log.waterGlasses++;
      window.KalaState.addMoonbeams(5, "Moon Water");
      window.KalaAudio.waterPlink();
      showToast("Hydration +5 ✨");
    };

    document.getElementById("quick-vitamin").onclick = () => {
      if (!log.vitaminTaken) {
        log.vitaminTaken = true;
        window.KalaState.addMoonbeams(10, "Daily Vitamin");
        window.KalaAudio.chime();
        showToast("Daily vitamin +10 ✨");
      } else {
        showToast("Already logged today ✓");
      }
    };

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
          <button class="btn btn-sage btn-sm" id="clear-6wk-btn">My doctor cleared me ✓</button>
        </div>` : ""}

      ${isGymDay && lc.phaseId !== "p3_fourth_tri" ? `
        <div class="card card-gold">
          <span class="badge badge-gold">Today is a Gym Day (Sun / Tue / Thu)</span>
          <div style="font-weight:600;font-size:16px;margin-top:6px;color:var(--ink-primary);">Tag Along with You</div>
          <p style="font-size:13px;margin:4px 0 0;color:var(--ink-muted);">Even a 15-minute incline walk and a few band rows counts as a full win.</p>
        </div>` : ""}

      ${rituals.map(r => {
        const locked = needsClearance && r.requiresSixWeekClear;
        const done = log.completedRituals.includes(r.id);
        return `
          <div class="card card-sage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge badge-sage">${r.tag} · ${r.duration}</span>
              <span class="badge badge-gold">+${r.coins} ✨</span>
            </div>
            <div style="font-weight:600;font-size:16px;color:var(--ink-primary);margin-top:7px;">${r.title}</div>
            <div class="why-note"><strong>Why this helps:</strong> ${r.why}</div>
            <ul style="margin:9px 0 11px;padding-left:18px;font-size:13px;color:var(--ink-muted);">
              ${r.steps.map(s => `<li style="margin-bottom:3px;">${s}</li>`).join("")}
            </ul>
            ${locked
              ? `<div style="font-size:12.5px;color:var(--accent-violet);">Unlocks after your 6-week check-up clearance above.</div>`
              : done
              ? `<span class="badge badge-sage">Completed today ✓</span>`
              : `<button class="btn btn-sage btn-sm move-done-btn" data-id="${r.id}" data-coins="${r.coins}">I did this · +${r.coins} ✨</button>`
            }
          </div>`;
      }).join("")}`;

    const clrBtn = document.getElementById("clear-6wk-btn");
    if (clrBtn) {
      clrBtn.onclick = () => {
        st.profile.sixWeekCleared = true;
        window.KalaState.save();
        showToast("Gym & Ocean Swim unlocked gently ✨");
      };
    }

    el.querySelectorAll(".move-done-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const coins = Number(btn.dataset.coins);
        if (!log.completedRituals.includes(id)) {
          log.completedRituals.push(id);
          window.KalaState.addMoonbeams(coins, "Movement");
          window.KalaAudio.chime();
          showToast(`Lovely movement! +${coins} ✨`);
        }
      };
    });
  }

  function renderNourish() {
    const el = document.getElementById("screen-nourish");
    const log = window.KalaState.getTodayLog();
    const pct = Math.min(100, Math.round((log.waterGlasses / 8) * 100));

    el.innerHTML = `
      <h1 class="hero-greeting">Nourish & Hydrate</h1>
      <p class="subtitle">Steady energy and cozy food you genuinely enjoy — zero counting.</p>

      <div class="card card-sage" style="text-align:center;">
        <div style="font-family:var(--font-serif);font-size:19px;color:var(--ink-primary);">Moon-Water Glass</div>
        <div style="font-size:13px;color:var(--ink-muted);margin-bottom:10px;">${log.waterGlasses} of 8 glasses today (${pct}%)</div>
        <div style="height:14px;border-radius:999px;background:var(--bg-well);overflow:hidden;margin:0 auto 14px;max-width:260px;">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--accent-sage),#4F8C94);transition:width 0.4s var(--ease-calm);"></div>
        </div>
        <button class="btn btn-primary" id="nourish-water-btn" style="max-width:240px;">Drink a Glass · +5 ✨</button>
      </div>

      <h2 class="section-title">Gentle Fuel Ideas</h2>
      ${window.KALA_CONTENT.nourishCards.map(c => {
        const done = log.completedRituals.includes(c.id);
        return `
          <div class="card card-gold">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-gold">${c.tag}</span>
              <span class="badge badge-sage">+${c.coins} ✨</span>
            </div>
            <div style="font-weight:600;font-size:15.5px;color:var(--ink-primary);margin-top:6px;">${c.title}</div>
            <p style="font-size:13.2px;color:var(--ink-muted);margin:6px 0 10px;">${c.why}</p>
            ${done
              ? `<span class="badge badge-sage">Enjoyed today ✓</span>`
              : `<button class="btn btn-ghost btn-sm nourish-done-btn" data-id="${c.id}" data-coins="${c.coins}">Logged · +${c.coins} ✨</button>`
            }
          </div>`;
      }).join("")}`;

    document.getElementById("nourish-water-btn").onclick = () => {
      log.waterGlasses++;
      window.KalaState.addMoonbeams(5, "Moon Water");
      window.KalaAudio.waterPlink();
      showToast("Moon Water +5 ✨");
    };

    el.querySelectorAll(".nourish-done-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const coins = Number(btn.dataset.coins);
        if (!log.completedRituals.includes(id)) {
          log.completedRituals.push(id);
          window.KalaState.addMoonbeams(coins, "Nourish");
          window.KalaAudio.chime();
          showToast(`Nourished! +${coins} ✨`);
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

    el.innerHTML = `
      <h1 class="hero-greeting">Sanctuary</h1>
      <p class="subtitle">A quiet corner to exhale, play softly, and fill your own cup.</p>

      <div class="card card-violet">
        <span class="badge badge-violet">Self-Compassion</span>
        <p style="font-family:var(--font-serif);font-size:18.5px;color:var(--ink-primary);margin:10px 0 6px;line-height:1.35;">“${card.quote}”</p>
        <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">${card.prompt}</p>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-violet btn-sm" id="sanc-breathe-btn" style="flex:1;">60-Sec Breathe</button>
          <button class="btn btn-ghost btn-sm" id="sanc-next-card">Another Card</button>
        </div>
      </div>

      <h2 class="section-title">Play & Fill Your Cup</h2>
      <div class="quick-grid">
        <button class="quick-tile" id="open-hop-game">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:22px;">🌙</span>
            <span class="badge badge-gold">${gameMin > 0 ? `${gameMin}m left` : "Napping"}</span>
          </div>
          <div class="quick-tile-title">Moonlight Hop</div>
          <div class="quick-tile-meta">Jump with Puppush (20m cap)</div>
        </button>

        <button class="quick-tile" id="open-tide-pool">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:22px;">🌊</span>
            <span class="badge badge-violet">Calm</span>
          </div>
          <div class="quick-tile-title">Tide Pool & Purrs</div>
          <div class="quick-tile-meta">Ripples & pet Puppush</div>
        </button>

        <button class="quick-tile" id="open-sketch-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:22px;">🎨</span>
            <span class="badge badge-sage">+15 ✨</span>
          </div>
          <div class="quick-tile-title">Cozy Sketch Pad</div>
          <div class="quick-tile-meta">Linen paper + Undo</div>
        </button>

        <button class="quick-tile" id="open-cup-spark">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:22px;">🍵</span>
            <span class="badge badge-gold">+15 ✨</span>
          </div>
          <div class="quick-tile-title">Fill Your Cup</div>
          <div class="quick-tile-meta">Draw a 5-min joy spark</div>
        </button>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="font-weight:600;color:var(--ink-primary);">How Do You Feel Right Now?</div>
          <button class="btn btn-ghost btn-sm" id="copy-mood-summary" style="padding:4px 10px;font-size:11.5px;">View Summary</button>
        </div>
        <div class="mood-row">
          ${[
            { id: "calm", label: "Calm", emoji: "🌤️" },
            { id: "tender", label: "Tender", emoji: "🌸" },
            { id: "heavy", label: "Heavy", emoji: "☁️" },
            { id: "stormy", label: "Stormy", emoji: "🌧️" }
          ].map(m => `
            <button class="mood-btn ${log.mood === m.id ? "active" : ""}" data-mood="${m.id}">
              <span style="font-size:19px;">${m.emoji}</span>${m.label}
            </button>`).join("")}
        </div>
        <pre id="mood-summary-box" hidden style="margin-top:10px;padding:10px;border-radius:10px;background:var(--bg-well);font-size:12px;white-space:pre-wrap;color:var(--ink-primary);"></pre>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:6px;">Quiet Brain Dump</div>
        <textarea id="brain-dump-input" class="input-field" rows="3" placeholder="Unload any racing thoughts here so your head can rest..."></textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:8px;">
          <button class="btn btn-sage btn-sm" id="save-dump-btn">Unload & Save (+5 ✨)</button>
        </div>
        <div id="brain-dump-list"></div>
      </div>`;

    const dumpList = document.getElementById("brain-dump-list");
    st.sanctuary.brainDumps.slice(0, 3).forEach(d => {
      const div = document.createElement("div");
      div.className = "why-note";
      div.style.marginTop = "8px";
      div.textContent = `${d.date} — ${d.text}`;
      dumpList.appendChild(div);
    });

    document.getElementById("sanc-breathe-btn").onclick = () => window.KalaExperiences.openBreatheModal();
    document.getElementById("sanc-next-card").onclick = () => { compassionIdx++; renderSanctuary(); };
    document.getElementById("open-hop-game").onclick = () => window.KalaExperiences.openMoonlightHop();
    document.getElementById("open-tide-pool").onclick = () => window.KalaExperiences.openSensoryTidePool();
    document.getElementById("open-sketch-pad").onclick = () => window.KalaExperiences.openSketchPad();
    document.getElementById("open-cup-spark").onclick = () => {
      const joy = window.KALA_CONTENT.cupJoys[Math.floor(Math.random() * window.KALA_CONTENT.cupJoys.length)];
      window.KalaState.addMoonbeams(15, "Fill Your Cup");
      window.KalaAudio.chime();
      showToast(`✨ ${joy}`, 4500);
    };

    el.querySelectorAll(".mood-btn").forEach(btn => {
      btn.onclick = () => {
        window.KalaState.logMood(btn.dataset.mood);
        window.KalaAudio.waterPlink();
        showToast("Gentle check-in saved ✨");
      };
    });

    document.getElementById("copy-mood-summary").onclick = () => {
      const box = document.getElementById("mood-summary-box");
      const txt = window.KalaState.exportMoodSummaryText();
      box.textContent = txt;
      box.hidden = !box.hidden;
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      showToast("Doctor-ready summary ready ✓");
    };

    document.getElementById("save-dump-btn").onclick = () => {
      const inp = document.getElementById("brain-dump-input");
      if (!inp.value.trim()) return;
      st.sanctuary.brainDumps.unshift({ id: Date.now(), date: window.KalaState.todayStr(), text: inp.value.trim() });
      st.sanctuary.brainDumps = st.sanctuary.brainDumps.slice(0, 30);
      inp.value = "";
      window.KalaState.addMoonbeams(5, "Brain dump");
      window.KalaAudio.waterPlink();
      showToast("Thoughts unloaded safely · +5 ✨");
    };
  }

  function renderGarden() {
    const el = document.getElementById("screen-garden");
    const st = window.KalaState.get();

    el.innerHTML = `
      <h1 class="hero-greeting">Moonlight Garden</h1>
      <p class="subtitle">Everything you do blooms here permanently — nothing ever wilts.</p>

      <div class="seg-row">
        <button class="seg-btn ${gardenSubtab === "garden" ? "active" : ""}" data-sub="garden">Garden</button>
        <button class="seg-btn ${gardenSubtab === "boutique" ? "active" : ""}" data-sub="boutique">Boutique ✨</button>
        <button class="seg-btn ${gardenSubtab === "nest" ? "active" : ""}" data-sub="nest">Our Nest</button>
      </div>

      <div id="garden-sub-content"></div>`;

    el.querySelectorAll(".seg-btn").forEach(b => {
      b.onclick = () => { gardenSubtab = b.dataset.sub; renderGarden(); };
    });

    const box = document.getElementById("garden-sub-content");

    if (gardenSubtab === "garden") {
      box.innerHTML = `
        <div class="garden-canvas-wrap">
          <canvas id="garden-fx-canvas" width="440" height="310"></canvas>
          <div class="garden-puppush-slot" id="garden-pup-slot">
            ${window.PuppushRig.renderSVG({ mood: "awake", equipped: st.economy.equippedPuppush })}
          </div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-weight:600;color:var(--ink-primary);">Total Moonbeams Collected</div>
              <div style="font-size:13px;color:var(--ink-muted);">${st.economy.totalEarned} ✨ lifetime · ${st.economy.ownedItems.length} treasures unlocked</div>
            </div>
            <button class="btn btn-primary btn-sm" id="goto-boutique-btn" style="width:auto;">Visit Boutique</button>
          </div>
        </div>`;

      document.getElementById("goto-boutique-btn").onclick = () => { gardenSubtab = "boutique"; renderGarden(); };
      document.getElementById("garden-pup-slot").onclick = () => {
        window.KalaAudio.purr();
        window.PuppushRig.triggerAnimation(document.getElementById("garden-pup-slot"), "hop");
        showToast("Puppush loves his Moonlight Garden ✨");
      };
      startGardenCanvas(st.economy.equippedGarden);
    } else if (gardenSubtab === "boutique") {
      box.innerHTML = `
        <div class="card card-gold" style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:600;color:var(--ink-primary);">Your Moonbeams</span>
          <span class="badge badge-gold" style="font-size:14px;">✨ ${st.economy.moonbeams}</span>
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
                  <div class="shop-icon">${item.icon}</div>
                  <div class="shop-name">${item.name}</div>
                  <div class="shop-desc">${item.desc}</div>
                </div>
                <button class="btn btn-sm ${equipped ? "btn-sage" : owned ? "btn-ghost" : "btn-primary"} shop-buy-btn" data-id="${item.id}" style="width:100%;">
                  ${equipped ? "Equipped ✓" : owned ? "Equip" : `Unlock · ${item.price} ✨`}
                </button>
              </div>`;
          }).join("")}
        </div>`;

      box.querySelectorAll(".shop-buy-btn").forEach(btn => {
        btn.onclick = () => {
          const res = window.KalaState.buyOrEquip(btn.dataset.id);
          if (!res.ok) { showToast(res.msg); return; }
          window.KalaAudio.chime();
          showToast(res.purchased ? `Unlocked ${res.item.name}! ✨` : `Updated ${res.item.name}`);
        };
      });
    } else {
      const steps = st.nest.steps;
      box.innerHTML = `
        <div class="card card-sage">
          <div style="font-weight:600;color:var(--ink-primary);">Our Home Before 15 June 2027</div>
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
        chk.type = "checkbox";
        chk.checked = s.done;
        chk.style.cssText = "width:20px;height:20px;margin-top:2px;accent-color:var(--accent-sage);cursor:pointer;";
        chk.onchange = () => {
          s.done = chk.checked;
          if (s.done) {
            window.KalaState.addMoonbeams(15, "Our Nest");
            window.KalaAudio.chime();
            showToast("Tiny home win · +15 ✨");
          } else {
            window.KalaState.save();
          }
        };
        const body = document.createElement("div");
        body.style.flex = "1";
        body.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
          <span class="badge badge-sage">${s.zone}</span>
          <span class="badge badge-gold">${s.window}</span>
          ${s.together ? `<span class="badge badge-violet">Together</span>` : ""}
        </div>`;
        const txt = document.createElement("div");
        txt.style.cssText = `font-size:14px;color:var(--ink-primary);${s.done ? "text-decoration:line-through;opacity:0.65;" : ""}`;
        txt.textContent = s.text;
        body.appendChild(txt);
        card.append(chk, body);
        listEl.appendChild(card);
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

  function startGardenCanvas(equippedGarden) {
    const canvas = document.getElementById("garden-fx-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const fireflies = Array.from({ length: 18 }, () => ({
      x: Math.random() * 440, y: 40 + Math.random() * 210,
      dx: (Math.random() - 0.5) * 0.4, dy: (Math.random() - 0.5) * 0.3,
      p: Math.random() * Math.PI * 2
    }));

    function draw() {
      ctx.clearRect(0, 0, 440, 310);
      ctx.fillStyle = "#E6C280";
      ctx.beginPath(); ctx.arc(365, 58, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1B3242";
      ctx.beginPath(); ctx.arc(374, 53, 19, 0, Math.PI * 2); ctx.fill();

      if (equippedGarden.gate === "gar_moon_gate") {
        ctx.strokeStyle = "#D6D9DE"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(220, 175, 118, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(102, 175); ctx.lineTo(102, 290); ctx.moveTo(338, 175); ctx.lineTo(338, 290); ctx.stroke();
      } else if (equippedGarden.gate === "gar_nika_tree") {
        ctx.fillStyle = "rgba(44, 79, 68, 0.72)";
        ctx.beginPath(); ctx.ellipse(220, 40, 190, 62, 0, 0, Math.PI * 2); ctx.fill();
      }

      if (equippedGarden.lights === "gar_lanterns") {
        const t = Date.now() * 0.002;
        [135, 220, 305].forEach((lx, i) => {
          const ly = 96 + (i === 1 ? -14 : 8) + Math.sin(t + i) * 3;
          ctx.strokeStyle = "rgba(230,194,128,0.5)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(lx, 40); ctx.lineTo(lx, ly - 10); ctx.stroke();
          ctx.fillStyle = "rgba(230,194,128,0.28)";
          ctx.beginPath(); ctx.arc(lx, ly, 22, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#F5D08A";
          ctx.beginPath(); ctx.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (equippedGarden.decor.includes("gar_lotus_pool")) {
        ctx.fillStyle = "rgba(79, 140, 148, 0.45)";
        ctx.beginPath(); ctx.ellipse(90, 268, 65, 20, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#D4A5D9";
        ctx.beginPath(); ctx.arc(76, 265, 7, 0, Math.PI * 2); ctx.arc(106, 270, 6, 0, Math.PI * 2); ctx.fill();
      }

      if (equippedGarden.decor.includes("gar_ferns")) {
        ctx.fillStyle = "#486E58";
        ctx.beginPath(); ctx.ellipse(38, 285, 52, 26, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(402, 285, 52, 26, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#B59ED4";
        [[42, 268], [62, 278], [385, 272], [405, 262]].forEach(([vx, vy]) => {
          ctx.beginPath(); ctx.arc(vx, vy, 4.5, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (equippedGarden.decor.includes("gar_cushion")) {
        ctx.fillStyle = "#7D9A82";
        ctx.beginPath(); ctx.ellipse(220, 284, 72, 18, 0, 0, Math.PI * 2); ctx.fill();
      }

      fireflies.forEach(f => {
        f.x += f.dx; f.y += f.dy; f.p += 0.04;
        if (f.x < 10 || f.x > 430) f.dx *= -1;
        if (f.y < 30 || f.y > 260) f.dy *= -1;
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(f.p));
        ctx.fillStyle = `rgba(243, 217, 155, ${alpha})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, 2.6, 0, Math.PI * 2); ctx.fill();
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
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:6px;">💌 Secret Notes Hook (Ready for Later)</div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin:0 0 8px;">Add a loving note that Puppush will surprise her with when she taps him.</p>
        <div style="display:flex;gap:8px;">
          <input id="add-note-input" class="input-field" placeholder="Write a gentle note...">
          <button class="btn btn-violet btn-sm" id="add-note-btn">Add</button>
        </div>
      </div>

      <div class="card">
        <div style="font-weight:600;color:var(--ink-primary);margin-bottom:6px;">Cloudflare Private Sync</div>
        <input id="sync-url" class="input-field" placeholder="${window.KalaSync.DEFAULT_URL}" value="${cfg.url || ""}" style="margin-bottom:8px;">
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
    document.getElementById("set-edd").onchange = e => { st.profile.dueDate = e.target.value; window.KalaState.save(); };
    document.getElementById("set-birth").onchange = e => { st.profile.birthDate = e.target.value || null; window.KalaState.save(); };
    document.getElementById("set-phase").onchange = e => { st.profile.phaseOverride = e.target.value || null; window.KalaState.save(); };

    document.getElementById("add-note-btn").onclick = () => {
      const inp = document.getElementById("add-note-input");
      if (!inp.value.trim()) return;
      window.KalaState.addCustomHusbandNote(inp.value);
      inp.value = "";
      showToast("Secret note tucked into Puppush's pouch 💌");
    };

    document.getElementById("gen-key-btn").onclick = () => {
      document.getElementById("sync-key").value = window.KalaSync.generateKey();
    };

    document.getElementById("save-sync-btn").onclick = async () => {
      let url = document.getElementById("sync-url").value.trim();
      if (url && !url.startsWith("http")) url = "https://" + url;
      const key = document.getElementById("sync-key").value.trim();
      window.KalaSync.saveConfig({ enabled: Boolean(url && key), url, key });
      const res = await window.KalaSync.pushNow();
      showToast(res.ok ? "Synced to Cloudflare ✓" : "Saved locally (check Worker URL)");
    };

    document.getElementById("pull-sync-btn").onclick = async () => {
      let url = document.getElementById("sync-url").value.trim();
      if (url && !url.startsWith("http")) url = "https://" + url;
      const key = document.getElementById("sync-key").value.trim();
      window.KalaSync.saveConfig({ enabled: Boolean(url && key), url, key });
      const res = await window.KalaSync.pullNow();
      if (res.ok && res.data) {
        window.KalaState.replaceAll(res.data);
        showToast("Cloud copy restored ✓");
      } else {
        showToast("No cloud copy found yet");
      }
    };
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.remove("open");
  }

  let toastTimer = null;
  function showToast(msg, ms = 2600) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  return { init, switchTab, closeModal, showToast };
})();

document.addEventListener("DOMContentLoaded", () => window.KalaUI.init());
