// Admin-only level builder. A level is a saved set of the stage-one
// slider values (balloon colors and drop speeds, arm speed, hit
// strength, intensity, fatigue) plus the hits needed to reach the next
// level. Levels live in localStorage on this device only.
//
// Two-arm rule: a level only stores slider values inside the normal
// slider ranges. Fatigue only slows an arm; nothing here can disable or
// remove an arm.

import { getSettings, setSetting } from './settings.js?v=20261130j';

export const LEVEL_KEYS = [
  'greenCount', 'yellowCount', 'redCount',
  'greenSpeed', 'yellowSpeed', 'redSpeed',
  'armSpeed', 'hitStrength', 'intensity', 'fatigue',
];

export const DEFAULT_HITS_TO_ADVANCE = 10;
const STORAGE_KEY = 'balloon-admin-levels';

let data = { levels: [], playing: false, index: 0, before: null };
const listeners = new Set();

function cleanHits(n) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(1, Math.min(999, v)) : DEFAULT_HITS_TO_ADVANCE;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.levels)) return;
    data.levels = parsed.levels
      .filter((l) => l && typeof l === 'object' && l.values)
      .map((l) => ({ values: pick(l.values), hitsToAdvance: cleanHits(l.hitsToAdvance) }));
    data.playing = !!parsed.playing && data.levels.length > 0;
    data.index = Math.max(0, Math.min(data.levels.length - 1, Number(parsed.index) || 0));
    data.before = parsed.before && typeof parsed.before === 'object' ? pick(parsed.before) : null;
  } catch {
    // Keep the empty list.
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Private mode: keep in memory only.
  }
  for (const fn of listeners) fn(getLevelState());
}

function pick(values) {
  const out = {};
  for (const key of LEVEL_KEYS) {
    if (values && values[key] != null && Number.isFinite(Number(values[key]))) out[key] = Number(values[key]);
  }
  return out;
}

function applyValues(values) {
  // Lower color counts first, then raise, so the 10-balloon cap never
  // trims a color the level asks for and balloons already in the air
  // stay up.
  const now = getSettings();
  const counts = ['greenCount', 'yellowCount', 'redCount'].filter((k) => values[k] != null);
  for (const key of counts) if (values[key] < now[key]) setSetting(key, values[key]);
  for (const key of counts) if (values[key] > now[key]) setSetting(key, values[key]);
  for (const key of LEVEL_KEYS) {
    if (!counts.includes(key) && values[key] != null) setSetting(key, values[key]);
  }
}

load();

export function getLevelState() {
  return {
    levels: data.levels.map((l, i) => ({ number: i + 1, hitsToAdvance: l.hitsToAdvance, values: { ...l.values } })),
    playing: data.playing,
    index: data.index,
    number: data.index + 1,
    total: data.levels.length,
    hitsToAdvance: data.levels[data.index]?.hitsToAdvance ?? null,
  };
}

export function onLevelsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function addLevelFromSliders(hitsToAdvance = DEFAULT_HITS_TO_ADVANCE) {
  data.levels.push({ values: pick(getSettings()), hitsToAdvance: cleanHits(hitsToAdvance) });
  save();
  return data.levels.length;
}

export function updateLevelFromSliders(i) {
  if (!data.levels[i]) return;
  data.levels[i].values = pick(getSettings());
  save();
}

export function setLevelHits(i, n) {
  if (!data.levels[i]) return;
  data.levels[i].hitsToAdvance = cleanHits(n);
  save();
}

export function loadLevelIntoSliders(i) {
  if (!data.levels[i]) return;
  applyValues(data.levels[i].values);
}

export function deleteLevel(i) {
  if (!data.levels[i]) return;
  data.levels.splice(i, 1);
  if (!data.levels.length) {
    stopLevels();
    return;
  }
  if (data.index >= data.levels.length) data.index = data.levels.length - 1;
  save();
}

export function moveLevel(i, dir) {
  const j = i + dir;
  if (!data.levels[i] || !data.levels[j]) return;
  [data.levels[i], data.levels[j]] = [data.levels[j], data.levels[i]];
  save();
}

// Start at Level 1. The sliders as they were are kept and put back on Stop.
export function startLevels() {
  if (!data.levels.length) return false;
  if (!data.playing) data.before = pick(getSettings());
  data.playing = true;
  data.index = 0;
  applyValues(data.levels[0].values);
  save();
  return true;
}

export function goToLevel(i) {
  if (!data.playing || !data.levels[i]) return false;
  data.index = i;
  applyValues(data.levels[i].values);
  save();
  return true;
}

// Returns the new level number, or null on the last level.
export function advanceLevel() {
  if (!data.playing) return null;
  if (data.index + 1 >= data.levels.length) return null;
  goToLevel(data.index + 1);
  return data.index + 1;
}

export function stopLevels() {
  const before = data.before;
  data.playing = false;
  data.index = 0;
  data.before = null;
  if (before) applyValues(before);
  save();
}
