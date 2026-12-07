// Balloon 4.0 level design toggles (admin only, never shown to the player).
// An admin "Editing level N" setting (1-100, the age-based framework in
// BUILD-PLAN.md: level N = age N), which is also the level played. Each level
// stores four on/off switches in balloon3.levels.v1. Missing keys default on,
// except level 1 starts with obstacles and ground gems off (Don, Dec 1 2026).
// No progression or player level select yet.
import { STORAGE_LEVELS } from './config.js?v=20261201v5cka';

export const LEVEL_MIN = 1;
export const LEVEL_MAX = 100;
export const LEVEL_TOGGLES = [
  { key: 'obstacles', label: 'Obstacles' },
  { key: 'gems', label: 'Gems' },
  { key: 'timers', label: 'Countdown timers (time to ground)' },
  { key: 'arrows', label: 'Off-screen balloon arrows' },
];
const DEFAULT_TOGGLES = Object.fromEntries(LEVEL_TOGGLES.map((t) => [t.key, true]));
// Starting level (level 1): no crates / low walls / puddles, no extra ground gems.
// Other levels stay all-on until Don turns something off. A saved value always wins.
const LEVEL_START_DEFAULTS = { 1: { obstacles: false, gems: false } };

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
  const id = clampLevel(n);
  const saved = store[String(id)] || {};
  const out = { ...DEFAULT_TOGGLES, ...(LEVEL_START_DEFAULTS[id] || {}) };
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
