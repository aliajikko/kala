/* ==========================================================================
   Kala — Curated Content & 6-Phase Lifecycle Manifest
   Hard Guardrails: Halal-Friendly · Zero Clinical Labels · Zero Guilt
   ========================================================================== */

window.KALA_CONTENT = {
  phases: [
    {
      id: "p1_early_mid",
      label: "Early & Mid Pregnancy",
      short: "Growing Gently",
      moonIcon: "🌒",
      summary: "Gentle walking, shoulder-opening bands, cozy nourishment, and tiny 10-minute home steps.",
      gymNote: "Tagging along on Sun / Tue / Thu counts even if it's just a 15-minute incline walk and stretching."
    },
    {
      id: "p2_late",
      label: "Late Pregnancy",
      short: "Preparing to Meet",
      moonIcon: "🌔",
      summary: "Birth ball hip circles, pelvic floor release breathing, ocean floats, and deep rest.",
      gymNote: "Keep movement gentle and pass the talk test — walking and upper-back band openers feel great now."
    },
    {
      id: "p3_fourth_tri",
      label: "Fourth Trimester (0–6 Weeks)",
      short: "Heal & Hydrate",
      moonIcon: "🌕",
      summary: "Zero gym pressure. Water at every feed, one-handed meals, gentle rest, and soft mood check-ins.",
      gymNote: "Rest is your only workout right now. Avoid ocean swimming until bleeding stops and you've healed."
    },
    {
      id: "p4_rebuild",
      label: "Gentle Rebuild (6 Wks – 6 Mos)",
      short: "Soft Rebuild",
      moonIcon: "🌖",
      summary: "Post-checkup gradual walks, upper-back bands for feeding posture, ocean swims, and 'Still Me' sparks.",
      gymNote: "Once your doctor clears you at the 6-week check, ease back into Sun / Tue / Thu walks and light bands."
    },
    {
      id: "p5_strength",
      label: "Strength & Rhythm (6–12 Mos)",
      short: "Finding Rhythm",
      moonIcon: "🌗",
      summary: "Progressive resistance bands, pelvic floor strength, joyful family meals, and creative breathing room.",
      gymNote: "Your strength is coming back steadily — Sun / Tue / Thu sessions and bands build lasting energy."
    },
    {
      id: "p6_toddler",
      label: "Early Toddlerhood (12–18 Mos)",
      short: "Walking Together",
      moonIcon: "🌘",
      summary: "Playful movement, kitchen dancing, replenishing iron & protein, and repair over perfection.",
      gymNote: "Chasing a little explorer takes real stamina — keep your shoulder bands, walks, and swims joyful."
    }
  ],

  /* Movement Rituals adapted by phase */
  moveRituals: [
    {
      id: "gym_together",
      title: "Sun / Tue / Thu Gym with You",
      duration: "15–30 min",
      coins: 25,
      tag: "Together",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      requiresSixWeekClear: true,
      why: "Showing up together takes away the friction of starting. Regular moderate sessions support pelvic floor health, energy, and deeper sleep.",
      steps: [
        "10–15 min gentle treadmill walk (pass the talk test)",
        "2 easy sets of resistance band rows or pull-aparts",
        "2 minutes of slow shoulder rolls and calf stretches"
      ]
    },
    {
      id: "walk_5m",
      title: "5-Min Post-Meal or Sunset Walk",
      duration: "5–10 min",
      coins: 15,
      tag: "Couch-to-Steps",
      phases: ["p1_early_mid", "p2_late", "p3_fourth_tri", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "Even a 5-minute walk after eating helps smooth blood sugar dips, lifts heavy afternoon fatigue, and keeps your hips mobile.",
      steps: [
        "Step outside or stroll gently indoors for just 5 minutes",
        "Let your arms swing loosely to unwind your upper back",
        "Pause for one deep ocean-air breath before coming back"
      ]
    },
    {
      id: "band_shoulders",
      title: "Resistance Band Shoulder & Posture Opener",
      duration: "5–8 min",
      coins: 15,
      tag: "Upper Back",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "Unwinds rounded couch shoulders, eases upper-back tension, and builds the exact shoulder strength you'll love for holding and feeding your baby.",
      steps: [
        "10 slow band pull-aparts with relaxed shoulders",
        "10 seated resistance band rows (squeeze shoulder blades softly)",
        "30-second gentle doorway chest opener + slow neck circles"
      ]
    },
    {
      id: "pelvic_flow",
      title: "Pelvic Floor & Hip Mobility Flow",
      duration: "6–10 min",
      coins: 15,
      tag: "Mobility",
      phases: ["p1_early_mid", "p2_late", "p3_fourth_tri", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "Pairing gentle pelvic floor lifts with a full, soft exhale release prepares your body for an easier birth and smoother recovery.",
      steps: [
        "5 slow 360° rib breaths (expand ribs on inhale, soften on exhale)",
        "6 gentle cat-cow spine waves on hands and knees (or seated)",
        "Seated butterfly hip opener — let knees drop softly and release"
      ]
    },
    {
      id: "ocean_swim",
      title: "Ocean Swim Reset",
      duration: "10–20 min",
      coins: 25,
      tag: "Saltwater",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      requiresSixWeekClear: true,
      why: "Floating in the ocean gives weightless relief to tired joints and backs while instantly calming your nervous system.",
      steps: [
        "Float gently or swim at an easy, unhurried pace",
        "Notice the water temperature and let your shoulders drop",
        "Hydrate with a tall glass of water afterward"
      ]
    },
    {
      id: "kitchen_dance",
      title: "1-Song Kitchen Dance",
      duration: "3–4 min",
      coins: 15,
      tag: "Pure Joy",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "One favorite song gets blood flowing, loosens tight hips, and gives an instant mood lift with zero perfectionism.",
      steps: [
        "Put on one song you genuinely love",
        "Sway your hips, roll your shoulders, move however feels good",
        "Stop after one song — or keep going if the vibe hits"
      ]
    },
    {
      id: "birth_ball",
      title: "Birth Ball Hip Circles & Release",
      duration: "8 min",
      coins: 15,
      tag: "Trimester 3",
      phases: ["p2_late"],
      why: "Gentle figure-eights on a birth ball ease lower-back pressure and help encourage baby into a comfortable position.",
      steps: [
        "10 slow pelvic tilts forward and back",
        "10 wide hip circles in each direction",
        "Rest forward over the ball for 5 deep back-rib breaths"
      ]
    }
  ],

  /* Maldives / Halal-Friendly Nourish & Kitchen Cards */
  nourishCards: [
    {
      id: "choline_eggs",
      title: "Eggs for Baby's Brain (Choline)",
      coins: 15,
      tag: "Brain Fuel",
      why: "Eggs are one of the easiest, richest natural sources of choline for baby's developing brain — soft-scrambled, boiled, or on warm toast."
    },
    {
      id: "dha_fish",
      title: "Ocean DHA (Local Fish or Sardines)",
      coins: 15,
      tag: "Omega-3",
      why: "Fatty fish like sardines, salmon, or fresh local reef fish supply DHA for baby's brain and steady maternal mood."
    },
    {
      id: "veggies_first",
      title: "Veggies First + Steady Energy",
      coins: 15,
      tag: "Smooth Energy",
      why: "Starting a meal with a handful of greens, cucumber, or avocado slows glucose spikes so you avoid that heavy post-meal crash."
    },
    {
      id: "cozy_kitchen",
      title: "Make Something Good in the Kitchen",
      coins: 15,
      tag: "Cozy Meal",
      why: "Enjoying food matters! Try grilled chicken & avocado wraps, spiced lentil soup, beef & veggie rice bowls, or yogurt with fruit and honey."
    },
    {
      id: "electrolytes",
      title: "Hydration + Pinch of Electrolytes",
      coins: 10,
      tag: "Hydration",
      why: "Even mild dehydration deepens fatigue and headaches. Add lemon and a tiny pinch of sea salt or coconut water for steady hydration."
    }
  ],

  /* Gabor Mate-inspired Self-Compassion Deck (Zero clinical labels) */
  compassionCards: [
    {
      quote: "You do not have to earn your rest. Growing a whole human is full-time work.",
      prompt: "Drop your shoulders away from your ears and unclench your jaw."
    },
    {
      quote: "Imperfect brushstrokes still make a painting. A 5-minute walk still counts.",
      prompt: "What is the tiniest version of today that would feel gentle?"
    },
    {
      quote: "Big feelings are weather passing through the sky — they are not who you are.",
      prompt: "Place one warm hand on your chest and take one slow exhale."
    },
    {
      quote: "You don't need to be perfect to be a wonderful mother. Presence and warmth matter most.",
      prompt: "Notice one small moment today where you were kind to yourself."
    },
    {
      quote: "When starting feels heavy, shrink the step until it feels almost laughably small.",
      prompt: "Just stand up, drink one sip of water, and let that be enough."
    },
    {
      quote: "Your sensitivity is a deep strength — it's why you love, create, and feel so richly.",
      prompt: "Give yourself permission to step away from noisy feeds for 10 minutes."
    },
    {
      quote: "Repair matters far more than perfection. Every new hour is a gentle reset.",
      prompt: "Let go of anything unfinished from earlier today."
    }
  ],

  /* Fill Your Cup Roulette Micro-Joys */
  cupJoys: [
    "Step outside for 2 minutes and watch the sunset colours shift.",
    "Sketch one messy, zero-pressure doodle in Kala's Sketch Pad.",
    "Put on a cozy anime episode with a warm cup of herbal tea.",
    "Touch a real plant leaf or water one of your favorite plants.",
    "Play one favorite song and sway in the living room.",
    "Close your eyes and imagine Puppush curled up purring on your lap.",
    "Eat a favorite snack slowly — no phone scrolling, just taste it."
  ],

  /* Our Nest — Specific Home Plan Before 15 June 2027 (Zero financial numbers) */
  defaultNestSteps: [
    { id: "n_studio_1", zone: "The Studio", window: "Dec – Jan", text: "Clear one small corner or single shelf in the Studio (10 min)", together: false, done: false },
    { id: "n_studio_2", zone: "The Studio", window: "Dec – Jan", text: "Decide together how to arrange the shared hobby space in the Studio", together: true, done: false },
    { id: "n_hobby_1", zone: "Hobby Room → Nursery", window: "Jan – Feb", text: "Box one category of hobby items to move into the Studio (10 min)", together: false, done: false },
    { id: "n_hobby_2", zone: "Hobby Room → Nursery", window: "Jan – Feb", text: "Confirm Hobby Room layout for nursery, baby storage & helper flexibility", together: true, done: false },
    { id: "n_cup_1", zone: "Cupboards & Storage", window: "Feb – Mar", text: "Measure wall spaces for the new cupboards", together: true, done: false },
    { id: "n_cup_2", zone: "Cupboards & Storage", window: "Feb – Mar", text: "Pick our favorite cupboard styles & storage layout", together: true, done: false },
    { id: "n_cup_3", zone: "Cupboards & Storage", window: "Mar – Apr", text: "Order and set up the new cupboards", together: true, done: false },
    { id: "n_bed_1", zone: "Bedroom (Co-Sleeping)", window: "Apr – May", text: "Clear and organize the bedside area for safe, cozy co-sleeping", together: true, done: false },
    { id: "n_bed_2", zone: "Bedroom (Co-Sleeping)", window: "May", text: "Wash and fold baby's first soft outfits into the new cupboard", together: false, done: false }
  ],

  /* Puppush Boutique & Special Garden Gates Catalog */
  boutiqueItems: [
    { id: "acc_violet_crown", slot: "head", category: "puppush", name: "Violet Flower Crown", price: 30, icon: "🌸", desc: "Wild violets tucked between Puppush's ear tufts." },
    { id: "acc_star_charm", slot: "neck", category: "puppush", name: "Golden Star Charm", price: 35, icon: "⭐", desc: "A gleaming gold star beside his silver ring." },
    { id: "acc_moon_scarf", slot: "neck", category: "puppush", name: "Crescent Moon Scarf", price: 45, icon: "🧣", desc: "Soft dusky-violet knit scarf with tiny moons." },
    { id: "acc_ocean_bandana", slot: "neck", category: "puppush", name: "Ocean-Shell Bandana", price: 50, icon: "🐚", desc: "Sea-teal linen bandana with a delicate shell." },
    { id: "acc_astro_hat", slot: "head", category: "puppush", name: "Starlight Hat", price: 75, icon: "🎩", desc: "Ethereal twilight velvet hat with tiny stars." },
    { id: "acc_fireflies", slot: "aura", category: "puppush", name: "Companion Fireflies", price: 90, icon: "✨", desc: "Three warm golden fireflies orbiting Puppush." },
    { id: "gar_ferns", slot: "decor", category: "garden", name: "Monstera & Ferns", price: 40, icon: "🌿", desc: "Lush island greenery framing Puppush's nook." },
    { id: "gar_lanterns", slot: "lights", category: "garden", name: "Hanging Paper Lanterns", price: 60, icon: "🏮", desc: "Warm glowing dusk lanterns swaying softly." },
    { id: "gar_cushion", slot: "decor", category: "garden", name: "Sage Biscuit Cushion", price: 70, icon: "🛋️", desc: "Plush sage pillow for cozy biscuit-kneading." },
    { id: "gar_moon_gate", slot: "gate", category: "garden", name: "Moon Arch Gate", price: 120, icon: "🌙", desc: "Ornate wrought-iron botanical twilight archway." },
    { id: "gar_lotus_pool", slot: "decor", category: "garden", name: "Lotus Tide Pool", price: 150, icon: "🪷", desc: "Shimmering moonlit water with floating lotuses." },
    { id: "gar_nika_tree", slot: "gate", category: "garden", name: "Nika Banyan Alcove", price: 200, icon: "🌳", desc: "Grand Maldivian banyan canopy draped in starlight." }
  ],

  /* Hook for Ali's personal Notes from Husband — ready to populate anytime! */
  husbandNotes: [
    {
      id: "note_sample_1",
      tag: "anytime",
      text: "Puppush brought you a tiny reminder: you are deeply loved, and you don't have to do everything today."
    },
    {
      id: "note_sample_2",
      tag: "low_tide",
      text: "Rest without guilt, my love. You are doing the biggest job in the world right now."
    }
  ]
};
