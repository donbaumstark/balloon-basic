import { BALLOON_TYPES, BALLOON_KINDS, MAX_BALLOONS, STORAGE_SETTINGS } from './config.js?v=20261201v3p';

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
  ...Object.fromEntries(BALLOON_KINDS.flatMap((k) => [[`fall_${k.id}`, k.fallTime], [`rise_${k.id}`, k.rise]])),
  balloonRadius: BALLOON_TYPES[0].radius,
  runSpeed: 280,
  gemCount: 6,        // gems on the ground at once
  gemSpacing: 140,    // min px between gems
  powerupEvery: 12,   // s between power-ups on the ground (0 = off)
  powerupSecs: 8,     // how long a timed power-up lasts
  obstacleCount: 5,   // crates / low walls / puddles across the world
  hopHeight: 80,      // px (quick tap on the left/right half of the screen = side hop)
  hopDistance: 130,   // px a side hop carries him sideways
  tapMs: 200,         // a press shorter than this (and moving less than tapPx) is a hop tap
  tapPx: 14,          // finger movement (px) that turns a press into a run
  airSteer: 50,       // % mid-air hop steering (hold eases air vx, air tap nudges); 0 = off
  sound: true,
  showHits: true,
  showBest: true,
  showGems: true,
  showTimer: true,
  // One helper per balloon color (Dec 1 10:16 AM ET): on/off (default off), visible (default off, Don 10:37 AM ET),
  // ability 0-100 where the main character sits at 50 (multiplier = ability / 50). Shared speed / miss % removed.
  ...Object.fromEntries(BALLOON_KINDS.flatMap((k) => [[`helperOn_${k.id}`, false], [`helperVis_${k.id}`, false], [`helperAbility_${k.id}`, 25]])),
  showArrow: true,
  showHitHint: true,
  showGameOver: true,
  showVersion: true,
};

export const SLIDERS = [
  { key: 'startBalloons', label: 'Balloons at the start', min: 1, max: MAX_BALLOONS, step: 1, group: 'Balloons (admin)' },
  { key: 'maxBalloons', label: 'Most balloons in play', min: 1, max: MAX_BALLOONS, step: 1 },
  { key: 'rampEvery', label: 'Add a balloon every (s)', min: 5, max: 120, step: 1 },
  { key: 'fallScale', label: 'All colors: fall time (%)', min: 10, max: 300, step: 5, group: 'Speed dynamic per color (admin)' },
  { key: 'riseScale', label: 'All colors: max height (%)', min: 10, max: 200, step: 5 },
  ...BALLOON_KINDS.flatMap((k) => [
    { key: `fall_${k.id}`, label: `${k.label} (${k.id}): fall time (s)`, min: 3, max: 120, step: 1, kind: k.id },
    { key: `rise_${k.id}`, label: `${k.label} (${k.id}): max height (px)`, min: 40, max: 640, step: 10, kind: k.id },
  ]),
  { key: 'balloonRadius', label: 'Balloon size (hitbox radius)', min: 20, max: 60, step: 1, group: 'Balloon and guy' },
  { key: 'runSpeed', label: 'Guy run speed', min: 100, max: 600, step: 10 },
  { key: 'gemCount', label: 'Gems on the ground', min: 1, max: 20, step: 1, group: 'Gems (admin)' },
  { key: 'gemSpacing', label: 'Min gap between gems (px)', min: 40, max: 400, step: 10 },
  { key: 'powerupEvery', label: 'Power-up every (s, 0 = off)', min: 0, max: 60, step: 1, group: 'Power-ups (admin)' },
  { key: 'powerupSecs', label: 'Power-up lasts (s)', min: 2, max: 20, step: 1 },
  { key: 'obstacleCount', label: 'Obstacles on the ground', min: 0, max: 10, step: 1, group: 'Obstacles and hop (admin)' },
  { key: 'hopHeight', label: 'Hop height (px)', min: 64, max: 220, step: 2 },
  { key: 'hopDistance', label: 'Hop distance (px)', min: 60, max: 320, step: 10 },
  { key: 'tapMs', label: 'Hop tap: shorter than (ms)', min: 80, max: 400, step: 10 },
  { key: 'tapPx', label: 'Hop tap: moves less than (px)', min: 4, max: 40, step: 1 },
  { key: 'airSteer', label: 'Air steering (%, 0 = off)', min: 0, max: 100, step: 5 },
];

export const TOGGLES = [
  { key: 'rampOn', label: 'Add balloons over time', group: 'Balloons (admin)' },
  { key: 'sound', label: 'Pop sound on hit', group: 'Play' },
  { key: 'showColors', label: 'Show balloon colors', group: 'Show on screen' },
  { key: 'showHits', label: 'Hit count', group: 'Show on screen' },
  { key: 'showBest', label: 'High score', group: 'Show on screen' },
  { key: 'showGems', label: 'Gem counter', group: 'Show on screen' },
  { key: 'showTimer', label: 'Time-to-ground timer', group: 'Show on screen' },
  { key: 'showArrow', label: 'Off-screen balloon arrow', group: 'Show on screen' },
  { key: 'showHitHint', label: 'Run hint text', group: 'Show on screen' },
  { key: 'showGameOver', label: 'Game-over panel text', group: 'Show on screen' },
  { key: 'showVersion', label: 'Version label', group: 'Show on screen' },
];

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
