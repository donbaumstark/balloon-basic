// Balloon 4.0 config. Scroller: one guy, balloons, a world ~4 screens wide.
export const VERSION = '5.11.47';
export const WIDTH = 390;
export const HEIGHT = 844;
export const BACKGROUND = '#0f1210';

// Room: walls at x=0 and x=WIDTH, ceiling at y=0, floor at FLOOR_Y.
// Below the floor is the thumb strip (joystick left, hit hint right).
export const FLOOR_Y = 684;

// Balloon types. Round one uses BALLOON_TYPES[0] only; the admin panel
// overrides its color / gravity / radius. More colored balloons with their
// own fall speeds can be added here later.
// gravity = fall-speed number (px/s^2), independent of size.
// radius = hitbox circle only (size never changes fall speed).
export const BALLOON_TYPES = [
  { id: 'main', color: '#e5484d', gravity: 250, radius: 36 },
];
// Scroller world (3.0): about four screens wide; the camera follows the guy.
export const WORLD_W = WIDTH * 4;
export const WALL = 10;              // wall thickness at each map end (game px)
export const FLOAT_GRAVITY = 40;     // gentle balloon gravity (px/s^2); fall speed is capped (terminal velocity)
export const BALLOON_START = { x: WORLD_W / 2, y: 170 };
// Balloon colors = types (3.0). Each color has its own fall time (ceiling to
// ground, seconds) and max height (px a touch sends it up). Admin sliders per
// color override these defaults; the % sliders scale all colors.
export const BALLOON_KINDS = [
  { id: 'green', label: 'Starter', color: '#2fd16a', fallTime: 40, rise: 300 },
  { id: 'red', label: 'Normal', color: '#e5484d', fallTime: 30, rise: 420 },
  { id: 'blue', label: 'Floaty', color: '#3e8ed0', fallTime: 60, rise: 500 },
  { id: 'purple', label: 'Heavy', color: '#8e4ec6', fallTime: 15, rise: 260 },
  { id: 'yellow', label: 'Zippy', color: '#f2c94c', fallTime: 20, rise: 540 },
];
export const NEUTRAL_BALLOON = '#b8b4aa'; // "Show balloon colors" off: every balloon looks the same
export const MAX_BALLOONS = 8; // admin ceiling for balloons in play
// Auto helpers (3.0, admin only): one smaller stick person per balloon color,
// drawn in its balloon's color; each keeps only its own color up with the same
// touch rule. Never collects anything. (color below is unused since Dec 1.)
// Ground obstacles (3.0). The guy has no jump button: tapping a balloon makes
// him hop toward it, and the hop is the only way over a crate or a low wall.
// Puddles slow him. Balloons pass through obstacles (only the ground ends the game).
export const OBSTACLE_KINDS = {
  crate: { w: 34, h: 34, solid: true, color: 0x8a6a3e, edge: 0xc9a227 },
  wall: { w: 18, h: 52, solid: true, color: 0x6f6d66, edge: 0xeceae4 },
  puddle: { w: 84, h: 6, slow: 0.45, color: 0x2f7bff, edge: 0x9fc4ff },
};
export const HOP = { minHeight: 64 }; // min hop height clears the 52 px wall
// Power-ups (3.0): occasional pickups on the ground, collected by running over
// them. Timed ones last powerupSecs (default 8 s). No gem magnet (saved for the
// second-balloon unlock).
export const POWERUPS = {
  boots: { label: 'BOOTS', name: 'Speed boots', letter: 'B', color: 0x2fd16a, css: '#2fd16a', speedMul: 1.7 },
  slowmo: { label: 'SLOW-MO', name: 'Slow-mo balloons', letter: 'S', color: 0x3e8ed0, css: '#6fb0f0', fallMul: 0.5 },
  hands: { label: 'BIG HANDS', name: 'Big hands', letter: 'H', color: 0xf2c94c, css: '#f2c94c', handMul: 2 },
  burst: { label: 'GEM BURST', name: 'Gem burst', letter: 'G', color: 0xe93d82, css: '#f07aa8', gems: 5, instant: true },
  flash: { label: 'LIGHTNING', name: 'Lightning', letter: 'F', color: 0xffe066, css: '#ffe066', instant: true, flash: true },
};
export const REVEAL_BLINK_MS = 5000; // hidden gems / power-ups blink this long after reveal (visual only; collectible from the first blink)
export const POWERUP = { radius: 13, lift: 18, groundSecs: 15, near: 200, far: 600 };
export const HELPER = { width: 20, height: 56, color: 0xc9a227 };
// Gems on the ground (3.0). Faceted hexagon look from admin 1.6/1.7 (drawGem),
// colors from the open-palm stone design.
export const GEM = { radius: 11, lift: 16, keepAwayFromGuy: 150, near: 260, far: 520 };
export const GEM_COLORS = [0xff3b3b, 0x2fd16a, 0x2f7bff, 0xffd21a, 0x9b4dff, 0xff8c1a];

// Guy (stick figure). Body box 28x84; feet at the bottom of the box.
export const GUY = {
  width: 28,
  height: 84,
  gravity: 1500,      // gravity on the guy during a jump
  headRadius: 12,
  handRadius: 10,
};
// 5.7.25 FEEL: every tuned number of the My Day feel pass in one place (My Day only; boards 1-10 never read this block).
// Measured before (5.7.24, 390x844, full run): speed jumped 0 -> 280 px/s in one frame, a release stopped in 17 ms (5 px), a turnaround took 33 ms
// (dv 560 px/s in one frame), a finger 200 px away took 2.4 s to settle within 8 px (the speed taper never ended), a long run drained energy 10 % per
// crossing so after about 9 crossings he dropped to a 126 px/s walk, and a touch gave only a short squash (the pop and coins came on a WIN only).
// 5.7.26 TAPS (Don, GAM-60): how many taps each balloon takes across its whole event. The ceiling-to-floor fall time is the event's game
// minutes divided by its taps, turned into real seconds by Day speed (Day speed 4 = 4 game minutes per real second). Chores finish on their Nth tap.
// Pick by category (so look-alikes share it) or set "taps" on one event in today.json (that wins). Not listed = the old focus timers.
//   n: fixed count | everyMins: one tap per N game minutes | perHour: taps per hour | finish: won on the Nth tap (not at the end of the event)
export const TAPS = {
  byCategory: {
    task: { n: 2, finish: true },       // To Do List
    errand: { n: 2, finish: true },     // Shopping
    action: { n: 2, finish: true },     // Project photo, Dashcam clips
    ref: { everyMins: 5 },              // each ref game: 12 taps in an hour
    work: { everyMins: 30 },            // Work: 18 taps in 9 hours
    meeting: { everyMins: 10 },         // orange meetings: Team Ties (30 min) = 3 taps
    info: { perHour: 4 },               // red TV shows: Traitors 4, Impractical Jokers 4, Capitals @ Oilers 12
  },
};
// 5.7.26 TVS: how many TV shows he can keep up at once (he starts with one TV). Red TV shows exclude each other: while one is up, an overlapping show cannot be counted.
export const SPEED_MUL = 1;   // 5.7.35: the base walking / run speed multiplier; the Running shoes unlock (STARS.unlocks, speedMul) raises it through setSpeedMul in rules.js, from the next day
export const TVS = 1;   // the base; the 2nd TV unlock (STARS.unlocks, tvs: 2) raises it through setTvs in rules.js

export const FEEL = {
  // -- walking: smooth start, stop and turn (px/s^2 on his sideways speed; keys and finger both go through this)
  accel: 2400,          // speeding up: 0 -> 280 px/s in about 0.12 s (a 16 px slide)
  decel: 3200,          // easing to a stop: 280 -> 0 in about 0.09 s (a 13 px slide)
  turn: 4200,           // reversing: full speed one way to full speed the other in about 0.13 s
  // -- steering by finger: the speed ramps with the finger's distance from him
  fullSpeedPx: 110,     // finger this far away (or more) = full run speed (was 150)
  minSpeed: 46,         // creep speed until he is inside the dead zone, so a close finger never takes seconds to reach (was 0: the taper never ended)
  deadPx: 6,            // inside this he stops (same as the old STEER_DEAD)
  // -- energy: a day is long, so My Day drains slower and refills faster (runs of 11 s no longer drop him to a 126 px/s walk)
  drainMul: 0.4,        // walk / run / hop / air-steer drain x this
  regenMul: 1.5,        // rest refill x this
  // -- hops: 130 px sideways in 0.65 s, 80 px high, as before; now they land where you aim
  hopMin: 60,           // shortest hop when the aim (finger or tap) is nearer than the full hop
  hopAimSlack: 6,       // px: aims closer than this to a full hop just do the full hop
  // -- balloons
  dropV: 150,           // px/s a balloon falls in from the top until his first touch (was 130)
  dropVRival: 130,      // same for a balloon with a rival (unchanged: tuned by the reach test)
  refCycleIncludesRise: true,  // 5.7.26: a ref's fall = its tap gap minus the pop-up time, so the whole up-and-down cycle is the gap (12 taps an hour of game)
  refGapMul: 0.85,      // 5.7.27: ref tap gap x this (the first touch only comes after the drop-in, about 3.5 s of the 15 s hour, so a 5-game-minute gap alone gives 10 taps)
  fallVMaxRef: 1100,     // 5.7.27: fastest a ref balloon may fall (px/s); others stay at 600
  refGravMul: 2,        // 5.7.27: ref balloons accelerate this much faster (gets the fall closer to its tap gap)
  bounceGRef: 3500,     // 5.7.26: pop-up gravity for ref balloons only (about 0.5 s floor to ceiling instead of 0.8)
  fallMinSecsRef: 0.5,  // refs and other full-focus balloons (a tap every few game minutes) may fall this fast: 5 game minutes = 1.25 s at Day speed 4
  fallMinSecs: 3,       // a ceiling-to-floor fall never takes less than this, whatever the Day speed (was 1 s: a fast Day speed made them unreachable)
  tetherColor: 0xf4511e, // 5.7.26: the string from Work to Team Ties (Tangerine)
  tetherWidth: 3,
  tetherSnapMs: 450,    // the snap effect when Team Ties hits the floor
  bounceG: 1500,        // gravity on a bounced balloon rising to the ceiling (unchanged: about 0.8 s up)
  // -- catch feedback: bigger squash that settles faster, a ring and sparks at the touch, a short buzz on a phone
  squash: 0.42,         // peak squash / stretch of the balloon (was 0.30)
  squashDecay: 7,       // how fast the wobble dies out (was 6)
  squashHz: 3.6,        // wobble frequency (was 3.2)
  squashSecs: 0.7,      // wobble length (was 0.9)
  ringSecs: 0.32,       // expanding ring at the touch
  ringGrow: 46,         // ring grows this many px past the balloon
  sparks: 7,            // little dots flying out in the balloon color
  sparkDist: 34,        // px they travel
  buzzMs: 12,           // phone vibration on a catch (0 = off)
};
// 5.7.21 CHARACTER: look presets for the big-head cartoon kid (js/character.js). Draw only: hit boxes, arms' reach and walk stay in GUY.
// CHARACTER_PRESETS.don is the default (Don, from his photos). A later 'max' preset goes next to it; switch with CHARACTER = CHARACTER_PRESETS.max.
export const CHARACTER_PRESETS = {
  don: {
    name: 'Don',
    colors: {
      hair: 0x5f4f40,        // 5.7.28 (from his photos): short gray-brown buzz
      hairTop: 0x74655a,     // a little thinner / lighter on the crown
      hairGray: 0x9d968c,    // a few gray flecks at the temples
      stubble: 0x8a6a4a,     // light jaw stubble
      skin: 0xeabf9f,        // fair, slightly ruddy
      hands: 0xf0c4a8,
      shirt: 0xa5ac98,       // sage gray-green crew tee (5.7.28: a touch grayer, like the photos)
      shirtPrint: 0x6e8266,  // small faded green chest print
      shirtTrim: 0xa9b5a0,   // no stripe on this tee; kept so older draw code is safe
      shorts: 0x161616,      // black athletic shorts
      shortsStripe: 0x3ad02a, // bright green side stripe
      socks: 0xffffff,       // white ankle socks
      shoes: 0x7a1f2b,       // maroon sneakers
      shoeSole: 0xffffff,    // white soles
      laces: 0xffffff,
      shoeTrim: 0xffffff,
      eyes: 0x3a7fc1,        // blue irises
      pupil: 0x1a1a24,
      cheeks: 0xe07a70,
      mouth: 0x8a3a3a,
      outline: 0x141a22,
      earbuds: 0xc4c6c0,     // 5.7.28: light gray ear-hook earbuds
      earbudHook: 0xa7a9a3,  // the hook over the ear, a little darker
    },
    headFrac: 0.43,
    outlineWidth: 2,
    hairStyle: 'buzz',       // thin cap + stubble texture, no tuft
    stubble: true,
    earbuds: true,
    shirtPrint: false,       // 5.7.28: a plain sage tee, like the photos
    shortsStripe: true,
    socks: true,
    laces: true,
  },
  // max: { ... }   // later: another color set and hairStyle
};
export const CHARACTER = CHARACTER_PRESETS.don;
// 5.7.20 PAY: real money for My Day (Today) balloons. Rates are in dollars here; js/pay.js turns them into whole cents.
// A Today event opts in with "pay": "ref" | "spark" | "work" in today.json. A pay balloon pays only when it is WON. Lost / gone / put-back pays nothing.
// 5.7.26: Lunch is part of the Work balloon (no balloon of its own). At the calendar lunch start Work's next tap turns it this color; it falls over the lunch length; a tap = punch back in.
// 5.7.27 end-of-day stars (1 to 3). 1 = Work kept (won, docks <= workMaxDocks); 2 = 1 + every placed must-do he chose won (refs he committed to, meetings, no meeting dock); 3 = 2 + every flexible balloon won (chores, Lights; one TV show per overlapping group).
export const STARS = {
  workMaxDocks: 2,      // Work still counts as kept with up to this many landings (each docks a half hour)
  // 5.7.32 star unlocks: each is earned when the saved Total stars (js/stars.js) reaches `stars`. The first: the LED beanie (cosmetic only). Later entries can gate things like the Spark board; there is no UI for locked items except the one report line "Next unlock".
  unlocks: [
    { id: 'ledBeanie', name: 'LED beanie', stars: 5, chip: 'Beanie' },
    { id: 'tv2', name: '2nd TV', stars: 10, tvs: 2, note: '(from tomorrow)' },
    { id: 'clipCap', name: 'Clip-light cap', stars: 15, chip: 'Cap' },
    { id: 'runShoes', name: 'Running shoes', stars: 20, speedMul: 1.10, shoes: true, note: '(from tomorrow)' },   // 5.7.35: bright running shoes; walking / run speed x1.10 from the next day (fixed at day start). Jump, taps, falls and locks are unchanged   // 5.7.34: a black baseball cap with a clip-on LED light on the brim; hats are worn one at a time (the chip cycles Beanie, Cap, none)
    { id: 'cat', name: 'Cat', stars: 25, cat: true, note: '(from tomorrow)' },   // 5.7.36: a small house cat helper (see CAT); on from the next day, fixed at day start like the TVs and the speed
    { id: 'phone', name: 'Phone', stars: 30, phone: true, note: '(from tomorrow)' },   // 5.7.37: one extra screen for TV shows (show slots = TVs + 1); not usable during a focus lock (refs, meetings: cameras on). On from the next day, fixed at day start
    { id: 'tesla', name: 'Tesla', stars: 40, spark: true, note: '(from tomorrow)' },   // 5.8.0: the seventh unlock opens the Spark evening board (hidden until then); fixed at day start
    { id: 'earbuds', name: 'White earbuds', stars: 50, earbuds: true, note: '(from tomorrow)' },   // 5.8.3: the eighth unlock (Spark stars can earn it): white stem earbuds on the character; each day a few early pings (see EARBUDS); on from the next day, fixed at day start
    { id: 'beats', name: 'Black Beats', stars: 60, beats: true, note: '(from tomorrow)' },   // 5.8.6: the ninth unlock, the earbuds tier after White earbuds: black ear-hook Beats on the character (drawn when earned); EARBUDS.pingsPerDayBeats pings a day from the next day, fixed at day start
    //: TVS becomes 2 (two overlapping shows can both be watched), from the next day
  ],
};
// 5.7.36 the cat helper (the 25-star unlock). It sits on the floor. When a flexible balloon (a chore or a TV show: no calendar place; never Work, refs, meetings / Team Ties, Lunch, Spark legs;
// Lights cannot be missed anyway) is about to touch the floor and he is not under it, the cat leaps and bats it back up once; it then gets a normal fall again. The bat is not one of his taps.
// 5.8.0 the Spark evening board (Tesla unlock): after the work day an evening of a few delivery orders. Each order is ONE balloon with two legs (pickup, then drop-off): every leg is a fall timer
// (the existing Spark-leg engine). Flat pay per delivered order; a missed leg loses the order (no pay, no dock). Hard limits: maxOrders orders, and the board ends at endAt.
export const SPARK = {
  startAt: '18:00', endAt: '21:00',   // about 3 game hours
  // 5.8.2: orders run back to back from firstAt (gapMins between them); none may end after lastEnd, and there are never more than maxOrders (hard limits).
  // Each evening's mix is picked from the date (the same date = the same evening, so a replay is fair). The first order is always Food.
  firstAt: '18:05', gapMins: 3, lastEnd: '20:55', maxOrders: 6,
  // legs = the taps in order, each with its own fall time in game minutes; cents = pay for a delivered order; weight = how often it is picked; max = most of this type per evening
  types: {
    food:      { label: 'Food',      cents: 800,  weight: 8, max: 6, color: '#e08a3c', legs: [{ n: 'pickup', m: 10 }, { n: 'drop-off', m: 14 }] },                                  // short window
    groceries: { label: 'Groceries', cents: 1200, weight: 3, max: 2, color: '#2fa84f', legs: [{ n: 'pickup', m: 12 }, { n: 'carry', m: 12 }, { n: 'drop-off', m: 16 }] },   // longer window, 3 taps
    shop:      { label: 'Shop',      cents: 1500, weight: 1, max: 1, color: '#8a7be8', legs: [{ n: 'pickup', m: 9 }, { n: 'drop-off', m: 12 }] },                                   // rare, best pay, tight
  },
  // evening stars (best per date, saved apart from My Day, count toward Total): 1 = any order delivered; 2 = at least twoFrac of the orders (rounded up); 3 = every order
  stars: { twoFrac: 0.8 },
  // 5.10.5: on the side scroller (?scroll=1), a calendar Spark block becomes a forward-only delivery run.
  // The clock is still the x axis; pickups and drop-offs sit on the track. Missed ones slide off the left edge.
  // These rates are a plain placeholder until real trip data comes from Thomas. If the event already has
  // legs (today-spark trip #9025, or the evening board's orders), those times are used instead of the hourly rate.
  scroll: {
    on: true,
    deliveriesPerHour: 4,      // placeholder: how many deliveries start in each game hour of the block
    payCents: 800,             // $8.00 per completed drop-off, banked in the existing money system
    drainPerMin: 1.5,          // energy points per game minute during the stretch (1 = slow; beanie / On shoes multiply this)
    pickupToDropMins: 8,       // placeholder: drop-off this many minutes after its pickup
    catchPx: 58,               // walk-into reach, same idea as gear on the track
    runAheadPx: 24,            // he must be this far ahead of the left wall to collect (being pushed by the wall does not auto-pick)
    pickLift: 64,              // sits this far above the floor (walk into it, no hop)
    useTripLegs: true,         // prefer existing Spark legs when the calendar event has them
    labelPickup: 'Pickup',
    labelDrop: 'Drop-off',
    colorPickup: 0xe08a3c,
    colorDrop: 0x2fa84f
  }
};
// 5.8.3 the white earbuds (the 50-star unlock). Cosmetic body (a white pair with stems instead of the gray ear-hooks); one real effect: an early ping.
// Up to pingsPerDay times a day, when a balloon that needs him somewhere (a calendar place; never Work, never a chore / TV show without one) is leadMins game minutes away from dropping,
// a small "ping" chip (the balloon's name and the minutes left) shows on the left and the chime plays (if sound is on). It only warns: the balloon, its timing and its pay do not change. Not on the Spark evening board.
export const EARBUDS = {
  pingsPerDay: 3,   // hard cap per day (White earbuds)
  pingsPerDayBeats: 5,   // 5.8.6: hard cap per day once Black Beats (60 stars) are earned; on from the next day, fixed at day start
  leadMins: 10,     // game minutes of warning (about 2.5 s at the default day speed)
  afterSecs: 0.8,   // the chip stays this long after the balloon drops, then fades
};
export const CAT = {
  savesPerDay: 1,   // bats per day
  underPx: 60,      // he counts as "under it" when he is within this many px (sideways) of the balloon: the cat leaves it to him
  leadPx: 34,       // the leap starts this far (plus what the balloon falls during the leap) above the floor
  leapBase: 0.3, leapPerPx: 1 / 1400,   // leap time in seconds: base + distance x per px
  homeInset: 34,    // the cat sits this far in from the right wall
};
// 5.7.29-30: optional bonus taps on Christmas Lights. After Lights is WON (its 2 taps, after the arrival lock) it can stay up to the end of its window; each extra tap is a "Sara smile" (a heart pops). No money, no stars.
export const LIGHTS = {
  bonusMax: 5,          // hard cap: at most this many Sara smiles per Lights balloon (then it floats away); 0 turns bonus taps off
  bonusGapSecs: 2,      // real seconds between two counted bonus taps (a faster touch still bounces it but does not count), so it cannot be spammed
  bonusFallSecs: 5,     // real seconds for the bonus balloon's fall from the top to the floor
  minLeftMins: 5,       // no bonus stage if the window has fewer than this many game minutes left when Lights is won
};
export const LUNCH = {
  color: '#F4511E',     // Tangerine while on lunch
  label: 'Lunch',       // shown on the balloon while orange
  slackMins: 3,
  slots: [690, 720, 750, 780, 810],   // 5.7.29: lunch time choices on the Lunch chip (game minutes): 11:30 12:00 12:30 1:00 1:30; the calendar lunch is always one of them
  windowStart: 690, windowEnd: 810,   // 5.8.4: lunch can be started on a Work tap at any time from 11:30 AM to 1:30 PM (the "Lunch now" button on the Lunch chip arms it; the next Work tap starts it). One lunch a day; not while a meeting / focus lock is up
  dueFallSecs: 2.5,     // 5.7.27: Work coming back from Team Ties after the lunch start falls this fast (real seconds, ceiling to hands) so lunch goes out soon after 12:30         // a Work tap this many game minutes before the lunch start still starts lunch (a tap that lands at 12:30 on the dot)
};
export const PAY = {
  oncePerDay: false,   // true = a given day's balloon banks money only the first time it is won (turn on once there is a store)
  ref: { label: 'Ref game', perGame: 30, note: 'Bio, indoor, one ref: $30 per game' },
  // Spark: ONE multi-leg balloon, Walmart Celina #1433 trip #9025 on Dec 3 2026. Pickup 5:32 PM, then 14 stops. Each leg is a bounce timer:
  // it falls from the top over the leg's own length, one hit sends it to the top and starts the next leg. Miss a leg and the trip is lost (no pay).
  spark: {
    label: 'Spark trip', tripId: 9025, date: '2026-12-03', base: 46.45, boost: 15, total: 68.45,
    // NOTE (to check with Don): 46.45 + 15 = 61.45, not 68.45. The total Don gave (68.45) is what pays; the 7.00 gap is kept as data (tip?).
    unexplained: 7.0,
    pickup: { at: '17:32', place: 'Walmart Celina #1433' },
    stops: [
      { at: '17:52' }, { at: '18:04' }, { at: '18:10' }, { at: '18:18' }, { at: '18:25' }, { at: '18:36' }, { at: '18:49' },
      { at: '19:00' }, { at: '19:06' }, { at: '19:20' }, { at: '19:33', note: '40-50 lb item', heavy: true }, { at: '19:40' }, { at: '19:45' }, { at: '19:55' },
    ],
  },
  // Work: game pay per hour of the Work balloon (a 9 h Work balloon pays 9 x 26 = $234.00). Banked in the wallet when it is won.
  workHourly: 26,
  // 5.10.11: player-facing 'Work pay rate ($/h)' row in the player gear menu (the Tune panel). Default = workHourly. Saved in the tune store with the other gear sliders. Bounds in $/h, step 0.5 (cents via the number box).
  rateSetting: { on: true, key: 'payRate', label: 'Work pay rate ($/h)', myDayOnly: true, min: 0, max: 200, step: 0.5 },
  meetingMissFrac: 1,   // 5.7.26: a meeting (orange, not Lunch/PTO) that lands on the floor docks its length at workHourly x this ($13 for Team Ties' 30 min); the dock comes off Work's pay
  workMissHours: 0.5,   // a Work balloon that lands on the floor docks this much of an hour ($13 = 26 x 0.5) and keeps going (it rebounds); the docks come off Work's pay when it is won
  work: { label: 'Work' },
  // Christmas Lights COSTS money when it is caught (the first touch): dollars by weekday, taken out of the wallet. Days not listed use lightsCostDefault.
  lightsCost: { sun: 10, thu: 10, fri: 15, sat: 15 },
  lightsCostDefault: 10,
  // Later: a helper can be assigned to a balloon (item.helper = id, or scene.mdAssignHelper(idx, id)); the helper then gets that balloon's money. Data only, no UI yet.
  helperShare: 1,      // share of a balloon's pay that goes to its helper (1 = all of it)
};

// Board 1 (5.2): green starter at walk-in head height, offset to the side.
// Launch height and fall gravity are capped/sped so five hits come fast and
// the side walls cannot be reached while the balloon is in the air.
// 5.3: the green no longer hovers. It spawns this far to the side and this high
// (center y), then drifts down at spawnDriftPct % of the normal board-1 fall
// speed until touched. Height is picked so the default 10 % drift lands in about
// 3.0 s: a walk-only player reaches it with about 2 s to spare, and the walls
// never come on screen in that time (see board1WallProof in main.js).
export const BOARD1_SPAWN_DX = 130;
export const BOARD1_SPAWN_Y = 592;
// 5.7.2: on player board 1, and at the start of board 2, balloons spawn larger,
// start higher, and move slower, then ease to the current (5.7.1) values.
// Progress = max(hits / EARLY.hits, elapsed / EARLY.secs), capped at 1 (whichever comes first).
export const EARLY = {
  size: 1.25,   // spawn size vs the current balloon radius
  lift: 60,     // spawn this many px higher (smaller y); still on screen at the four phone sizes
  speed: 0.70,  // fall / drift speed at the start
  hits: 8,      // ease to 1x / 0 lift / 100% speed over this many hits...
  secs: 30,     // ...or this many seconds, whichever comes first
};
// Board 1 step two: the blue balloon drifts in at about head height (so a walk-only
// guy can reach it) and, at the default 10 % drift, also lands in about 3.0 s.
export const BOARD1_BLUE_Y = 611;
// 5.5: board 1 (and player board 2) door. A plain rectangular outline on the ground, locked at the start.
// It sits left of the blue's fixed spawn spot, so the blue's drift path comes first and the door is the
// far side of it. Both are inside the reachable, time-limited space: the guy is within about 940 after
// the fifth green hit, the nearest wall only shows past 205 / 1355, so a walk to the blue (~180 px) and
// back stays far from both (see board1WallProof). On screen from the start (guy at 780 sees 585-975)
// and while the blue is being hit (guy near the blue sees it too).
export const DOOR_OPEN_MS = 800;
// 5.5 board 2: the blue hovers above walking reach. Hands reach up to y = 586 - 46 = 540 standing and to
// 506 - 46 = 460 at the top of a default 80 px hop, so the blue spawns at 480 and is put back to at most
// 480 after every hit. Don 4:34 PM: the time limit no longer pops balloons, so the blue is clamped at
// BOARD2_BLUE_MAX_Y (526) and hovers there instead of drifting into walk reach (540).
export const BOARD2_BLUE_Y = 480;
export const BOARD2_BLUE_MAX_Y = 526;
export const BOARD1_BLUE_X = 785;
// 5.6 bounds rule (Don, 3:14 PM): the timer must fail the guy before he can reach a wall or hidden content.
// Reach per touch = fastest speed x time limit + hand reach. Balloon x is clamped to a safe zone so that the
// farthest balloon plus that reach (plus BOUNDS_MARGIN) stays short of the guy's hidden limit (BOARD1_VIEW_MARGIN
// from each end of the play area). Boards 1-2: walk / capped hop speed 126 px/s; board 3 with Run: 280 px/s.
export const BOUNDS_HAND_REACH = 70;
export const BOUNDS_MARGIN = 20;
// 5.6 board 3 (player view): balloons fall this much faster than on board 2 (gravity, drift and terminal speed).
export const BOARD3_FALL_BOOST = 1.1;
// 5.7.5: balloon feel (Don, Dec 2: 'it feels like a volleyball, not a balloon'). Constants, not settings, so a saved settings
// object can't pin the old values. fall scales gravity and terminal fall speed on every player board (12 x 1.1 x 0.62 = about
// 8.2, so the terminal fall speed goes from about 203 to 126 px/s); launchCap caps how far a hit sends a balloon up.
export const BALLOON_FEEL = { fall: 0.62, launchCap: 80 };
// 5.7.6: each balloon color floats up to its own stop height in the boards 1-4 room (world y of the line its TOP
// stops at; smaller = higher). Green lowest, then blue, then red. Standing hands reach a balloon centre at y 540,
// so every stop is out of standing reach and a hit balloon always comes back down to be hit again.
// 5.7.7: the things that stop a balloon in the boards 1-4 room (shelf, beam, lamp, pipe, ceiling) are INVISIBLE for now:
// they still stop balloons at the color heights above, but nothing is drawn, there is no clink, no wobble and no lamp sway.
// Set true to show them (and the clink, wobble and lamp sway) later in the game.
export const CEILING_VISIBLE = false;
// 5.7.8: in the boards 1-4 room a balloon falls this much slower again than on later boards (gravity and terminal speed x this;
// the rise keeps its 5.7.7 speed). A hit sends it all the way up to its stop; it then drifts back down gently.
export const ROOM_FALL = 0.6;
// 5.7.9: in the room the green's rise and fall are this much of their 5.7.8 speeds (height unchanged; it still goes all the way to the stop).
// Tuned so hit -> stop -> back at head height is about 4-5 s (was 2.05-2.7 s). The blue keeps ROOM_FALL / its own rise.
export const ROOM_GREEN_RISE = 0.55;
export const ROOM_GREEN_FALL = 0.33;
// 5.7.8: in the room Max's head and hands count this much bigger when they touch a balloon (a forgiving touch area; hands also sit a little wider).
export const ROOM_TOUCH = 1.3;
// 5.7.12: a small player tune gear on the main link. Set SHOW_TUNE to false to hide the gear
// and ignore any saved tune values (the game uses these defaults). One-line off.
export const SHOW_TUNE = true;
export const STORAGE_TUNE = 'balloon3.tune.v1';
export const TUNE_DEFAULTS = {
  spacing: 100,     // px from the green to board 2's blue, and from that blue to board 3's new balloon
  greenRise: ROOM_GREEN_RISE,
  greenFall: ROOM_GREEN_FALL,
  blueFall: ROOM_FALL,
  touch: ROOM_TOUCH,
  drain: 4,         // walk drain %/s (run/sprint stay at 2x / 4x this)
  walkMul: 0.45,
  dayFall: 3,       // 5.7.15 My Day only: Fall speed, 1 (easy) to 10 (hard); 3 keeps 3-4 balloons up
  dayLift: 10,      // 5.7.16 My Day only: bounce height, 1 (low) to 10 (the ceiling: every touch goes all the way up)
  dayTimers: 1,     // 5.7.16 My Day only: show the two timers (time left in the event, time to the floor): 1 on, 0 off
  payRate: PAY.workHourly,   // 5.10.11: Work pay rate ($/h), player gear (Tune panel) setting, default 26
  daySpeed: 4,      // 5.7.14 My Day > Today only: day minutes per real second (4 = the 16 awake hours take 4 min)
};
export const BALLOON_STOP_Y = { green: 440, blue: 400, red: 360, purple: 340, yellow: 320 };
// 5.6 board 3: centre distance (px) from the guy to the blue when it appears after the fifth green hit.
// Walk = runSpeed x walkMul = 280 x 0.45 = 126 px/s, run = 280 px/s, balloon time limit 2.5 s: walking covers
// 315 px, running 700 px. Hands/body reach about 55 px of that, so the blue needs a 445 px approach:
// 3.5 s walking (too slow, limit 2.5 s) vs 1.6 s running (0.9 s to spare). Admin slider 'board3BlueDist'.
export const BOARD3_BLUE_DIST = 500;
// 5.6 board 3: the door stands this far past the blue, on the side away from the guy (board 1: 85).
export const BOARD3_DOOR_GAP = 85;
// 5.6 board 3: Run reaches 700 px per touch, more than the 4-screen world has room for, so in player view the play area
// is this much wider on each side (hidden walls move out). World x runs from -this to WORLD_W + this.
export const BOARD3_WORLD_EXT = 730;
// 5.6 board 2: a hop carries 130 px / 0.653 s = 199 px/s (kept as is), so 2.5 s x 199 + hand reach is more than the stock
// play area leaves; the hidden walls move out by this much on each side (player view). Hop feel is unchanged.
export const BOARD2_WORLD_EXT = 190;
export const BOARD1_DOOR = { x: 700, w: 44, h: 100 };
// 5.7 board 4 (player view): the chase. Balloons are the PRIMARY range gate (Don, Dec 1 3:21 PM): everything lives in
// the balloon zone Z = start 780 +/- 220 = [560, 1000] (green sweeps 820-1000, blue sweeps 560-960 = 400 px from its
// spawn, door at 500). The guy's reachable area = Z +/- hand reach (70 px: balloon radius 36 + body/hand about 34), so the
// hard position stop sits at BOARD4_BAND = [490, 1070]. He is never nearer a wall than 490 - 14 - 10 = 466 px (left) or
// 1550 - 1070 - 14 = 466 px (right), and the camera (guy +/- 195) shows at most 295-1265 of 10-1550: no wall, nothing out
// of range. The 2.5 s timer is only the backstop (every failure also sends him back to the start spot). Balloon x is
// hard-clamped to Z every frame; admin sliders are clamped to these limits.
export const BOARD4_HAND_REACH = 70;
export const BOARD4_ZONE = { lo: 560, hi: 1000 };
export const BOARD4_BAND = { lo: BOARD4_ZONE.lo - BOARD4_HAND_REACH, hi: BOARD4_ZONE.hi + BOARD4_HAND_REACH };
export const BOARD4_GREEN = { x: 910, lo: 820, hi: 1000 };   // green spawn x and its sweep range
export const BOARD4_BLUE_SPAWN_X = 560;                      // blue spawn (left end of its sweep)
export const BOARD4_BLUE_Y = 520;                            // sweep height: just above standing hand reach (hands reach balloon centre y 540); a hit needs a hop or a run-and-hop
export const BOARD4_DOOR_X = 500;                            // door centre (left of the blue's sweep)
export const BOARD4_BLUE_RANGE_MAX = 400;                    // longest blue sweep an admin slider may set (keeps it inside the zone)
export const BOARD4_BLUE_RISE = 180;                         // a blue hit sends it this high (px): above hop reach for a moment, so timing matters
export const BOARD4_BURST = { mul: 1.45, ms: 700 };           // after each hit the blue bursts to 1.45 x its speed for 0.7 s (the pull-ahead)
export const BOARD4_CAMP_PX = 20;                            // if the guy moves no more than this (px) for CAMP_MS, he is camping
export const BOARD4_CAMP_MS = 1000;
export const BOARD4_CAMP_STANDOFF = 90;                      // the blue turns away this far from a camper (outside a standing hop's horizontal reach)
export const BOARD4_ESCAPE_DIST = 600;                       // blue this far (px) from the guy has got away
export const BOARD4_ESCAPE_OFFSCREEN_MS = 1500;              // or fully off screen this long
// 5.3 infinite board 1: in player view the guy never gets closer than this to a
// side wall (guy center, px). WALL + half a screen + 12 keeps both walls off
// screen. At the default walk speed and drift he cannot get there in the time one
// green balloon can stay up, so this is only a seat belt for odd admin tuning.
export const BOARD1_VIEW_MARGIN = WALL + WIDTH / 2 + 12;
export const board1HeadY = () => FLOOR_Y - GUY.height + GUY.headRadius;

// Mid-air re-hit rule.
// OFF (default): one balloon hit per jump, and a hit only counts when the
// balloon is falling or near the top of its arc (vy >= REHIT_MIN_VY).
// ON: any number of hits per jump, any balloon direction, with a short
// cooldown so one touch is not counted every frame.
export const REHIT_MIN_VY = -80;
export const REHIT_COOLDOWN_MS = 150;

// Obstacle hook (empty in round one). Each entry is a static rectangle:
// { x, y, w, h } in game pixels (x/y = top-left). createObstacles() in
// main.js builds static bodies from it, colliding with the balloon and guy.
export const OBSTACLES = [];

export const STORAGE_SETTINGS = 'balloon3.settings.v1';
export const STORAGE_BEST = 'balloon3.best.v1';
export const STORAGE_BEST_GEMS = 'balloon3.bestGems.v1';
export const STORAGE_LOG = 'balloon3.log.v1';
export const STORAGE_LEVELS = 'balloon3.levels.v1'; // per-level design toggles (admin)
export const STORAGE_WALLS = 'balloon3.walls.v1'; // per-level per-wall break state (open / gone)
export const STORAGE_PROGRESS = 'balloon3.progress.v1'; // reached level, found helpers

// 5.1 empty level table: levels 1..10, one feature-unlock slot per next-build
// item (b-g). Thresholds are not decided yet (null). The matching admin toggle
// has full control and overrides the slot. A later player auto-unlock can read
// these slots; there is no player auto-unlock yet.
// When the Level breaks toggle is on, `win` / `adds` drive the L1-L4 breaks.
export const LEVEL_TABLE_SIZE = 10;
export const LEVEL_FEATURE_SLOTS = ['puAutoCollect', 'fiveHitRespawn', 'lateralNudge', 'scrollTimeMarks', 'levelBreaksOn', 'topBoardPuOn'];
const LEVEL_BREAK_PLAN = {
  1: { win: 'wallGems', adds: [] },
  2: { win: 'jumpBalloon', adds: ['jumpBalloon'] },
  3: { win: 'secondColor', adds: ['secondColor'] },
  4: { win: 'firstDoor', adds: ['firstDoor'] },
};
export const LEVELS = Object.fromEntries(Array.from({ length: LEVEL_TABLE_SIZE }, (_, i) => {
  const n = i + 1;
  const plan = LEVEL_BREAK_PLAN[n] || { win: null, adds: [] };
  const slots = Object.fromEntries(LEVEL_FEATURE_SLOTS.map((k) => [k, null]));
  return [n, { ...slots, ...plan }];
}));
export function accumulatedAdds(level) {
  const adds = new Set();
  const max = Math.max(1, Math.min(LEVEL_TABLE_SIZE, Math.round(Number(level) || 1)));
  for (let i = 1; i <= max; i += 1) for (const a of (LEVELS[i]?.adds || [])) adds.add(a);
  return adds;
}
export function levelFeatureSlot(level, key) {
  const n = Math.max(1, Math.min(LEVEL_TABLE_SIZE, Math.round(Number(level) || 1)));
  return LEVELS[n] ? LEVELS[n][key] : null;
}

export const debugEnabled = () =>
  typeof location !== 'undefined' && /(?:\?|&)debug(?:&|=|$)/.test(location.search);

// 5.6 board 3: when the blue appears the camera glides to it (ms), holds (ms), and glides back, with play paused.
export const PEEK_PAN_MS = 450;
export const PEEK_HOLD_MS = 500;

// 5.8.7 the Dean skin (a prank skin, ?skin=dean or the Skin picker in the My Day panel). Draw-only turds plus one rule: a turd that lands leaves a splat on the floor.
// Walking through a splat slows his RUN speed only (arms, taps, hops and falls are untouched) and costs a Sara smile the first time he steps in that splat.
// Stepping in again refreshes the slowdown (never stacks); splats dry up after dryMins; at most max are on the floor (the oldest goes first). Minutes are game minutes.
export const SKIN_DEAN = {
  squishMul: 2.2,        // a hit squishes the turd this much more than a balloon (draw only; same timing)
  splat: { slowMul: 0.5, slowMins: 30, dryMins: 120, max: 6, smileLoss: 1, halfW: 30, drops: 7 },   // drops: small droplets that fly out when a turd lands (5.8.8)
  // 5.8.9 the story: a self-playing cartoon (no player control). acts = the share of the day at which acts 1-5 start (1 he catches and smiles, 2 his stamina crashes, 3 angry: every balloon lands just out of reach,
  // 4 the balloons turn to poop, 5 he gives up: couch and car game). clearDx = how close (sideways) he gets to a falling balloon in acts 3-5: the gap to his reach is clearDx - balloon radius - handReach.
  // advice = "Don's Free Fucking Advice": Don walks in with it (acts 2-5); Dean waves him off, then crosses his arms (5.8.11).
  story: { seed: 5813, acts: [0, 0.2, 0.4, 0.6, 0.78], balloons: 52, tiredMul: 0.42, clearDx: 84, handReach: 34, couchX: 66, walkPx: 126, realSecs: 180,   // 5.8.12: the Dean story's 16-hour day plays in this many real seconds (Normal's day speed is unchanged). 5.10.10: seed makes the random-looking day repeatable
    // offer: Don walks in with "Don's Free Fucking Advice" at these shares of the day (acts 2-4) and Dean refuses. finale: the last offer, on the couch: he gets up, slips on a poop splat, bumps the balloon, a robot steps out
    // and rearranges the atoms of every turd and splat into useful things; the happy scene holds happyHold seconds, then an unlabeled replay icon restarts Act 1.
    offer: { text: "Don's Free Fucking Advice", at: [0.27, 0.46, 0.65], balloonR: 34, dx: 100, walkPx: 90, holdSecs: 2.4, shrugSecs: 1.0, shimmerFade: 1.2, lateSkip: 0.03, waveSecs: 0.9, waveFlicks: 2, waveAmp: 1, waveAmpStep: 0.45, waveSpeedStep: 0.4 },   // 5.8.11: a dismissive wave (one hand, two flicks) then the arms cross; later offers are bigger and faster
    finale: { at: 0.84, donDx: 215, offerSecs: 2.0, splatDx: 40, stormPx: 140, contactDx: 40, slideSecs: 0.95, popSecs: 0.7, robotSecs: 1.5, robotWalk: 18, atomSecs: 1.5, atomStagger: 0.55, stunSecs: 1.6, happyHold: 8, gifts: ['coin', 'bill', 'balloon', 'russian', 'bill', 'coin'] } },
  cup: { idleMs: 2000, cycleSecs: 5 },   // 5.8.8: after idleMs standing still he takes a slow sip from a White Russian; it is gone the moment he moves or taps
};

// 5.9.0 PATHS (?skin=paths): one board, one day, autoplayed. A neutral Dude-robe guy; falling good and junk pickups; money as a coin pile.
// This slice takes the good path (grabs the good items, skips most junk). Dean's story is unchanged.
export const FAKE_DAY = {
  // 5.9.0: ?fakes=1 on the regular Today board. The calendar balloons stay the good ones; extra look-alike fakes are mixed in.
  // A fake catch feels the same at the moment (sound, bounce); it also adds a small lingering speed drag that stacks. Good catches have no drag.
  seed: 5901, fakes: 18,
  drag: 0.026,          // lasting walk-speed drag per first catch of a bad balloon (subtle alone; stacks to ~0.47 if you keep all 18)
  decay: 0.048,         // extra fading drag on that same catch
  decaySecs: 12,
  floorMul: 0.40,
  realSecs: 80,         // 5.9.1: only the ?path= autoplay demo uses this (hand-play ?fakes=1 keeps the normal day speed)
  physicsClock: true,   // 5.10.10: Path A/B and compare tick the day clock on each physics step (game time), not the wall-clock frame delta. Dean's story keeps the frame-delta clock (offers and the finale are timed in frame dt).
  clockStepMax: 0.05,   // seconds, cap on one physics-step clock pulse
  hitSecs: 3.0,         // real seconds (hitFixed): Path B can still cross; a stacked-drag Path A cannot
  boosts: 3,            // 5.9.4: limited glasses pairs per day (was endless-feeling in 5.9.2). Each bought pair is one reveal step
  boostFall: 3.4,       // real seconds, ceiling to floor
  // 5.10.0: a small caption so it is obvious which autoplay path is running (Don was confused by Path A catching poop)
  captionA: "Doesn't know the rules",
  captionB: 'Knows the rules'
};

// 5.9.4: glasses are buyable gear worn on his face. A limited number of pairs drop (FAKE_DAY.boosts).
// Catch with enough game money: the price is deducted, the glasses go on his face, and the reveal step applies.
// Catch without enough money: no purchase, no reveal, a stress hit (the existing negative counter, sized here).
// First pair is free by default; later upgrades cost. All values are dials.
export const GLASSES = {
  firstFree: true,      // first pair is free; later pairs cost priceCents (or the matching entry in prices)
  priceCents: 500,      // $5.00 for each pair after the first free one
  prices: null,         // optional per-step list in cents (wins over firstFree/priceCents when set)
  stress: 1,            // added to the stress/negative counter on a can't-afford catch
  startCents: 3000      // pocket money on a ?fakes=1 day, so later glasses and the lighted hat can be bought in one day
};

// 5.9.3: the AirPods upgrade in My Day Today. Catching a drop, already owning the 50-star earbuds, or ?pods=1
// slows the WORLD (balloon fall/drift and the day clock) by worldMul; the guy's walk/run/hop stay at full speed.
// Music is two WebAudio loops (no files): a fast stressful one until the upgrade is on, then a calm one.
// 5.9.5 / 5.9.8: buyable gear, same pattern as the 5.9.4 glasses. Each item is data: a slot, a price
// (0 = free, like the basic hat), how many drops, and an effect. Clothes plug in as more rows (dressOnly).
// Catching a drop wears it in its slot; Path B grabs a pair it can afford, Path A ignores.
export const GEAR = {
  catchPx: 58,
  fallSecs: 3.4,
  seed: 5905,
  items: [
    {
      id: 'beanie',           // the free basic hat: a plain beanie, keeps his head warm so he can go and Spark
      slot: 'head',
      drops: 1,
      priceCents: 0,          // first / basic item is free; upgrades (lighted hat, etc.) will cost
      firstFree: true,
      prices: null,
      stress: 1,
      startMin: 10 * 60 + 10, // Work-only late morning, after the AirPods and first glasses windows
      endMin: 11 * 60 + 20,
      pathB: true,            // Path B grabs it if he can afford it (it is free)
      pathA: false,           // Path A ignores it
      sparkDrainMul: 0.75     // Spark evening only: energy/stamina drains this much of the usual My Day rate (0.75 = 25% slower). 1 = no change. Never applied outside Spark.
    },
    {
      id: 'lightHat',         // 5.9.6: the lighted-hat upgrade. A small headlamp on the beanie; he sees which balloons are fake.
      slot: 'head',           // replaces the basic beanie in the head slot
      requires: 'beanie',     // the basic hat must be owned first
      drops: 1,
      fakesOnly: true,        // one drop in ?fakes=1 only
      priceCents: 1500,       // $15.00 from game money (first hat was free; this upgrade costs)
      firstFree: false,
      prices: null,
      stress: 1,              // can't afford = stress hit, no purchase
      startMin: 11 * 60 + 40, // Work-only, after the basic hat window and before lunch / later glasses
      endMin: 12 * 60 + 15,
      pathB: true,
      pathA: false,
      reveal: 1.0             // while worn, this share of the fakes show as poop (1 = all remaining). Stronger than the glasses' 1/3 steps.
      // Spark stamina: inherited from the required beanie (the upgrade keeps that effect)
    },
    // ---- 5.9.8 / 5.10.1 wardrobe (opt-in: ?dress=1; on by default in ?fakes=1). Early, free, shown on him at once.
    {
      id: 'briefs',            // tighty-whities: he starts the day already wearing these (no drop)
      slot: 'underwear',
      clothes: true,
      startWorn: true,
      drops: 0,
      dressOnly: true,
      priceCents: 0,
      firstFree: true,
      pathB: true,
      pathA: false
    },
    {
      id: 'socks',
      slot: 'socks',
      clothes: true,
      drops: 1,
      dressOnly: true,
      priceCents: 0,
      firstFree: true,
      startMin: 4 * 60 + 5,   // 5.10.1: after wake, before 5a To Do, so Path B dresses before the first required balloon
      endMin: 4 * 60 + 18,
      pathB: true,
      pathA: false,
      stress: 0
    },
    {
      id: 'cloudsurfer',       // Don's black On Cloudsurfer Max: one pair for both ref and Spark (multi-use; later, multi-use clothes skip swaps)
      slot: 'shoes',
      clothes: true,
      drops: 1,
      dressOnly: true,
      priceCents: 0,
      firstFree: true,
      startMin: 4 * 60 + 8,
      endMin: 4 * 60 + 22,
      pathB: true,
      pathA: false,
      multiUse: ['ref', 'spark'],
      sparkDrainMul: 0.85,    // 5.10.5: On shoes, Spark stretch only — drain a little slower (stacks with the beanie). 1 = no change.
      stress: 0
    },
    {
      id: 'pants',
      slot: 'pants',
      clothes: true,
      drops: 1,
      dressOnly: true,
      priceCents: 0,
      firstFree: true,
      startMin: 4 * 60 + 12,
      endMin: 4 * 60 + 26,
      pathB: true,
      pathA: false,
      stress: 0
    },
    {
      id: 'tee',               // the sage crew tee
      slot: 'shirt',
      clothes: true,
      drops: 1,
      dressOnly: true,
      priceCents: 0,
      firstFree: true,
      startMin: 4 * 60 + 16,
      endMin: 4 * 60 + 30,
      pathB: true,
      pathA: false,
      stress: 0
    },
    // defined in data, not dropped yet
    { id: 'shorts', slot: 'shorts', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false },
    { id: 'longSleeve', slot: 'longSleeve', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false },
    { id: 'sweatshirt', slot: 'sweatshirt', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false },
    { id: 'jacket', slot: 'jacket', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false },
    { id: 'goldChain', slot: 'neck', clothes: true, cosmetic: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: false, pathA: false, weightMul: 0.82 },  // cosmetic only; weight slows run speed. Drop off by default.
    // 5.10.4: Don's morning / job clothes (drawn in code, no photos). Worn by morning-state presets, not as early drops.
    { id: 'sleepTee', slot: 'shirt', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false, color: 0x6a7078 },
    { id: 'refShirt', slot: 'shirt', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false, color: 0x1a1c20, trim: 0xf2f0ea },
    { id: 'refShorts', slot: 'shorts', clothes: true, drops: 0, dressOnly: true, priceCents: 0, firstFree: true, pathB: true, pathA: false, color: 0x1a1c20, stripe: 0xf2f0ea }
  ]
};

// 5.10.1: wardrobe start. On by default in ?fakes=1 (and ?scroll=1&fakes=1); ?dress=1 still turns it on
// elsewhere, and ?dress=0 still turns it off. The free clothes drop in a tight window after wake and
// before 5a To Do, so Path B can dress first. Hand-play Today auto-starts at 5a, so those drops are
// retargeted to fall then (still early, still near the first morning item). Each piece still costs
// a short, noticeable dress delay. Dean keeps his normal look (skin setting wardrobe:false). All numbers are dials.
export const WARDROBE = {
  flag: 'dress',
  fakesDefault: true,    // 5.10.1: on in ?fakes=1; clothes sit after wake, retargeted if Today skips to 5a
  compareDefault: true,  // 5.10.4: on in ?compare=1 so the two-run card shows Don's morning and the Normal guy's serial dress
  startBare: true,       // default guy starts in underwear only
  dressSecs: 0.55,       // brief slow after each piece is put on (getting dressed takes time)
  dressMul: 0.5,         // walk/run speed multiplier while dressing (1 = no change)
  slots: ['underwear', 'socks', 'shoes', 'pants', 'shirt', 'shorts', 'longSleeve', 'sweatshirt', 'jacket', 'neck']
};

// 5.10.4: Don's real morning clothing states, tied to wardrobe slots. On only when the wardrobe is on
// (?dress=1, or by default in ?fakes=1), so Today without a flag stays pixel-identical. Don works in
// the clothes he slept in until after the shower, then dresses for that day's job (Spark vs ref,
// read from the calendar). Normal guy still dresses, undresses, and redresses in series. All dials.
export const MORNING = {
  driveDrops: false,      // morning states put clothes on; the early free dress drops stay off
  autoDressSecs: 0,       // no dress delay during Path B / compare (keeps 15/15)
  handDressSecs: 0.55,    // hand-play still feels a short delay when the job outfit goes on
  don: {
    showerMin: 9 * 60 + 30,  // on the clock, mid-morning during Work
    dryMins: 8,
    cold: true,              // beanie on for Spark when this is true
    beanieId: 'beanie',
    beanieWhen: ['spark'],
    sleep: { underwear: 'briefs', shirt: 'sleepTee', shorts: 'shorts' },
    afterShower: { underwear: 'briefs' },
    spark: { underwear: 'briefs', socks: 'socks', shoes: 'cloudsurfer', shirt: 'tee', shorts: 'shorts' },
    ref: { underwear: 'briefs', socks: 'socks', shoes: 'cloudsurfer', shirt: 'refShirt', shorts: 'refShorts', pants: 'pants' },
    casual: { underwear: 'briefs', socks: 'socks', shoes: 'cloudsurfer', shirt: 'tee', shorts: 'shorts' }
  },
  normal: {
    sleep: { underwear: 'briefs' },
    dressed: { underwear: 'briefs', socks: 'socks', shoes: 'cloudsurfer', shirt: 'tee', pants: 'pants' },
    afterShower: { underwear: 'briefs' },
    work: { underwear: 'briefs', socks: 'socks', shoes: 'cloudsurfer', shirt: 'tee', pants: 'pants' },
    dressStep: 'dress',
    undressStep: 'undress',
    showerStep: 'shower',
    workStep: 'dressWork'
  }
};

// 5.9.9: day starting balance. Without ?carry=1 (and without a ?money / ?stress / ?energy override)
// Today still starts at the old zeros, so normal play stays pixel-identical. With the flag, the day
// opens from Don's default preset (or a carried end-of-day save, or a query override). Dean has his
// own starting values. All numbers are dials. ?money is in dollars (25 = $25.00).
export const START = {
  flag: 'carry',
  key: 'balloon3.carry.v1',
  moneyCents: 2500,     // Don's default starting money ($25.00)
  stress: 0,
  energy: 100,          // 0..100, same scale as the energy bar
  moneyParam: 'money',
  stressParam: 'stress',
  energyParam: 'energy',
  dean: { moneyCents: 0, stress: 0, energy: 100 }   // Dean's own starting values (he does not bank pay)
};

// 5.10.2: a "normal guy" life preset vs Don's, opt-in (?who=normal). Don stays the default, so
// Today without the flag is unchanged (remote work, life stacked inside work hours). All numbers
// are dials. ?compare=1 autoplays the normal guy, then Don, on the same day, and shows a short
// end card (balloons kept + free time). Dean is left alone unless we later flag him in.
export const WHO = {
  flag: 'who',
  compareFlag: 'compare',
  defaultId: 'don',
  captionDon: 'Don',
  captionNormal: 'Normal guy',
  holdSecs: 1.8,            // pause after the first compare run before switching
  compareRealSecs: 80,      // 5.10.3: same length as Path B (FAKE_DAY.realSecs), so Don can keep the required balloons
  hitSecs: 3.0,             // 5.10.3: compare uses Path B's fixed real-second keep-up (hitFixed), not scaled by day speed
  hitSecsLate: 3.3,         // a little extra on the last wall pair, same as Path B
  don: {
    id: 'don',
    serialMorning: false,
    commuteMins: 0,
    workExclusive: false,
    lunchStartMin: null,
    lunchMins: 0,
    homeEnergy: null          // null = do not change energy after work
  },
  normal: {
    id: 'normal',
    serialMorning: true,      // morning routine items must be done one after another before leaving
    commuteMins: 30,          // dead time after pack-up: he cannot tend anything
    workExclusive: true,      // no other balloons while at work
    lunchStartMin: 12 * 60 + 30,  // 12:30, lined up with the calendar lunch
    lunchMins: 30,            // short window when exclusive work lifts
    homeEnergy: 25,           // energy after work ends (0..100)
    routineStartMin: 6 * 60,  // 6:00, after 5a To Do, overlapping Shopping / Photo
    routine: [
      { id: 'dress', short: 'Dress', mins: 15, color: '#7d9a6a' },
      { id: 'breakfast', short: 'Breakfast', mins: 20, color: '#d4a017' },
      { id: 'undress', short: 'Undress', mins: 8, color: '#8a8f88' },
      { id: 'shower', short: 'Shower', mins: 15, color: '#4a90c8' },
      { id: 'dressWork', short: 'Dress for work', mins: 15, color: '#3d5a80' },
      { id: 'packUp', short: 'Pack up', mins: 10, color: '#8b5a2b' }
    ],
    commuteShort: 'Commute',
    commuteColor: '#4a4d4a'
  }
};

// 5.10.7: kid-friendly shortcuts (?law=1; on by default in ?fakes=1). Taking one saves
// game time but may get you a ticket (money and/or stress). Staying legal is always safe.
// Gear never changes the catch chance. Path A takes them; Path B skips them. No violence.
export const LAW = {
  flag: 'law',
  fakesDefault: true,     // on in ?fakes=1 unless ?law=0
  gearImmune: false,      // reserved: gear must never lower the catch chance (always treated as off)
  captionMs: 2000,        // how long the caught line stays on screen
  catchPx: 58,            // walk-into reach (same idea as gear)
  fallSecs: 3.4,          // vertical drop, ceiling to floor
  seed: 5107,             // deterministic catch rolls
  items: [
    {
      id: 'rollingStop', short: 'Rolling stop', caption: 'Ticket: -$40',
      saveMins: 5, catchChance: 0.55, fineCents: 4000, stress: 1,
      startMin: 8 * 60 + 20, color: '#c45c4a', kind: 'stop'
    },
    {
      id: 'skipLine', short: 'Skip the line', caption: 'Caught: -$25',
      saveMins: 8, catchChance: 0.35, fineCents: 2500, stress: 1,
      startMin: 12 * 60 + 10, color: '#d4a017', kind: 'line'
    },
    {
      id: 'speeding', short: 'Speeding', caption: 'Ticket: -$40',
      saveMins: 6, catchChance: 0.45, fineCents: 4000, stress: 2,
      startMin: 18 * 60 + 20, color: '#4a90c8', kind: 'speed', when: 'spark'
    }
  ]
};


// 5.10.8: a simple gear store (?store=1; on by default in ?fakes=1 if Path B
// still keeps 15/15). One catalog, built from the existing gear / wardrobe
// definitions plus glasses and AirPods: each item has a slot, a price, an
// effect, and an optional requires prereq, so adding an item later is one
// data entry. Opens between day phases. First / basic items stay free;
// upgrades cost. Path B buys only what it can afford (no clock hold).
// Dean has no store. All numbers are dials.
export const STORE = {
  flag: 'store',
  fakesDefault: true,     // on in ?fakes=1 unless ?store=0
  compareOff: true,       // compare runs stay on the existing two-arm card
  holdClock: true,        // hand play: the day clock pauses while the store is open
  freezeWorld: true,      // hand play: balloons and the guy freeze until Done
  pathBBuy: true,         // Path B auto-buys affordable, prereq-met items
  pathBClothes: false,    // morning already dressed him; don't overwrite the job outfit
  pathABuy: false,        // Path A does not shop
  graceMins: 2,           // a jump that lands more than this past a stop misses the shop (tests and skip-ahead)
  showNeedPrice: true,    // can't-afford button shows "Need $15" instead of a generic line
  skipStartWorn: true,    // briefs and other start-worn basics are already on, not for sale
  skip: ['sleepTee', 'refShirt', 'refShorts'],   // morning / job presets, not shop items
  title: 'Store',
  doneLabel: 'Done',
  buyLabel: 'Buy',
  ownedLabel: 'Owned',
  needLabel: 'Need',
  noMoneyLabel: 'Not enough',
  freeLabel: 'Free',
  moneyLabel: 'You have',
  rowH: 72,               // big tap targets for a kid on a phone
  btnMinH: 56,
  btnMinW: 110,
  fontSize: 18,
  titleSize: 24,
  seed: 5108,
  stops: [
    { id: 'morning', short: 'Morning stop', atMin: 9 * 60 + 45, label: 'Store' },
    { id: 'spark', short: 'Before Spark', atMin: 17 * 60 + 50, when: 'spark', label: 'Store' }
  ],
  // kid-facing names and one-line effects (catalog is still built from GEAR + extras)
  labels: {
    beanie: 'Beanie',
    lightHat: 'Lighted hat',
    socks: 'Socks',
    cloudsurfer: 'Cloudsurfer shoes',
    pants: 'Pants',
    tee: 'T-shirt',
    shorts: 'Shorts',
    longSleeve: 'Long sleeve',
    sweatshirt: 'Sweatshirt',
    jacket: 'Jacket',
    goldChain: 'Gold chain',
    glasses: 'Glasses',
    glassesPlus: 'Better glasses',
    airpods: 'AirPods'
  },
  blurbs: {
    beanie: 'Keeps his head warm for Spark',
    lightHat: 'Shows which balloons are fake',
    socks: 'Basic socks',
    cloudsurfer: 'Running shoes for work and Spark',
    pants: 'Everyday pants',
    tee: 'An everyday T-shirt',
    shorts: 'Basic shorts',
    longSleeve: 'A long-sleeve shirt',
    sweatshirt: 'A sweatshirt',
    jacket: 'A jacket',
    goldChain: 'Looks fancy, slows him a little',
    glasses: 'Helps him see fake balloons',
    glassesPlus: 'Sees even more fakes',
    airpods: 'Slows the world down, calmer music'
  },
  // upgrades that are free in the gear table but cost in the store (luxury / upgrade)
  prices: {
    goldChain: 2500       // $25.00; basic clothes stay free
  },
  firstFree: {
    goldChain: false
  },
  // rows that are not already in GEAR.items (glasses and AirPods live in their own dials)
  extras: [
    { id: 'glasses', short: 'Glasses', slot: 'face', priceCents: 0, firstFree: true, source: 'glasses', effect: 'reveal', pathB: true, pathA: false, blurb: 'Helps him see fake balloons' },
    { id: 'glassesPlus', short: 'Better glasses', slot: 'face', firstFree: false, requires: 'glasses', source: 'glasses', effect: 'reveal', pathB: true, pathA: false, blurb: 'Sees even more fakes' },
    { id: 'airpods', short: 'AirPods', slot: 'ears', priceCents: 2000, firstFree: false, source: 'airpods', effect: 'worldMul', pathB: true, pathA: false, blurb: 'Slows the world down, calmer music' }
  ]
};



// 5.10.9: load anybody's calendar from a local .ics file (?cal=file). Parsed
// only in the browser. Nothing is uploaded. Nothing is stored past this
// session unless they tap Save (localStorage on this device only). Events
// go through the existing Today mapping (required vs optional, time windows,
// fakes if on). A made-up sample file is included for a "Try a sample"
// button. Dean is left alone. All numbers are dials.
export const CAL = {
  flag: 'cal',              // ?cal=file (also 1 / on / true)
  compareOff: true,         // compare runs stay on the baked two-arm card
  key: 'balloon3.cal.v1',
  sampleUrl: 'sample-day.ics',
  sampleName: 'sample-day.ics',
  autoPlaySample: true,     // Try a sample plays the default day right away
  nestLunch: true,          // a Lunch event folds into Work, same idea as the baked day
  titleLen: 28,
  shortLen: 10,
  defaultMins: 60,          // if an event has a start but no end
  horizonDays: 180,         // cap for repeating events with no end
  maxInstances: 400,
  maxBytes: 2 * 1024 * 1024,
  defaultColor: '#4285F4',
  colors: { work: '#4285F4', spark: '#039BE5', ref: '#039BE5' },
  payHints: [               // title text → pay key (generic words only)
    { pay: 'work', re: '(^|\\b)work(\\b|$)' },
    { pay: 'spark', re: '(^|\\b)spark(\\b|$)' },
    { pay: 'ref', re: '(^|\\b)(ref(eree)?|officiat)' }
  ],
  title: 'Load a calendar',
  loadLabel: 'Load a calendar',
  sampleLabel: 'Try a sample',
  savedLabel: 'Use saved calendar',
  clearLabel: 'Clear saved',
  playLabel: 'Play this day',
  saveLabel: 'Save on this device',
  privacy: 'Nothing is uploaded. It stays on this device.',
  badFileMsg: "That file doesn't look like a calendar. Try a .ics file.",
  emptyMsg: 'That file is empty.',
  noEventsMsg: 'That calendar has no events we can read.',
  tooBigMsg: 'That file is too big to open here.',
  sampleFailMsg: 'Could not load the sample calendar.',
  saveFailMsg: 'Could not save on this device.',
  untitled: 'Event',
  fontSize: 18,
  titleSize: 24,
  btnMinH: 56
};



export const AIRPODS = {
  worldMul: 0.55,       // 1 = no change; lower = the world and timers run slower
  drop: true,           // a single catchable drop if the upgrade is not already owned
  startMin: 8 * 60 + 18,
  endMin: 9 * 60 + 5,
  fallSecs: 3.4,
  catchPx: 58,
  music: {
    on: true,
    stress: { bpm: 148, wave: 'square', gain: 0.035, notes: [
      [659, 1], [494, 0.5], [523, 0.5], [587, 1], [523, 0.5], [494, 0.5],
      [440, 1], [440, 0.5], [523, 0.5], [659, 1], [587, 0.5], [523, 0.5],
      [494, 1.5], [523, 0.5], [587, 1], [659, 1], [523, 1], [440, 1], [440, 2],
      [587, 1], [698, 0.5], [880, 1], [784, 0.5], [698, 0.5], [659, 1.5], [523, 0.5], [659, 1], [587, 0.5], [523, 0.5], [494, 2]
    ] },
    calm: { bpm: 70, wave: 'sine', gain: 0.04, notes: [
      [262, 2], [330, 2], [392, 2], [330, 2], [349, 2], [392, 2], [330, 2], [262, 2],
      [196, 2], [262, 2], [330, 2], [294, 2], [262, 4], [220, 2], [196, 2]
    ] }
  }
};



// 5.9.7: first playable side-scroller mode (?scroll=1). Time is the x axis; the camera
// auto-scrolls right at clock speed so standing still does not stop time. Separate from
// the vertical My Day board (that board is unchanged). All numbers here are dials.
// 5.10.16 (Don, Dec 8): "Balloons shouldn't bounce on ground. That's the point of the game." A balloon that touches the floor never bounces back up.
// rebound false (default): a floor touch is the normal pop/miss (Work: the dock text, then it drops again from the top). rebound true restores the 5.10.15 floor rebounds exactly.
export const FLOOR = { rebound: false };
// 5.11.2: Board 1's balloon feel (Don approved it Dec 17) in My Day and the side scroller. Same numbers as BOARD1 in board1/board1.js.
// on false = the 5.11.1 behavior. URL ?float=0 turns it off for one load.
export const FLOAT = {
  on: true,
  riseG: FEEL.bounceG,   // a hit floats it up to the top, slowing at this rate (about 0.8 s up)
  topPad: 18,            // px of sky left above the balloon at the top
  fallSecs: 6,           // a soft fall from the top to the floor takes about this long
  drag: 2.2,             // air drag (1/s): settles into the slow fall after the top
  sway: 18,              // side-to-side sway while it drifts down (px)
  swayHz: 0.45,          // sway speed (cycles per second)
  follow: 0,             // auto-follow toward him (1/s); 0 = off, like Board 1
  followMax: 240,        // fastest follow drift (px/s)
  hitPushPx: 90,         // a hit from a hand out to the side nudges it away at this speed (px/s)
  hDrag: 1.1,            // horizontal air drag (1/s)
  carry: 0.35,           // share of his running speed a hit gives the balloon
  minRise: 140,          // a hit near the top still lifts at least this much (px)
  eventPace: false,      // false = every balloon falls at the Board 1 pace; true = each event keeps its own between-hits fall time (never faster than fallSecs)
  dropInFloat: true,     // a new balloon dropping in from the top floats down at the same pace
  scrollCatchWins: false, // side scroller: false = catching a falling balloon is just a hit that floats it up again (no one-catch win); it is won when its window / the left edge passes while it is still up
  scrollFreePastEdge: true, // side scroller: a floating balloon the left edge passes while it is still up is won (not lost)
};
export const SCROLL = {
  autoscroll: true,       // 5.10.16: true = the camera follows the clock and the left wall pushes him (as always). false (or ?autoscroll=0) = the camera follows him, no moving wall, misses by the clock
  followDeadPx: 60,       // 5.10.16 (no auto-scroll): he can move this far either side of screen centre before the camera follows
  followLerp: 0.25,       // 5.10.16 (no auto-scroll): camera catch-up per frame (0..1)
  flag: 'scroll',         // query value: ?scroll=1 (also true/on)
  pxPerMin: 4,            // world pixels per game minute (a 390 px screen shows ~97 minutes)
  originX: 72,            // world x of wake (the start of the day)
  endPad: 320,            // extra track after the last minute (room for the Dean ending)
  leadMins: 10,           // he can start tending this many minutes early once he is in reach
  leftWall: 16,           // left screen edge thickness that pushes him (forward-only)
  rightMargin: 22,        // he can run ahead up to the right of the visible screen
  tendLift: 112,          // on-path balloon center above the floor (walk into it)
  extraLift: 168,         // extras sit higher and need a hop (clears a default hop)
  extraOff: 22,           // slight off-path x nudge for extras
  holdUntilEnd: true,     // a long event stays tendable until its end x scrolls off the left
  stayInset: 74,          // after start has scrolled off, park the balloon this far inside the left edge
  markMins: 60,           // floor time marks every N game minutes
  clearSecs: 0.85,        // Dean: seconds standing at the pile to clear it
  clearRange: 56,         // Dean: walk-to-pile reach
  robotGold: true,        // Dean ending: the robot is gold (Optimus V3 gold, drawn in code)
  replaySecs: 8,          // 5.10.14: Dean scroller ending: seconds after the pile clears before the unlabeled replay icon shows (like the vertical story's happy hold); 0 = no icon
  pileN: 5,               // leftover pile size if the day left none
  bob: 3.2,               // hover bob (px)
  extraEvery: 3,          // on a skin day with no TV/optional flags, every Nth balloon is an extra
  pickLift: 64,           // 5.10.0: AirPods / glasses / hat pickups sit this far above the floor (walk into them)
  catchPx: 58,            // 5.10.6: walk-into reach for a calendar balloon on the track (same idea as gear / Spark)
  runAheadPx: 24,         // 5.10.6: he must be this far ahead of the left wall to collect (being pushed must not auto-win)
  // 5.10.10: balloons bounce on the scroller like the vertical game. A touch (hands, head, or walking into a hovering balloon) pops it up like a vertical hit; it falls back, rebounds off the floor, and is caught on the way down.
  bounce: { on: true, fallSecs: 1.5, catchBand: 120, wallPad: 4, freeNoMiss: true, followPxPerSec: 120 }   // fallSecs caps the fall time of a bounced balloon (real seconds); catchBand: caught when it falls within this many px above his center; wallPad: spare px kept off the left wall. 5.10.16: followPxPerSec = a free balloon drifts toward him at up to this speed so it never sticks on the left (0 = off); the floor is a miss (FLOOR.rebound false)   // fallSecs caps the fall time of a bounced balloon (real seconds); catchBand: caught when it falls within this many px above his center; wallPad: spare px kept off the left wall
};
