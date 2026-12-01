import { BALLOON_TYPES, STORAGE_SETTINGS } from './config.js?v=20261201v3f';

export const COLOR_CHOICES = [
  ['Red', '#e5484d'], ['Yellow', '#f2c94c'], ['Green', '#46a758'],
  ['Blue', '#3e8ed0'], ['Purple', '#8e4ec6'], ['Orange', '#f76b15'], ['Pink', '#e93d82'],
];

export const DEFAULTS = {
  balloonColor: BALLOON_TYPES[0].color,
  fallTime: 30,       // seconds from the ceiling to the ground (speed dynamic)
  riseHeight: 420,    // px the balloon climbs after a touch (speed dynamic)
  balloonRadius: BALLOON_TYPES[0].radius,
  runSpeed: 280,
  gemCount: 6,        // gems on the ground at once
  gemSpacing: 140,    // min px between gems
  sound: true,
  showHits: true,
  showBest: true,
  showGems: true,
  showTimer: true,
  showArrow: true,
  showHitHint: true,
  showGameOver: true,
  showVersion: true,
};

export const SLIDERS = [
  { key: 'fallTime', label: 'Fall time, top to ground (s)', min: 3, max: 120, step: 1 },
  { key: 'riseHeight', label: 'Rise height after a touch (px)', min: 40, max: 640, step: 10 },
  { key: 'balloonRadius', label: 'Balloon size (hitbox radius)', min: 20, max: 60, step: 1 },
  { key: 'runSpeed', label: 'Guy run speed', min: 100, max: 600, step: 10 },
  { key: 'gemCount', label: 'Gems on the ground', min: 1, max: 20, step: 1 },
  { key: 'gemSpacing', label: 'Min gap between gems (px)', min: 40, max: 400, step: 10 },
];

export const TOGGLES = [
  { key: 'sound', label: 'Pop sound on hit', group: 'Play' },
  { key: 'showHits', label: 'Hit count', group: 'Show on screen' },
  { key: 'showBest', label: 'High score', group: 'Show on screen' },
  { key: 'showGems', label: 'Gem counter', group: 'Show on screen' },
  { key: 'showTimer', label: 'Time-to-ground timer', group: 'Show on screen' },
  { key: 'showArrow', label: 'Off-screen balloon arrow', group: 'Show on screen' },
  { key: 'showHitHint', label: 'Run hint text', group: 'Show on screen' },
  { key: 'showGameOver', label: 'Game-over panel text', group: 'Show on screen' },
  { key: 'showVersion', label: 'Version label', group: 'Show on screen' },
];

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
