// Per-level wall-break saves and board progress (5.0).
import { STORAGE_WALLS, STORAGE_PROGRESS } from './config.js?v=20261201v5c';

function read(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '{}');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch (e) { return {}; }
}
function write(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ }
}

export function loadWalls(level) {
  const all = read(STORAGE_WALLS);
  const row = all[String(level)] || {};
  const one = (side) => {
    const w = row[side] || {};
    const stage = w.stage === 'open' || w.stage === 'gone' ? w.stage : 'solid';
    const hits = stage === 'gone' ? Math.max(20, Number(w.hits) || 20)
      : stage === 'open' ? Math.max(10, Number(w.hits) || 10)
      : 0;
    return { stage, hits };
  };
  return { left: one('left'), right: one('right') };
}

export function saveWall(level, side, data) {
  const all = read(STORAGE_WALLS);
  const key = String(level);
  all[key] = all[key] || {};
  all[key][side] = { stage: data.stage, hits: data.hits };
  write(STORAGE_WALLS, all);
}

export function clearWalls() {
  try { localStorage.removeItem(STORAGE_WALLS); } catch (e) { /* private mode */ }
}

export function loadProgress() {
  const p = read(STORAGE_PROGRESS);
  return {
    reached: Math.max(1, Number(p.reached) || 1),
    foundHelpers: Array.isArray(p.foundHelpers) ? p.foundHelpers.filter((x) => typeof x === 'string') : [],
  };
}

export function saveProgress(patch) {
  const cur = loadProgress();
  write(STORAGE_PROGRESS, { ...cur, ...patch });
}
