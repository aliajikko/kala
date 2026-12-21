/* ==========================================================================
   Kala v2.2 — Living True Jet-Black Male Puppush Rig
   - Fixes Safari/WebKit see-through bug with unique per-SVG gradient IDs
   - 6 smooth animations: hop/pounce, curious head tilt, morning stretch,
     alternating biscuit-knead, joyful wiggle, and star paw-bat
   - Schedule: Sleeps 11:00 PM – 6:00 AM, Afternoon Catnap 2:00 PM – 2:20 PM
   ========================================================================== */

window.KalaAudio = (() => {
  let ctx = null;
  function ensureCtx() {
    if (!window.KalaState.get().settings.soundEnabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function chime(notes = [523.25, 659.25, 783.99]) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 0.42);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.45);
    });
    if (navigator.vibrate) navigator.vibrate(14);
  }

  function waterPlink() { chime([587.33, 880]); }

  function purr() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    const gain = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(60, now);
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(12, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.78);
    lfo.stop(now + 0.78);
    if (navigator.vibrate) navigator.vibrate([12, 30, 12]);
  }

  return { chime, waterPlink, purr };
})();

window.PuppushRig = (() => {
  let svgUid = 0;
  const ANIM_CYCLE = ["hop", "tilt", "stretch", "knead", "wiggle", "bat"];
  let cycleIdx = 0;
  let clipManifest = null;
  let clipAnchors = {};
  let clipFrame = { w: 384, h: 320, cols: 8, fps: 12 };
  const ACTIONS = ["stretch", "play", "hunt", "walk", "jump", "fall"];
  const sheetCache = {};
  const playState = new WeakMap();
  let lastAction = null;
  let queuedAction = null;
  const reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  fetch("./assets/puppush-clips/manifest.json")
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data || !data.stages || !data.frame) return;
      clipManifest = data.stages;
      clipAnchors = data.anchors || {};
      clipFrame = data.frame;
      /* The manifest arrives after first paint, so ask the screen to redraw */
      window.dispatchEvent(new CustomEvent("kala:clips-ready"));
    })
    .catch(() => {});

  /* A clip is one sprite sheet: a grid of frames in a single transparent image */
  function getClipDef(stage, action) {
    const def = clipManifest && clipManifest[stage] && clipManifest[stage][action];
    return def && def.url && def.frames ? def : null;
  }

  function loadSheet(url, announce) {
    let rec = sheetCache[url];
    if (!rec) {
      rec = sheetCache[url] = { img: new Image(), ok: false, announce: false };
      rec.img.decoding = "async";
      rec.img.onload = () => {
        rec.ok = true;
        if (rec.announce) window.dispatchEvent(new CustomEvent("kala:clips-ready"));
      };
      rec.img.src = url;
    }
    if (announce && !rec.ok) rec.announce = true;
    return rec;
  }

  function readySheet(stage, action, announce) {
    const def = getClipDef(stage, action);
    if (!def) return null;
    const rec = loadSheet(def.url, announce);
    return rec.ok ? { img: rec.img, frames: def.frames } : null;
  }

  function drawSheetFrame(ctx, sheet, frame, alpha) {
    const { w, h, cols } = clipFrame;
    ctx.globalAlpha = alpha;
    ctx.drawImage(sheet.img, (frame % cols) * w, Math.floor(frame / cols) * h, w, h, 0, 0, w, h);
  }

  function startAction(cv, st, now, wanted) {
    const stage = cv.dataset.pupStage;
    const ready = ACTIONS.filter(a => readySheet(stage, a, false));
    if (!ready.length) return false;
    let pick = wanted && ready.includes(wanted) ? wanted : null;
    if (!pick) {
      const pool = ready.length > 1 ? ready.filter(a => a !== lastAction) : ready;
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    lastAction = pick;
    st.action = pick;
    st.actionStart = now;
    st.fromFrame = st.frame || 0;
    if (cv.parentElement) cv.parentElement.classList.add("is-acting");
    return true;
  }

  /* One animation loop draws every painted Puppush on screen */
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || !clipManifest) return;
    document.querySelectorAll("canvas.puppush-clip-canvas").forEach(cv => {
      const stage = cv.dataset.pupStage;
      const base = cv.dataset.pupBase;
      const baseSheet = readySheet(stage, base, false);
      if (!baseSheet) return;
      let st = playState.get(cv);
      if (!st) {
        st = { t0: now, action: null, drawn: "", frame: 0, nextAuto: now + 6000 + Math.random() * 8000, warmed: false };
        playState.set(cv, st);
        /* A move asked for just before a re-render is handed to the new canvas */
        if (queuedAction && base === "idle" && now - queuedAction.at < 8000) {
          st.pending = queuedAction.name;
          queuedAction = null;
        }
      }
      if (st.pending && !st.action && now > st.t0 + 450) {
        if (startAction(cv, st, now, st.pending) || now > st.t0 + 5000) st.pending = null;
      }
      const still = reduceMotion.matches;
      if (base === "idle" && !st.warmed && now > st.t0 + 1200) {
        st.warmed = true;
        ACTIONS.forEach(a => { const d = getClipDef(stage, a); if (d) loadSheet(d.url, false); });
      }
      if (base === "idle" && !st.action && !still && now > st.nextAuto) startAction(cv, st, now, null);

      const ctx = cv.getContext("2d");
      if (st.action) {
        const sheet = readySheet(stage, st.action, false);
        const f = Math.floor((now - st.actionStart) * clipFrame.fps / 1000);
        if (!sheet || f >= sheet.frames) {
          st.action = null;
          st.t0 = now;
          st.nextAuto = now + 9000 + Math.random() * 12000;
          if (cv.parentElement) cv.parentElement.classList.remove("is-acting");
        } else {
          const p = Math.min(1, (now - st.actionStart) / 240);
          const key = `a${f}:${Math.round(p * 8)}`;
          if (key !== st.drawn) {
            ctx.clearRect(0, 0, cv.width, cv.height);
            if (p < 1) drawSheetFrame(ctx, baseSheet, st.fromFrame, 1 - p);
            drawSheetFrame(ctx, sheet, f, p < 1 ? Math.max(p, 0.35) : 1);
            st.drawn = key;
          }
          return;
        }
      }
      const f = still ? 0 : Math.floor((now - st.t0) * clipFrame.fps / 1000) % baseSheet.frames;
      const key = `b${f}`;
      if (key !== st.drawn) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        drawSheetFrame(ctx, baseSheet, f, 1);
        st.drawn = key;
        st.frame = f;
      }
    });
  }
  requestAnimationFrame(tick);

  /* Asks the painted Puppush to do a move soon, even if the screen is about to redraw.
     Used for small celebrations, such as saving a gratitude line. */
  function queueAction(wanted) {
    queuedAction = { name: wanted || null, at: performance.now() };
    document.querySelectorAll("canvas.puppush-clip-canvas").forEach(cv => {
      const st = playState.get(cv);
      if (st && !st.action && cv.dataset.pupBase === "idle") st.pending = wanted || "play";
    });
  }

  /* Plays one movement clip on the painted Puppush inside el. Returns false if there is none to play. */
  function playAction(el, wanted) {
    const cv = el && el.querySelector ? el.querySelector("canvas.puppush-clip-canvas") : null;
    if (!cv || cv.dataset.pupBase !== "idle") return false;
    const st = playState.get(cv);
    if (!st) return false;
    if (st.action) return true;
    return startAction(cv, st, performance.now(), wanted || null);
  }

  /* Outfits drawn for the vector Puppush (200x178 space), placed on a painted clip (clip frame space)
     using the measured eye centres and collar tag of that clip. */
  function clipOutfitOverlay(anchor, parts) {
    if (!anchor || !anchor.eyeL || !anchor.eyeR || !anchor.tag) return null;
    const [lx, ly] = anchor.eyeL, [rx, ry] = anchor.eyeR, [tx, ty] = anchor.tag;
    const s = Math.hypot(rx - lx, ry - ly) / 38;
    const deg = Math.atan2(ry - ly, rx - lx) * 180 / Math.PI;
    const mx = (lx + rx) / 2, my = (ly + ry) / 2;
    const f = n => n.toFixed(2);
    const headT = `translate(${f(mx)} ${f(my)}) rotate(${f(deg)}) scale(${f(s)}) translate(-100 -83)`;
    const neckT = `translate(${f(tx)} ${f(ty)}) scale(${f(s * 1.2)}) translate(-100 -124.8)`;
    const rodT = `translate(${f(tx)} ${f(ty)}) scale(${f(s)}) translate(-100 -124.8)`;
    return `<svg viewBox="0 0 ${clipFrame.w} ${clipFrame.h}" class="puppush-clip-outfit" aria-hidden="true">
        ${parts.fireflies ? `<g transform="${headT}">${parts.fireflies}</g>` : ""}
        ${parts.rod ? `<g transform="${rodT}">${parts.rod}</g>` : ""}
        ${parts.star ? `<g transform="${headT}">${parts.star}</g>` : ""}
        ${parts.neck ? `<g transform="${neckT}">${parts.neck}</g>` : ""}
        ${parts.eyes ? `<g transform="${headT}">${parts.eyes}</g>` : ""}
        ${parts.head ? `<g transform="${headT}">${parts.head}</g>` : ""}
      </svg>`;
  }

  function getScheduleState(date = new Date()) {
    const mins = date.getHours() * 60 + date.getMinutes();
    if (mins >= 23 * 60 || mins < 6 * 60) {
      return {
        state: "night_sleep",
        sleeping: true,
        label: "Sleeping (11 PM – 6 AM)",
        bubble: "Shh... Puppush is curled up asleep for the night. Rest softly too."
      };
    }
    if (mins >= 14 * 60 && mins < 14 * 60 + 20) {
      const left = 14 * 60 + 20 - mins;
      return {
        state: "afternoon_nap",
        sleeping: true,
        label: `Afternoon Catnap (${left}m left)`,
        bubble: `Puppush is taking his 2:00 PM catnap (${left} min left) — maybe a quiet pause for you too?`
      };
    }
    return { state: "awake", sleeping: false, label: "Awake & Cozy", bubble: null };
  }

  function renderSVG(opts = {}) {
    svgUid += 1;
    const uid = `p${svgUid}`;
    const sched = getScheduleState();
    const {
      mood = sched.sleeping ? "sleep" : "awake",
      equipped = { head: null, neck: null, aura: null },
      compact = false,
      stage = window.KalaState ? window.KalaState.getPuppushStage().id : "kitten",
      respectSchedule = true,
      action = "idle",
      allowClip = false,
      alwaysPainted = false // Garden: never the drawn cat. A body garment is put away there (it is cut for the drawn torso)
    } = opts;

    const isSleeping = mood === "sleep" || (respectSchedule && sched.sleeping);

    const isKitten = stage === "kitten";
    const isToddler = stage === "toddler";
    const isTeen = stage === "teen";

    /* Unified whole-character scale anchored at paws (100, 152) — head NEVER detaches from torso */
    const wholeScale = isKitten
      ? "translate(100, 152) scale(0.84) translate(-100, -152)"
      : isToddler
      ? "translate(100, 152) scale(0.90) translate(-100, -152)"
      : isTeen
      ? "translate(100, 152) scale(0.95) translate(-100, -152)"
      : "";
    const eyeR = isKitten ? 12.6 : isToddler ? 12.0 : 11.4;
    const pupilR = isKitten ? 9.4 : isToddler ? 8.9 : 8.4;

    const eyesMarkup = !isSleeping
      ? `<g class="pup-eyes-open">
           <circle cx="81" cy="83" r="${eyeR}" fill="#E0A948" stroke="#0A090B" stroke-width="1"/>
           <circle cx="81" cy="83" r="${pupilR}" fill="#0B0A0C"/>
           <circle cx="84.8" cy="79.2" r="2.8" fill="#FFFDF8"/>
           <circle cx="77.5" cy="86.5" r="1.2" fill="#FFFDF8" opacity="0.8"/>

           <circle cx="119" cy="83" r="${eyeR}" fill="#E0A948" stroke="#0A090B" stroke-width="1"/>
           <circle cx="119" cy="83" r="${pupilR}" fill="#0B0A0C"/>
           <circle cx="122.8" cy="79.2" r="2.8" fill="#FFFDF8"/>
           <circle cx="115.5" cy="86.5" r="1.2" fill="#FFFDF8" opacity="0.8"/>
         </g>`
      : `<g class="pup-eyes-closed">
           <path d="M72 84 Q81 90 90 84" fill="none" stroke="#D8A756" stroke-width="2.4" stroke-linecap="round"/>
           <path d="M110 84 Q119 90 128 84" fill="none" stroke="#D8A756" stroke-width="2.4" stroke-linecap="round"/>
           <text x="144" y="48" fill="#E6C280" font-family="Fraunces, serif" font-size="13" opacity="0.85" class="pup-star">z</text>
           <text x="155" y="37" fill="#E6C280" font-family="Fraunces, serif" font-size="10" opacity="0.7" class="pup-star">z</text>
         </g>`;

    const tailPath = isKitten
      ? `M126 136 C144 134, 152 114, 144 103 C139 97, 132 102, 135 111 C138 118, 134 126, 124 127 Z`
      : `M131 134 C166 134, 181 101, 165 82 C155 71, 142 80, 147 94 C151 107, 141 119, 128 120 Z`;

    const headAcc = equipped?.head;
    const eyesAcc = equipped?.eyes;
    const neckAcc = equipped?.neck;
    const bodyAcc = equipped?.body;
    const auraAcc = equipped?.aura;

    const headAccMarkup = headAcc === "acc_violet_crown"
      ? `<g transform="translate(100, 48)">
           <path d="M-24 6 Q0 -4 24 6" fill="none" stroke="#6E8C74" stroke-width="3" stroke-linecap="round"/>
           <circle cx="-16" cy="3" r="4.8" fill="#9B82BC" stroke="#2D233B" stroke-width="0.7"/><circle cx="-16" cy="3" r="1.6" fill="#F3D99B"/>
           <circle cx="-5" cy="-1" r="5.4" fill="#B59ED4" stroke="#2D233B" stroke-width="0.7"/><circle cx="-5" cy="-1" r="1.8" fill="#F3D99B"/>
           <circle cx="6" cy="-1" r="5.3" fill="#8C73AE" stroke="#2D233B" stroke-width="0.7"/><circle cx="6" cy="-1" r="1.8" fill="#F3D99B"/>
           <circle cx="16" cy="3" r="4.6" fill="#A996C2" stroke="#2D233B" stroke-width="0.7"/><circle cx="16" cy="3" r="1.6" fill="#F3D99B"/>
         </g>`
      : headAcc === "acc_astro_hat"
      ? `<g transform="translate(100, 42)">
           <ellipse cx="0" cy="11" rx="26" ry="6" fill="#3B3154" stroke="#E6C280" stroke-width="1.2"/>
           <path d="M-16 10 L-2 -20 Q2 -23 5 -18 L16 10 Z" fill="#493C66" stroke="#E6C280" stroke-width="1.2"/>
           <circle cx="-2" cy="-5" r="2" fill="#E6C280"/>
         </g>`
      : headAcc === "acc_sun_hat"
      ? `<g transform="translate(100, 44)">
           <ellipse cx="0" cy="10" rx="34" ry="8" fill="#E8D2A6" stroke="#9C7E48" stroke-width="1.2"/>
           <path d="M-17 8 L-13 -9 Q0 -13 13 -9 L17 8 Z" fill="#EFE0BE" stroke="#9C7E48" stroke-width="1.2"/>
           <path d="M-16 5 Q0 9 16 5 L17 8 Q0 12 -17 8 Z" fill="#1D4E56"/>
         </g>`
      : "";

    const eyesAccMarkup = eyesAcc === "acc_round_glasses"
      ? `<g>
           <circle cx="81" cy="83" r="14.2" fill="rgba(230,194,128,0.12)" stroke="#C89B48" stroke-width="2.1"/>
           <circle cx="119" cy="83" r="14.2" fill="rgba(230,194,128,0.12)" stroke="#C89B48" stroke-width="2.1"/>
           <path d="M95 82 Q100 79.5 105 82" fill="none" stroke="#C89B48" stroke-width="1.9"/>
           <path d="M67 82 L58 79 M133 82 L142 79" stroke="#C89B48" stroke-width="1.7" stroke-linecap="round"/>
         </g>`
      : "";

    const bodyAccMarkup = bodyAcc === "acc_trench_topcoat"
      ? `<g>
           <path d="M61 146 C55 123, 66 105, 84 103 L100 121 L116 103 C134 105, 145 123, 139 146 C133 153, 67 153, 61 146 Z" fill="#D9C5A3" stroke="#7E6747" stroke-width="1.3"/>
           <path d="M84 103 L93 118 L100 121 L107 118 L116 103" fill="none" stroke="#7E6747" stroke-width="1.2"/>
           <circle cx="94" cy="130" r="1.8" fill="#5C493E"/><circle cx="106" cy="130" r="1.8" fill="#5C493E"/>
           <circle cx="94" cy="140" r="1.8" fill="#5C493E"/><circle cx="106" cy="140" r="1.8" fill="#5C493E"/>
         </g>`
      : bodyAcc === "acc_surf_rashguard"
      ? `<g>
           <path d="M62 142 C57 122, 67 104, 86 103 Q100 112 114 103 C133 104, 143 122, 138 142 C131 147, 69 147, 62 142 Z" fill="#1D4E56" stroke="#103036" stroke-width="1.3"/>
           <path d="M64 127 Q82 122 100 127 T136 127" fill="none" stroke="#E6C280" stroke-width="2.2"/>
           <path d="M64 134 Q82 129 100 134 T136 134" fill="none" stroke="#C96B4B" stroke-width="1.8"/>
         </g>`
      : bodyAcc === "acc_fisherman_vest"
      ? `<g>
           <path d="M63 145 C58 124, 67 104, 85 103 L100 123 L115 103 C133 104, 142 124, 137 145 C130 150, 70 150, 63 145 Z" fill="#7D9A82" stroke="#3E5844" stroke-width="1.3"/>
           <rect x="70" y="128" width="12" height="12" rx="2" fill="#EBF2EC" stroke="#3E5844" stroke-width="1"/>
           <rect x="118" y="128" width="12" height="12" rx="2" fill="#EBF2EC" stroke="#3E5844" stroke-width="1"/>
         </g>`
      : "";

    const neckAccMarkup = neckAcc === "acc_moon_scarf"
      ? `<g><path d="M70 108 Q100 123 130 108 Q127 121 100 126 Q73 121 70 108 Z" fill="#7E6B96" stroke="#2E243B" stroke-width="0.9"/><path d="M111 116 L123 136 L113 139 L104 120 Z" fill="#6D5A85"/><circle cx="100" cy="118" r="2.2" fill="#E6C280"/></g>`
      : neckAcc === "acc_ocean_bandana"
      ? `<g><path d="M72 109 Q100 120 128 109 L100 134 Z" fill="#2A6D77" stroke="#15383E" stroke-width="0.9"/><circle cx="100" cy="121" r="3" fill="#F7F3EC"/></g>`
      : neckAcc === "acc_star_charm"
      ? `<polygon points="100,118 102.2,123 107.5,123.3 103.4,126.7 104.8,131.8 100,128.8 95.2,131.8 96.6,126.7 92.5,123.3 97.8,123" fill="#E6C280" stroke="#8F6B28" stroke-width="0.8"/>`
      : "";

    const auraMarkup = auraAcc === "acc_fireflies"
      ? `<g class="pup-star"><circle cx="38" cy="64" r="3.4" fill="#F3D99B" opacity="0.9"/><circle cx="163" cy="54" r="2.8" fill="#E6C280" opacity="0.85"/><circle cx="158" cy="112" r="2.5" fill="#F3D99B" opacity="0.8"/></g>`
      : auraAcc === "acc_fishing_rod"
      ? `<g><path d="M133 140 Q158 95 178 46" fill="none" stroke="#8F6B28" stroke-width="2.6" stroke-linecap="round"/><line x1="178" y1="46" x2="178" y2="96" stroke="#9BC4CB" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="178" cy="100" r="4" fill="#C96B4B" stroke="#FFFDF8" stroke-width="1.1"/></g>`
      : "";

    const floatingStar = mood === "star" && !isSleeping
      ? `<g class="pup-star" transform="translate(150, 40)"><polygon points="0,-12 3,-3 12,0 3,3 0,12 -3,3 -12,0 -3,-3" fill="#E6C280"/></g>`
      : "";

    /* Painted Puppush, used only in the large hero slots (allowClip). The drawn Puppush stays when:
       - the sprite sheet has not loaded yet (it swaps in when it has), or
       - he is awake and wears a body garment (those are cut for the drawn torso).
       Asleep he is always the painted cat, and whatever he wears is put away until he wakes,
       the same as while he acts. Before 2026-12-21 a sleeping Puppush with any accessory fell
       back to the drawn cat, which made the old look return every night. */
    const wearsAnything = Boolean(headAcc || eyesAcc || neckAcc || bodyAcc || auraAcc);
    const clipBase = isSleeping ? "sleep" : "idle";
    const drawnForOutfit = !isSleeping && Boolean(bodyAcc) && !alwaysPainted;
    const clipReady = allowClip && !compact && !drawnForOutfit
      ? readySheet(stage, clipBase, true)
      : null;
    if (clipReady) {
      const needsOverlay = !isSleeping && (wearsAnything || Boolean(floatingStar));
      const overlay = needsOverlay
        ? clipOutfitOverlay(clipAnchors[stage], {
            head: headAccMarkup,
            eyes: eyesAccMarkup,
            neck: neckAccMarkup,
            fireflies: auraAcc === "acc_fireflies" ? auraMarkup : "",
            rod: auraAcc === "acc_fishing_rod" ? auraMarkup : "",
            star: floatingStar
          })
        : "";
      if (overlay !== null) {
        return `<div class="puppush-clip-wrap" data-stage="${stage}">
            <canvas class="puppush-clip-canvas" width="${clipFrame.w}" height="${clipFrame.h}" data-pup-stage="${stage}" data-pup-base="${clipBase}" role="img" aria-label="Puppush"></canvas>
            ${overlay}
          </div>`;
      }
    }

    /* Unique gradient IDs per SVG instance so Safari/WebKit NEVER renders see-through shapes */
    return `
      <svg viewBox="0 0 200 178" width="100%" height="100%" aria-label="Puppush">
        <defs>
          <radialGradient id="${uid}_halo" cx="50%" cy="55%" r="48%">
            <stop offset="0%" stop-color="#9B88B3" stop-opacity="0.22"/>
            <stop offset="55%" stop-color="#7D9A82" stop-opacity="0.10"/>
            <stop offset="100%" stop-color="#F7F3EC" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${uid}_fur" cx="46%" cy="34%" r="64%">
            <stop offset="0%" stop-color="#302521"/>
            <stop offset="46%" stop-color="#1A1616"/>
            <stop offset="100%" stop-color="#0D0C0E"/>
          </radialGradient>
          <radialGradient id="${uid}_mane" cx="50%" cy="38%" r="58%">
            <stop offset="0%" stop-color="#3B2D27"/>
            <stop offset="62%" stop-color="#1B1717"/>
            <stop offset="100%" stop-color="#100F11"/>
          </radialGradient>
        </defs>

        ${compact ? "" : `<circle cx="100" cy="96" r="78" fill="url(#${uid}_halo)"/>`}
        <ellipse cx="100" cy="158" rx="${isKitten ? 42 : 55}" ry="9" fill="rgba(17,16,18,0.16)"/>
        ${auraMarkup}
        ${floatingStar}

        <g transform="${wholeScale}">
          <g class="pup-tail">
            <path d="${tailPath}" fill="url(#${uid}_fur)" stroke="#080709" stroke-width="1.5"/>
            <path d="M148 92 Q158 96 154 109" fill="none" stroke="#362A24" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
          </g>

          <g class="pup-torso">
            <path d="M58 147 C50 121, 62 96, 100 96 C138 96, 150 121, 142 147 C136 156, 64 156, 58 147 Z"
                  fill="url(#${uid}_fur)" stroke="#080709" stroke-width="1.5"/>
            <path d="M70 105 L76 118 L83 115 L91 129 L100 125 L109 129 L117 115 L124 118 L130 105 Q114 113 100 113 Q86 113 70 105 Z"
                  fill="url(#${uid}_mane)" stroke="#0B0A0C" stroke-width="0.9"/>
            <circle cx="100" cy="117" r="4.8" fill="none" stroke="#D6D9DE" stroke-width="1.9"/>
            <ellipse cx="100" cy="124.8" rx="3.2" ry="4.2" fill="#2C4A6E" stroke="#D6D9DE" stroke-width="0.8"/>
            ${bodyAccMarkup}${neckAccMarkup}
          </g>

          <g class="pup-paws">
            <ellipse class="pup-paw-l" cx="81" cy="150" rx="12.5" ry="7" fill="#131113" stroke="#080709" stroke-width="1.2"/>
            <ellipse class="pup-paw-r" cx="119" cy="150" rx="12.5" ry="7" fill="#131113" stroke="#080709" stroke-width="1.2"/>
          </g>

          <g class="pup-head">
          <g class="pup-ear-l">
            <path d="M63 72 L58 37 Q60 33 66 37 L88 53 Z" fill="#111012" stroke="#080709" stroke-width="1.4"/>
            <path d="M66 65 L63 44 L80 55 Z" fill="#3D2E2C" opacity="0.65"/>
            <path d="M59 38 L54 33 M61 42 L55 41" stroke="#2E2420" stroke-width="1.3" stroke-linecap="round"/>
          </g>
          <g class="pup-ear-r">
            <path d="M137 72 L142 37 Q140 33 134 37 L112 53 Z" fill="#111012" stroke="#080709" stroke-width="1.4"/>
            <path d="M134 65 L137 44 L120 55 Z" fill="#3D2E2C" opacity="0.65"/>
            <path d="M141 38 L146 33 M139 42 L145 41" stroke="#2E2420" stroke-width="1.3" stroke-linecap="round"/>
          </g>

          <path d="M56 85 C54 62, 74 50, 100 50 C126 50, 146 62, 144 85 C148 97, 132 112, 100 112 C68 112, 52 97, 56 85 Z"
                fill="url(#${uid}_fur)" stroke="#080709" stroke-width="1.5"/>
          <path d="M57 88 L50 91 L58 95 M143 88 L150 91 L142 95" fill="none" stroke="#1A1616" stroke-width="2.4" stroke-linecap="round"/>

          ${eyesMarkup}

          <path d="M95.5 93.5 Q100 91.5 104.5 93.5 L100 98 Z" fill="#4A3836"/>
          <path d="M93 101 Q96.8 103.5 100 100.2 Q103.2 103.5 107 101" fill="none" stroke="#6B5956" stroke-width="1.5" stroke-linecap="round"/>

          ${compact ? "" : `
          <g stroke="#B8AFA8" stroke-width="1" opacity="0.55" stroke-linecap="round">
            <line x1="68" y1="92" x2="42" y2="89"/><line x1="68" y1="96" x2="41" y2="99"/>
            <line x1="132" y1="92" x2="158" y2="89"/><line x1="132" y1="96" x2="159" y2="99"/>
          </g>`}
          ${eyesAccMarkup}${headAccMarkup}
          </g>
        </g>
      </svg>`;
  }

  function triggerAnimation(el, type = "cycle") {
    if (!el) return;
    /* The painted Puppush moves with real clips, never with CSS transforms */
    if (el.querySelector && el.querySelector("canvas.puppush-clip-canvas")) {
      playAction(el);
      return "clip";
    }
    const stage = window.KalaState ? window.KalaState.getPuppushStage().id : "kitten";
    const chosen = type === "cycle" ? ANIM_CYCLE[(cycleIdx++) % ANIM_CYCLE.length] : type;
    const clsList = ["pup-anim-kitten-hop", "pup-anim-grown-hop", "pup-anim-tilt", "pup-anim-stretch", "pup-anim-wiggle", "pup-anim-bat", "pup-anim-knead"];
    el.classList.remove(...clsList);
    void el.offsetWidth;

    if (chosen === "hop") el.classList.add(stage === "kitten" ? "pup-anim-kitten-hop" : "pup-anim-grown-hop");
    else if (chosen === "tilt") el.classList.add("pup-anim-tilt");
    else if (chosen === "stretch") el.classList.add("pup-anim-stretch");
    else if (chosen === "wiggle") el.classList.add("pup-anim-wiggle");
    else if (chosen === "bat") el.classList.add("pup-anim-bat");
    else if (chosen === "knead") el.classList.add("pup-anim-knead");
    return chosen;
  }

  return { getScheduleState, renderSVG, triggerAnimation, playAction, queueAction };
})();

/* Tiny Roaming Puppush Companion — Solid Jet-Black + Multi-Animation Reactions */
window.PuppushRoamer = (() => {
  let x = 24, targetX = 24, facing = 1;
  let spriteEl = null, railEl = null;

  function init() {
    railEl = document.getElementById("roamer-rail");
    spriteEl = document.getElementById("roamer-sprite");
    if (!railEl || !spriteEl) return;

    renderSprite();
    spriteEl.addEventListener("click", () => {
      window.KalaAudio.purr();
      const sched = window.PuppushRig.getScheduleState();
      if (!sched.sleeping) window.PuppushRig.triggerAnimation(spriteEl, "cycle");
      window.KalaUI?.showToast(sched.sleeping ? "Puppush purrs softly in his sleep" : "Puppush does a happy little wiggle beside you");
    });

    window.addEventListener("kala:ritual-complete", () => {
      if (!spriteEl || railEl.hidden) return;
      if (!window.PuppushRig.getScheduleState().sleeping) {
        window.PuppushRig.triggerAnimation(spriteEl, "cycle");
      }
    });

    setInterval(pickNextSpot, 12000);
    setInterval(renderSprite, 60000);
    loop();
  }

  function renderSprite() {
    if (!spriteEl) return;
    const eq = window.KalaState.get().economy.equippedPuppush;
    spriteEl.innerHTML = window.PuppushRig.renderSVG({ equipped: eq, compact: true, respectSchedule: true });
  }

  function setTab(tabId) {
    const enabled = window.KalaState.get().settings.roamingPuppush;
    const show = enabled && (tabId === "move" || tabId === "nourish" || tabId === "sanctuary");
    if (railEl) railEl.hidden = !show;
    if (show) renderSprite();
  }

  function pickNextSpot() {
    if (!railEl || railEl.hidden) return;
    if (window.PuppushRig.getScheduleState().sleeping) return;
    const maxW = Math.max(80, railEl.clientWidth - 68);
    targetX = 14 + Math.random() * maxW;
    facing = targetX >= x ? 1 : -1;
  }

  function loop() {
    if (spriteEl && railEl && !railEl.hidden) {
      if (window.PuppushRig.getScheduleState().sleeping) {
        spriteEl.style.transform = `translate3d(${x.toFixed(1)}px, 2px, 0) scaleX(${facing})`;
      } else {
        const dx = targetX - x;
        if (Math.abs(dx) > 0.8) {
          x += dx * 0.018;
          const stage = window.KalaState.getPuppushStage().id;
          const bob = Math.sin(Date.now() * (stage === "kitten" ? 0.016 : 0.011)) * (stage === "kitten" ? 3.2 : 1.8);
          spriteEl.style.transform = `translate3d(${x.toFixed(1)}px, ${bob.toFixed(1)}px, 0) scaleX(${facing})`;
        } else {
          spriteEl.style.transform = `translate3d(${x.toFixed(1)}px, 0px, 0) scaleX(${facing})`;
        }
      }
    }
    requestAnimationFrame(loop);
  }

  return { init, setTab, renderSprite };
})();
