/* ==========================================================================
   Kala v2 — Curated Content, Guided Home Exercise Coach & Custom Boutique SVGs
   100% Addressed to Her · Halal-Friendly · Zero Clinical Labels · Zero Emojis
   ========================================================================== */

window.KALA_CONTENT = {
  growthStages: [
    { id: "kitten", label: "Baby Kitten Puppush", minXp: 0, nextXp: 900, note: "Tiny, bouncy, and curious — every small rhythm helps him grow!" },
    { id: "toddler", label: "Toddler Kitten Puppush", minXp: 900, nextXp: 2400, note: "Fluffy cheeks and playful pounces — he's growing right alongside your baby." },
    { id: "teen", label: "Teen Cat Puppush", minXp: 2400, nextXp: 4500, note: "His sturdy chest mane and long plume tail are filling out!" },
    { id: "adult", label: "Adult Male Puppush", minXp: 4500, nextXp: 4500, note: "Full-grown, plush, and watching over you and your Moonlight Garden." }
  ],

  phases: [
    {
      id: "p1_early_mid",
      label: "Early & Mid Pregnancy",
      short: "Growing Gently",
      summary: "Gentle walking, shoulder-opening bands, cozy nourishment, and tiny 10-minute home steps.",
      gymNote: "Tagging along to the gym together on Sun / Tue / Thu counts even if it's just a 15-minute incline walk and gentle band rows."
    },
    {
      id: "p2_late",
      label: "Late Pregnancy",
      short: "Preparing to Meet",
      summary: "Birth ball hip circles, pelvic floor release breathing, ocean floats, and deep rest.",
      gymNote: "Keep movement gentle and pass the talk test — slow walks and upper-back band openers feel great right now."
    },
    {
      id: "p3_fourth_tri",
      label: "Fourth Trimester (0–6 Weeks)",
      short: "Heal & Hydrate",
      summary: "Zero gym pressure. Water at every feed, one-handed meals, gentle rest, and soft mood check-ins.",
      gymNote: "Rest is your only workout right now. Wait until bleeding stops and you've fully healed before ocean swimming."
    },
    {
      id: "p4_rebuild",
      label: "Gentle Rebuild (6 Wks – 6 Mos)",
      short: "Soft Rebuild",
      summary: "Post-checkup gradual walks, upper-back bands for feeding posture, ocean swims, and 'Still Me' sparks.",
      gymNote: "Once your doctor clears you at your 6-week check-up, ease back into Sun / Tue / Thu walks and light bands together."
    },
    {
      id: "p5_strength",
      label: "Strength & Rhythm (6–12 Mos)",
      short: "Finding Rhythm",
      summary: "Progressive resistance bands, pelvic floor strength, joyful family meals, and creative breathing room.",
      gymNote: "Your strength is coming back steadily — Sun / Tue / Thu sessions and shoulder bands build lasting energy."
    },
    {
      id: "p6_toddler",
      label: "Early Toddlerhood (12–18 Mos)",
      short: "Walking Together",
      summary: "Playful movement, kitchen dancing, replenishing iron & protein, and repair over perfection.",
      gymNote: "Chasing a little explorer takes real stamina — keep your shoulder bands, walks, and ocean swims joyful."
    }
  ],

  /* Guided Home & Gym Routines — With Pose Examples, Hold Times & Form Cues */
  moveRituals: [
    {
      id: "band_shoulders",
      title: "Resistance Band Shoulder & Posture Opener",
      duration: "6 min",
      xp: 5,
      coins: 5,
      tag: "Home Coach",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "Unwinds rounded couch shoulders, eases upper-back tension, and builds the exact back strength you'll love for holding and feeding your baby.",
      poses: [
        { name: "Band Pull-Aparts", holdSec: 45, reps: "10 slow reps", poseType: "band_pull", cue: "Hold band at chest height with soft elbows. Exhale as you open arms wide, squeezing shoulder blades gently together." },
        { name: "Seated Resistance Band Rows", holdSec: 45, reps: "10 slow reps", poseType: "band_row", cue: "Loop band around your feet, sit tall. Pull elbows straight back along your ribs without shrugging your shoulders." },
        { name: "Doorway Chest Opener", holdSec: 30, reps: "Hold 30 sec", poseType: "chest_open", cue: "Rest forearms softly on a doorway frame and lean forward an inch until you feel a gentle stretch across your chest." },
        { name: "Slow Neck & Shoulder Rolls", holdSec: 30, reps: "5 each way", poseType: "neck_roll", cue: "Drop shoulders away from your ears. Roll slowly back and down, breathing into your upper back." }
      ]
    },
    {
      id: "pelvic_flow",
      title: "Pelvic Floor & Hip Mobility Flow",
      duration: "6 min",
      xp: 5,
      coins: 5,
      tag: "Home Coach",
      phases: ["p1_early_mid", "p2_late", "p3_fourth_tri", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "Pairing gentle pelvic floor lifts with a full, soft exhale release prepares your body for an easier birth and smoother recovery.",
      poses: [
        { name: "360° Rib Breathing", holdSec: 40, reps: "5 slow breaths", poseType: "rib_breath", cue: "Hands on side ribs. Inhale to expand ribs outward and soften pelvic floor; exhale gently lifting in and up." },
        { name: "Cat-Cow Spine Wave", holdSec: 45, reps: "8 slow waves", poseType: "cat_cow", cue: "On hands and knees (or seated). Exhale to gently round your upper back; inhale to soften into a neutral spine." },
        { name: "Seated Butterfly Hip Release", holdSec: 45, reps: "Hold 45 sec", poseType: "butterfly", cue: "Bring soles of feet together on a cushion. Sit tall and let your knees soften outward as you exhale slowly." }
      ]
    },
    {
      id: "walk_5m",
      title: "5-Min Post-Meal or Sunset Walk",
      duration: "5–10 min",
      xp: 5,
      coins: 5,
      tag: "Couch-to-Steps",
      phases: ["p1_early_mid", "p2_late", "p3_fourth_tri", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "Even a 5-minute walk after eating helps smooth blood sugar dips, lifts heavy afternoon fatigue, and keeps your hips mobile.",
      poses: [
        { name: "Easy Posture Walk", holdSec: 300, reps: "5 min walk", poseType: "walk", cue: "Walk at an easy conversational pace, letting your arms swing naturally to loosen your upper back." }
      ]
    },
    {
      id: "gym_together",
      title: "Sun / Tue / Thu Gym Together",
      duration: "15–30 min",
      xp: 12,
      coins: 12,
      tag: "Together",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      requiresSixWeekClear: true,
      why: "Going together removes the friction of starting. Regular moderate sessions support pelvic floor health, energy, and deeper sleep.",
      poses: [
        { name: "Gentle Incline Treadmill Walk", holdSec: 600, reps: "10–15 min", poseType: "walk", cue: "Keep a comfortable pace where you can easily hold a conversation (pass the talk test)." },
        { name: "Light Cable or Band Rows", holdSec: 60, reps: "2 sets of 10", poseType: "band_row", cue: "Focus on opening your chest and drawing shoulder blades smoothly together." },
        { name: "Calm Cool-Down Stretch", holdSec: 120, reps: "2 min", poseType: "chest_open", cue: "Gentle calf stretch and slow shoulder rolls before heading home." }
      ]
    },
    {
      id: "ocean_swim",
      title: "Ocean Swim Reset",
      duration: "10–20 min",
      xp: 12,
      coins: 12,
      tag: "Saltwater",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      requiresSixWeekClear: true,
      why: "Floating in the ocean gives weightless relief to tired joints and backs while instantly calming your nervous system.",
      poses: [
        { name: "Weightless Ocean Float & Swim", holdSec: 600, reps: "10–20 min", poseType: "walk", cue: "Float gently or swim at an unhurried pace. Let your shoulders drop and drink water afterward." }
      ]
    },
    {
      id: "kitchen_dance",
      title: "1-Song Kitchen Dance",
      duration: "3–4 min",
      xp: 5,
      coins: 5,
      tag: "Pure Joy",
      phases: ["p1_early_mid", "p2_late", "p4_rebuild", "p5_strength", "p6_toddler"],
      why: "One favorite song gets blood flowing, loosens tight hips, and gives an instant mood lift with zero pressure.",
      poses: [
        { name: "One Favorite Song", holdSec: 180, reps: "3–4 min", poseType: "neck_roll", cue: "Put on a song you genuinely love, sway your hips, and stop whenever you feel complete." }
      ]
    },
    {
      id: "birth_ball",
      title: "Birth Ball Hip Circles & Release",
      duration: "6 min",
      xp: 5,
      coins: 5,
      tag: "Trimester 3",
      phases: ["p2_late"],
      why: "Gentle figure-eights on a birth ball ease lower-back pressure and encourage baby into a comfortable position.",
      poses: [
        { name: "Pelvic Tilts on Ball", holdSec: 45, reps: "10 slow tilts", poseType: "butterfly", cue: "Sit tall with knees at 90 degrees and gently rock your pelvis forward and back." },
        { name: "Wide Hip Circles", holdSec: 60, reps: "10 each way", poseType: "butterfly", cue: "Draw slow, comfortable circles with your hips, breathing evenly." },
        { name: "Forward Rest Over Ball", holdSec: 45, reps: "5 deep breaths", poseType: "rib_breath", cue: "Kneel on a cushion and drape your arms over the ball to soften your lower back." }
      ]
    }
  ],

  /* Maldives / Halal-Friendly Nourish & Kitchen Cards */
  nourishCards: [
    { id: "choline_eggs", title: "Eggs for Baby's Brain (Choline)", xp: 3, coins: 3, tag: "Brain Fuel", why: "Eggs are one of the easiest, richest natural sources of choline for baby's developing brain — soft-scrambled, boiled, or on warm toast." },
    { id: "dha_fish", title: "Ocean DHA (Local Fish or Sardines)", xp: 3, coins: 3, tag: "Omega-3", why: "Fatty fish like sardines, salmon, or fresh local reef fish supply DHA for baby's brain and steady mood." },
    { id: "veggies_first", title: "Veggies First + Steady Energy", xp: 3, coins: 3, tag: "Smooth Energy", why: "Starting a meal with greens, cucumber, or avocado slows glucose spikes so you avoid that heavy post-meal crash." },
    { id: "cozy_kitchen", title: "Make Something Good in the Kitchen", cooking: true, tag: "Cozy Meal", why: "Enjoying food matters. Try grilled chicken & avocado wraps, spiced lentil soup, beef & veggie rice bowls, or yogurt with fruit and honey." },
    { id: "electrolytes", title: "Hydration + Electrolytes", xp: 3, coins: 3, tag: "Hydration", why: "Even mild dehydration deepens fatigue. Add lemon and a tiny pinch of sea salt or fresh coconut water." }
  ],

  /* Cooking picker: what she made decides the reward. Paid per meal, three meals a day at most. */
  cookChoices: [
    { id: "simple", label: "Put something simple together", xp: 4 },
    { id: "meal", label: "Cooked a meal", xp: 8 },
    { id: "big", label: "Cooked a big meal or a batch", xp: 12 }
  ],
  cookDailyMax: 3,

  /* Free movement log: any activity, reward by minutes. All movement together is capped per day (see state.js). */
  moveActivities: ["Dance", "Walk", "Stretch", "Swim", "Yoga", "Something else"],
  moveMinuteOptions: [
    { label: "5", minutes: 5, xp: 3 },
    { label: "10", minutes: 10, xp: 5 },
    { label: "15", minutes: 15, xp: 7 },
    { label: "20", minutes: 20, xp: 8 },
    { label: "30", minutes: 30, xp: 10 },
    { label: "45+", minutes: 45, xp: 12 }
  ],

  /* Gabor Mate-inspired Self-Compassion Deck */
  compassionCards: [
    { quote: "You do not have to earn your rest. Growing a whole human is full-time work.", prompt: "Drop your shoulders away from your ears and unclench your jaw." },
    { quote: "Imperfect brushstrokes still make a painting. A 5-minute walk still counts.", prompt: "What is the tiniest version of today that would feel gentle?" },
    { quote: "Big feelings are weather passing through the sky — they are not who you are.", prompt: "Place one warm hand on your chest and take one slow exhale." },
    { quote: "You don't need to be perfect to be a wonderful mother. Presence and warmth matter most.", prompt: "Notice one small moment today where you were kind to yourself." },
    { quote: "When starting feels heavy, shrink the step until it feels almost laughably small.", prompt: "Just stand up, drink one sip of water, and let that be enough." },
    { quote: "Your sensitivity is a deep strength — it's why you love, create, and feel so richly.", prompt: "Give yourself permission to step away from noisy feeds for 10 minutes." },
    { quote: "Repair matters far more than perfection. Every new hour is a gentle reset.", prompt: "Let go of anything unfinished from earlier today." }
  ],

  cupJoys: [
    "Step outside for 2 minutes and watch the sunset colours shift.",
    "Paint a soft watercolor wash in Kala's Cozy Sketch Pad.",
    "Put on a cozy anime episode with a warm cup of herbal tea.",
    "Touch a real plant leaf or water one of your favorite plants.",
    "Play one favorite song and sway softly in the living room.",
    "Close your eyes and picture Puppush curled up purring on your lap.",
    "Eat a favorite snack slowly — no phone scrolling, just taste it.",
    "Sit by a window with a cool drink and watch the sky for five minutes.",
    "Look through five old photos that make you smile.",
    "Rub lotion slowly into your hands and notice the scent.",
    "Write one line to the baby, just between the two of you.",
    "Play a round of Quiet Pairs with Puppush."
  ],

  /* Gratitude space: six themes, and the keepsake reflections (wording is fixed) */
  gratitudeThemes: [
    { id: "people", label: "My people" },
    { id: "body", label: "My body" },
    { id: "home", label: "Our home" },
    { id: "place", label: "Where we live" },
    { id: "spirit", label: "My spirit" },
    { id: "love", label: "My capacity to love" },
    { id: "self", label: "Who I am" },
    { id: "joys", label: "Small joys" }
  ],

  gratitudeReflections: {
    people: "Again and again you wrote about the people around you. You have built a life full of people who love you, and you noticed them.",
    body: "You kept coming back to what your body is doing. You have been kind to the body that is carrying your baby, and you saw its strength.",
    home: "So much of what you wrote is about home. You have made a place that feels safe and warm, and your baby is coming home to it.",
    self: "Many of these are about who you are. You have grown into someone you can be proud of, and you took the time to see her.",
    joys: "You notice small things. Someone who can find joy in a cup of tea or an evening sky will show a child how to find it too.",
    place: "You wrote often about where you live. The sea, the light and the island are part of you, and your baby will grow up inside that beauty.",
    spirit: "Your spirit runs through these pages. You kept returning to what is larger than you, and it has steadied you.",
    love: "So many of these are about loving. Your capacity to love is already wide, and your baby is arriving into it."
  },

  gratitudeClosing: "These are your own words. This is the life you have built.",

  defaultNestSteps: [
    { id: "n_studio_1", zone: "The Studio", window: "Dec – Jan", text: "Clear one small corner or single shelf in the Studio (10 min)", together: false, done: false },
    { id: "n_studio_2", zone: "The Studio", window: "Dec – Jan", text: "Decide together how to arrange our shared hobby space in the Studio", together: true, done: false },
    { id: "n_hobby_1", zone: "Hobby Room → Nursery", window: "Jan – Feb", text: "Box one category of hobby items to move into the Studio (10 min)", together: false, done: false },
    { id: "n_hobby_2", zone: "Hobby Room → Nursery", window: "Jan – Feb", text: "Confirm Hobby Room layout for nursery, baby storage & helper flexibility", together: true, done: false },
    { id: "n_cup_1", zone: "Cupboards & Storage", window: "Feb – Mar", text: "Measure wall spaces for the new cupboards", together: true, done: false },
    { id: "n_cup_2", zone: "Cupboards & Storage", window: "Feb – Mar", text: "Pick our favorite cupboard styles & storage layout", together: true, done: false },
    { id: "n_cup_3", zone: "Cupboards & Storage", window: "Mar – Apr", text: "Order and set up the new cupboards", together: true, done: false },
    { id: "n_bed_1", zone: "Bedroom (Co-Sleeping)", window: "Apr – May", text: "Clear and organize the bedside area for safe, cozy co-sleeping", together: true, done: false },
    { id: "n_bed_2", zone: "Bedroom (Co-Sleeping)", window: "May", text: "Wash and fold baby's first soft outfits into the new cupboard", together: false, done: false },
    { id: "n_bag_1", zone: "Hospital Bag", window: "Apr – May", text: "Pack your own bag: soft clothes, toiletries, a long charger (10 min)", together: false, done: false },
    { id: "n_bag_2", zone: "Hospital Bag", window: "Apr – May", text: "Pack baby's bag: first outfits, a blanket, nappies", together: false, done: false },
    { id: "n_bag_3", zone: "Hospital Bag", window: "May", text: "Put the papers in one folder and keep it with the bags by the door", together: true, done: false },
    { id: "n_day_1", zone: "The Day Itself", window: "May", text: "Agree who we call first and how we get to the hospital", together: true, done: false }
  ],

  /* Custom-Crafted Boutique Items (Zero Emojis — Custom SVG Art in getBoutiqueArt) */
  boutiqueItems: [
    { id: "acc_violet_crown", slot: "head", category: "puppush", name: "Violet Flower Crown", price: 25, desc: "Wild violets tucked between Puppush's ear tufts." },
    { id: "acc_star_charm", slot: "neck", category: "puppush", name: "Golden Star Charm", price: 30, desc: "A gleaming gold star beside his silver ring." },
    { id: "acc_moon_scarf", slot: "neck", category: "puppush", name: "Crescent Moon Scarf", price: 40, desc: "Soft dusky-violet knit scarf with tiny moons." },
    { id: "acc_ocean_bandana", slot: "neck", category: "puppush", name: "Ocean-Shell Bandana", price: 45, desc: "Sea-teal linen bandana with a delicate shell." },
    { id: "acc_round_glasses", slot: "eyes", category: "puppush", name: "Moonlight Round Glasses", price: 50, desc: "Warm gold-rimmed round spectacles for cozy reading." },
    { id: "acc_sun_hat", slot: "head", category: "puppush", name: "Woven Island Hat", price: 55, desc: "Breezy woven straw hat with a sea-teal ribbon." },
    { id: "acc_astro_hat", slot: "head", category: "puppush", name: "Starlight Hat", price: 65, desc: "Ethereal twilight velvet hat with tiny stars." },
    { id: "acc_surf_rashguard", slot: "body", category: "puppush", name: "Lagoon Surf Rashguard", price: 70, desc: "Ocean-teal surf tee with a crisp sunset wave stripe." },
    { id: "acc_fisherman_vest", slot: "body", category: "puppush", name: "Harbor Fishing Vest", price: 75, desc: "Cozy sage utility vest with tiny pockets." },
    { id: "acc_trench_topcoat", slot: "body", category: "puppush", name: "Dusk Linen Topcoat", price: 85, desc: "Tailored warm-oatmeal coat with tortoise buttons." },
    { id: "acc_fishing_rod", slot: "aura", category: "puppush", name: "Bamboo Fishing Pole", price: 80, desc: "Gentle bamboo rod with a bobbing golden lure." },
    { id: "acc_fireflies", slot: "aura", category: "puppush", name: "Companion Fireflies", price: 75, desc: "Warm golden fireflies orbiting Puppush." },
    { id: "gar_ferns", slot: "decor", category: "garden", name: "Monstera & Violets", price: 35, desc: "Lush island ferns and blooming purple violets." },
    { id: "gar_herb_pots", slot: "decor", category: "garden", name: "Terracotta Herb Pots", price: 45, desc: "Warm clay pots of fragrant basil, mint, and rosemary." },
    { id: "gar_lanterns", slot: "lights", category: "garden", name: "Hanging Paper Lanterns", price: 55, desc: "Warm glowing dusk lanterns swaying softly." },
    { id: "gar_windchimes", slot: "lights", category: "garden", name: "Seashell Wind Chimes", price: 60, desc: "Pearlescent Maldivian shells chiming in the breeze." },
    { id: "gar_cushion", slot: "decor", category: "garden", name: "Sage Biscuit Cushion", price: 60, desc: "Plush sage pillow for cozy biscuit-kneading." },
    { id: "gar_surfboard", slot: "decor", category: "garden", name: "Teal Driftwood Surfboard", price: 85, desc: "Hand-painted ocean surfboard resting in the ferns." },
    { id: "gar_fishing_dock", slot: "decor", category: "garden", name: "Pier & Tackle Basket", price: 95, desc: "Little wooden dock & woven Maldivian tackle basket." },
    { id: "gar_moon_gate", slot: "gate", category: "garden", name: "Moon Arch Gate", price: 100, desc: "Ornate wrought-iron botanical twilight archway." },
    { id: "gar_fairy_bench", slot: "decor", category: "garden", name: "Mossy Garden Bench", price: 110, desc: "Quiet stone-and-wood bench for watching fireflies." },
    { id: "gar_lotus_pool", slot: "decor", category: "garden", name: "Lotus Tide Pool", price: 120, desc: "Shimmering moonlit water with floating lotuses." },
    { id: "gar_stargazer_scope", slot: "decor", category: "garden", name: "Stargazer Telescope", price: 135, desc: "Brass telescope aimed at constellations & the moon." },
    { id: "gar_nika_tree", slot: "gate", category: "garden", name: "Nika Banyan Alcove", price: 160, desc: "Grand Maldivian banyan canopy draped in starlight." }
  ],

  /* Custom Hand-Crafted SVG Art for Boutique Items */
  getBoutiqueArt(id) {
    const map = {
      acc_violet_crown: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M10 34 Q32 16 54 34" fill="none" stroke="#7D9A82" stroke-width="3.5" stroke-linecap="round"/><circle cx="18" cy="29" r="6.5" fill="#9B82BC"/><circle cx="18" cy="29" r="2.2" fill="#F3D99B"/><circle cx="32" cy="23" r="7.5" fill="#B59ED4"/><circle cx="32" cy="23" r="2.4" fill="#F3D99B"/><circle cx="46" cy="29" r="6.5" fill="#8C73AE"/><circle cx="46" cy="29" r="2.2" fill="#F3D99B"/></svg>`,
      acc_star_charm: `<svg viewBox="0 0 64 56" width="58" height="50"><circle cx="32" cy="14" r="6" fill="none" stroke="#B8C0C8" stroke-width="2.4"/><polygon points="32,19 36,29 47,29.5 38.5,36 41.5,47 32,40.5 22.5,47 25.5,36 17,29.5 28,29" fill="#E6C280" stroke="#8F6B28" stroke-width="1.3"/></svg>`,
      acc_moon_scarf: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M12 22 Q32 34 52 22 Q50 35 32 38 Q14 35 12 22 Z" fill="#7E6B96" stroke="#4F4063" stroke-width="1.2"/><path d="M38 30 L49 48 L39 51 L31 33 Z" fill="#6D5A85"/><path d="M30 27 A4 4 0 1 0 34 31 A3 3 0 1 1 30 27 Z" fill="#E6C280"/></svg>`,
      acc_ocean_bandana: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M10 18 Q32 28 54 18 L32 48 Z" fill="#2A6D77" stroke="#1D4E56" stroke-width="1.4"/><circle cx="32" cy="31" r="5" fill="#F7F3EC"/><path d="M29 31 Q32 27 35 31" fill="none" stroke="#1D4E56" stroke-width="1.2"/></svg>`,
      acc_astro_hat: `<svg viewBox="0 0 64 56" width="58" height="50"><ellipse cx="32" cy="43" rx="24" ry="6" fill="#3B3154" stroke="#E6C280" stroke-width="1.4"/><path d="M16 42 L30 10 Q32 7 35 11 L48 42 Z" fill="#4E4070" stroke="#E6C280" stroke-width="1.4"/><circle cx="30" cy="24" r="2.2" fill="#E6C280"/><circle cx="37" cy="33" r="1.6" fill="#FFFDF8"/></svg>`,
      acc_fireflies: `<svg viewBox="0 0 64 56" width="58" height="50"><circle cx="20" cy="32" r="9" fill="#E6C280" opacity="0.25"/><circle cx="20" cy="32" r="3.5" fill="#F3D99B"/><circle cx="42" cy="20" r="10" fill="#E6C280" opacity="0.28"/><circle cx="42" cy="20" r="4" fill="#F3D99B"/><circle cx="44" cy="40" r="7" fill="#E6C280" opacity="0.22"/><circle cx="44" cy="40" r="2.8" fill="#FFFDF8"/></svg>`,
      gar_ferns: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M32 48 C18 42 10 30 14 18 C24 22 29 31 32 44 Z" fill="#486E58"/><path d="M32 48 C46 42 54 30 50 18 C40 22 35 31 32 44 Z" fill="#5D846C"/><path d="M32 48 C27 30 29 14 32 8 C35 14 37 30 32 48 Z" fill="#7D9A82"/><circle cx="21" cy="41" r="4" fill="#B59ED4"/><circle cx="43" cy="40" r="4" fill="#9B82BC"/></svg>`,
      gar_lanterns: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M6 12 Q32 22 58 12" fill="none" stroke="#8F6B28" stroke-width="1.4"/><line x1="20" y1="16" x2="20" y2="25" stroke="#8F6B28"/><ellipse cx="20" cy="33" rx="6.5" ry="8.5" fill="#F5D08A" stroke="#C96B4B" stroke-width="1.2"/><line x1="44" y1="16" x2="44" y2="25" stroke="#8F6B28"/><ellipse cx="44" cy="33" rx="6.5" ry="8.5" fill="#F5D08A" stroke="#C96B4B" stroke-width="1.2"/></svg>`,
      gar_cushion: `<svg viewBox="0 0 64 56" width="58" height="50"><ellipse cx="32" cy="34" rx="24" ry="12" fill="#7D9A82" stroke="#486E58" stroke-width="1.5"/><path d="M14 33 Q32 25 50 33" fill="none" stroke="#B5CFB9" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      gar_moon_gate: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M13 50 V28 A19 19 0 0 1 51 28 V50" fill="none" stroke="#1D4E56" stroke-width="3" stroke-linecap="round"/><path d="M18 50 V29 A14 14 0 0 1 46 29 V50" fill="none" stroke="#7D9A82" stroke-width="1.4" stroke-dasharray="3 3"/><circle cx="32" cy="19" r="4.5" fill="#E6C280"/><circle cx="34" cy="18" r="3.6" fill="#FFFDF9"/></svg>`,
      gar_lotus_pool: `<svg viewBox="0 0 64 56" width="58" height="50"><ellipse cx="32" cy="36" rx="25" ry="11" fill="#4F8C94" opacity="0.55" stroke="#1D4E56" stroke-width="1.3"/><ellipse cx="23" cy="35" rx="6" ry="3" fill="#7D9A82"/><circle cx="23" cy="32" r="4.2" fill="#D4A5D9"/><ellipse cx="42" cy="38" rx="5.5" ry="2.8" fill="#7D9A82"/><circle cx="42" cy="35" r="3.6" fill="#B59ED4"/></svg>`,
      gar_nika_tree: `<svg viewBox="0 0 64 56" width="58" height="50"><ellipse cx="32" cy="20" rx="24" ry="12" fill="#2C4F44"/><ellipse cx="24" cy="18" rx="14" ry="8" fill="#3D6959"/><path d="M27 30 V48 M32 31 V49 M37 30 V48" stroke="#5C493E" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="18" r="1.6" fill="#F3D99B"/><circle cx="42" cy="17" r="1.6" fill="#F3D99B"/></svg>`,
      acc_round_glasses: `<svg viewBox="0 0 64 56" width="58" height="50"><circle cx="20" cy="30" r="10" fill="rgba(230,194,128,0.18)" stroke="#C89B48" stroke-width="2.4"/><circle cx="44" cy="30" r="10" fill="rgba(230,194,128,0.18)" stroke="#C89B48" stroke-width="2.4"/><path d="M30 29 Q32 27 34 29" fill="none" stroke="#C89B48" stroke-width="2.2"/><path d="M10 29 L6 26 M54 29 L58 26" stroke="#C89B48" stroke-width="2" stroke-linecap="round"/><path d="M16 26 Q18 24 21 25" fill="none" stroke="#FFFDF8" stroke-width="1.4" stroke-linecap="round"/><path d="M40 26 Q42 24 45 25" fill="none" stroke="#FFFDF8" stroke-width="1.4" stroke-linecap="round"/></svg>`,
      acc_sun_hat: `<svg viewBox="0 0 64 56" width="58" height="50"><ellipse cx="32" cy="38" rx="26" ry="8" fill="#E8D2A6" stroke="#9C7E48" stroke-width="1.4"/><path d="M18 35 L21 17 Q32 13 43 17 L46 35 Z" fill="#EFE0BE" stroke="#9C7E48" stroke-width="1.4"/><path d="M18.5 32 Q32 36 45.5 32 L46 35 Q32 39 18 35 Z" fill="#1D4E56"/></svg>`,
      acc_surf_rashguard: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M18 16 L26 12 Q32 16 38 12 L46 16 L55 26 L48 33 L44 27 L44 47 L20 47 L20 27 L16 33 L9 26 Z" fill="#1D4E56" stroke="#103036" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 31 Q26 27 32 31 T44 31" fill="none" stroke="#E6C280" stroke-width="2.4"/><path d="M20 37 Q26 33 32 37 T44 37" fill="none" stroke="#C96B4B" stroke-width="2"/></svg>`,
      acc_fisherman_vest: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M18 12 L26 12 L32 23 L38 12 L46 12 L48 47 L16 47 Z" fill="#7D9A82" stroke="#3E5844" stroke-width="1.4" stroke-linejoin="round"/><line x1="32" y1="23" x2="32" y2="47" stroke="#3E5844" stroke-width="1.4"/><rect x="19" y="31" width="9" height="10" rx="2" fill="#EBF2EC" stroke="#3E5844" stroke-width="1.1"/><rect x="36" y="31" width="9" height="10" rx="2" fill="#EBF2EC" stroke="#3E5844" stroke-width="1.1"/></svg>`,
      acc_trench_topcoat: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M20 11 L27 11 L32 19 L37 11 L44 11 L53 27 L47 31 L45 25 L48 48 L16 48 L19 25 L17 31 L11 27 Z" fill="#D9C5A3" stroke="#7E6747" stroke-width="1.4" stroke-linejoin="round"/><path d="M24 11 L32 22 L40 11" fill="none" stroke="#7E6747" stroke-width="1.4"/><circle cx="28" cy="29" r="1.8" fill="#5C493E"/><circle cx="36" cy="29" r="1.8" fill="#5C493E"/><circle cx="28" cy="38" r="1.8" fill="#5C493E"/><circle cx="36" cy="38" r="1.8" fill="#5C493E"/></svg>`,
      acc_fishing_rod: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M10 47 Q28 24 50 10" fill="none" stroke="#8F6B28" stroke-width="2.8" stroke-linecap="round"/><line x1="50" y1="10" x2="50" y2="33" stroke="#9BC4CB" stroke-width="1.3" stroke-dasharray="2 2"/><circle cx="50" cy="37" r="4.5" fill="#C96B4B" stroke="#FFFDF8" stroke-width="1.2"/><circle cx="15" cy="41" r="3.6" fill="#B8C0C8" stroke="#5B6F73" stroke-width="1.2"/></svg>`,
      gar_herb_pots: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M12 34 L28 34 L25 48 L15 48 Z" fill="#C96B4B" stroke="#7E3E28" stroke-width="1.3"/><path d="M36 36 L52 36 L49 48 L39 48 Z" fill="#C96B4B" stroke="#7E3E28" stroke-width="1.3"/><circle cx="20" cy="25" r="7" fill="#7D9A82"/><circle cx="15" cy="28" r="5" fill="#5D846C"/><circle cx="44" cy="28" r="6" fill="#5D846C"/><circle cx="48" cy="25" r="4.5" fill="#7D9A82"/></svg>`,
      gar_windchimes: `<svg viewBox="0 0 64 56" width="58" height="50"><path d="M16 14 Q32 8 48 14" fill="none" stroke="#8F6B28" stroke-width="2.6" stroke-linecap="round"/><line x1="22" y1="13" x2="22" y2="32" stroke="#B8C0C8" stroke-width="1.2"/><line x1="32" y1="11" x2="32" y2="38" stroke="#B8C0C8" stroke-width="1.2"/><line x1="42" y1="13" x2="42" y2="31" stroke="#B8C0C8" stroke-width="1.2"/><circle cx="22" cy="35" r="4" fill="#F3D99B" stroke="#8F6B28" stroke-width="1"/><circle cx="32" cy="41" r="4.5" fill="#EFEBF5" stroke="#7E6B96" stroke-width="1"/><circle cx="42" cy="34" r="4" fill="#F3D99B" stroke="#8F6B28" stroke-width="1"/></svg>`,
      gar_surfboard: `<svg viewBox="0 0 64 56" width="58" height="50"><g transform="rotate(-18 32 28)"><ellipse cx="32" cy="28" rx="10" ry="23" fill="#2A6D77" stroke="#153B42" stroke-width="1.4"/><line x1="32" y1="7" x2="32" y2="49" stroke="#F7F3EC" stroke-width="2"/><path d="M23 22 H41" stroke="#E6C280" stroke-width="2.4"/></g></svg>`,
      gar_fishing_dock: `<svg viewBox="0 0 64 56" width="58" height="50"><rect x="8" y="32" width="48" height="6" rx="2" fill="#9C7A54" stroke="#5C493E" stroke-width="1.2"/><rect x="16" y="38" width="5" height="12" fill="#7E6040"/><rect x="43" y="38" width="5" height="12" fill="#7E6040"/><rect x="23" y="21" width="16" height="11" rx="3" fill="#D9B882" stroke="#8F6B28" stroke-width="1.2"/><path d="M26 21 Q31 14 36 21" fill="none" stroke="#8F6B28" stroke-width="1.4"/></svg>`,
      gar_fairy_bench: `<svg viewBox="0 0 64 56" width="58" height="50"><rect x="12" y="18" width="40" height="10" rx="2" fill="#8C6D4F" stroke="#4D3A2A" stroke-width="1.2"/><rect x="10" y="32" width="44" height="6" rx="2" fill="#9E7D5C" stroke="#4D3A2A" stroke-width="1.2"/><line x1="16" y1="28" x2="16" y2="48" stroke="#4D3A2A" stroke-width="2.5"/><line x1="48" y1="28" x2="48" y2="48" stroke="#4D3A2A" stroke-width="2.5"/><circle cx="18" cy="18" r="3" fill="#7D9A82"/></svg>`,
      gar_stargazer_scope: `<svg viewBox="0 0 64 56" width="58" height="50"><line x1="30" y1="28" x2="20" y2="48" stroke="#5C493E" stroke-width="2.4" stroke-linecap="round"/><line x1="30" y1="28" x2="40" y2="48" stroke="#5C493E" stroke-width="2.4" stroke-linecap="round"/><line x1="30" y1="28" x2="30" y2="49" stroke="#5C493E" stroke-width="2.2" stroke-linecap="round"/><g transform="rotate(-28 31 24)"><rect x="16" y="20" width="28" height="7" rx="2" fill="#E6C280" stroke="#8F6B28" stroke-width="1.3"/><rect x="42" y="19" width="6" height="9" rx="1" fill="#1D4E56"/></g><circle cx="51" cy="12" r="2.2" fill="#F3D99B"/></svg>`
    };
    return map[id] || `<svg viewBox="0 0 64 56" width="58" height="50"><circle cx="32" cy="28" r="14" fill="#E6C280"/></svg>`;
  },

  poetNotes: window.KALA_POET_NOTES || [],

  husbandNotes: [
    { id: "note_sample_1", tag: "anytime", text: "Puppush brought you a tiny reminder: you are deeply loved, and you don't have to do everything today." },
    { id: "note_sample_2", tag: "low_tide", text: "Rest without guilt. You are doing the biggest job in the world right now." }
  ]
};
