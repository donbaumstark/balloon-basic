// 5.7.31 saved progress for stars. On this device only (localStorage, namespaced key). Per calendar date played we keep the BEST stars and the BEST Sara smiles;
// a replay can only raise them. Total stars = the sum of the best per date. STARS.unlocks (config.js) gates things on that total (5.7.32: the LED beanie).
// Autoplay and test runs never write (myday.js decides with mdSaveOff). Every storage call is in try/catch so private mode / blocked storage never crashes the game.
import { STARS, SPARK, START } from './config.js?v=20261201v5ckg';

export const STARS_KEY = 'balloon3.stars.v1';
export const HAT_KEY = 'balloon3.hat.v1';   // 5.7.32/5.7.34: which hat is worn (see loadHatChoice)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const int = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(n) || 0)));
const store = () => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch (e) { return null; } };

export function loadStarSave(ls = store()) {
  const out = { v: 1, days: {}, seen: {}, spark: {} };
  try {
    const r = JSON.parse((ls && ls.getItem(STARS_KEY)) || 'null');
    if (r && typeof r === 'object') {
      if (r.days && typeof r.days === 'object') for (const [d, e] of Object.entries(r.days)) if (DATE_RE.test(d) && e && typeof e === 'object') out.days[d] = { stars: int(e.stars, 0, 3), smiles: int(e.smiles, 0, 99), at: typeof e.at === 'string' ? e.at.slice(0, 30) : '' };
      if (r.seen && typeof r.seen === 'object') for (const [k, v] of Object.entries(r.seen)) if (/^[A-Za-z0-9_-]{1,24}$/.test(k)) out.seen[k] = typeof v === 'string' ? v.slice(0, 30) : '1';   // unlock messages already shown
    }
  } catch (e) { /* unreadable or blocked: start empty */ }
  out.spark = loadSparkSave(ls).days;   // 5.8.2: the Spark evening's best per date (stored apart, counted in the total)
  return out;
}
export const totalStars = (save) => [(save && save.days) || {}, (save && save.spark) || {}].reduce((t, m) => t + Object.values(m).reduce((s, e) => s + (e.stars || 0), 0), 0);   // 5.8.2: My Day best + Spark evening best per date

// debug only: ?stars=N (with ?debug in the URL) pretends N extra stars from other dates, never saved. A normal URL cannot use it.
export function debugSeed() {
  try { const q = new URLSearchParams(location.search), n = q.get('stars'); if (q.has('debug') && n != null && /^\d{1,3}$/.test(n)) return Number(n); } catch (e) { /* no location */ }
  return 0;
}
export const unlockList = () => (Array.isArray(STARS.unlocks) ? STARS.unlocks : []).filter((u) => u && typeof u.id === 'string' && Number.isFinite(u.stars)).slice().sort((a, b) => a.stars - b.stars);
export const unlocksReached = (total) => unlockList().filter((u) => total >= u.stars);
export const nextUnlock = (total) => unlockList().find((u) => total < u.stars) || null;

// 5.8.0 the Spark cut scene is shown once per device (debug, autoplay and test runs never write this: myday.js decides).
// 5.8.2 the same key also holds the Spark evening's BEST stars per date (separate from My Day's STARS_KEY so that save is untouched): { v:1, seen, days:{ 'YYYY-MM-DD': { stars, orders, at } } }.
// Total stars = My Day best + Spark evening best, per date (a date is worth up to 3 + 3).
export const SPARK_KEY = 'balloon3.spark.v1';
export function loadSparkSave(ls = store()) {
  const out = { seen: false, days: {} };
  try {
    const r = JSON.parse((ls && ls.getItem(SPARK_KEY)) || 'null');
    if (r && typeof r === 'object') {
      out.seen = !!r.seen;
      if (r.days && typeof r.days === 'object') for (const [d, e] of Object.entries(r.days)) if (DATE_RE.test(d) && e && typeof e === 'object') out.days[d] = { stars: int(e.stars, 0, 3), orders: int(e.orders, 0, 99), at: typeof e.at === 'string' ? e.at.slice(0, 30) : '' };
    }
  } catch (e) { /* unreadable or blocked: start empty */ }
  return out;
}
const putSpark = (sv, ls) => { try { if (ls) { ls.setItem(SPARK_KEY, JSON.stringify({ v: 1, seen: !!sv.seen, days: sv.days })); return true; } } catch (e) { /* private mode */ } return false; };
export const sparkSeen = (ls = store()) => loadSparkSave(ls).seen;
export function markSparkSeen(ls = store()) { const sv = loadSparkSave(ls); sv.seen = true; return putSpark(sv, ls); }
export const sparkTotal = (ls = store()) => Object.values(loadSparkSave(ls).days).reduce((a, e) => a + (e.stars || 0), 0);
// the evening's stars from what was delivered (rule: SPARK.stars in config; written in briefs/spark-board.md)
export function sparkStars(delivered, total) {
  const d = Math.max(0, Math.round(Number(delivered) || 0)), n = Math.max(0, Math.round(Number(total) || 0));
  if (d < 1 || n < 1) return 0;
  if (d >= n) return 3;
  return d >= Math.ceil(n * SPARK.stars.twoFrac) ? 2 : 1;
}
// Record one finished Spark evening: the best per date can only go up. write:false (autoplay / debug / tests) only reads.
export function recordSpark(date, stars, orders, { write = true, ls = store(), nowIso = '', seed = 0 } = {}) {
  const sv = loadSparkSave(ls), valid = DATE_RE.test(String(date || '')), prev = valid ? sv.days[date] : null, s = int(stars, 0, 3);
  const prevBest = prev ? prev.stars : 0, r = { date: valid ? date : '', valid, prevBest, best: prevBest, newBest: false, saved: false };
  if (valid && write) {
    r.best = Math.max(prevBest, s); r.newBest = s > prevBest;
    sv.days[date] = { stars: r.best, orders: Math.max(prev ? prev.orders : 0, int(orders, 0, 99)), at: (r.newBest || !prev) ? String(nowIso || '') : (prev.at || '') };
    r.saved = putSpark(sv, ls); if (!r.saved) { r.best = prevBest; r.newBest = false; }
  }
  const save = loadStarSave(ls), total = totalStars(save) + int(seed, 0, 999), reached = unlocksReached(total);
  // 5.8.3: Spark stars can reach an unlock (the 50-star white earbuds). Said once: remembered in My Day's `seen` (the only thing this writes there; its days are kept as they are).
  let newUnlocks = [];
  if (valid && write && r.saved) {
    newUnlocks = reached.filter((u) => !save.seen[u.id]); for (const u of newUnlocks) save.seen[u.id] = String(nowIso || '1');
    if (newUnlocks.length) { try { if (ls) ls.setItem(STARS_KEY, JSON.stringify({ v: 1, days: save.days, seen: save.seen })); } catch (e) { newUnlocks = []; } }
  }
  return { ...r, total, reached, next: nextUnlock(total), newUnlocks };
}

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

// 5.9.9: end-of-day balances carried into the next day's start. Same safe pattern as the stars save:
// a namespaced localStorage key, try/catch, autoplay and test runs never write (myday.js passes write:false via mdSaveOff).
export const CARRY_KEY = (START && START.key) || 'balloon3.carry.v1';
const carryInt = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(n) || 0)));
const carryId = (s) => { const id = String(s || '').slice(0, 24); return /^[a-zA-Z][a-zA-Z0-9]*$/.test(id) ? id : ''; };
const carryOwned = (raw) => {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const id = carryId(k); if (!id) continue;
    out[id] = carryInt(v, 0, 99);
  }
  return out;
};
const carryWorn = (raw) => {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const slot = carryId(k), id = carryId(v); if (!slot || !id) continue;
    out[slot] = id;
  }
  return out;
};
export function loadCarry(ls = store()) {
  const out = { v: 1, last: null };
  try {
    const r = JSON.parse((ls && ls.getItem(CARRY_KEY)) || 'null');
    if (r && typeof r === 'object' && r.last && typeof r.last === 'object') {
      const e = r.last;
      out.last = {
        moneyCents: carryInt(e.moneyCents, -99999999, 99999999),
        stress: carryInt(e.stress, 0, 99),
        energy: carryInt(e.energy, 0, 100),
        date: DATE_RE.test(String(e.date || '')) ? String(e.date) : '',
        at: typeof e.at === 'string' ? e.at.slice(0, 30) : ''
      };
      const owned = carryOwned(e.owned); if (owned) out.last.owned = owned;   // 5.10.8: store items come back with ?carry=1
      const worn = carryWorn(e.worn); if (worn) out.last.worn = worn;
      if (e.glasses) out.last.glasses = true;
      if (e.pods) out.last.pods = true;
      if (e.boost != null) out.last.boost = carryInt(e.boost, 0, 9);
    }
  } catch (e) { /* unreadable or blocked: no carry */ }
  return out;
}
export function saveCarry(bal, { write = true, ls = store(), nowIso = '', date = '' } = {}) {
  const row = {
    moneyCents: carryInt(bal && bal.moneyCents, -99999999, 99999999),
    stress: carryInt(bal && bal.stress, 0, 99),
    energy: carryInt(bal && bal.energy, 0, 100),
    date: DATE_RE.test(String(date || (bal && bal.date) || '')) ? String(date || bal.date) : '',
    at: String(nowIso || '').slice(0, 30)
  };
  const owned = carryOwned(bal && bal.owned); if (owned) row.owned = owned;   // 5.10.8: persist owned store items
  const worn = carryWorn(bal && bal.worn); if (worn) row.worn = worn;
  if (bal && bal.glasses) row.glasses = true;
  if (bal && bal.pods) row.pods = true;
  if (bal && bal.boost != null) row.boost = carryInt(bal.boost, 0, 9);
  const r = { saved: false, last: row };
  if (!write) return r;
  try {
    if (ls) { ls.setItem(CARRY_KEY, JSON.stringify({ v: 1, last: row })); r.saved = true; }
  } catch (e) { r.saved = false; /* private mode: play on, nothing saved */ }
  return r;
}
