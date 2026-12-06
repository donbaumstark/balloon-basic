// Per-level wall-break saves and board progress (5.0).
import { STORAGE_WALLS, STORAGE_PROGRESS } from './config.js?v=20261201v5cjj';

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
    // 5.4: boards passed through the level-up card (1-100).
    // 5.5: Jump, unlocked by the fifth green hit on board 2. Saved for good.
    jump: p.jump === true,
    // 5.6: Run, unlocked by the fifth green hit on board 3. Saved for good.
    run: p.run === true,
    // 5.8-5.10 (boards 5-7): Push, Steer and Ball, each unlocked by the fifth green hit there. Saved for good.
    push: p.push === true,
    steer: p.steer === true,
    ball: p.ball === true,
    // 5.7.4 (board 11): Dive, unlocked by the fifth green hit there. Saved for good.
    dive: p.dive === true,
    cleared: Array.isArray(p.cleared) ? p.cleared.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 100) : [],
  };
}

export function saveProgress(patch) {
  const cur = loadProgress();
  write(STORAGE_PROGRESS, { ...cur, ...patch });
}

// 5.5: abilities. Jump is unlocked on board 2; anyone who reached board 3 had hop there already.
export const hasJump = (p = loadProgress()) => p.jump === true || p.reached >= 3;
export function markJump() { if (loadProgress().jump !== true) saveProgress({ jump: true }); }
// 5.6: Run is unlocked on board 3 (plain run only: sprint and the sprint dive stay locked there); older saves that already reached board 4 had it.
export const hasRun = (p = loadProgress()) => p.run === true || p.reached >= 4;
export function markRun() { if (loadProgress().run !== true) saveProgress({ run: true }); }
// 5.8: Push (board 5), 5.9: Steer (board 6), 5.10: Ball (board 7). Saves that already reached the next board count them as earned.
export const hasPush = (p = loadProgress()) => p.push === true || p.reached >= 6;
export function markPush() { if (loadProgress().push !== true) saveProgress({ push: true }); }
export const hasSteer = (p = loadProgress()) => p.steer === true || p.reached >= 7;
export function markSteer() { if (loadProgress().steer !== true) saveProgress({ steer: true }); }
export const hasBall = (p = loadProgress()) => p.ball === true || p.reached >= 8;
export function markBall() { if (loadProgress().ball !== true) saveProgress({ ball: true }); }

export const hasDive = (p = loadProgress()) => p.dive === true || p.reached >= 12;
export function markDive() { if (loadProgress().dive !== true) saveProgress({ dive: true }); }

// 5.4: record a board as cleared (the level-up card / board pass).
export function markCleared(n) {
  const cur = loadProgress();
  const b = Math.round(Number(n));
  if (!Number.isInteger(b) || b < 1 || b > 100 || cur.cleared.includes(b)) return;
  saveProgress({ cleared: [...cur.cleared, b].sort((a, c) => a - c) });
}

// 5.4: boards the player has cleared, ascending. Saves from before this build did
// not record them, so every board below the highest one reached (or the current
// board) counts as cleared: someone who is on board 2 has cleared board 1.
export function clearedBoards(current = 1) {
  const p = loadProgress();
  const top = Math.max(p.reached, Math.round(Number(current)) || 1);
  const set = new Set(p.cleared);
  for (let i = 1; i < top; i += 1) set.add(i);
  return [...set].sort((a, c) => a - c);
}
