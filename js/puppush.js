/* ==========================================================================
   Kala — 60fps True Jet-Black Puppush Rig, Tiny Roaming Avatar & Soft Audio
   Strict Likeness: Jet-black coat (#111012), warm espresso highlights (#2E2420),
   big wide round glossy golden-rimmed awake eyes, silver ring + dark-blue tag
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
    osc.frequency.setValueAtTime(62, now);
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
  /* Generates a layered, 60fps true jet-black fluffy Puppush SVG with live accessories */
  function renderSVG(opts = {}) {
    const {
      mood = "awake", // "awake" | "sleep" | "happy" | "star" | "knead"
      equipped = { head: null, neck: null, aura: null },
      compact = false
    } = opts;

    const showOpenEyes = mood === "awake" || mood === "star";
    const headAcc = equipped?.head;
    const neckAcc = equipped?.neck;
    const auraAcc = equipped?.aura;

    const eyesMarkup = showOpenEyes
      ? `<g class="pup-eyes-open">
           <!-- Big, wide, round cute golden-rimmed eyes matching Puppush's real photos -->
           <circle cx="83" cy="84" r="11.5" fill="#E0A948"/>
           <circle cx="83" cy="84" r="8.6" fill="#0B0A0C"/>
           <circle cx="86.5" cy="80.5" r="2.7" fill="#FFFDF8"/>
           <circle cx="79.5" cy="87.2" r="1.2" fill="#FFFDF8" opacity="0.8"/>

           <circle cx="117" cy="84" r="11.5" fill="#E0A948"/>
           <circle cx="117" cy="84" r="8.6" fill="#0B0A0C"/>
           <circle cx="120.5" cy="80.5" r="2.7" fill="#FFFDF8"/>
           <circle cx="113.5" cy="87.2" r="1.2" fill="#FFFDF8" opacity="0.8"/>
         </g>`
      : `<g class="pup-eyes-closed">
           <path d="M74 85 Q83 92 92 85" fill="none" stroke="#E0A948" stroke-width="2.4" stroke-linecap="round"/>
           <path d="M108 85 Q117 92 126 85" fill="none" stroke="#E0A948" stroke-width="2.4" stroke-linecap="round"/>
         </g>`;

    const headAccMarkup = headAcc === "acc_violet_crown"
      ? `<g transform="translate(100, 50)">
           <path d="M-24 6 Q0 -4 24 6" fill="none" stroke="#7D9A82" stroke-width="3" stroke-linecap="round"/>
           <circle cx="-16" cy="3" r="5" fill="#9B82BC"/><circle cx="-16" cy="3" r="1.7" fill="#F3D99B"/>
           <circle cx="-5" cy="-1" r="5.6" fill="#B59ED4"/><circle cx="-5" cy="-1" r="1.8" fill="#F3D99B"/>
           <circle cx="6" cy="-1" r="5.5" fill="#8C73AE"/><circle cx="6" cy="-1" r="1.8" fill="#F3D99B"/>
           <circle cx="16" cy="3" r="4.8" fill="#A996C2"/><circle cx="16" cy="3" r="1.6" fill="#F3D99B"/>
         </g>`
      : headAcc === "acc_astro_hat"
      ? `<g transform="translate(100, 44)">
           <ellipse cx="0" cy="11" rx="26" ry="6" fill="#3B3154" stroke="#E6C280" stroke-width="1.2"/>
           <path d="M-16 10 L-2 -20 Q2 -23 5 -18 L16 10 Z" fill="#493C66" stroke="#E6C280" stroke-width="1.2"/>
           <circle cx="-2" cy="-5" r="2" fill="#E6C280"/>
           <circle cx="6" cy="2" r="1.4" fill="#FFFDF8"/>
         </g>`
      : "";

    const neckAccMarkup = neckAcc === "acc_moon_scarf"
      ? `<g>
           <path d="M72 108 Q100 122 128 108 Q125 120 100 125 Q75 120 72 108 Z" fill="#7E6B96"/>
           <path d="M110 116 L122 135 L112 138 L103 120 Z" fill="#6D5A85"/>
           <circle cx="100" cy="118" r="2.2" fill="#E6C280"/>
         </g>`
      : neckAcc === "acc_ocean_bandana"
      ? `<g>
           <path d="M74 109 Q100 119 126 109 L100 133 Z" fill="#2A6D77"/>
           <circle cx="100" cy="121" r="3" fill="#F7F3EC"/>
         </g>`
      : neckAcc === "acc_star_charm"
      ? `<polygon points="100,118 102.2,123 107.5,123.3 103.4,126.7 104.8,131.8 100,128.8 95.2,131.8 96.6,126.7 92.5,123.3 97.8,123" fill="#E6C280" stroke="#8F6B28" stroke-width="0.7"/>`
      : "";

    const auraMarkup = auraAcc === "acc_fireflies"
      ? `<g class="pup-star">
           <circle cx="40" cy="64" r="3.4" fill="#F3D99B" opacity="0.9"/>
           <circle cx="162" cy="54" r="2.8" fill="#E6C280" opacity="0.85"/>
           <circle cx="156" cy="112" r="2.5" fill="#F3D99B" opacity="0.8"/>
         </g>`
      : "";

    const floatingStar = mood === "star"
      ? `<g class="pup-star" transform="translate(148, 42)">
           <polygon points="0,-12 3,-3 12,0 3,3 0,12 -3,3 -12,0 -3,-3" fill="#E6C280"/>
         </g>`
      : "";

    return `
      <svg viewBox="0 0 200 175" width="100%" height="100%" aria-label="Puppush">
        <defs>
          <radialGradient id="pupFurGrad" cx="48%" cy="38%" r="60%">
            <stop offset="0%" stop-color="#2E2420"/>
            <stop offset="48%" stop-color="#191616"/>
            <stop offset="100%" stop-color="#0E0D0F"/>
          </radialGradient>
          <radialGradient id="pupRuffGrad" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#352924"/>
            <stop offset="65%" stop-color="#1A1717"/>
            <stop offset="100%" stop-color="#111012"/>
          </radialGradient>
        </defs>

        <!-- Soft ground shadow -->
        <ellipse cx="100" cy="156" rx="52" ry="9" fill="rgba(17,16,18,0.14)"/>

        ${auraMarkup}
        ${floatingStar}

        <!-- Fluffy plume tail -->
        <g class="pup-tail">
          <path d="M130 132 C164 132, 178 102, 162 84 C153 74, 142 82, 146 95 C150 107, 140 118, 128 119 Z"
                fill="url(#pupFurGrad)" stroke="#0B0A0C" stroke-width="1.2"/>
        </g>

        <!-- Breathing fluffy body -->
        <g class="pup-torso">
          <path d="M62 146 C55 122, 65 98, 100 98 C135 98, 145 122, 138 146 C133 155, 67 155, 62 146 Z"
                fill="url(#pupFurGrad)"/>
          <!-- Fluffy espresso-black chest ruff -->
          <path d="M74 106 Q84 126 100 128 Q116 126 126 106 Q113 114 100 115 Q87 114 74 106 Z"
                fill="url(#pupRuffGrad)"/>
          <!-- Signature silver collar ring & tiny dark-blue tag -->
          <circle cx="100" cy="117" r="4.6" fill="none" stroke="#D6D9DE" stroke-width="1.8"/>
          <ellipse cx="100" cy="124.5" rx="3" ry="4" fill="#2C4A6E" stroke="#D6D9DE" stroke-width="0.7"/>
          ${neckAccMarkup}
        </g>

        <!-- Paws -->
        <g class="pup-paws">
          <ellipse cx="83" cy="149" rx="11" ry="6.5" fill="#141214"/>
          <ellipse cx="117" cy="149" rx="11" ry="6.5" fill="#141214"/>
        </g>

        <!-- Head + Fluffy Cheeks + Tufted Ears -->
        <g class="pup-head">
          <!-- Left ear with wispy tuft -->
          <g class="pup-ear-l">
            <path d="M65 73 L61 40 Q62 36 67 39 L88 55 Z" fill="#111012"/>
            <path d="M67 66 L65 46 L81 56 Z" fill="#3D2E2C" opacity="0.7"/>
            <path d="M61 40 L57 35 M63 42 L58 41" stroke="#2E2420" stroke-width="1.2" stroke-linecap="round"/>
          </g>
          <!-- Right ear with wispy tuft -->
          <g class="pup-ear-r">
            <path d="M135 73 L139 40 Q138 36 133 39 L112 55 Z" fill="#111012"/>
            <path d="M133 66 L135 46 L119 56 Z" fill="#3D2E2C" opacity="0.7"/>
            <path d="M139 40 L143 35 M137 42 L142 41" stroke="#2E2420" stroke-width="1.2" stroke-linecap="round"/>
          </g>

          <!-- Fluffy round face silhouette -->
          <path d="M60 84 C58 63, 76 52, 100 52 C124 52, 142 63, 140 84 C143 96, 128 111, 100 111 C72 111, 57 96, 60 84 Z"
                fill="url(#pupFurGrad)"/>

          ${eyesMarkup}

          <!-- Little nose & sweet smile -->
          <path d="M96.5 94.5 Q100 92.5 103.5 94.5 L100 98 Z" fill="#4E3B39"/>
          <path d="M94 100.5 Q97 103 100 100 Q103 103 106 100.5" fill="none" stroke="#6B5956" stroke-width="1.4" stroke-linecap="round"/>

          <!-- Fine whiskers -->
          ${compact ? "" : `
          <g stroke="#B8AFA8" stroke-width="0.9" opacity="0.55" stroke-linecap="round">
            <line x1="69" y1="92" x2="45" y2="89"/>
            <line x1="69" y1="96" x2="44" y2="98"/>
            <line x1="131" y1="92" x2="155" y2="89"/>
            <line x1="131" y1="96" x2="156" y2="98"/>
          </g>`}

          ${headAccMarkup}
        </g>
      </svg>`;
  }

  function triggerAnimation(el, type = "hop") {
    if (!el) return;
    el.classList.remove("pup-anim-hop", "pup-anim-stretch", "pup-anim-knead");
    void el.offsetWidth;
    if (type === "stretch") el.classList.add("pup-anim-stretch");
    else if (type === "knead") el.classList.add("pup-anim-knead");
    else el.classList.add("pup-anim-hop");
  }

  return { renderSVG, triggerAnimation };
})();

/* ==========================================================================
   Tiny Roaming Puppush Companion (~50px unobtrusive avatar on Move/Nourish/Sanctuary)
   ========================================================================== */
window.PuppushRoamer = (() => {
  let x = 24;
  let targetX = 24;
  let facing = 1;
  let spriteEl = null;
  let railEl = null;
  let rafId = null;
  let activeTab = "today";

  function init() {
    railEl = document.getElementById("roamer-rail");
    spriteEl = document.getElementById("roamer-sprite");
    if (!railEl || !spriteEl) return;

    renderSprite("awake");
    spriteEl.addEventListener("click", () => {
      window.KalaAudio.purr();
      window.PuppushRig.triggerAnimation(spriteEl, "hop");
      window.KalaUI?.showToast("Puppush purrs softly beside you ✨");
    });

    window.addEventListener("kala:ritual-complete", () => {
      if (!spriteEl || railEl.hidden) return;
      window.PuppushRig.triggerAnimation(spriteEl, "hop");
    });

    setInterval(pickNextSpot, 14000);
    loop();
  }

  function renderSprite(mood = "awake") {
    if (!spriteEl) return;
    const eq = window.KalaState.get().economy.equippedPuppush;
    spriteEl.innerHTML = window.PuppushRig.renderSVG({ mood, equipped: eq, compact: true });
  }

  function setTab(tabId) {
    activeTab = tabId;
    const enabled = window.KalaState.get().settings.roamingPuppush;
    // Show tiny roamer on Move, Nourish, Sanctuary, Nest (hide on Today & Garden where Hero Puppush lives)
    const show = enabled && (tabId === "move" || tabId === "nourish" || tabId === "sanctuary");
    if (railEl) railEl.hidden = !show;
    if (show) renderSprite("awake");
  }

  function pickNextSpot() {
    if (!railEl || railEl.hidden) return;
    const maxW = Math.max(80, railEl.clientWidth - 68);
    targetX = 14 + Math.random() * maxW;
    facing = targetX >= x ? 1 : -1;
  }

  function loop() {
    if (spriteEl && railEl && !railEl.hidden) {
      const dx = targetX - x;
      if (Math.abs(dx) > 0.8) {
        x += dx * 0.018;
        const bob = Math.sin(Date.now() * 0.012) * 2.2;
        spriteEl.style.transform = `translate3d(${x.toFixed(1)}px, ${bob.toFixed(1)}px, 0) scaleX(${facing})`;
      } else {
        spriteEl.style.transform = `translate3d(${x.toFixed(1)}px, 0px, 0) scaleX(${facing})`;
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  return { init, setTab, renderSprite };
})();
