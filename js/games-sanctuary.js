/* ==========================================================================
   Kala — Sanctuary Interactive Experiences
   1. Moonlight Hop Mini-Game (60fps Canvas, 20-Min Daily Cap)
   2. Pet Puppush & Tide Pool Ripples (60s Sensory Fidget)
   3. Cozy Sketch Pad with Undo & Save PNG
   4. 60-Second Breathe with Puppush (4-4-6)
   ========================================================================== */

window.KalaExperiences = (() => {
  /* ---------------- 1. MOONLIGHT HOP MINI-GAME (20-MIN DAILY CAP) ---------------- */
  let gameRaf = null;
  let gameInterval = null;
  let gameRunning = false;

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

    const mins = Math.ceil(remSec / 60);
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">Moonlight Hop</h2>
          <div id="hop-timer-label" style="font-size:12px;color:var(--ink-muted);">${mins} min left today · Tap canvas to jump</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="hop-close-btn">Done</button>
      </div>
      <canvas id="hop-canvas" class="canvas-box" width="420" height="240" style="background:#152C34;"></canvas>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13px;">
        <span>Caught: <strong id="hop-score">0</strong> ✨</span>
        <span style="color:var(--ink-muted);">Best: ${window.KalaState.get().game.bestScore}</span>
      </div>`;
    modal.classList.add("open");

    const canvas = document.getElementById("hop-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("hop-score");
    const timerEl = document.getElementById("hop-timer-label");

    let catY = 175, catVy = 0, grounded = true;
    let score = 0, sessionCoins = 0, frame = 0, elapsedSec = 0;
    let stars = Array.from({ length: 24 }, () => ({ x: Math.random() * 420, y: Math.random() * 140, r: 0.8 + Math.random() * 1.4 }));
    let obstacles = [];
    let collectibles = [];
    let particles = [];
    const eq = window.KalaState.get().economy.equippedPuppush;

    function jump() {
      if (grounded) {
        catVy = -11.2;
        grounded = false;
        window.KalaAudio.waterPlink();
      }
    }

    canvas.addEventListener("pointerdown", jump);
    document.getElementById("hop-close-btn").onclick = stopAndClose;

    gameRunning = true;
    gameInterval = setInterval(() => {
      if (!gameRunning) return;
      elapsedSec++;
      window.KalaState.addGameSeconds(1, score);
      const left = window.KalaState.getGameRemainingSec();
      const m = Math.floor(left / 60), s = String(left % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${s} left today · Tap to jump`;
      if (left <= 0) {
        stopAndClose();
        openMoonlightHop(); // Shows cozy nap screen
      }
    }, 1000);

    function drawCat(cx, cy) {
      ctx.save();
      ctx.translate(cx, cy);
      // True jet-black fluffy Puppush
      ctx.fillStyle = "#111012";
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
      // Fluffy tail
      ctx.strokeStyle = "#1C1818"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(-30, -14 + Math.sin(frame * 0.2) * 4, -24, -22); ctx.stroke();
      // Head
      ctx.fillStyle = "#111012";
      ctx.beginPath(); ctx.arc(13, -12, 12, 0, Math.PI * 2); ctx.fill();
      // Ears
      ctx.beginPath(); ctx.moveTo(6, -20); ctx.lineTo(4, -30); ctx.lineTo(13, -23); ctx.fill();
      ctx.beginPath(); ctx.moveTo(15, -23); ctx.lineTo(22, -30); ctx.lineTo(22, -19); ctx.fill();
      // Big round golden-rimmed eye
      ctx.fillStyle = "#E0A948"; ctx.beginPath(); ctx.arc(17, -13, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0B0A0C"; ctx.beginPath(); ctx.arc(17.5, -13, 3.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFDF8"; ctx.beginPath(); ctx.arc(18.6, -14.2, 1.1, 0, Math.PI * 2); ctx.fill();
      // Silver ring
      ctx.strokeStyle = "#D6D9DE"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(12, -1, 2.5, 0, Math.PI * 2); ctx.stroke();
      // Violet crown if equipped
      if (eq.head === "acc_violet_crown") {
        ctx.fillStyle = "#B59ED4";
        ctx.beginPath(); ctx.arc(10, -24, 3, 0, Math.PI * 2); ctx.arc(16, -25, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function tick() {
      if (!gameRunning) return;
      frame++;
      // Dusk twilight gradient
      const g = ctx.createLinearGradient(0, 0, 0, 240);
      g.addColorStop(0, "#132A30"); g.addColorStop(0.65, "#4E456B"); g.addColorStop(1, "#1D3C38");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 420, 240);

      // Moon & stars
      ctx.fillStyle = "#E6C280";
      ctx.beginPath(); ctx.arc(355, 48, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1D3442";
      ctx.beginPath(); ctx.arc(363, 44, 15, 0, Math.PI * 2); ctx.fill();
      stars.forEach(s => {
        s.x -= 0.25; if (s.x < 0) s.x = 420;
        ctx.fillStyle = "rgba(255,253,248,0.65)";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });

      // Ground
      ctx.fillStyle = "#1A3732"; ctx.fillRect(0, 192, 420, 48);
      ctx.fillStyle = "#7D9A82"; ctx.fillRect(0, 192, 420, 3);

      // Spawn cozy mushrooms & Moonbeams
      if (frame % 95 === 0) obstacles.push({ x: 440, r: 11 + Math.random() * 5 });
      if (frame % 68 === 0) collectibles.push({ x: 440, y: 115 + Math.random() * 52, taken: false });

      // Physics
      catVy += 0.56;
      catY += catVy;
      if (catY >= 176) { catY = 176; catVy = 0; grounded = true; }

      // Obstacles (gentle bounce, never harsh game-over)
      obstacles.forEach(o => {
        o.x -= 3.0;
        ctx.fillStyle = "#C96B4B";
        ctx.beginPath(); ctx.arc(o.x, 190, o.r, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#F7F3EC"; ctx.fillRect(o.x - 4, 188, 8, 6);
        if (Math.abs(o.x - 84) < 18 && catY > 164) {
          catVy = -6; // Soft playful boop instead of harsh death
        }
      });
      obstacles = obstacles.filter(o => o.x > -30);

      // Collectibles
      collectibles.forEach(c => {
        c.x -= 3.0;
        if (!c.taken) {
          ctx.fillStyle = "#E6C280";
          ctx.beginPath(); ctx.arc(c.x, c.y, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#FFFDF8";
          ctx.beginPath(); ctx.arc(c.x - 2, c.y - 2, 2.2, 0, Math.PI * 2); ctx.fill();
          if (Math.hypot(c.x - 92, c.y - (catY - 8)) < 26) {
            c.taken = true;
            score++;
            scoreEl.textContent = score;
            if (score % 5 === 0 && sessionCoins < 15) {
              sessionCoins++;
              window.KalaState.addMoonbeams(1, "Moonlight Hop");
            }
            window.KalaAudio.chime([659.25, 880]);
            for (let i = 0; i < 6; i++) {
              particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, life: 24 });
            }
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

      drawCat(84, catY);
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

  /* ---------------- 2. PET PUPPUSH & TIDE POOL RIPPLES (SENSORY FIDGET) ---------------- */
  function openSensoryTidePool() {
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">Tide Pool & Purrs</h2>
          <div style="font-size:12px;color:var(--ink-muted);">Tap the water for ripples, or gently pet Puppush</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="tide-close-btn">Done</button>
      </div>
      <div style="position:relative;">
        <canvas id="ripple-canvas" class="canvas-box" width="420" height="250" style="background:#16343D;"></canvas>
        <div id="pet-puppush-spot" style="position:absolute;bottom:14px;right:18px;width:110px;height:96px;cursor:pointer;">
          ${window.PuppushRig.renderSVG({ mood: "sleep", equipped: window.KalaState.get().economy.equippedPuppush, compact: true })}
        </div>
      </div>
      <p style="font-size:12.5px;color:var(--ink-muted);text-align:center;margin:10px 0 0;">A quiet 60-second sensory reset for busy hands.</p>`;
    modal.classList.add("open");

    const canvas = document.getElementById("ripple-canvas");
    const ctx = canvas.getContext("2d");
    let ripples = [];
    let sparks = [];
    let running = true;

    canvas.addEventListener("pointerdown", e => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      ripples.push({ x, y, r: 4, alpha: 0.85, color: "#9BC4CB" });
      ripples.push({ x, y, r: 1, alpha: 0.55, color: "#B59ED4" });
      window.KalaAudio.waterPlink();
    });

    document.getElementById("pet-puppush-spot").addEventListener("pointerdown", () => {
      window.KalaAudio.purr();
      window.PuppushRig.triggerAnimation(document.getElementById("pet-puppush-spot"), "knead");
      for (let i = 0; i < 8; i++) {
        sparks.push({ x: 345 + (Math.random() - 0.5) * 60, y: 175, vy: -1.1 - Math.random(), life: 45 });
      }
    });

    let raf;
    function draw() {
      if (!running) return;
      ctx.fillStyle = "#16343D";
      ctx.fillRect(0, 0, 420, 250);
      // Moon reflection
      ctx.fillStyle = "rgba(230,194,128,0.18)";
      ctx.beginPath(); ctx.arc(110, 82, 34, 0, Math.PI * 2); ctx.fill();
      ripples.forEach(rp => {
        rp.r += 1.45; rp.alpha *= 0.975;
        ctx.strokeStyle = rp.color; ctx.globalAlpha = rp.alpha; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ripples = ripples.filter(rp => rp.alpha > 0.03);
      sparks.forEach(s => {
        s.y += s.vy; s.life--;
        ctx.fillStyle = `rgba(230,194,128,${s.life / 45})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      sparks = sparks.filter(s => s.life > 0);
      raf = requestAnimationFrame(draw);
    }
    draw();

    document.getElementById("tide-close-btn").onclick = () => {
      running = false;
      cancelAnimationFrame(raf);
      window.KalaUI.closeModal();
    };
  }

  /* ---------------- 3. COZY SKETCH PAD WITH UNDO & SAVE ---------------- */
  function openSketchPad() {
    const modal = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 style="font-family:var(--font-serif);margin:0;color:var(--ink-primary);font-size:21px;">Cozy Sketch Pad</h2>
          <div style="font-size:12px;color:var(--ink-muted);">Imperfect lines still make art · Undo anytime</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="KalaUI.closeModal()">Done</button>
      </div>
      <canvas id="sketch-canvas" class="canvas-box" width="420" height="300"></canvas>
      <div class="swatch-row">
        <button class="swatch active" data-col="#1D4E56" style="background:#1D4E56;" aria-label="Ocean Teal"></button>
        <button class="swatch" data-col="#7E6B96" style="background:#7E6B96;" aria-label="Dusk Violet"></button>
        <button class="swatch" data-col="#C96B4B" style="background:#C96B4B;" aria-label="Terracotta"></button>
        <button class="swatch" data-col="#E6C280" style="background:#E6C280;" aria-label="Moonlight Gold"></button>
        <button class="swatch" data-col="#111012" style="background:#111012;" aria-label="Puppush Ink"></button>
        <span style="flex:1;"></span>
        <button class="btn btn-ghost btn-sm" id="sketch-undo">Undo</button>
        <button class="btn btn-ghost btn-sm" id="sketch-clear">Clear</button>
        <button class="btn btn-sage btn-sm" id="sketch-save">Save</button>
      </div>`;
    modal.classList.add("open");

    const canvas = document.getElementById("sketch-canvas");
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FCF9F2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let color = "#1D4E56";
    let drawing = false;
    let strokes = [];
    let currentStroke = null;

    function redraw() {
      ctx.fillStyle = "#FCF9F2";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      strokes.forEach(st => {
        if (st.pts.length < 2) return;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(st.pts[0].x, st.pts[0].y);
        for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x, st.pts[i].y);
        ctx.stroke();
      });
    }

    function getPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    }

    canvas.addEventListener("pointerdown", e => {
      drawing = true;
      currentStroke = { color, pts: [getPt(e)] };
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

    document.getElementById("sketch-undo").onclick = () => {
      strokes.pop();
      redraw();
    };
    document.getElementById("sketch-clear").onclick = () => {
      strokes = [];
      redraw();
    };
    document.getElementById("sketch-save").onclick = () => {
      const a = document.createElement("a");
      a.download = `kala-sketch-${window.KalaState.todayStr()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      window.KalaState.addMoonbeams(15, "Filled your cup with art");
      window.KalaAudio.chime();
      window.KalaUI.showToast("Sketch saved +15 ✨");
    };
  }

  /* ---------------- 4. 60-SECOND BREATHE WITH PUPPUSH ---------------- */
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
        <button class="btn btn-violet" id="breath-finish-btn">I feel a little steadier (+10 ✨)</button>
      </div>`;
    modal.classList.add("open");

    const ring = document.getElementById("breath-ring");
    const cue = document.getElementById("breath-cue");
    let alive = true;

    function cycle() {
      if (!alive) return;
      ring.className = "breath-ring inhale";
      cue.textContent = "Inhale softly... (4s)";
      setTimeout(() => {
        if (!alive) return;
        ring.className = "breath-ring hold";
        cue.textContent = "Rest gently... (4s)";
        setTimeout(() => {
          if (!alive) return;
          ring.className = "breath-ring exhale";
          cue.textContent = "Exhale & drop shoulders... (6s)";
          setTimeout(cycle, 6000);
        }, 4000);
      }, 4000);
    }
    setTimeout(cycle, 100);

    document.getElementById("breath-finish-btn").onclick = () => {
      alive = false;
      const st = window.KalaState.get();
      st.sanctuary.breatheCount = (st.sanctuary.breatheCount || 0) + 1;
      window.KalaState.addMoonbeams(10, "Calm breath");
      window.KalaAudio.purr();
      window.KalaUI.closeModal();
      window.KalaUI.showToast("Puppush is proud of you · +10 ✨");
    };
  }

  return { openMoonlightHop, openSensoryTidePool, openSketchPad, openBreatheModal };
})();
