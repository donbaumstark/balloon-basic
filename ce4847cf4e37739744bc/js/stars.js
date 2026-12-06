// 5.7.31 saved progress for stars. On this device only (localStorage, namespaced key). Per calendar date played we keep the BEST stars and the BEST Sara smiles;
// a replay can only raise them. Total stars = the sum of the best per date. STARS.unlocks (config.js) gates things on that total (5.7.32: the LED beanie).
// Autoplay and test runs never write (myday.js decides with mdSaveOff). Every storage call is in try/catch so private mode / blocked storage never crashes the game.
import { STARS } from './config.js?v=20261201v5cir';

export const STARS_KEY = 'balloon3.stars.v1';
export const HAT_KEY = 'balloon3.hat.v1';   // 5.7.32/5.7.34: which hat is worn (see loadHatChoice)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const int = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(n) || 0)));
const store = () => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch (e) { return null; } };

export function loadStarSave(ls = store()) {
  const out = { v: 1, days: {}, seen: {} };
  try {
    const r = JSON.parse((ls && ls.getItem(STARS_KEY)) || 'null');
    if (r && typeof r === 'object') {
      if (r.days && typeof r.days === 'object') for (const [d, e] of Object.entries(r.days)) if (DATE_RE.test(d) && e && typeof e === 'object') out.days[d] = { stars: int(e.stars, 0, 3), smiles: int(e.smiles, 0, 99), at: typeof e.at === 'string' ? e.at.slice(0, 30) : '' };
      if (r.seen && typeof r.seen === 'object') for (const [k, v] of Object.entries(r.seen)) if (/^[A-Za-z0-9_-]{1,24}$/.test(k)) out.seen[k] = typeof v === 'string' ? v.slice(0, 30) : '1';   // unlock messages already shown
    }
  } catch (e) { /* unreadable or blocked: start empty */ }
  return out;
}
export const totalStars = (save) => Object.values((save && save.days) || {}).reduce((s, e) => s + (e.stars || 0), 0);

// debug only: ?stars=N (with ?debug in the URL) pretends N extra stars from other dates, never saved. A normal URL cannot use it.
export function debugSeed() {
  try { const q = new URLSearchParams(location.search), n = q.get('stars'); if (q.has('debug') && n != null && /^\d{1,3}$/.test(n)) return Number(n); } catch (e) { /* no location */ }
  return 0;
}
export const unlockList = () => (Array.isArray(STARS.unlocks) ? STARS.unlocks : []).filter((u) => u && typeof u.id === 'string' && Number.isFinite(u.stars)).slice().sort((a, b) => a.stars - b.stars);
export const unlocksReached = (total) => unlockList().filter((u) => total >= u.stars);
export const nextUnlock = (total) => unlockList().find((u) => total < u.stars) || null;

// 5.8.0 the Spark cut scene is shown once per device (debug, autoplay and test runs never write this: myday.js decides)
export const SPARK_KEY = 'balloon3.spark.v1';
export const sparkSeen = (ls = store()) => { try { const r = JSON.parse((ls && ls.getItem(SPARK_KEY)) || 'null'); return !!(r && r.seen); } catch (e) { return false; } };
export function markSparkSeen(ls = store()) { try { if (ls) { ls.setItem(SPARK_KEY, JSON.stringify({ v: 1, seen: true })); return true; } } catch (e) { /* private mode */ } return false; }

// 5.7.38 the Unlocks screen (read only): every unlock in order with its state. fromTomorrow = earned at today's report and its perk (a note) starts next day.
export function unlockRows(total, fromTomorrow = []) {
  const list = unlockList(), ft = new Set(fromTomorrow || []), t = Math.max(0, Math.round(Number(total) || 0)), nx = nextUnlock(t);
  return list.map((u) => { const earned = t >= u.stars; return { id: u.id, name: u.name, stars: u.stars, earned, fromTomorrow: earned && !!u.note && ft.has(u.id), left: earned ? 0 : u.stars - t, isNext: !!nx && nx.id === u.id, note: u.note || '' }; });
}
// the bar to the next unlock: have / need (full and "All unlocks earned" when nothing is left)
export function unlockBar(total) {
  const t = Math.max(0, Math.round(Number(total) || 0)), nx = nextUnlock(t);
  return nx ? { have: Math.min(t, nx.stars), need: nx.stars, frac: Math.min(1, t / nx.stars), next: nx, label: `Next unlock: ${nx.name}, ${Math.min(t, nx.stars)}/${nx.stars} stars` } : { have: t, need: t, frac: 1, next: null, label: 'All unlocks earned' };
}

// where things stand right now (read only): the total, what it has unlocked, what is next
export function progressNow({ ls = store(), seed = 0 } = {}) {
  const total = totalStars(loadStarSave(ls)) + int(seed, 0, 999), reached = unlocksReached(total), next = nextUnlock(total);
  return { total, reached, next, have: next ? total : null };
}

// Record one finished day. write:false (autoplay / tests) only reads: best and total come from what is already saved and nothing is claimed as new.
export function recordDay(date, stars, smiles, { write = true, ls = store(), nowIso = '', seed = 0 } = {}) {
  const save = loadStarSave(ls), valid = DATE_RE.test(String(date || '')), prev = valid ? save.days[date] : null, sd = int(seed, 0, 999);
  const s = int(stars, 0, 3), m = int(smiles, 0, 99), prevBest = prev ? prev.stars : 0, prevSmiles = prev ? prev.smiles : 0;
  const r = { date: valid ? date : '', valid, prevBest, prevSmiles, best: prevBest, bestSmiles: prevSmiles, newBest: false, newBestSmiles: false, total: totalStars(save) + sd, saved: false, newUnlocks: [], reached: [], next: null };
  const fin = () => { r.reached = unlocksReached(r.total); r.next = nextUnlock(r.total); return r; };
  if (!valid || !write) return fin();
  r.best = Math.max(prevBest, s); r.bestSmiles = Math.max(prevSmiles, m);
  r.newBest = s > prevBest; r.newBestSmiles = m > prevSmiles;
  save.days[date] = { stars: r.best, smiles: r.bestSmiles, at: (r.newBest || r.newBestSmiles || !prev) ? String(nowIso || '') : (prev.at || '') };
  r.total = totalStars(save) + sd;
  r.newUnlocks = unlocksReached(r.total).filter((u) => !save.seen[u.id]);   // shown once: remembered in `seen`
  for (const u of r.newUnlocks) save.seen[u.id] = String(nowIso || '1');
  try { if (ls) { ls.setItem(STARS_KEY, JSON.stringify({ v: 1, days: save.days, seen: save.seen })); r.saved = true; } } catch (e) { r.newUnlocks = []; /* private mode: play on, nothing saved */ }
  return fin();
}

// 5.7.34 the hat choice (device preference): one hat at a time. Saved as { v:2, hat:'<id>' | 'none' }; no entry = the newest unlocked hat.
// An old 5.7.32 entry { v:1, on:false } means "no hat"; { v:1, on:true } was the default, so it counts as no choice yet.
export const HAT_NONE = 'none';
export function loadHatChoice(ls = store()) {
  try {
    const r = JSON.parse((ls && ls.getItem(HAT_KEY)) || 'null');
    if (r && typeof r === 'object') {
      if (typeof r.hat === 'string' && /^[A-Za-z0-9_-]{1,24}$/.test(r.hat)) return r.hat;
      if (r.on === false) return HAT_NONE;
    }
  } catch (e) { /* unreadable: no choice */ }
  return null;
}
export function saveHatChoice(hat, ls = store()) { try { if (ls) { ls.setItem(HAT_KEY, JSON.stringify({ v: 2, hat: String(hat || HAT_NONE).slice(0, 24) })); return true; } } catch (e) { /* private mode */ } return false; }
// the hats he has earned (config entries with chip:), oldest first, and which one is worn now (the saved choice if it is still earned, else the newest)
export const hatsReached = (reached) => (reached || []).filter((u) => u && u.chip);
export function hatNow(reached, choice) {
  const hats = hatsReached(reached);
  if (!hats.length) return null;
  if (choice === HAT_NONE) return HAT_NONE;
  return (hats.find((h) => h.id === choice) || hats[hats.length - 1]).id;
}
// the next one in the cycle: each earned hat in order, then none, then back to the first
export function hatNext(reached, cur) {
  const ids = [...hatsReached(reached).map((h) => h.id), HAT_NONE], i = ids.indexOf(cur);
  return ids[(i + 1) % ids.length];
}
