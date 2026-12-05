// 5.7.31 saved progress for stars. On this device only (localStorage, namespaced key). Per calendar date played we keep the BEST stars and the BEST Sara smiles;
// a replay can only raise them. Total stars = the sum of the best per date. STARS.unlocks (config.js) will later gate things (e.g. the Spark board) on that total.
// Autoplay and test runs never write (myday.js decides with mdSaveOff). Every storage call is in try/catch so private mode / blocked storage never crashes the game.
import { STARS } from './config.js?v=20261201v5cij';

export const STARS_KEY = 'balloon3.stars.v1';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const int = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(n) || 0)));
const store = () => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch (e) { return null; } };

export function loadStarSave(ls = store()) {
  const out = { v: 1, days: {} };
  try {
    const r = JSON.parse((ls && ls.getItem(STARS_KEY)) || 'null');
    if (r && typeof r === 'object' && r.days && typeof r.days === 'object') {
      for (const [d, e] of Object.entries(r.days)) if (DATE_RE.test(d) && e && typeof e === 'object') out.days[d] = { stars: int(e.stars, 0, 3), smiles: int(e.smiles, 0, 99), at: typeof e.at === 'string' ? e.at.slice(0, 30) : '' };
    }
  } catch (e) { /* unreadable or blocked: start empty */ }
  return out;
}
export const totalStars = (save) => Object.values((save && save.days) || {}).reduce((s, e) => s + (e.stars || 0), 0);

// Record one finished day. write:false (autoplay / tests) only reads: best and total come from what is already saved and nothing is claimed as new.
export function recordDay(date, stars, smiles, { write = true, ls = store(), nowIso = '' } = {}) {
  const save = loadStarSave(ls), valid = DATE_RE.test(String(date || '')), prev = valid ? save.days[date] : null;
  const s = int(stars, 0, 3), m = int(smiles, 0, 99), prevBest = prev ? prev.stars : 0, prevSmiles = prev ? prev.smiles : 0;
  const r = { date: valid ? date : '', valid, prevBest, prevSmiles, best: prevBest, bestSmiles: prevSmiles, newBest: false, newBestSmiles: false, total: totalStars(save), saved: false };
  if (!valid || !write) return r;
  r.best = Math.max(prevBest, s); r.bestSmiles = Math.max(prevSmiles, m);
  r.newBest = s > prevBest; r.newBestSmiles = m > prevSmiles;
  save.days[date] = { stars: r.best, smiles: r.bestSmiles, at: (r.newBest || r.newBestSmiles || !prev) ? String(nowIso || '') : (prev.at || '') };
  r.total = totalStars(save);
  try { if (ls) { ls.setItem(STARS_KEY, JSON.stringify({ v: 1, days: save.days })); r.saved = true; } } catch (e) { /* private mode: play on, nothing saved */ }
  return r;
}
// placeholder for later: which unlocks the total has reached. STARS.unlocks is [] on purpose (no unlock yet, no UI for locked items).
export const unlocksReached = (total) => (Array.isArray(STARS.unlocks) ? STARS.unlocks : []).filter((u) => u && Number.isFinite(u.stars) && total >= u.stars);
