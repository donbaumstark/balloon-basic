import { BALLOON_TYPES, STORAGE_SETTINGS } from './config.js?v=2026113020c';

export const COLOR_CHOICES = [
  ['Red', '#e5484d'], ['Yellow', '#f2c94c'], ['Green', '#46a758'],
  ['Blue', '#3e8ed0'], ['Purple', '#8e4ec6'], ['Orange', '#f76b15'], ['Pink', '#e93d82'],
];

export const DEFAULTS = {
  balloonColor: BALLOON_TYPES[0].color,
  balloonGravity: BALLOON_TYPES[0].gravity,
  balloonRadius: BALLOON_TYPES[0].radius,
  hitPower: 560,
  sidePush: 160,
  runSpeed: 280,
  jumpStrength: 560,
  midAirRehits: false,
  sound: true,
  showHits: true,
  showBest: true,
  showTimer: true,
  showJoystick: true,
  showHitHint: true,
  showGameOver: true,
  showVersion: true,
};

export const SLIDERS = [
  { key: 'balloonGravity', label: 'Balloon fall speed (gravity)', min: 10, max: 800, step: 10 },
  { key: 'balloonRadius', label: 'Balloon size (hitbox radius)', min: 20, max: 60, step: 1 },
  { key: 'hitPower', label: 'Hit power', min: 250, max: 900, step: 10 },
  { key: 'sidePush', label: 'Side push on hit', min: 0, max: 400, step: 10 },
  { key: 'runSpeed', label: 'Guy run speed', min: 100, max: 600, step: 10 },
  { key: 'jumpStrength', label: 'Guy jump strength', min: 250, max: 900, step: 10 },
];

export const TOGGLES = [
  { key: 'midAirRehits', label: 'Mid-air re-hits', group: 'Play' },
  { key: 'sound', label: 'Pop sound on hit', group: 'Play' },
  { key: 'showHits', label: 'Hit count', group: 'Show on screen' },
  { key: 'showBest', label: 'High score', group: 'Show on screen' },
  { key: 'showTimer', label: 'Time-to-ground timer', group: 'Show on screen' },
  { key: 'showJoystick', label: 'Joystick graphic', group: 'Show on screen' },
  { key: 'showHitHint', label: 'Hit-zone hint', group: 'Show on screen' },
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
