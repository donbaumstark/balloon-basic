import { BALLOON_TYPES, BALLOON_KINDS, MAX_BALLOONS, STORAGE_SETTINGS, levelFeatureSlot } from './config.js?v=20261201v5chi';

export const COLOR_CHOICES = [
  ['Red', '#e5484d'], ['Yellow', '#f2c94c'], ['Green', '#46a758'],
  ['Blue', '#3e8ed0'], ['Purple', '#8e4ec6'], ['Orange', '#f76b15'], ['Pink', '#e93d82'],
];

export const DEFAULTS = {
  level: 1,           // admin: level being edited, also the level played (1-100)
  startBalloons: 2,   // balloons at the start of a round
  rampOn: true,       // add a balloon every rampEvery s, up to maxBalloons
  rampEvery: 25,      // s between added balloons
  maxBalloons: 5,     // most balloons in play at once (admin up to MAX_BALLOONS)
  balloonKind: 'random', // 'random' or a color id from BALLOON_KINDS
  showColors: true,   // off: every balloon draws neutral and type hints are hidden (physics unchanged)
  fallScale: 100,     // % applied to every color's fall time
  riseScale: 100,     // % applied to every color's max height
  heightSpread: 25,   // % per-balloon spread around a color's height (0 = off)
  riseSpread: 25,     // % per-balloon spread around rise speed (0 = off)
  ...Object.fromEntries(BALLOON_KINDS.flatMap((k) => [[`fall_${k.id}`, k.fallTime], [`rise_${k.id}`, k.rise]])),
  balloonRadius: BALLOON_TYPES[0].radius,
  runSpeed: 280,
  fullSpeedPx: 150,  // finger distance (px) from the guy to reach full run speed
  gemCount: 6,        // gems on the ground at once
  gemSpacing: 140,    // min px between gems
  powerupEvery: 12,   // s between power-ups on the ground (0 = off)
  powerupSecs: 8,     // how long a timed power-up lasts
  lightningOn: true,  // lightning power-up on/off
  flashSecs: 1,       // how long a lightning pickup reveals hidden figures
  wallGems: true,     // two hidden gems, one on each edge wall
  wallGemTouches: 5,  // wall touches needed to reveal that wall's gem
  wallHitMs: 300,     // anti-spam cooldown between counted wall touches
  wallBreakOn: true,  // 5.0: walls open at wallOpenHits and vanish at wallVanishHits
  wallOpenHits: 10,   // touches to become walk-through (still looks solid; bounce on this touch)
  wallVanishHits: 20, // touches to vanish completely
  obstacleCount: 5,   // crates / low walls / puddles across the world
  hopHeight: 80,      // px (quick tap on the left/right half of the screen = side hop)
  hopDistance: 130,   // px a side hop carries him sideways
  tapMs: 200,         // a press shorter than this (and moving less than tapPx) is a hop tap
  tapPx: 14,          // finger movement (px) that turns a press into a run
  airSteer: 20,       // % mid-air hop steering (soft Mario default; 50 fully reversed a hop); 0 = off
  airSteerDrain: 12,  // %/s extra energy drain while steering mid-hop
  jumpCost: 8,        // one-time % subtracted when a hop leaves the ground
  // Energy / sprint / dive (4.0). All default ON and the energy bar is shown from the start.
  energyOn: true,
  showEnergy: true,   // energy bar visible from the start
  walkDrain: 4,       // %/s while walking (slow approach)
  runDrain: 8,        // %/s while running
  sprintDrain: 16,    // %/s while sprinting (fastest)
  energyRegen: 12,    // %/s recovered while at rest
  walkMul: 0.45,      // speed x when out of energy (slows to a walk, never stops, arms still work)
  sprintOn: true,
  sprintHold: 1,      // s holding a run in one direction before sprint
  sprintMin: 33,      // min energy % required to START a sprint (it ends at the 10% walk line)
  sprintMul: 1.6,     // sprint speed x run speed
  diveOn: true,       // auto sprint-dive (off = sprint still works)
  diveMercyPx: 40,    // near-miss margin (px) for a mercy dive
  diveMercyChance: 30,// % chance to dive anyway on a near miss
  diveCostSec: 2,     // dive costs this many seconds of sprint energy
  diveRecover: 1,     // s on the ground after a dive before he can move or hop
  diveHeight: 140,    // px, farther/higher than a hop
  diveDistance: 260,  // px, farther than a hop
  showHidden: true,   // admin: reveal hidden figures (faded, dashed outline) without finding them
  winGateOn: true,    // 5.0: collecting both wall gems passes level 1
  levelUpCongrats: 'Congratulations!',
  levelUpLesson: 'Rule one',
  boardOn: true,      // 5.0: continuous level 1-2 board with steps and pauses
  // 5.1 next-build features (admin). All default OFF so gameplay matches 5.0.1
  // until an admin turns one on. clearWallsOnGameOver defaults ON (new 5.1 behavior);
  // off keeps 5.0.1 wall progress across Game Over.
  puAutoCollect: false,
  fiveHitRespawn: false,
  lateralNudge: false,
  lateralNudgePx: 6,      // px per side-hit slider (N in the kick formula)
  scrollTimeMarks: false,
  levelBreaksOn: false,
  topBoardPuOn: false,
  topBoardPuMax: 1,       // offers per board when energy reaches 100% from below
  clearWallsOnGameOver: true,
  // 5.2 board 1 (admin). Launch cap is px of rise per hit; fall mul speeds
  // board-1 gravity on the way up and down so the balloon lands before the
  // guy can run from spawn to a side wall.
  // 5.3: board 1 extras (admin only). Off (default): board 1 has no wall gems, no
  // Lightning pickups, no random power-up drops and no second-color balloon, in
  // both views. On (admin view only): the 5.2 extras come back for testing.
  // Players never get them on board 1, whatever this says.
  board1Extras: false,
  // 5.3: board 1 is walk only (no run speed, no sprint, no hop or dive). Players
  // always get this on board 1; in admin view this toggle can switch it off for testing.
  board1WalkOnly: true,
  doorHits: 3,            // 5.5: hits the blue jump balloon needs to open the door on the clean boards
  board3BlueDist: 500,    // 5.6: board 3 blue appears this many px from the guy after the fifth green hit (must need Run: see BOARD3_BLUE_DIST)
  board3GreenHits: 5,     // 5.6: green hits on board 3 that unlock Run (each hit refills its time limit)
  board1LimitSecs: 2.5,   // 5.4: board 1 balloon time limit in seconds (0 = off). Refills on every touch. See board1WallProof.
  board4GreenDrift: 63,  // 5.7: board 4 green drift speed (px/s; about half the 126 px/s walk). Clamped 10-140 in the game.
  board4BlueMul: 1.15,    // 5.7: board 4 blue speed x run speed (1.15 x 280 = 322 px/s)
  board4BlueRange: 400,   // 5.7: board 4 blue turn range from its spawn (px). Clamped 100-400 so it stays inside the safe zone.
  board4GreenHits: 5,     // 5.7: green hits on board 4 that release the blue
  spawnDriftPct: 10,      // 5.3: initial green / blue-step spawn drifts down at this % of its normal fall speed (0 = hover)
  board1LaunchH: 90,
  board1FallMul: 12,
  sound: true,
  showHits: true,
  showBest: true,
  showGems: true,
  showLines: true,    // 5.3: player toggle. Off hides the vertical scroll lines and the floor ticks.
  showTimer: true,    // 5.3: admin view only. The player never sees the timer; it is forced off whenever admin view is off.
  // One helper per balloon color (Dec 1 10:16 AM ET): on/off (default off), visible (default off, Don 10:37 AM ET),
  // ability 0-100 where the main character sits at 50 (multiplier = ability / 50). Shared speed / miss % removed.
  ...Object.fromEntries(BALLOON_KINDS.flatMap((k) => [[`helperOn_${k.id}`, false], [`helperVis_${k.id}`, false], [`helperAbility_${k.id}`, 25]])),
  showArrow: true,
  showHitHint: true,
  showGameOver: true,
  showVersion: true,
  // 5.8 board 5 (Push), admin-only sliders. Players never see them.
  board5GreenHits: 5,     // green hits on board 5 that unlock Push
  board5BlueY: 438,       // blue hover height (balloon center y): above a floor hop (460), within a hop from the block top (416)
  board5PushSpeed: 90,    // px/s the block slides while pushed (below walk speed 126)
  // 5.9 board 6 (Spikes + Steer), admin-only.
  board6GreenHits: 5,     // clean green hits in a row (no pop, no landing) that unlock Steer
  board6PopLimit: 3,      // spike pops that fail the board
  board6SteerVx: 110,     // sideways speed of a full-edge steered hit (px/s, capped at walk speed 126)
  board6SpikeW: 120,      // spike strip width (px)
  board7GreenHits: 5,     // clean green hits in a row that unlock the ball
  board7PopLimit: 3,      // spike pops that fail board 7
  ballMaxSecs: 5.0,       // one roll lasts at most this long, then he pops out (5.0 s x walk 126 px/s = about 630 px)
  ballCooldownSecs: 2.0,  // after any pop-out, no new roll for this long
  ballDrain: 15,          // energy %/s while rolled up; he pops out at 10%
  board8GreenHits: 5,     // clean green hits in a row that bring board 8's blue
  board8PopLimit: 3,      // spike pops that fail board 8
  board9GreenHits: 5,     // clean green hits in a row that bring the blue (no helper since 5.7.3)
  board9PopLimit: 3,      // spike pops that fail board 9
  board10GreenHits: 5,    // clean green hits in a row that bring board 10's blue
  board10PopLimit: 3,     // spike pops that fail board 10
  board11GreenHits: 5,    // clean green hits in a row that bring board 11's blue and save Dive
};

export const SLIDERS = [
  { key: 'startBalloons', label: 'Balloons at the start', min: 1, max: MAX_BALLOONS, step: 1, group: 'Balloons (admin)' },
  { key: 'maxBalloons', label: 'Most balloons in play', min: 1, max: MAX_BALLOONS, step: 1 },
  { key: 'rampEvery', label: 'Add a balloon every (s)', min: 5, max: 120, step: 1 },
  { key: 'fallScale', label: 'All colors: fall time (%)', min: 10, max: 300, step: 5, group: 'Speed dynamic per color (admin)' },
  { key: 'riseScale', label: 'All colors: max height (%)', min: 10, max: 200, step: 5 },
  { key: 'heightSpread', label: 'Height spread %', min: 0, max: 80, step: 5 },
  { key: 'riseSpread', label: 'Rise speed spread %', min: 0, max: 80, step: 5 },
  ...BALLOON_KINDS.flatMap((k) => [
    { key: `fall_${k.id}`, label: `${k.label} (${k.id}): fall time (s)`, min: 3, max: 120, step: 1, kind: k.id },
    { key: `rise_${k.id}`, label: `${k.label} (${k.id}): max height (px)`, min: 40, max: 640, step: 10, kind: k.id },
  ]),
  { key: 'balloonRadius', label: 'Balloon size (hitbox radius)', min: 20, max: 60, step: 1, group: 'Balloon and guy' },
  { key: 'runSpeed', label: 'Guy run speed', min: 100, max: 600, step: 10 },
  { key: 'fullSpeedPx', label: 'Full-speed finger distance', min: 40, max: 300, step: 10 },
  { key: 'gemCount', label: 'Gems on the ground', min: 1, max: 20, step: 1, group: 'Gems (admin)' },
  { key: 'gemSpacing', label: 'Min gap between gems (px)', min: 40, max: 400, step: 10 },
  { key: 'powerupEvery', label: 'Power-up every (s, 0 = off)', min: 0, max: 60, step: 1, group: 'Power-ups (admin)' },
  { key: 'powerupSecs', label: 'Power-up lasts (s)', min: 2, max: 20, step: 1 },
  { key: 'flashSecs', label: 'Lightning duration (s)', min: 1, max: 5, step: 1 },
  { key: 'wallGemTouches', label: 'Touches to reveal a wall gem', min: 1, max: 20, step: 1, group: 'Wall gems (admin)' },
  { key: 'wallHitMs', label: 'Wall-hit anti-spam (ms)', min: 50, max: 1000, step: 50 },
  { key: 'wallOpenHits', label: 'Touches to walk through a wall', min: 2, max: 30, step: 1 },
  { key: 'wallVanishHits', label: 'Touches to vanish a wall', min: 3, max: 40, step: 1 },
  { key: 'obstacleCount', label: 'Obstacles on the ground', min: 0, max: 10, step: 1, group: 'Obstacles and hop (admin)' },
  { key: 'hopHeight', label: 'Hop height (px)', min: 64, max: 220, step: 2 },
  { key: 'hopDistance', label: 'Hop distance (px)', min: 60, max: 320, step: 10 },
  { key: 'tapMs', label: 'Hop tap: shorter than (ms)', min: 80, max: 400, step: 10 },
  { key: 'tapPx', label: 'Hop tap: moves less than (px)', min: 4, max: 40, step: 1 },
  { key: 'airSteer', label: 'Air steering (%, 0 = off)', min: 0, max: 100, step: 5 },
  { key: 'walkDrain', label: 'Walk drain (%/s)', min: 0, max: 40, step: 1, group: 'Energy (admin)' },
  { key: 'runDrain', label: 'Run drain (%/s)', min: 0, max: 40, step: 1 },
  { key: 'sprintDrain', label: 'Sprint drain (%/s)', min: 0, max: 60, step: 1 },
  { key: 'energyRegen', label: 'Energy recover (%/s)', min: 0, max: 60, step: 1 },
  { key: 'walkMul', label: 'Walk speed x (out of energy)', min: 0.2, max: 0.9, step: 0.05 },
  { key: 'airSteerDrain', label: 'Air-steer drain (%/s)', min: 0, max: 20, step: 1 },
  { key: 'jumpCost', label: 'Jump cost', min: 0, max: 20, step: 1 },
  { key: 'sprintHold', label: 'Sprint hold (s)', min: 0.2, max: 3, step: 0.1, group: 'Sprint and dive (admin)' },
  { key: 'sprintMin', label: 'Sprint min energy %', min: 0, max: 100, step: 1 },
  { key: 'sprintMul', label: 'Sprint speed x', min: 1.1, max: 3, step: 0.1 },
  { key: 'diveMercyPx', label: 'Dive near-miss margin (px)', min: 0, max: 120, step: 5 },
  { key: 'diveMercyChance', label: 'Dive anyway chance %', min: 0, max: 100, step: 5 },
  { key: 'diveCostSec', label: 'Dive energy cost (sprint-seconds)', min: 0.5, max: 5, step: 0.5 },
  { key: 'diveRecover', label: 'Dive ground recovery (s)', min: 0.2, max: 3, step: 0.1 },
  { key: 'diveHeight', label: 'Dive height (px)', min: 80, max: 280, step: 10 },
  { key: 'diveDistance', label: 'Dive distance (px)', min: 80, max: 400, step: 10 },
  { key: 'doorHits', label: 'Blue balloon hits to open the door', min: 1, max: 8, step: 1, group: 'Board 1 (admin)' },
  { key: 'board3BlueDist', label: 'Board 3 blue distance from the guy (px)', min: 200, max: 800, step: 10, group: 'Board 1 (admin)' },
  { key: 'board3GreenHits', label: 'Board 3 green hits to unlock Run', min: 1, max: 10, step: 1, group: 'Board 1 (admin)' },
  { key: 'board1LimitSecs', label: 'Board 1 balloon time limit (s, 0 = off)', min: 0, max: 8, step: 0.1, group: 'Board 1 (admin)' },
  { key: 'spawnDriftPct', label: 'Spawn drift (% of fall speed)', min: 0, max: 100, step: 1, group: 'Board 1 (admin)' },
  { key: 'board4GreenDrift', label: 'Board 4 green drift speed (px/s)', min: 10, max: 140, step: 1, group: 'Board 4 (admin)' },
  { key: 'board4BlueMul', label: 'Board 4 blue speed (x run speed)', min: 0.5, max: 1.6, step: 0.05 },
  { key: 'board4BlueRange', label: 'Board 4 blue turn range (px, max 400)', min: 100, max: 400, step: 10 },
  { key: 'board4GreenHits', label: 'Board 4 green hits to release the blue', min: 1, max: 10, step: 1 },
  { key: 'board1LaunchH', label: 'Board 1 launch cap (px)', min: 40, max: 200, step: 5, group: 'Board 1 (admin)' },
  { key: 'board1FallMul', label: 'Board 1 gravity / fall x', min: 2, max: 30, step: 0.5 },
  { key: 'board5GreenHits', label: 'Board 5 green hits to unlock Push', min: 1, max: 10, step: 1, group: 'Boards 5-8 (admin)' },
  { key: 'board5BlueY', label: 'Board 5 blue hover height (center y, px)', min: 400, max: 470, step: 2 },
  { key: 'board5PushSpeed', label: 'Board 5 block push speed (px/s)', min: 30, max: 126, step: 2 },
  { key: 'board6GreenHits', label: 'Board 6 clean green hits to unlock Steer', min: 1, max: 10, step: 1 },
  { key: 'board6PopLimit', label: 'Board 6 spike pops that fail the board', min: 1, max: 9, step: 1 },
  { key: 'board6SteerVx', label: 'Steer strength (px/s sideways, max walk 126)', min: 20, max: 126, step: 2 },
  { key: 'board6SpikeW', label: 'Board 6 spike strip width (px)', min: 60, max: 200, step: 10 },
  { key: 'board7GreenHits', label: 'Board 7 clean green hits to unlock the ball', min: 1, max: 10, step: 1 },
  { key: 'board7PopLimit', label: 'Board 7 spike pops that fail the board', min: 1, max: 9, step: 1 },
  { key: 'ballMaxSecs', label: 'Ball: longest roll (s)', min: 1, max: 8, step: 0.5 },
  { key: 'ballCooldownSecs', label: 'Ball: cooldown after a pop-out (s)', min: 0, max: 5, step: 0.5 },
  { key: 'ballDrain', label: 'Ball: energy drain (%/s)', min: 0, max: 40, step: 1 },
  { key: 'board8GreenHits', label: 'Board 8 clean green hits to bring the blue', min: 1, max: 10, step: 1 },
  { key: 'board8PopLimit', label: 'Board 8 spike pops that fail the board', min: 1, max: 9, step: 1 },
  { key: 'board9GreenHits', label: 'Board 9 clean green hits to bring the blue', min: 1, max: 10, step: 1 },
  { key: 'board9PopLimit', label: 'Board 9 spike pops that fail the board', min: 1, max: 9, step: 1 },
  { key: 'board10GreenHits', label: 'Board 10 clean green hits to bring the blue', min: 1, max: 10, step: 1 },
  { key: 'board10PopLimit', label: 'Board 10 spike pops that fail the board', min: 1, max: 9, step: 1 },
  { key: 'board11GreenHits', label: 'Board 11 clean green hits to bring the blue (saves Dive)', min: 1, max: 10, step: 1 },
];

export const TOGGLES = [
  { key: 'rampOn', label: 'Add balloons over time', group: 'Balloons (admin)' },
  { key: 'lightningOn', label: 'Lightning power-up', group: 'Power-ups (admin)' },
  { key: 'board1WalkOnly', label: 'Board 1 walk only (players always)', group: 'Board 1 (admin)' },
  { key: 'board1Extras', label: 'Board 1 extras: wall gems, Lightning, random power-ups, 2nd color', group: 'Board 1 (admin)' },
  { key: 'wallGems', label: 'Wall gems', group: 'Wall gems (admin)' },
  { key: 'wallBreakOn', label: 'Wall breaking', group: 'Wall gems (admin)' },
  { key: 'energyOn', label: 'Energy pool', group: 'Energy (admin)' },
  { key: 'showEnergy', label: 'Energy bar', group: 'Energy (admin)' },
  { key: 'sprintOn', label: 'Sprint', group: 'Sprint and dive (admin)' },
  { key: 'diveOn', label: 'Dive', group: 'Sprint and dive (admin)' },
  { key: 'winGateOn', label: 'Level-1 win gate', group: 'Level up (admin)' },
  { key: 'boardOn', label: 'Level 1-2 board', group: 'Level up (admin)' },
  { key: 'showHidden', label: 'Show hidden figures', group: 'Play' },
  { key: 'sound', label: 'Pop sound on hit', group: 'Play' },
  { key: 'showColors', label: 'Show balloon colors', group: 'Show on screen' },
  { key: 'showHits', label: 'Hit count', group: 'Show on screen' },
  { key: 'showBest', label: 'High score', group: 'Show on screen' },
  { key: 'showGems', label: 'Gem counter', group: 'Show on screen' },
  { key: 'showLines', label: 'Background lines', group: 'Show on screen' },
  { key: 'showTimer', label: 'Time-to-ground timer (admin only)', group: 'Show on screen' },
  { key: 'showArrow', label: 'Off-screen balloon arrow', group: 'Show on screen' },
  { key: 'showHitHint', label: 'Run hint text', group: 'Show on screen' },
  { key: 'showGameOver', label: 'Game-over panel text', group: 'Show on screen' },
  { key: 'showVersion', label: 'Version label', group: 'Show on screen' },
];

// 5.1 next-build features (admin). Rendered as their own gear group.
// The counter-cutoff row is locked shipped text, not a control, so the 5.0.1
// layout fix can never be turned off.
export const NEXT_BUILD_CONTROLS = [
  { key: 'puAutoCollect', label: 'Blinking power-up auto-collect', type: 'toggle' },
  { key: 'fiveHitRespawn', label: 'Five-hit respawn', type: 'toggle' },
  { key: 'lateralNudge', label: 'Lateral nudge', type: 'toggle' },
  { key: 'lateralNudgePx', label: 'Lateral nudge (px per side hit)', type: 'slider', min: 0, max: 80, step: 1 },
  { key: 'scrollTimeMarks', label: 'Scroll markers as time', type: 'toggle' },
  { key: 'levelBreaksOn', label: 'Level breaks', type: 'toggle' },
  { key: 'topBoardPuOn', label: 'Top-of-board power-up', type: 'toggle' },
  { key: 'topBoardPuMax', label: 'Top-of-board power-ups per board', type: 'slider', min: 0, max: 5, step: 1 },
  { key: 'clearWallsOnGameOver', label: 'Clear walls on Game Over', type: 'toggle' },
];

// Admin toggle has full control and overrides the level-table slot.
// The table is still readable for a later player auto-unlock (slots are null).
export function featureOn(key, s = current) {
  if (typeof s[key] === 'boolean') return !!s[key];
  return levelFeatureSlot(s.level, key) === true;
}

// Auto helper (admin): three controls per color, drawn together in the gear panel.
const cap = (id) => id[0].toUpperCase() + id.slice(1);
export const HELPER_CONTROLS = BALLOON_KINDS.flatMap((k) => [
  { key: `helperOn_${k.id}`, label: `${cap(k.id)} helper (${k.label})`, type: 'toggle', kind: k.id },
  { key: `helperVis_${k.id}`, label: `${cap(k.id)} helper visible`, type: 'toggle', kind: k.id },
  { key: `helperAbility_${k.id}`, label: `${cap(k.id)} helper ability (50 = main character)`, type: 'slider', min: 0, max: 100, step: 5, kind: k.id },
]);

let current = load();
const listeners = new Set();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || '{}');
    const out = { ...DEFAULTS };
    for (const k of Object.keys(DEFAULTS)) {
      if (k in raw && typeof raw[k] === typeof DEFAULTS[k]) out[k] = raw[k];
    }
    return out;
  } catch (e) {
    return { ...DEFAULTS };
  }
}

function save() {
  try { localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(current)); } catch (e) { /* private mode */ }
}

export const getSettings = () => current;

export function setSetting(key, value) {
  if (!(key in DEFAULTS)) return;
  current = { ...current, [key]: value };
  save();
  for (const fn of listeners) fn(current, key);
}

export function restoreDefaults() {
  current = { ...DEFAULTS };
  save();
  for (const fn of listeners) fn(current, '*');
}

export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}


// 5.2: one settings set, filtered by viewer. Player-usable = the Play / Show
// on screen toggles, except showHidden (its default comment marks it admin:
// it reveals hidden figures without finding them). Filtering never writes a setting.
export const PLAYER_TOGGLE_KEYS = [
  'sound',
  'showColors', 'showHits', 'showBest', 'showGems', 'showLines',
  'showArrow', 'showHitHint', 'showGameOver', 'showVersion',
];
export const isPlayerToggle = (key) => PLAYER_TOGGLE_KEYS.includes(key);

export const STORAGE_ADMIN_VIEW = 'balloon3.adminView.v1';
const adminListeners = new Set();

function persistAdminView(on) {
  try {
    if (on) localStorage.setItem(STORAGE_ADMIN_VIEW, '1');
    else localStorage.removeItem(STORAGE_ADMIN_VIEW);
  } catch (e) { /* private mode */ }
}

function adminFlagFromUrl() {
  if (typeof location === 'undefined') return null;
  const q = new URLSearchParams(location.search);
  const hash = (location.hash || '').replace(/^#/, '').toLowerCase();
  const raw = q.has('admin') ? q.get('admin') : (hash === 'admin' || hash === 'player' ? hash : null);
  if (raw === null) return null;
  if (raw === '0' || raw === 'false' || raw === 'off' || raw === 'player') return false;
  return true; // present, 1, true, yes, or #admin
}

function loadAdminView() {
  const fromUrl = adminFlagFromUrl();
  if (fromUrl === false) { persistAdminView(false); return false; }
  if (fromUrl === true) { persistAdminView(true); return true; }
  try { return localStorage.getItem(STORAGE_ADMIN_VIEW) === '1'; } catch (e) { return false; }
}

function applyAdminDom() {
  if (typeof document === 'undefined') return;
  const on = !!adminView;
  document.documentElement.classList.toggle('admin-view', on);
  if (document.body) document.body.classList.toggle('admin-view', on);
  const show = (id) => { const el = document.getElementById(id); if (el) el.hidden = !on; };
  show('admin-banner');
  show('admin-panel-banner');
}

let adminView = loadAdminView();
applyAdminDom();

export const isAdminView = () => adminView;

export function setAdminView(on) {
  const next = !!on;
  if (next === adminView) return;
  adminView = next;
  persistAdminView(adminView);
  applyAdminDom();
  for (const fn of adminListeners) fn(adminView);
}

export function onAdminViewChange(fn) {
  adminListeners.add(fn);
  return () => adminListeners.delete(fn);
}

// Entry: ?admin=1 or #admin (persisted). Exit: ?admin=0, #player, or the
// "Exit admin view" button. Hidden gesture: five taps on the version label
// within 3 seconds. The default player URL with no storage is always player view.
export function bindAdminEntry() {
  if (typeof window === 'undefined') return;
  const onNav = () => {
    const flag = adminFlagFromUrl();
    if (flag !== null) setAdminView(flag);
  };
  window.addEventListener('hashchange', onNav);
  window.addEventListener('popstate', onNav);
  const el = document.getElementById('version-label');
  if (!el) return;
  let taps = [];
  el.addEventListener('click', () => {
    const now = Date.now();
    taps = taps.filter((t) => now - t < 3000);
    taps.push(now);
    if (taps.length >= 5) { taps = []; setAdminView(true); }
  });
}
