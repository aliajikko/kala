/* ==========================================================================
   Kala v2 — Interactive Experiences
   1. Guided Home Exercise Coach (Visual Pose Illustrations + Hold/Rep Timers)
   2. Moonlight Hop Mini-Game (Articulated Kitten vs. Grown Cat Jump, 20m Cap)
   3. Pet Puppush & Tide Pool Ripples (Sensory Fidget)
   4. Bigger Cozy Sketch Pad (Opacity Slider + Fine Ink / Soft Paintbrush + Undo)
   5. 60-Second Breathe with Puppush
   ========================================================================== */

window.KalaExperiences = (() => {
  /* ---------------- 1. GUIDED HOME EXERCISE COACH ---------------- */
  let coachTimer = null;

  function getPoseSVG(type) {
    const map = {
      band_pull: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="16" r="6"/><path d="M32 22v18M22 28h20"/><path d="M12 28h40" stroke="#7D9A82" stroke-width="2.6"/><path d="M14 23l-4 5 4 5M50 23l4 5-4 5" stroke="#C96B4B" stroke-width="1.6"/></svg>`,
      band_row: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="20" cy="18" r="5.5"/><path d="M20 24v16h26M20 30l12 2"/><path d="M30 32L46 40" stroke="#7D9A82" stroke-width="2.4"/><path d="M28 27l-5 4 5 4" stroke="#C96B4B" stroke-width="1.6"/></svg>`,
      chest_open: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><line x1="14" y1="8" x2="14" y2="56" stroke="#7D9A82" stroke-dasharray="3 3"/><line x1="50" y1="8" x2="50" y2="56" stroke="#7D9A82" stroke-dasharray="3 3"/><circle cx="32" cy="18" r="5.5"/><path d="M32 24v20M14 26l18 4 18-4"/></svg>`,
      neck_roll: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="24" r="7"/><path d="M18 44 Q32 34 46 44"/><path d="M20 18 A15 15 0 0 1 44 18" stroke="#E6C280" stroke-width="2"/><path d="M41 14l4 4-5 2" stroke="#E6C280"/></svg>`,
      rib_breath: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="16" r="5.5"/><path d="M24 38c0-9 16-9 16 0v10H24Z"/><path d="M14 34c3-2 3 6 0 4M50 34c-3-2-3 6 0 4" stroke="#7E6B96" stroke-width="2"/></svg>`,
      cat_cow: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="16" cy="28" r="4.5"/><path d="M20 30 Q34 18 48 30"/><path d="M22 30v16M46 30v16"/><path d="M34 14v6" stroke="#7D9A82" stroke-width="2"/></svg>`,
      butterfly: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="16" r="5.5"/><path d="M32 22v16"/><path d="M32 38 L16 44 L28 48 M32 38 L48 44 L36 48" stroke="#7D9A82" stroke-width="2.2"/></svg>`,
      walk: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#1D4E56" stroke-width="2" stroke-linecap="round"><circle cx="34" cy="14" r="5"/><path d="M33 19l-3 15 10 14M30 34l-9 14M24 27l16-3"/><path d="M12 52h40" stroke="#7D9A82" stroke-dasharray="4 4"/></svg>`
    };
    return map[type] || map.walk;
  }

  function openExerciseCoach(ritual) {
    clearInterval(coachTimer);
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");

    function showPreview() {
      clearInterval(coachTimer);
      sheet.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div>
            <span class="badge badge-sage">${ritual.tag} · ${ritual.duration}</span>
            <h2 style="font-family:var(--font-serif);margin:4px 0 0;color:var(--ink-primary);font-size:20px;">${ritual.title}</h2>
          </div>
          <button class="btn btn-ghost btn-sm" id="coach-close">Close</button>
        </div>
        <div class="why-note" style="margin-bottom:12px;"><strong>Why this helps:</strong> ${ritual.why}</div>
        <div style="font-weight:600;font-size:13.5px;color:var(--ink-primary);margin-bottom:8px;">Poses & Hold Times (${ritual.poses.length} steps)</div>
        ${ritual.poses.map((p, idx) => `
          <div class="coach-pose-card">
            <div class="coach-pose-svg">${getPoseSVG(p.poseType)}</div>
            <div style="flex:1;">
              <div style="font-weight:600;font-size:14px;color:var(--ink-primary);">${idx + 1}. ${p.name}</div>
              <div style="font-size:12px;color:var(--accent-terracotta);font-weight:600;margin:2px 0;">${p.reps} · ${p.holdSec}s</div>
              <div style="font-size:12.2px;color:var(--ink-muted);line-height:1.38;">${p.cue}</div>
            </div>
          </div>`).join("")}
        <button class="btn btn-primary" id="coach-start-btn" style="margin-top:8px;">Start Guided Session</button>`;
      modal.classList.add("open");
      document.getElementById("coach-close").onclick = () => { clearInterval(coachTimer); window.KalaUI.closeModal(); };
      document.getElementById("coach-start-btn").onclick = () => runStep(0);
    }

    function runStep(idx) {
      clearInterval(coachTimer);
      if (idx >= ritual.poses.length) {
        const log = window.KalaState.getTodayLog();
        if (!log.completedRituals.includes(ritual.id)) {
          log.completedRituals.push(ritual.id);
          window.KalaState.awardProgress(ritual.xp, ritual.coins, ritual.title);
        }
        window.KalaAudio.chime();
        sheet.innerHTML = `
          <div style="text-align:center;padding:12px 4px;">
            <div style="width:140px;height:125px;margin:0 auto;">${window.PuppushRig.renderSVG({ mood: "star", equipped: window.KalaState.get().economy.equippedPuppush })}</div>
            <h2 class="hero-greeting" style="font-size:22px;">Beautifully Done</h2>
            <p class="subtitle">${ritual.xp > 0 ? `You finished ${ritual.title} and earned +${kalaXp(ritual.xp)} XP and +${ritual.coins} Moonbeams.` : `You finished ${ritual.title}. That is a full day of movement.`}</p>
            <button class="btn btn-primary" onclick="KalaUI.closeModal()">Back to Move</button>
          </div>`;
        return;
      }

      const pose = ritual.poses[idx];
      let secLeft = pose.holdSec;
      let paused = false;

      sheet.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="badge badge-sage">Step ${idx + 1} of ${ritual.poses.length}</span>
          <button class="btn btn-ghost btn-sm" id="coach-stop">Back to List</button>
        </div>
        <div style="text-align:center;">
          <div style="width:92px;height:92px;margin:6px auto;border-radius:18px;background:var(--bg-well);display:grid;place-items:center;">${getPoseSVG(pose.poseType)}</div>
          <h2 style="font-family:var(--font-serif);margin:6px 0 2px;color:var(--ink-primary);font-size:21px;">${pose.name}</h2>
          <div style="font-size:13px;font-weight:600;color:var(--accent-terracotta);">${pose.reps}</div>
          <div class="coach-timer-ring" id="coach-countdown">${secLeft}s</div>
          <p class="why-note" style="text-align:left;">${pose.cue}</p>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button class="btn btn-ghost" id="coach-pause" style="flex:1;">Pause</button>
            <button class="btn btn-sage" id="coach-next" style="flex:1;">${idx + 1 === ritual.poses.length ? "Finish" : "Next Pose"}</button>
          </div>
        </div>`;

      window.KalaAudio.waterPlink();
      const cdEl = document.getElementById("coach-countdown");
      coachTimer = setInterval(() => {
        if (paused) return;
        secLeft--;
        if (cdEl) cdEl.textContent = `${Math.max(0, secLeft)}s`;
        if (secLeft <= 0) {
          clearInterval(coachTimer);
          window.KalaAudio.chime([523.25, 659.25]);
          runStep(idx + 1);
        }
      }, 1000);

      document.getElementById("coach-stop").onclick = showPreview;
      document.getElementById("coach-pause").onclick = e => {
        paused = !paused;
        e.target.textContent = paused ? "Resume" : "Pause";
      };
      document.getElementById("coach-next").onclick = () => runStep(idx + 1);
    }

    showPreview();
  }

  /* ---------------- 2. MOONLIGHT HOP MINI-GAME (REALISTIC KITTEN vs GROWN CAT) ---------------- */
  let gameRaf = null, gameInterval = null, gameRunning = false;

  function openMoonlightHop() {
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    const remSec = window.KalaState.getGameRemainingSec();

    if (remSec <= 0) {
      sheet.innerHTML = `
        <div style="text-align:center; padding: 12px 4px;">
          <div style="width:140px;height:125px;margin:0 auto;">${window.PuppushRig.renderSVG({ mood: "sleep", equipped: window.KalaState.get().economy.equippedPuppush })}</div>
          <h2 class="hero-greeting" style="font-size:23px;">Puppush is ready for a nap</h2>
          <p class="subtitle">You've played your cozy 20 minutes of Moonlight Hop today. Puppush will be rested and ready to jump again tomorrow!</p>
          <button class="btn btn-primary" onclick="KalaUI.closeModal()">Back to Kala</button>
        </div>`;
      modal.classList.add("open");
      return;
    }

    const stage = window.KalaState.getPuppushStage().id;
    const isKitten = stage === "kitten";
    const mins = Math.ceil(remSec / 60);

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">Moonlight Hop</h2>
          <div id="hop-timer-label" style="font-size:12px;color:var(--ink-muted);">${mins} min left today · Tap to jump, tap again in the air</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="hop-close-btn">Done</button>
      </div>
      <div style="position:relative;">
        <canvas id="hop-canvas" class="canvas-box" width="420" height="250" style="background:#132A30;"></canvas>
        <div id="hop-gameover" class="hop-gameover-overlay" hidden>
          <div class="hop-gameover-card">
            <span class="badge badge-gold">Nice leaping</span>
            <h3 style="font-family:var(--font-serif);margin:6px 0 4px;color:var(--ink-primary);font-size:22px;">Time for a rest</h3>
            <p id="hop-go-stats" style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;"></p>
            <button class="btn btn-primary btn-sm" id="hop-restart-btn" style="width:100%;">Play Again</button>
          </div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13px;">
        <span>Stars: <strong id="hop-score">0</strong> · <span id="hop-mb-progress" style="color:var(--ink-gold-deep);font-weight:600;">0/5 → 1 Moonbeam</span></span>
        <span style="color:var(--ink-muted);">Best: <strong id="hop-best">${window.KalaState.get().game.bestScore}</strong></span>
      </div>`;
    modal.classList.add("open");

    const canvas = document.getElementById("hop-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("hop-score");
    const bestEl = document.getElementById("hop-best");
    const mbProgEl = document.getElementById("hop-mb-progress");
    const timerEl = document.getElementById("hop-timer-label");
    const goOverlay = document.getElementById("hop-gameover");
    const goStats = document.getElementById("hop-go-stats");

    /* Gentler game (2026-12-07): 5 stars make a Moonbeam, a second tap in the air is a double jump,
       toadstools come less often and the hit area is smaller. XP stays at 1 per 25 stars so the
       game does not outrun Puppush's growth. */
    const STARS_PER_MOONBEAM = 5, STARS_PER_XP = 25;
    const mbLabel = () => `${score % STARS_PER_MOONBEAM}/${STARS_PER_MOONBEAM} → 1 Moonbeam${sessionCoins ? ` · +${sessionCoins} this run` : ""}`;
    let catY = 182, catVy = 0, grounded = true, landSquash = 0, crouchFrame = 0, airJumpUsed = false;
    let score = 0, sessionCoins = 0, frame = 0, isGameOver = false;
    /* Three bumps per run: touching a toadstool costs one, the third ends the run */
    const BUMPS_PER_RUN = 3;
    /* The run starts gently. Once she has earned ten Moonbeams in a run it moves faster. */
    const SPEED_BASE = 3.1, SPEED_FAST = 4.0, FAST_AFTER_MOONBEAMS = 10;
    let speed = SPEED_BASE, fastTold = false, obstacleCount = 0;
    /* Four things to get past. hw is half the width that counts, h how high he must clear.
       The cloud floats: it only catches him part-way up a jump, so he can stay low or go right over. */
    const OBSTACLE_KINDS = {
      toadstool: { hw: 7, h: 8 },
      log: { hw: 15, h: 7 },
      thistle: { hw: 5, h: 19 },
      cloud: { hw: 13, y: 132, float: true }
    };
    let bumpsLeft = BUMPS_PER_RUN, safeFrames = 0;
    let stars = Array.from({ length: 26 }, () => ({ x: Math.random() * 420, y: Math.random() * 140, r: 0.8 + Math.random() * 1.4 }));
    let obstacles = [], collectibles = [], particles = [];
    const eq = window.KalaState.get().economy.equippedPuppush;

    function resetRun() {
      catY = 182; catVy = 0; grounded = true; landSquash = 0; crouchFrame = 0; airJumpUsed = false;
      score = 0; sessionCoins = 0; frame = 0; isGameOver = false;
      bumpsLeft = BUMPS_PER_RUN; safeFrames = 0;
      speed = SPEED_BASE; fastTold = false; obstacleCount = 0;
      obstacles = []; collectibles = []; particles = [];
      scoreEl.textContent = "0";
      mbProgEl.textContent = mbLabel();
      goOverlay.hidden = true;
    }

    function triggerGameOver() {
      isGameOver = true;
      window.KalaState.addGameSeconds(0, score);
      bestEl.textContent = window.KalaState.get().game.bestScore;
      window.KalaAudio.chime([392, 329.63]);
      goStats.textContent = `Caught ${score} star${score === 1 ? "" : "s"} · Earned +${sessionCoins} Moonbeam${sessionCoins === 1 ? "" : "s"}`;
      goOverlay.hidden = false;
    }

    function jump() {
      if (isGameOver) return;
      if (grounded) {
        if (crouchFrame === 0) {
          crouchFrame = 2;
          window.KalaAudio.waterPlink();
        }
      } else if (!airJumpUsed) {
        /* Double jump: one extra push while in the air */
        airJumpUsed = true;
        catVy = isKitten ? -9.2 : -9.8;
        window.KalaAudio.waterPlink();
        for (let i = 0; i < 5; i++) particles.push({ x: 86 + (Math.random() - 0.5) * 16, y: catY + 6, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 1.5, life: 18 });
      }
    }

    canvas.addEventListener("pointerdown", jump);
    document.getElementById("hop-restart-btn").onclick = () => {
      if (window.KalaState.getGameRemainingSec() <= 0) { stopAndClose(); openMoonlightHop(); return; }
      resetRun();
    };
    document.getElementById("hop-close-btn").onclick = stopAndClose;

    gameRunning = true;
    gameInterval = setInterval(() => {
      if (!gameRunning || isGameOver) return;
      window.KalaState.addGameSeconds(1, score);
      const left = window.KalaState.getGameRemainingSec();
      const m = Math.floor(left / 60), s = String(left % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${s} left today · Tap to jump, tap again in the air`;
      if (left <= 0) { stopAndClose(); openMoonlightHop(); }
    }, 1000);

    /* Articulated 3/4-View Two-Eye Puppush (Zero Cyclops Look!) */
    function drawArticulatedCat(cx, cy) {
      ctx.save();
      ctx.translate(cx, cy);

      const inAir = !grounded;
      const rising = catVy < -1.2;
      const falling = catVy > 1.5;

      let pitch = 0;
      if (crouchFrame > 0) pitch = 0.08;
      else if (inAir) pitch = Math.max(-0.36, Math.min(0.30, catVy * 0.03));

      let sx = 1, sy = 1;
      if (crouchFrame > 0) { sx = 1.15; sy = 0.82; }
      else if (landSquash > 0) { sx = 1 + landSquash * 0.04; sy = 1 - landSquash * 0.04; }
      else if (rising) { sx = isKitten ? 0.92 : 1.14; sy = isKitten ? 1.12 : 0.90; }

      ctx.rotate(pitch);
      ctx.scale(sx, sy);

      const runCycle = frame * (isKitten ? 0.34 : 0.25);

      if (isKitten) {
        const legSwing = inAir ? 0.9 : Math.sin(runCycle) * 0.5;
        ctx.strokeStyle = "#111012"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-12, -2); ctx.quadraticCurveTo(-22, -16 + Math.sin(frame * 0.25) * 4, -15, -24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-12 - legSwing * 6, 13); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(12 + legSwing * 6, 13); ctx.stroke();
        ctx.fillStyle = "#111012";
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(11, -12, 13, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(2, -21); ctx.lineTo(0, -31); ctx.lineTo(10, -24); ctx.fill();
        ctx.beginPath(); ctx.moveTo(13, -24); ctx.lineTo(22, -31); ctx.lineTo(22, -20); ctx.fill();
        // TWO clearly visible round golden-amber eyes in 3/4 view
        [[11.5, -13, 4.4], [19.5, -13, 4.0]].forEach(([ex, ey, er]) => {
          ctx.fillStyle = "#E0A948"; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#0B0A0C"; ctx.beginPath(); ctx.arc(ex + 0.4, ey, er * 0.72, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#FFFDF8"; ctx.beginPath(); ctx.arc(ex + 1.4, ey - 1.2, 1.1, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        ctx.strokeStyle = "#181414"; ctx.lineWidth = 5.5; ctx.lineCap = "round";
        const tailWave = inAir ? -catVy * 1.4 : Math.sin(frame * 0.18) * 6;
        ctx.beginPath();
        ctx.moveTo(-20, -3);
        ctx.bezierCurveTo(-34, -8 + tailWave, -42, -18 + tailWave * 0.6, -46, -10 + tailWave * 0.4);
        ctx.stroke();

        ctx.strokeStyle = "#111012"; ctx.lineWidth = 4.6;
        if (inAir) {
          const fReachY = falling ? 14 : 6;
          ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-28, 10); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-10, 3); ctx.lineTo(-22, 12); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(14, 2); ctx.lineTo(28, fReachY); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(11, 3); ctx.lineTo(24, fReachY + 2); ctx.stroke();
        } else {
          const s1 = Math.sin(runCycle) * 10;
          const s2 = Math.cos(runCycle) * 10;
          ctx.beginPath(); ctx.moveTo(-14, 3); ctx.lineTo(-16 + s1, 15); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(14, 3); ctx.lineTo(16 - s1, 15); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-11 + s2, 15); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(11 - s2, 15); ctx.stroke();
        }

        ctx.fillStyle = "#111012";
        ctx.beginPath(); ctx.ellipse(0, 0, 21, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2E2420";
        ctx.beginPath(); ctx.ellipse(6, -1, 10, 6, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "#111012";
        ctx.beginPath(); ctx.arc(19, -11, 12, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(11, -19); ctx.lineTo(9, -29); ctx.lineTo(18, -22); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20, -22); ctx.lineTo(28, -29); ctx.lineTo(28, -18); ctx.fill();

        // TWO clearly visible round golden-amber eyes in 3/4 view
        [[18.2, -12, 3.8], [25.2, -12, 3.4]].forEach(([ex, ey, er]) => {
          ctx.fillStyle = "#E0A948"; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#0B0A0C"; ctx.beginPath(); ctx.arc(ex + 0.4, ey, er * 0.72, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#FFFDF8"; ctx.beginPath(); ctx.arc(ex + 1.2, ey - 1.1, 1.0, 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = "#D6D9DE"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(16, 1, 2.5, 0, Math.PI * 2); ctx.stroke();
      }

      if (eq.head === "acc_violet_crown") {
        ctx.fillStyle = "#B59ED4";
        ctx.beginPath(); ctx.arc(isKitten ? 8 : 16, -24, 3, 0, Math.PI * 2); ctx.arc(isKitten ? 14 : 22, -25, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function tick() {
      if (!gameRunning) return;
      if (!isGameOver) {
        frame++;
        if (crouchFrame > 0) {
          crouchFrame--;
          if (crouchFrame === 0 && grounded) {
            catVy = isKitten ? -10.8 : -11.8;
            grounded = false;
          }
        }
        if (landSquash > 0) landSquash--;
        if (safeFrames > 0) safeFrames--;
      }

      const g = ctx.createLinearGradient(0, 0, 0, 250);
      g.addColorStop(0, "#0F242C"); g.addColorStop(0.65, "#4A4369"); g.addColorStop(1, "#1C3834");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 420, 250);

      ctx.fillStyle = "#E6C280"; ctx.beginPath(); ctx.arc(355, 48, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#182F3C"; ctx.beginPath(); ctx.arc(363, 44, 15, 0, Math.PI * 2); ctx.fill();
      stars.forEach(s => {
        if (!isGameOver) { s.x -= 0.25; if (s.x < 0) s.x = 420; }
        ctx.fillStyle = "rgba(255,253,248,0.68)"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = "#193530"; ctx.fillRect(0, 198, 420, 52);
      ctx.fillStyle = "#7D9A82"; ctx.fillRect(0, 198, 420, 3);

      if (!isGameOver) {
        /* Ease into the faster pace so it never jumps suddenly */
        const target = sessionCoins >= FAST_AFTER_MOONBEAMS ? SPEED_FAST : SPEED_BASE;
        if (speed < target) speed = Math.min(target, speed + 0.004);
        if (sessionCoins >= FAST_AFTER_MOONBEAMS && !fastTold) { fastTold = true; window.KalaUI.showToast("Ten Moonbeams. Puppush picks up the pace"); }
        if (frame > 150 && frame % 150 === 0) {
          /* The first two are always toadstools, then the others join in */
          obstacleCount++;
          const roll = Math.random();
          const kind = obstacleCount <= 2 ? "toadstool" : roll < 0.34 ? "toadstool" : roll < 0.58 ? "log" : roll < 0.8 ? "thistle" : "cloud";
          obstacles.push({ x: 440, kind, r: 10 + Math.random() * 3 });
        }
        if (frame % 54 === 0) collectibles.push({ x: 440, y: 110 + Math.random() * 58, taken: false });

        if (!grounded) {
          catVy += 0.54;
          catY += catVy;
          if (catY >= 182) { catY = 182; catVy = 0; grounded = true; airJumpUsed = false; landSquash = 5; }
        }
      }

      obstacles.forEach(o => {
        if (!isGameOver) o.x -= speed;
        const K = OBSTACLE_KINDS[o.kind] || OBSTACLE_KINDS.toadstool;
        if (o.kind === "log") {
          ctx.fillStyle = "#7A5238"; ctx.beginPath(); ctx.roundRect(o.x - 19, 187, 38, 12, 6); ctx.fill();
          ctx.fillStyle = "#C9A27E"; ctx.beginPath(); ctx.ellipse(o.x + 17, 193, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#8E6446"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(o.x + 17, 193, 1.6, 3, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "#7D9A82"; ctx.beginPath(); ctx.ellipse(o.x - 6, 187, 6, 2, 0, 0, Math.PI * 2); ctx.fill();
        } else if (o.kind === "thistle") {
          ctx.strokeStyle = "#5E8A6A"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(o.x, 199); ctx.lineTo(o.x, 178); ctx.stroke();
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(o.x, 190); ctx.lineTo(o.x - 6, 185); ctx.moveTo(o.x, 186); ctx.lineTo(o.x + 6, 181); ctx.stroke();
          ctx.fillStyle = "#B59AD6"; ctx.beginPath(); ctx.arc(o.x, 174, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#D9C6F0"; ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let s = 0; s < 5; s++) { const a = -Math.PI * (0.15 + 0.175 * s); ctx.moveTo(o.x + Math.cos(a) * 4, 174 + Math.sin(a) * 4); ctx.lineTo(o.x + Math.cos(a) * 9, 174 + Math.sin(a) * 9); }
          ctx.stroke();
        } else if (o.kind === "cloud") {
          const cy = K.y + Math.sin((frame + o.r * 20) / 22) * 2.5;
          o.cy = cy;
          ctx.fillStyle = "rgba(196, 204, 228, 0.92)";
          ctx.beginPath(); ctx.arc(o.x - 8, cy + 2, 7, 0, Math.PI * 2); ctx.arc(o.x, cy - 3, 9, 0, Math.PI * 2); ctx.arc(o.x + 9, cy + 2, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(o.x - 9, cy + 1, 19, 8);
          ctx.strokeStyle = "rgba(150, 215, 255, 0.8)"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(o.x - 6, cy + 12); ctx.lineTo(o.x - 7.5, cy + 16); ctx.moveTo(o.x + 1, cy + 12); ctx.lineTo(o.x - 0.5, cy + 16); ctx.moveTo(o.x + 7, cy + 12); ctx.lineTo(o.x + 5.5, cy + 16); ctx.stroke();
        } else {
          ctx.fillStyle = "#C96B4B"; ctx.beginPath(); ctx.arc(o.x, 196, o.r, Math.PI, 0); ctx.fill();
          ctx.fillStyle = "#F7F3EC"; ctx.fillRect(o.x - 4, 194, 8, 6);
        }
        /* He stands at x 86 with his feet at catY (182 on the ground, less while in the air) */
        const near = Math.abs(o.x - 86) < K.hw + 6;
        const touching = K.float ? Math.abs((catY - 12) - (o.cy || K.y)) < 22 : catY > 182 - K.h;
        if (!isGameOver && !o.hit && safeFrames === 0 && near && touching) {
          o.hit = true;
          bumpsLeft--;
          safeFrames = 50;
          window.KalaAudio.chime([392, 349.23]);
          if (bumpsLeft <= 0) triggerGameOver();
        }
      });
      obstacles = obstacles.filter(o => o.x > -30);

      collectibles.forEach(c => {
        if (!isGameOver) c.x -= speed;
        if (!c.taken) {
          ctx.fillStyle = "#E6C280"; ctx.beginPath(); ctx.arc(c.x, c.y, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#FFFDF8"; ctx.beginPath(); ctx.arc(c.x - 2, c.y - 2, 2.2, 0, Math.PI * 2); ctx.fill();
          if (!isGameOver && Math.hypot(c.x - 94, c.y - (catY - 8)) < 34) {
            c.taken = true;
            score++;
            scoreEl.textContent = score;
            if (score % STARS_PER_MOONBEAM === 0) {
              sessionCoins++;
              const xpNow = score % STARS_PER_XP === 0 ? 1 : 0;
              window.KalaState.awardProgress(xpNow, 1, "Moonlight Hop");
              if (xpNow) window.KalaUI.showToast(`${score} stars caught · +${kalaXp(1)} XP`);
            }
            mbProgEl.textContent = mbLabel();
            window.KalaAudio.chime([659.25, 880]);
            for (let i = 0; i < 6; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, life: 24 });
          }
        }
      });
      collectibles = collectibles.filter(c => c.x > -20 && !c.taken);

      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life--;
        ctx.fillStyle = `rgba(230,194,128,${p.life / 24})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
      });
      particles = particles.filter(p => p.life > 0);

      /* Bumps left, shown as three small moons at the top left */
      for (let i = 0; i < BUMPS_PER_RUN; i++) {
        ctx.beginPath(); ctx.arc(18 + i * 16, 18, 5, 0, Math.PI * 2);
        if (i < bumpsLeft) { ctx.fillStyle = "#F2C48D"; ctx.fill(); }
        else { ctx.strokeStyle = "rgba(242,196,141,0.45)"; ctx.lineWidth = 1.5; ctx.stroke(); }
      }

      /* He blinks for a moment after a bump */
      if (safeFrames === 0 || isGameOver || Math.floor(safeFrames / 5) % 2 === 0) drawArticulatedCat(86, catY);
      gameRaf = requestAnimationFrame(tick);
    }
    tick();
  }

  function stopAndClose() {
    gameRunning = false;
    if (gameRaf) cancelAnimationFrame(gameRaf);
    if (gameInterval) clearInterval(gameInterval);
    window.KalaUI.closeModal();
  }

  /* ---------------- 3. MALDIVIAN BIOLUMINESCENT "SEA OF STARS" MUSICAL TIDE POOL ---------------- */
  function openSensoryTidePool() {
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">Sea of Stars Tide Pool</h2>
          <div style="font-size:12px;color:var(--ink-muted);">Drag across the bioluminescent water to play harp chimes & push lotuses</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="tide-close-btn">Done</button>
      </div>
      <div style="position:relative;">
        <canvas id="ripple-canvas" class="canvas-box" width="420" height="310" style="background:#0B202A;"></canvas>
        <div id="pet-puppush-spot" style="position:absolute;bottom:10px;right:14px;width:110px;height:96px;cursor:pointer;">
          ${window.PuppushRig.renderSVG({ mood: "sleep", equipped: window.KalaState.get().economy.equippedPuppush, compact: true })}
        </div>
      </div>
      <p style="font-size:12.5px;color:var(--ink-muted);text-align:center;margin:10px 0 0;">Swirl your finger for glowing Maldivian plankton trails, or pet Puppush for purrs.</p>`;
    modal.classList.add("open");

    const canvas = document.getElementById("ripple-canvas");
    const ctx = canvas.getContext("2d");
    const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    let ripples = [], bioSparks = [], purrSparks = [], running = true, raf, dragging = false, lastNoteAt = 0;

    // Floating pushable watercolor lotus petals
    const lotuses = Array.from({ length: 7 }, (_, i) => ({
      x: 50 + i * 50, y: 65 + (i % 3) * 72,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.2,
      r: 12 + (i % 3) * 3, rot: Math.random() * Math.PI * 2,
      hue: i % 2 === 0 ? "#D4A5D9" : "#F3D99B"
    }));

    function spawnTouch(e, isTap) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);

      // Push nearby lotus petals gently
      lotuses.forEach(l => {
        const dx = l.x - x, dy = l.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < 75 && dist > 1) {
          l.vx += (dx / dist) * 1.25;
          l.vy += (dy / dist) * 1.25;
        }
      });

      // Spawn bioluminescent plankton glow trail
      for (let i = 0; i < (isTap ? 10 : 4); i++) {
        bioSparks.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9,
          r: 1.6 + Math.random() * 2.4,
          life: 40 + Math.random() * 25,
          maxLife: 65,
          col: Math.random() > 0.3 ? "132, 232, 245" : "230, 194, 128"
        });
      }

      if (isTap || Math.random() < 0.25) {
        ripples.push({ x, y, r: 4, alpha: 0.75, color: "#7CE5F5" });
      }

      const now = Date.now();
      if (isTap || now - lastNoteAt > 180) {
        lastNoteAt = now;
        const idx = Math.max(0, Math.min(PENTATONIC.length - 1, Math.floor((1 - y / canvas.height) * PENTATONIC.length)));
        window.KalaAudio.chime([PENTATONIC[idx]]);
      }
    }

    canvas.addEventListener("pointerdown", e => { dragging = true; spawnTouch(e, true); });
    canvas.addEventListener("pointermove", e => { if (dragging) spawnTouch(e, false); });
    window.addEventListener("pointerup", () => { dragging = false; });

    document.getElementById("pet-puppush-spot").addEventListener("pointerdown", () => {
      window.KalaAudio.purr();
      window.PuppushRig.triggerAnimation(document.getElementById("pet-puppush-spot"), "knead");
      for (let i = 0; i < 10; i++) purrSparks.push({ x: 350 + (Math.random() - 0.5) * 56, y: 220, vy: -1.1 - Math.random() * 0.7, life: 48 });
    });

    function draw() {
      if (!running) return;
      const g = ctx.createLinearGradient(0, 0, 0, 310);
      g.addColorStop(0, "#0A1C26"); g.addColorStop(0.55, "#123242"); g.addColorStop(1, "#0E2833");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 420, 310);

      // Soft moon reflection
      ctx.fillStyle = "rgba(230,194,128,0.14)";
      ctx.beginPath(); ctx.arc(92, 66, 36, 0, Math.PI * 2); ctx.fill();

      // Bioluminescent ripples
      ripples.forEach(rp => {
        rp.r += 1.4; rp.alpha *= 0.97;
        ctx.strokeStyle = rp.color; ctx.globalAlpha = rp.alpha; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ripples = ripples.filter(rp => rp.alpha > 0.03);

      // Bioluminescent Sea of Stars plankton particles
      bioSparks.forEach(s => {
        s.x += s.vx; s.y += s.vy; s.life--;
        const a = Math.max(0, s.life / s.maxLife);
        ctx.fillStyle = `rgba(${s.col}, ${a * 0.85})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });
      bioSparks = bioSparks.filter(s => s.life > 0);

      // Floating watercolor lotuses
      lotuses.forEach(l => {
        l.x += l.vx; l.y += l.vy;
        l.vx *= 0.985; l.vy *= 0.985;
        l.rot += 0.004;
        if (l.x < 22 || l.x > 395) l.vx *= -1;
        if (l.y < 22 || l.y > 280) l.vy *= -1;
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
        ctx.fillStyle = "rgba(125,154,130,0.55)";
        ctx.beginPath(); ctx.arc(0, 0, l.r + 3, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(0, 0); ctx.fill();
        ctx.fillStyle = l.hue;
        for (let p = 0; p < 5; p++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath(); ctx.ellipse(l.r * 0.42, 0, l.r * 0.45, l.r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#FFFDF8"; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      purrSparks.forEach(s => {
        s.y += s.vy; s.life--;
        ctx.fillStyle = `rgba(243,217,155,${s.life / 48})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      purrSparks = purrSparks.filter(s => s.life > 0);
      raf = requestAnimationFrame(draw);
    }
    draw();

    document.getElementById("tide-close-btn").onclick = () => { running = false; cancelAnimationFrame(raf); window.KalaUI.closeModal(); };
  }

  /* ---------------- 4. BIGGER COZY SKETCH PAD (OPACITY + PAINTBRUSH + UNDO) ---------------- */
  function openSketchPad() {
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">Cozy Sketch Pad</h2>
          <div style="font-size:12px;color:var(--ink-muted);">Ink pen or soft watercolor brush · Undo anytime</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="KalaUI.closeModal()">Done</button>
      </div>
      <canvas id="sketch-canvas" class="canvas-box" width="840" height="960" style="height:56dvh;max-height:480px;"></canvas>
      <div class="swatch-row">
        <button class="swatch active" data-col="#1D4E56" style="background:#1D4E56;" aria-label="Ocean Teal"></button>
        <button class="swatch" data-col="#7E6B96" style="background:#7E6B96;" aria-label="Dusk Violet"></button>
        <button class="swatch" data-col="#C96B4B" style="background:#C96B4B;" aria-label="Terracotta"></button>
        <button class="swatch" data-col="#7D9A82" style="background:#7D9A82;" aria-label="Sage"></button>
        <button class="swatch" data-col="#E6C280" style="background:#E6C280;" aria-label="Moonlight Gold"></button>
        <button class="swatch" data-col="#111012" style="background:#111012;" aria-label="Puppush Ink"></button>
        <span style="flex:1;"></span>
        <button class="btn btn-sage btn-sm" id="brush-mode-btn">Paintbrush</button>
      </div>
      <div class="slider-row">
        <label>Brush Size: <strong id="size-val">10</strong>px
          <input type="range" id="brush-size" min="2" max="32" value="10">
        </label>
        <label>Opacity: <strong id="op-val">75</strong>%
          <input type="range" id="brush-opacity" min="15" max="100" value="75">
        </label>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-ghost btn-sm" id="sketch-undo" style="flex:1;">Undo</button>
        <button class="btn btn-ghost btn-sm" id="sketch-clear" style="flex:1;">Clear</button>
        <button class="btn btn-primary btn-sm" id="sketch-save" style="flex:1.4;">Save Art (+${kalaXp(5)} XP)</button>
      </div>`;
    modal.classList.add("open");

    const canvas = document.getElementById("sketch-canvas");
    const ctx = canvas.getContext("2d");

    let color = "#1D4E56";
    let brushSize = 10;
    let brushOpacity = 0.75;
    let brushMode = "paint"; // "paint" | "ink"
    let drawing = false;
    let strokes = [];
    let currentStroke = null;

    function drawStroke(st) {
      if (st.pts.length < 2) return;
      ctx.save();
      ctx.strokeStyle = st.color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (st.mode === "ink") {
        ctx.globalAlpha = st.opacity;
        ctx.lineWidth = st.size;
        ctx.beginPath();
        ctx.moveTo(st.pts[0].x, st.pts[0].y);
        for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x, st.pts[i].y);
        ctx.stroke();
      } else {
        /* Soft multi-bristle watercolor paintbrush stroke */
        const offsets = [-0.35, -0.15, 0, 0.15, 0.35];
        offsets.forEach((off, idx) => {
          ctx.globalAlpha = st.opacity * (idx === 2 ? 0.42 : 0.22);
          ctx.lineWidth = st.size * (idx === 2 ? 1.05 : 0.72);
          ctx.shadowColor = st.color;
          ctx.shadowBlur = st.size * 0.45;
          ctx.beginPath();
          ctx.moveTo(st.pts[0].x + off * st.size, st.pts[0].y + off * st.size * 0.6);
          for (let i = 1; i < st.pts.length; i++) {
            const p = st.pts[i];
            ctx.lineTo(p.x + off * st.size, p.y + off * st.size * 0.6);
          }
          ctx.stroke();
        });
      }
      ctx.restore();
    }

    function redraw() {
      ctx.fillStyle = "#FCF9F2";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      strokes.forEach(drawStroke);
    }
    redraw();

    function getPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    }

    canvas.addEventListener("pointerdown", e => {
      drawing = true;
      currentStroke = { color, size: brushSize * 2, opacity: brushOpacity, mode: brushMode, pts: [getPt(e)] };
      strokes.push(currentStroke);
    });
    canvas.addEventListener("pointermove", e => {
      if (!drawing || !currentStroke) return;
      currentStroke.pts.push(getPt(e));
      redraw();
    });
    window.addEventListener("pointerup", () => { drawing = false; currentStroke = null; });

    sheet.querySelectorAll(".swatch").forEach(btn => {
      btn.onclick = () => {
        sheet.querySelectorAll(".swatch").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        color = btn.dataset.col;
      };
    });

    document.getElementById("brush-mode-btn").onclick = e => {
      brushMode = brushMode === "paint" ? "ink" : "paint";
      e.target.textContent = brushMode === "paint" ? "Paintbrush" : "Ink Pen";
    };
    document.getElementById("brush-size").oninput = e => {
      brushSize = Number(e.target.value);
      document.getElementById("size-val").textContent = brushSize;
    };
    document.getElementById("brush-opacity").oninput = e => {
      brushOpacity = Number(e.target.value) / 100;
      document.getElementById("op-val").textContent = e.target.value;
    };
    document.getElementById("sketch-undo").onclick = () => { strokes.pop(); redraw(); };
    document.getElementById("sketch-clear").onclick = () => { strokes = []; redraw(); };
    document.getElementById("sketch-save").onclick = () => {
      const a = document.createElement("a");
      a.download = `kala-art-${window.KalaState.todayStr()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      window.KalaState.awardProgress(5, 5, "Filled your cup with art");
      window.KalaAudio.chime();
      window.KalaUI.showToast(`Artwork saved · +${kalaXp(5)} XP & +5 Moonbeams`);
    };
  }

  /* ---------------- 5. 60-SECOND BREATHE WITH PUPPUSH ---------------- */
  function openBreatheModal() {
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = `
      <div style="text-align:center;">
        <h2 style="font-family:var(--font-serif);margin:0 0 4px;color:var(--ink-primary);">Breathe with Puppush</h2>
        <p class="subtitle" style="margin-bottom:6px;">4 seconds in · 4 seconds hold · 6 seconds soft exhale</p>
        <div class="breath-ring-wrap">
          <div id="breath-ring" class="breath-ring"></div>
          <div style="width:115px;height:105px;z-index:2;">
            ${window.PuppushRig.renderSVG({ mood: "sleep", equipped: window.KalaState.get().economy.equippedPuppush, compact: true })}
          </div>
        </div>
        <div id="breath-cue" style="font-family:var(--font-serif);font-size:20px;color:var(--accent-violet);margin-bottom:14px;">Inhale softly...</div>
        <button class="btn btn-violet" id="breath-finish-btn">I feel a little steadier (+${kalaXp(2)} XP)</button>
      </div>`;
    modal.classList.add("open");

    const ring = document.getElementById("breath-ring");
    const cue = document.getElementById("breath-cue");
    let alive = true;

    function cycle() {
      if (!alive) return;
      ring.className = "breath-ring inhale"; cue.textContent = "Inhale softly... (4s)";
      setTimeout(() => {
        if (!alive) return;
        ring.className = "breath-ring hold"; cue.textContent = "Rest gently... (4s)";
        setTimeout(() => {
          if (!alive) return;
          ring.className = "breath-ring exhale"; cue.textContent = "Exhale & drop shoulders... (6s)";
          setTimeout(cycle, 6000);
        }, 4000);
      }, 4000);
    }
    setTimeout(cycle, 100);

    document.getElementById("breath-finish-btn").onclick = () => {
      alive = false;
      const st = window.KalaState.get();
      st.sanctuary.breatheCount = (st.sanctuary.breatheCount || 0) + 1;
      window.KalaState.awardProgress(2, 2, "Calm breath");
      window.KalaAudio.purr();
      window.KalaUI.closeModal();
      window.KalaUI.showToast(`Puppush is proud of you · +${kalaXp(2)} XP`);
    };
  }

  return { openExerciseCoach, openMoonlightHop, openSensoryTidePool, openSketchPad, openBreatheModal };
})();
