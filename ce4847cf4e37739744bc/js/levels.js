// Balloon 3.0 level design toggles (admin only, never shown to the player).
// 3.0 had no level concept; this is the minimal one: an admin "Editing level N"
// setting (1-100, the age-based framework in BUILD-PLAN.md: level N = age N),
// which is also the level played. Each level stores four on/off switches in
// balloon3.levels.v1. Missing = on, so play is unchanged until Don turns
// something off. No progression or player level select yet.
import { STORAGE_LEVELS } from './config.js?v=20261201v3m';

export const LEVEL_MIN = 1;
export const LEVEL_MAX = 100;
export const LEVEL_TOGGLES = [
  { key: 'obstacles', label: 'Obstacles' },
  { key: 'gems', label: 'Gems' },
  { key: 'timers', label: 'Countdown timers (time to ground)' },
  { key: 'arrows', label: 'Off-screen balloon arrows' },
];
const DEFAULT_TOGGLES = Object.fromEntries(LEVEL_TOGGLES.map((t) => [t.key, true]));

let store = load();
const listeners = new Set();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_LEVELS) || '{}');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch (e) { return {}; }
}
function save() {
  try { localStorage.setItem(STORAGE_LEVELS, JSON.stringify(store)); } catch (e) { /* private mode */ }
}

export const clampLevel = (n) => Math.max(LEVEL_MIN, Math.min(LEVEL_MAX, Math.round(Number(n) || LEVEL_MIN)));

export function getLevelToggles(n) {
  const saved = store[String(clampLevel(n))] || {};
  const out = { ...DEFAULT_TOGGLES };
  for (const k of Object.keys(out)) if (typeof saved[k] === 'boolean') out[k] = saved[k];
  return out;
}

export function setLevelToggle(n, key, value) {
  if (!(key in DEFAULT_TOGGLES)) return;
  const id = String(clampLevel(n));
  store = { ...store, [id]: { ...getLevelToggles(id), [key]: !!value } };
  save();
  for (const fn of listeners) fn(clampLevel(n), key, !!value);
}

export function allLevels() { return JSON.parse(JSON.stringify(store)); }
export function onLevelChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
