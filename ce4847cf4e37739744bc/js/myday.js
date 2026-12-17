// 5.7.13 "My Day": a separate bonus board (open it with ?board=myday). One fixed room, the same guy and controls, a vertical
// hour scale (0 h at the floor to 24 h at the top) and up to 16 balloons you add yourself. A balloon rises to its hour height
// once hit, then falls slowly like on the boards. Saved in localStorage. Boards 1-10 never load this scene (see main.js).
import { WIDTH, HEIGHT, FLOOR_Y, WALL, GUY, PAY, FEEL, LUNCH, LIGHTS, CAT, SPARK, EARBUDS, SKIN_DEAN, FAKE_DAY, SPEED_MUL, AIRPODS, GLASSES, GEAR, SCROLL, FLOOR, FLOAT, WARDROBE, START, WHO, MORNING } from './config.js?v=20261201v5ckm';
import { attachScroll, scrollFlagOn } from './scroll.js?v=20261201v5ckm';
import { attachLaw } from './law.js?v=20261201v5ckm';
import { attachStore } from './store.js?v=20261201v5ckm';
import { attachCal } from './cal.js?v=20261201v5ckm';
import { payFor, bankWin, spendCost, costFor, workDockCents, meetingDockCents, loadWallet, fmtMoney, sparkLegs, sparkPickup, sparkPlan } from './pay.js?v=20261201v5ckm';   // 5.7.20 money
import * as Rec from './recorder.js?v=20261201v5ckm';
import { getTune, setTune, roomBlueFall } from './tune.js?v=20261201v5ckm';
import { getSettings } from './settings.js?v=20261201v5ckm';
import { playPop, playChime, playSplat, playSquelch, playTick, startDayMusic, stopDayMusic } from './sound.js?v=20261201v5ckm';
import { recordDay, progressNow, debugSeed, loadHatChoice, saveHatChoice, hatsReached, hatNow, hatNext, HAT_NONE, unlockRows, unlockBar, sparkSeen, markSparkSeen, recordSpark, sparkStars, loadCarry, saveCarry, CARRY_KEY } from './stars.js?v=20261201v5ckm';
import { setHat, getHat, setShoes, setBuds, setBeats, setGlasses, getGlasses, setSkin, setCup, setStory, drawKid, drawCat, setWardrobeOn, getWardrobeOn, setClothes, getClothes, clearClothes } from './character.js?v=20261201v5ckm';
import { pathsRng, fakesAppend, boostsPlace, fakeRanks, loX, hiX } from './paths.js?v=20261201v5ckm';
import { AutoPilot, AUTO_KEY, showReport } from './autoplay.js?v=20261201v5ckm';
import { colorRule, colorIdOf, isMeeting, defaultFlexible, hasRealLoc, COMMIT, commitKindOf, commitUntilOf, tapsFor, isTv, TVS, starsFor, getTvs, setTvs, getSpeedMul, setSpeedMul, getCat, setCat, getEarbuds, setEarbuds, getBeatsOn, setBeatsOn, getPhone, setPhone, getSpark, setSpark, showSlots } from './rules.js?v=20261201v5ckm';   // 5.7.24 location rule + commitment

export const MYDAY_KEY = 'balloon3.myday.v1';
export const MYDAY_MAX = 16;          // hard limit: balloons in the room
export const MYDAY_HOURS_MIN = 1;
export const MYDAY_HOURS_MAX = 16;    // hours are capped at 16 (the awake day)
export const MYDAY_HOURS_DEFAULT = 5;
export const MYDAY_SCALE_TOP_Y = 70;  // y of 24 h (clear of the hit count and the board badge at the top)
export const MYDAY_AWAKE_H = 16;      // the dashed "awake" line
export const MYDAY_NAME_MAX = 12;
export const MYDAY_COLORS = [
  { id: 'md0', label: 'Red', color: '#e5484d' }, { id: 'md1', label: 'Orange', color: '#f08a24' },
  { id: 'md2', label: 'Gold', color: '#f2c94c' }, { id: 'md3', label: 'Lime', color: '#a3d93b' },
  { id: 'md4', label: 'Green', color: '#2fd16a' }, { id: 'md5', label: 'Teal', color: '#20b2aa' },
  { id: 'md6', label: 'Cyan', color: '#38c7e0' }, { id: 'md7', label: 'Sky', color: '#6fb0f0' },
  { id: 'md8', label: 'Blue', color: '#3e8ed0' }, { id: 'md9', label: 'Indigo', color: '#5b5bd6' },
  { id: 'md10', label: 'Purple', color: '#8e4ec6' }, { id: 'md11', label: 'Magenta', color: '#d63fbf' },
  { id: 'md12', label: 'Pink', color: '#f07aa8' }, { id: 'md13', label: 'Brown', color: '#a0724a' },
  { id: 'md14', label: 'Cream', color: '#eceae4' }, { id: 'md15', label: 'Slate', color: '#7d8590' },
].map((c) => ({ ...c, fallTime: 60, rise: 500 }));

// 5.7.15: the My Day feel settings (saved with the gear's tune values in localStorage). Everything is clamped here too.
const clampN = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
export const DAY_FALL = { min: 1, max: 10, def: 3 };      // Easy (1) to Hard (10): how fast a balloon drifts down
// 5.8.7 SKINS. A skin is: a label, a character palette (character.js SKIN_PALETTES), a balloon draw entry (a method name on the scene) and optional rules hooks.
// To add one later: add an entry here, a palette in character.js, a draw method (like mdDrawTurd) and, if it has rules, hooks (like the Dean splat ones). Normal has none of these.
const SKIN_KEY = 'balloon3.skin.v1';
const MD_SKINS = {
  normal: { label: 'Normal' },
  // noTech: he "doesn't believe in technology except FSD": every unlock counts as not earned for play (shoes speed, cat, 2nd TV, phone, earbud pings); the Tesla (Spark evening) stays, shown as FSD.
  dean: { label: 'Dean', cup: true, noTech: true, fsd: true, story: true, wardrobe: false, balloon: 'mdDrawTurd', rules: { land: 'mdSplatLand', step: 'mdSplatStep', speed: 'mdSplatMul', reset: 'mdSplatReset' } },   // 5.9.8: wardrobe:false — clothes are not accessories, but Dean keeps his normal look (no underwear start)
};
export const DAY_LIFT = { min: 1, max: 10, def: 10 };      // 5.7.16: Bounce height, Low (1) to Ceiling (10). Any touch goes to the ceiling at the default; lower settings stop short of it
export const DAY_SPEED = { min: 1, max: 20, def: 4 };     // day minutes per real second
export const dayFallMulN = (n) => 0.35 * Math.pow(2.5 / 0.35, (clampN(n, DAY_FALL.min, DAY_FALL.max, DAY_FALL.def) - 1) / 9);
export const dayFallMul = () => dayFallMulN(getTune().dayFall);   // 0.35x .. 2.5x of the 5.7.14 fall (default 3 = 0.54x)
export const dayLiftFrac = () => 0.35 + 0.65 * (clampN(getTune().dayLift, DAY_LIFT.min, DAY_LIFT.max, DAY_LIFT.def) - 1) / 9;   // share of the way to the ceiling (default 10 = all of it)
export const dayTimersOn = () => Number(getTune().dayTimers) !== 0;
export const daySpeed = () => clampN(getTune().daySpeed, DAY_SPEED.min, DAY_SPEED.max, DAY_SPEED.def);
// 5.9.3: AirPods world scale (1 = off). Balloon fall/drift and day timers use this; the guy's walk does not.
let podsMul = 1;
export const getPodsMul = () => podsMul;
export const setPodsMul = (m) => { const n = Number(m); podsMul = (Number.isFinite(n) && n > 0) ? n : 1; };
const speedNow = () => daySpeed() * podsMul;
// 5.7.16 focus: how much of his attention an event needs. Every touch sends any balloon to the ceiling; the focus level only sets how long the
// balloon then takes to fall back to the floor: its "time between hits". For background (Work), secs is real seconds, fixed, not scaled by
// Day speed. For partial and full, secs is real seconds at Day speed 4 and scales with Day speed so it stays the same number of game minutes.
export const FOCUS_LEVELS = ['background', 'partial', 'full'];
export const FOCUS = {
  background: { secs: 105 },        // 5.7.17: Work (and other background) fall is 105 s real time (1:45), not scaled by Day speed
  partial: { secs: [30, 60] },      // 30 s for a short event up to 60 s for a long one (3 h and more)
  full: { secs: 4 },                // ref games: a touch every few seconds, he stays near it
};
export const FOCUS_DAY_SPEED = 4;
export const focusSecs = (level, mins) => { const f = FOCUS[level] || FOCUS.partial; return Array.isArray(f.secs) ? f.secs[0] + (f.secs[1] - f.secs[0]) * Math.min(1, Math.max(0, (mins - 30) / 150)) : f.secs; };
// real seconds for a ceiling-to-floor fall. background (Work) and hitFixed events stay at hitSecs no matter the Day speed; the rest scale.
const isFastTap = (it) => !!it && (it.focus === 'full' || it.category === 'ref' || it.pay === 'ref');
const bounceGOf = (it) => (isFastTap(it) && it.taps >= 1 ? FEEL.bounceGRef : FEEL.bounceG) * podsMul * podsMul;   // 5.7.26: ref balloons pop up faster so a tap every 5 game minutes is possible
const riseSecsRef = () => Math.sqrt(2 * (FLOOR_Y - MYDAY_CEIL_Y - 60) / (FEEL.bounceGRef * podsMul * podsMul));   // floor to ceiling for a ref balloon (about 0.5 s)
export const hitFallSecs = (it, now = null) => {
  if (it.bonus && it.state === 'won') return Math.max(FEEL.fallMinSecs, LIGHTS.bonusFallSecs);   // 5.7.30: Lights bonus stage: a steady fall, so a smile is a few seconds apart
  if (it.pay === 'work' && it.lunch && it.taps >= 1) {   // 5.7.26: lunch inside Work
    if (it.lunchDrop && it.lunchState === 'before') return LUNCH.dueFallSecs;   // 5.8.5: Work dropped to his hands after a meeting tether ended (once a day): the same quick fall as a due lunch
    if (it.lunchState === 'out') return Math.max(FEEL.fallMinSecs, it.lunch.mins / speedNow());
    if (it.lunchState === 'before' && now != null && now >= it.lunch.start - LUNCH.slackMins && now < it.lunch.end) return LUNCH.dueFallSecs;   // 5.7.27: lunch is due (Work back from Team Ties): drop to his hands quickly so lunch goes out about when it starts   // the orange balloon falls over the lunch length
    const rem = it.lunch.start - (now == null ? -1e9 : now), gap = (it.end - it.start) / it.taps;
    if (it.lunchState === 'before' && now != null && rem > 0 && rem <= 1.5 * gap) return Math.max(FEEL.fallMinSecs, rem / speedNow() - Math.sqrt(2 * (FLOOR_Y - MYDAY_CEIL_Y - 60) / (FEEL.bounceG * podsMul * podsMul)));   // time the last blue fall so the tap lands at the lunch start
  }
  if (it.taps >= 1 && it.lockMins && now != null && it.lockUntil != null) {   // 5.7.26 Lights after its lock: never longer than the time left, so a late arrival can still be tapped a second time before the event ends
    return Math.max(FEEL.fallMinSecs, Math.min(((it.end - it.start) / it.taps) / speedNow(), (it.end - now) / speedNow()));
  }
  if (it.taps >= 1) {   // 5.7.26: the fall from ceiling to floor is the event's game minutes / its taps, in real seconds by Day speed (refs and full focus may be fast; the rest keep fallMinSecs)
    const gap = ((it.end - it.start) / it.taps) / speedNow() * (isFastTap(it) ? FEEL.refGapMul : 1);   // real seconds between two taps (refs a bit tighter: the first touch only comes after the drop-in)
    if (isFastTap(it)) return Math.max(FEEL.fallMinSecsRef / podsMul, gap - (FEEL.refCycleIncludesRise ? riseSecsRef() : 0));   // refs: the quick pop up counts inside the gap, so a tap at the floor lands the next tap on time
    return Math.max(FEEL.fallMinSecs / podsMul, gap);
  }
  const secs = Math.max(1, it.hitSecs || focusSecs(it.focus, (it.end - it.start) || 60));
  if (it.hitFixed || it.focus === 'background') return secs / podsMul;
  return Math.max(FEEL.fallMinSecs / podsMul, secs * FOCUS_DAY_SPEED / speedNow());   // 5.7.25: never faster than fallMinSecs ceiling to floor, so a fast Day speed stays fair
};

export const MYDAY_CEIL_Y = MYDAY_SCALE_TOP_Y + 4;   // top of the room: the only thing that ever stops a rising balloon
const BOUNCE_G = FEEL.bounceG;   // (5.7.25 FEEL) px/s^2 while a bounced balloon rises: a quick springy pop, then the slow float starts at the peak
export const EXCL_DROP_V = FEEL.dropVRival;   // px/s for a balloon with a conflicting rival (tuned by the reach test)
const DROP_V = FEEL.dropV;      // (5.7.25 FEEL; was 130) px/s: a Today balloon falls in from the top at least this fast until his first touch
export const isMyDayPath = () => {   // 5.7.21: /myday/ or /myday/index.html boots My Day with no query string
  try {
    const p = location.pathname || '';
    return /\/myday\/index\.html$/i.test(p) || /\/myday\/?$/i.test(p);
  } catch (e) { return false; }
};
export const isMyDay = () => {
  try {
    if ((new URLSearchParams(location.search).get('board') || '').toLowerCase() === 'myday') return true;
    return isMyDayPath();
  } catch (e) { return false; }
};
let mdCustomSession = false;   // 5.7.21: custom balloons added this session; a reload clears it, so a fresh open still auto-loads the calendar

// 24 h scale. hourY(h) is the y of the h line: 0 h on the floor, 24 h at MYDAY_SCALE_TOP_Y. A balloon's bottom edge stops there.
export const hourY = (h) => FLOOR_Y - h * ((FLOOR_Y - MYDAY_SCALE_TOP_Y) / 24);
export const clampHours = (h) => Math.min(MYDAY_HOURS_MAX, Math.max(MYDAY_HOURS_MIN, Math.round(Number(h)) || MYDAY_HOURS_DEFAULT));
const clampColor = (c) => { const n = Math.round(Number(c)); return Number.isFinite(n) && n >= 0 && n < MYDAY_COLORS.length ? n : 0; };
const cleanName = (n) => String(n == null ? '' : n).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, MYDAY_NAME_MAX);

// 16 spots spread across the room: four columns (two each side of the guy in the middle) by four rows.
// 5.7.17 placement (one block, easy to tune). Distance-from-center and reachFrac may need a later pass; hop can still cross the room.
export const MD_PLACE = {
  centerX: WIDTH / 2,   // Work is always the anchor in the middle
  wallLo: 50,           // exclusive balloons (ref games, Lights, and the like)
  wallHi: 340,
  reachFrac: 0.35,      // walk speed x this x the balloon's between-hits time = how far a compatible balloon may sit from the cluster
  maxCompat: 110,       // clamp: compatible balloons stay near the center
  minCompat: 36,        // a little offset so they do not sit on top of Work
  compatGap: 44,        // spacing between compatible balloons around the center
  innerGap: 95,         // 5.7.22: a third or fourth overlapping rival drops this far in from a wall, so he never touches it while he keeps the one at the wall
};
export const MD_X_MIN = MD_PLACE.wallLo, MD_X_MAX = MD_PLACE.wallHi;
const MD_DROP_TOP = 130, MD_DROP_VX = 190;   // 5.8.5: the lunch drop slides sideways only once its top is below the HUD text rows (y 130), at most 190 px/s
export const MD_NEAR = 84;   // kept for custom-balloon slots; Today placement uses MD_PLACE
const SLOT_X = [62, 124, 266, 328];
const SLOT_Y = [612, 556, 500, 444];
export const slotPos = (i) => ({ x: SLOT_X[i % 4], y: SLOT_Y[Math.floor(i / 4) % 4] });

export function loadDay() {
  let raw = [];
  try { const p = JSON.parse(localStorage.getItem(MYDAY_KEY) || '{}'); if (Array.isArray(p.items)) raw = p.items; } catch (e) { raw = []; }
  const items = [], used = new Set();
  for (const r of raw) {
    if (items.length >= MYDAY_MAX || !r || typeof r !== 'object') continue;
    let id = Math.round(Number(r.id)); if (!(id > 0) || items.some((x) => x.id === id)) id = items.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    let slot = Math.round(Number(r.slot)); if (!(slot >= 0 && slot < MYDAY_MAX) || used.has(slot)) slot = [...Array(MYDAY_MAX).keys()].find((i) => !used.has(i));
    used.add(slot);
    items.push({ id, color: clampColor(r.color), hours: clampHours(r.hours), name: cleanName(r.name), slot });
  }
  return items;
}
export function saveDay(items) {
  try { localStorage.setItem(MYDAY_KEY, JSON.stringify({ v: 1, items: items.map((i) => ({ id: i.id, color: i.color, hours: i.hours, name: i.name, slot: i.slot })) })); } catch (e) { /* storage full / blocked: the board still works */ }
}


// ---- 5.7.14 "Today": a static calendar day (today.json) played as a day clock ----
export const TODAY_URL = 'today.json?v=20261201v5ckm';
export const TODAY_SPARK_URL = 'today-spark.json?v=20261201v5ckm';   // 5.7.20: the Spark trip test day (?today=spark)
export const TODAY_MAX = MYDAY_MAX;     // the 16-balloon limit still holds; more events: the first 16 by start
export const TODAY_BED_MIN = 22 * 60;   // bedtime; the day runs longer only if an event ends later
export const TODAY_WAKE_MIN = 6 * 60;   // wake, unless an event starts earlier (then 1 h before the first one)
const hm = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const lighten = (hex, k = 0.5) => { const n = parseInt(hex.slice(1), 16), f = (c) => Math.round(c + (255 - c) * k); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join(''); };
export const fmtShort = (min) => { const h = Math.floor(min / 60) % 24, m = Math.round(min % 60); const h12 = h % 12 || 12; return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''}${h < 12 ? 'a' : 'p'}`; };
export const fmtLeft = (min) => { const m = Math.max(0, Math.ceil(min)); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
export const fmtLunch = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(Math.round(m % 60)).padStart(2, '0')}`;   // 5.7.29: 12:30 (no am/pm; lunch is always midday)
// 5.7.29: may Work's lunch start at s? 'ok', or why not: 'locked' (lunch started / passed / done), 'passed' (that time is gone), 'work' (outside the Work window), 'meeting' (it would run into a meeting / Team Ties hold)
export function lunchSlotState(items, work, clock, s) {
  if (!work || !work.lunch || work.lunchState !== 'before' || clock >= work.lunch.start - LUNCH.slackMins) return 'locked';
  const mins = (work.lunchDefault || work.lunch).mins, e = s + mins;
  if (s - LUNCH.slackMins <= clock) return 'passed';
  if (s < work.start || e > work.end) return 'work';
  if (items.some((o) => o !== work && !o.allDay && (o.meeting || o.pausesWork) && o.start < e && s < o.end)) return 'meeting';
  return 'ok';
}
// 5.8.4: may lunch start NOW (a Work tap after the player armed "Lunch now")? 'ok', or why not: 'locked' (lunch already started / done / no lunch), 'early' / 'late' (outside 11:30 AM to 1:30 PM),
// 'work' (it would run past the Work window), 'focus' (committed to a ref game / Lights), 'meeting' (a meeting, Team Ties or ref game overlaps the 30 minutes)
export function lunchNowState(items, work, clock, focusLocked = false) {
  if (!work || !work.lunch || work.lunchState !== 'before') return 'locked';
  if (clock >= work.lunch.start - LUNCH.slackMins && clock < work.lunch.end) return 'locked';   // the planned lunch is due: the next Work tap starts it anyway (no need to arm)
  if (clock < LUNCH.windowStart) return 'early';
  if (clock > LUNCH.windowEnd) return 'late';
  const e = clock + (work.lunchDefault || work.lunch).mins;
  if (clock < work.start || e > work.end) return 'work';
  if (focusLocked) return 'focus';
  if (items.some((o) => o !== work && !o.allDay && (o.meeting || o.pausesWork || o.pay === 'ref' || o.category === 'ref') && o.start < e && clock < o.end)) return 'meeting';
  return 'ok';
}
export const fmtClock = (min) => { const t = Math.floor(min), h = Math.floor(t / 60) % 24, m = t % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
// 5.7.22 (GAM-59) location: every event has a spot from its calendar location field. The address plus a sub-spot (Field 1 / Field 2, from the
// location text or the title) is one spot; an empty location is home. Overlapping events at different spots are rivals; two overlapping
// full-focus/exclusive events are always rivals, even at one spot; one spot (or both at home) is fine when at most one of them is full.
export const HOME_SPOT = 'home';
const SUB_SPOT = /\b(field|court|rink|pitch|room|gym|stage|lane)\s*#?\s*([a-z0-9]+)\b/i;
export const locKey = (loc, title = '') => {
  const raw = String(loc || '').trim();
  if (!raw) return HOME_SPOT;
  const sub = SUB_SPOT.exec(raw) || SUB_SPOT.exec(String(title || ''));
  const addr = raw.replace(/\([^)]*\)/g, ' ').replace(SUB_SPOT, ' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return sub ? `${addr} #${sub[1].toLowerCase()} ${sub[2].toLowerCase()}` : addr;
};
export const fullish = (a) => !!a && (a.exclusive || a.focus === 'full');
export const eventsConflict = (a, b) => !(a.flexible || b.flexible) && a.start < b.end && b.start < a.end && ((fullish(a) && fullish(b)) || (!!a.group && a.group === b.group) || (a.locKey || HOME_SPOT) !== (b.locKey || HOME_SPOT));
// data: { label, events:[{title, short, start:'HH:MM', end:'HH:MM', allDay, declined, color}] } -> { wake, end, items }
export function buildToday(data) {
  const evs = (data && Array.isArray(data.events) ? data.events : []).filter((e) => e && !e.declined);
  const timed = evs.filter((e) => !e.allDay && hm(e.start) != null && hm(e.end) != null);
  const wake0 = timed.length ? Math.min(TODAY_WAKE_MIN, Math.min(...timed.map((e) => hm(e.start))) - 60) : TODAY_WAKE_MIN;
  const end0 = Math.max(TODAY_BED_MIN, ...timed.map((e) => hm(e.end)));
  const wake = Number.isFinite(data && data.wakeMin) ? data.wakeMin : wake0, end = Number.isFinite(data && data.endMin) ? data.endMin : end0;   // 5.8.0: the Spark evening sets its own 6-9 PM window
  const rows = evs.map((e, i) => {
    const all = !!e.allDay || hm(e.start) == null || hm(e.end) == null;
    let start = all ? wake : hm(e.start), stop = all ? end : Math.max(hm(e.end), hm(e.start) + 1);
    const pay = e.pay === 'ref' || e.pay === 'spark' || e.pay === 'work' ? e.pay : null;
    const cr = colorRule(e), special = pay === 'ref' || pay === 'spark' || pay === 'work';   // 5.7.24: location decides placed vs flexible; color gives category and focus; fields on the event override them
    const flexible = typeof e.flexible === 'boolean' ? e.flexible : defaultFlexible(e);   // flexible: no calendar location (Work and pausesWork stay placed)
    const movable = typeof e.movable === 'boolean' ? e.movable : (pay === 'ref' || pay === 'spark' ? false : !!cr.movable);   // a ref game or a Spark trip is fixed
    const category = typeof e.category === 'string' && e.category.trim() ? e.category.trim().slice(0, 16) : (pay === 'ref' ? 'ref' : pay === 'spark' ? 'job' : pay === 'work' ? 'work' : cr.category);
    const own = pay === 'spark' && Array.isArray(e.legs) ? e.legs.map(hm).filter((m) => m != null).map((m) => ({ at: m, note: '', heavy: false })) : [];   // 5.8.0: a Spark order brings its own legs (pickup, drop-off)
    const legs = pay === 'spark' ? (own.length ? own : sparkLegs()) : null;   // 5.7.20: Spark = pickup, then one bounce timer per stop; the event runs from pickup to the last stop
    if (legs) { if (!own.length) start = sparkPickup(); stop = legs[legs.length - 1].at; }
    return { n: i, title: String(e.title || 'Event').slice(0, 28), short: String(e.short || e.title || 'Event').slice(0, 10), start, end: stop, allDay: all,
      exclusive: !flexible && e.exclusive === true, group: typeof e.conflict === 'string' ? e.conflict.trim().slice(0, 24) : '', type: e.type === 'fixed' || e.type === 'movable' ? e.type : null,   // type: reserved for later (not used yet)
      focus: FOCUS_LEVELS.includes(e.focus) ? e.focus : (isMeeting(e) ? 'full' : null),   // 5.7.24: color/focus stay as given; flexible only means never a rival, not a softer focus
 hitSecs: Number.isFinite(Number(e.hitSecs)) && Number(e.hitSecs) > 0 ? Math.min(300, Math.max(1.5, Number(e.hitSecs))) : null,
      oneHit: e.oneHit === true, hitFixed: e.hitFixed === true, meeting: e.meeting === true || (e.meeting !== false && isMeeting(e)), pausesWork: e.pausesWork === true || (e.pausesWork !== false && isMeeting(e)), lunch: pay === 'work' && e.lunch && hm(e.lunch.start) != null && hm(e.lunch.end) > hm(e.lunch.start) ? { start: hm(e.lunch.start), end: hm(e.lunch.end), mins: hm(e.lunch.end) - hm(e.lunch.start) } : null, lunchState: 'before', lunchUnpaid: 0, lunchOutAt: null, lunchInAt: null, lunchLate: false,   // 5.7.26: Lunch lives inside Work
      tetherTo: typeof e.tetherTo === 'string' && e.tetherTo.trim() ? e.tetherTo.trim().slice(0, 24) : (e.tetherTo !== false && (e.meeting === true || isMeeting(e)) ? 'Work' : null),   // 5.7.26: Team Ties: a visible string from Work (held at the top, still paying)
      taps: Number.isFinite(Number(e.taps)) && Number(e.taps) >= 1 ? Math.min(60, Math.round(Number(e.taps))) : null, tapsFinish: e.tapsFinish === true, tv: typeof e.tv === 'boolean' ? e.tv : undefined,   // 5.7.26
      pay, cost: e.cost === 'lights' ? 'lights' : null, legs, legsDone: 0, order: own.length > 0, legNames: own.length && Array.isArray(e.legNames) ? e.legNames.map((x) => String(x).slice(0, 10)).slice(0, own.length) : null, orderKind: own.length && typeof e.orderKind === 'string' ? e.orderKind.slice(0, 12) : '', orderCents: own.length && Number.isFinite(Number(e.orderCents)) ? Math.max(0, Math.round(Number(e.orderCents))) : null, helper: typeof e.helper === 'string' && e.helper.trim() ? e.helper.trim().slice(0, 24) : null,   // 5.7.20
      slowFall: e.slowFall === true, lockMins: Number.isFinite(Number(e.lockMins)) && Number(e.lockMins) > 0 ? Math.min(180, Math.max(1, Number(e.lockMins))) : null,
      gcolor: typeof e.gcolor === 'string' ? e.gcolor.trim().slice(0, 24) : '',
      loc: !flexible && typeof e.loc === 'string' ? e.loc.trim().slice(0, 120) : '', locKey: flexible ? HOME_SPOT : locKey(e.loc, e.title),   // 5.7.22 location (empty = home); 5.7.24: a flexible balloon has no place
      colorId: colorIdOf(e), category, flexible, movable, type: movable ? 'movable' : 'fixed', colorName: cr.name, colorNote: cr.note,
      hasLoc: hasRealLoc(e), defaultFlexible: defaultFlexible(e),
      colorClear: typeof e.flexible !== 'boolean',   // 5.7.24: placed vs flexible is settled by location (or Work / pausesWork); a flexible override is the only unclear case
      commitMins: Number.isFinite(Number(e.commitMins)) && Number(e.commitMins) > 0 ? Math.min(180, Math.max(1, Number(e.commitMins))) : null,
      overrides: ['flexible', 'movable', 'category', 'focus', 'exclusive', 'anchor', 'lockException', 'keepLoc', 'commitMins'].filter((k) => e[k] !== undefined), overrideNote: typeof e.overrideNote === 'string' ? e.overrideNote.slice(0, 200) : '',
      anchor: e.anchor === true, lockException: e.lockException === true,   // 5.7.22: the anchor balloon (autoplay keeps a time reserve for it); a balloon that still counts while he is locked at Lights
      color: /^#[0-9a-f]{6}$/i.test(String(e.color)) ? e.color : '#7986cb', hours: all ? 12 : Math.min(MYDAY_HOURS_MAX, Math.max(6, Math.ceil((stop - start) / 60) + 3)),
      mdPathX: Number.isFinite(Number(e.mdPathX)) ? Number(e.mdPathX) : undefined, mdDistract: e.mdDistract === true };   // 5.9.0: seeded drop x; look-alike distractions carry a hidden flag only the autoplay reads
  });
  rows.sort((a, b) => a.start - b.start || a.n - b.n);
  const items = rows.slice(0, data && Number.isFinite(data.max) ? data.max : TODAY_MAX).map((r, i) => ({ ...r, idx: i, state: 'waiting' }));
  for (const a of items) {   // focus: the given level, else a sensible default (long = background, a place you must be = full, the rest partial)
    if (!a.focus) a.focus = a.end - a.start >= 240 ? 'background' : a.exclusive ? 'full' : 'partial';
    a.hitSecs = a.hitSecs || focusSecs(a.focus, a.end - a.start);
    const tp = tapsFor(a);   // 5.7.26 taps per event (target) and whether the Nth tap finishes it
    a.taps = tp ? tp.n : null; a.tapsFinish = tp ? tp.finish : false; a.tapsRule = tp ? tp.rule : null; a.tapCount = 0; a.isTv = isTv(a);
  }
  if (!items.some((a) => a.anchor)) { const w = items.find((a) => a.short === 'Work'); if (w) w.anchor = true; }   // 5.7.22: Work is the anchor by default
  for (const a of items) {   // 5.7.16: who can't be done together with whom (overlapping in time AND both exclusive or in one conflict group)
    a.rivals = items.filter((b) => b !== a && eventsConflict(a, b)).map((b) => b.idx);
    a.together = items.filter((b) => b !== a && !a.rivals.includes(b.idx) && a.start < b.end && b.start < a.end).map((b) => b.idx);
  }
  return { wake, end, items, label: String((data && data.label) || 'Today'), date: String((data && data.date) || ''), total: rows.length };
}
export async function fetchToday(which) {
  const res = await fetch(new URL(which === 'spark' ? TODAY_SPARK_URL : TODAY_URL, document.baseURI).toString(), { cache: 'no-cache' });
  if (!res.ok) throw new Error('today.json ' + res.status);
  return res.json();
}

const listeners = [];
export const onDayChange = (fn) => { listeners.push(fn); };

// 5.7.38 the Unlocks screen markers: small shapes drawn with Graphics (no emoji, no images). on=false draws them grey.
function drawUnlockMark(g, id, x, y, on) {
  const c = (col) => (on ? col : 0x6f6d66), line = on ? 0xeceae4 : 0x8a8a84;
  if (id === 'ledBeanie') {   // knit dome, cuff, pom, a little light
    g.fillStyle(c(0x4aa3df), 1).beginPath().arc(x, y + 3, 11, Math.PI, 0, false).closePath().fillPath();
    g.fillStyle(c(0x2f6f9f), 1).fillRect(x - 11, y + 3, 22, 5); g.fillStyle(c(0xeceae4), 1).fillCircle(x, y - 10, 3);
    g.fillStyle(c(0xffe27a), 1).fillCircle(x, y - 3, 1.6);
  } else if (id === 'tv2') {   // two small TVs
    for (const [dx, dy] of [[-13, -8], [-3, -2]]) { g.fillStyle(c(0x3a3f46), 1).fillRoundedRect(x + dx, y + dy, 16, 12, 2).lineStyle(1.2, line, 1).strokeRoundedRect(x + dx, y + dy, 16, 12, 2); g.fillStyle(c(0x7fd4ff), 1).fillRect(x + dx + 2, y + dy + 2, 9, 8); }
  } else if (id === 'clipCap') {   // cap: dome, brim, clip light
    g.fillStyle(c(0x7ad06f), 1).beginPath().arc(x - 2, y + 4, 10, Math.PI, 0, false).closePath().fillPath();
    g.fillStyle(c(0x4f9a46), 1).fillRoundedRect(x - 2, y + 3, 15, 3.5, 1.5); g.fillStyle(c(0xffe27a), 1).fillCircle(x + 11, y + 1.5, 1.8);
  } else if (id === 'runShoes') {   // a running shoe
    g.fillStyle(c(0xe8553d), 1).fillPoints([{ x: x - 12, y: y + 2 }, { x: x - 12, y: y - 8 }, { x: x - 4, y: y - 8 }, { x: x + 2, y: y - 2 }, { x: x + 12, y: y + 2 }], true);
    g.fillStyle(c(0xeceae4), 1).fillRoundedRect(x - 13, y + 2, 26, 6, 2.5); g.lineStyle(1.2, c(0xffffff), 1).lineBetween(x - 4, y - 5, x + 1, y);
  } else if (id === 'cat') {   // cat face
    g.fillStyle(c(0xf0a050), 1).fillTriangle(x - 10, y - 3, x - 8, y - 12, x - 2, y - 7).fillTriangle(x + 10, y - 3, x + 8, y - 12, x + 2, y - 7).fillCircle(x, y + 2, 10);
    g.fillStyle(c(0x2a1d15), 1).fillCircle(x - 4, y, 1.4).fillCircle(x + 4, y, 1.4).fillTriangle(x - 1.6, y + 3.5, x + 1.6, y + 3.5, x, y + 5.5);
  } else if (id === 'tesla') {   // a small sedan
    g.fillStyle(c(0xdfe3e8), 1).fillRoundedRect(x - 13, y - 2, 26, 8, 3).fillPoints([{ x: x - 8, y: y - 2 }, { x: x - 4, y: y - 9 }, { x: x + 5, y: y - 9 }, { x: x + 10, y: y - 2 }], true);
    g.fillStyle(c(0x3a4f66), 1).fillPoints([{ x: x - 5, y: y - 3 }, { x: x - 2.5, y: y - 8 }, { x: x + 4, y: y - 8 }, { x: x + 7, y: y - 3 }], true);
    g.fillStyle(c(0x2a2d33), 1).fillCircle(x - 7, y + 6, 3).fillCircle(x + 7, y + 6, 3); g.fillStyle(c(0xffe27a), 1).fillCircle(x + 12, y + 1, 1.3);
  } else if (id === 'earbuds') {   // a white pair with stems and two sound arcs
    for (const dx of [-8, 8]) { g.fillStyle(c(0xf6f7f4), 1).fillCircle(x + dx, y - 4, 5.5).fillRoundedRect(x + dx - 1.4 + (dx < 0 ? 3 : -3), y - 3, 3, 13, 1.5); g.lineStyle(1.2, c(0x8a8f96), 1).strokeCircle(x + dx, y - 4, 5.5); }
    g.lineStyle(1.4, c(0x7fd4ff), 1).beginPath().arc(x, y - 12, 5, Math.PI * 1.15, Math.PI * 1.85, false).strokePath();
  } else if (id === 'beats') {   // 5.8.6 black ear-hook Beats: a hook, a pod and a small red dot, with sound arcs
    for (const dx of [-8, 8]) { const sd = dx < 0 ? -1 : 1; g.lineStyle(3, c(0x14161a), 1).beginPath().arc(x + dx, y - 3, 6, sd < 0 ? Math.PI * 0.95 : Math.PI * 1.9, sd < 0 ? Math.PI * 2.05 : Math.PI * 3.0, false).strokePath(); g.lineStyle(1, c(0x8a9099), 1).strokeCircle(x + dx, y - 1, 4.4); g.fillStyle(c(0x14161a), 1).fillCircle(x + dx, y - 1, 4.2).fillEllipse(x + dx - sd * 2, y + 7, 5, 8); g.fillStyle(c(0xe5322d), 1).fillCircle(x + dx - sd * 2, y + 5.5, 1.2); }
    g.lineStyle(1.4, c(0x7fd4ff), 1).beginPath().arc(x, y - 13, 5, Math.PI * 1.15, Math.PI * 1.85, false).strokePath();
  } else if (id === 'phone') {   // phone
    g.fillStyle(c(0x3a3f46), 1).fillRoundedRect(x - 7, y - 12, 14, 24, 3).lineStyle(1.3, line, 1).strokeRoundedRect(x - 7, y - 12, 14, 24, 3);
    g.fillStyle(c(0x9fd8ff), 1).fillRect(x - 5, y - 9, 10, 15); g.fillStyle(line, 1).fillCircle(x, y + 9, 1);
  } else g.fillStyle(c(0xc9a227), 1).fillCircle(x, y, 9);
}

export function makeMyDayScene(GameScene) {
  const Scene = class MyDayScene extends GameScene {
    // ---- not a numbered board: no scripted step, no timers, power-ups, gems, helpers, door or obstacles ----
    levelNum() { return 12; }
    lv() { return { obstacles: false, gems: false, timers: false, arrows: false }; }
    boardLabel() { return 'My Day'; }
    preStep() {}
    syncHelpers() { this.helpers = []; }
    resetWallGems() { this.wallGems = []; this.wallHits = { left: 0, right: 0 }; }
    shownColor(b) { return b.mdLunch ? LUNCH.color : b.kind.color; }   // 5.7.26: orange while Work is on lunch
    board1Flight() { return true; }   // the slow float-and-fall feel of boards 1-2
    // 5.7.14: one fixed screen is pinned on both walls; steer from the guy (a finger to his left/right walks him there and stops), not from screen center.
    get steerFromGuy() { return true; }
    // Same character and controls as the later boards: run, hop and the two arms. No sprint here.
    walkOnly() { return false; }
    hopLocked() { return false; }
    sprintLocked() { return true; }

    // ---- 5.7.25 FEEL: smooth start / stop / turn, a finger that settles fast, hops that land where you aim, a slower energy drain ----
    // His sideways speed eases toward what the finger (or keys) ask for instead of jumping there. Hops keep their own speed in the air.
    ch1Step(time, s, delta, vx) {
      vx = super.ch1Step(time, s, delta, vx);
      if (this.hopping || this.diving) return vx;
      const body = this.guy.body, dt = Math.min(50, delta) / 1000;
      let want = vx;
      const k = this.keys, keyDown = !!k && (k.RIGHT.isDown || k.D.isDown || k.LEFT.isDown || k.A.isDown);
      const tx = this.steerTargetX();
      if (tx !== null && !keyDown) {   // finger: full speed from fullSpeedPx away, a creep speed (not zero) down to the dead zone
        const dx = tx - body.center.x, adx = Math.abs(dx);
        want = 0;
        if (adx > FEEL.deadPx && !this.isRecovering(time)) {
          const sp = this.guySpeed(s), lo = Math.min(FEEL.minSpeed, sp);
          want = Math.sign(dx) * (lo + (sp - lo) * Math.min(1, (adx - FEEL.deadPx) / Math.max(1, FEEL.fullSpeedPx - FEEL.deadPx)));
        }
      }
      const cur = body.velocity.x;
      const turning = cur !== 0 && want !== 0 && Math.sign(cur) !== Math.sign(want);
      const rate = turning ? FEEL.turn : (Math.abs(want) > Math.abs(cur) ? FEEL.accel : FEEL.decel);
      let nv = cur + Math.max(-rate * dt, Math.min(rate * dt, want - cur));
      if (want === 0 && Math.abs(nv) < 2) nv = 0;
      const gl = this.roomGuyLimits(), gx = body.center.x;
      if ((gx <= gl.lo + 0.5 && nv < 0) || (gx >= gl.hi - 0.5 && nv > 0)) nv = 0;   // at a wall he just stops: no push-and-snap-back jitter
      return nv;
    }
    stepEnergy(time, s, delta, vx) {
      const m = FEEL.drainMul * this.mdGearSparkDrainMul();   // the hat's slower drain applies only in Spark (mul is 1 everywhere else)
      return super.stepEnergy(time, { ...s, walkDrain: (s.walkDrain || 0) * m, runDrain: (s.runDrain || 0) * m, sprintDrain: (s.sprintDrain || 0) * m, airSteerDrain: (s.airSteerDrain || 0) * m, energyRegen: (s.energyRegen || 0) * FEEL.regenMul }, delta, vx);
    }
    requestSideHop(dir, info = {}) {   // the hop lands on the finger / tap when that is nearer than a full hop, and never past a wall
      const ok = super.requestSideHop(dir, info);
      if (!ok || !this.hopVx) return ok;
      const s = getSettings(), body = this.guy.body, gx = body.center.x, flight = (2 * -body.velocity.y) / GUY.gravity;
      if (s.energyOn) this.energy = Math.min(100, this.energy + Math.max(0, s.jumpCost ?? 8) * (1 - FEEL.drainMul * this.mdGearSparkDrainMul()));   // the hop's one-time cost follows the same slower drain (Spark hat included)
      let dist = Math.abs(this.hopVx) * flight, aim = null;
      const tx = this.steerTargetX();
      if (tx !== null && Math.sign(tx - gx) === dir) aim = Math.abs(tx - gx);
      else if (info.x != null && info.source !== 'debug' && Math.sign(info.x - gx) === dir) aim = Math.abs(info.x - gx);
      if (aim !== null && aim < dist - FEEL.hopAimSlack) dist = Math.max(FEEL.hopMin, aim);
      const gl = this.roomGuyLimits(), gap = dir > 0 ? gl.hi - gx : gx - gl.lo;
      dist = Math.max(0, Math.min(dist, gap));
      this.hopVx = dir * dist / flight;
      body.setVelocityX(this.hopVx);
      this.mdHopAim = { aim: aim === null ? null : Math.round(aim), dist: Math.round(dist) };
      return ok;
    }

    // ---- 5.11.2: Board 1 balloon physics (FLOAT in config.js) ----
    mdFloatOn() {
      if (!FLOAT || FLOAT.on === false) return false;
      try { const v = (new URLSearchParams(location.search).get('float') || '').toLowerCase(); if (v === '0' || v === 'off' || v === 'false') return false; } catch (e) { /* no query */ }
      if (this.mdStoryOn && this.mdStoryOn()) return false;   // Dean's scripted story keeps its own motion
      return true;
    }
    mdFloatTop(b) { return MYDAY_CEIL_Y + b.r + (FLOAT.topPad || 0) - 4; }
    mdFloatHit(b) {
      const bb = b.body, gb = this.guy && this.guy.body; if (!bb) return;
      const top = this.mdFloatTop(b), rise = Math.max(FLOAT.minRise || 0, bb.center.y - top);
      b.mdFl = b.mdFl || { t: 0 };
      b.mdFl.mode = 'rise'; b.mdFl.t = 0; b.mdFlHitAt = this.time ? this.time.now : 0;
      bb.setGravityY(0); bb.setVelocityY(-Math.sqrt(2 * FLOAT.riseG * rise));
      b.peakY = null; b.mdFalling = false;
      if (gb) {
        const side = Math.abs(bb.center.x - gb.center.x) > gb.halfWidth + 6, off = Math.abs(bb.center.x - gb.center.x) > 4 ? Math.sign(bb.center.x - gb.center.x) : 0;   // a touch from a hand out to the side pushes it away; a touch from below only carries his motion
        bb.setVelocityX(gb.velocity.x * (FLOAT.carry || 0) + (side ? off * (FLOAT.hitPushPx || 0) : 0));
      }
    }
    mdFloatStep(dt) {
      const F = FLOAT, gb = this.guy && this.guy.body, now = this.time ? this.time.now : 0;
      const cam = this.cameras.main, scroll = !!(this.mdScrollOn && this.mdScrollOn());
      const x0 = scroll ? cam.scrollX : 0, vw = scroll ? cam.width / cam.zoom : WIDTH;
      for (const b of this.balloons) {
        const bb = b.body; if (!bb) continue;
        if (b.pinned || b.locked || b.mdLockRise || b.mdSlowFall || b.mdWorkPaused || b.drifting) continue;
        if (scroll && b.mdScroll && !b.mdScrollFree) continue;   // a track balloon still hovers until its first touch
        if (b.mdToday && b.mdToday.legs && b.mdLegFall) { /* Spark legs float too */ }
        const dropIn = !!b.mdFalling;
        if (dropIn && F.dropInFloat === false) continue;
        const f = b.mdFl = b.mdFl || { mode: 'fall', t: 0 };
        const top = this.mdFloatTop(b), r = b.r;
        let vy = bb.velocity.y;
        if (vy < -1 && f.mode !== 'rise' && now - (b.mdFlHitAt || -1e9) < 400) f.mode = 'rise';   // any other launch (rebound, bounce) rises like a hit
        if (f.mode === 'rise') { vy += F.riseG * dt; if (vy >= 0 || bb.center.y <= top + 0.5) { vy = 0; f.mode = 'fall'; f.t = 0; } }
        else {
          let T = F.fallSecs;
          if (F.eventPace && b.mdFeel && b.mdFeel.fallSecs > 0) T = Math.max(F.fallSecs, b.mdFeel.fallSecs);
          const term = (FLOOR_Y - r - top) / Math.max(0.3, T);
          vy += (term * F.drag - F.drag * vy) * dt; if (vy < 0) vy = 0; f.t += dt;
        }
        bb.setGravityY(0); bb.setVelocityY(vy);
        if (b.phys && !(b.phys.vmax >= 1e5)) { b.mdFlVmax0 = b.phys.vmax; b.phys = { ...b.phys, vmax: 1e6 }; }   // 5.11.2: main.js caps a fall at phys.vmax before this step; lift that cap so the Board 1 fall speed is the one that counts
        if (bb.center.y < top && vy < 0) { bb.y += top - bb.center.y; }
        // horizontal: air drag, optional follow, sway while falling
        let vx = bb.velocity.x;
        vx -= vx * Math.min(1, F.hDrag * dt);
        if (F.follow > 0 && gb) { const tvx = Math.max(-F.followMax, Math.min(F.followMax, (gb.center.x - bb.center.x) * F.follow)); vx += (tvx - vx) * Math.min(1, 2.5 * dt); }
        bb.setVelocityX(vx); bb.setDragX(0);
        const swayV = f.mode === 'fall' ? Math.cos(f.t * Math.PI * 2 * F.swayHz) * F.sway * Math.PI * 2 * F.swayHz * Math.min(1, f.t) : 0;
        if (swayV) { bb.x += swayV * dt; if (typeof bb.updateCenter === 'function') bb.updateCenter(); }
        const lo = x0 + r + 4 + (scroll && this.mdScrollAutoOn && this.mdScrollAutoOn() ? ((SCROLL.leftWall || 16)) : 0), hi = x0 + vw - r - 6;   // the view edges are soft walls
        if (bb.center.x < lo) { bb.x += lo - bb.center.x; if (bb.velocity.x < 0) bb.setVelocityX(0); }
        else if (bb.center.x > hi) { bb.x -= bb.center.x - hi; if (bb.velocity.x > 0) bb.setVelocityX(0); }
      }
    }

    // ---- the room: reuse the boards 1-4 room machinery (rise to a stop, soft bump, floor pop, touch reach) with one fixed screen ----
    roomOn() { return true; }
    roomSection() { return 0; }
    roomBounds() { return { left: 0, right: WIDTH }; }
    roomGuyLimits() { return { lo: WALL + GUY.width / 2 + 1, hi: WIDTH - WALL - GUY.width / 2 - 1 }; }
    roomObjectOver(b) {
      if (b.mdFalling) return { id: 'drop', bottom: -1e6 };   // a Today balloon falls in from the top: no ceiling until his first touch
      return { id: 'top', bottom: MYDAY_CEIL_Y };   // 5.7.16: one ceiling for every balloon (the hour value no longer limits a pop), so all of them bounce the same
    }
    // 5.7.16: any contact with any part of him is a full hit (arms, head, body, feet), not only the hands and head
    contactZones(body, scale = 1) {
      const z = super.contactZones(body, scale);
      if (!body || body.height < 60) return z;
      const top = body.y, x = body.center.x, h = body.height / GUY.height, r = 16 * h * scale;
      z.push({ x, y: top + 34 * h, r, zone: 'chest' }, { x, y: top + 54 * h, r, zone: 'belly' });
      z.push({ x: x - 9 * h * scale, y: top + body.height - 6 * h, r: 11 * h * scale, zone: 'leftFoot' }, { x: x + 9 * h * scale, y: top + body.height - 6 * h, r: 11 * h * scale, zone: 'rightFoot' });
      return z;
    }
    earlySizeMul() { return 1; }    // 5.7.16: no growing/slow "early game" ramp here: every balloon has the same size and fall from the start
    earlySpeedMul() { return 1; }
    roomRise(b, by) {   // a touch pops it up the bounce height (Today: by focus and length), and never past the ceiling
      b.mdFalling = false;
      const ceil = super.roomRise(b, by);
      b.mdRise = Math.min(ceil, ceil * dayLiftFrac());   // 5.7.16: every touch (any balloon, any part of him) takes it to the ceiling; only the Bounce height slider can shorten that
      return b.mdRise;
    }
    mdGroundSecs(b) {   // display only: seconds until this balloon would reach the floor if he does not touch it again
      if (!b.body || b.locked || b.mdWorkPaused) return Infinity;
      if (b.mdLegFall && this.today && b.mdToday && b.mdToday.legs) return Math.max(0, ((b.mdLegDue != null ? b.mdLegDue : this.mdLegDeadline(b.mdToday)) - this.today.clock) / this.mdDaySpeed());   // Spark: seconds left on this leg
      const yc = b.body.center.y, vy = b.body.velocity.y, floorC = FLOOR_Y - b.r;
      if (b.mdFalling) return Math.max(0, floorC - yc) / Math.max(20, vy, b.mdDropV || (DROP_V * podsMul));
      const vFall = Math.max(3, b.phys.vmax * this.board1GravityMul(getSettings()) * roomBlueFall());
      if (vy < 0) { const peak = b.peakY != null ? b.peakY : yc; return Math.abs(vy) / bounceGOf(b.mdToday) + Math.max(0, floorC - peak) / vFall; }
      return Math.max(0, floorC - yc) / Math.max(vFall, 0.9 * vy);
    }
    mdSetFall(b, by, R) {   // Today: the fall from the top of the bounce to the floor takes this event's time between hits (the Fall slider then scales it)
      const it = b.mdToday, p0 = b.mdPhys0; if (!it || !p0) return;
      const T0 = hitFallSecs(it, this.today ? this.today.clock : null), T = (b.mdScrollFree && SCROLL.bounce && SCROLL.bounce.fallSecs) ? Math.min(T0, SCROLL.bounce.fallSecs) : T0, apex = Math.max(by - R, MYDAY_CEIL_Y + b.r), D = Math.max(40, (FLOOR_Y - b.r) - apex);
      const fast = it.taps >= 1 && isFastTap(it), v = Math.min(fast ? FEEL.fallVMaxRef : 600, Math.max(3, D / T));
      const vDef = p0.vmax * super.board1GravityMul(getSettings()) * dayFallMulN(DAY_FALL.def) * roomBlueFall();   // this balloon's terminal speed at the default slider and k = 1
      const k = v / vDef;
      b.phys = { ...p0, vmax: p0.vmax * k, g: p0.g * k * (fast ? FEEL.refGravMul : 1) };
      b.mdFeel = { rise: Math.round(R), v: +v.toFixed(1), fallSecs: +T.toFixed(2), apexY: Math.round(apex) };
    }
    board1GravityMul(s) { return super.board1GravityMul(s) * dayFallMul(); }   // the Fall speed slider scales gravity and terminal speed together
    checkHit(time, s, b, body, who, hc = null) {
      if (who === 'guy' && this.mdStoryLocked()) return false;   // 5.8.9: once he has given up he hits nothing
      if (who === 'guy' && b.mdToday && this.mdWhoBlocked && this.mdWhoBlocked(b.mdToday)) return false;   // 5.10.2: commute / exclusive work / serial morning
      if (this.mdLockedTo && b.mdToday !== this.mdLockedTo) return false;   // 5.7.24: while committed (a ref game, or Lights for COMMIT.lightsMins) no other balloon counts, flexible included
      if (b.mdToday && b.mdToday.isTv && this.mdTvBlocked(b.mdToday)) return false;   // 5.7.26: one TV: while another show is up (TVS), this one cannot be counted
      if (b.mdLockRise) return false;   // 5.7.26: during Lights' 15-min lock the balloon is rising: touches do not count and cannot extend the lock
      const by0 = b.body ? b.body.center.y : 0;
      const hit = super.checkHit(time, s, b, body, who, hc);
      if (hit && this.mdFakesOn() && who === 'guy' && b.mdToday) this.mdFakesOnCatch(b.mdToday);   // 5.9.0: same catch sound and bounce; a bad balloon also adds a small lingering drag
      if (hit && who === 'guy' && b.mdRise) {
        const bonus = !!(b.mdBonus && b.mdToday && b.mdToday.bonus);   // 5.7.30: a tap on Lights after its win: a Sara smile (no cost, no tap count, no new commitment)
        if (!bonus && b.mdToday && b.mdToday.cost) this.mdChargeCost(b.mdToday, { x: b.body.center.x, y: by0 });   // 5.7.25: catching Christmas Lights costs money
        if (b.mdToday && b.mdToday.pay === 'work' && b.mdToday.lunch) this.mdLunchTap(b, b.mdToday);   // 5.7.26: Work's tap at lunch time = out; the next one = punch in
        if (bonus) this.mdBonusTap(b, by0);
        else if (b.mdToday) this.mdCountTap(b.mdToday);   // 5.7.26: taps per balloon
        this.mdCatchFx(b, by0, time);   // 5.7.25: ring, sparks and a buzz on every catch (Lights and Spark legs too)
        if (b.mdToday && b.mdToday.lockMins && !b.mdSafe) { this.mdStartLockRise(b, time); return hit; }
        if (b.mdToday && !bonus) this.mdStartCommit(b.mdToday);   // 5.7.24: first touch of a ref (or any other committing balloon) starts the commitment
        if (b.mdToday && b.mdToday.legs) this.mdLegHit(b, time);   // 5.7.21 Spark: a hit completes this leg; the next leg starts falling right away (no ceiling wait)
        else if (b.mdToday) {
          if (b.mdWorkPaused) { /* Work stays frozen at the top while an orange balloon is up */ }
          else {
            this.mdSetFall(b, by0, b.mdRise);   // 5.7.18: every non-parked balloon falls ceiling-to-floor in its between-hits time, including oneHit
            if (b.mdToday.oneHit) b.mdSafe = true;   // one hit keeps it safe: auto-rebounds near the floor, never pops, until the event ends
            if (b.mdToday.pausesWork) this.mdPauseWork();   // Lunch / Team Ties: Work is frozen at the top while the orange balloon is still in play
          }
        }
        const G = bounceGOf(b.mdToday), v0 = Math.sqrt(2 * G * b.mdRise);
        b.body.setVelocityY(-v0); b.body.setGravityY(G);
        b.mdHitAt = time; b.mdBounces = (b.mdBounces || 0) + 1; b.mdLast = { rise: Math.round(b.mdRise), v0: Math.round(v0) };
        if (this.mdFloatOn() && !b.mdLockRise && !b.mdWorkPaused) this.mdFloatHit(b);   // 5.11.2: Board 1 rise to the top, carry his speed, side-hand push
      }
      return hit;
    }
    // squash (wide and short) on the touch, then stretch (tall and thin) as it springs up, settling like a spring
    roomWobble(b, now = this.time ? this.time.now : 0) {
      if (!b.mdHitAt) return 0;
      const t = (now - b.mdHitAt) / 1000;
      if (t < 0 || t > FEEL.squashSecs) return 0;
      return FEEL.squash * Math.exp(-FEEL.squashDecay * t) * Math.cos(2 * Math.PI * FEEL.squashHz * t);
    }
    // ---- 5.7.29 pick the lunch time: a small chip in the top right (not on the balloon, so taps on Work are untouched) opens a row of time slots ----
    mdLunchWork() { const t = this.today; return (t && t.items.find((i) => i.pay === 'work' && i.lunch)) || null; }
    mdLunchUiInit() {
      this.mdLunchUiDestroy();
      const w = this.mdLunchWork(); if (!w) return;
      w.lunchDefault = { ...w.lunch };
      const cx = WIDTH - 77, cy = 58;
      this.mdLunchChip = this.add.rectangle(cx, cy, 124, 26, 0x2a1d15, 0.96).setStrokeStyle(1.5, 0xf4511e, 0.95).setDepth(10).setInteractive({ useHandCursor: true });
      this.mdLunchChip.mdUi = true;
      this.mdLunchChip.on('pointerdown', () => { if (this.mdLunchPanel) this.mdLunchClose(); else this.mdLunchOpen(); });
      this.mdLunchChipText = this.add.text(cx, cy, '', { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffb199' }).setOrigin(0.5).setDepth(11);
      this.mdLunchPanel = null; this.mdLunchSig = '';
      this.mdLunchUiTick();
    }
    mdLunchUiDestroy() {
      this.mdLunchClose();
      for (const o of [this.mdLunchChip, this.mdLunchChipText]) if (o) o.destroy();
      this.mdLunchChip = this.mdLunchChipText = null;
    }
    mdLunchClose() { if (this.mdLunchPanel) { for (const o of this.mdLunchPanel) o.destroy(); this.mdLunchPanel = null; this.mdLunchSig = ''; } }
    mdLunchSlots(w) { const set = new Set([...LUNCH.slots, w.lunchDefault ? w.lunchDefault.start : w.lunch.start]); return [...set].sort((a, b) => a - b); }
    mdLunchUiTick() {   // every frame: the chip text, and the panel closes the moment lunch is locked (started, passed or the day ended)
      const w = this.mdLunchWork(), chip = this.mdLunchChip; if (!w || !chip) return;
      const t = this.today, nowSt = lunchNowState(t.items, w, t.clock, this.mdLunchLocked()), locked = (lunchSlotState(t.items, w, t.clock, w.lunch.start) === 'locked' && nowSt !== 'ok') || t.over;
      if (this.mdLunchArmed && nowSt !== 'ok') this.mdLunchArmed = false;   // 5.8.4: a meeting / focus lock came up, the window closed or lunch started: the armed tap is cancelled
      const txt = this.mdLunchArmed ? 'Lunch: tap Work' : `Lunch ${fmtLunch(w.lunch.start)}` + (locked ? '' : ' \u25be');
      chip.setStrokeStyle(this.mdLunchArmed ? 2.5 : 1.5, this.mdLunchArmed ? 0xffe27a : 0xf4511e, 0.95); this.mdLunchChipText.setColor(this.mdLunchArmed ? '#fff0b8' : '#ffb199');
      if (this.mdLunchChipText.text !== txt) this.mdLunchChipText.setText(txt);
      chip.setAlpha(locked ? 0.55 : 1); this.mdLunchChipText.setAlpha(locked ? 0.55 : 1);
      if (locked && this.mdLunchPanel) this.mdLunchClose();
      if (this.mdLunchPanel) { const sig = this.mdLunchSlots(w).map((s) => lunchSlotState(t.items, w, t.clock, s)).join() + '|' + w.lunch.start + '|' + nowSt + (this.mdLunchArmed ? 'A' : ''); if (sig !== this.mdLunchSig) this.mdLunchOpen(); }
    }
    mdLunchOpen() {
      const w = this.mdLunchWork(), t = this.today; if (!w || !t || t.over) return;
      const nowSt = lunchNowState(t.items, w, t.clock, this.mdLunchLocked());
      if (lunchSlotState(t.items, w, t.clock, w.lunch.start) === 'locked' && nowSt !== 'ok') return;
      this.mdLunchClose();
      const slots = this.mdLunchSlots(w), n = slots.length, gap = 6, pw = WIDTH - 24, bw = (pw - 20 - gap * (n - 1)) / n, x0 = 12 + 10 + bw / 2, top = 80, by = top + 62;
      const objs = [], push = (o) => { objs.push(o); return o; };
      const bg = push(this.add.rectangle(WIDTH / 2, top + 69, pw, 138, 0x14100d, 0.97).setStrokeStyle(2, 0xf4511e, 0.9).setDepth(30).setInteractive()); bg.mdUi = true;   // swallows taps inside the panel
      const tx = (x, y, str, size, color, bold) => push(this.add.text(x, y, str, { fontFamily: 'system-ui, sans-serif', fontSize: size, color, fontStyle: bold ? 'bold' : 'normal' }).setOrigin(0.5).setDepth(32));
      tx(WIDTH / 2 - 14, top + 14, `Pick your lunch (${w.lunchDefault.mins} min, unpaid)`, '13px', '#ffd2c2', true);
      const x = push(this.add.rectangle(WIDTH - 30, top + 14, 28, 24, 0x2a1d15, 1).setStrokeStyle(1, 0xf4511e, 0.7).setDepth(31).setInteractive({ useHandCursor: true })); x.mdUi = true;
      x.on('pointerdown', () => this.mdLunchClose()); tx(WIDTH - 30, top + 14, '\u00d7', '18px', '#ffb199', true);
      const sigs = [];
      slots.forEach((s, i) => {
        const st = lunchSlotState(t.items, w, t.clock, s), cur = s === w.lunch.start, ok = st === 'ok' || cur, cxx = x0 + i * (bw + gap);
        sigs.push(st);
        const r = push(this.add.rectangle(cxx, by, bw, 46, cur ? 0x6b2a12 : ok ? 0x1d2b20 : 0x1a1a18, 1).setStrokeStyle(cur ? 2.5 : 1.5, cur ? 0xffb199 : ok ? 0x7ee08a : 0x4a4a46, 1).setDepth(31).setInteractive({ useHandCursor: ok && !cur })); r.mdUi = true;
        tx(cxx, by - 7, fmtLunch(s), '18px', cur ? '#ffffff' : ok ? '#eceae4' : '#6f6d66', true);
        const sub = cur ? (s === w.lunchDefault.start ? 'usual' : 'picked') : st === 'meeting' ? 'meeting' : st === 'passed' ? 'gone' : st === 'work' ? 'off work' : s === w.lunchDefault.start ? 'usual' : '';
        tx(cxx, by + 13, sub, '10px', cur ? '#ffd2c2' : ok ? '#9ad7a3' : '#6f6d66');
        if (ok && !cur) r.on('pointerdown', () => this.mdLunchPick(s));
      });
      // 5.8.4 "Lunch now": arms the next Work tap to start lunch right away (any time 11:30 AM to 1:30 PM). The picked / usual time above is only the plan; this overrides it.
      const okNow = nowSt === 'ok', armed = !!this.mdLunchArmed, why = { early: 'opens at 11:30', late: 'closed after 1:30', work: 'Work ends too soon', focus: 'focus lock', meeting: 'meeting', locked: 'lunch is set' }[nowSt] || '';
      const nb = push(this.add.rectangle(WIDTH / 2, top + 108, pw - 20, 28, armed ? 0x5a4a12 : okNow ? 0x1d2b20 : 0x1a1a18, 1).setStrokeStyle(armed ? 2.5 : 1.5, armed ? 0xffe27a : okNow ? 0x7ee08a : 0x4a4a46, 1).setDepth(31).setInteractive({ useHandCursor: okNow })); nb.mdUi = true;
      tx(WIDTH / 2, top + 108, armed ? 'Cancel: lunch on your next Work tap' : okNow ? 'Lunch now: then tap Work' : `Lunch now: ${why}`, '13px', armed ? '#fff0b8' : okNow ? '#eceae4' : '#6f6d66', true);
      if (okNow) nb.on('pointerdown', () => this.mdLunchArm());
      this.mdLunchPanel = objs; this.mdLunchSig = sigs.join() + '|' + w.lunch.start + '|' + nowSt + (armed ? 'A' : '');
    }
    mdLunchArm() {   // 5.8.4: arm (or cancel) a lunch that starts on the player's next Work tap; deliberate (the chip, then the button), so keep-up taps never start it
      const w = this.mdLunchWork(), t = this.today; if (!w || !t || t.over) return false;
      if (this.mdLunchArmed) this.mdLunchArmed = false;
      else if (lunchNowState(t.items, w, t.clock, this.mdLunchLocked()) === 'ok') this.mdLunchArmed = true; else return false;
      Rec.event(this.time.now, 'myday-lunch-arm', { armed: this.mdLunchArmed, clock: t.clock });
      this.mdLunchClose(); this.mdLunchUiTick(); return true;
    }
    mdLunchPick(s) {   // the hard limits live in lunchSlotState: once lunch has started or passed nothing changes; never into a meeting hold
      const w = this.mdLunchWork(), t = this.today; if (!w || !t) return false;
      if (lunchSlotState(t.items, w, t.clock, s) !== 'ok') return false;
      const mins = w.lunchDefault.mins; w.lunch = { start: s, end: s + mins, mins };
      Rec.event(this.time.now, 'myday-lunch-pick', { start: s, clock: t.clock });
      this.mdLunchClose(); this.mdLunchUiTick();
      const f = this.add.text(WIDTH - 77, 84, `Lunch at ${fmtLunch(s)}`, { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffb199', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(31);
      this.tweens.add({ targets: f, y: f.y - 14, alpha: 0, duration: 1200, onComplete: () => f.destroy() });
      return true;
    }
    mdLunchTap(b, it) {   // a tap on Work: before lunch it is a normal tap; from the lunch start on, the next tap turns it orange (out); a tap while orange punches back in
      const t = this.today, c = t.clock, x = Math.min(WIDTH - 70, Math.max(70, b.body.center.x));
      const say = (txt, col) => { const f = this.add.text(x, Math.max(80, b.body.center.y - 50), txt, { fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold', color: col, stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9); this.tweens.add({ targets: f, y: f.y - 46, alpha: 0, duration: 1300, onComplete: () => f.destroy() }); };
      this.mdDropClear(b, it);   // 5.8.5: any hit on Work ends the lunch drop (it is the hit it was for)
      const armedOk = !!this.mdLunchArmed && lunchNowState(t.items, it, c, this.mdLunchLocked()) === 'ok';   // 5.8.4: "Lunch now" was armed, and nothing blocks it
      if (it.lunchState === 'before' && (armedOk || c >= it.lunch.start - LUNCH.slackMins)) {
        if (!armedOk && c >= it.lunch.end) { if (c > LUNCH.windowEnd) it.lunchState = 'done'; return; }   // the planned lunch time is over: lunch stays available (Lunch now) until 1:30 PM, then no lunch today
        if (armedOk) { const mins = (it.lunchDefault || it.lunch).mins; it.lunch = { start: c, end: c + mins, mins }; this.mdLunchArmed = false; Rec.event(this.time.now, 'myday-lunch-now', { clock: c }); }   // the tap overrides the planned time
        it.lunchState = 'out'; it.lunchOutAt = c; b.mdLunch = true; say('LUNCH (unpaid)', '#ffb199');
        Rec.event(this.time.now, 'myday-lunch-out', { clock: c });
      } else if (it.lunchState === 'out') {
        it.lunchUnpaid += Math.max(0, c - it.lunchOutAt); it.lunchState = 'done'; it.lunchInAt = c; b.mdLunch = false; say('PUNCHED IN', '#8ecbff');
        Rec.event(this.time.now, 'myday-lunch-in', { clock: c });
      }
    }
    // ---- 5.7.30 Lights bonus: after the win the balloon stays up to the end of its window; every extra tap is a Sara smile (hard cap, minimum gap) ----
    mdLightsWin(it) {   // Lights' 2nd tap: it is WON now (same bookkeeping as mdTodayEnd) and the balloon stays up for bonus taps
      const b = this.mdTodayBalloon(it), t = this.today;
      it.state = 'won'; t.wonOrder.push(it.idx);
      this.mdPayWin(it, b && b.body ? { x: b.body.center.x, y: b.body.center.y } : { x: WIDTH / 2, y: 200 });
      if (getSettings().sound) playChime();
      Rec.event(this.time.now, 'myday-won', { title: it.title });
      it.bonus = { n: 0, lastAt: this.time.now, leaveAt: null };
      if (b) {
        b.mdBonus = true; b.mdSafe = true;
        const c = this.add.text(b.body.center.x, b.body.center.y - 50, 'WON!', { fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#f2c94c', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
        this.tweens.add({ targets: c, y: c.y - 70, alpha: 0, duration: 1500, onComplete: () => c.destroy() });
        this.mdSetFall(b, b.body.center.y, b.mdRise || 0);   // re-aim the fall to the bonus pace now
      }
      this.mdTodayUi();
    }
    mdBonusTap(b, y) {   // returns true when this tap counted as a Sara smile
      const it = b.mdToday, bo = it && it.bonus, now = this.time.now; if (!bo || bo.leaveAt) return false;
      if (bo.n >= LIGHTS.bonusMax || now - bo.lastAt < LIGHTS.bonusGapSecs * 1000) return false;
      bo.n += 1; bo.lastAt = now; it.saraSmiles = bo.n; this.saraSmiles = (this.saraSmiles || 0) + 1;
      this.mdHeartPop(b.body.center.x, y, bo.n);
      Rec.event(now, 'myday-sara-smile', { n: bo.n, total: this.saraSmiles, clock: this.today.clock });
      if (bo.n >= LIGHTS.bonusMax) bo.leaveAt = now + 1100;   // the cap: it floats away after the last heart (done in the step, not mid-hit)
      return true;
    }
    mdHeartPop(x, y, n) {   // a small pink heart pops up from the balloon, with the running count
      const cx = Math.min(WIDTH - 40, Math.max(40, x)), g = this.add.graphics().setDepth(9.5).setPosition(cx, Math.max(100, y - 30));
      g.fillStyle(0xff5d8f, 1).fillCircle(-5, -3, 6).fillCircle(5, -3, 6).fillTriangle(-10.6, 0.5, 10.6, 0.5, 0, 12);
      g.fillStyle(0xffffff, 0.45).fillCircle(-7, -5, 1.8);
      g.setScale(0.3);
      this.tweens.add({ targets: g, scale: 1.25, duration: 220, ease: 'Back.Out' });
      this.tweens.add({ targets: g, y: g.y - 46, alpha: 0, delay: 650, duration: 800, onComplete: () => g.destroy() });
      const tx = this.add.text(cx, g.y + 20, `Sara smile ${n}/${LIGHTS.bonusMax}`, { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#ff9fbd', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9.5);
      this.tweens.add({ targets: tx, y: tx.y - 40, alpha: 0, delay: 700, duration: 900, onComplete: () => tx.destroy() });
    }
    mdCountTap(it) {   // every touch by him is a tap; a chore (tapsFinish) is won on its Nth tap (handled next frame in mdTodayStep)
      it.tapCount = (it.tapCount || 0) + 1;
      if (it.tapsFinish && it.taps && it.tapCount >= it.taps) it.tapDone = true;
    }
    mdFocusLocked() { const lk = this.mdLockedTo; if (!lk) return false; const k = lk.commitKind || commitKindOf(lk); return k === 'ref' || k === 'meeting'; }   // 5.7.37: cameras on (a ref game, a meeting / Team Ties)
    mdShowSlots() { const t = this.today; return showSlots((t && t.tvs) || getTvs(), t ? t.phone : getPhone(), this.mdFocusLocked()); }   // 5.7.37: TVs, plus the phone unless he is in a focus lock
    mdTvBlocked(it) {   // 5.7.26 one TV: TVS shows can be up at once; a show he has touched and that is still up holds a screen (5.7.37: TVs + the phone, minus the phone during a focus lock)
      const t = this.today; if (!t || !it) return false;
      const held = t.items.filter((x) => x !== it && x.isTv && x.state === 'up' && (x.tapCount || 0) > 0).length;
      return held >= this.mdShowSlots();
    }
    mdCatchFx(b, y, time) {
      if (this.mdSkinOn()) return;   // 5.8.14: no catch-hint ring (or buzz) in Dean mode — it reads as HUD
      b.mdFx = { x: b.body.center.x, y, at: time, n: b.mdBounces || 0 };
      if (FEEL.buzzMs > 0 && typeof navigator !== 'undefined' && navigator.vibrate) { try { navigator.vibrate(FEEL.buzzMs); } catch (e) { /* no haptics here */ } }
    }
    mdDrawCatchFx(g, b) {   // 5.7.25: a ring and a few sparks at the touch point, in the balloon's color, gone in ringSecs
      if (this.mdSkinOn()) return;   // 5.8.14: hidden in Dean mode
      const f = b.mdFx; if (!f || !this.time) return;
      const k = (this.time.now - f.at) / (FEEL.ringSecs * 1000);
      if (k < 0 || k >= 1) return;
      const e = 1 - Math.pow(1 - k, 3), col = parseInt(String(this.shownColor(b)).replace('#', ''), 16) || 0xffffff;
      g.lineStyle(3 * (1 - k) + 1, 0xffffff, 0.85 * (1 - k)).strokeCircle(f.x, f.y, b.r + FEEL.ringGrow * e);
      for (let i = 0; i < FEEL.sparks; i++) {
        const a = (i / FEEL.sparks) * Math.PI * 2 + f.n * 0.7, d = b.r * 0.7 + FEEL.sparkDist * e;
        g.fillStyle(i % 2 ? 0xffffff : col, 1 - k).fillCircle(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 3.2 * (1 - 0.6 * k));
      }
    }
    mdSkinResolve() {   // ?skin=dean (a direct link) wins; else the saved pick (balloon3.skin.v1); anything else is Normal
      let n = null; try { const p = new URLSearchParams(location.search).get('skin'); if (p && MD_SKINS[p]) n = p; else n = localStorage.getItem(SKIN_KEY); } catch (e) { n = null; }
      return n && n !== 'normal' && MD_SKINS[n] ? n : null;
    }
    mdSkinOn() {
      if (this.mdSkinName === undefined) { this.mdSkinName = this.mdSkinResolve(); setSkin(this.mdSkinName); }
      return this.mdSkinName !== null;
    }
    mdSkinDef() { return this.mdSkinOn() ? MD_SKINS[this.mdSkinName] : null; }
    mdSkinSet(name, persist) {   // the picker: switches live; the pick is remembered only when persist
      const n = name && name !== 'normal' && MD_SKINS[name] ? name : null;
      if (n !== this.mdSkinName) { const wasStory = this.mdStoryReal(); this.mdSkinHook('reset'); this.mdSkinName = n; setSkin(n); this.mdApplyUnlockView(true); if (this.mdMode === 'today' && wasStory !== this.mdStoryReal()) this.mdTodayLoad(); }   // 5.8.9: Dean plays his own random day, so switching to or from him starts the right day
      if (persist) { try { localStorage.setItem(SKIN_KEY, n || 'normal'); } catch (e) { /* no storage */ } }
    }
    mdApplyUnlockView(live) {   // the unlocks that count TODAY: the real (saved) ones, or in a noTech skin none of them except the Tesla. Real objects are kept, so switching back restores them
      const t = this.today, R = this.mdRealUnlocks; if (!t || !R) return;
      const d = this.mdSkinDef(), off = !!(d && d.noTech);
      t.tvs = off ? TVS : R.tvs; t.speedMul = off ? SPEED_MUL : R.speedMul; t.cat = off ? null : R.cat; t.phone = off ? false : R.phone; t.earbuds = off ? null : R.earbuds; t.spark = off ? false : R.spark;
      if (live && this.mdMode === 'today') { this.mdCatInit(); this.mdTvIconSync(); this.mdPodsSync(); }   // switching skins mid-day: the cat and the screens icon follow at once; AirPods upgrade follows too
    }
    mdSkinHook(k, ...a) { const d = this.mdSkinDef(), f = d && d.rules && d.rules[k]; return f ? this[f](...a) : undefined; }
    // ---- 5.8.7 Dean rules: splats on the floor (SKIN_DEAN.splat) ----
    // ---- 5.8.9 the Dean story: a self-playing cartoon. Same physics and same character; no player control at all. Five acts by the share of the day gone (SKIN_DEAN.story.acts):
    // 1 he catches balloons and smiles; 2 his stamina crashes (bad food); 3 he is angry and every balloon lands just out of reach; 4 the balloons turn to poop; 5 he gives up, couch and car game.
    // "Don's Free Fucking Advice" is a helium balloon Don (an NPC) carries in a few times in acts 2-5; Dean refuses it each time, angrier; the last offer is the finale (slip, pop, robot, atoms).
    mdStoryReal() { return this.mdStoryOn() && this.mdStoryGet().ai; }   // the self-playing story (not the paused debug mode the older tests use)
    mdStoryOn() { const d = this.mdSkinDef(); return !!(d && d.story); }
    mdStoryRng() {   // 5.10.10: Dean's random-looking day and drop x come from the story seed, not Math.random
      const st = this.mdStoryGet();
      if (!st.rng) st.rng = pathsRng(((SKIN_DEAN.story && SKIN_DEAN.story.seed) || 5813) >>> 0);
      return st.rng;
    }
    mdStoryGet() {
      if (!this.mdStory) {
        this.mdStory = { act: 1, sitK: 0, walk: null, log: [], off: null, offN: 0, advLog: [], script: false, converted: false, mad: 0, tired: 0, refuse: 0, lungeAt: 0, free: false, ai: true, forceAct: 0, tx: null, replay: false };
        try { const q = new URLSearchParams(location.search); if (q.has('debug')) { if (q.get('ai') === 'off') { this.mdStory.free = true; this.mdStory.ai = false; } if (/^[1-5]$/.test(q.get('act') || '')) this.mdStory.forceAct = Number(q.get('act')); } } catch (e) { /* no query */ }
      }
      return this.mdStory;
    }
    mdFrac() { const t = this.today; return t && t.end > t.wake ? Math.min(1, Math.max(0, (t.clock - t.wake) / (t.end - t.wake))) : 0; }
    mdStoryAct() {
      const st = this.mdStoryGet(), S = SKIN_DEAN.story; let a = 1; const f = this.mdFrac();
      if (st.free) { st.act = st.forceAct || 1; return st.act; }   // ?debug&ai=off (the older Dean tests): the story is paused at a fixed act, on the calendar day
      for (let i = 1; i < S.acts.length; i++) if (f >= S.acts[i]) a = i + 1;
      if (st.forceAct && !this.mdStoryActSeen && this.today) { this.mdStoryActSeen = true; this.mdTodaySet(this.today.wake + S.acts[st.forceAct - 1] * (this.today.end - this.today.wake) + 0.4); a = st.forceAct; }   // ?debug&act=N starts in act N (tests, screenshots)
      st.act = a; return a;
    }
    mdSplatActive() { const d = this.mdSkinDef(); return !!d && (!d.story || (this.mdStoryAct() >= 4 && !this.mdStoryGet().converted)); }   // turds, splats, droplets and splat sounds from act 4
    mdStoryLocked() { return this.mdStoryOn() && !this.mdStoryGet().free && this.mdStoryAct() >= 3; }   // acts 3-5: he can never catch one
    mdStoryMul() {   // his stamina: full in act 1, crashing through act 2, then low
      const S = SKIN_DEAN.story, a = this.mdStoryAct(), f = this.mdFrac();
      if (a === 1) return 1; if (a >= 3) return S.tiredMul;
      return 1 - (1 - S.tiredMul) * Math.min(1, (f - S.acts[1]) / Math.max(0.001, S.acts[2] - S.acts[1]) * 1.6);
    }
    mdDeanDay() {   // the day Dean plays: balloons that fall at random x and random times, plain and unlabeled (not the calendar)
      const S = SKIN_DEAN.story, ev = [], cols = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#fb8c00', '#00acc1', '#d81b60'];
      const hh = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
      const wake = 6 * 60, end = 22 * 60, lo = wake + 8, hi = end - 50, n = S.balloons, span = hi - lo, slot = span / n;
      const rng = this.mdStoryRng(), starts = [];
      for (let i = 0; i < n; i++) starts.push(Math.round(lo + (i + 0.5) / n * span + (rng() * 2 - 1) * slot * 2));   // 5.8.13: one balloon in each slice of the day so every act has drops, then jitter by up to two slices so the gaps are irregular. 5.10.10: seeded, so the day is repeatable
      starts.sort((a, b) => a - b);
      for (let i = 0; i < n; i++) { const a = Math.max(lo, Math.min(hi, starts[i])), d = 14 + Math.floor(rng() * 40); ev.push({ title: `Balloon ${i + 1}`, short: 'B', color: cols[Math.floor(rng() * cols.length)], start: hh(a), end: hh(Math.min(21 * 60 + 59, a + d)) }); }
      return { date: '', label: 'Dean', events: ev, wakeMin: 6 * 60, endMin: 22 * 60, max: S.balloons };
    }
    mdStoryPre(time, delta) {   // before the base update: no keys; his autoplay steers with the same steer a finger uses (no teleports)
      const st = this.mdStoryGet(), S = SKIN_DEAN.story, t = this.today;
      if (!st.ai) return;
      if (this.keys) { this.mdKeysSaved = this.keys; this.keys = null; }   // keyboard input does nothing in Dean mode
      if (!t) return;
      const act = this.mdStoryAct();
      const gb = this.guy.body, g = gb.center.x, lo = WALL + 22, hi = WIDTH - WALL - 22, clear = act >= 3 ? S.clearDx : 0, o = st.off, seated = st.sitK > 0.5;
      st.script = !!(o && o.fin && ['rise', 'storm', 'slip', 'pop', 'robot', 'atoms', 'happy'].includes(o.state));
      st.mad = act === 1 ? 0 : act === 2 ? 0.12 : act === 3 ? Math.min(1, 0.45 + 0.55 * (this.mdFrac() - S.acts[2]) / Math.max(0.001, S.acts[3] - S.acts[2])) : act === 4 ? 1 : 0.55;
      st.tired = act === 1 ? 0 : act === 2 ? Math.min(1, (this.mdFrac() - S.acts[1]) / Math.max(0.001, S.acts[2] - S.acts[1]) * 1.6) : act === 5 ? 0.6 : 1;
      st.refuse = o && (o.state === 'offer' || (!o.fin && o.state === 'shrug')) ? 1 : 0;
      if (o && o.fin && o.state === 'happy') { st.mad = 0; st.tired = 0; }
      if (st.refuse) { st.mad = Math.max(st.mad, Math.min(1, 0.4 + 0.2 * o.i)); st.tired = 0; if (!seated) this.lastFacing = -o.side; }   // each refusal angrier; he turns his back on Don
      if (st.script) { this.steer.id = 99; this.steer.sx = g; return; }
      if (act >= 5) { this.steer.id = 99; this.steer.sx = g; return; }
      const lows = this.balloons.filter((b) => b.body && b.mdToday && !b.popped && b.body.center.y < FLOOR_Y - 10);
      const seeking = lows.filter((b) => b.body.center.y > 60).sort((p, q) => q.body.center.y - p.body.center.y)[0];
      if (st.refuse) { this.steer.id = 99; this.steer.sx = g; return; }   // while he refuses Don he stands his ground
      let tx = g; if (seeking && !st.refuse) tx = seeking.body.center.x;
      if (clear) {   // acts 3-4: he runs for it but never gets within reach (he stops short of every falling balloon: a near-miss)
        const near = lows.filter((b) => b.body.center.y > FLOOR_Y - 420);
        if (seeking && !st.refuse) { const sd = (g >= seeking.body.center.x ? 1 : -1); tx = seeking.body.center.x + sd * clear; if (tx < lo || tx > hi) tx = seeking.body.center.x - sd * clear; }
        for (let i = 0; i < 3; i++) for (const b of near) { const bx = b.body.center.x; if (Math.abs(tx - bx) < clear - 1) { const sd = tx >= bx ? 1 : -1; let nx = bx + sd * clear; if (nx < lo || nx > hi) nx = bx - sd * clear; tx = nx; } }
        tx = Math.min(hi, Math.max(lo, tx));
        if (!st.refuse && seeking && Math.abs(g - seeking.body.center.x) < clear + 16 && seeking.body.center.y > FLOOR_Y - 280 && time - st.lungeAt > 650) { this.swingAt = time; st.lungeAt = time; }   // the lunge, and the miss
      }
      this.steer.id = 99; this.steer.sx = Math.abs(tx - g) > 10 ? g + Math.sign(tx - g) * 160 : tx;
    }
    mdStoryPost(time, delta) {   // after the base update
      const st = this.mdStoryGet(), S = SKIN_DEAN.story, dt = Math.min(0.1, (delta || 16.7) / 1000), t = this.today; if (!t) return;
      if (!st.ai) { setStory(null); return; }
      const act = this.mdStoryAct(), gb = this.guy.body, o = st.off;
      this.hopping = false; this.sprinting = false; this.sprintDir = 0;   // no hops, no sprint: nothing but his autoplay moves him
      if (st.ai && !st.script && act >= 5) {
        if (st.walk == null) st.walk = 'walk';
        if (st.walk === 'walk') {
          const d = S.couchX - gb.center.x;
          if (Math.abs(d) < 3) { st.walk = 'sit'; gb.reset(S.couchX, FLOOR_Y - gb.height / 2); gb.setVelocity(0, 0); }
          else { const dir = Math.sign(d); gb.setVelocityX(dir * S.walkPx * 0.8); if (gb.velocity.y < 0) gb.setVelocityY(0); this.lastFacing = dir; this.runPhase += (S.walkPx / 280) * 0.2; }
        } else { st.sitK = Math.min(1, st.sitK + dt / 0.5); gb.reset(S.couchX, FLOOR_Y - gb.height / 2); gb.setVelocity(0, 0); this.lastFacing = 1; }
      } else if (!st.script && st.sitK > 0) { st.sitK = 0; st.walk = null; }
      if (st.ai && act >= 3) for (const b of this.balloons) {   // backup: a balloon near him is eased away so it always lands clear (a gap of clearDx - radius - hand reach)
        if (!b.body || !b.mdToday || b.body.center.y < FLOOR_Y - 330) continue; const d = b.body.center.x - gb.center.x;
        if (Math.abs(d) > S.clearDx + 40 && Math.abs(d) < (act >= 5 ? 420 : 260) && b.body.velocity.y > 0) { b.body.setVelocityX(-Math.sign(d) * Math.min(130, (Math.abs(d) - S.clearDx - 28) * 1.6)); }   // the far ones drift in so each lands just out of reach, not across the room
        if (b.body.center.y > FLOOR_Y - 160 && Math.abs(d) < S.clearDx && typeof b.body.reset === 'function') { const sd = d === 0 ? 1 : Math.sign(d); b.body.reset(gb.center.x + sd * S.clearDx, b.body.center.y); }   // the last stretch: snap just out of reach (reset sets the center)
        if (Math.abs(d) < S.clearDx + 8) { const sd = d === 0 ? 1 : Math.sign(d); b.body.setVelocityX(sd * Math.min(240, 70 + (S.clearDx + 8 - Math.abs(d)) * 3.2)); }
      }
      this.mdOfferStep(time, dt);
      const off = st.off, fin = off && off.fin ? off : null, slipK = fin && fin.state === 'slip' ? Math.max(0.001, fin.k || 0) : 0;
      let wave = null, cross = 0;
      if (st.refuse && off && !off.fin && off.state === 'offer' && st.sitK < 0.5) {   // 5.8.11: one hand waves Don off a couple of times, then the arms cross; later offers are bigger and faster
        const Off = S.offer, dur = Off.waveSecs / (1 + off.i * Off.waveSpeedStep), amp = Off.waveAmp + off.i * Off.waveAmpStep;
        if (off.t < dur) wave = { i: off.i, t: off.t, dur, amp, flicks: Off.waveFlicks, side: off.side };
        else cross = 1;
      } else if ((st.refuse && st.sitK < 0.5) || (fin && fin.state === 'happy')) cross = 1;
      setStory({ mad: st.mad, tired: st.tired, sit: st.sitK, refuse: st.refuse, cross, wave, slip: slipK, stun: fin && (fin.state === 'robot' || fin.state === 'atoms') ? 1 : 0, t: time });
      this.mdStoryDraw(time, act);
      this.mdReplayDraw();
    }
    mdOfferStep(time, dt) {   // Don walks in with "Don's Free Fucking Advice"; Dean refuses (each time angrier). The last offer is on the couch and ends with the slip, the pop and the robot
      const st = this.mdStoryGet(), S = SKIN_DEAN.story, O = S.offer, F = S.finale, gb = this.guy.body, t = this.today, f = this.mdFrac(), g = gb.center.x;
      let o = st.off;
      const total = O.at.length + 1;
      if (!o && !t.over && st.offN < total) {
        const fin = st.offN === O.at.length, at = fin ? F.at : O.at[st.offN];
        if (!fin && f > at + O.lateSkip) { st.offN++; return; }   // a jump in time (tests) skips the offers already long past
        if (f >= at && this.mdStoryAct() >= (fin ? 5 : 2) && (!fin || st.sitK >= 1)) {
          let side = fin ? 1 : (g > WIDTH / 2 ? -1 : 1), tx;
          if (fin) tx = S.couchX + F.donDx;
          else { const lo = WALL + 34, hi = WIDTH - WALL - 34; tx = g + side * O.dx; if (tx < lo || tx > hi) { side = -side; tx = g + side * O.dx; } tx = Math.min(hi, Math.max(lo, tx)); }
          st.off = o = { i: st.offN, fin, state: 'in', t: 0, side, x: side > 0 ? WIDTH + 34 : -34, phase: 0, tx, bal: 1, k: 0, shim: 0, pop: null, diss: [], gifts: [], total: 0, converted: 0 };
          Rec.event(this.time.now, 'dean-offer', { i: o.i, fin });
        }
      }
      if (!o) return;
      o.t += dt; const bx = () => o.x - o.side * 16;
      if (o.state === 'in') { const d = o.tx - o.x; o.x += Math.sign(d) * Math.min(Math.abs(d), O.walkPx * dt); o.phase += dt * 9; if (Math.abs(o.tx - o.x) < 0.5) { o.state = 'offer'; o.t = 0; } }
      else if (o.state === 'offer') { o.shim = Math.min(1, o.t / 0.5); if (o.t >= (o.fin ? F.offerSecs : O.holdSecs)) { o.t = 0; o.state = o.fin ? 'rise' : 'shrug'; } }
      else if (!o.fin && o.state === 'shrug') { o.shim = Math.max(0, 1 - o.t / O.shimmerFade); if (o.t >= O.shrugSecs) { o.state = 'out'; o.t = 0; } }
      else if (!o.fin && o.state === 'out') { o.x += o.side * O.walkPx * dt; o.phase += dt * 9; o.shim = 0; if (o.x > WIDTH + 60 || o.x < -60) { st.advLog.push({ i: o.i, refused: true, touched: false }); st.off = null; st.offN++; return; } }
      else if (o.fin) this.mdFinaleStep(o, dt, time, bx());
    }
    mdFinaleStep(o, dt, time, balX) {   // the finale: rise, storm off, slip on a splat, bump the balloon, the robot, atoms rearranged, stunned, grudgingly happy (held to the end of the day)
      const st = this.mdStoryGet(), S = SKIN_DEAN.story, F = S.finale, gb = this.guy.body, t = this.today, cx = S.couchX, fy = FLOOR_Y - gb.height / 2;
      const park = (x) => { gb.reset(x, fy); gb.setVelocity(0, 0); };
      if (o.state === 'rise') {
        st.sitK = Math.max(0, st.sitK - dt / 0.5); park(cx); this.lastFacing = 1;
        if (st.sitK <= 0) { o.state = 'storm'; o.t = 0; o.xs = cx + F.splatDx; o.xc = (o.tx - o.side * 16) - F.contactDx; o.gx = cx; this.mdSplats = this.mdSplats || []; this.mdSplats.push({ x: o.xs, dryAt: Infinity, born: t.clock, stepped: false, k: (this.mdSplatN = (this.mdSplatN || 0) + 1) }); o.slipSplat = true; }
      } else if (o.state === 'storm') {
        o.gx = Math.min(o.xs, o.gx + F.stormPx * dt); park(o.gx); gb.setVelocityX(F.stormPx); this.lastFacing = 1; this.runPhase += dt * 9;
        if (o.gx >= o.xs - 0.5) { o.state = 'slip'; o.t = 0; o.x0 = o.gx; o.k = 0; }
      } else if (o.state === 'slip') {   // the comic skid on the splat, into the balloon
        o.k = Math.min(1, o.t / F.slideSecs); o.gx = o.x0 + (o.xc - o.x0) * (1 - Math.pow(1 - o.k, 2.2)); park(o.gx); gb.setVelocityX(F.stormPx); this.lastFacing = 1;
        if (o.k >= 1) { o.contact = true; o.contactAt = t.clock; o.state = 'pop'; o.t = 0; o.pop = { x: balX, y: FLOOR_Y - gb.height - 38 }; Rec.event(this.time.now, 'dean-bump', { x: Math.round(o.gx) }); }
      } else if (o.state === 'pop') {
        park(o.gx); o.x += (o.tx + 22 - o.x) * Math.min(1, dt * 2);
        if (o.t >= F.popSecs) { o.state = 'robot'; o.t = 0; o.rx = o.pop.x; o.robot = true; o.robotAt = t.clock; }
      } else if (o.state === 'robot') {
        park(o.gx); o.x += (o.tx + 22 - o.x) * Math.min(1, dt * 2); o.rx = o.pop.x - F.robotWalk * Math.min(1, o.t / F.robotSecs); o.phase += dt * 7;
        if (o.t >= F.robotSecs) {   // the atoms: every splat (and every turd in the air) is converted; from here the balloons are balloons and nothing splats
          o.state = 'atoms'; o.t = 0; st.converted = true;
          const sp = [...(this.mdSplats || [])].sort((a, b) => a.x - b.x); o.total = sp.length; o.turdsAir = this.balloons.filter((b) => b.mdToday).length;
          sp.forEach((s, i) => o.diss.push({ x: s.x, t0: o.t + i * F.atomStagger, id: s.k, done: false, kind: F.gifts[i % F.gifts.length] })); this.mdSplats = [];
        }
      } else if (o.state === 'atoms') {
        park(o.gx); o.x += (o.tx + 22 - o.x) * Math.min(1, dt * 2); o.phase += dt * 7;
        for (const d of o.diss) if (!d.done && o.t >= d.t0 + F.atomSecs) { d.done = true; o.converted++; o.gifts.push({ x: d.x, kind: d.kind, born: o.t, id: d.id }); }
        if (o.converted >= o.total && o.t > (o.diss.length ? o.diss[o.diss.length - 1].t0 : 0) + F.atomSecs + F.stunSecs) { o.state = 'happy'; o.t = 0; }
      } else if (o.state === 'happy') { park(o.gx); o.x += (o.tx + 22 - o.x) * Math.min(1, dt * 2); if (o.t >= (F.happyHold || 8)) st.replay = true; }   // 5.8.12: after the hold, the unlabeled replay icon
    }
    mdStoryDraw(time, act) {   // Don and his balloon, Dean's bubbles, the robot and the atoms, the junk food, the couch and the TV
      const st = this.mdStoryGet(), S = SKIN_DEAN.story, O = S.offer, F = S.finale, o = st.off, gb = this.guy.body, k = time / 1000;
      if (!this.mdAdvG) this.mdAdvG = this.add.graphics().setDepth(9.6);
      if (this.guyGfx) this.guyGfx.setDepth(o && !o.fin && ['in', 'offer', 'shrug', 'out'].includes(o.state) ? 6.5 : 6);   // 5.8.11: Dean stays in front of Don so the wave-off is visible
      if (!this.mdNpcG) this.mdNpcG = this.add.graphics().setDepth(6.2);
      if (!this.mdGiftG) this.mdGiftG = this.add.graphics().setDepth(1.7);
      const g = this.mdAdvG, n = this.mdNpcG, G = this.mdGiftG; g.clear(); n.clear(); G.clear();
      const bubble = (x, y, kind, al) => {
        g.fillStyle(0xffffff, al).fillRoundedRect(x - 13, y - 13, 26, 22, 8); g.fillTriangle(x - 5, y + 8, x + 3, y + 8, x - 7, y + 16); g.lineStyle(1.6, 0x2a2a2a, al).strokeRoundedRect(x - 13, y - 13, 26, 22, 8);
        if (kind === '?') { g.lineStyle(2.6, 0x2a2a2a, al).beginPath(); g.arc(x, y - 5, 4.4, Math.PI * 1.05, Math.PI * 2.4, false); g.lineTo(x, y + 0.5); g.strokePath(); g.fillStyle(0x2a2a2a, al).fillCircle(x, y + 4.6, 1.5); }
        else { g.lineStyle(2, 0xd8362f, al); g.beginPath(); g.moveTo(x - 9, y - 1); g.lineTo(x - 6, y - 8); g.lineTo(x - 3, y + 2); g.lineTo(x, y - 8); g.strokePath(); g.lineStyle(2, 0x2a2a2a, al).beginPath(); g.arc(x + 5, y - 2, 3.4, 0, Math.PI * 1.7, false); g.strokePath(); g.lineBetween(x - 8, y + 4, x + 9, y + 5); g.lineStyle(1.8, 0xd8362f, al).lineBetween(x + 2, y - 8, x + 9, y - 8); }
      };
      if (o) {
        const face = -o.side, hgt = GUY.height, body = { center: { x: o.x, y: FLOOR_Y - hgt / 2 }, y: FLOOR_Y - hgt, bottom: FLOOR_Y, height: hgt };
        const walking = o.state === 'in' || o.state === 'out', shrug = o.state === 'shrug', fm = o.fin && o.state === 'happy';
        const tilt = o.state === 'offer' ? 2.4 * face : fm ? (Math.floor(k * 0.7) % 2 === 0 ? 1.6 * Math.sin(k * 7) : 0) : 0;
        drawKid(n, body, { now: time, phase: o.phase, swingAt: -1e9, handScale: 1, armsUp: shrug, sprint: false, facing: o.state === 'out' ? o.side : face, moving: walking, npc: true, headTilt: tilt });
        const A = O.balloonR, bobY = Math.sin(k * 2.4 + o.i) * 3;
        const bxx = o.x - o.side * 16 + Math.sin(k * 1.7) * 3, byy = FLOOR_Y - hgt - 40 + bobY;
        if (!['offer', 'shrug', 'in'].includes(o.state)) o.shim = 0;
        if (o.shim > 0 && o.state !== 'out') for (let i = 0; i < 7; i++) {   // a ghost shimmer: balloons turning into coins; it fades when he refuses
          const an = k * 1.6 + i * 0.9, rr = A + 24 + 6 * Math.sin(k * 2 + i), cx2 = bxx + Math.cos(an) * rr, cy2 = byy + Math.sin(an) * rr * 0.8, m = (Math.sin(k * 3 + i * 1.7) + 1) / 2, al = 0.55 * o.shim;
          g.fillStyle([0xe53935, 0x1e88e5, 0x43a047, 0xfdd835][i % 4], al * (1 - m)).fillCircle(cx2, cy2 - 1, 7); g.fillStyle(0xf2c94c, al * m).fillCircle(cx2, cy2, 6.2); g.lineStyle(1.4, 0xa67c00, al * m).strokeCircle(cx2, cy2, 6.2); g.lineStyle(1.6, 0xa67c00, al * m).lineBetween(cx2, cy2 - 3, cx2, cy2 + 3);
        }
        const popped = o.pop != null;
        if (!popped) {   // the helium balloon on a string, floating up from his raised hand
          g.lineStyle(1.4, 0xcfcfcf, 1).beginPath(); g.moveTo(o.x - o.side * 18, FLOOR_Y - 56); g.lineTo(bxx - 2, byy + A + 12); g.lineTo(bxx, byy + A + 5); g.strokePath();
          g.fillStyle(0xf2c94c, 1).fillCircle(bxx, byy, A); g.lineStyle(3, 0x9a7410, 1).strokeCircle(bxx, byy, A); g.fillStyle(0xf2c94c, 1).fillTriangle(bxx - 5, byy + A + 6, bxx + 5, byy + A + 6, bxx, byy + A - 1);
          g.fillStyle(0xffffff, 0.35).fillEllipse(bxx - A * 0.4, byy - A * 0.45, A * 0.5, A * 0.32);
          if (!this.mdAdvText) this.mdAdvText = this.add.text(0, 0, O.text, { fontFamily: 'system-ui, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#3a2a05', align: 'center', wordWrap: { width: A * 1.7 } }).setOrigin(0.5).setDepth(9.7);
          this.mdAdvText.mdKeep = true; this.mdAdvText.setPosition(bxx, byy - 1).setVisible(true);
          o.balX = bxx; o.balY = byy;
        } else if (this.mdAdvText) this.mdAdvText.setVisible(false);
        if (o.state === 'offer') bubble(o.x + o.side * 22, FLOOR_Y - hgt - 14 + Math.sin(k * 5) * 1.5, '?', 1);
        if (st.refuse) bubble(gb.center.x + (st.sitK > 0.5 ? 18 : -this.lastFacing * 20) , gb.top - 16 + Math.sin(k * 9) * 1.5, '#', 1);
        if (popped) {   // the burst: pieces of gold balloon fly out and fall
          const u = Math.min(1, o.t / 0.9);
          if (o.state === 'pop' || o.t < 1.2) for (let i = 0; i < 14; i++) { const an = i * 0.45 + 0.3, v = 70 + (i % 4) * 22, px = o.pop.x + Math.cos(an) * v * u, py = o.pop.y + Math.sin(an) * v * u + 160 * u * u; g.fillStyle(i % 3 ? 0xf2c94c : 0xfff2b0, 1 - u).fillTriangle(px, py, px + 6, py + 2, px + 2, py + 7); }
          g.lineStyle(3, 0xffffff, Math.max(0, 0.8 - u)).strokeCircle(o.pop.x, o.pop.y, 14 + 40 * u);
          if (this.mdAdvText) this.mdAdvText.setVisible(false);
        }
        if (o.robot) this.mdDrawRobot(n, g, o, time);
        for (const d of o.diss || []) {   // each splat dissolves into sparkles that reassemble into something useful
          const u = (o.t - d.t0) / F.atomSecs; if (u < 0 || d.done) continue;
          const sc = Math.max(0, 1 - u * 1.7); if (sc > 0) { n.fillStyle(0x6b4423, sc).fillEllipse(d.x, FLOOR_Y - 4, 56 * sc, 9 * sc); }
          for (let p = 0; p < 16; p++) {
            const uu = Math.min(1, Math.max(0, u * 1.15 - p * 0.012)), sx = ((p * 37 % 11) / 11 - 0.5) * 46, hgh = 46 + (p % 5) * 9;
            const e = uu < 0.55 ? 1 - Math.pow(1 - uu / 0.55, 2) : 1, back = uu < 0.55 ? 0 : (uu - 0.55) / 0.45;
            const px = d.x + sx * (1 - back) + Math.sin(uu * 9 + p) * 6 * (1 - back), py = FLOOR_Y - 6 - e * hgh * (1 - back) - 8 * back;
            g.fillStyle([0xffffff, 0x8fe3ff, 0xf2c94c][p % 3], Math.sin(Math.PI * Math.min(1, uu)) * 0.95).fillCircle(px, py, 1.5 + (p % 3) * 0.6);
            g.lineStyle(1, 0xffffff, Math.sin(Math.PI * Math.min(1, uu)) * 0.7).lineBetween(px - 3, py, px + 3, py).lineBetween(px, py - 3, px, py + 3);
          }
        }
        for (const q of o.gifts || []) this.mdDrawGift(G, q.x, o.t - q.born, q.kind, k, q.id);
      } else if (this.mdAdvText) this.mdAdvText.setVisible(false);
      if (!this.mdLitterG) this.mdLitterG = this.add.graphics().setDepth(1.45);
      const L = this.mdLitterG; L.clear();
      if (act >= 2 && !st.converted) {   // junk food around him: burger wrappers and soda cups pile up through act 2
        const nn = act >= 3 ? 4 : Math.min(4, 1 + Math.floor((this.mdFrac() - S.acts[1]) / Math.max(0.001, S.acts[2] - S.acts[1]) * 3.4)), xs = [150, 212, 262, 118], fy = FLOOR_Y;
        for (let i = 0; i < nn; i++) {
          const x = xs[i];
          if (i % 2 === 0) { L.fillStyle(0xf3e3a1, 1).fillRoundedRect(x - 8, fy - 7, 16, 7, 2); L.fillStyle(0xd8362f, 1).fillRect(x - 8, fy - 4, 16, 2); L.fillStyle(0xc9b26a, 1).fillRoundedRect(x - 4, fy - 10, 9, 5, 2); L.lineStyle(1, 0x141a22, 0.9).strokeRoundedRect(x - 8, fy - 7, 16, 7, 2); }
          else { L.fillStyle(0xffffff, 1).fillRect(x - 5, fy - 13, 10, 13); L.fillStyle(0xd8362f, 1).fillRect(x - 5, fy - 9, 10, 3).fillRect(x - 5, fy - 3, 10, 3); L.lineStyle(1, 0x141a22, 0.9).strokeRect(x - 5, fy - 13, 10, 13); L.lineStyle(1.6, 0xd8362f, 1).lineBetween(x + 1, fy - 13, x + 5, fy - 19); }
        }
      }
      if (act >= 5) this.mdDrawCouchTv(time); else if (this.mdCouchG) { this.mdCouchG.clear(); this.mdCouchG.setVisible(false); }   // 5.8.14: the couch and TV do not exist at all until Act 5 (the give-up)
    }
    mdDrawRobot(n, g, o, time) {   // a sleek white-and-black humanoid helper: generic, no logo, no name; it steps out of the burst, then raises its hands and rearranges atoms
      const F = SKIN_DEAN.story.finale, x = o.rx, fy = FLOOR_Y, face = -o.side, w = Math.sin(o.phase) * 5, up = o.state === 'atoms' ? 1 : 0;
      const W = 0xf1f3f5, D = 0x1b1f24, line = (x1, y1, x2, y2, th, col) => n.lineStyle(th, col, 1).lineBetween(x1, y1, x2, y2);
      n.fillStyle(0x000000, 0.2).fillEllipse(x, fy - 1, 34, 6);
      for (const s of [-1, 1]) { const sw = s * w, hx = x + s * 6; line(hx, fy - 40, hx + sw * 0.5, fy - 22, 7, D); line(hx + sw * 0.5, fy - 22, hx + sw, fy - 5, 6, W); n.fillStyle(D, 1).fillRoundedRect(hx + sw - 4, fy - 5, 11 * (face > 0 ? 1 : -1) > 0 ? 11 : 11, 5, 2); }
      n.fillStyle(W, 1).fillRoundedRect(x - 13, fy - 74, 26, 33, 8); n.lineStyle(1.2, D, 1).strokeRoundedRect(x - 13, fy - 74, 26, 33, 8);
      n.fillStyle(D, 1).fillRoundedRect(x - 8, fy - 70, 16, 13, 4); n.fillRoundedRect(x - 9, fy - 46, 18, 6, 3);
      n.fillStyle(0x8fe3ff, 0.9).fillRect(x - 5, fy - 66, 10, 1.6);
      for (const s of [-1, 1]) {
        const sh = [x + s * 15, fy - 68], el = up ? [x + s * 21, fy - 80] : [x + s * 18 - w * s * 0.3, fy - 56], ha = up ? [x + s * 12 + face * 8, fy - 96] : [x + s * 17 + w * s * 0.4, fy - 42];
        line(sh[0], sh[1], el[0], el[1], 6, W); line(el[0], el[1], ha[0], ha[1], 5, D); n.fillStyle(D, 1).fillCircle(sh[0], sh[1], 4.4).fillCircle(ha[0], ha[1], 3.6);
      }
      n.fillStyle(W, 1).fillRoundedRect(x - 8, fy - 96, 16, 21, 7); n.lineStyle(1.2, D, 1).strokeRoundedRect(x - 8, fy - 96, 16, 21, 7);
      n.fillStyle(D, 1).fillRoundedRect(x - 6.5 + face * 1.6, fy - 91, 13, 8.5, 4); n.fillStyle(0x8fe3ff, 1).fillCircle(x - 2.6 + face * 1.6, fy - 87, 1.3).fillCircle(x + 2.6 + face * 1.6, fy - 87, 1.3);
      if (up) { const pu = 0.5 + 0.5 * Math.sin(time / 120); g.fillStyle(0x8fe3ff, 0.18 + 0.12 * pu).fillCircle(x + face * 12, fy - 104, 26 + 4 * pu); g.fillStyle(0xffffff, 0.5 + 0.3 * pu).fillCircle(x + face * 12, fy - 104, 7 + 2 * pu); }
    }
    mdDrawGift(G, x, age, kind, k, id) {   // what a splat became: coins, a dollar bill, a fresh balloon, a White Russian, a burger
      const s = Math.min(1, Math.max(0.05, age / 0.35)), e = s * (2 - s), fy = FLOOR_Y;
      if (kind === 'coin') { for (let i = 0; i < 3; i++) { const cx = x - 10 + i * 10 + (i === 1 ? 0 : 0), cy = fy - 6 - (i === 1 ? 6 : 0) * e; G.fillStyle(0xf2c94c, 1).fillCircle(cx, cy, 6 * e); G.lineStyle(1.6, 0xa67c00, 1).strokeCircle(cx, cy, 6 * e); G.lineBetween(cx, cy - 3 * e, cx, cy + 3 * e); } }
      else if (kind === 'bill') { for (let i = 0; i < 2; i++) { const bx = x - 15 + i * 4, by = fy - 6 - i * 5; G.fillStyle(0x6fbf73, 1).fillRoundedRect(bx, by - 6 * e, 28 * e, 12 * e, 2); G.lineStyle(1.2, 0x2e6a35, 1).strokeRoundedRect(bx, by - 6 * e, 28 * e, 12 * e, 2); G.lineStyle(1.2, 0x2e6a35, 1).strokeCircle(bx + 14 * e, by, 3.4 * e); } }
      else if (kind === 'balloon') { const by = fy - 40 + Math.sin(k * 2 + id) * 4; G.lineStyle(1.2, 0xcfcfcf, 1).lineBetween(x, fy - 2, x, by + 10 * e); const col = [0xe53935, 0x1e88e5, 0x43a047][id % 3]; G.fillStyle(col, 1).fillCircle(x, by, 11 * e); G.lineStyle(2, 0x141a22, 0.8).strokeCircle(x, by, 11 * e); G.fillStyle(0xffffff, 0.35).fillCircle(x - 3.5, by - 4, 2.6 * e); }
      else if (kind === 'russian') { G.fillStyle(0xe9dcc4, 1).fillRoundedRect(x - 8, fy - 22 * e, 16, 22 * e, 3); G.fillStyle(0xb98a5a, 1).fillRect(x - 7, fy - 15 * e, 14, 14 * e); G.fillStyle(0xfff6e0, 1).fillEllipse(x, fy - 21 * e, 12, 3); G.lineStyle(1.4, 0x141a22, 0.9).strokeRoundedRect(x - 8, fy - 22 * e, 16, 22 * e, 3); }
      else { G.fillStyle(0xd9a05b, 1).fillEllipse(x, fy - 15 * e, 26 * e, 11 * e); G.fillStyle(0x6b3d1d, 1).fillRect(x - 12 * e, fy - 10 * e, 24 * e, 4 * e); G.fillStyle(0x6fbf73, 1).fillRect(x - 12 * e, fy - 7 * e, 24 * e, 2 * e); G.fillStyle(0xd9a05b, 1).fillRoundedRect(x - 12 * e, fy - 6 * e, 24 * e, 6 * e, 3); }
    }
    mdDeanClean() {
      if (!this.mdStoryGet().ai) return;   // Dean mode shows only the scene: Dean, the falling things and the room. Every label, number, chip, ruler, coin and panel is hidden each frame (the one exception is the advice balloon's own words)
      const keep = new Set([this.balloonGfx, this.guyGfx, this.worldGfx, this.wallGfx, this.doorGfx, this.gemGfx, this.obsGfx, this.mdSplatG, this.mdCouchG, this.mdAdvG, this.mdNpcG, this.mdGiftG, this.mdLitterG, this.roomGfx].filter(Boolean));
      for (const o of this.children.list) {
        if (keep.has(o) || o.mdKeep) continue; const ty = o.type;
        if (ty === 'Text') { if (o.visible) o.setVisible(false); }
        else if (ty === 'Graphics') { if (o.visible && (o.depth >= 9 || o === this.mdScaleGfx || o === this.mdScaleGfx2 || o === this.mdMarker || o === this.mdTray || o === this.uiGfx)) o.setVisible(false); }
        else if (ty === 'Rectangle' || ty === 'Arc' || ty === 'Container') { if (o !== this.guy && o.visible && (ty === 'Container' || o.fillAlpha > 0)) o.setVisible(false); }
      }
      try {
        const b = document.getElementById('myday-back'), a = document.getElementById('myday-add-btn'), v = document.getElementById('version-label');
        if (b && b.textContent !== '\u2039') b.textContent = '\u2039'; if (a && a.textContent !== '+') a.textContent = '+';
        if (v && v.style.visibility !== 'hidden') v.style.visibility = 'hidden';
        document.body.classList.add('md-clean');
      } catch (e) { /* no dom */ }
    }
    mdDeanChromeOff() {   // leaving the skin: the labels come back
      try { const b = document.getElementById('myday-back'), a = document.getElementById('myday-add-btn'), v = document.getElementById('version-label'); if (b && b.textContent !== 'Back') b.textContent = 'Back'; if (a && a.textContent !== '+ Balloon') a.textContent = '+ Balloon'; if (v) v.style.visibility = ''; document.body.classList.remove('md-clean'); } catch (e) { /* no dom */ }
      if (this.mdKeysSaved && !this.keys) { this.keys = this.mdKeysSaved; }
    }
    mdDrawCouchTv(time) {   // a green couch on the left (backrest behind him), and a TV on a stand on the right running a made-up city driving game (no real logo or name)
      if (!this.mdCouchG) this.mdCouchG = this.add.graphics().setDepth(1.4);
      const g = this.mdCouchG, S = SKIN_DEAN.story, cx = S.couchX, fy = FLOOR_Y; g.setVisible(true).clear();
      const fr = (x, y, w, h, r, fill, line) => { g.fillStyle(fill, 1).fillRoundedRect(x, y, w, h, r); g.lineStyle(2, line || 0x141a22, 1).strokeRoundedRect(x, y, w, h, r); };
      fr(cx - 34, fy - 56, 20, 46, 7, 0x4f6a48);   // backrest
      fr(cx - 36, fy - 14, 76, 13, 5, 0x5d7a54);   // seat cushion
      fr(cx + 32, fy - 30, 12, 29, 5, 0x4f6a48);   // far armrest
      g.fillStyle(0x7e9c73, 0.8).fillRoundedRect(cx - 28, fy - 12, 50, 3, 1.5);
      const tx = WIDTH - WALL - 50, top = fy - 24 - 46;   // TV
      g.fillStyle(0x3a3f46, 1).fillRect(tx - 28, fy - 24, 56, 5); g.fillRect(tx - 26, fy - 19, 4, 19); g.fillRect(tx + 22, fy - 19, 4, 19); g.lineStyle(1.5, 0x141a22, 1).strokeRect(tx - 28, fy - 24, 56, 5);
      fr(tx - 34, top, 68, 46, 4, 0x1d2126);
      const sx = tx - 30, sy = top + 4, sw = 60, sh = 36, k = (time || 0) / 1000;
      g.fillStyle(0xff9a62, 1).fillRect(sx, sy, sw, 12); g.fillStyle(0xf5c27a, 1).fillRect(sx, sy + 12, sw, 8);   // sunset sky
      const sc = (k * 14) % 24; for (let i = -1; i < 4; i++) { const bx = sx + i * 24 - sc + 24, bh = 8 + ((i + 5) % 3) * 5; g.fillStyle(0x4a3d63, 1).fillRect(Math.max(sx, bx), sy + 22 - bh, Math.max(0, Math.min(sx + sw, bx + 14) - Math.max(sx, bx)), bh); }   // skyline sliding by
      g.fillStyle(0x30343a, 1).fillRect(sx, sy + 22, sw, sh - 22);   // road
      for (let i = 0; i < 4; i++) { const dx = sx + ((i * 18 - (k * 60) % 18 + 72) % 72) - 6; g.fillStyle(0xf2e9b8, 1).fillRect(Math.min(sx + sw - 6, Math.max(sx, dx)), sy + 28, 6, 1.6); }
      const cb = Math.sin(k * 9) * 0.7; g.fillStyle(0xd8362f, 1).fillRoundedRect(sx + 20, sy + 23 + cb, 18, 7, 2); g.fillStyle(0x9fd8ff, 1).fillRect(sx + 25, sy + 21.4 + cb, 8, 3.2); g.fillStyle(0x111111, 1).fillCircle(sx + 24, sy + 31 + cb, 1.8).fillCircle(sx + 35, sy + 31 + cb, 1.8);   // the car
      for (let i = 0; i < 3; i++) g.fillStyle(Math.floor(k * 3) % 2 ? 0xffd34d : 0x8a6a1e, 1).fillCircle(sx + sw - 6 - i * 5, sy + 4, 1.7);   // "wanted" dots
      g.lineStyle(1, 0x9fd8ff, 0.8).strokeCircle(sx + 7, sy + sh - 7, 5); g.fillStyle(0xe0453a, 1).fillCircle(sx + 7 + Math.cos(k * 2) * 2, sy + sh - 7 + Math.sin(k * 2) * 2, 1);   // minimap
      g.fillStyle(0x9fd8ff, 0.07).fillRect(sx, sy, sw, sh);   // glass sheen
    }
    mdReplayDraw() {   // 5.8.12: after the happy scene holds, an unlabeled circular-arrow icon restarts the story from Act 1
      const st = this.mdStoryGet();
      if (!st.replay) { this.mdReplayHide(true); return; }
      const x = WIDTH / 2, y = 210;
      if (!this.mdReplayG) this.mdReplayG = this.add.graphics().setDepth(8.8);
      if (!this.mdReplayZone) {
        const z = this.add.zone(x, y, 84, 84).setInteractive({ useHandCursor: true });
        z.on('pointerup', () => this.mdStoryReplay());
        this.mdReplayZone = z;
      }
      this.mdReplayG.mdKeep = true; this.mdReplayZone.mdKeep = true;
      this.mdReplayG.setVisible(true);
      this.mdReplayZone.setVisible(true).setPosition(x, y).setInteractive({ useHandCursor: true });
      const g = this.mdReplayG; g.clear();
      g.fillStyle(0x161916, 0.94).fillCircle(x, y, 32);
      g.lineStyle(2, 0xe8e6e0, 1).strokeCircle(x, y, 32);
      // unlabeled circular replay arrow (clockwise, a clear head so it is not a 'C')
      const r = 13, a0 = -Math.PI * 0.15, a1 = Math.PI * 1.45;
      g.lineStyle(4, 0xe8e6e0, 1);
      g.beginPath(); g.arc(x, y, r, a0, a1, false); g.strokePath();
      const ax = x + Math.cos(a1) * r, ay = y + Math.sin(a1) * r, tg = a1 + Math.PI / 2;
      g.fillStyle(0xe8e6e0, 1).fillTriangle(ax + Math.cos(tg) * 2, ay + Math.sin(tg) * 2, ax + Math.cos(tg + 2.5) * 10, ay + Math.sin(tg + 2.5) * 10, ax + Math.cos(tg - 2.5) * 10, ay + Math.sin(tg - 2.5) * 10);
    }
    mdReplayHide(keep) {
      if (this.mdReplayG) { if (keep) this.mdReplayG.setVisible(false).clear(); else { this.mdReplayG.destroy(); this.mdReplayG = null; } }
      if (this.mdReplayZone) { if (keep) { this.mdReplayZone.disableInteractive().setVisible(false); } else { this.mdReplayZone.destroy(); this.mdReplayZone = null; } }
    }
    mdStoryReplay() {   // start the Dean story over from Act 1 (a fresh random day, same skin)
      if (!this.mdStoryReal() && !(this.mdStory && this.mdStory.replay)) return;
      const gb = this.guy && this.guy.body;
      if (gb) { gb.reset(WIDTH / 2, FLOOR_Y - gb.height / 2); gb.setVelocity(0, 0); }
      this.lastFacing = 1; this.hopping = false; this.sprinting = false; this.sprintDir = 0; this.steer.id = null;
      this.mdSplatReset();
      this.mdTodayLoad();
      const st = this.mdStoryGet(); st.forceAct = 0; this.mdStoryActSeen = true;   // a ?debug&act=N in the URL must not jump the restarted story
      if (this.today) this.mdTodaySet(this.today.wake);
    }
    mdSplatReset() { this.mdReplayHide(); if (this.guyGfx) this.guyGfx.setDepth(6); if (this.mdSplatG) { this.mdSplatG.destroy(); this.mdSplatG = null; } if (this.mdSplatChip) { this.mdSplatChip.destroy(); this.mdSplatChip = null; } this.mdSplats = []; this.mdDrops = []; this.mdStepUntil = null; setCup(null); setStory(null); this.mdStory = null; for (const o of ['mdAdvG', 'mdAdvText', 'mdNpcG', 'mdGiftG', 'mdLitterG', 'mdCouchG']) if (this[o]) { this[o].destroy(); this[o] = null; } this.mdStoryActSeen = false; }
    mdSplatLand(b) {   // a turd reached the floor (it pops, docks or rebounds as always): it leaves a splat where it landed
      const t = this.today, S = SKIN_DEAN.splat; if (!t || !b || !b.body || t.over) return;
      const st = this.mdStoryGet(), act = this.mdStoryAct();
      let dx = Math.round(b.body.center.x - this.guy.body.center.x);
      if (this.mdStoryReal() && act >= 3) {   // 5.8.11: a last-instant snap so a fast fall can't sneak inside his reach before the post-update ease. 5.10.10: log the snapped gap (body.center can be stale right after reset)
        const g = this.guy.body.center.x, d = b.body.center.x - g, clear = SKIN_DEAN.story.clearDx;
        const sd = d === 0 ? 1 : Math.sign(d);
        if (typeof b.body.reset === 'function') { b.body.reset(g + sd * clear, b.body.center.y); if (b.body.updateCenter) b.body.updateCenter(); }
        dx = Math.round(sd * clear);
      }
      if (act >= 3) { st.log.push({ dx, seated: st.sitK >= 1, r: b.r, act, x: Math.round((this.guy.body.center.x || 0) + dx) }); if (st.log.length > 80) st.log.shift(); }
      if (!this.mdSplatActive()) return;
      const x = Math.min(WIDTH - WALL - S.halfW, Math.max(WALL + S.halfW, b.body.center.x));
      this.mdSplats = this.mdSplats || [];
      this.mdSplats.push({ x, dryAt: t.clock + S.dryMins, born: t.clock, stepped: false, k: (this.mdSplatN = (this.mdSplatN || 0) + 1) });
      while (this.mdSplats.length > S.max) this.mdSplats.shift();   // at most max on the floor
      this.mdDrops = this.mdDrops || [];
      for (let i = 0; i < S.drops; i++) { const a = -Math.PI * (0.12 + 0.76 * (i + Math.random() * 0.6) / S.drops), v = 130 + Math.random() * 150; this.mdDrops.push({ x: x + (Math.random() - 0.5) * 16, y: FLOOR_Y - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.7 + Math.random() * 1.8, life: 0.55 + Math.random() * 0.3, age: 0 }); }   // a few droplets fly out
      if (getSettings().sound) playSplat();
      this.roomPopFx = null;   // a splat, not the pop ring
    }
    mdSplatMul() { const t = this.today; return t && this.mdStepUntil != null && t.clock < this.mdStepUntil ? SKIN_DEAN.splat.slowMul : 1; }
    mdSplatStep(time, dt) {
      const t = this.today, S = SKIN_DEAN.splat; if (!t) return;
      this.mdSplats = (this.mdSplats || []).filter((s) => t.clock < s.dryAt);   // dried up
      const gb = this.guy.body, grounded = this.onGround();
      if (grounded) for (const s of this.mdSplats) {
        if (Math.abs(gb.center.x - s.x) > S.halfW + gb.halfWidth * 0.4) continue;
        this.mdStepUntil = t.clock + S.slowMins;   // refreshed, never stacked
        if (!s.stepped) {
          s.stepped = true; if (getSettings().sound) playSquelch();   // a squelch the first time into each splat
          if ((this.saraSmiles || 0) > 0) { this.saraSmiles = Math.max(0, this.saraSmiles - S.smileLoss); this.mdSplatPop('-' + S.smileLoss + ' smile'); }
        }
      }
      const drops = this.mdDrops = (this.mdDrops || []).filter((d) => { d.age += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.age < d.life && d.y < FLOOR_Y - 2; });
      const slowed = this.mdSplatMul() < 1;
      if (!this.mdSplats.length && !slowed && !drops.length) { if (this.mdSplatG) this.mdSplatG.clear(); if (this.mdSplatChip) this.mdSplatChip.setVisible(false); return; }
      if (!this.mdSplatG) this.mdSplatG = this.add.graphics().setDepth(1.6);
      const g = this.mdSplatG; g.clear();
      for (const s of this.mdSplats) {
        const dry = Math.max(0, Math.min(1, (t.clock - s.born) / S.dryMins)), a = dry > 0.75 ? 1 - (dry - 0.75) / 0.25 * 0.7 : 1, col = dry > 0.5 ? 0x9a7443 : 0x7a4a1f, w = S.halfW * 2;
        g.fillStyle(col, a).fillEllipse(s.x, FLOOR_Y - 3, w, 9).fillEllipse(s.x - w * 0.18, FLOOR_Y - 6, w * 0.5, 8).fillEllipse(s.x + w * 0.22, FLOOR_Y - 5, w * 0.34, 6);
        g.fillCircle(s.x - w * 0.46, FLOOR_Y - 8, 2.4).fillCircle(s.x + w * 0.4, FLOOR_Y - 10, 2).fillCircle(s.x + w * 0.1, FLOOR_Y - 12, 1.6);   // drips
        g.fillStyle(0xb98550, a * 0.8).fillEllipse(s.x - w * 0.22, FLOOR_Y - 7, w * 0.2, 2.5);
      }
      for (const d of drops) g.fillStyle(0x7a4a1f, Math.max(0, 1 - d.age / d.life)).fillCircle(d.x, d.y, d.r);
      if (!this.mdSplatChip) this.mdSplatChip = this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#f3dca2', backgroundColor: '#5a3a1acc', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(9);
      if (slowed) {   // the chip over his head and wavy stink lines
        const left = Math.max(1, Math.ceil(this.mdStepUntil - t.clock)), cx = gb.center.x, top = gb.top;
        this.mdSplatChip.setText('Stepped in it! ' + fmtLeft(left)).setPosition(Math.min(WIDTH - 62, Math.max(62, cx)), top - 26).setVisible(true);
        g.lineStyle(2, 0x9bd16b, 0.8);
        for (let i = -1; i <= 1; i++) { const x0 = cx + i * 14, ph = (time || 0) / 260 + i; g.beginPath(); g.moveTo(x0, top - 2); for (let k = 1; k <= 4; k++) g.lineTo(x0 + Math.sin(ph + k) * 4, top - 2 - k * 4); g.strokePath(); }
      } else this.mdSplatChip.setVisible(false);
    }
    mdCupStep(time) {   // 5.8.8: Dean only. After SKIN_DEAN.cup.idleMs standing still he sips a White Russian; moving, hopping, a finger or key down, or a hit takes the cup away at once
      if (!this.mdSkinOn() || !(MD_SKINS[this.mdSkinName].cup)) { if (this.mdCupOn) { setCup(null); this.mdCupOn = false; } return; }
      const gb = this.guy.body, ip = this.input && this.input.activePointer, k = this.keys;
      const active = Math.abs(gb.velocity.x) > 4 || !this.onGround() || !!(ip && ip.isDown) || (time - (this.swingAt || -1e9)) < 700 || !!(k && (k.RIGHT.isDown || k.LEFT.isDown || k.D.isDown || k.A.isDown)) || (this.mdIdleBump && this.mdIdleBump >= (this.mdIdleAt || 0));
      if (active || this.mdIdleAt == null) { this.mdIdleAt = time; this.mdIdleBump = 0; }
      const idle = time - this.mdIdleAt, C = SKIN_DEAN.cup;
      if (idle >= C.idleMs && this.today && !this.today.over && !this.mdStoryLocked()) { setCup({ t: (idle - C.idleMs) / 1000 }); this.mdCupOn = true; }
      else if (this.mdCupOn) { setCup(null); this.mdCupOn = false; }
    }
    mdSplatPop(msg) {
      const tx = this.add.text(this.guy.body.center.x, this.guy.body.top - 50, msg, { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#ff9fbd', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9.5);
      this.tweens.add({ targets: tx, y: tx.y - 30, alpha: 0, duration: 1100, onComplete: () => tx.destroy() });
    }
    mdDrawTurd(g, b) {   // 5.8.7 the Dean skin: a cartoon swirl (three stacked tiers and a curled tip) inside the balloon's own circle, so its size, hit box, string, knot and label are the same; the outline keeps the type color
      const bb = b.body, x = bb.center.x, y = bb.center.y, r = b.r, c = parseInt(String(this.shownColor(b)).replace('#', ''), 16);
      g.lineStyle(1.5, 0x9a9890, 0.8); g.beginPath(); g.moveTo(x, y + r + 7); g.lineTo(x - 3, y + r + 18); g.lineTo(x + 2, y + r + 30); g.strokePath();   // the string, as before
      g.fillStyle(c, 1).fillTriangle(x, y + r - 2, x - 6, y + r + 8, x + 6, y + r + 8);   // the knot, as before
      const wob = (this.roomWobble ? this.roomWobble(b) : 0) * SKIN_DEAN.squishMul, wx = 1 + wob, hy = 1 - wob;   // a turd squishes more than a balloon (draw only)
      const E = (dx, dy, w, h, fill, line) => { const px = x + dx * r * wx, py = y + dy * r * hy, pw = w * r * wx, ph = h * r * hy; g.fillStyle(fill, 1).fillEllipse(px, py, pw, ph); if (line) g.lineStyle(2.4, c, 1).strokeEllipse(px, py, pw, ph); };
      const BROWN = 0x8a5a2b, DARK = 0x6a4120, LIGHT = 0xb27a43;
      E(0, 0.5, 1.7, 0.9, BROWN, true); E(0, 0.02, 1.35, 0.84, BROWN, true); E(0, -0.42, 0.92, 0.7, BROWN, true);   // bottom, middle and top tier
      const tip = [{ x: x - 0.26 * r * wx, y: y - 0.6 * r * hy }, { x: x + 0.26 * r * wx, y: y - 0.6 * r * hy }, { x: x + 0.16 * r * wx, y: y - 0.98 * r * hy }];
      g.fillStyle(BROWN, 1).fillPoints(tip, true); g.lineStyle(2.4, c, 1).strokePoints([tip[0], tip[2], tip[1]], false, false);   // the little curled tip
      g.fillStyle(BROWN, 1).fillEllipse(x, y - 0.55 * r * hy, 0.5 * r * wx, 0.22 * r * hy);
      g.lineStyle(2, DARK, 0.9);   // the swirl lines, a darker brown across each tier
      for (const [dy, hw] of [[0.62, 0.62], [0.16, 0.5], [-0.3, 0.34]]) { g.beginPath(); g.arc(x, y + dy * r * hy, hw * r * wx, Math.PI * 0.12, Math.PI * 0.88, false); g.strokePath(); }
      g.fillStyle(LIGHT, 0.9).fillEllipse(x - 0.45 * r * wx, y + 0.38 * r * hy, 0.34 * r * wx, 0.2 * r * hy).fillEllipse(x - 0.28 * r * wx, y - 0.08 * r * hy, 0.28 * r * wx, 0.16 * r * hy).fillEllipse(x - 0.18 * r * wx, y - 0.5 * r * hy, 0.2 * r * wx, 0.12 * r * hy);   // little shines
    }
    drawBalloon(g, b) {
      const sk = this.mdSkinDef();
      if (this.mdFakesOn() && b && b.body && b.mdToday && b.mdToday.mdFake && this.mdFakesShown(b.mdToday)) this.mdDrawTurd(g, b);   // 5.9.0: reveal on — bad balloons become the Dean poop art so you can avoid them
      else if (sk && sk.balloon && b && b.body && this.mdSplatActive()) this[sk.balloon](g, b); else super.drawBalloon(g, b);
      this.mdDrawCatchFx(g, b);
      const it = b.mdToday, t = this.today;
      if (!it || !t || !b.body || !dayTimersOn() || this.mdStoryOn()) return;   // (5.8.9: none in Dean mode) Today: a ring around the balloon shows the time left in its window
      const f = Math.min(1, Math.max(0, (it.end - t.clock) / Math.max(1, it.end - it.start)));
      const x = b.body.center.x, y = b.body.center.y, rr = b.r + 5, a0 = -Math.PI / 2;
      g.lineStyle(2, 0xeceae4, 0.18).strokeCircle(x, y, rr);
      if (f > 0.003) { g.lineStyle(3, f > 0.5 ? 0xeceae4 : (f > 0.25 ? 0xf2c94c : 0xff6b6b), 0.95); g.beginPath(); g.arc(x, y, rr, a0, a0 + Math.PI * 2 * f, false); g.strokePath(); }
    }   // the balloon's bottom edge stops at its hour line
    roomState() {
      const gl = this.roomGuyLimits();
      return { on: true, myDay: true, visible: false, section: 0, left: 0, wallFace: WALL, stop: gl.hi, guyLimits: gl, bounds: this.roomBounds(), pops: this.roomPops || 0, bumps: this.roomBumps || 0, objects: [], covered: true,
        balloons: this.balloons.map((b) => ({ id: b.id, item: b.mdItem, color: b.kind.id, hours: b.mdHours, x: Math.round(b.body.center.x), y: Math.round(b.body.center.y), bottom: Math.round(b.body.bottom), locked: !!b.locked })) };
    }
    applyWorldBounds() {
      this.worldExtApplied = 'room0';
      this.playLeft = 0; this.playRight = WIDTH;
      this.physics.world.setBounds(WALL, 0, WIDTH - 2 * WALL, FLOOR_Y);
      const cam = this.cameras.main; cam.stopFollow(); cam.setBounds(0, 0, WIDTH, HEIGHT); cam.setScroll(0, 0);
      this.redrawWorld();
    }

    // ---- balloons ----
    lockBalloon(b) {   // the playerScripted() gate in the base class is off here; same locked-until-first-touch state
      b.pinned = true; b.drifting = false; b.inert = false; b.locked = true; b.peakY = null; b.reDrift = false;
      b.body.setGravityY(0); b.body.setVelocity(0, 0);
      return true;
    }
    makeBalloons() {
      this.destroyBalloons();
      this.boardStep = null; this.stepHits = 0;
      for (const it of this.mdItems) this.mdSpawn(it);
      this.syncAlias();
    }
    mdSpawn(it) {
      if (this.balloons.some((b) => b.mdItem === it.id)) return null;
      const kind = { ...MYDAY_COLORS[it.color], label: it.name || `${it.hours}h` };
      const pos = slotPos(it.slot), r = this.earlyRadius();
      const b = this.makeOneBalloon(kind, pos.x, Math.max(pos.y, hourY(it.hours) - r));   // never spawn above its own stop height
      b.phys = { ...b.phys, riseG: BOUNCE_G }; b.mdPhys0 = b.phys;
      b.mdItem = it.id; b.mdHours = it.hours; b.board1 = true; b.mdText = it.name ? `${it.name}\n${it.hours}h` : `${it.hours}h`;
      this.lockBalloon(b);
      this.balloons.push(b); this.syncAlias(); if (this.mdLabels) this.applyUi();
      return b;
    }
    mdBalloon(id) { return this.balloons.find((b) => b.mdItem === id) || null; }
    mdIsUp(id) { return !!this.mdBalloon(id); }
    mdUpCount() { return this.balloons.length; }
    mdAdd({ color = 0, hours = MYDAY_HOURS_DEFAULT, name = '' } = {}) {
      mdCustomSession = true;
      if (this.mdMode === 'today' || this.mdItems.length >= MYDAY_MAX) return null;
      const slot = [...Array(MYDAY_MAX).keys()].find((i) => !this.mdItems.some((x) => x.slot === i));
      const it = { id: this.mdItems.reduce((m, x) => Math.max(m, x.id), 0) + 1, color: clampColor(color), hours: clampHours(hours), name: cleanName(name), slot };
      this.mdItems.push(it); this.mdSpawn(it); this.mdChanged();
      return it;
    }
    mdUpdate(id, patch = {}) {
      const it = this.mdItems.find((x) => x.id === id); if (!it) return null;
      if ('color' in patch) it.color = clampColor(patch.color);
      if ('hours' in patch) it.hours = clampHours(patch.hours);
      if ('name' in patch) it.name = cleanName(patch.name);
      const b = this.mdBalloon(id);
      if (b) {
        b.kind = { ...MYDAY_COLORS[it.color], label: it.name || `${it.hours}h` }; b.mdHours = it.hours; b.mdText = it.name ? `${it.name}\n${it.hours}h` : `${it.hours}h`;
        if (b.locked) { const pos = slotPos(it.slot); b.body.reset(pos.x, Math.max(pos.y, hourY(it.hours) - b.r)); }   // a waiting balloon stays at or below its stop
      }
      this.mdChanged();
      return it;
    }
    mdDelete(id) {
      const b = this.mdBalloon(id);
      if (b) { this.removeBalloonSprite(b); this.balloons = this.balloons.filter((x) => x !== b); this.syncAlias(); this.applyUi(); }
      this.mdItems = this.mdItems.filter((x) => x.id !== id);
      this.mdChanged();
    }
    mdRespawn(id) { const it = this.mdItems.find((x) => x.id === id); if (it && !this.mdIsUp(id)) { this.mdSpawn(it); this.mdChanged(); } }
    mdClear() {
      mdCustomSession = true;
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = []; this.mdItems = []; this.syncAlias(); this.applyUi(); this.mdChanged();
    }
    mdChanged() { saveDay(this.mdItems); this.applyUi(); for (const fn of listeners) fn(this); }
    mdRebound(b) {   // 5.7.18: near the floor, a safe balloon bounces back to the ceiling and falls again on its timer
      if (!b || !b.body) return;
      const dest = MYDAY_CEIL_Y + b.r, R = Math.max(40, b.body.center.y - dest);
      b.mdRise = R; this.mdSetFall(b, b.body.center.y, R);
      const G = bounceGOf(b.mdToday), v0 = Math.sqrt(2 * G * R);
      b.body.setVelocityY(-v0); b.body.setGravityY(G);
      b.peakY = dest; b.pinned = false; b.mdParked = false; b.mdFloat = false;
      b.mdHitAt = this.time ? this.time.now : 0; b.mdBounces = (b.mdBounces || 0) + 1;
    }
    mdWorkCycle(it) { return hitFallSecs(it) + (FLOOR.rebound === true ? 0.8 : 0); }   // real seconds from one floor hit of Work to the next if nobody taps it (rise about 0.8 s + its fall)
    mdDockWork(b) {   // 5.7.26: Work landing does not lose Work: it docks this half hour and rebounds, he keeps tapping
      const it = b.mdToday; it.docks = (it.docks || 0) + 1;
      if (it.lunchState === 'out') {   // late from lunch: the orange balloon landed; docked like a missed Work tap, turns blue, Work goes on
        const c = this.today.clock; it.lunchUnpaid += Math.max(0, c - it.lunchOutAt); it.lunchState = 'done'; it.lunchInAt = c; it.lunchLate = true; b.mdLunch = false;
        Rec.event(this.time.now, 'myday-lunch-late', { clock: c });
      }
      const c = workDockCents();
      Rec.event(this.time.now, 'myday-dock', { title: it.title, docks: it.docks, cents: c });
      const x = Math.min(WIDTH - 60, Math.max(60, b.body.center.x));
      const lt = this.add.text(x, FLOOR_Y - 70, (it.lunchLate && it.lunchInAt === this.today.clock ? `late from lunch  -${fmtMoney(c)}` : `-${fmtMoney(c)} docked`), { fontFamily: 'system-ui, sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#ff7b72', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
      this.tweens.add({ targets: lt, y: lt.y - 50, alpha: 0, duration: 1300, onComplete: () => lt.destroy() });
      if (FLOOR.rebound === true) this.mdRebound(b); else this.mdWorkRespawn(b);
    }
    mdWorkRespawn(b) {   // 5.10.16: Work lands: the dock text shows, the balloon pops and drops again from the top (no bounce off the floor)
      if (!b || !b.body) return;
      if (getSettings().sound && !this.mdSkinOn()) { try { playPop(); } catch (e) { /* no sound */ } }
      this.roomPopFx = { x: b.body.center.x, y: b.body.center.y, at: this.time.now, color: b.kind.color };
      const dest = MYDAY_CEIL_Y + b.r;
      b.body.reset(b.body.center.x, dest); b.body.setVelocity(0, 0);
      b.mdRise = 0; this.mdSetFall(b, dest, 0);
      b.body.setGravityY(bounceGOf(b.mdToday)); b.peakY = dest; b.pinned = false; b.mdParked = false; b.mdFloat = false; b.mdFalling = true;
      b.mdHitAt = 0;
      if (b.mdScrollFree) { b.mdScrollFree = false; b.mdScrollFloat = null; b.mdSafe = false; b.mdFalling = false; }   // 5.10.16 scroller: Work docks and goes back to hovering on the track (it needs a new first touch)
    }
    roomPop(b) {   // a floor hit pops it for real;
      if (this.mdCatBatNow(b)) return;   // 5.7.36: the cat catches a flexible balloon that reached the floor before its leap landed the saved balloon stays in the list so it can be put back
      if (b && b.mdWorkPaused && b.mdToday && b.mdToday.pay === 'work') { this.mdPauseWork(); return; }   // 5.7.26: held at the top by Team Ties / Lunch: it cannot land, so no dock
      const splatNow = this.mdSplatActive(); if (this.mdSkinOn()) this.mdSkinHook('land', b);   // 5.8.7: a landing turd leaves a splat (5.8.9: from phase 2)
      if (b && b.mdToday && b.mdToday.pay === 'work' && b.mdToday.state === 'up' && !b.mdToday.putBack) { this.mdDockWork(b); return; }   // 5.7.26
      if (FLOOR.rebound === true && b && b.mdSafe && b.mdToday && (b.mdToday.state === 'up' || b.mdBonus)) { this.mdRebound(b); return; }
      if (FLOOR.rebound !== true && b && b.mdToday && b.mdToday.legs && b.mdToday.state === 'up' && (b.mdToday.legsDone || 0) >= b.mdToday.legs.length) { this.mdTodayEnd(b.mdToday); return; }   // 5.10.16: a finished Spark route that lands is won (it only waited for its window to close)   // 5.7.18: oneHit / Lights-after-rise never pop
      const tp = b && b.mdToday && b.mdToday.tetherTo && b.mdToday.state === 'up' ? this.mdTetherPair() : null;   // 5.7.26: Team Ties landing snaps the string, then Work resumes
      if (tp && tp.b === b) this.mdSnapTether(tp.a, b);
      if (b && b.mdToday && b.mdToday.meeting && b.mdToday.state === 'up' && this.today) {   // a meeting landed (touched or not): its length is docked from Work's pay at the Work rate
        const wk = this.today.items.find((x) => x.pay === 'work' && x.state === 'up');
        if (wk) {
          const c = meetingDockCents(b.mdToday); wk.meetingDocked = (wk.meetingDocked || 0) + c; b.mdToday.dockedMeeting = c;
          Rec.event(this.time.now, 'myday-meeting-dock', { title: b.mdToday.title, cents: c });
          const dt = this.add.text(Math.min(WIDTH - 70, Math.max(70, b.body.center.x)), FLOOR_Y - 70, `${b.mdToday.short} missed  -${fmtMoney(c)}`, { fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#ff7b72', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
          this.tweens.add({ targets: dt, y: dt.y - 50, alpha: 0, duration: 1300, onComplete: () => dt.destroy() });
        }
      }
      this.roomQuietPop = splatNow; super.roomPop(b); this.roomQuietPop = false;
      if (splatNow) this.roomPopFx = null;   // 5.8.7: no pop ring for a turd (a splat stays instead)
      if (b.mdToday && b.mdToday.state === 'up') {
        if ((b.mdToday.slowFall || b.mdToday.lockMins) && !(b.hits)) {   // 5.7.17 Lights: missing it is no penalty — neither won nor lost, it is just gone
          b.mdToday.state = 'gone'; this.mdTodayUi();
        } else {
          b.mdToday.state = 'lost'; b.mdToday.lostEver = true;
          const refLoss = b.mdToday.pay === 'ref'; b.mdToday.missed = !refLoss;   // 5.7.26: a ref landing loses its $30 game; chores, TV and the rest are just missed (no penalty)
          const lt = this.add.text(b.body.center.x, Math.min(FLOOR_Y - 30, b.body.center.y), refLoss ? 'LOST' : 'MISSED', { fontFamily: 'system-ui, sans-serif', fontSize: '15px', fontStyle: 'bold', color: refLoss ? '#ff6b6b' : '#c9d1c9', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
          this.tweens.add({ targets: lt, y: lt.y - 40, alpha: 0, duration: 1200, onComplete: () => lt.destroy() });
          this.mdTodayUi();
          if (b.mdToday.pausesWork) this.mdResumeWork();
        }
      }
      for (const fn of listeners) fn(this);
    }

    // ---- scene ----
    create() {
      this.mdItems = loadDay();
      super.create();
      this.mdBindAutoClock();   // 5.10.10: autoplay day clock follows physics steps
      this.mdHatRefresh();   // 5.7.32: the unlocked LED beanie (cosmetic) from the saved total
      this.mdSkinOn();   // 5.8.7: reads ?skin= once and tells character.js
      if (this.mdStoryOn()) this.mdStoryGet();   // 5.8.9
      this.input.on('pointerdown', () => { this.mdIdleBump = this.time.now; });   // 5.8.8: any tap takes Dean's cup away
      if (this.input.keyboard) this.input.keyboard.on('keydown', () => { this.mdIdleBump = this.time.now; });
      this.input.on('pointerdown', (p, over) => { if (over && over.some((o) => o.mdUi)) { this.presses.delete(p.id); if (this.ch1Swipes) this.ch1Swipes.delete(p.id); } });   // 5.7.29: a press on the Lunch chip / picker never runs or hops him (this runs after the main handler recorded it)
      this.best = Number.MAX_SAFE_INTEGER;   // never overwrite the real best hit count from here
      this.guy.body.reset(WIDTH / 2, FLOOR_Y - GUY.height / 2);
      this.applyWorldBounds();
      this.mdDrawScale();
      this.mdLabels = new Map();
      this.mdMoneyInit();
      this.applyUi();
      for (const fn of listeners) fn(this);
      Rec.event(this.time.now, 'myday', { items: this.mdItems.length });
      try {   // 5.7.21: auto-load the calendar day on open (today.json). ?today=spark loads the Spark test day; ?today=off keeps the free board; custom balloons added this session skip the auto-load.
        const q = new URLSearchParams(location.search), tq = (q.get('today') || '').toLowerCase();
        this.mdAutoOn = q.get('auto') === '1' && tq !== 'off' && tq !== '0';   // 5.7.22: ?auto=1 plays the whole day by the rules (see js/autoplay.js)
        this.mdAutoWhich = tq === 'spark' ? 'spark' : undefined;
        if (this.mdCalBoot && this.mdCalBoot()) { /* 5.10.9: ?cal=file shows the loader instead of auto-loading the baked day */ }
        else if (tq === 'off' || tq === '0') { /* free board */ }
        else if (this.mdAutoOn) this.mdTodayLoad(this.mdAutoWhich, 'auto');
        else if (tq === 'spark') this.mdTodayLoad('spark');
        else if (tq) this.mdTodayLoad();
        else if (!mdCustomSession) this.mdTodayLoad(undefined, 'auto');
        if (q.has('debug') && q.get('evening') === 'spark') { let n = 0; const iv = setInterval(() => { n++; if (this.today && !this.today.board) { clearInterval(iv); this.mdSparkStart(); } else if (n > 60) clearInterval(iv); }, 150); }   // 5.8.0: test shortcut (debug only): straight into the evening board when the Tesla is unlocked
      } catch (e) { /* no query */ }
    }
    mdDrawScale() {
      const g = this.add.graphics().setDepth(1.5);
      const axisX = 16, top = hourY(24), left = axisX + 6;
      g.lineStyle(1, 0x8a8f88, 0.45).lineBetween(axisX, top, axisX, FLOOR_Y);
      this.mdScaleTexts = [];
      for (let h = 0; h <= 24; h += 2) {
        const y = hourY(h);
        g.lineStyle(1, 0x8a8f88, 0.55).lineBetween(axisX, y, axisX + 6, y);
        this.mdScaleTexts.push(this.add.text(left, y, `${h}`, { fontFamily: 'system-ui, sans-serif', fontSize: '10px', color: '#9a9e98' }).setOrigin(0, 0.5).setDepth(1.6).setAlpha(0.85));
      }
      const ay = hourY(MYDAY_AWAKE_H);
      g.lineStyle(1.5, 0xf2c94c, 0.4);
      for (let x = axisX + 22; x < WIDTH - WALL - 4; x += 12) g.lineBetween(x, ay, Math.min(x + 6, WIDTH - WALL - 4), ay);
      this.mdAwakeText = this.add.text(WIDTH - WALL - 6, ay - 3, 'awake', { fontFamily: 'system-ui, sans-serif', fontSize: '11px', color: '#f2c94c' }).setOrigin(1, 1).setDepth(1.6).setAlpha(0.7);
      this.mdScaleGfx = g;
    }
    update(time, delta) {
      this.mdCupStep(time);   // 5.8.8 Dean's White Russian (idle only)
      if (this.mdPilot) this.mdPilot.step(time);   // 5.7.22: autoplay steers (the same steer input as a finger) and the run log watches, before the guy moves
      this.mdCatStep(time);   // 5.7.36: the cat leaps for a flexible balloon about to land, before the floor check below
      if (this.mdStoryOn()) { this.mdDeanOn = true; this.mdStoryPre(time, delta); }
      if (this.mdFakesAuto()) this.mdFakesPre(time, delta);
      else if (this.mdWhoAuto && this.mdWhoAuto() && !(this.mdScrollOn && this.mdScrollOn())) this.mdWhoSteer(time, delta);   // 5.10.2: ?compare=1 steers like Path B; 5.10.6: on the scroller, mdScrollAuto drives both compare runs
      super.update(time, delta);
      if (this.mdStoryOn()) this.mdStoryPost(time, delta);   // 5.8.9
      else if (this.mdDeanOn) { this.mdDeanOn = false; this.mdDeanChromeOff(); }
      for (const b of this.balloons) {
        if (!b.body) continue;
        if (b.mdToday && b.mdToday.legs && this.today && this.mdLegStep(b)) { /* 5.7.20 Spark legs drive this balloon */ }
        else if (b.mdSlowFall && !b.mdLockRise && this.today && b.mdToday) {   // Lights: drift so the floor is reached at the event's end
          const left = Math.max(0.15, (b.mdToday.end - this.today.clock) / this.mdDaySpeed());
          const d = (FLOOR_Y - b.r) - b.body.center.y;
          b.body.setGravityY(0); b.body.setVelocityY(d > 0 ? d / left : 40);
        } else if (b.mdLockRise && this.today && b.mdToday) {   // Lights: a slow rise lasting lockMins game minutes, then it is won
          const dest = MYDAY_CEIL_Y + b.r, leftMin = (b.mdToday.lockUntil || this.today.clock) - this.today.clock;
          const left = Math.max(0.05, leftMin / this.mdDaySpeed()), d = b.body.center.y - dest;
          b.body.setGravityY(0);
          if (d <= 3 || leftMin <= 0) this.mdFinishLockRise(b);
          else b.body.setVelocityY(-d / left);
        } else if (b.mdFalling && !b.pinned && !(this.mdFloatOn() && FLOAT.dropInFloat !== false)) b.body.setVelocityY(Math.max(b.body.velocity.y, b.mdDropV || (DROP_V * podsMul)));   // 5.11.2: with Board 1 float a drop-in floats down instead
        if (b.mdDrop) this.mdDropStep(b);   // 5.8.5
        // 5.7.18: a safe balloon (oneHit after its first touch, or Lights after its locked rise) auto-rebounds near the floor and never pops
        if (FLOOR.rebound === true && b.mdSafe && !b.mdLockRise && !b.pinned && b.body.velocity.y >= 0 && b.body.bottom >= FLOOR_Y - 22) this.mdRebound(b);   // 5.10.16: FLOOR.rebound false = no floor rebound
      }

      if (this.mdFloatOn()) this.mdFloatStep(Math.min(0.05, (delta || 16.7) / 1000));   // 5.11.2: Board 1 balloon physics

      if (this.mdCompare && this.mdCompare.needStart) {   // 5.10.2: start Don's run outside mdTodayStep so the clock and items stay consistent
        const d = this.mdLastTodayData;
        if (d) {
          this.mdCompare.needStart = false;
          this.mdTodayStart(d); if (this.today) this.mdTodaySet(this.today.wake);
        }
      }
      this.mdTodayStep(time, delta);
      if (this.mdFakesOn()) this.mdBoostsStep(time, delta);   // 5.9.2: after the clock moves, so a drop starts on time
      if (this.mdMode === 'today' && this.today) this.mdPodsStep(time, delta);   // 5.9.3: AirPods drop, after the clock moves
      if (this.mdMode === 'today' && this.today) this.mdGearStep(time, delta);   // 5.9.5: buyable gear drops (basic hat)
      if (this.mdLawStep) this.mdLawStep(time, delta);   // 5.10.7: shortcuts (after the clock moves)
      if (this.mdFakesOn()) this.mdFakesPost(time, delta);   // after TodayStep so won/missed tallies include balloons that just ended
      this.mdFrame();
      if (this.mdStoryOn()) this.mdDeanClean();   // 5.8.9: last, so nothing drawn later in the frame shows a label
      if (this.mdFakesAuto()) this.mdFakesChrome();   // 5.9.1: last, after the today HUD is drawn, so the autoplay demo stays unlabeled
    }


    // ---- 5.9.0 FAKES (?fakes=1): the regular Today board, plus look-alike bad balloons, hand-playable. Dean's story is untouched. ----
    mdFakesOn() {
      if (this.mdStoryOn()) return false;   // Dean stays Dean
      try { const v = (new URLSearchParams(location.search).get('fakes') || '').toLowerCase(); return v === '1' || v === 'true' || v === 'on'; } catch (e) { return false; }
    }
    mdFakesWhich() {   // ?path=a or ?path=b locks one run; ?path=ab plays A, then B, on the same seeded day. No path = hand play (5.9.0).
      if (this.mdFakesForcePath === 'a' || this.mdFakesForcePath === 'b') return { path: this.mdFakesForcePath, seq: true };
      try {
        const v = (new URLSearchParams(location.search).get('path') || '').toLowerCase().replace(',', '');
        if (v === 'ab' || v === 'a-b' || v === 'seq') return { path: 'a', seq: true };
        if (v === 'a' || v === 'b') return { path: v, seq: false };
      } catch (e) { /* no query */ }
      return { path: null, seq: false };
    }
    mdFakesAuto() { return this.mdFakesOn() && !!(this.mdFakes && this.mdFakes.path); }
    mdFakesGet() { return this.mdFakes; }
    mdFakesReveal() {   // 0..1. The eye toggle forces full on or off (off = glasses + gear). Glasses add 1/3 per pair; a worn hat may raise it further (lightHat default 1).
      const p = this.mdFakes; if (!p) return 0;
      if ((p.reveal || 0) >= 0.5) return 1;
      const n = FAKE_DAY.boosts || 3;
      let frac = Math.max(0, Math.min(1, (p.boost || 0) / n));
      const it = this.mdGearItem && this.mdGearItem((this.mdGearWorn || {}).head);
      if (it && it.reveal != null) frac = Math.max(frac, Math.max(0, Math.min(1, Number(it.reveal))));
      return frac;
    }
    mdFakesShown(it) {   // a fixed seeded subset of the bad balloons, growing as the reveal fraction rises; the eye on shows every one
      if (!it || !it.mdFake) return false;
      const frac = this.mdFakesReveal(); if (frac <= 0) return false; if (frac >= 1) return true;
      const p = this.mdFakes, items = (this.today && this.today.items) || [];
      const n = items.filter((i) => i.mdFake).length, k = Math.round(n * frac);
      const rank = p && p.rankByIdx && p.rankByIdx[it.idx];
      return (rank != null ? rank : 0) < k;
    }
    mdFakesMul() {   // lasting stacked drag plus any still-fading extras; good catches do not change this
      const p = this.mdFakes; if (!p) return 1;
      const now = this.time ? this.time.now : 0;
      let fade = 0; p.decays = (p.decays || []).filter((d) => now < d.until);
      for (const d of p.decays) fade += d.k * Math.max(0, (d.until - now) / Math.max(1, d.ms));
      return Math.max(FAKE_DAY.floorMul, 1 - (p.drag || 0) - fade);
    }
    mdFakesOnCatch(it) {   // every balloon: same sound and bounce (already applied in checkHit). A bad balloon also stacks a small lingering drag.
      const p = this.mdFakes; if (!p || !it || it.mdFakeCaught) return;
      it.mdFakeCaught = true; p.caught += 1;
      if (!it.mdFake) { p.caughtGood += 1; return; }
      if (p.path === 'b') return;   // 5.9.2: Path B does not keep fake drag, so the late wall-to-wall keep-up still works
      p.caughtFake += 1; p.drag = (p.drag || 0) + (FAKE_DAY.drag || 0);
      const ms = (FAKE_DAY.decaySecs || 12) * 1000;
      p.decays.push({ k: FAKE_DAY.decay || 0, until: (this.time ? this.time.now : 0) + ms, ms });
    }
    mdFakesTally() {
      const p = this.mdFakes, t = this.today; if (!p || !t) return;
      const goods = (t.items || []).filter((i) => !i.mdFake);
      p.wonGood = goods.filter((i) => i.state === 'won').length;
      p.missedGood = goods.filter((i) => i.state === 'lost' || i.state === 'gone').length;
      p.skippedFake = (t.items || []).filter((i) => i.mdFake && (i.state === 'lost' || i.state === 'gone')).length;
    }
    mdFakesSimplify(items) {   // autoplay demo: same calendar balloons and times, but plain keep-up rules so Path B can actually keep all 15 (no exclusive lock, no Lights rise)
      const T = FAKE_DAY.hitSecs || 3, lo = WALL + 36, hi = WIDTH - WALL - 36, mid = WIDTH / 2, sep = 120;
      const goods = items.filter((it) => !it.mdFake), fakes = items.filter((it) => it.mdFake);
      const late = goods.slice(-2);
      if (late[0]) late[0].mdPathX = lo;   // last two only, when nothing else is up: a stacked-drag Path A cannot cross; Path B still can
      if (late[1]) late[1].mdPathX = hi;
      const lateSet = new Set(late), packSpan = 140;
      for (let n = 0; n < 4; n++) {
        for (const g of goods) {
          const ov = goods.filter((o) => o.start < g.end && g.start < o.end);
          if (ov.length < 3) continue;
          const xs = ov.map((o) => o.mdPathX != null ? o.mdPathX : mid);
          if (Math.max(...xs) - Math.min(...xs) <= packSpan) continue;
          const anchors = ov.filter((o) => lateSet.has(o));
          const target = anchors.length ? anchors.reduce((s, a) => s + a.mdPathX, 0) / anchors.length : (Math.min(...xs) + Math.max(...xs)) / 2;
          const loB = Math.max(lo, target - packSpan / 2), hiB = Math.min(hi, target + packSpan / 2);
          for (const o of ov) {
            if (lateSet.has(o)) continue;
            const x = o.mdPathX != null ? o.mdPathX : mid;
            o.mdPathX = Math.round(Math.min(hiB, Math.max(loB, x)));
          }
        }
      }
      if (late[0] && late[1]) {   // keep the last wall-to-wall pair clear of fakes so Path B can actually cross
        const cut = Math.max(late[0].start, late[1].start);
        for (const f of fakes) { if (f.end > cut) f.end = cut; if (f.start >= cut) f.start = cut; }
      }
      // keep look-alike fakes off the required path so Path B can stay under the goods without accidentally catching a fake
      for (const f of fakes) {
        const ov = goods.filter((g) => f.start < g.end && g.start < f.end);
        if (!ov.length) continue;
        const clash = (x) => ov.some((g) => Math.abs((g.mdPathX || mid) - x) < sep);
        if (!clash(f.mdPathX)) continue;
        const gx = ov.reduce((s, g) => s + (g.mdPathX || mid), 0) / ov.length;
        let x = gx < mid ? Math.min(hi, gx + sep + 16 + (f.idx % 4) * 18) : Math.max(lo, gx - sep - 16 - (f.idx % 4) * 18);
        if (clash(x)) x = gx < mid ? hi : lo;
        if (clash(x)) x = gx < mid ? lo : hi;
        f.mdPathX = Math.round(x);
      }
      for (const it of items) {
        it.exclusive = false; it.rivals = []; it.together = []; it.commitMins = null; it.lockMins = null; it.slowFall = false;
        it.pay = null; it.cost = null; it.lunch = null; it.taps = null; it.tapsFinish = false; it.tapsRule = null;
        it.pausesWork = false; it.meeting = false; it.legs = null; it.lockException = false; it.flexible = true; it.movable = true;
        it.isTv = false; it.tv = false; it.oneHit = false; it.hitFixed = true; it.hitSecs = T; it.focus = 'partial'; it.anchor = false;
      }
      if (late[0]) late[0].hitSecs = 3.3;   // a little extra on the last wall pair so a brief hitch does not drop Jokers
      if (late[1]) late[1].hitSecs = 3.3;
    }
    mdFakesInit() {
      const t = this.today; if (!t || this.mdFakes) return;
      let reveal = 0;
      try { const v = (new URLSearchParams(location.search).get('reveal') || '').toLowerCase(); if (v === '1' || v === 'true' || v === 'on') reveal = 1; } catch (e) { reveal = 0; }
      const w = this.mdFakesWhich(), rng = pathsRng(FAKE_DAY.seed);
      fakesAppend(t.items, t.wake, t.end, rng);
      if (w.path) this.mdFakesSimplify(t.items);
      const drops = boostsPlace(t.wake, t.end, rng);
      if (w.path) this.mdBoostsNudge(drops, t.items);
      const rankByIdx = fakeRanks(t.items, pathsRng((FAKE_DAY.seed + 91) >>> 0));
      this.mdFakes = { reveal, drag: 0, decays: [], caught: 0, caughtGood: 0, caughtFake: 0, wonGood: 0, missedGood: 0, skippedFake: 0, path: w.path, seq: !!w.seq, handed: false, startedB: false, boost: 0, stress: 0, drops, rankByIdx };
      if (!(this.mdStartOn && this.mdStartOn())) {   // 5.9.9: a starting balance (carry or ?money=) is the day's start; don't stack the fakes pocket money on top
        const bank = Math.max(0, Math.round((GLASSES && GLASSES.startCents) || 0));
        if (bank) { this.dayCents = (this.dayCents || 0) + bank; this.moneyShown = this.dayCents; this.mdMoneyText && this.mdMoneyText(); }
        this.stress = 0;
      }
      try { setGlasses(false); } catch (e) { /* draw only */ }
      this.mdFakesBtnMake();
    }
    mdFakesRestart(path) {
      this.mdFakesForcePath = path; this.mdFakes = null;
      const d = this.mdLastTodayData; if (!d) return;
      this.mdTodayStart(d); if (this.today) this.mdTodaySet(this.today.wake);
    }
    mdFakesPre(time, delta) {   // Path A chases every balloon, fakes included; Path B chases only the good ones and sidesteps fakes
      const p = this.mdFakes, t = this.today; if (!p || !p.path || !t) return;
      if (this.mdScrollOn && this.mdScrollOn()) return;   // 5.10.0: the scroller steers Path A/B itself (this routine is room-width)
      this.mdGoodSteer(time, delta, p);
    }
    mdGoodSteer(time, delta, p) {   // 5.10.3: shared Path B (and Path A) aiming; compare uses this so Don can keep the required balloons
      if (!p || !this.today) return;
      if (this.keys) { this.mdKeysSaved = this.keys; this.keys = null; }
      if (this.presses && this.presses.clear) this.presses.clear();
      this.sprinting = false; this.sprintDir = 0;
      if (this.energy != null && this.energy < 100 && !this.mdWhoHomeApplied) this.energy = 100;   // drag is the only speed gap in the autoplay demo; 5.10.2: leave the post-work slump alone
      const gb = this.guy && this.guy.body; if (!gb) return;
      const g = gb.center.x, speed = this.guySpeed(getSettings());
      const ups = this.balloons.filter((b) => b.body && b.mdToday && !b.popped && b.body.center.y < FLOOR_Y - 6 && b.body.center.y > 8);
      const want = ups.filter((b) => !(p.path === 'b' && b.mdToday.mdFake) && !(this.mdWhoBlocked && this.mdWhoBlocked(b.mdToday)));
      let best = null, bd = Infinity;
      for (const b of want) {
        const left = this.mdGroundSecs ? this.mdGroundSecs(b) : 9;
        const slack = left - Math.abs(b.body.center.x - g) / Math.max(40, speed) - 0.5;
        if (Number.isFinite(slack) && slack < bd) { bd = slack; best = b; }
      }
      if (!best && want.length) best = want.sort((a, b) => b.body.center.y - a.body.center.y)[0];
      let tx = best ? best.body.center.x : g;
      if (p.path === 'b') {
        const loS = WALL + 28, hiS = WIDTH - WALL - 28, goal = best ? best.body.center.x : g;
        let stand = goal;
        const gLeft = best && this.mdGroundSecs ? this.mdGroundSecs(best) : 9;
        for (const b of ups) {
          if (!b.mdToday.mdFake) continue;
          const bx = b.body.center.x, left = this.mdGroundSecs ? this.mdGroundSecs(b) : 2;
          const catchable = left <= 2.4 || b.body.center.y > FLOOR_Y - 220;
          if (!catchable) continue;
          const onPath = (bx - Math.min(g, stand)) * (bx - Math.max(g, stand)) <= 0 || Math.abs(bx - stand) < 64;
          if (!onPath) continue;
          const sd = (bx >= stand ? -1 : 1), cand = Math.min(hiS, Math.max(loS, bx + sd * 70));
          const travel = Math.abs(cand - goal) / Math.max(40, speed);
          if (!best || travel < Math.max(0.15, gLeft - 0.25)) stand = cand;
        }
        tx = stand;
        // if waiting under a near good would lose a far one, leave now and do not sidestep
        for (const b of want) {
          const left = this.mdGroundSecs ? this.mdGroundSecs(b) : 9;
          const travel = Math.abs(b.body.center.x - g) / Math.max(40, speed);
          if (left < travel + 0.7) { tx = b.body.center.x; break; }
        }
        // opposite-wall keep-up: once a cross starts, stay on that balloon until it is hit (a midpoint flip used to turn him around)
        if (want.length === 2) {
          const xs = want.map((b) => b.body.center.x);
          if (Math.max(...xs) - Math.min(...xs) > 200) {
            const under = want.find((b) => Math.abs(b.body.center.x - g) < 32);
            const underLeft = under && this.mdGroundSecs ? this.mdGroundSecs(under) : 9;
            let forced = false;
            for (const b of want) {
              const left = this.mdGroundSecs ? this.mdGroundSecs(b) : 9;
              const travel = Math.abs(b.body.center.x - g) / Math.max(40, speed);
              if (left >= travel + 0.7) continue;
              // already under the other balloon and it still needs a hit: finish that hit if this one can wait
              if (under && under !== b && underLeft < 2.6 && left > travel + 0.45) continue;
              tx = b.body.center.x; forced = true; p._bAim = b.mdToday; p._bAimLeft = left; break;
            }
            const aim = !forced && p._bAim && want.find((b) => b.mdToday === p._bAim);
            if (aim) {
              const left = this.mdGroundSecs ? this.mdGroundSecs(aim) : 9;
              if (p._bAimLeft != null && left > p._bAimLeft + 1) { p._bAim = null; p._bAimLeft = null; }
              else { tx = aim.body.center.x; p._bAimLeft = left; }
            }
            if (!forced && !p._bAim) {
              const near = want.slice().sort((a, b) => Math.abs(a.body.center.x - g) - Math.abs(b.body.center.x - g))[0];
              const far = want.find((b) => b !== near);
              const tFar = Math.abs(far.body.center.x - g) / Math.max(40, speed);
              const tBack = Math.abs(near.body.center.x - far.body.center.x) / Math.max(40, speed);
              const nLeft = this.mdGroundSecs ? this.mdGroundSecs(near) : 9;
              if (nLeft > tFar + tBack + 0.55) { tx = far.body.center.x; p._bAim = far.mdToday; p._bAimLeft = this.mdGroundSecs ? this.mdGroundSecs(far) : 9; }
            }
          } else { p._bAim = null; p._bAimLeft = null; }
        } else { p._bAim = null; p._bAimLeft = null; }
        const bo = this.mdPathPickup();   // Path B only grabs a glasses pair or gear drop he can afford, never at the cost of a required balloon
        if (bo && Math.abs(bo.x - g) >= 58) {   // already in catch reach: stay under the good, the drop is collected in the step
          const travel = Math.abs(bo.x - g) / Math.max(40, speed);
          const gLeft = best && this.mdGroundSecs ? this.mdGroundSecs(best) : 9;
          const back = best ? Math.abs(best.body.center.x - bo.x) / Math.max(40, speed) : 0;
          if (gLeft > travel + back + 0.55) tx = bo.x;
          if (best && gLeft < back + 0.6) tx = best.body.center.x;
        }
        if (want.length === 1) {   // a lone required balloon (Work through the afternoon) comes first if it is getting low
          const only = want[0], left = this.mdGroundSecs ? this.mdGroundSecs(only) : 9;
          if (left < 2.5) tx = only.body.center.x;
        }
      }
      this.steer.id = 99; this.steer.sx = Math.abs(tx - g) > 8 ? g + Math.sign(tx - g) * 170 : tx;
      const nearFake = p.path === 'b' && ups.some((b) => b.mdToday.mdFake && Math.abs(b.body.center.x - g) < 70 && b.body.center.y > FLOOR_Y - 240);
      const wallPair = p.path === 'b' && want.length === 2 && (Math.max(...want.map((b) => b.body.center.x)) - Math.min(...want.map((b) => b.body.center.x)) > 200);
      const holdHop = wallPair || want.length <= 1 || !!this.mdPathPickup();
      const hopSrc = (this.mdWhoAuto && this.mdWhoAuto()) ? 'who' : 'fakes';
      if (!holdHop && !nearFake && best && best.body.center.y < FLOOR_Y - 150 && Math.abs(best.body.center.x - g) < 48 && this.onGround && this.onGround()) this.requestSideHop(this.lastFacing || 1, { source: hopSrc });
    }

    mdBoostsNudge(drops, items) {   // autoplay: keep each drop a short step from the good he is already tending, so Path B can grab it without dropping the balloon
      const work = (items || []).find((i) => !i.mdFake && /work/i.test(i.title || i.short || ''));
      const oil = (items || []).find((i) => !i.mdFake && /oiler/i.test(i.title || i.short || ''));
      const mid = WIDTH / 2;
      for (const d of drops || []) {
        const near = d.start < 17 * 60 ? work : oil;
        if (!near || near.mdPathX == null) continue;
        const side = near.mdPathX < mid ? 1 : -1;   // a short step toward the middle, still inside his catch reach while he tends the good
        d.x = Math.round(Math.max(loX(), Math.min(hiX(), near.mdPathX + side * 12)));
      }
    }
    mdBoostsLive() {
      const p = this.mdFakes; if (!p || !p.drops) return null;
      return p.drops.filter((d) => d.state === 'up').sort((a, b) => b.y - a.y)[0] || null;
    }
    mdPathPickup() {   // Path B: the lower affordable glasses pair or gear drop, or null
      const cand = [];
      const bo = this.mdBoostsLive(); if (bo && this.mdGlassesCanBuy()) cand.push(bo);
      const ge = this.mdGearLive(); if (ge && this.mdGearCanBuy(ge)) cand.push(ge);
      return cand.sort((a, b) => (b.y || 0) - (a.y || 0))[0] || null;
    }
    mdBoostsLeft(d) {
      if (!d || d.state !== 'up') return 9;
      const v = d.v || 1, floor = FLOOR_Y - 16;
      return Math.max(0, (floor - d.y) / v);
    }
    mdBoostsClear() {
      if (this.mdBoostsG) { this.mdBoostsG.destroy(); this.mdBoostsG = null; }
      const p = this.mdFakes; if (p && p.drops) for (const d of p.drops) { if (d.state === 'up') d.state = 'wait'; d.y = null; }
    }
    mdGlassesPrice(step) {   // cents for the next pair (step = how many he already owns)
      const G = GLASSES || {};
      if (Array.isArray(G.prices) && G.prices[step] != null) return Math.max(0, Math.round(Number(G.prices[step]) || 0));
      if (G.firstFree !== false && step === 0) return 0;
      return Math.max(0, Math.round(G.priceCents != null ? G.priceCents : 0));
    }
    mdGlassesCanBuy() {
      const p = this.mdFakes; if (!p) return false;
      return (this.dayCents || 0) >= this.mdGlassesPrice(p.boost || 0);
    }
    mdGlassesSpend(c, pos) {   // take the price out of today's game money and show the money tick (hand play only; autoplay stays unlabeled)
      const n = Math.max(0, Math.round(c || 0)); if (!n) return;
      this.dayCents = (this.dayCents || 0) - n; this.spentCents = (this.spentCents || 0) + n;
      this.moneyHoldUntil = (this.time && this.time.now) ? this.time.now + 750 : 0;
      if (!this.mdFakesAuto() && pos) this.mdCoinOut(pos.x, pos.y, n);
      this.mdMoneyText && this.mdMoneyText();
    }
    mdBoostsCatch(d) {   // 5.9.4: buy the pair if he can afford it (first may be free); glasses go on his face; can't afford = stress, no reveal
      const p = this.mdFakes; if (!p || !d || d.state === 'got' || d.state === 'miss') return false;
      if (this.mdFakesAuto() && p.path === 'a') return false;   // Path A ignores the drops
      const price = this.mdGlassesPrice(p.boost || 0);
      if (this.mdFakesAuto() && p.path === 'b' && (this.dayCents || 0) < price) return false;   // Path B only grabs pairs it can afford
      if ((this.dayCents || 0) < price) {   // hand play: no purchase, no reveal, a stress hit; the pair is spent
        d.state = 'miss';
        const hit = Math.max(0, (GLASSES && GLASSES.stress) || 1);
        p.stress = (p.stress || 0) + hit; this.stress = (this.stress || 0) + hit;
        return false;
      }
      d.state = 'got'; p.boost = Math.min(FAKE_DAY.boosts || 3, (p.boost || 0) + 1);
      if (price > 0) this.mdGlassesSpend(price, { x: d.x, y: d.y });
      try { setGlasses(true); } catch (e) { /* draw only */ }
      try { playTick(); } catch (e2) { /* no audio */ }
      return true;
    }
    mdBoostsStep(time, delta) {
      const p = this.mdFakes, t = this.today; if (!p || !t || !p.drops) return;
      const dt = Math.max(0, Math.min(0.05, (delta || 16) / 1000)), fall = FAKE_DAY.boostFall || 3.4;
      const y0 = 56, y1 = FLOOR_Y - 16, v = Math.max(40, (y1 - y0) / fall);
      const gb = this.guy && this.guy.body;
      for (const d of p.drops) {
        if (d.state === 'got' || d.state === 'miss') continue;
        if (this.mdScrollOn && this.mdScrollOn() && this.mdScrollPickupMove) {
          this.mdScrollPickupMove(d);
          if (d.state === 'up' && gb && !(this.mdFakesAuto() && p.path === 'a') && !(this.mdFakesAuto() && p.path === 'b' && !this.mdGlassesCanBuy())) {
            const gx = gb.center.x, gy = gb.center.y;
            if (Math.abs(d.x - gx) < 58 && Math.abs((d.y || 0) - gy) < GUY.height / 2 + 18) this.mdBoostsCatch(d);
          }
          continue;
        }
        if (d.state === 'wait') {
          if (t.clock < d.start) continue;
          if (t.clock > d.start + fall * (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) + 2) { d.state = 'miss'; continue; }   // jumped past the window
          d.state = 'up'; d.y = y0; d.v = v;
        }
        if (d.state === 'up') {
          d.y = (d.y || y0) + v * dt;
          if (gb && !(this.mdFakesAuto() && p.path === 'a') && !(this.mdFakesAuto() && p.path === 'b' && !this.mdGlassesCanBuy())) {
            const gx = gb.center.x, gy = gb.center.y;
            if (Math.abs(d.x - gx) < 58 && Math.abs(d.y - gy) < GUY.height / 2 + 18) this.mdBoostsCatch(d);
          }
          if (d.state === 'up' && d.y >= y1) d.state = 'miss';
        }
      }
      this.mdBoostsDraw();
    }
    mdDrawGlasses(g, x, y) {   // bold, plain glasses — no label, not a balloon
      g.fillStyle(0xa8d8f0, 0.62); g.fillCircle(x - 10, y, 7.2); g.fillCircle(x + 10, y, 7.2);
      g.lineStyle(3.4, 0x1a1d1a, 1); g.strokeCircle(x - 10, y, 8.2); g.strokeCircle(x + 10, y, 8.2);
      g.lineStyle(3.2, 0x1a1d1a, 1); g.lineBetween(x - 2.1, y, x + 2.1, y);
      g.lineBetween(x - 18.4, y - 1, x - 24, y - 5); g.lineBetween(x + 18.4, y - 1, x + 24, y - 5);
      g.lineStyle(2.2, 0xc4a36a, 1); g.strokeCircle(x - 10, y, 8.2); g.strokeCircle(x + 10, y, 8.2);
      g.fillStyle(0xffffff, 0.85); g.fillCircle(x - 13, y - 3, 1.8); g.fillCircle(x + 7, y - 3, 1.8);
    }
    mdBoostsDraw() {
      const p = this.mdFakes; if (!p) return;
      if (!this.mdBoostsG) { this.mdBoostsG = this.add.graphics().setDepth(8.6); this.mdBoostsG.mdKeep = true; }
      const g = this.mdBoostsG; g.clear();
      for (const d of p.drops || []) if (d.state === 'up' && d.y != null) this.mdDrawGlasses(g, d.x, d.y);
    }


    // ---- 5.9.5 buyable gear (plain beanie first). Items are data in GEAR; catching wears the slot, Path B grabs if it can afford, Path A ignores.
    // 5.9.8 / 5.10.1 wardrobe: ?dress=1, or on by default in ?fakes=1 (fakesDefault); ?dress=0 forces off. Clothes are dressOnly rows; Dean keeps his normal look.
    mdDressOn() {
      const def = this.mdSkinDef && this.mdSkinDef();
      if (def && def.wardrobe === false) return false;   // skin setting: no underwear start, no clothes drops
      if (this.mdStoryOn && this.mdStoryOn()) return false;
      const flag = (WARDROBE && WARDROBE.flag) || 'dress';
      try {
        const v = (new URLSearchParams(location.search).get(flag) || '').toLowerCase();
        if (v === '0' || v === 'false' || v === 'off') return false;
        if (v === '1' || v === 'true' || v === 'on') return true;
      } catch (e) { /* no query */ }
      return !!(WARDROBE && WARDROBE.fakesDefault && this.mdFakesOn && this.mdFakesOn())
          || !!(WARDROBE && WARDROBE.compareDefault && this.mdCompareOn && this.mdCompareOn());
    }
    mdDressMul() {   // 1 except during the short dress delay after a clothing pickup
      if (!this.mdDressOn()) return 1;
      const until = this.mdDressUntil || 0, now = this.time && this.time.now;
      if (!now || now >= until) return 1;
      const m = WARDROBE && WARDROBE.dressMul != null ? Number(WARDROBE.dressMul) : 0.5;
      return (m > 0 && m <= 1) ? m : 0.5;
    }
    mdClothesWeightMul() {   // gold chain (and later weight items): multiply run speed. 1 when none are worn.
      if (!this.mdDressOn()) return 1;
      let m = 1;
      for (const id of Object.values(this.mdGearWorn || {})) {
        const it = this.mdGearItem(id);
        if (it && it.weightMul != null) { const w = Number(it.weightMul); if (w > 0 && w <= 1) m *= w; }
      }
      return (m > 0 && m <= 1) ? m : 1;
    }
    mdClothesApply() {
      try {
        if (!getWardrobeOn()) { clearClothes(); return; }
        clearClothes();
        for (const [slot, id] of Object.entries(this.mdGearWorn || {})) {
          const it = this.mdGearItem(id);
          if (it && it.clothes) setClothes(slot, id);
        }
      } catch (e) { /* draw only */ }
    }
    mdDressBegin() {   // start of a day: enable wardrobe draw, put on start-worn briefs, show anything already in the slots (Spark carry)
      const on = this.mdDressOn();
      try { setWardrobeOn(on); if (!on) clearClothes(); } catch (e) { /* draw only */ }
      if (!on) { this.mdDressUntil = 0; return; }
      if (!this.mdGearWorn) this.mdGearWorn = {};
      if (!this.mdGearOwned) this.mdGearOwned = {};
      for (const it of (GEAR && GEAR.items) || []) {
        if (!(it && it.startWorn && it.clothes)) continue;
        if (this.mdGearWorn[it.slot]) continue;
        this.mdGearWorn[it.slot] = it.id;
        this.mdGearOwned[it.id] = (this.mdGearOwned[it.id] || 0) + 1;
      }
      this.mdClothesApply();
      if (this.mdMorningTick) this.mdMorningTick(true);
    }
    mdMorningOn() {   // 5.10.4: wardrobe-on only (Dean stays out). Today without ?dress/?fakes stays pixel-identical.
      return !!(this.mdDressOn && this.mdDressOn() && MORNING);
    }
    mdMorningDrive() { return !!(this.mdMorningOn && this.mdMorningOn() && MORNING && MORNING.driveDrops === false); }
    mdMorningDef() {
      const M = MORNING || {};
      const who = (this.mdWhoId && this.mdWhoId()) || (WHO && WHO.defaultId) || 'don';
      return (who === 'normal' ? M.normal : M.don) || M.don || {};
    }
    mdMorningPickJob() {   // Spark vs ref from this calendar day, before Path B clears pay. t.spark is the unlock, not the job.
      const t = this.today, items = (t && t.items) || [];
      const payOf = (i) => i && (i.pay || i.mdPay);
      const hasRef = items.some((i) => payOf(i) === 'ref');
      const hasSpark = items.some((i) => payOf(i) === 'spark') || !!(t && t.board === 'spark');
      const job = hasRef ? 'ref' : (hasSpark ? 'spark' : 'casual');
      if (t) t.mdMorningJob = job;
      return job;
    }
    mdMorningJob() { const items = (this.today && this.today.items) || []; if (items.some((i) => i.pay === 'ref' || i.pay === 'spark')) return this.mdMorningPickJob(); return (this.today && this.today.mdMorningJob) || (this.mdMorningPickJob && this.mdMorningPickJob()) || 'casual'; }
    mdMorningStage() {
      if (!(this.mdMorningOn && this.mdMorningOn())) return null;
      const d = this.mdMorningDef(), t = this.today, who = (this.mdWhoId && this.mdWhoId()) || 'don';
      if (who === 'normal' && d.dressStep) {
        const items = (t && t.items) || [];
        const by = (id) => items.find((i) => i.mdWhoId === id);
        const started = (it) => !!(it && t && t.clock >= it.start - 0.05);
        if (started(by(d.workStep))) return 'work';
        if (started(by(d.showerStep)) || started(by(d.undressStep))) return 'afterShower';
        if (started(by(d.dressStep))) return 'dressed';
        return 'sleep';
      }
      const sh = d.showerMin != null ? d.showerMin : 9 * 60 + 30;
      const dry = d.dryMins != null ? d.dryMins : 8;
      const clock = t ? t.clock : 0;
      if (clock < sh) return 'sleep';
      if (clock < sh + dry) return 'afterShower';
      return 'job';
    }
    mdMorningOutfit(stage) {
      const d = this.mdMorningDef();
      if (stage === 'sleep') return d.sleep || { underwear: 'briefs' };
      if (stage === 'afterShower') return d.afterShower || { underwear: 'briefs' };
      if (stage === 'dressed') return d.dressed || d.work || d.sleep;
      if (stage === 'work') return d.work || d.dressed;
      if (stage === 'job') {
        const job = this.mdMorningJob();
        const base = (job === 'ref' ? d.ref : job === 'spark' ? d.spark : (d.casual || d.spark)) || {};
        const out = { ...base };
        const when = d.beanieWhen || [];
        if (d.cold && when.indexOf(job) >= 0 && d.beanieId) out.head = d.beanieId;
        return out;
      }
      return null;
    }
    mdMorningWear(outfit, forceDelay) {
      if (!outfit) return;
      if (!this.mdGearWorn) this.mdGearWorn = {};
      if (!this.mdGearOwned) this.mdGearOwned = {};
      const slots = (WARDROBE && WARDROBE.slots) || ['underwear', 'socks', 'shoes', 'pants', 'shirt', 'shorts', 'longSleeve', 'sweatshirt', 'jacket', 'neck'];
      const keepHead = this.mdGearWorn.head, keepNeck = this.mdGearWorn.neck;
      for (const s of slots) delete this.mdGearWorn[s];
      if (outfit.head) this.mdGearWorn.head = (keepHead === 'lightHat' && outfit.head === 'beanie') ? 'lightHat' : outfit.head;
      else if (keepHead && keepHead !== 'beanie') this.mdGearWorn.head = keepHead;   // a bought/star hat stays; the Spark beanie is only on when the outfit says so
      if (outfit.neck) this.mdGearWorn.neck = outfit.neck;
      else if (keepNeck) this.mdGearWorn.neck = keepNeck;
      for (const [s, id] of Object.entries(outfit)) {
        if (!id || s === 'head') continue;
        this.mdGearWorn[s] = id;
        this.mdGearOwned[id] = (this.mdGearOwned[id] || 0) + 1;
      }
      if (this.mdGearWorn.head) this.mdGearOwned[this.mdGearWorn.head] = (this.mdGearOwned[this.mdGearWorn.head] || 0) + 1;
      this.mdClothesApply && this.mdClothesApply();
      this.mdGearApply && this.mdGearApply();
      const auto = !!(this.mdFakesAuto && this.mdFakesAuto()) || !!(this.mdWhoAuto && this.mdWhoAuto());
      const secs = auto ? (MORNING && MORNING.autoDressSecs) || 0 : (forceDelay ? ((MORNING && MORNING.handDressSecs) || (WARDROBE && WARDROBE.dressSecs) || 0) : 0);
      if (secs > 0 && this.time) this.mdDressUntil = this.time.now + secs * 1000;
      else if (auto) this.mdDressUntil = 0;
    }
    mdMorningTick(fromStart) {
      if (!(this.mdMorningOn && this.mdMorningOn())) { this.mdMorningStageId = null; return; }
      const stage = this.mdMorningStage();
      if (!stage) return;
      if (!fromStart && stage === this.mdMorningStageId) return;
      const outfit = this.mdMorningOutfit(stage);
      if (!outfit) return;
      const delay = !fromStart && (stage === 'job' || stage === 'work' || stage === 'dressed');
      this.mdMorningWear(outfit, delay);
      this.mdMorningStageId = stage;
    }
    mdMorningState() {
      const d = this.mdMorningDef(), clothes = {};
      try { Object.assign(clothes, (typeof getClothes === 'function' ? getClothes() : {})); } catch (e) { /* draw */ }
      return {
        on: !!(this.mdMorningOn && this.mdMorningOn()), drive: !!(this.mdMorningDrive && this.mdMorningDrive()),
        stage: this.mdMorningStageId || (this.mdMorningStage && this.mdMorningStage()),
        job: this.mdMorningJob && this.mdMorningJob(),
        who: this.mdWhoId && this.mdWhoId(),
        worn: { ...(this.mdGearWorn || {}) }, clothes,
        showerMin: d && d.showerMin, dryMins: d && d.dryMins, cold: !!(d && d.cold)
      };
    }
    mdDressRetarget() {   // 5.10.1: hand-play Today skips to the first balloon (5a To Do). Clothes drop after wake and before that, so Path B can dress first; shift any of those drops that the skip would have missed so they still fall now, near the first morning item.
      if (!(this.mdDressOn && this.mdDressOn())) return;
      const t = this.today, drops = this.mdGearDrops; if (!t || !drops) return;
      const clock = t.clock, fall = (GEAR && GEAR.fallSecs) || 3.4;
      const spd = (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) || 4;
      let n = 0;
      for (const d of drops) {
        const it = this.mdGearItem && this.mdGearItem(d.id);
        if (!(it && it.clothes && it.dressOnly)) continue;
        if (d.state === 'got') continue;
        const missAt = (d.start || 0) + fall * spd + 2;
        if (clock + 0.5 >= (d.start || 0) || clock > missAt - 1) {
          d.start = clock + 1.5 + n * 2;
          d.state = 'wait';
          n += 1;
        }
      }
      if (n && this.mdScrollOn && this.mdScrollOn() && this.mdScrollPlaceGear) this.mdScrollPlaceGear();
    }
    mdGearItem(id) { return ((GEAR && GEAR.items) || []).find((it) => it.id === id) || null; }
    mdGearAllowed() { return this.mdMode === 'today' && this.today && !this.today.board && !this.mdStoryOn(); }
    mdSparkDrainOn() {   // 5.10.5: evening board, or the scroller's Spark stretch (never Dean)
      if (this.mdSkinName === 'dean' || (this.mdStoryOn && this.mdStoryOn())) return false;
      if (this.today && this.today.board === 'spark') return true;
      return !!(this.mdScrollSparkActive && this.mdScrollSparkActive());
    }
    mdGearSparkDrainMul() {   // 1 outside Spark or when no helping gear is on; beanie and On shoes stack; the lighted hat keeps the beanie's effect
      if (!(this.mdSparkDrainOn && this.mdSparkDrainOn())) return 1;
      let m = 1;
      const seen = new Set();
      for (const id of Object.values(this.mdGearWorn || {})) {
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const it = this.mdGearItem(id);
        const src = (it && it.sparkDrainMul != null) ? it : this.mdGearItem(it && it.requires);
        const v = src && src.sparkDrainMul != null ? Number(src.sparkDrainMul) : 1;
        if (v > 0 && v < 10) m *= v;
      }
      return (m > 0 && m < 10) ? m : 1;
    }
    mdGearPrice(it, step) {
      if (!it) return 0;
      if (Array.isArray(it.prices) && it.prices[step] != null) return Math.max(0, Math.round(Number(it.prices[step]) || 0));
      if (it.firstFree !== false && step === 0) return 0;
      return Math.max(0, Math.round(it.priceCents != null ? it.priceCents : 0));
    }
    mdGearHas(id) {
      if (!id) return true;
      if ((this.mdGearOwned || {})[id]) return true;
      const head = (this.mdGearWorn || {}).head;
      if (head === id) return true;
      const w = this.mdGearItem(head);
      return !!(w && w.requires === id);
    }
    mdGearCanBuy(d) {
      const it = d && this.mdGearItem(d.id); if (!it) return false;
      if (it.requires && !this.mdGearHas(it.requires)) return false;
      const owned = (this.mdGearOwned && this.mdGearOwned[it.id]) || 0;
      return (this.dayCents || 0) >= this.mdGearPrice(it, owned);
    }
    mdGearLive() {
      return (this.mdGearDrops || []).filter((d) => d.state === 'up').sort((a, b) => b.y - a.y)[0] || null;
    }
    mdGearState() {
      const drops = (this.mdGearDrops || []).map((d) => ({ id: d.id, state: d.state, start: d.start, x: d.x, y: d.y }));
      let clothes = {};
      try { clothes = getClothes(); } catch (e) { clothes = {}; }
      return { worn: { ...(this.mdGearWorn || {}) }, owned: { ...(this.mdGearOwned || {}) }, hat: getHat(), drops, sparkMul: this.mdGearSparkDrainMul(), allowed: this.mdGearAllowed(), reveal: this.mdFakesReveal ? this.mdFakesReveal() : 0, dress: !!(this.mdDressOn && this.mdDressOn()), wardrobe: (() => { try { return !!getWardrobeOn(); } catch (e2) { return false; } })(), clothes, dressMul: this.mdDressMul ? this.mdDressMul() : 1, weightMul: this.mdClothesWeightMul ? this.mdClothesWeightMul() : 1 };
    }
    mdGearApply() {   // draw the worn gear hat unless a star-unlock hat is already chosen for the head slot
      const w = this.mdGearWorn || {};
      const star = this.mdHatWorn && this.mdHatWorn !== HAT_NONE;
      if (!star) {
        try {
          if (w.head) setHat(w.head);
          else if (getHat() === 'beanie') setHat(null);   // 5.10.4: the Spark beanie comes off when the morning outfit no longer calls for it
        } catch (e) { /* draw only */ }
      }
      this.mdClothesApply && this.mdClothesApply();
    }
    mdGearClear(restore) {
      if (this.mdGearG) { this.mdGearG.destroy(); this.mdGearG = null; }
      this.mdGearDrops = null;
      if (restore) {
        const had = (this.mdGearWorn || {}).head;
        this.mdGearWorn = {}; this.mdGearOwned = {}; this.mdDressUntil = 0;
        try { if (had && getHat() === had) setHat((this.mdHatWorn && this.mdHatWorn !== HAT_NONE) ? this.mdHatWorn : null); } catch (e) { /* draw only */ }
        try { setWardrobeOn(false); clearClothes(); } catch (e2) { /* draw only */ }
      }
    }
    mdGearPlace() {
      this.mdGearClear(false);
      if (!this.mdGearAllowed()) return;
      if (!this.mdGearWorn) this.mdGearWorn = {};
      if (!this.mdGearOwned) this.mdGearOwned = {};
      const rng = pathsRng((GEAR && GEAR.seed) || 5905);
      const drops = [];
      for (const it of (GEAR && GEAR.items) || []) {
        if (it.startWorn) continue;   // already on at the start of the day (briefs)
        if (it.dressOnly && !(this.mdDressOn && this.mdDressOn())) continue;   // clothes stay off unless the wardrobe flag is on
        if (it.clothes && it.dressOnly && this.mdMorningDrive && this.mdMorningDrive()) continue;   // 5.10.4: Don/Normal morning states put clothes on; no early dress-drop chase
        if (it.fakesOnly && !this.mdFakesOn()) continue;   // e.g. the lighted hat only drops in ?fakes=1
        if ((this.mdGearOwned || {})[it.id] || (this.mdGearWorn || {})[it.slot] === it.id) continue;   // already has this item (an upgrade may still drop over a basic hat in the same slot)
        const n = Math.max(0, Math.round(it.drops != null ? it.drops : 1));
        const a = it.startMin != null ? it.startMin : 10 * 60, b = it.endMin != null ? it.endMin : a + 60;
        for (let i = 0; i < n; i++) {
          const start = Math.round(a + rng() * Math.max(1, b - a));
          let x = Math.round(loX() + 8 + rng() * Math.max(8, hiX() - loX() - 16)), tries = 0;
          while (tries < 8 && drops.some((d) => Math.abs(d.x - x) < 48)) { x = Math.round(loX() + 8 + rng() * Math.max(8, hiX() - loX() - 16)); tries += 1; }
          drops.push({ id: it.id, slot: it.slot, i, start, x, state: 'wait' });
        }
      }
      if (this.mdFakesAuto()) this.mdGearNudge(drops);
      this.mdGearDrops = drops;
    }
    mdGearNudge(drops) {   // autoplay: sit the drop a short step from the path so Path B can grab it without leaving the balloon. Clothes use the first real item (they fall early); hats still sit by Work.
      const t = this.today, items = ((t && t.items) || []).filter((i) => !i.mdFake);
      const work = items.find((i) => /work/i.test(i.title || i.short || ''));
      const first = items.slice().sort((a, b) => a.start - b.start)[0];
      const mid = WIDTH / 2;
      for (const d of drops || []) {
        const it = this.mdGearItem(d.id);
        const anchor = (it && it.clothes) ? (first || work) : (work || first);
        if (!anchor || anchor.mdPathX == null) continue;
        const side = anchor.mdPathX < mid ? 1 : -1;
        d.x = Math.round(Math.max(loX(), Math.min(hiX(), anchor.mdPathX + side * 12)));
      }
    }
    mdGearCatch(d) {
      const it = d && this.mdGearItem(d.id); if (!it || !d || d.state === 'got' || d.state === 'miss') return false;
      const path = this.mdFakes && this.mdFakes.path;
      if (this.mdFakesAuto() && path === 'a' && it.pathA === false) return false;
      if (it.requires && !this.mdGearHas(it.requires)) return false;   // upgrade: leave the drop; he has to own the basic item first
      const owned = (this.mdGearOwned && this.mdGearOwned[it.id]) || 0;
      const price = this.mdGearPrice(it, owned);
      if (this.mdFakesAuto() && path === 'b' && (this.dayCents || 0) < price) return false;
      if ((this.dayCents || 0) < price) {
        d.state = 'miss';
        const hit = Math.max(0, it.stress != null ? it.stress : 1);
        this.stress = (this.stress || 0) + hit;
        return false;
      }
      d.state = 'got';
      if (!this.mdGearOwned) this.mdGearOwned = {};
      this.mdGearOwned[it.id] = owned + 1;
      if (!this.mdGearWorn) this.mdGearWorn = {};
      this.mdGearWorn[it.slot] = it.id;
      if (price > 0 && !this.mdFakesAuto()) this.mdGlassesSpend(price, { x: d.x, y: d.y });
      else if (price > 0) { this.dayCents = (this.dayCents || 0) - price; this.spentCents = (this.spentCents || 0) + price; this.mdMoneyText && this.mdMoneyText(); }
      if (it.clothes) {   // getting dressed costs a short, dial-set slow
        const secs = WARDROBE && WARDROBE.dressSecs != null ? Number(WARDROBE.dressSecs) : 0.55;
        const now = this.time && this.time.now;
        if (now && secs > 0) this.mdDressUntil = now + secs * 1000;
      }
      this.mdGearApply();
      try { playTick(); } catch (e) { /* no audio */ }
      return true;
    }
    mdGearStep(time, delta) {
      const t = this.today, drops = this.mdGearDrops; if (!t || !drops) return;
      const dt = Math.max(0, Math.min(0.05, (delta || 16) / 1000)), fall = (GEAR && GEAR.fallSecs) || 3.4;
      const y0 = 56, y1 = FLOOR_Y - 16, v = Math.max(40, (y1 - y0) / fall), reach = (GEAR && GEAR.catchPx) || 58;
      const gb = this.guy && this.guy.body;
      const path = this.mdFakes && this.mdFakes.path;
      for (const d of drops) {
        if (d.state === 'got' || d.state === 'miss') continue;
        const it = this.mdGearItem(d.id);
        if (this.mdScrollOn && this.mdScrollOn() && this.mdScrollPickupMove) {
          this.mdScrollPickupMove(d);
          const skipA = this.mdFakesAuto() && path === 'a' && it && it.pathA === false;
          const skipB = this.mdFakesAuto() && path === 'b' && !this.mdGearCanBuy(d);
          if (d.state === 'up' && gb && !skipA && !skipB) {
            const gx = gb.center.x, gy = gb.center.y;
            if (Math.abs(d.x - gx) < reach && Math.abs((d.y || 0) - gy) < GUY.height / 2 + 18) this.mdGearCatch(d);
          }
          continue;
        }
        if (d.state === 'wait') {
          if (t.clock < d.start) continue;
          if (t.clock > d.start + fall * (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) + 2) { d.state = 'miss'; continue; }
          d.state = 'up'; d.y = y0; d.v = v;
        }
        if (d.state === 'up') {
          d.y = (d.y || y0) + v * dt;
          const skipA = this.mdFakesAuto() && path === 'a' && it && it.pathA === false;
          const skipB = this.mdFakesAuto() && path === 'b' && !this.mdGearCanBuy(d);
          if (gb && !skipA && !skipB) {
            const gx = gb.center.x, gy = gb.center.y;
            if (Math.abs(d.x - gx) < reach && Math.abs(d.y - gy) < GUY.height / 2 + 18) this.mdGearCatch(d);
          }
          if (d.state === 'up' && d.y >= y1) d.state = 'miss';
        }
      }
      this.mdGearDraw();
    }
    mdDrawBeanie(g, x, y) {   // bold, plain beanie — no label, not a balloon, no light
      g.fillStyle(0x6d7682, 1); g.fillEllipse(x, y - 2, 22, 16);
      g.fillStyle(0x555c66, 1); g.fillRoundedRect(x - 12, y + 2, 24, 8, 2);
      g.lineStyle(2.2, 0x1a1d1a, 1); g.strokeEllipse(x, y - 2, 22, 16);
      g.lineStyle(2, 0x1a1d1a, 1); g.strokeRoundedRect(x - 12, y + 2, 24, 8, 2);
      g.lineStyle(1.2, 0xc4c9d0, 0.9); g.lineBetween(x - 10, y + 2, x + 10, y + 2);
      g.fillStyle(0xd0d5db, 0.8); g.fillEllipse(x - 3, y - 6, 6, 3);
    }
    mdDrawLightHat(g, x, y) {   // the basic beanie with a small headlamp — no label, not a balloon
      this.mdDrawBeanie(g, x, y);
      g.fillStyle(0x7fd4ff, 0.28); g.fillCircle(x, y - 1, 10);
      g.fillStyle(0x2a2e34, 1); g.fillRoundedRect(x - 6, y - 4, 12, 7, 2);
      g.lineStyle(1.6, 0x1a1d1a, 1); g.strokeRoundedRect(x - 6, y - 4, 12, 7, 2);
      g.fillStyle(0x9fe0ff, 1); g.fillRoundedRect(x - 3.5, y - 2.2, 7, 3.4, 1);
      g.fillStyle(0xffffff, 0.95); g.fillEllipse(x, y - 0.5, 4.2, 2);
    }
    mdDrawSocks(g, x, y) {   // a folded pair of white socks — no label
      g.fillStyle(0xf4f1ea, 1); g.fillEllipse(x - 5, y + 1, 10, 14); g.fillEllipse(x + 5, y + 1, 10, 14);
      g.fillStyle(0xe4e0d6, 1); g.fillRect(x - 9, y - 6, 8, 3); g.fillRect(x + 1, y - 6, 8, 3);
      g.lineStyle(1.6, 0x1a1d1a, 1); g.strokeEllipse(x - 5, y + 1, 10, 14); g.strokeEllipse(x + 5, y + 1, 10, 14);
    }
    mdDrawCloudsurfer(g, x, y) {   // black On Cloudsurfer Max, drawn in code: black upper, thick pale sole, white laces. No logo, no photo.
      g.fillStyle(0x1a1a1d, 1); g.fillEllipse(x, y - 1, 22, 10);
      g.fillStyle(0xe8e6df, 1); g.fillEllipse(x, y + 5, 24, 7);
      g.fillStyle(0xcfcbc2, 1); g.fillEllipse(x, y + 6.4, 20, 3.4);
      g.lineStyle(1.2, 0xffffff, 1); g.lineBetween(x - 4, y - 3, x + 3, y - 1); g.lineBetween(x - 4, y - 1, x + 3, y + 1);
      g.lineStyle(1.8, 0x1a1d1a, 1); g.strokeEllipse(x, y - 1, 22, 10); g.strokeEllipse(x, y + 5, 24, 7);
    }
    mdDrawPants(g, x, y) {   // folded dark trousers — no label
      g.fillStyle(0x2a2e36, 1); g.fillRoundedRect(x - 11, y - 8, 22, 18, 3);
      g.lineStyle(1.6, 0x1a1d1a, 1); g.strokeRoundedRect(x - 11, y - 8, 22, 18, 3);
      g.lineStyle(1.2, 0x1a1d1a, 0.8); g.lineBetween(x, y - 5, x, y + 8);
    }
    mdDrawTee(g, x, y) {   // folded sage tee — no label
      g.fillStyle(0xa5ac98, 1); g.fillRoundedRect(x - 11, y - 6, 22, 14, 3);
      g.fillStyle(0xa5ac98, 1); g.fillRoundedRect(x - 16, y - 5, 6, 8, 2); g.fillRoundedRect(x + 10, y - 5, 6, 8, 2);
      g.lineStyle(1.6, 0x1a1d1a, 1); g.strokeRoundedRect(x - 11, y - 6, 22, 14, 3);
    }
    mdGearDraw() {
      if (!this.mdGearG) { this.mdGearG = this.add.graphics().setDepth(8.65); this.mdGearG.mdKeep = true; }
      const g = this.mdGearG; g.clear();
      for (const d of this.mdGearDrops || []) if (d.state === 'up' && d.y != null) {
        if (d.id === 'lightHat') this.mdDrawLightHat(g, d.x, d.y);
        else if (d.id === 'beanie') this.mdDrawBeanie(g, d.x, d.y);
        else if (d.id === 'socks') this.mdDrawSocks(g, d.x, d.y);
        else if (d.id === 'cloudsurfer') this.mdDrawCloudsurfer(g, d.x, d.y);
        else if (d.id === 'pants') this.mdDrawPants(g, d.x, d.y);
        else if (d.id === 'tee') this.mdDrawTee(g, d.x, d.y);
      }
    }

    mdFakesBtnMake() {   // a small unlabeled icon: on/off anytime. It is only added in ?fakes=1, so Normal stays pixel-identical.
      if (this.mdFakesBtn) { this.mdFakesBtn.destroy(); this.mdFakesBtnG && this.mdFakesBtnG.destroy(); }
      const x = WIDTH - 28, y = 58, r = 14;
      const hit = this.add.circle(x, y, r + 4, 0x000000, 0.01).setDepth(12).setInteractive({ useHandCursor: true });
      hit.mdKeep = true; hit.mdUi = true;
      const g = this.add.graphics().setDepth(12.1); g.mdKeep = true;
      hit.on('pointerdown', (ev) => { if (ev && ev.event && ev.event.stopPropagation) ev.event.stopPropagation(); this.mdFakesToggle(); });
      this.mdFakesBtn = hit; this.mdFakesBtnG = g; this.mdFakesBtnXY = { x, y, r };
      this.mdFakesBtnDraw();
    }
    mdFakesToggle() { const p = this.mdFakes; if (!p) return; p.reveal = p.reveal >= 0.5 ? 0 : 1; this.mdFakesBtnDraw(); }
    mdFakesBtnDraw() {
      const p = this.mdFakes, b = this.mdFakesBtnXY, g = this.mdFakesBtnG; if (!p || !b || !g) return;
      const on = (p.reveal || 0) >= 0.5, { x, y, r } = b;
      g.clear();
      g.fillStyle(on ? 0x3a2a18 : 0x1a1d1a, 0.94).fillCircle(x, y, r);
      g.lineStyle(2, on ? 0xc4a36a : 0x8a8f88, 1).strokeCircle(x, y, r);
      // an unlabeled eye: open when reveal is on, shut when it is off
      if (on) {
        g.fillStyle(0xf2e6c8, 1).fillEllipse(x, y, 16, 10); g.lineStyle(1.6, 0x6a4120, 1).strokeEllipse(x, y, 16, 10);
        g.fillStyle(0x6a4120, 1).fillCircle(x, y, 3.2); g.fillStyle(0xf2e6c8, 1).fillCircle(x - 1, y - 1.2, 1.1);
      } else {
        g.lineStyle(2.2, 0xb8bcb6, 1).beginPath(); g.arc(x, y + 1, 7, Math.PI * 1.15, Math.PI * -0.15, false); g.strokePath();
        g.lineStyle(2, 0xb8bcb6, 1).lineBetween(x - 6, y + 1, x + 6, y + 1);
      }
    }
    mdPathCaptionStr() {   // 5.10.0 path A/B; 5.10.2 also names the who preset (Normal guy / Don)
      if (this.mdCompareOn && this.mdCompareOn()) {
        const ph = this.mdCompare && this.mdCompare.phase, W = WHO || {};
        if (ph === 'card') return '';
        if (ph === 'don') return W.captionDon || 'Don';
        return W.captionNormal || 'Normal guy';
      }
      if (this.mdWhoRulesOn && this.mdWhoRulesOn()) return (WHO && WHO.captionNormal) || 'Normal guy';
      const p = this.mdFakes && this.mdFakes.path;
      const F = FAKE_DAY || {};
      if (p === 'a') return F.captionA || "Doesn't know the rules";
      if (p === 'b') return F.captionB || 'Knows the rules';
      return '';
    }
    mdPathCaptionDraw() {
      const str = this.mdPathCaptionStr();
      if (!str) { if (this.mdPathCaption) { this.mdPathCaption.destroy(); this.mdPathCaption = null; } return; }
      const capY = ((this.mdCompareOn && this.mdCompareOn()) || (this.mdWhoRulesOn && this.mdWhoRulesOn())) ? 72 : 10;   // 5.10.2: under the clock / wallet, not on top of the time
      if (!this.mdPathCaption) {
        this.mdPathCaption = this.add.text(WIDTH / 2, capY, str, { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#eceae4', stroke: '#0f1210', strokeThickness: 4 }).setOrigin(0.5, 0).setDepth(13);
        this.mdPathCaption.mdKeep = true;
        this.mdPathCaption.mdPathCaption = true;
        try { if (this.mdScrollOn && this.mdScrollOn() && this.mdPathCaption.setScrollFactor) this.mdPathCaption.setScrollFactor(0); } catch (e) { /* pin in the scroller */ }
      } else if (this.mdPathCaption.text !== str) this.mdPathCaption.setText(str);
      if (this.mdPathCaption.y !== capY) this.mdPathCaption.setY(capY);
      this.mdPathCaption.setVisible(true);
    }
    mdFakesChrome() {   // 5.9.1 autoplay demo: no labels or text, but the reveal icon stays. 5.10.0: the path caption stays too.
      if (!this.mdFakesAuto()) return;
      const keep = new Set([this.balloonGfx, this.guyGfx, this.worldGfx, this.wallGfx, this.doorGfx, this.gemGfx, this.obsGfx, this.uiGfx, this.roomGfx, this.mdFakesBtn, this.mdFakesBtnG, this.mdBoostsG, this.mdPodsG, this.mdGearG, this.mdPathCaption, this.mdWhoCardG, this.mdWhoCardText].filter(Boolean));
      for (const o of this.children.list) {
        if (keep.has(o) || o.mdKeep || o.mdPathCaption) continue;
        const ty = o.type;
        if (ty === 'Text') { if (o.visible && !o.mdPathCaption && !o.mdWhoCard) o.setVisible(false); }
        else if (ty === 'Graphics') { if (o.visible && (o.depth >= 9 || o === this.mdScaleGfx || o === this.mdScaleGfx2 || o === this.mdMarker || o === this.mdTray)) o.setVisible(false); }
        else if (ty === 'Rectangle' || ty === 'Arc' || ty === 'Container') { if (o !== this.guy && o.visible && (ty === 'Container' || o.fillAlpha > 0)) o.setVisible(false); }
      }
      for (const b of this.balloons) { if (b) { b.mdText = ''; b.mdName = ''; } }
      try {
        const b = document.getElementById('myday-back'), a = document.getElementById('myday-add-btn'), v = document.getElementById('version-label');
        if (b && b.textContent !== '\u2039') b.textContent = '\u2039'; if (a && a.textContent !== '+') a.textContent = '+';
        if (v && v.style.visibility !== 'hidden') v.style.visibility = 'hidden';
        document.body.classList.add('md-clean');
      } catch (e) { /* no dom */ }
    }
    mdFakesPost(time, delta) {
      const p = this.mdFakes, t = this.today; if (!p) return;
      if (this.mdFakesBtnG && this.mdFakesBtn) { this.mdFakesBtnG.setVisible(true); this.mdFakesBtn.setVisible(true); this.mdFakesBtnG.setDepth(12.1); }
      if (p.path) {
        this.mdFakesTally();
        this.mdFakesChrome();
        this.mdPathCaptionDraw();
        if (t && t.over) {
          if (!t.summary) t.summary = { fakes: true };
          if (p.seq && p.path === 'a' && !p.handed) { p.handed = true; p.holdUntil = (time || 0) + 1800; }
          if (p.seq && p.path === 'a' && p.holdUntil && (time || 0) >= p.holdUntil && !p.startedB) { p.startedB = true; this.mdFakesRestart('b'); }
        }
        // re-assert autoplay steer after the physics step so a finger cannot take over
        if (this.steer) this.steer.id = 99;
      }
    }

    // ---- Today: the calendar day as a clock; each event is a balloon that drops at its start and must be kept up until its end ----
    // ---- 5.10.2: a "normal guy" life preset vs Don (?who=normal; Don is the default). Routine, commute, exclusive work and post-work energy are all dials. ----
    mdWhoQuery(name) {
      try { return (new URLSearchParams(location.search).get(name) || '').toLowerCase(); } catch (e) { return ''; }
    }
    mdCompareOn() {
      if (this.mdStoryOn && this.mdStoryOn()) return false;   // Dean is left alone (a later flag can opt him in)
      const v = this.mdWhoQuery((WHO && WHO.compareFlag) || 'compare');
      return v === '1' || v === 'true' || v === 'on';
    }
    mdWhoId() {
      if (this.mdStoryOn && this.mdStoryOn()) return (WHO && WHO.defaultId) || 'don';
      if (this.mdWhoForce === 'normal' || this.mdWhoForce === 'don') return this.mdWhoForce;
      const v = this.mdWhoQuery((WHO && WHO.flag) || 'who');
      if (v === 'normal' || v === 'guy' || v === 'person') return 'normal';
      if (v === 'don' || v === 'default') return 'don';
      return (WHO && WHO.defaultId) || 'don';
    }
    mdWhoDef() {
      const id = this.mdWhoId(), W = WHO || {};
      return (id === 'normal' ? W.normal : W.don) || W.don || {};
    }
    mdWhoRulesOn() { return this.mdWhoId() === 'normal' && !(this.mdStoryOn && this.mdStoryOn()); }
    mdWhoAuto() { return !!(this.mdCompareOn() && this.mdCompare && this.mdCompare.phase && this.mdCompare.phase !== 'card'); }
    mdWhoWorkItem() { return ((this.today && this.today.items) || []).find((i) => i.pay === 'work' && !i.mdWhoRoutine && !i.mdWhoCommute) || null; }
    mdWhoInLunch() {
      const d = this.mdWhoDef(), t = this.today; if (!d || d.lunchStartMin == null || !t) return false;
      const a = d.lunchStartMin, b = a + Math.max(0, d.lunchMins || 0);
      return t.clock >= a && t.clock < b;
    }
    mdWhoInCommute() {
      const it = ((this.today && this.today.items) || []).find((i) => i.mdWhoCommute);
      const t = this.today; return !!(it && t && t.clock >= it.start && t.clock < it.end);
    }
    mdWhoInWorkExclusive() {
      const d = this.mdWhoDef(); if (!d || !d.workExclusive) return false;
      if (this.mdWhoInLunch()) return false;
      const w = this.mdWhoWorkItem(), t = this.today;
      return !!(w && t && t.clock >= w.start && t.clock < w.end);
    }
    mdWhoCurrentRoutine() {
      const items = ((this.today && this.today.items) || []).filter((i) => i.mdWhoRoutine).sort((a, b) => (a.mdWhoStep || 0) - (b.mdWhoStep || 0));
      const t = this.today;
      // 5.10.7: lock uses the scheduled window, not whether the balloon is still up, so vertical and scroller compare share the same free-time math
      if (t) {
        const now = items.find((i) => t.clock >= i.start - 0.05 && t.clock < i.end);
        if (now) return now;
      }
      return items.find((i) => i.state === 'waiting' || i.state === 'up') || null;
    }
    mdWhoLocked() {   // true when the normal guy cannot tend other life balloons
      if (!this.mdWhoRulesOn()) return false;
      if (this.mdWhoInCommute()) return true;
      if (this.mdWhoInWorkExclusive()) return true;
      const d = this.mdWhoDef(), cur = this.mdWhoCurrentRoutine(), t = this.today;
      if (d.serialMorning && cur && t && t.clock >= cur.start - 0.05) return true;
      return false;
    }
    mdWhoBlocked(it) {
      if (!it || !this.mdWhoRulesOn()) return false;
      if (it.mdWhoCommute) return true;   // the commute balloon itself is dead time
      if (this.mdWhoInCommute()) return true;
      if (this.mdWhoInWorkExclusive() && it.pay !== 'work') return true;
      const d = this.mdWhoDef(), cur = this.mdWhoCurrentRoutine(), t = this.today;
      if (d.serialMorning && cur && t && t.clock >= cur.start - 0.05 && it !== cur) return true;
      return false;
    }
    mdWhoBegin() {   // start (or restart) a day under the current preset
      this.mdWhoFreeMins = 0; this.mdWhoHomeApplied = false; this.mdWhoAim = { path: 'b' };
      if (!this.mdWhoRulesOn()) return;
      const t = this.today, d = this.mdWhoDef(); if (!t) return;
      const rows = Array.isArray(d.routine) ? d.routine : [];
      let t0 = d.routineStartMin != null ? d.routineStartMin : 6 * 60;
      const made = [];
      rows.forEach((row, i) => {
        const mins = Math.max(1, Number(row.mins) || 10);
        const it = this.mdWhoMakeItem({
          id: row.id, short: row.short || row.id, title: row.short || row.id, color: row.color || '#7d9a6a',
          start: t0, end: t0 + mins, mdWhoRoutine: true, mdWhoStep: i, oneHit: true
        });
        t0 += mins; made.push(it);
      });
      const cMins = Math.max(0, Number(d.commuteMins) || 0);
      if (cMins > 0) {
        made.push(this.mdWhoMakeItem({
          id: 'commute', short: d.commuteShort || 'Commute', title: d.commuteShort || 'Commute',
          color: d.commuteColor || '#4a4d4a', start: t0, end: t0 + cMins, mdWhoCommute: true, oneHit: false
        }));
      }
      if (!made.length) return;
      const base = t.items.length;
      made.forEach((it, i) => { it.idx = base + i; it.n = it.idx; it.state = 'waiting'; t.items.push(it); });
    }
    mdWhoSimplify() {   // 5.10.3: compare autoplay uses Path B's plain keep-up (fixed hit windows, no exclusive lock or Lights rise) so Don can keep the required balloons. Pay is kept so the Normal guy's work rule still sees Work. Misses still come from the who locks, not from a faster fall.
      if (!(this.mdCompareOn && this.mdCompareOn()) || !this.today) return;
      const W = WHO || {}, F = FAKE_DAY || {};
      const T = (W.hitSecs != null ? W.hitSecs : F.hitSecs) || 3;
      const lateT = (W.hitSecsLate != null ? W.hitSecsLate : T + 0.3);
      const lo = WALL + 36, hi = WIDTH - WALL - 36;
      const goods = this.mdWhoCalendarItems ? this.mdWhoCalendarItems() : ((this.today.items || []).filter((i) => !i.mdFake && !i.mdWhoRoutine && !i.mdWhoCommute));
      const late = goods.slice(-2);
      if (late[0]) late[0].mdPathX = lo;
      if (late[1]) late[1].mdPathX = hi;
      for (const it of (this.today.items || [])) {
        if (it.mdWhoCommute) continue;
        it.exclusive = false; it.rivals = []; it.together = []; it.commitMins = null; it.lockMins = null; it.slowFall = false;
        it.cost = null; it.lunch = null; it.taps = null; it.tapsFinish = false; it.tapsRule = null;
        it.pausesWork = false; it.meeting = false; it.legs = null; it.lockException = false; it.flexible = true; it.movable = true;
        it.isTv = false; it.tv = false; it.oneHit = false; it.hitFixed = true; it.hitSecs = T; it.focus = 'partial'; it.anchor = false;
      }
      if (late[0]) late[0].hitSecs = lateT;
      if (late[1]) late[1].hitSecs = lateT;
    }
    mdWhoMakeItem(spec) {
      const start = spec.start, end = spec.end;
      return {
        title: spec.title, short: spec.short, start, end, allDay: false, color: spec.color || '#7d9a6a',
        pay: null, category: 'task', oneHit: spec.oneHit !== false, flexible: true, movable: true,
        meeting: false, pausesWork: false, legs: null, lockException: false, optional: false,
        mdWhoRoutine: !!spec.mdWhoRoutine, mdWhoCommute: !!spec.mdWhoCommute, mdWhoStep: spec.mdWhoStep,
        mdWhoId: spec.id, focus: 'partial', hitSecs: 3, taps: 1, tapsFinish: false, tapCount: 0,
        hours: 12, state: 'waiting', isTv: false
      };
    }
    mdWhoStep(time, dt) {
      const t = this.today; if (!t) return;
      if (!t.over && (this.mdWhoRulesOn() || this.mdCompareOn())) {
        if (!this.mdWhoLocked()) this.mdWhoFreeMins = (this.mdWhoFreeMins || 0) + (dt || 0) * (this.mdDaySpeed() || 4);
        this.mdWhoHomeEnergy();
      }
    }
    mdWhoHomeEnergy() {
      if (!this.mdWhoRulesOn() || this.mdWhoHomeApplied) return;
      const d = this.mdWhoDef(); if (d.homeEnergy == null) return;
      const w = this.mdWhoWorkItem(), t = this.today;
      if (!(w && t && t.clock >= w.end)) return;
      this.energy = Math.max(0, Math.min(100, Number(d.homeEnergy)));
      this.mdWhoHomeApplied = true;
    }
    mdWhoCalendarItems() {
      return ((this.today && this.today.items) || []).filter((i) => !i.mdWhoRoutine && !i.mdWhoCommute && !i.mdFake);
    }
    mdWhoSnapshot() {
      const goods = this.mdWhoCalendarItems();
      const won = goods.filter((i) => i.state === 'won').length;
      return {
        id: this.mdWhoId(), caption: this.mdWhoId() === 'normal' ? ((WHO && WHO.captionNormal) || 'Normal guy') : ((WHO && WHO.captionDon) || 'Don'),
        won, total: goods.length, freeMins: Math.max(0, Math.round(this.mdWhoFreeMins || 0))
      };
    }
    mdWhoCompareTick(time) {
      const t = this.today, c = this.mdCompare; if (!t || !c || c.phase === 'card') { if (c && c.phase === 'card') this.mdWhoCardDraw(); return; }
      if (!t.over) return;
      if (!t.summary) t.summary = { compare: true, objs: [] };   // no score panel between the two runs, or over the end card
      const hold = Math.max(0.4, (WHO && WHO.holdSecs) || 1.8) * 1000;
      if (c.snappedPhase !== c.phase) {
        c.results = c.results || [];
        c.results.push(this.mdWhoSnapshot());
        c.snappedPhase = c.phase;
        c.holdUntil = (time || 0) + hold;
        return;
      }
      if ((time || 0) < (c.holdUntil || 0)) return;
      if (c.phase === 'normal') {
        c.phase = 'don'; c.holdUntil = 0; this.mdWhoForce = 'don';
        c.needStart = true;   // restart on the next frame, not inside mdTodayStep
        return;
      }
      if (c.phase === 'don') { c.phase = 'card'; this.mdWhoCardDraw(); }
    }
    mdWhoFmtFree(mins) {
      const m = Math.max(0, Math.round(mins || 0)), h = Math.floor(m / 60), r = m % 60;
      if (h <= 0) return `${r}m`;
      return r ? `${h}h ${r}m` : `${h}h`;
    }
    mdWhoCardClear() {
      if (this.mdWhoCardG) { this.mdWhoCardG.destroy(); this.mdWhoCardG = null; }
      if (this.mdWhoCardText) { this.mdWhoCardText.destroy(); this.mdWhoCardText = null; }
    }
    mdWhoCardDraw() {
      const c = this.mdCompare, rows = (c && c.results) || [];
      if (!this.mdWhoCardG) {
        this.mdWhoCardG = this.add.graphics().setDepth(16);
        this.mdWhoCardG.mdKeep = true; this.mdWhoCardG.mdWhoCard = true;
        try { if (this.mdWhoCardG.setScrollFactor) this.mdWhoCardG.setScrollFactor(0); } catch (e) { /* pin */ }
      }
      if (!this.mdWhoCardText) {
        this.mdWhoCardText = this.add.text(WIDTH / 2, HEIGHT * 0.28, '', {
          fontFamily: 'system-ui, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#eceae4',
          stroke: '#0f1210', strokeThickness: 4, align: 'center'
        }).setOrigin(0.5, 0).setDepth(16.1);
        this.mdWhoCardText.mdKeep = true; this.mdWhoCardText.mdWhoCard = true;
        try { if (this.mdWhoCardText.setScrollFactor) this.mdWhoCardText.setScrollFactor(0); } catch (e2) { /* pin */ }
      }
      const a = rows[0], b = rows[1] || rows[0];
      const line = (r) => r ? `${r.caption}\n${r.won} of ${r.total}\nfree ${this.mdWhoFmtFree(r.freeMins)}` : '';
      const body = [line(a), line(b)].filter(Boolean).join('\n\n');
      this.mdWhoCardText.setText(body);
      this.mdWhoCardText.setVisible(true);
      const g = this.mdWhoCardG; g.clear();
      const w = 260, h = Math.max(160, 44 + this.mdWhoCardText.height + 16);
      const x = (WIDTH - w) / 2, y = HEIGHT * 0.24;
      g.fillStyle(0x141714, 0.88).fillRoundedRect(x, y, w, h, 10);
      g.lineStyle(2, 0xeceae4, 0.7).strokeRoundedRect(x, y, w, h, 10);
    }
    mdWhoSteer(time, delta) {   // 5.10.3: same Path B keep-up (wall pairs, leave-now, hops) so Don can go 15/15; blocked balloons stay skipped
      const t = this.today; if (!t || t.over) return;
      const bag = this.mdWhoAim || (this.mdWhoAim = { path: 'b' });
      bag.path = 'b';
      this.mdGoodSteer(time, delta, bag);
    }
    mdWhoState() {
      const d = this.mdWhoDef(), t = this.today, routine = ((t && t.items) || []).filter((i) => i.mdWhoRoutine);
      const commute = ((t && t.items) || []).find((i) => i.mdWhoCommute);
      const cur = this.mdWhoCurrentRoutine();
      return {
        id: this.mdWhoId(), rules: this.mdWhoRulesOn(), compare: this.mdCompareOn(), phase: this.mdCompare && this.mdCompare.phase, auto: this.mdWhoAuto(),
        caption: this.mdPathCaptionStr ? this.mdPathCaptionStr() : '',
        serial: !!d.serialMorning, exclusive: !!d.workExclusive, lunch: this.mdWhoInLunch(), commute: this.mdWhoInCommute(),
        workEx: this.mdWhoInWorkExclusive(), locked: this.mdWhoLocked(), homeApplied: !!this.mdWhoHomeApplied, energy: this.energy,
        freeMins: Math.round(this.mdWhoFreeMins || 0), homeEnergy: d.homeEnergy, commuteMins: d.commuteMins,
        routine: routine.map((i) => ({ id: i.mdWhoId, short: i.short, start: i.start, end: i.end, state: i.state, step: i.mdWhoStep })),
        commuteItem: commute ? { start: commute.start, end: commute.end, state: commute.state } : null,
        current: cur && cur.mdWhoId, results: (this.mdCompare && this.mdCompare.results) || [], card: !!(this.mdCompare && this.mdCompare.phase === 'card')
      };
    }

        mdTodayLoad(which, how) {
      if (this.mdStoryOn() && this.mdStoryGet().ai) {   // 5.8.9: Dean plays his own day of random balloons (no calendar, no network)
        this.mdTodayMsg = ''; this.mdTodayStart(this.mdDeanDay()); this.mdTodaySet(this.today.wake);   // 5.8.12: always start at wake so Act 1 plays (the calendar auto-start that skipped to the first balloon is left alone in Normal)
        return Promise.resolve();
      }
      this.mdTodayMsg = 'Loading\u2026';
      return fetchToday(which).then((d) => {
        this.mdTodayMsg = ''; this.mdLastTodayData = d;
        if (this.mdCompareOn && this.mdCompareOn() && !this.mdCompare) {
          this.mdCompare = { phase: 'normal', results: [], holdUntil: 0 };
          this.mdWhoForce = 'normal';
        }
        this.mdTodayStart(d);
        if (this.mdCompareOn && this.mdCompareOn()) this.mdTodaySet(this.today.wake);   // 5.10.2: the compare demo plays both presets from wake
        else if (this.mdFakesAuto()) this.mdTodaySet(this.today.wake);   // 5.9.1: the path demo plays the whole seeded day from wake
        else if (how === 'auto') {   // skip the empty pre-dawn wait so a balloon is already falling when he opens the page; the Load button still starts at wake
          const first = (this.today.items || []).find((i) => !i.allDay);
          if (first) this.mdTodaySet(first.start + 0.2);
          if (this.mdDressRetarget) this.mdDressRetarget();   // 5.10.1: early clothes would already have been missed
        }
      }).catch((e) => { this.mdTodayMsg = 'Could not load the day'; for (const fn of listeners) fn(this); });
    }
    mdTodayStart(data) {
      if (this.mdMode === 'today') this.mdTodayStop(false);
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = [];
      const day = buildToday(data);
      this.mdLockedTo = null;
      this.mdSplatReset();   // 5.8.7
      if (this.mdPilot) this.mdPilot.destroy();
      this.mdMode = 'today';
      this.today = { ...day, ...(this.mdRealUnlocks = { tvs: getTvs(), speedMul: getSpeedMul(), cat: getCat() && !(data && data.board) ? { saves: 0 } : null, phone: getPhone(), earbuds: getEarbuds() && !(data && data.board) ? { pings: 0, cap: getBeatsOn() ? EARBUDS.pingsPerDayBeats : EARBUDS.pingsPerDay } : null, spark: getSpark() }), board: (data && data.board) || null, clock: day.wake, over: false, leavers: [], wonOrder: [], summary: null };
      this.mdApplyUnlockView();   // 5.8.7: in the Dean skin the unlocks do not count (the saved state is untouched)
      this.dayCents = 0; this.earnedCents = 0; this.spentCents = 0; this.dockedCents = 0; this.helperCents = 0; this.moneyShown = 0; this.saraSmiles = 0; this.stress = 0; try { setGlasses(false); } catch (e) { /* draw only */ } if (!(data && data.board === 'spark')) { this.mdGearWorn = {}; this.mdGearOwned = {}; } this.mdMoneyText();
      const mk = (size, color, weight) => this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: size, color, fontStyle: weight || 'normal' });
      this.mdClockText = mk('19px', '#eceae4', 'bold').setOrigin(0.5, 0).setPosition(WIDTH / 2, 8).setDepth(9);
      this.mdSumText = mk('11px', '#9a9e98').setOrigin(0.5, 0).setPosition(WIDTH / 2, 32).setDepth(9);
      this.mdMarker = this.add.graphics().setDepth(1.7);
      this.mdTray = this.add.graphics().setDepth(3);
      this.mdTrayText = mk('10px', '#9a9e98').setOrigin(0.5, 0.5).setPosition(WIDTH / 2, FLOOR_Y + 16).setDepth(3);
      this.mdLegend = day.items.map((it, i) => mk('10px', lighten(it.color)).setOrigin(1, 0).setPosition(WIDTH - WALL - 6, 76 + i * 12).setDepth(1.4));
      if (this.mdAwakeText) this.mdAwakeText.setVisible(false);
      this.mdScaleGfx.setVisible(false); this.mdDrawScale2();
      this.syncAlias(); this.applyUi(); this.mdTodayUi();
      Rec.event(this.time.now, 'myday-today', { events: day.items.length, wake: day.wake, end: day.end });
      this.mdPilot = new AutoPilot(this, { drive: !!this.mdAutoOn });   // the run log always records; it only steers in autoplay
      if (this.mdMorningPickJob) this.mdMorningPickJob();   // 5.10.4: snapshot Spark vs ref from the calendar before Path B clears pay
      if (this.mdFakesOn()) { this.mdFakes = null; this.mdFakesInit(); }   // 5.9.0: mix look-alike fakes into this Today list (after the legend is built from the real events)
      if (this.mdWhoBegin) this.mdWhoBegin();   // 5.10.2: after fakes, so look-alikes are not copied from the routine
      if (this.mdWhoSimplify) this.mdWhoSimplify();   // 5.10.3: Path B keep-up physics on a compare run only
      this.mdLunchUiInit(); this.mdHatChipSync(); this.mdStarChipSync(); this.mdTvIconSync(); this.mdCatInit();
      this.mdPodsSync(); this.mdPodsPlace();   // 5.9.3: already-owned first, so a drop is only planned when he does not yet have them
      this.mdGearApply(); this.mdGearPlace(); this.mdDressBegin();   // 5.9.5 / 5.9.8: keep a hat (and clothes) onto Spark; a new calendar day gets a fresh drop; wardrobe starts in briefs when the flag is on
      this.mdStartBegin();   // 5.9.9: starting balance from the preset, a carry save, or a query override (?carry=1 / ?money=)
      if (this.mdStoreRestore) this.mdStoreRestore();   // 5.10.8: owned store items come back with ?carry=1
      if (this.mdLawBegin) this.mdLawBegin();   // 5.10.7: before scroll begin so track items can be parked
      if (this.mdScrollOn && this.mdScrollOn() && this.mdScrollBegin) this.mdScrollBegin();   // 5.10.0: re-seat the track after a Today restart (Path A→B, etc.)
      for (const fn of listeners) fn(this);
    }
    mdDrawScale2() {   // the scale again without the "awake" dashes (the 16 h line means something else in Today)
      if (this.mdScaleGfx2) this.mdScaleGfx2.destroy();
      const g = this.add.graphics().setDepth(1.5), axisX = 16;
      g.lineStyle(1, 0x8a8f88, 0.45).lineBetween(axisX, hourY(24), axisX, FLOOR_Y);
      for (let h = 0; h <= 24; h += 2) g.lineStyle(1, 0x8a8f88, 0.55).lineBetween(axisX, hourY(h), axisX + 6, hourY(h));
      this.mdScaleGfx2 = g;
    }
    // ---- 5.7.20 money: HUD counter, coin burst, wallet ----
    mdMoneyInit() {
      this.wallet = loadWallet(); this.dayCents = 0; this.earnedCents = 0; this.spentCents = 0; this.dockedCents = 0; this.helperCents = 0; this.moneyShown = 0; this.moneyHoldUntil = 0;
      const mk = (size, color, weight) => this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: size, color, fontStyle: weight || 'normal', stroke: '#0f1210', strokeThickness: 3 });
      this.moneyText = mk('16px', '#f2c94c', 'bold').setOrigin(0.5, 0.5).setPosition(WIDTH / 2, 55).setDepth(9);   // centered under the clock and the won/lost line: clear of the "N up" count and the legend
      this.walletText = mk('10px', '#9a9e98').setOrigin(0.5, 0.5).setPosition(WIDTH / 2, 68).setDepth(9);
      this.mdMoneyText();
    }
    mdMoneyText() {
      if (!this.moneyText) return;
      const a = fmtMoney(Math.round(this.moneyShown || 0)), b = `wallet ${fmtMoney(this.wallet ? this.wallet.cents : 0)}`;
      if (this.moneyText.text !== a) this.moneyText.setText(a);
      if (this.walletText.text !== b) this.walletText.setText(b);
    }
    mdMoneyFrame() {   // the counter eases up to the day's pay once the coins have flown in
      if (!this.moneyText) return;
      const now = this.time.now, dt = Math.min(0.1, Math.max(0, (now - (this.moneyLastT || now)) / 1000)); this.moneyLastT = now;
      if (now >= (this.moneyHoldUntil || 0)) {
        const to = this.dayCents || 0, d = to - (this.moneyShown || 0);
        this.moneyShown = Math.abs(d) < 1 ? to : this.moneyShown + d * (1 - Math.exp(-dt * 7)) + Math.sign(d) * Math.min(Math.abs(d), 40 * dt);   // time-based ease, so a slow phone counts up at the same speed
      }
      this.mdMoneyText();
    }
    moneyState() { const st = this.mdStartState ? this.mdStartState() : null; return { dayCents: this.dayCents || 0, earnedCents: this.earnedCents || 0, spentCents: this.spentCents || 0, dockedCents: this.dockedCents || 0, helperCents: this.helperCents || 0, walletCents: this.wallet ? this.wallet.cents : 0, shownCents: Math.round(this.moneyShown || 0), text: this.moneyText ? this.moneyText.text : '', walletText: this.walletText ? this.walletText.text : '', stress: this.stress || 0, glasses: !!getGlasses(), start: st }; }
    // ---- 5.9.9 starting balance (?carry=1, plus ?money= / ?stress= / ?energy= overrides). Off = the usual zeros, pixel-identical.
    mdCarryOn() {
      const flag = (START && START.flag) || 'carry';
      try { const v = (new URLSearchParams(location.search).get(flag) || '').toLowerCase(); return v === '1' || v === 'true' || v === 'on'; } catch (e) { return false; }
    }
    mdStartParam(name) {
      if (!name) return null;
      try {
        const q = new URLSearchParams(location.search);
        if (!q.has(name)) return null;
        const raw = String(q.get(name) || '').trim();
        if (raw === '' || !/^-?\d+(\.\d+)?$/.test(raw)) return null;
        return Number(raw);
      } catch (e) { return null; }
    }
    mdStartOn() {   // the start line and the preset/override apply when carry is on or a query override is present
      if (this.mdCarryOn()) return true;
      const S = START || {};
      return this.mdStartParam(S.moneyParam || 'money') != null || this.mdStartParam(S.stressParam || 'stress') != null || this.mdStartParam(S.energyParam || 'energy') != null;
    }
    mdStartPreset() {
      const S = START || {}, dean = !!(this.mdSkinOn && this.mdSkinOn() && this.mdSkinName === 'dean');
      const src = (dean && S.dean) ? S.dean : S;
      return {
        moneyCents: Math.round(Number(src.moneyCents != null ? src.moneyCents : 0) || 0),
        stress: Math.max(0, Math.round(Number(src.stress != null ? src.stress : 0) || 0)),
        energy: Math.max(0, Math.min(100, Math.round(Number(src.energy != null ? src.energy : 100) || 0))),
        kind: dean ? 'dean' : 'don'
      };
    }
    mdStartResolve() {   // query override wins, then a carried end-of-day save, then the preset
      const S = START || {}, pre = this.mdStartPreset();
      let source = 'preset', money = pre.moneyCents, stress = pre.stress, energy = pre.energy, carried = false;
      let owned = null, worn = null, glasses = false, pods = false, boost = 0;
      if (this.mdCarryOn()) {
        const last = (loadCarry() || {}).last;
        if (last) {
          money = last.moneyCents; stress = last.stress; energy = last.energy; source = 'carry'; carried = true;
          if (last.owned) owned = last.owned;   // 5.10.8: store items travel with the carry save
          if (last.worn) worn = last.worn;
          glasses = !!last.glasses; pods = !!last.pods; boost = last.boost || 0;
        }
      }
      const mo = this.mdStartParam(S.moneyParam || 'money');
      const so = this.mdStartParam(S.stressParam || 'stress');
      const eo = this.mdStartParam(S.energyParam || 'energy');
      if (mo != null) { money = Math.round(mo * 100); source = 'query'; }   // ?money= is in dollars
      if (so != null) { stress = Math.max(0, Math.round(so)); source = 'query'; }
      if (eo != null) { energy = Math.max(0, Math.min(100, Math.round(eo))); source = 'query'; }
      return { moneyCents: money, stress, energy, source, carried, preset: pre.kind, owned, worn, glasses, pods, boost };
    }
    mdStartLineStr() {
      const s = this.mdStartBal; if (!s) return '';
      const now = this.dayCents || 0;
      if (this.today && this.today.over) {
        const d = now - s.moneyCents;
        const ch = d > 0 ? `up ${fmtMoney(d)}` : d < 0 ? `down ${fmtMoney(-d)}` : 'even';
        return `Started ${fmtMoney(s.moneyCents)}  \u00b7  now ${fmtMoney(now)}  \u00b7  ${ch}`;
      }
      let line = `Start ${fmtMoney(s.moneyCents)}`;
      if ((s.energy != null && s.energy !== 100) || (s.stress || 0) > 0) {
        if (s.energy != null && s.energy !== 100) line += `  \u00b7  energy ${Math.round(s.energy)}`;
        if ((s.stress || 0) > 0) line += `  \u00b7  stress ${Math.round(s.stress)}`;
      }
      return line;
    }
    mdStartLineDraw() {
      if (!this.mdStartOn() || !this.mdStartBal) {
        if (this.mdStartText) { this.mdStartText.destroy(); this.mdStartText = null; }
        return;
      }
      const str = this.mdStartLineStr();
      if (!this.mdStartText) {
        this.mdStartText = this.add.text(WIDTH / 2, 80, str, { fontFamily: 'system-ui, sans-serif', fontSize: '11px', color: '#c9d1c9' }).setOrigin(0.5, 0).setDepth(9);
        try { if (this.mdScrollOn && this.mdScrollOn() && this.mdStartText.setScrollFactor) this.mdStartText.setScrollFactor(0); } catch (e) { /* pin if the scroller is on */ }
      } else if (this.mdStartText.text !== str) this.mdStartText.setText(str);
    }
    mdStartBegin() {   // calendar Today only (Spark keeps its own start). Off = leave the zeros alone.
      this.mdStartBal = null;
      if (this.mdStartText) { this.mdStartText.destroy(); this.mdStartText = null; }
      if (!(this.mdStartOn && this.mdStartOn())) return;
      if (this.today && this.today.board) return;   // Spark / other boards stay as they are
      const r = this.mdStartResolve();
      this.mdStartBal = r;
      this.dayCents = r.moneyCents;
      this.moneyShown = r.moneyCents;
      this.stress = r.stress;
      if (this.energy != null) this.energy = r.energy;
      this.mdMoneyText && this.mdMoneyText();
      this.mdStartLineDraw();
    }
    mdStartState() {
      const s = this.mdStartBal;
      const line = this.mdStartText ? this.mdStartText.text : (s ? this.mdStartLineStr() : '');
      const now = this.dayCents || 0;
      return {
        on: !!(this.mdStartOn && this.mdStartOn()),
        carry: !!(this.mdCarryOn && this.mdCarryOn()),
        board: this.today && this.today.board || null,
        source: s ? s.source : null,
        preset: s ? s.preset : null,
        carried: !!(s && s.carried),
        moneyCents: s ? s.moneyCents : 0,
        stress: s ? s.stress : 0,
        energy: s ? s.energy : null,
        nowCents: now,
        delta: s ? now - s.moneyCents : 0,
        line,
        energyNow: this.energy,
        stressNow: this.stress || 0
      };
    }
    mdStartSave(noSave) {   // end of a calendar day: write the ending balances for the next day's start
      if (!(this.mdCarryOn && this.mdCarryOn())) return { saved: false, skipped: true };
      if (this.today && this.today.board) return { saved: false, skipped: true };
      const gear = (this.mdStoreCarryFields && this.mdStoreCarryFields()) || {};
      return saveCarry({ moneyCents: this.dayCents || 0, stress: this.stress || 0, energy: this.energy != null ? this.energy : 100, ...gear }, { write: !noSave, nowIso: new Date().toISOString(), date: (this.today && this.today.date) || '' });
    }
    mdAssignHelper(idx, helperId) {   // data only (no UI yet): that balloon's money goes to this helper instead of the player
      const it = this.today && this.today.items[idx]; if (!it) return false;
      it.helper = helperId ? String(helperId).slice(0, 24) : null; return true;
    }
    mdPayWin(it, pos) {
      if (this.mdSkinOn()) return;   // 5.8.11: Dean never banks pay, writes the wallet, or plays a coin burst (the story day has no pay anyway; this also covers the calendar debug path)
      const r = bankWin(this.wallet, it, (this.today && this.today.date) || 'day', new Date().toISOString());
      if (!r || r.cents <= 0) return;
      it.paid = r.cents; it.paidTo = r.who; it.dockedCents = r.docked || 0; it.lunchCents = r.lunch || 0; this.dockedCents += r.docked || 0;
      this.dayCents += r.playerCents; this.earnedCents += r.playerCents; this.helperCents += r.cents - r.playerCents;
      this.moneyHoldUntil = this.time.now + 750;
      Rec.event(this.time.now, 'myday-pay', { title: it.title, cents: r.cents, to: r.who });
      this.mdCoinBurst(pos.x, pos.y, r.cents);
      this.mdMoneyText();
    }
    mdChargeCost(it, pos) {   // the first catch of a costing balloon (Lights) takes its price out of the wallet; the coins fly out of the counter to the balloon
      if (this.mdSkinOn()) return;   // 5.8.11: Dean does not spend from the wallet either
      if (!it || it.spent || !this.wallet) return;
      const r = spendCost(this.wallet, it, (this.today && this.today.date) || '', new Date().toISOString());
      if (!r) return;
      it.spent = r.cents;
      this.dayCents -= r.cents; this.spentCents += r.cents;
      this.moneyHoldUntil = this.time.now + 750;
      Rec.event(this.time.now, 'myday-cost', { title: it.title, cents: r.cents, weekday: r.weekday, wallet: r.wallet });
      this.mdCoinOut(pos.x, pos.y, r.cents);
      this.mdMoneyText();
    }
    mdCoinOut(x, y, c) {   // coin-out: coins leave the money counter and fly to the balloon, a red -$ rises from the counter
      const n = Math.max(5, Math.min(12, Math.round(5 + c / 400))), sx = WIDTH / 2, sy = 55;
      for (let i = 0; i < n; i++) {
        const coin = this.add.circle(sx, sy, 6.5, 0xf2c94c).setStrokeStyle(2, 0xa67c00).setDepth(9.5);
        this.tweens.add({ targets: coin, x: x + ((i % 3) - 1) * 14, y: y + (Math.floor(i / 3) % 2) * 10, scale: 0.7, alpha: 0.2, duration: 620, delay: i * 40, ease: 'Cubic.In', onComplete: () => coin.destroy() });
      }
      const amt = this.add.text(sx, 84, `-${fmtMoney(c)}`, { fontFamily: 'system-ui, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#ff7b72', stroke: '#1a1d1a', strokeThickness: 4 }).setOrigin(0.5).setDepth(10);
      this.tweens.add({ targets: amt, y: amt.y + 46, alpha: 0, duration: 1500, onComplete: () => amt.destroy() });
      if (this.moneyText) this.tweens.add({ targets: this.moneyText, scale: 1.3, duration: 120, delay: 700, yoyo: true });
    }
    mdCoinBurst(x, y, c) {
      const n = Math.max(6, Math.min(18, Math.round(6 + c / 700))), tx = WIDTH / 2, ty = 55, fill = 0xf2c94c, edge = 0xa67c00;
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * Math.PI * 1.7, dist = 44 + (i % 3) * 20;
        const coin = this.add.circle(x, y, 6.5, fill).setStrokeStyle(2, edge).setDepth(9.5);
        this.tweens.add({ targets: coin, x: x + Math.cos(ang) * dist, y: y + Math.sin(ang) * dist, duration: 260, ease: 'Cubic.Out',
          onComplete: () => this.tweens.add({ targets: coin, x: tx, y: ty, scale: 0.5, duration: 520, delay: i * 22, ease: 'Cubic.In', onComplete: () => coin.destroy() }) });
      }
      const amt = this.add.text(x, Math.max(100, y - 24), `+${fmtMoney(c)}`, { fontFamily: 'system-ui, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#7ee08a', stroke: '#1a1d1a', strokeThickness: 4 }).setOrigin(0.5).setDepth(9.6);
      this.tweens.add({ targets: amt, y: amt.y - 60, alpha: 0, duration: 1700, onComplete: () => amt.destroy() });
      if (this.moneyText) this.tweens.add({ targets: this.moneyText, scale: 1.3, duration: 120, delay: 800, yoyo: true });
    }
    // ---- 5.7.20 Spark: a multi-leg balloon. Each stop is a bounce timer; a hit completes the leg and sends it to the top until the next stop starts ----
    mdLegLabel(it) { const d = it.legsDone || 0, n = it.legs.length, nm = it.legNames || []; return it.order ? `${it.short}\n${d >= n ? 'delivered' : nm[d] || (d ? 'drop-off' : 'pickup')}` : `${it.short}\n${d}/${n}`; }   // 5.8.0: an order says pickup / drop-off; 5.8.2: its own tap names (Groceries: pickup, carry, drop-off)
    mdLegDeadline(it) { return it.legs[Math.min(it.legsDone || 0, it.legs.length - 1)].at; }
    mdLegHit(b, time) {
      const it = b.mdToday, n = it.legs.length;
      if ((it.legsDone || 0) >= n) return;
      it.legsDone = (it.legsDone || 0) + 1;
      b.mdLegWait = false; b.mdFalling = false; b.mdParked = false; b.pinned = false; b.mdLegDue = null;
      b.mdText = this.mdLegLabel(it);
      if (it.legsDone >= n && it.order) it.tapDone = true;   // 5.8.0: the last leg of an order wins it at once (mdTodayEnd pays it)
      if (it.legsDone >= n) {   // every stop is done: keep falling and bouncing (safe) until the window ends, then it is WON
        b.mdSafe = true; b.mdLegFall = false;
        this.mdSetFall(b, b.body ? b.body.center.y : 200, b.mdRise || 0);
      } else {
        b.mdSafe = false; b.mdLegFall = true;   // the next leg starts at the apex, with that leg's own duration (no ceiling wait)
      }
      const lt = this.add.text(b.body.center.x, Math.max(96, b.body.center.y - b.r - 10), it.order ? (it.legsDone >= n ? 'DELIVERED!' : (it.legNames && it.legNames[it.legsDone - 1] === 'carry' ? 'ON THE WAY!' : 'PICKED UP!')) : it.legsDone >= n ? 'LAST STOP!' : `stop ${it.legsDone}/${n}`, { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffb74d', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
      this.tweens.add({ targets: lt, y: lt.y - 36, alpha: 0, duration: 900, onComplete: () => lt.destroy() });
      Rec.event(time, 'myday-leg', { n: it.legsDone, of: n });
    }
    mdLegDur(it, done) {   // day minutes for one Spark leg (pickup→stop 1, or stop n→stop n+1)
      if (!it.legs || done >= it.legs.length) return 8;
      const a = done <= 0 ? (it.start || 0) : it.legs[done - 1].at;
      return Math.max(1, it.legs[done].at - a);
    }
    mdLegStep(b) {   // returns true while a Spark leg is falling; false while the bounce rise or a safe post-route fall runs. Never parks.
      const it = b.mdToday, t = this.today, n = it.legs.length;
      if ((it.legsDone || 0) >= n) return false;   // last stop is done: the normal safe fall / rebound takes over
      if (b.mdLegFall && !b.pinned) {
        if (b.body.velocity.y < 0) return false;   // still on the way up from the hit; start this leg's fall at the apex
        if (b.mdLegDue == null) b.mdLegDue = t.clock + this.mdLegDur(it, it.legsDone || 0);
        const left = Math.max(0.05, (b.mdLegDue - t.clock) / this.mdDaySpeed()), d = (FLOOR_Y - b.r) - b.body.center.y;
        b.body.setGravityY(0); b.body.setVelocityY(d > 0 ? Math.min(900, d / left) : 60);
        b.mdParked = false;
        return true;
      }
      return false;
    }
    mdTodayStop(restore = true) {
      this.mdSplatReset();   // 5.8.7
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = []; this.mdLockedTo = null;
      if (this.mdPilot) { this.mdPilot.destroy(); this.mdPilot = null; }
      const t = this.today;
      if (t) { for (const l of (t.leavers || [])) if (l && l.g) l.g.destroy(); if (t.summary) for (const o of (t.summary.objs || [])) if (o && o.destroy) o.destroy(); }
      if (this.mdTetherG) { this.mdTetherG.destroy(); this.mdTetherG = null; }
      this.mdLunchUiDestroy(); this.mdLunchArmed = false; this.mdHatChipDestroy(); this.mdStarChipDestroy(); this.mdUnlocksClose(); this.mdFromTomorrow = null; this.mdTvIconDestroy(); this.mdCatDestroy(); this.mdPingDestroy();
      if (this.mdFakesBtn) { this.mdFakesBtn.destroy(); this.mdFakesBtn = null; } if (this.mdFakesBtnG) { this.mdFakesBtnG.destroy(); this.mdFakesBtnG = null; } this.mdBoostsClear(); this.mdFakes = null;   // 5.9.0 / 5.9.2
      this.mdPodsClear(); this.mdPodsDrop = null; setPodsMul(1); stopDayMusic(); try { setGlasses(false); } catch (e) { /* draw only */ } this.mdGearClear(restore);
      if (this.mdStartText) { this.mdStartText.destroy(); this.mdStartText = null; } this.mdStartBal = null;
      if (this.mdPathCaption) { this.mdPathCaption.destroy(); this.mdPathCaption = null; }
      this.mdWhoCardClear && this.mdWhoCardClear();
      for (const o of [this.mdClockText, this.mdSumText, this.mdMarker, this.mdTray, this.mdTrayText, this.mdScaleGfx2, ...(this.mdLegend || [])]) if (o) o.destroy();
      this.mdClockText = this.mdSumText = this.mdMarker = this.mdTray = this.mdTrayText = this.mdScaleGfx2 = null; this.mdLegend = null; this.today = null; this.mdMode = 'free';
      if (this.mdAwakeText) this.mdAwakeText.setVisible(true);
      this.mdScaleGfx.setVisible(true);
      if (restore) { this.makeBalloons(); this.applyUi(); for (const fn of listeners) fn(this); }
    }
    mdTodayScoreItems() {   // 5.10.3: the same required balloons as Don (no routine, no commute, no fakes)
      return ((this.today && this.today.items) || []).filter((i) => !i.mdFake && !i.mdWhoRoutine && !i.mdWhoCommute);
    }
    mdTodayCounts() {
      const it = this.mdTodayScoreItems ? this.mdTodayScoreItems() : (this.today ? this.today.items : []);
      const n = (st) => it.filter((x) => x.state === st).length;
      return { won: n('won'), lost: n('lost'), gone: n('gone'), up: n('up'), waiting: n('waiting'), total: it.length };
    }
    mdTodayDrop(it) {
      const kind = { id: `td${it.idx}`, label: it.short, color: it.color, fallTime: 60, rise: 500 };
      const x = this.mdTodayX(it);
      const r = this.earlyRadius();
      const y = it.slowFall ? MYDAY_CEIL_Y + r : 52;   // 5.7.17 Lights: starts at the ceiling and drifts down for the whole event
      const b = this.makeOneBalloon(kind, x, y);
      b.phys = { ...b.phys, riseG: bounceGOf(it) }; b.mdPhys0 = b.phys;
      b.mdItem = `t${it.idx}`; b.mdToday = it; b.mdHours = it.hours; b.board1 = true;
      b.mdSlowFall = !!it.slowFall; b.mdFalling = !it.slowFall; b.mdDropV = it.slowFall ? 0 : (it.rivals && it.rivals.length ? EXCL_DROP_V : DROP_V) * podsMul;
      b.mdText = it.short; b.mdName = it.short;
      if (it.legs) {   // 5.7.20 Spark: the first leg runs from pickup to stop 1; he falls so that he reaches the floor exactly at that stop
        if (it.putBack) it.legsDone = it.legs.filter((l) => l.at <= this.today.clock).length;
        b.mdLegFall = true; b.mdLegWait = false; b.mdFalling = true; b.mdDropV = 0; b.mdLegDue = this.today.clock + this.mdLegDur(it, it.legsDone || 0); b.mdParked = false; b.mdText = this.mdLegLabel(it);
      }
      this.balloons.push(b); this.syncAlias();
      it.state = 'up';
      return b;
    }
    // 5.7.16/5.7.17 placement. Exclusive types (ref games, Lights, and the like) always drop on a side wall, never in the middle next to compatible balloons.
    // Overlapping events that can be done together drop close (one easy reach); the rest spread out as before.
    mdWalkSpeed() { const s = getSettings(); return (s.runSpeed || 280) * (s.walkMul || 0.45); }   // default 126 px/s
    // 5.7.35 Running shoes: the day's walking / run speed multiplier is fixed at day start (today.speedMul). Placement (mdWalkSpeed above) keeps the base speed so layouts do not change.
    mdSpeedMul() { return (this.today && this.today.speedMul) || getSpeedMul(); }
    mdWalkSpeedNow() { return this.mdWalkSpeed() * this.mdSpeedMul(); }
    requestSideHop(dir, info = {}) {
      if (this.mdFakesAuto() || (this.mdWhoAuto && this.mdWhoAuto())) { if (info && (info.source === 'fakes' || info.source === 'who' || info.source === 'scroll-auto')) return super.requestSideHop(dir, info); return; }   // 5.10.6: scroller autoplay may hop for high extras
      if (this.mdStoryOn() && this.mdStoryGet().ai) return; return super.requestSideHop(dir, info);
    }   // 5.8.9: no player hops in Dean mode; 5.9.1: no player hops during the fakes autoplay demo
    guySpeed(s) { return super.guySpeed(s) * this.mdSpeedMul() * (this.mdSkinOn() ? (this.mdSkinHook('speed') || 1) : 1) * (this.mdStoryReal() ? this.mdStoryMul() : 1) * (this.mdFakesOn() ? this.mdFakesMul() : 1) * (this.mdDressMul ? this.mdDressMul() : 1) * (this.mdClothesWeightMul ? this.mdClothesWeightMul() : 1); }   // only walking / running: hops, taps, falls and locks do not use it. Dress delay and chain weight are dials.
    mdCompatReach(it) {
      const T = hitFallSecs(it), d = this.mdWalkSpeed() * MD_PLACE.reachFrac * T;
      return Math.min(MD_PLACE.maxCompat, Math.max(MD_PLACE.minCompat, d));
    }
    mdTodayX(it) {
      const t = this.today, C = MD_PLACE.centerX, lo = MD_PLACE.wallLo, hi = MD_PLACE.wallHi;
      if (this.mdFakesOn() && it && it.mdPathX != null) return it.mdPathX;   // 5.9.0: seeded drop x, already picked so he can reach it
      if (this.mdStoryReal() && this.mdStoryAct() >= 5) { const S = SKIN_DEAN.story, rng = this.mdStoryRng(); return Math.min(hi, S.couchX + S.clearDx + 4 + rng() * 40); }   // act 5: on the couch every one falls right past his reach (5.10.10: seeded)
      if (this.mdStoryReal()) { const ups = (t.items || []).filter((o) => o !== it && o.state === 'up').map((o) => this.mdTodayBalloon(o)).filter((b) => b && b.body).map((b) => b.body.center.x), rng = this.mdStoryRng(); let x = lo; for (let k = 0; k < 6; k++) { x = lo + rng() * (hi - lo); if (ups.every((u) => Math.abs(u - x) > 56)) break; } return x; }   // 5.8.9: Dean's balloons fall at random x (not lanes), a little apart from the ones already up. 5.10.10: seeded, still a new x each drop
      if (it.short === 'Work') return C;   // (1) Work is always the center anchor
      const upOf = (pred) => (t.items || []).filter((o) => o !== it && o.state === 'up' && pred(o)).map((o) => this.mdTodayBalloon(o)).filter((b) => b && b.body).map((b) => b.body.center.x);
      const side = (o) => o.exclusive || !!(o.rivals && o.rivals.length);   // 5.7.22: a location rival goes to a wall like an exclusive one
      if (it.lockMins) {   // 5.7.26: Lights goes to the wall farthest from everything else in the air (a tie goes to the right wall)
        const others = upOf(() => true);
        if (!others.length) return it.idx % 2 ? lo : hi;
        const dist = (x) => Math.min(...others.map((p) => Math.abs(p - x)));
        return dist(lo) > dist(hi) + 0.5 ? lo : hi;
      }
      if (side(it)) {   // (3) mutually exclusive balloons go to the far side walls; two that overlap get opposite walls
        const xs = upOf(side), full = !!(it.exclusive || it.focus === 'full');
        const sub = /\b(?:field|court|rink|pitch)\s*#?\s*(\d+)/i.exec(`${it.loc || ''} ${it.title || ''}`);
        const pref = sub ? (Number(sub[1]) % 2 ? lo : hi) : null;   // 5.7.23: Field 1 on the left wall, Field 2 on the right, so two games at once read as a real choice (too far to keep both up)
        if (!xs.length) return pref != null ? pref : (it.idx % 2 ? hi : lo);
        if (!it.slowFall) {   // 5.7.22: two walls plus two inner spots; the spot farthest from every side balloon in the air (walls win a tie)
          const ref = full ? upOf((o) => side(o) && (o.exclusive || o.focus === 'full')) : xs;   // 5.7.23: a full-focus balloon only keeps away from other full-focus ones
          const fieldPeers = upOf((o) => side(o) && /\b(?:field|court|rink|pitch)\s*#?\s*\d+/i.test(`${o.loc || ''} ${o.title || ''}`));   // the other numbered-field games
          if (pref != null && fieldPeers.every((p) => Math.abs(p - pref) >= 200)) return pref;   // Field 1 left / Field 2 right wins over keeping clear of Lights (which floats near the top)
          const spots = [lo, hi, lo + MD_PLACE.innerGap, hi - MD_PLACE.innerGap];
          let best = spots[0], bd = -1;
          for (const x of spots) { const d = ref.length ? Math.min(...ref.map((p) => Math.abs(p - x))) : 1e6; if (d > bd + 0.5) { bd = d; best = x; } }
          return best;
        }
        const nLo = xs.filter((x) => Math.abs(x - lo) <= Math.abs(x - hi)).length, nHi = xs.length - nLo;
        if (nLo !== nHi) return nLo < nHi ? lo : hi;
        return Math.abs(xs[0] - lo) <= Math.abs(xs[0] - hi) ? hi : lo;
      }
      // (2) compatible balloons drop near the center, within a walk of Work and of each other (reach = walk speed x reachFrac x between-hits time, clamped)
      const taken = upOf((o) => !side(o));
      if (!taken.includes(C)) taken.unshift(C);
      const allowed = Math.min(this.mdCompatReach(it), ...((t.items || []).filter((o) => o !== it && o.state === 'up' && !side(o)).map((o) => this.mdCompatReach(o))));
      const gap = MD_PLACE.compatGap, cands = [];
      for (let k = 1; k <= 6; k++) cands.push(C + k * gap, C - k * gap);
      const ok = cands.filter((x) => Math.abs(x - C) <= allowed + 1 && x > lo + 40 && x < hi - 40);
      let best = C + (it.idx % 2 ? gap : -gap), bestD = -1;
      for (const x of (ok.length ? ok : [C + gap, C - gap])) {
        const d = Math.min(...taken.map((p) => Math.abs(p - x)));
        if (d > bestD) { bestD = d; best = x; }
      }
      return Math.round(best);
    }
    // 5.7.17: a first touch no longer skips the rival. Conflicting balloons stay on opposite walls; the other one keeps falling and only pops if it hits the floor.
    mdTodayBalloon(it) { return this.balloons.find((b) => b.mdToday === it) || null; }
    mdWorkBalloon() {
      const t = this.today; if (!t) return null;
      const it = t.items.find((x) => x.short === 'Work' && x.state === 'up');
      return it ? this.mdTodayBalloon(it) : null;
    }
    mdTetherPair() {   // 5.7.26: the Work balloon and the tethered meeting balloon while Work is held at the top by it
      const t = this.today; if (!t) return null;
      const it = t.items.find((x) => x.tetherTo && x.state === 'up'); if (!it) return null;
      const wk = t.items.find((x) => x.short === it.tetherTo && x.state === 'up'); if (!wk) return null;
      const a = this.mdTodayBalloon(wk), b = this.mdTodayBalloon(it);
      if (!a || !b || !a.body || !b.body || !a.mdWorkPaused || !(b.hits > 0)) return null;
      return { a, b, it };
    }
    mdDrawTether() {   // a sagging string from the Work balloon to Team Ties, drawn every frame while the tether holds
      if (!this.mdTetherG || !this.mdTetherG.scene) this.mdTetherG = this.add.graphics().setDepth(5.5);
      const g = this.mdTetherG; g.clear();
      const p = this.mdTetherPair(); if (!p) return;
      const x1 = p.a.body.center.x, y1 = p.a.body.center.y + p.a.r, x2 = p.b.body.center.x, y2 = p.b.body.center.y - p.b.r;
      const sag = Math.min(90, 14 + Math.hypot(x2 - x1, y2 - y1) * 0.12), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
      const col = FEEL.tetherColor, w = FEEL.tetherWidth, pts = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16, q = 1 - u; pts.push({ x: q * q * x1 + 2 * q * u * mx + u * u * x2, y: q * q * y1 + 2 * q * u * my + u * u * y2 }); }
      g.lineStyle(w + 2, 0x1a1d1a, 0.35).strokePoints(pts, false, false);
      g.lineStyle(w, col, 0.95).strokePoints(pts, false, false);
      g.fillStyle(col, 1).fillCircle(x1, y1, w + 1).fillCircle(x2, y2, w + 1);
    }
    mdSnapTether(a, b) {   // the string snaps: two halves whip back and fade, a few sparks, a tiny SNAP
      if (!a || !b || !a.body || !b.body) return;
      const x1 = a.body.center.x, y1 = a.body.center.y + a.r, x2 = b.body.center.x, y2 = b.body.center.y - b.r, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 20;
      const g = this.add.graphics().setDepth(9), o = { k: 0 }, col = FEEL.tetherColor;
      this.tweens.add({ targets: o, k: 1, duration: FEEL.tetherSnapMs, ease: 'Cubic.easeOut',
        onUpdate: () => {
          g.clear(); const k = o.k, al = 1 - k;
          g.lineStyle(FEEL.tetherWidth, col, al).lineBetween(x1, y1, x1 + (mx - x1) * (1 - k * 0.7), y1 + (my - y1) * (1 - k * 0.7) + 40 * k);   // top half whips up toward Work
          g.lineBetween(x2, y2, x2 + (mx - x2) * (1 - k * 0.7), y2 + (my - y2) * (1 - k * 0.7) - 40 * k);                                       // bottom half whips down toward Team Ties
          for (let i = 0; i < 6; i++) { const ang = (i / 6) * Math.PI * 2, d = 6 + 26 * k; g.fillStyle(i % 2 ? 0xffffff : col, al).fillCircle(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, 2.6 * al + 0.4); }
        },
        onComplete: () => g.destroy() });
      const tx = this.add.text(mx, my - 12, 'SNAP', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#ffb199', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9.5);
      this.tweens.add({ targets: tx, y: tx.y - 26, alpha: 0, duration: FEEL.tetherSnapMs + 200, onComplete: () => tx.destroy() });
    }
    mdPauseWork() {   // 5.7.17: touching Lunch or Team Ties sends Work to the ceiling and holds it there while the orange balloon is up
      const b = this.mdWorkBalloon(); if (!b || !b.body) return;
      b.mdFalling = false; b.mdFloat = false; b.mdWorkPaused = true;
      b.body.reset(b.body.center.x, MYDAY_CEIL_Y + b.r);
      b.body.setVelocity(0, 0); b.body.setGravityY(0);
      b.pinned = true; b.mdParked = true; b.peakY = null;
    }
    mdResumeWork() {   // when the orange balloon ends or pops, Work starts its normal ceiling-to-floor fall again (105 s)
      const still = this.today && this.today.items.some((x) => {
        if (!x.pausesWork || x.state !== 'up') return false;
        const ob = this.mdTodayBalloon(x);
        return !!(ob && (ob.hits || 0) > 0);   // still in play after a touch (Lunch floating, or Team Ties being kept up)
      });
      if (still) return;
      const b = this.mdWorkBalloon(); if (!b || !b.mdWorkPaused || !b.body) return;
      b.mdWorkPaused = false; b.pinned = false; b.mdParked = false; b.mdFloat = false;
      this.mdSetFall(b, b.body.center.y, 0);
      b.body.setVelocity(0, 0);
      this.mdLunchDrop(b);   // 5.8.5
    }
    mdHudRects() {   // 5.8.5: the tappable HUD (chips, buttons, panels, earbud pings) as {l, r, t, b} boxes
      const out = [], add = (o) => { if (!o || !o.active || !o.visible || !o.getBounds) return; const g = o.getBounds(); out.push({ l: g.x, r: g.x + g.width, t: g.y, b: g.y + g.height }); };
      for (const o of this.children.list) if (o.mdUi) add(o);
      for (const p of (this.mdPings || [])) if (!p.gone) add(p.bg);
      return out;
    }
    mdDropClear(b, it) { if (b) b.mdDrop = null; if (it) it.lunchDrop = false; }
    mdLunchLocked() {   // 5.8.5: a real focus lock (ref game, Lights, a meeting he is in). The commitment of a balloon that ends this very step (Team Ties letting go of Work) is not one.
      const lk = this.mdLockedTo, t = this.today; return !!(lk && t && lk.state === 'up' && t.clock < lk.end);
    }
    mdLunchDrop(b) {   // 5.8.5: a meeting tether (Team Ties, any meeting that holds Work) just ended after the planned or armed lunch start: Work drops toward his hands so one hit starts lunch. Once a day, only while lunch can still start
      const t = this.today, it = b && b.mdToday; if (!t || !it || !it.lunch || it.lunchState !== 'before' || t.lunchDropDone) return false;
      const c = t.clock, mins = (it.lunchDefault || it.lunch).mins;
      if (c > LUNCH.windowEnd || c + mins > it.end || this.mdLunchLocked()) return false;
      const ok = lunchNowState(t.items, it, c, false) === 'ok';
      const armedOk = !!this.mdLunchArmed && ok;
      const due = c >= it.lunch.start - LUNCH.slackMins && c < it.lunch.end;
      const lapsed = c >= it.lunch.end && ok;   // the meeting ran past the planned lunch: lunch is still startable, so the drop arms "Lunch now" (the one hit starts it)
      if (!armedOk && !due && !lapsed) return false;
      if (lapsed && !armedOk) { this.mdLunchArmed = true; Rec.event(this.time.now, 'myday-lunch-arm', { clock: c, auto: true }); this.mdLunchUiTick(); }
      t.lunchDropDone = true; it.lunchDrop = true; b.mdDrop = { at: this.time.now };
      this.mdSetFall(b, b.body.center.y, 0);
      Rec.event(this.time.now, 'myday-lunch-drop', { clock: c, armed: armedOk });
      const x = Math.min(WIDTH - 70, Math.max(70, b.body.center.x));
      const f = this.add.text(x, b.body.center.y + b.r + 14, 'Lunch: hit Work', { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffb199', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
      this.tweens.add({ targets: f, y: f.y + 30, alpha: 0, duration: 1400, onComplete: () => f.destroy() });
      return true;
    }
    mdDropStep(b) {   // 5.8.5: while the dropped Work falls it slides toward his x, but only below the HUD text rows, never into the HUD boxes or another balloon
      const it = b.mdToday, d = b.mdDrop; if (!d) return;
      if (!it || it.lunchState !== 'before' || b.mdWorkPaused || b.body.velocity.y < 0 || !this.guy || !this.guy.body) { this.mdDropClear(b, it); return; }
      const x = b.body.center.x, y = b.body.center.y, r = b.r;
      const tx = Math.min(MD_X_MAX, Math.max(MD_X_MIN, this.guy.body.center.x));
      let vx = 0;
      if (y - r >= MD_DROP_TOP && Math.abs(tx - x) > 3) vx = Math.max(-MD_DROP_VX, Math.min(MD_DROP_VX, (tx - x) * 6));
      if (vx) {
        const dt = Math.max(1 / 120, (this.game.loop.delta || 16.7) / 1000), nx = x + vx * dt + Math.sign(vx) * 1, hud = this.mdHudRects();
        const hitHud = (px) => hud.some((q) => q.b > y - r && Math.max(q.l - px, px - q.r, 0) < r + 1);   // a HUD box at or below his top: the lane he would fall down must be clear of it (the box is static, so this is the whole way down)
        const hitBal = (px) => this.balloons.some((o) => o !== b && o.body && o.mdToday && o.mdToday.state === 'up' && Math.hypot(px - o.body.center.x, y - o.body.center.y) < r + o.r + 4);
        if ((hitHud(nx) && !hitHud(x)) || (hitBal(nx) && !hitBal(x))) vx = 0;
      }
      b.body.setVelocityX(vx);
    }
    mdTodayPutBack(idx) {   // allowed while the window is still open; a put-back balloon can only be lost, never won
      const t = this.today; const it = t && t.items[idx];
      if (!it || it.state !== 'lost' || t.clock >= it.end || t.over) return false;
      it.putBack = true;
      this.mdTodayDrop(it); this.mdTodayUi();
      return true;
    }
    mdTodayLeave(it, cheer) {   // the balloon floats away (a fading copy rises) and leaves play
      const pause = !!(it && it.pausesWork);
      const b = this.mdTodayBalloon(it); if (!b) return;
      const g = this.add.graphics().setDepth(6.5);
      this.today.leavers.push({ g, x: b.body.center.x, y: b.body.center.y, r: b.r, kind: b.kind, vy: -150, age: 0 });
      this.removeBalloonSprite(b); this.balloons = this.balloons.filter((x) => x !== b); this.syncAlias();
      if (cheer) {
        const c = this.add.text(b.body.center.x, b.body.center.y - 50, 'WON!', { fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#f2c94c', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
        this.tweens.add({ targets: c, y: c.y - 70, alpha: 0, duration: 1500, onComplete: () => c.destroy() });
      }
      if (pause) this.mdResumeWork();
    }
    mdCommitKind(it) { return commitKindOf(it); }
    mdCommitUntil(it, fromClock) { return commitUntilOf(it, fromClock != null ? fromClock : (this.today && this.today.clock) || 0); }
    mdCommitLeft() { const it = this.mdLockedTo, t = this.today; if (!it || !t) return 0; return Math.max(0, (it.commitUntil != null ? it.commitUntil : it.end) - t.clock); }
    mdStartCommit(it) {   // 5.7.24: once he starts a ref he is in for the rest of the game; once he arrives at Lights he is locked for COMMIT.lightsMins
      const t = this.today; if (!it || !t || it.commitUntil != null) return false;
      const until = this.mdCommitUntil(it, t.clock); if (until == null) return false;
      it.commitUntil = until; it.commitKind = this.mdCommitKind(it);
      this.mdLockedTo = it;
      return true;
    }
    mdStartLockRise(b, time) {   // 5.7.17 Lights: after a touch it rises for lockMins game minutes; 5.7.24: the catch-nothing commitment is COMMIT.lightsMins from arrival
      const it = b.mdToday, t = this.today; if (!it || !t || !b.body) return;
      b.mdFalling = false; b.mdSlowFall = false; b.mdLockRise = true;
      it.lockUntil = t.clock + it.lockMins; this.mdStartCommit(it); this.mdLockedTo = it;
      const dest = MYDAY_CEIL_Y + b.r, T = Math.max(0.2, it.lockMins / this.mdDaySpeed()), d = Math.max(8, b.body.center.y - dest);
      b.body.setGravityY(0); b.body.setVelocity(0, -d / T);
      b.mdHitAt = time; b.mdBounces = (b.mdBounces || 0) + 1; b.hits = (b.hits || 0) + 1;
    }
    mdFinishLockRise(b) {
      if (!b || !b.body || !b.mdToday) return;
      const it = b.mdToday, t = this.today;
      b.mdLockRise = false; b.mdSafe = true;   // 5.7.18: after the 10 game-min rise Lights stays in play and falls on its timer, never parks
      b.body.reset(b.body.center.x, MYDAY_CEIL_Y + b.r); b.body.setVelocity(0, 0);
      b.pinned = false; b.mdParked = false; b.mdFloat = false; b.peakY = null;
      // 5.7.22: he stays location-locked at Lights until it ends (mdTodayStep frees him when it leaves play)
      if (t && t.clock >= it.end) { this.mdTodayEnd(it); return; }   // the window already closed during the rise: it is won now
      this.mdSetFall(b, b.body.center.y, 0);
    }
    mdTodayEnd(it) {   // the window closed with the balloon still up
      if (it.lunchState === 'out') { it.lunchUnpaid += Math.max(0, Math.min(this.today.clock, it.end) - it.lunchOutAt); it.lunchState = 'done'; it.lunchInAt = Math.min(this.today.clock, it.end); }
      const b = this.mdTodayBalloon(it);
      if ((it.slowFall || it.lockMins) && (!(b && (b.hits || it.lockUntil)) || (it.tapsFinish && !it.tapDone))) {   // never touched, or touched but not the 2nd tap (5.7.26): just gone, no penalty beyond what was paid at arrival
        it.state = 'gone'; this.mdTodayLeave(it, false); this.mdTodayUi(); return;
      }
      if (it.tapsFinish && it.taps && !it.tapDone) { this.mdTodayLeave(it, false); it.state = 'lost'; it.missed = true; this.mdTodayUi(); return; }   // 5.7.26: a chore is won only on its last tap; the window closing first is a plain miss (no penalty)
      if (it.putBack || it.lostEver || (it.legs && (it.legsDone || 0) < it.legs.length)) { this.mdTodayLeave(it, false); it.state = 'lost'; this.mdTodayUi(); return; }   // a put-back balloon cannot be won; a Spark route with a missed leg is lost
      it.state = 'won'; this.today.wonOrder.push(it.idx);
      this.mdPayWin(it, b && b.body ? { x: b.body.center.x, y: b.body.center.y } : { x: WIDTH / 2, y: 200 });   // 5.7.20: money only for a WON balloon
      this.mdTodayLeave(it, true);
      if (getSettings().sound) playChime();
      Rec.event(this.time.now, 'myday-won', { title: it.title });
      this.mdTodayUi();
    }
    mdTodayUi() { this.applyUi(); for (const fn of listeners) fn(this); }
    mdDaySpeed() {   // 5.8.12 / 5.9.1: Dean story and the fakes ?path= demo use their own realSecs; Normal and hand-play ?fakes=1 keep the tuned day speed (default 4 min/s). 5.9.3: AirPods scale the day clock (the guy's walk does not use this).
      const t = this.today, S = SKIN_DEAN.story;
      let base = daySpeed();
      if (this.mdStoryReal() && S.realSecs > 0 && t && t.end > t.wake) base = (t.end - t.wake) / S.realSecs;
      else if (this.mdWhoAuto && this.mdWhoAuto() && WHO && WHO.compareRealSecs > 0 && t && t.end > t.wake) base = (t.end - t.wake) / WHO.compareRealSecs;
      else if (this.mdFakesAuto() && FAKE_DAY.realSecs > 0 && t && t.end > t.wake) base = (t.end - t.wake) / FAKE_DAY.realSecs;
      return base * getPodsMul();
    }
    mdPodsForced() {   // ?pods=1 starts already owned; ?pods=0 turns the upgrade off (no drop, no effect)
      try {
        const v = (new URLSearchParams(location.search).get('pods') || '').toLowerCase();
        if (v === '0' || v === 'off' || v === 'false') return 0;
        if (v === '1' || v === 'true' || v === 'on') return 1;
      } catch (e) { /* no search */ }
      return null;
    }
    mdPodsAllowed() { return this.mdMode === 'today' && this.today && !this.today.board && !this.mdStoryOn() && !this.mdFakesAuto(); }
    mdPodsOn() { return !!(this.mdPodsAllowed() && this.today && this.today.pods); }
    mdPodsSync() {   // owning (already earned earbuds, ?pods=1, or a catch) slows the world and switches the music to the calm loop
      const allow = this.mdPodsAllowed(), force = this.mdPodsForced(), t = this.today;
      if (!t || !allow || force === 0) {
        if (t) t.pods = false;
        setPodsMul(1);
        if (allow && force !== 0 && getSettings().sound) startDayMusic('stress');
        else stopDayMusic();
        return;
      }
      if (force === 1 || t.pods || (t.earbuds && this.mdRealUnlocks && this.mdRealUnlocks.earbuds)) t.pods = true;
      setPodsMul(t.pods ? (AIRPODS.worldMul || 1) : 1);
      if (getSettings().sound) startDayMusic(t.pods ? 'calm' : 'stress');
      else stopDayMusic();
      if (t.pods) { try { setBuds(true); } catch (e) { /* draw only */ } }
    }
    mdPodsPlace() {
      const t = this.today, force = this.mdPodsForced();
      if (!t || !this.mdPodsAllowed() || t.pods || force === 1 || force === 0 || AIRPODS.drop === false) { this.mdPodsDrop = null; return; }
      const a = AIRPODS.startMin, b = AIRPODS.endMin, rng = pathsRng((FAKE_DAY.seed || 5901) + 93);
      const start = Math.round(a + rng() * Math.max(1, (b || a + 40) - a));
      const x = Math.round(loX() + 24 + rng() * Math.max(8, hiX() - loX() - 48));
      this.mdPodsDrop = { start, x, state: 'wait', y: null };
    }
    mdPodsClear() {
      if (this.mdPodsG) { this.mdPodsG.destroy(); this.mdPodsG = null; }
      if (this.mdPodsDrop && this.mdPodsDrop.state === 'up') this.mdPodsDrop.state = 'wait';
      if (this.mdPodsDrop) this.mdPodsDrop.y = null;
    }
    mdPodsCatch() {
      const t = this.today, d = this.mdPodsDrop; if (!t || !d || d.state === 'got' || !this.mdPodsAllowed()) return false;
      d.state = 'got'; t.pods = true;
      try { playTick(); } catch (e) { /* no audio */ }
      this.mdPodsSync();
      return true;
    }
    mdPodsStep(time, delta) {
      const t = this.today, d = this.mdPodsDrop; if (!t || !d || d.state === 'got' || d.state === 'miss') { if (this.mdPodsG) this.mdPodsG.clear(); return; }
      const dt = Math.max(0, Math.min(0.05, (delta || 16) / 1000)), fall = AIRPODS.fallSecs || 3.4;
      const y0 = 56, y1 = FLOOR_Y - 16, v = Math.max(40, (y1 - y0) / fall);
      if (this.mdScrollOn && this.mdScrollOn() && this.mdScrollPickupMove) {
        this.mdScrollPickupMove(d);
        const gb = this.guy && this.guy.body, r = AIRPODS.catchPx || 58;
        if (d.state === 'up' && gb && Math.abs(d.x - gb.center.x) < r && Math.abs((d.y || 0) - gb.center.y) < GUY.height / 2 + 18) this.mdPodsCatch();
        this.mdPodsDraw();
        return;
      }
      if (d.state === 'wait') {
        if (t.clock < d.start) return;
        if (t.clock > d.start + fall * (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() / Math.max(0.2, getPodsMul()) : 4) + 2) { d.state = 'miss'; return; }
        d.state = 'up'; d.y = y0;
      }
      if (d.state === 'up') {
        d.y = (d.y || y0) + v * dt;
        const gb = this.guy && this.guy.body, r = AIRPODS.catchPx || 58;
        if (gb && Math.abs(d.x - gb.center.x) < r && Math.abs(d.y - gb.center.y) < GUY.height / 2 + 18) this.mdPodsCatch();
        if (d.state === 'up' && d.y >= y1) d.state = 'miss';
      }
      this.mdPodsDraw();
    }
    mdDrawPods(g, x, y) {   // bold white AirPods — no label, not a balloon
      g.fillStyle(0xf4f6f2, 1); g.lineStyle(2.2, 0x1a1d1a, 1);
      const pod = (sx) => { g.fillEllipse(x + sx, y - 1, 9.2, 12.4); g.strokeEllipse(x + sx, y - 1, 9.2, 12.4); g.fillRect(x + sx - 1.6, y + 5, 3.2, 11); g.lineBetween(x + sx - 1.6, y + 5, x + sx - 1.6, y + 16); g.lineBetween(x + sx + 1.6, y + 5, x + sx + 1.6, y + 16); g.fillStyle(0xd0d4ce, 1); g.fillCircle(x + sx - 2, y - 4, 1.5); g.fillStyle(0xf4f6f2, 1); };
      pod(-8); pod(8);
    }
    mdPodsDraw() {
      const d = this.mdPodsDrop;
      if (!this.mdPodsG) { this.mdPodsG = this.add.graphics().setDepth(8.7); this.mdPodsG.mdKeep = true; }
      const g = this.mdPodsG; g.clear();
      if (d && d.state === 'up' && d.y != null) this.mdDrawPods(g, d.x, d.y);
    }
    // 5.7.22 autoplay: the button (or ?auto=1) reloads the day from its first event and plays it; Stop hands the guy back
    mdAutoStart(which) { this.mdAutoOn = true; if (which !== undefined) this.mdAutoWhich = which; return this.mdTodayLoad(this.mdAutoWhich, 'auto'); }
    mdAutoStop() { this.mdAutoOn = false; if (this.mdPilot) this.mdPilot.setDrive(false); for (const fn of listeners) fn(this); }
    mdLastReport() { try { return JSON.parse(localStorage.getItem(AUTO_KEY) || 'null'); } catch (e) { return null; } }
    mdTodaySet(min) { if (this.today) { this.today.clock = Math.min(this.today.end, Math.max(this.today.wake, min)); if (this.mdMorningTick) this.mdMorningTick(); if (this.mdScrollOn && this.mdScrollOn() && this.mdScrollSparkTick) this.mdScrollSparkTick(); if (this.mdStoreTick) this.mdStoreTick(); } }
    mdAutoClockOn() {   // 5.10.10: Path A/B, compare, and ?auto=1 — not hand-play Today, and not the Dean story (offers and the finale are timed in frame dt, same clock as the day)
      if (FAKE_DAY && FAKE_DAY.physicsClock === false) return false;
      if (this.mdStoryReal()) return false;
      return !!(this.mdFakesAuto() || (this.mdWhoAuto && this.mdWhoAuto()) || this.mdAutoOn);
    }
    mdBindAutoClock() {
      if (this._mdClockPulse || !this.physics || !this.physics.world) return;
      this._mdClockPulse = (dt) => {
        if (!this.mdAutoClockOn()) return;
        const t = this.today; if (this.mdMode !== 'today' || !t || t.over) return;
        if (this.mdStoreHolding && this.mdStoreHolding()) return;
        const step = Math.max(0, Math.min((FAKE_DAY && FAKE_DAY.clockStepMax) || 0.05, dt > 1 ? dt / 1000 : (dt || 0)));
        if (step <= 0) return;
        t.clock += step * this.mdDaySpeed();
        if (this.mdStoryReal()) {
          const o = this.mdStory && this.mdStory.off, hold = (SKIN_DEAN.story.finale && SKIN_DEAN.story.finale.happyHold) || 8;
          if (o && o.fin && ((o.state === 'happy' && o.t < hold) || this.mdStory.replay) && t.clock >= t.end) t.clock = t.end - 0.01;
        }
        if (t.clock >= t.end) { t.clock = t.end; t.over = true; }
        if (this.mdWhoStep) this.mdWhoStep(this.time ? this.time.now : 0, step);   // free time uses the same physics dt as the day clock
        this.mdTodayResolveWindows();
        this.mdAutoStepHits();   // catch and floor pops on this physics step (a hitch used to skip mid-frame overlaps)
        if (this.mdScrollOn && this.mdScrollOn() && this.mdScrollTryCatch) this.mdScrollTryCatch();   // 5.10.10: the scroller's walk-into catch / bounce also runs per physics step, so a long frame cannot skip past a balloon
        // re-steer and apply walk velocity for the next physics step so a hitch does not keep a stale aim or a stale vx
        const ms = step * 1000, now = this.time ? this.time.now : 0;
        if (this.mdStoryOn()) this.mdStoryPre(now, ms);
        else if (this.mdFakesAuto()) this.mdFakesPre(now, ms);
        else if (this.mdWhoAuto && this.mdWhoAuto() && !(this.mdScrollOn && this.mdScrollOn())) this.mdWhoSteer(now, ms);
        this.mdAutoApplySteer();
      };
      this.physics.world.on('worldstep', this._mdClockPulse);
      this.events.once('shutdown', () => { if (this._mdClockPulse && this.physics && this.physics.world) this.physics.world.off('worldstep', this._mdClockPulse); this._mdClockPulse = null; });
    }
    mdAutoStepHits() {
      if (!(this.guy && this.guy.body) || this.ch1Ball && this.ch1Ball()) return;
      const s = getSettings(), time = this.time ? this.time.now : 0;
      for (const b of this.balloons || []) { if (b && b.body) this.checkHit(time, s, b, this.guy.body, 'guy'); }
      if (this.checkFloor) this.checkFloor();
    }
    mdAutoApplySteer() {   // wish() only runs once per frame; re-apply the current steer so extra physics steps walk the new aim
      if (this.hopping || this.diving || this.isRecovering && this.isRecovering(this.time ? this.time.now : 0)) return;
      const s = getSettings(), tx = this.steerTargetX ? this.steerTargetX() : null;
      if (tx == null || !this.guy || !this.guy.body) return;
      const speed = this.guySpeed(s), dx = tx - this.guy.body.center.x, adx = Math.abs(dx);
      const dead = (FEEL && FEEL.deadPx != null) ? FEEL.deadPx : 6;
      let vx = 0;
      if (adx > dead) {
        const span = Math.max(1, ((s && s.fullSpeedPx) != null ? s.fullSpeedPx : (FEEL && FEEL.fullSpeedPx) || 110) - dead);
        vx = Math.sign(dx) * speed * Math.min(1, (adx - dead) / span);
      }
      this.guy.body.setVelocityX(vx);
      if (this.runDir !== undefined) this.runDir = Math.sign(vx);
      if (vx && !this.hopping && !this.diving) this.lastFacing = Math.sign(vx);
      if (this.holdGuyLimits) this.holdGuyLimits();
    }
    mdTodayResolveWindows() {   // spawn or close balloons that the clock just reached (safe to call again from mdTodayStep)
      const t = this.today; if (!t) return;
      if (this.mdScrollOn && this.mdScrollOn()) return;   // the scroller misses at the left edge, not by drop time
      for (const it of t.items) {
        if (it.state === 'waiting' && t.clock >= it.start) { if (t.clock >= it.end) it.state = (it.slowFall || it.lockMins) ? 'gone' : 'lost'; else { this.mdTodayDrop(it); this.mdTodayUi(); } }
        else if (it.state === 'up' && t.clock >= it.end) {
          const b = this.mdTodayBalloon(it);
          if (b && b.mdLockRise) { /* Lights is still rising through its lock; it wins when the rise finishes */ }
          else this.mdTodayEnd(it);
        }
      }
    }
    mdTodayStep(time, delta) {
      const t = this.today; if (this.mdMode !== 'today' || !t) return;
      if (this.mdLockedTo) {   // 5.7.24: the commitment lifts when its time is up (Lights: COMMIT.lightsMins) or the balloon leaves play (a ref ends)
        const lk = this.mdLockedTo;
        if (lk.state !== 'up' || !t.items.includes(lk) || (lk.commitUntil != null && t.clock >= lk.commitUntil && !this.balloons.some((b) => b.mdToday === lk && b.mdLockRise))) this.mdLockedTo = null;
      }
      if (this.mdLockedTo) for (const it of t.items) if (it !== this.mdLockedTo && it.state === 'up') it.lockSeen = true;   // 5.7.39: a balloon that is up while he is locked elsewhere is blocked (the star rule never charges a TV show lost that way)
      const dt = Math.min(250, delta || 16.7) / 1000;
      if (this.mdAutoOn) t.autoUsed = true;   // 5.7.31: a day the autopilot played (even partly) is never saved
      if (!t.over) {
        // 5.10.10: autoplay clock already advanced on each physics step (game time). Hand play still uses the (capped) frame delta.
        if (!this.mdAutoClockOn() && !(this.mdStoreHolding && this.mdStoreHolding())) t.clock += dt * this.mdDaySpeed();   // day minutes per real second (Normal: 4 = the 16 awake hours take 4 minutes; Dean story: SKIN_DEAN.story.realSecs)
        if (this.mdMorningTick) this.mdMorningTick();
        if (this.mdStoreTick) this.mdStoreTick();
        if (this.mdStoryReal()) {
          const o = this.mdStory && this.mdStory.off, hold = (SKIN_DEAN.story.finale && SKIN_DEAN.story.finale.happyHold) || 8;
          if (o && o.fin && ((o.state === 'happy' && o.t < hold) || this.mdStory.replay) && t.clock >= t.end) t.clock = t.end - 0.01;
        }
        if (t.clock >= t.end) { t.clock = t.end; t.over = true; }
      }
      if (this.mdWhoStep) this.mdWhoStep(time, this.mdAutoClockOn() ? 0 : dt);   // 5.10.10: autoplay already added free time on each physics step
      if (this.mdSkinOn()) { t.skinUsed = true; this.mdTaint = true; this.mdSkinHook('step', time, dt); } else if (this.mdSplatG) this.mdSplatReset();   // 5.8.7
      this.mdPingSync();
      for (const it of t.items) {
        if (it.state === 'up' && it.tapDone) { if (it.lockMins && LIGHTS.bonusMax > 0 && !it.bonus && t.clock <= it.end - LIGHTS.minLeftMins && this.mdTodayBalloon(it)) this.mdLightsWin(it); else this.mdTodayEnd(it); continue; }   // 5.7.26: a chore is won on its Nth tap; 5.7.30: Lights stays up for bonus taps
        if (it.bonus && it.state === 'won' && !it.bonus.gone) {   // 5.7.30 Lights bonus stage: label, then it floats away at the cap or when its window ends
          const bb = this.mdTodayBalloon(it);
          if (!bb || t.clock >= it.end || (it.bonus.leaveAt && this.time.now >= it.bonus.leaveAt)) { it.bonus.gone = true; if (bb) this.mdTodayLeave(it, false); }
          else { bb.mdText = `${it.short}\nsmiles ${it.bonus.n}/${LIGHTS.bonusMax}`; bb.mdName = it.short; }
          continue;
        }
        if (it.state === 'waiting') this.mdEarPing(it);   // 5.8.3
        if (this.mdScrollOn && this.mdScrollOn()) {   // 5.9.7: items sit on the track; the left edge is the miss. Keep the same labels.
          if (it.state === 'up') { const b = this.mdTodayBalloon(it); if (b) { b.mdText = it.legs ? this.mdLegLabel(it) : `${it.short}\n${fmtLeft(Math.max(0, it.end - t.clock))}`; b.mdName = it.short; } }
        }
        else if (it.state === 'waiting' && t.clock >= it.start) { if (t.clock >= it.end) it.state = (it.slowFall || it.lockMins) ? 'gone' : 'lost'; else { this.mdTodayDrop(it); this.mdTodayUi(); } }
        else if (it.state === 'up' && t.clock >= it.end) {
          const b = this.mdTodayBalloon(it);
          if (b && b.mdLockRise) { /* Lights is still rising through its lock; it wins when the rise finishes */ }
          else this.mdTodayEnd(it);
        }
        else if (it.state === 'up') { const b = this.mdTodayBalloon(it); if (b && b.mdLunch) { b.mdText = `${LUNCH.label}\n${fmtLeft(Math.max(0, it.lunch.end - t.clock))}`; b.mdName = LUNCH.label; } else if (b) { b.mdText = it.legs ? this.mdLegLabel(it) : `${it.short}\n${fmtLeft(it.end - t.clock)}`; b.mdName = it.short; } }
      }
      for (const l of [...t.leavers]) {
        l.age += dt; l.y += l.vy * dt;
        l.g.clear(); l.g.setAlpha(Math.max(0, 1 - l.age / 1.5));
        this.drawBalloon(l.g, { body: { center: { x: l.x, y: l.y } }, kind: l.kind, r: l.r });
        if (l.age >= 1.5) { l.g.destroy(); t.leavers.splice(t.leavers.indexOf(l), 1); }
      }
      this.mdDrawTether();
      if (this.mdWhoCompareTick && this.mdCompareOn && this.mdCompareOn()) this.mdWhoCompareTick(time);   // 5.10.2: after items resolve, so the end-card counts match the last wins
      if (t.over && !t.summary) this.mdTodayShowSummary();
      this.mdTodayDraw();
    }
    // ---- 5.8.3 the white earbuds (50 stars): an early "ping" chip, at most EARBUDS.pingsPerDay a day, for a balloon that needs him somewhere ----
    mdPingDestroy() { if (this.mdPings) for (const p of this.mdPings) p.objs.forEach((o) => o.destroy()); this.mdPings = []; }
    mdEarPing(it) {
      const t = this.today; if (!t || !t.earbuds || t.board || t.over || it.pinged || it.flexible || it.pay === 'work') return;
      if (t.earbuds.pings >= (t.earbuds.cap || EARBUDS.pingsPerDay) || t.clock >= it.start || t.clock < it.start - EARBUDS.leadMins) return;
      it.pinged = true; t.earbuds.pings += 1;
      const y = 114 + (this.mdPings || []).filter((p) => !p.gone).length * 24, F = 'system-ui, sans-serif';
      const bg = this.add.rectangle(66, y, 100, 20, 0x14202a, 0.97).setStrokeStyle(1.5, 0x9ad7ff, 0.95).setDepth(11), g = this.add.graphics().setDepth(12);
      g.fillStyle(0xf6f7f4, 1).fillCircle(24, y - 1, 3.2).fillRect(25, y - 1, 1.8, 6.5); g.lineStyle(1.2, 0x9ad7ff, 1).beginPath().arc(24, y - 1, 6.5, -0.9, 0.9, false).strokePath().beginPath().arc(24, y - 1, 9.5, -0.9, 0.9, false).strokePath();   // an earbud with two sound arcs
      const tx = this.add.text(72, y, '', { fontFamily: F, fontSize: '11px', fontStyle: 'bold', color: '#cfeeff' }).setOrigin(0.5).setDepth(13);
      if (!this.mdPings) this.mdPings = []; this.mdPings.push({ it, bg, g, tx, objs: [bg, g, tx], gone: false, dropAt: 0 });
      if (getSettings().sound) playChime();
      Rec.event(this.time.now, 'myday-ping', { title: it.title, n: t.earbuds.pings });
    }
    mdPingSync() {
      const t = this.today; if (!this.mdPings || !this.mdPings.length) return;
      for (const p of this.mdPings) {
        if (p.gone) continue;
        const left = Math.max(0, Math.ceil(p.it.start - t.clock));
        if (p.it.state === 'waiting' && !t.over) { const s = `${p.it.short} ${left}m`; if (p.tx.text !== s) { p.tx.setText(s); if (p.tx.width > 78) p.tx.setScale(78 / p.tx.width); else p.tx.setScale(1); } continue; }
        if (!p.dropAt) { p.dropAt = this.time.now; p.tx.setText(`${p.it.short} now`); }
        if (t.over || this.time.now - p.dropAt > EARBUDS.afterSecs * 1000) { p.gone = true; this.tweens.add({ targets: p.objs, alpha: 0, duration: 300, onComplete: () => p.objs.forEach((o) => o.destroy()) }); }
      }
      this.mdPings = this.mdPings.filter((p) => !p.gone || p.objs.some((o) => o.active));
    }
    // ---- 5.7.36 the cat helper (25 stars). Cosmetic body, one real effect: once per day (CAT.savesPerDay) it bats a flexible balloon back up just before it lands ----
    mdCatInit() {
      this.mdCatDestroy(); const t = this.today; if (!t || !t.cat) return;
      this.mdCat = { g: this.add.graphics().setDepth(4.5), x: WIDTH - WALL - CAT.homeInset, home: WIDTH - WALL - CAT.homeInset, face: -1, mode: 'sit', air: 0, reach: 0, b: null };
      this.mdCatDraw(this.time ? this.time.now : 0);
    }
    mdCatDestroy() { if (this.mdCat && this.mdCat.g) this.mdCat.g.destroy(); this.mdCat = null; }
    mdCatDraw(now) { const c = this.mdCat; if (!c) return; c.g.clear(); c.g.setDepth(c.mode === 'leap' ? 8 : 4.5); drawCat(c.g, { x: c.x, y: FLOOR_Y, face: c.face, now, mode: c.mode === 'back' ? (c.air > 2 ? 'leap' : 'run') : c.mode, reach: c.mode === 'back' ? 1 : c.reach, air: c.air }); }
    mdCatEligible(b) {   // a falling, flexible chore / TV show that he is not about to catch himself
      const it = b && b.mdToday, t = this.today; if (!it || !t || !t.cat || !b.body || t.over) return false;
      if (it.state !== 'up' || !it.flexible || it.slowFall || it.lockMins || it.pay === 'work' || it.pay === 'ref' || it.pay === 'spark' || it.meeting || it.tetherTo || it.pausesWork || it.legs || it.oneHit) return false;
      if (b.mdSafe || b.mdBonus || b.mdLockRise || b.mdLunch || b.mdWorkPaused || b.pinned || b.locked) return false;
      if (it.isTv && this.mdTvBlocked(it)) return false;   // a show that cannot be counted now (all TVs busy) is not worth the cat's one save
      return true;
    }
    mdCatUnder(b) { return Math.abs(this.guy.body.center.x - b.body.center.x) <= CAT.underPx; }
    mdCatStep(time) {
      const t = this.today, c = this.mdCat; if (!t || !c || this.mdMode !== 'today') return;
      if (c.mode === 'sit' && t.cat.saves < CAT.savesPerDay && !t.over) {
        for (const b of this.balloons) {
          if (!this.mdCatEligible(b) || b.body.velocity.y <= 0 || this.mdCatUnder(b)) continue;
          const rem = FLOOR_Y - b.body.bottom, dur = CAT.leapBase + Math.abs(b.body.center.x - c.x) * CAT.leapPerPx;
          if (rem <= b.body.velocity.y * dur + CAT.leadPx) { c.mode = 'leap'; c.b = b; c.t0 = time; c.dur = dur; c.x0 = c.x; c.face = Math.sign(b.body.center.x - c.x) || c.face; break; }
        }
      }
      if (c.mode === 'leap') {
        const b = c.b, ok = b && b.body && this.balloons.includes(b) && this.mdCatEligible(b) && b.body.velocity.y > 0 && !this.mdCatUnder(b);
        if (!ok) { c.mode = 'back'; c.b = null; c.air = 0; c.reach = 0; }   // he got there first (or it left play): the save is not used
        else {
          const p = Math.min(1, (time - c.t0) / 1000 / c.dur), e = 1 - (1 - p) * (1 - p);
          c.x = c.x0 + (b.body.center.x - c.x0) * e; c.face = Math.sign(b.body.center.x - c.x0) || c.face;
          c.air = Math.max(0, FLOOR_Y - b.body.bottom - 30) * e + Math.sin(p * Math.PI) * 5; c.reach = p;   // the paw (about 30 px above its feet) meets the bottom of the balloon
          if (p >= 1 || FLOOR_Y - b.body.bottom <= 26) this.mdCatBat(b, time);
        }
      } else if (c.mode === 'back') {
        const d = c.home - c.x; c.face = Math.sign(d) || c.face;
        if (Math.abs(d) < 3) { c.x = c.home; c.mode = 'sit'; c.face = -1; } else c.x += Math.sign(d) * Math.min(Math.abs(d), 330 * Math.min(0.05, (this.game.loop.delta || 16) / 1000));
        if (c.mode === 'back' && c.air > 0) c.air = Math.max(0, c.air - 220 * Math.min(0.05, (this.game.loop.delta || 16) / 1000));
      }
      this.mdCatDraw(time);
    }
    mdCatBat(b, time) {   // the swat: back up once, a normal fall again; not one of his taps (no tapCount / hits)
      const t = this.today, c = this.mdCat, it = b.mdToday; if (!t || !t.cat || !it) return;
      t.cat.saves += 1; it.catSaves = (it.catSaves || 0) + 1;
      const x = b.body.center.x, y = b.body.bottom;
      this.mdRebound(b); b.mdFalling = false;
      if (c) { c.mode = 'back'; c.b = null; c.air = Math.max(0, FLOOR_Y - y - 30); c.reach = 1; }
      Rec.event(this.time.now, 'myday-cat-save', { title: it.title });
      this.mdPawPop(x, y);
    }
    mdCatBatNow(b) {   // the balloon reached the floor before the leap landed: the cat still gets it (only while it has its save)
      const t = this.today, c = this.mdCat; if (!t || !t.cat || !c || t.cat.saves >= CAT.savesPerDay || !this.mdCatEligible(b)) return false;
      if (this.mdCatUnder(b) && b.body.velocity.y <= 0) return false;
      c.x = b.body.center.x; this.mdCatBat(b, this.time.now); return true;
    }
    mdPawPop(x, y) {   // a small paw pop and "Cat save!"
      const cx = Math.min(WIDTH - 50, Math.max(50, x)), cy = Math.max(110, y - 36);
      const g = this.add.graphics().setDepth(9.5).setPosition(cx, cy);
      g.fillStyle(0xffd9a8, 1).lineStyle(1.5, 0x2a1a0e, 1).fillEllipse(0, 3, 13, 11).strokeEllipse(0, 3, 13, 11);
      for (const [dx, dy] of [[-8, -6], [-2.8, -10], [2.8, -10], [8, -6]]) g.fillCircle(dx, dy, 3.2).strokeCircle(dx, dy, 3.2);
      g.setScale(0.3); this.tweens.add({ targets: g, scale: 1.3, duration: 200, ease: 'Back.Out' });
      this.tweens.add({ targets: g, y: g.y - 40, alpha: 0, delay: 600, duration: 800, onComplete: () => g.destroy() });
      const tx = this.add.text(cx, cy + 22, 'Cat save!', { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffb866', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9.5);
      this.tweens.add({ targets: tx, y: tx.y - 36, alpha: 0, delay: 700, duration: 900, onComplete: () => tx.destroy() });
    }
    // ---- hats (5.7.32 LED beanie at 5 stars, 5.7.34 clip-light cap at 15): cosmetic only, one at a time. The newest one is worn the moment it is earned; a small chip top left cycles
    // the earned hats and then none, and the choice is saved on the device ----
    mdHatRefresh(prog, justUnlocked = false) {
      const pr = prog || progressNow({ seed: debugSeed() });
      this.mdHatReached = pr.reached; this.mdStarTotal = pr.total;
      if (prog && prog.newUnlocks && prog.newUnlocks.length) this.mdFromTomorrow = new Set([...(this.mdFromTomorrow || []), ...prog.newUnlocks.map((u) => u.id)]);
      setSpeedMul(Math.max(1, ...pr.reached.map((u) => u.speedMul || 0)));   // 5.7.35: Running shoes; counts from the next day like the TVs
      setEarbuds(pr.reached.some((u) => u.earbuds));   // 5.8.3: the white earbuds' early ping; on from the next day (today.earbuds is fixed at day start)
      setBeatsOn(pr.reached.some((u) => u.beats));   // 5.8.6: Black Beats: 5 pings a day from the next day (today.earbuds.cap is fixed at day start)
      setBeats(pr.reached.some((u) => u.beats));   // 5.8.6: the black pair is drawn as soon as it is earned
      setBuds(pr.reached.some((u) => u.earbuds));   // 5.8.3: the white pair is drawn as soon as it is earned
      setSpark(pr.reached.some((u) => u.spark));   // 5.8.0: the Tesla opens the Spark evening board; on from the next day (today.spark is fixed at day start)
      setPhone(pr.reached.some((u) => u.phone));   // 5.7.37: the phone; on from the next day (today.phone is fixed at day start)
      setCat(pr.reached.some((u) => u.cat));   // 5.7.36: the cat helper; on from the next day (today.cat is fixed at day start)
      setShoes(pr.reached.some((u) => u.shoes));   // the shoes are drawn as soon as they are earned
      setTvs(Math.max(TVS, ...pr.reached.map((u) => u.tvs || 0)));   // 5.7.33: the 2nd TV unlock; a day in play keeps the TVs it started with (today.tvs), so this counts from the next day
      if (this.mdHatChoice === undefined) this.mdHatChoice = loadHatChoice();
      const fresh = justUnlocked && hatsReached(pr.newUnlocks).length;   // a hat earned just now: wear the newest
      if (fresh) { this.mdHatChoice = hatsReached(pr.newUnlocks).pop().id; if (!this.mdSaveOff()) saveHatChoice(this.mdHatChoice); }
      this.mdHatWorn = hatNow(pr.reached, this.mdHatChoice);   // null = no hat earned yet; 'none' = chosen bare
      setHat(this.mdHatWorn && this.mdHatWorn !== HAT_NONE ? this.mdHatWorn : null);
      this.mdGearApply();
      this.mdHatChipSync(); this.mdStarChipSync();
    }
    mdHatToggle() {
      if (!this.mdHatWorn) return;
      this.mdHatChoice = hatNext(this.mdHatReached, this.mdHatWorn); this.mdHatWorn = this.mdHatChoice;
      setHat(this.mdHatWorn !== HAT_NONE ? this.mdHatWorn : null);
      this.mdGearApply();
      if (!this.mdSaveOff()) saveHatChoice(this.mdHatChoice);   // autoplay and test runs never write
      this.mdHatChipSync();
    }
    // 5.7.33/5.7.37: a small screens icon: a TV with the count ("x2"), and a phone after it ("+ phone") once he has one. Nothing is drawn with just one TV and no phone.
    mdTvIconDestroy() { for (const o of [this.mdTvBack, this.mdTvG, this.mdTvText, this.mdPhoneText]) if (o) o.destroy(); this.mdTvBack = this.mdTvG = this.mdTvText = this.mdPhoneText = null; }
    mdTvIconSync() {
      this.mdTvIconDestroy();
      const t = this.today, n = t && t.tvs, ph = !!(t && t.phone); if (this.mdMode !== 'today' || !n || (n < 2 && !ph) || (t && t.board)) return;
      const x = ph ? 104 : 112, y = 62, k = ph ? 0.87 : 1, g = this.add.graphics().setDepth(12);   // with the phone everything is a little smaller so it stays clear of the money text
      g.lineStyle(1.3, 0x8a9099, 1).lineBetween(x + 7 * k, y - 6 * k, x + 3 * k, y - 10 * k).lineBetween(x + 7 * k, y - 6 * k, x + 11 * k, y - 10 * k);   // rabbit ears
      g.fillStyle(0x3a3f46, 1).fillRoundedRect(x, y - 6 * k, 15 * k, 12 * k, 2.5).lineStyle(1.3, 0xbfc5cc, 1).strokeRoundedRect(x, y - 6 * k, 15 * k, 12 * k, 2.5);
      g.fillStyle(0x7fd4ff, 0.95).fillRoundedRect(x + 2 * k, y - 4 * k, 9 * k, 8 * k, 1.5);
      g.fillStyle(0xff7b72, 1).fillCircle(x + 12.5 * k, y - 1.5 * k, 0.9);
      this.mdTvG = g;
      const fs = ph ? '11px' : '12px';
      this.mdTvText = this.add.text(x + 15 * k + 2, y, `x${n}`, { fontFamily: 'system-ui, sans-serif', fontSize: fs, fontStyle: 'bold', color: '#bfeaff' }).setOrigin(0, 0.5).setDepth(12);
      if (ph) {   // "+" and a small phone
        const px = this.mdTvText.x + this.mdTvText.width + 1;
        this.mdPhoneText = this.add.text(px, y, '+', { fontFamily: 'system-ui, sans-serif', fontSize: fs, fontStyle: 'bold', color: '#bfeaff' }).setOrigin(0, 0.5).setDepth(12);
        const qx = px + this.mdPhoneText.width + 1;
        g.fillStyle(0x3a3f46, 1).fillRoundedRect(qx, y - 6.5, 7.5, 13, 2).lineStyle(1.2, 0xbfc5cc, 1).strokeRoundedRect(qx, y - 6.5, 7.5, 13, 2);
        g.fillStyle(0x9fd8ff, 0.95).fillRect(qx + 1.4, y - 4.6, 4.7, 7.8); g.fillStyle(0xbfc5cc, 1).fillCircle(qx + 3.75, y + 4.7, 0.8);
        this.mdPhoneRight = qx + 7.5;
      } else this.mdPhoneRight = null;
      // 5.7.38 HUD layering: a dark backing (not tappable, so it hides no balloon's tap area) keeps the icon readable when a balloon floats behind it; the icon, chips and backing all draw above the balloons
      const right = (this.mdPhoneRight != null ? this.mdPhoneRight : this.mdTvText.x + this.mdTvText.width) + 2;
      this.mdTvBack = this.add.graphics().setDepth(11.5); this.mdTvBack.fillStyle(0x10161c, 0.92).fillRoundedRect(x - 2, y - 12, right - x + 2, 24, 5);
    }
    // ---- 5.8.0 the Spark evening board (the Tesla unlock, 40 stars, from tomorrow): the end-of-day report offers "Evening: Spark"; it starts a separate ~3 game hour board of a few delivery orders.
    // Each order is one balloon with two legs (pickup, then drop-off) on the Spark-leg engine; a flat pay per delivered order; a missed leg loses the order (no pay, no dock). No stars, hidden until unlocked. ----
    mdSparkData() {   // 5.8.2: the orders come from sparkPlan (Food / Groceries / Shop, a mix picked from the date, capped in config); debug only: ?spark=food,groceries,shop forces the list
      const mm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, date = (this.today && this.today.date) || '';
      let force = null; try { const q = new URLSearchParams(location.search); if (q.has('debug') && /^[a-z,]{3,60}$/.test(q.get('spark') || '')) force = q.get('spark').split(','); } catch (e) { force = null; }
      const events = sparkPlan(date, SPARK, force).map((o) => ({ title: `Spark ${o.label}`, short: o.label, start: mm(o.at), end: mm(o.legs[o.legs.length - 1].at), pay: 'spark', legs: o.legs.map((l) => mm(l.at)), legNames: o.legs.map((l) => l.n), orderKind: o.kind, orderCents: o.cents, flexible: false, movable: false, loc: 'Spark Driver', focus: 'partial', color: o.color }));
      return { label: 'Spark evening', date, events, wakeMin: hm(SPARK.startAt), endMin: hm(SPARK.endAt), board: 'spark' };
    }
    mdSparkStart() {
      if (!this.today || !this.today.spark) return false;   // hidden until the Tesla is unlocked (today.spark is fixed at day start)
      const go = () => { if (this.mdMode === 'today') this.mdTodayStart(this.mdSparkData()); };
      if (sparkSeen()) go(); else this.mdSparkIntro(() => { if (!this.mdSaveOff()) markSparkSeen(); go(); });   // the first time: a short skippable cut scene
      return true;
    }
    mdSparkIntro(done) {   // about 3 s, tap anywhere or Skip; a simple drawn Tesla drives in with its lights on
      if (this.mdSparkIntroObjs) return;
      const objs = [], push = (o) => { objs.push(o); return o; }, F = 'system-ui, sans-serif';
      const bg = push(this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x0b1018, 1).setDepth(60).setInteractive()); bg.mdUi = true;
      const g = push(this.add.graphics().setDepth(61));
      g.fillStyle(0x151c27, 1).fillRect(0, 330, WIDTH, 120); g.fillStyle(0x23272e, 1).fillRect(0, 400, WIDTH, 70);
      g.fillStyle(0xcfd3d8, 0.8); for (let x = 6; x < WIDTH; x += 46) g.fillRect(x, 434, 24, 3);
      const car = push(this.add.graphics().setDepth(62)); car.setPosition(-110, 424);
      car.fillStyle(0xfff3b0, 0.18).fillTriangle(60, -6, 150, -22, 150, 14);   // headlight beam
      car.fillStyle(0xdfe3e8, 1).fillRoundedRect(-62, -20, 124, 24, 9).fillPoints([{ x: -38, y: -19 }, { x: -22, y: -40 }, { x: 24, y: -40 }, { x: 46, y: -19 }], true);
      car.fillStyle(0x3a4f66, 1).fillPoints([{ x: -30, y: -21 }, { x: -18, y: -37 }, { x: -2, y: -37 }, { x: -2, y: -21 }], true).fillPoints([{ x: 2, y: -21 }, { x: 2, y: -37 }, { x: 22, y: -37 }, { x: 38, y: -21 }], true);
      car.fillStyle(0x2a2d33, 1).fillCircle(-38, 4, 12).fillCircle(38, 4, 12); car.fillStyle(0x9aa0a8, 1).fillCircle(-38, 4, 5).fillCircle(38, 4, 5);
      car.fillStyle(0xffe27a, 1).fillEllipse(58, -8, 8, 6); car.fillStyle(0xe5483c, 1).fillRect(-62, -12, 5, 5);
      const fsd = this.mdSkinOn() && MD_SKINS[this.mdSkinName].fsd;
      if (fsd) {   // a tiny FSD badge on the door (block letters, white on green)
        car.fillStyle(0x1f7a3d, 1).fillRoundedRect(-14, -17, 28, 11, 3);
        car.lineStyle(1.4, 0xffffff, 1).lineBetween(-10, -15, -10, -8).lineBetween(-10, -15, -6, -15).lineBetween(-10, -11.5, -7, -11.5);   // F
        car.beginPath(); car.moveTo(-1.5, -15); car.lineTo(-4.5, -15); car.lineTo(-4.5, -11.5); car.lineTo(-1.5, -11.5); car.lineTo(-1.5, -8); car.lineTo(-4.5, -8); car.strokePath();   // S
        car.beginPath(); car.moveTo(1.5, -15); car.lineTo(1.5, -8); car.lineTo(5, -8); car.lineTo(7, -10); car.lineTo(7, -13); car.lineTo(5, -15); car.closePath(); car.strokePath();   // D
      }
      const T = (y, str, size, color, bold) => push(this.add.text(WIDTH / 2, y, str, { fontFamily: F, fontSize: size, color, fontStyle: bold ? 'bold' : 'normal', align: 'center' }).setOrigin(0.5).setDepth(62));
      const t1 = T(240, fsd ? 'FSD unlocked' : 'Tesla unlocked', '24px', '#eceae4', true).setAlpha(0), t2 = T(274, fsd ? 'Spark Driver (FSD): evening deliveries' : 'Spark Driver: evening deliveries', '13px', '#b6f2c0', false).setAlpha(0);
      T(630, 'Tap anywhere to skip', '11px', '#7d8590', false);
      const sk = push(this.add.rectangle(WIDTH - 50, 140, 64, 24, 0x1d2630, 1).setStrokeStyle(1, 0x8ecbff, 0.8).setDepth(62).setInteractive({ useHandCursor: true })); sk.mdUi = true;
      push(this.add.text(WIDTH - 50, 140, 'Skip', { fontFamily: F, fontSize: '12px', fontStyle: 'bold', color: '#bfeaff' }).setOrigin(0.5).setDepth(63));
      let over = false; const tweens = [], timers = [];
      const finish = () => { if (over) return; over = true; tweens.forEach((tw) => tw.stop()); timers.forEach((tm) => tm.remove(false)); objs.forEach((o) => o.destroy()); this.mdSparkIntroObjs = null; done(); };
      bg.on('pointerdown', finish); sk.on('pointerdown', finish);
      tweens.push(this.tweens.add({ targets: car, x: WIDTH / 2, duration: 1400, ease: 'Cubic.easeOut' }));
      tweens.push(this.tweens.add({ targets: [t1, t2], alpha: 1, duration: 450, delay: 1300 }));
      timers.push(this.time.delayedCall(3200, finish));
      this.mdSparkIntroObjs = objs;
    }
    mdSparkSummary() {   // 5.8.2: stars big (rule in config SPARK.stars), best per date saved apart from My Day, counted in Total stars; read-only runs (autoplay, debug, tests) never write
      const t = this.today, c = this.mdTodayCounts(), objs = [], F = 'system-ui, sans-serif';
      const st = sparkStars(c.won, c.total), noSave = this.mdSaveOff(), prog = recordSpark(t.date, st, c.won, { write: !noSave, nowIso: new Date().toISOString(), seed: debugSeed() });
      this.mdHatRefresh(prog, prog.newUnlocks.length > 0); this.mdUnlocksClose();
      const dim = this.add.rectangle(WIDTH / 2, 366, WIDTH - 40, 480, 0x0f1210, 0.97).setDepth(20).setStrokeStyle(2, 0x7ee08a, 0.8);
      const tx = (y, str, size, color, bold, cx = WIDTH / 2) => this.add.text(cx, y, str, { fontFamily: F, fontSize: size, color, fontStyle: bold ? 'bold' : 'normal', align: 'center' }).setOrigin(0.5).setDepth(21);
      objs.push(dim, tx(146, 'Spark evening is over', '12px', '#9a9e98'), tx(178, [1, 2, 3].map((n) => (n <= st ? '\u2605' : '\u2606')).join(' '), '36px', st ? '#f2c94c' : '#6f6d66', true));
      const btn = (x, w, label, col, fn) => { const r = this.add.rectangle(x, 146, w, 22, 0x14202a, 1).setStrokeStyle(1.5, col, 0.9).setDepth(21).setInteractive({ useHandCursor: true }); r.mdUi = true; r.on('pointerdown', fn); objs.push(r, this.add.text(x, 146, label, { fontFamily: F, fontSize: '12px', fontStyle: 'bold', color: '#bfeaff' }).setOrigin(0.5).setDepth(22)); };
      btn(WIDTH - 66, 64, 'Unlocks', 0x8ecbff, () => { if (this.mdUnlocksPanel) this.mdUnlocksClose(); else this.mdUnlocksOpen(); });
      btn(60, 64, 'Again', 0x7ee08a, () => this.mdSparkStart());
      objs.push(tx(214, `Delivered ${c.won} of ${c.total}`, '22px', '#7ee08a', true), tx(238, `Earned ${fmtMoney(this.earnedCents)}`, '13px', '#f2c94c', true));
      if (prog.valid) {   // best for this date (a replay can only raise it) and the Total over every date, My Day and Spark together
        const bt = tx(260, `Best today: ${prog.best} star${prog.best === 1 ? '' : 's'}`, '12px', '#f2c94c', true); objs.push(bt);
        if (prog.newBest) objs.push(this.add.text(bt.x + bt.width / 2 + 8, 260, 'New best!', { fontFamily: F, fontSize: '10px', color: '#7ee08a', fontStyle: 'bold' }).setOrigin(0, 0.5).setDepth(21));
        else if (noSave) objs.push(this.add.text(bt.x + bt.width / 2 + 8, 260, 'not saved', { fontFamily: F, fontSize: '10px', color: '#7d8590' }).setOrigin(0, 0.5).setDepth(21));
      }
      objs.push(tx(277, `Total stars: ${prog.total}`, '11px', '#c9d1c9', false));
      if (prog.newUnlocks.length) {   // 5.8.3: Spark stars can earn an unlock too (the 50-star white earbuds); said once, with its note (from tomorrow)
        const nu = prog.newUnlocks, line = nu.length === 1 ? `${nu[0].name}!${nu[0].note ? ' ' + nu[0].note : ''}` : `${nu.map((u) => u.name + (u.note ? ' ' + u.note : '')).join(', ')}!`;
        objs.push(tx(296, `Unlocked: ${line}`, line.length > 30 ? '12px' : '14px', '#8ee3ff', true));
      } else if (prog.next) objs.push(tx(296, `Next unlock: ${prog.next.name}, ${Math.min(prog.total, prog.next.stars)}/${prog.next.stars} stars`, '10px', '#8ecbff', false));
      else if (prog.reached.length) objs.push(tx(296, 'All unlocks earned', '10px', '#8ee3a0', false));
      t.items.forEach((it, i) => { const won = it.state === 'won'; objs.push(tx(322 + i * 22, `${i + 1}. ${it.short}  ${won ? '+' + fmtMoney(it.paid || 0) : 'missed'}`, '13px', won ? '#eceae4' : '#7d8590', won)); });
      const need2 = Math.ceil(c.total * SPARK.stars.twoFrac);
      objs.push(tx(520, `\u2605 any order  \u00b7  \u2605\u2605 ${need2} of ${c.total}  \u00b7  \u2605\u2605\u2605 all ${c.total}`, '10px', '#9a9e98'), tx(560, `Wallet ${fmtMoney(this.wallet.cents)}`, '13px', '#f2c94c', true), tx(580, 'A missed order pays nothing and costs nothing', '10px', '#9a9e98'), tx(594, 'Open + Balloon, then Load my calendar day, for a new day', '10px', '#7d8590'));
      t.summary = { board: 'spark', progress: prog, stars: st, starNotes: [], won: c.won, total: c.total, cents: this.dayCents, earnedCents: this.earnedCents, spentCents: 0, objs };
      Rec.event(this.time.now, 'myday-summary', { won: c.won, total: c.total, cents: this.dayCents, board: 'spark', stars: st });
      this.mdTodayUi();
    }
    // ---- 5.7.38 the Unlocks screen: read only, closes with x, swallows every tap inside it (the player never moves). Opened by a small "Unlocks" button on the end-of-day report
    // and by a star-total chip on the play screen. "from tomorrow" marks an unlock earned at today's report whose perk starts next day. ----
    mdUnlocksClose() { if (this.mdUnlocksPanel) { for (const o of this.mdUnlocksPanel) o.destroy(); this.mdUnlocksPanel = null; } }
    mdUnlocksOpen() {
      this.mdUnlocksClose();
      const total = this.mdStarTotal || 0, rows = unlockRows(total, [...(this.mdFromTomorrow || [])]), bar = unlockBar(total), objs = [], push = (o) => { objs.push(o); return o; };
      const T = (x, y, str, size, color, bold, ox = 0.5) => push(this.add.text(x, y, str, { fontFamily: 'system-ui, sans-serif', fontSize: size, color, fontStyle: bold ? 'bold' : 'normal' }).setOrigin(ox, 0.5).setDepth(42));
      const bg = push(this.add.rectangle(WIDTH / 2, 366, WIDTH - 40, 480, 0x0f1210, 0.99).setStrokeStyle(2, 0x8ecbff, 0.85).setDepth(40).setInteractive()); bg.mdUi = true;   // swallows taps inside the panel
      T(WIDTH / 2, 148, 'Unlocks', '17px', '#eceae4', true);
      const x = push(this.add.rectangle(WIDTH - 44, 148, 30, 26, 0x1d2630, 1).setStrokeStyle(1, 0x8ecbff, 0.8).setDepth(41).setInteractive({ useHandCursor: true })); x.mdUi = true;
      x.on('pointerdown', () => this.mdUnlocksClose()); T(WIDTH - 44, 148, '\u00d7', '20px', '#bfeaff', true);
      T(WIDTH / 2, 178, `Total stars: ${total}`, '13px', '#f2c94c', true);
      const bx = 50, bw = WIDTH - 100, g = push(this.add.graphics().setDepth(41));
      g.fillStyle(0x24302b, 1).fillRoundedRect(bx, 192, bw, 10, 5); if (bar.frac > 0) g.fillStyle(bar.next ? 0x8ecbff : 0x7ee08a, 1).fillRoundedRect(bx, 192, Math.max(10, bw * bar.frac), 10, 5);
      T(WIDTH / 2, 216, bar.label, '11px', bar.next ? '#8ecbff' : '#8ee3a0', false);
      rows.forEach((r, i) => {
        const step = rows.length > 8 ? 38 : rows.length > 7 ? 42 : rows.length > 6 ? 48 : 56, cy = 262 + i * step + (rows.length > 6 ? 0 : 4), on = r.earned, ew = WIDTH - 68;
        push(this.add.rectangle(WIDTH / 2, cy, ew, step - 6, on ? 0x1d2b20 : 0x1a1a18, 1).setStrokeStyle(r.isNext ? 2 : 1.2, on ? 0x7ee08a : r.isNext ? 0x8ecbff : 0x4a4a46, 1).setDepth(41));
        drawUnlockMark(g, r.id, 62, cy, on);
        const o1 = step < 40 ? 7 : 8, o2 = step < 40 ? 8 : 9;   // 5.8.6: nine rows (step 38) sit a hair tighter
        T(92, cy - o1, r.name, '14px', on ? '#eceae4' : '#8a8a84', true, 0);
        T(92, cy + o2, `${r.stars} stars`, '11px', on ? '#9ad7a3' : '#7d8590', false, 0);
        if (r.fromTomorrow) { T(WIDTH - 46, cy - o1 - 1, 'Earned', '12px', '#7ee08a', true, 1); T(WIDTH - 46, cy + o2 + 1, 'from tomorrow', '11px', '#ffb866', true, 1); }
        else if (on) T(WIDTH - 46, cy, 'Earned', '12px', '#7ee08a', true, 1);
        else { T(WIDTH - 46, cy - o1 - 1, 'Locked', '12px', '#8a8a84', true, 1); T(WIDTH - 46, cy + o2 + 1, `${r.left} to go`, '11px', r.isNext ? '#8ecbff' : '#7d8590', false, 1); }
      });
      g.setDepth(42);
      this.mdUnlocksPanel = objs;
    }
    // the star-total chip on the play screen (under the hat chip); it opens the Unlocks screen
    mdStarChipDestroy() { for (const o of [this.mdStarChip, this.mdStarChipText, this.mdStarChipG]) if (o) o.destroy(); this.mdStarChip = this.mdStarChipText = this.mdStarChipG = null; }
    mdStarChipSync() {
      const want = !!(this.mdMode === 'today' && this.today && !this.today.over && !this.today.summary);
      if (!want) { this.mdStarChipDestroy(); return; }
      if (!this.mdStarChip) {
        const cx = 60, cy = 86, g = this.add.graphics().setDepth(12);
        this.mdStarChip = this.add.rectangle(cx, cy, 84, 22, 0x14202a, 0.96).setStrokeStyle(1.5, 0xc9a227, 0.9).setDepth(11).setInteractive({ useHandCursor: true });
        this.mdStarChip.mdUi = true; this.mdStarChip.on('pointerdown', () => { if (this.mdUnlocksPanel) this.mdUnlocksClose(); else this.mdUnlocksOpen(); });
        g.fillStyle(0xf2c94c, 1); const sx = cx - 33, pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.6 : 6, a = -Math.PI / 2 + k * Math.PI / 5; pts.push({ x: sx + r * Math.cos(a), y: cy + r * Math.sin(a) }); } g.fillPoints(pts, true);
        this.mdStarChipG = g;
        this.mdStarChipText = this.add.text(cx + 9, cy, '', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#f2e2a0' }).setOrigin(0.5).setDepth(13);
      }
      const txt = `Unlocks ${this.mdStarTotal || 0}`; if (this.mdStarChipText.text !== txt) this.mdStarChipText.setText(txt);
    }
    mdHatChipDestroy() { for (const o of [this.mdHatChip, this.mdHatChipText]) if (o) o.destroy(); this.mdHatChip = this.mdHatChipText = null; }
    mdHatChipSync() {
      const want = !!(this.mdHatWorn && this.mdMode === 'today' && this.today);
      if (!want) { this.mdHatChipDestroy(); return; }
      if (!this.mdHatChip) {
        const cx = 60, cy = 62;
        this.mdHatChip = this.add.rectangle(cx, cy, 84, 22, 0x14202a, 0.98).setStrokeStyle(1.5, 0x7fd4ff, 0.9).setDepth(11).setInteractive({ useHandCursor: true });
        this.mdHatChip.mdUi = true; this.mdHatChip.on('pointerdown', () => this.mdHatToggle());
        this.mdHatChipText = this.add.text(cx, cy, '', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#bfeaff' }).setOrigin(0.5).setDepth(12);
      }
      const on = this.mdHatWorn !== HAT_NONE, h = hatsReached(this.mdHatReached).find((u) => u.id === this.mdHatWorn);
      const txt = on ? `Hat: ${h ? h.chip : ''}` : 'Hat: none';
      if (this.mdHatChipText.text !== txt) this.mdHatChipText.setText(txt);
      this.mdHatChip.setAlpha(on ? 1 : 0.65); this.mdHatChipText.setAlpha(on ? 1 : 0.65);
    }
    mdSaveOff() {   // 5.7.31: autoplay and test runs never write saved progress (?save=1 forces saving, for testing the saving itself)
      let q = null; try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
      if (this.mdAutoOn || (this.today && this.today.autoUsed)) return true;   // autoplay always wins, even over ?save=1
      if (q && q.get('save') === '1') return false;
      if (this.mdSkinOn() || this.mdTaint || (this.today && this.today.skinUsed)) return true;   // 5.8.7: a day played in a skin never writes stars unless ?save=1
      let wd = false; try { wd = !!navigator.webdriver; } catch (e) { wd = false; }
      return !!((q && (q.has('debug') || q.get('nosave') === '1')) || wd);
    }
    mdTodayShowSummary() {   // the day is over: "You won X of N" with every balloon, won ones in color
      if (this.mdFakesAuto()) { if (this.today && !this.today.summary) this.today.summary = { fakes: true }; return; }   // 5.9.1: the autoplay demo has no score panel
      if (this.mdCompareOn && this.mdCompareOn()) { if (this.today && !this.today.summary) this.today.summary = { compare: true }; return; }   // 5.10.2: the compare end card is the score
      if (this.today && this.today.board === 'spark') return this.mdSparkSummary();
      if (this.mdAutoOn && this.today && this.today.spark) { let on = false; try { on = new URLSearchParams(location.search).get('autospark') === '1'; } catch (e) { on = false; } if (on) this.time.delayedCall(4000, () => { if (this.mdAutoOn && this.today && this.today.over && !this.today.board) this.mdSparkStart(); }); }   // 5.8.2: ?auto=1&autospark=1 plays the evening after the day (read only: autoplay never saves)
      const t = this.today, c = this.mdTodayCounts(), objs = [];
      const dim = this.add.rectangle(WIDTH / 2, 366, WIDTH - 40, 480, 0x0f1210, 0.97).setDepth(20).setStrokeStyle(2, 0xc9a227, 0.8);
      const tx = (y, str, size, color, bold, cx = WIDTH / 2) => this.add.text(cx, y, str, { fontFamily: 'system-ui, sans-serif', fontSize: size, color, fontStyle: bold ? 'bold' : 'normal', align: 'center' }).setOrigin(0.5).setDepth(21);
      const st = starsFor(t.items, t.tvs, t.phone);
      const noSave = this.mdSaveOff(), prog = recordDay(t.date, st.stars, this.saraSmiles || 0, { write: !noSave, nowIso: new Date().toISOString(), seed: debugSeed() });   // 5.7.31: saved stars (autoplay and test runs only read)
      this.mdStarChipSync(); this.mdUnlocksClose();
      const ub = this.add.rectangle(WIDTH - 66, 146, 64, 22, 0x14202a, 1).setStrokeStyle(1.5, 0x8ecbff, 0.9).setDepth(21).setInteractive({ useHandCursor: true }); ub.mdUi = true;   // 5.7.38 the Unlocks button
      ub.on('pointerdown', () => { if (this.mdUnlocksPanel) this.mdUnlocksClose(); else this.mdUnlocksOpen(); });
      const ubt = this.add.text(WIDTH - 66, 146, 'Unlocks', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#bfeaff' }).setOrigin(0.5).setDepth(22);
      const starStr = [1, 2, 3].map((n) => (n <= st.stars ? '\u2605' : '\u2606')).join(' ');   // 5.7.27: 1 to 3 stars, shown big
      objs.push(dim, tx(146, `${t.label} is over`, '12px', '#9a9e98'), tx(178, starStr, '36px', st.stars ? '#f2c94c' : '#6f6d66', true), tx(214, `You won ${c.won} of ${c.total}`, '22px', '#f2c94c', true));
      objs.push(ub, ubt);
      if (t.spark) { const sb = this.add.rectangle(84, 146, this.mdSkinOn() && MD_SKINS[this.mdSkinName].fsd ? 128 : 104, 22, 0x10261a, 1).setStrokeStyle(1.5, 0x7ee08a, 0.9).setDepth(21).setInteractive({ useHandCursor: true }); sb.mdUi = true; sb.on('pointerdown', () => this.mdSparkStart());   // 5.8.0 the Tesla is unlocked: the evening choice
        objs.push(sb, this.add.text(84, 146, this.mdSkinOn() && MD_SKINS[this.mdSkinName].fsd ? 'Evening: Spark (FSD)' : 'Evening: Spark', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#b6f2c0' }).setOrigin(0.5).setDepth(22)); }
      const spent = (this.dockedCents ? `  \u00b7  Docked ${fmtMoney(this.dockedCents)}` : '') + (this.spentCents ? `  \u00b7  Spent ${fmtMoney(this.spentCents)}  \u00b7  Net ${fmtMoney(this.dayCents)}` : '');
      objs.push(tx(238, `Earned ${fmtMoney(this.earnedCents)}${spent}`, '13px', '#7ee08a', true));   // 5.7.20: the day's pay
      const carrySave = this.mdStartSave ? this.mdStartSave(noSave) : { saved: false };
      if (this.mdStartBal) {   // 5.9.9: start-of-day balance and the change (up or down)
        this.mdStartLineDraw();
        const change = this.mdStartLineStr();
        if (change) objs.push(tx(548, change, '12px', '#f2c94c', true));
      }
      if (prog.valid) {   // 5.7.31: best for this date (a replay can only raise it) and the Total stars over every date played
        const bt = tx(260, `Best today: ${prog.best} star${prog.best === 1 ? '' : 's'}`, '12px', '#f2c94c', true); objs.push(bt);
        if (prog.newBest) objs.push(this.add.text(bt.x + bt.width / 2 + 8, 260, 'New best!', { fontFamily: 'system-ui, sans-serif', fontSize: '10px', color: '#7ee08a', fontStyle: 'bold' }).setOrigin(0, 0.5).setDepth(21));
        else if (noSave) objs.push(this.add.text(bt.x + bt.width / 2 + 8, 260, 'not saved', { fontFamily: 'system-ui, sans-serif', fontSize: '10px', color: '#7d8590' }).setOrigin(0, 0.5).setDepth(21));
        objs.push(tx(277, `Total stars: ${prog.total}`, '11px', '#c9d1c9', false));
        if (prog.newUnlocks.length) {   // 5.7.34: an unlock that starts later says so, e.g. "Unlocked: 2nd TV! (from tomorrow)"
          const nu = prog.newUnlocks, line = nu.length === 1 ? `${nu[0].name}!${nu[0].note ? ' ' + nu[0].note : ''}` : `${nu.map((u) => u.name + (u.note ? ' ' + u.note : '')).join(', ')}!`;
          objs.push(tx(295, `Unlocked: ${line}`, line.length > 30 ? '12px' : '14px', '#8ee3ff', true));
        }   // 5.7.32: said once, the moment the total reaches it
        else if (prog.next) objs.push(tx(294, `Next unlock: ${prog.next.name}, ${Math.min(prog.total, prog.next.stars)}/${prog.next.stars} stars`, '10px', '#8ecbff', false));
        else if (prog.reached.length) objs.push(tx(294, 'All unlocks earned', '10px', '#8ee3a0', false));   // 5.7.35: nothing left to earn
        this.mdHatRefresh(prog, prog.newUnlocks.length > 0);
      }
      const g = this.add.graphics().setDepth(21); objs.push(g);
      t.items.forEach((it, i) => {
        const x = 70 + (i % 4) * 83, y = 322 + Math.floor(i / 4) * 62, won = it.state === 'won', col = parseInt(it.color.slice(1), 16);
        if (won) g.fillStyle(col, 1).fillEllipse(x, y, 30, 36); else g.fillStyle(0x6f6d66, 0.25).fillEllipse(x, y, 30, 36).lineStyle(1.5, 0x6f6d66, 0.9).strokeEllipse(x, y, 30, 36);
        g.lineStyle(1, 0x9a9890, 0.8).lineBetween(x, y + 18, x - 2, y + 28);
        // 5.7.28: each label sits under its own balloon (they were all centred on the screen and piled up), shrunk to fit its 83px column
        const lbl = tx(y + 34, (won ? '' : 'x ') + it.short + (won && it.paid ? ` ${fmtMoney(it.paid).replace('.00', '')}` : '') + (it.spent ? ` -${fmtMoney(it.spent).replace('.00', '')}` : ''), '10px', won ? '#eceae4' : '#7d8590', false, x);
        if (lbl.width > 80) lbl.setScale(80 / lbl.width);
        objs.push(lbl);
      });
      objs.push(tx(560, `Wallet ${fmtMoney(this.wallet.cents)}`, '13px', '#f2c94c', true));
      const smilesTxt = ((this.saraSmiles || 0) > 0 || t.items.some((i) => i.lockMins)) ? `Sara smiles: ${this.saraSmiles || 0}` + (prog.valid && prog.bestSmiles > (this.saraSmiles || 0) ? `  \u00b7  best ${prog.bestSmiles}` : '') : '';   // 5.7.30: bonus taps on Lights; no money, no stars
      const catTxt = t.cat ? `Cat saves: ${t.cat.saves}/${CAT.savesPerDay}` : '';   // 5.7.36: only on a day the cat was out
      const pingTxt = t.earbuds ? `Pings: ${t.earbuds.pings}/${t.earbuds.cap || EARBUDS.pingsPerDay}` : '';   // 5.8.3: only on a day the white earbuds were in
      if (smilesTxt || catTxt || pingTxt) objs.push(tx(577, [smilesTxt, catTxt, pingTxt].filter(Boolean).join('  \u00b7  '), '11px', smilesTxt ? '#ff9fbd' : catTxt ? '#ffb866' : '#9ad7ff', true));
      objs.push(tx(594, 'Open + Balloon, then Load my calendar day, to play again', '10px', '#7d8590'));
      t.summary = { progress: prog, smiles: this.saraSmiles || 0, stars: st.stars, starNotes: st.notes, won: c.won, total: c.total, cents: this.dayCents, earnedCents: this.earnedCents, spentCents: this.spentCents, start: this.mdStartState ? this.mdStartState() : null, carrySaved: !!(carrySave && carrySave.saved), objs };
      Rec.event(this.time.now, 'myday-summary', { won: c.won, total: c.total, cents: this.dayCents });
      this.mdTodayUi();
    }
    mdTodayDraw() {
      const t = this.today; if (!t || !this.mdClockText) return;
      this.mdLunchUiTick();
      if (this.mdStartBal) this.mdStartLineDraw();
      if (this.mdPathCaptionDraw) this.mdPathCaptionDraw();   // 5.10.2: also clears the caption when the compare end card takes over
      const c = this.mdTodayCounts();
      this.mdClockText.setText(`${t.label.split(' ')[0]} ${fmtClock(t.clock)}${t.over ? ' \u00b7 over' : ''}`);
      if (!t.over && this.mdLockedTo) {
        const left = this.mdCommitLeft(), kind = this.mdLockedTo.commitKind === 'ref' ? 'game' : 'lock';
        this.mdSumText.setText(`LOCKED \u00b7 ${this.mdLockedTo.short} \u00b7 ${fmtLeft(left)} left`).setColor('#ffb74d');
      } else {
        this.mdSumText.setText(t.over ? `You won ${c.won} of ${c.total}` : `won ${c.won}  lost ${c.lost}  ${c.waiting} to come`).setColor('#9a9e98');
      }
      const y = hourY(t.clock / 60), g = this.mdMarker; g.clear();
      g.lineStyle(1, 0x38c7e0, 0.18).lineBetween(30, y, WIDTH - WALL, y);
      g.fillStyle(0x38c7e0, 0.95).fillTriangle(8, y - 5, 8, y + 5, 17, y);
      g.lineStyle(2, 0x38c7e0, 0.9).lineBetween(16, y, 60, y);
      t.items.forEach((it, i) => {
        const tx = this.mdLegend[i]; if (!tx) return;   // 5.9.0: fakes are not listed (so the reveal is not spoiled, and the 15 real rows stay as they are)
        const pre = it.state === 'won' ? '+ ' : it.state === 'lost' ? 'x ' : it.state === 'up' ? '> ' : '  ';
        const txt = `${pre}${it.allDay ? 'all day' : fmtShort(it.start)} ${it.title}`;
        if (tx.text !== txt) tx.setText(txt);
        tx.setAlpha(it.state === 'won' ? 0.5 : it.state === 'lost' ? 0.55 : it.state === 'up' ? 1 : 0.75);
      });
      // the tray under the floor: one slot per event, filled in the balloon's color as each is won (real balloons only)
      const score = (it) => it && !it.mdFake && !it.mdWhoRoutine && !it.mdWhoCommute;
      const reals = (this.mdTodayScoreItems ? this.mdTodayScoreItems() : t.items.filter(score));
      const wonReals = (t.wonOrder || []).map((i) => t.items[i]).filter(score);
      const n = reals.length, w = 21, x0 = (WIDTH - n * w) / 2 + w / 2, ty = FLOOR_Y + 40, tg = this.mdTray; tg.clear();
      for (let i = 0; i < n; i++) {
        const x = x0 + i * w, won = i < wonReals.length, it = wonReals[i];
        if (won && it) { tg.fillStyle(parseInt(it.color.slice(1), 16), 1).fillEllipse(x, ty, 14, 17); tg.fillStyle(0xffffff, 0.3).fillEllipse(x - 2, ty - 3, 4, 6); tg.lineStyle(1, 0x9a9890, 0.7).lineBetween(x, ty + 9, x - 1, ty + 14); }
        else tg.lineStyle(1, 0x6f6d66, 0.5).strokeEllipse(x, ty, 14, 17);
      }
      this.mdTrayText.setText(`WON ${wonReals.length} / ${n}`);
    }
    mdFrame() {
      if (!this.mdLabels) return;
      this.mdMoneyFrame();
      const live = new Set(), on = dayTimersOn();
      if (!this.mdGround) this.mdGround = new Map();
      for (const b of this.balloons) {
        if (b.mdItem == null) continue;
        live.add(b.mdItem);
        let t = this.mdLabels.get(b.mdItem);
        if (!t) { t = this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#ffffff', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(7); this.mdLabels.set(b.mdItem, t); }
        const txt = on || !b.mdName ? (b.mdText || '') : b.mdName;
        if (t.text !== txt) t.setText(txt);
        t.setPosition(b.body.center.x, b.body.center.y).setVisible(true);
        // the second timer: seconds until it reaches the floor (counts down while it falls, jumps up on a touch)
        let g = this.mdGround.get(b.mdItem);
        if (!g) { g = this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#eceae4', stroke: '#0f1210', strokeThickness: 4 }).setOrigin(0.5, 1).setDepth(7.5); this.mdGround.set(b.mdItem, g); }
        const gs = this.mdGroundSecs(b);
        b.mdGroundS = gs;
        if (on && Number.isFinite(gs)) {
          g.setText(`${gs < 10 ? gs.toFixed(1) : Math.round(gs)}s`).setColor(gs < 1.5 ? '#ff6b6b' : (gs < 4 ? '#f2c94c' : '#eceae4'));
          g.setPosition(Math.min(WIDTH - 30, Math.max(30, b.body.center.x)), b.body.center.y - b.r - 8).setVisible(true);
        } else g.setVisible(false);
      }
      for (const [id, t] of this.mdLabels) if (!live.has(id)) { t.destroy(); this.mdLabels.delete(id); }
      for (const [id, t] of this.mdGround) if (!live.has(id)) { t.destroy(); this.mdGround.delete(id); }
    }
    applyUi() {
      super.applyUi();
      if (!this.mdLabels) return;
      this.hitsText.setText(`${this.balloons.length} up`);   // Today: the same count (balloons in the air)
      this.bestText.setVisible(false);
      this.chipTexts.forEach((t) => t.setVisible(false));
    }
  };
  attachScroll(Scene.prototype);
  attachLaw(Scene.prototype);
  attachStore(Scene.prototype);
  attachCal(Scene.prototype);
  return Scene;
}

// ---- the page side: entry / Back buttons everywhere, the "+ Balloon" panel only on the My Day board ----
export function bindMyDay(getScene) {
  const $ = (id) => document.getElementById(id);
  const on = isMyDay();
  const go = (fn) => () => { const u = new URL(location.href); fn(u.searchParams); location.href = u.toString(); };
  const entry = $('myday-btn'), back = $('myday-back'), addBtn = $('myday-add-btn');
  if (entry) { entry.hidden = on; entry.onclick = go((q) => q.set('board', 'myday')); }
  if (!on) return;
  if (back) { back.hidden = false; back.onclick = isMyDayPath() ? () => { location.href = new URL('../', location.href).toString(); } : go((q) => q.delete('board')); }
  if (addBtn) addBtn.hidden = false;
  const panel = $('myday-panel');
  if (!panel || !addBtn) return;

  const form = { color: 0, hours: MYDAY_HOURS_DEFAULT, name: '' };
  let editId = null, clearArmed = 0;
  const sw = $('md-swatches'), list = $('md-list'), nameIn = $('md-name'), hoursIn = $('md-hours');
  MYDAY_COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'md-sw'; b.style.background = c.color; b.dataset.i = String(i); b.setAttribute('aria-label', c.label); b.setAttribute('aria-pressed', 'false');
    sw.appendChild(b);
  });
  const sc = () => getScene();
  const label = (it) => (it.name ? `${it.name} \u00b7 ${it.hours} h` : `${MYDAY_COLORS[it.color].label} \u00b7 ${it.hours} h`);
  const renderToday = (s) => {
    const t = s && s.today;
    panel.classList.toggle('today', !!t); $('md-today').hidden = !t;
    const ld = $('md-today-load'); ld.disabled = !!(s && s.mdTodayMsg === 'Loading\u2026'); ld.textContent = s && s.mdTodayMsg ? s.mdTodayMsg : 'Load my calendar day';
    const sl = $('md-spark-load'); if (sl) sl.disabled = ld.disabled;
    const au = $('md-auto'); if (au) { const driving = !!(s && s.mdAutoOn && s.mdPilot && s.mdPilot.drive && t && !t.over); au.textContent = driving ? 'Stop autoplay' : 'Autoplay my day'; au.disabled = ld.disabled; }
    const rp = $('md-report'); if (rp) rp.hidden = !(s && ((s.mdPilot && s.mdPilot.report) || (t && t.over)));
    if (!t) return;
    const c = s.mdTodayCounts();
    $('md-today-title').textContent = `${t.label} \u00b7 ${t.total > t.items.length ? `first ${t.items.length} of ${t.total}` : `${t.items.length} events`}`;
    $('md-today-sum').textContent = t.over ? `You won ${c.won} of ${c.total} \u00b7 ${fmtMoney(s.dayCents || 0)}` : `${fmtClock(t.clock)} \u00b7 won ${c.won} \u00b7 lost ${c.lost} \u00b7 ${c.up} up \u00b7 ${c.waiting} to come \u00b7 ${fmtMoney(s.dayCents || 0)}`;
    const ul = $('md-today-list'); ul.textContent = '';
    for (const it of t.items) {
      const li = document.createElement('li'); li.dataset.idx = String(it.idx);
      const dot = document.createElement('span'); dot.className = 'md-dot'; dot.style.background = it.color;
      const nm = document.createElement('span'); nm.className = 'md-row-name'; nm.textContent = `${it.allDay ? 'all day' : fmtShort(it.start) + '\u2013' + fmtShort(it.end)} ${it.title}`;
      const st = document.createElement('span'); st.className = 'md-row-state'; st.textContent = it.state === 'waiting' ? 'later' : (it.state === 'up' && it.putBack ? 'retry' : it.state);
      li.append(dot, nm, st);
      if (it.state === 'lost' && t.clock < it.end && !t.over) { const put = document.createElement('button'); put.type = 'button'; put.className = 'md-btn md-row-put'; put.dataset.tput = String(it.idx); put.textContent = 'Put back'; li.append(put); }
      ul.appendChild(li);
    }
  };
  const render = () => {
    const s = sc(); renderToday(s);
    if ($('md-skin') && s && s.mdSkinOn && document.activeElement !== $('md-skin')) $('md-skin').value = s.mdSkinName || 'normal';
    const tn = getTune(); if (document.activeElement !== $('md-fall')) $('md-fall').value = String(tn.dayFall); if (document.activeElement !== $('md-bounce')) $('md-bounce').value = String(tn.dayLift); if ($('md-timers')) $('md-timers').checked = Number(tn.dayTimers) !== 0; const items = s && s.mdItems ? s.mdItems : [];
    if (editId != null && !items.some((x) => x.id === editId)) editId = null;
    const full = items.length >= MYDAY_MAX;
    $('md-title').textContent = editId != null ? 'Edit balloon' : 'New balloon';
    $('md-add').hidden = editId != null; $('md-done').hidden = editId == null; $('md-delete').hidden = editId == null;
    $('md-add').disabled = full; $('md-add').textContent = full ? `Full (${MYDAY_MAX})` : 'Add balloon';
    sw.querySelectorAll('.md-sw').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === form.color)));
    hoursIn.value = String(form.hours); $('md-hours-val').textContent = `${form.hours} h`;
    if (document.activeElement !== nameIn) nameIn.value = form.name;
    $('md-count').textContent = `${items.length} of ${MYDAY_MAX}` + (s ? ` \u00b7 ${s.mdUpCount()} up` : '');
    $('md-clear').textContent = clearArmed ? 'Tap again to clear' : 'Clear all';
    list.textContent = '';
    for (const it of items) {
      const up = s && s.mdIsUp(it.id);
      const li = document.createElement('li'); li.dataset.id = String(it.id); li.setAttribute('aria-selected', String(it.id === editId));
      const dot = document.createElement('span'); dot.className = 'md-dot'; dot.style.background = MYDAY_COLORS[it.color].color;
      const nm = document.createElement('span'); nm.className = 'md-row-name'; nm.textContent = label(it);
      li.append(dot, nm);
      if (up) { const st = document.createElement('span'); st.className = 'md-row-state'; st.textContent = 'up'; li.append(st); }
      else { const put = document.createElement('button'); put.type = 'button'; put.className = 'md-btn md-row-put'; put.dataset.put = String(it.id); put.textContent = 'Put back'; li.append(put); }
      list.appendChild(li);
    }
  };
  onDayChange(render);
  const setOpen = (open) => {
    panel.hidden = !open; addBtn.setAttribute('aria-expanded', String(open));
    if (open) { const t = $('tune-panel'); if (t && !t.hidden) { const g = $('tune-close'); if (g) g.click(); } render(); }
  };
  addBtn.addEventListener('click', () => setOpen(panel.hidden));
  $('md-close').addEventListener('click', () => setOpen(false));
  document.addEventListener('click', (e) => { if (!panel.hidden && e.target.closest && e.target.closest('#settings-btn')) setOpen(false); }, true); // the gear closes this panel; the tune panel opens as usual
  sw.addEventListener('click', (e) => { const b = e.target.closest('.md-sw'); if (!b) return; form.color = Number(b.dataset.i); if (editId != null) sc().mdUpdate(editId, { color: form.color }); render(); });
  const setHours = (h) => { form.hours = clampHours(h); if (editId != null) sc().mdUpdate(editId, { hours: form.hours }); render(); };
  hoursIn.addEventListener('input', () => setHours(hoursIn.value));
  $('md-minus').addEventListener('click', () => setHours(form.hours - 1));
  $('md-plus').addEventListener('click', () => setHours(form.hours + 1));
  nameIn.addEventListener('input', () => { form.name = nameIn.value; if (editId != null) sc().mdUpdate(editId, { name: form.name }); });
  $('md-add').addEventListener('click', () => { if (sc().mdAdd(form)) { form.name = ''; nameIn.value = ''; } render(); });
  $('md-done').addEventListener('click', () => { editId = null; form.name = ''; nameIn.value = ''; render(); });
  $('md-delete').addEventListener('click', () => { if (editId != null) sc().mdDelete(editId); editId = null; form.name = ''; nameIn.value = ''; render(); });
  $('md-clear').addEventListener('click', () => {
    if (!clearArmed) { clearArmed = setTimeout(() => { clearArmed = 0; render(); }, 3000); render(); return; }
    clearTimeout(clearArmed); clearArmed = 0; editId = null; sc().mdClear(); render();
  });
  $('md-fall').addEventListener('input', () => setTune('dayFall', Number($('md-fall').value)));
  $('md-bounce').addEventListener('input', () => setTune('dayLift', Number($('md-bounce').value)));
  if ($('md-skin')) { const sel = $('md-skin'); for (const [k, d] of Object.entries(MD_SKINS)) { const o = document.createElement('option'); o.value = k; o.textContent = d.label; sel.appendChild(o); }
    sel.addEventListener('change', () => { const s = sc(); if (s) s.mdSkinSet(sel.value, true); }); }   // 5.8.7 the Skin picker (Normal / Dean), remembered in balloon3.skin.v1
  $('md-timers').addEventListener('change', () => setTune('dayTimers', $('md-timers').checked ? 1 : 0));
  $('md-today-load').addEventListener('click', () => { const s = sc(); if (s) { s.mdAutoOn = false; s.mdTodayLoad(); } render(); });
  $('md-spark-load').addEventListener('click', () => { const s = sc(); if (s) { s.mdAutoOn = false; s.mdTodayLoad('spark'); } render(); });
  if ($('md-auto')) $('md-auto').addEventListener('click', () => { const s = sc(); if (!s) return; if (s.mdAutoOn && s.mdPilot && s.mdPilot.drive && s.today && !s.today.over) s.mdAutoStop(); else { s.mdAutoStart(); setOpen(false); } render(); });
  if ($('md-report')) $('md-report').addEventListener('click', () => { const s = sc(); const r = s && ((s.mdPilot && s.mdPilot.report) || s.mdLastReport()); if (r) { showReport(r); setOpen(false); } });
  $('md-today-stop').addEventListener('click', () => { const s = sc(); if (s) { s.mdAutoOn = false; s.mdTodayStop(true); } render(); });
  $('md-today-list').addEventListener('click', (e) => { const p = e.target.closest('[data-tput]'); if (p) { sc().mdTodayPutBack(Number(p.dataset.tput)); render(); } });
  setInterval(() => { if (!panel.hidden && sc() && sc().today) renderToday(sc()); }, 1000);   // the clock line in the panel
  list.addEventListener('click', (e) => {
    const put = e.target.closest('[data-put]');
    if (put) { sc().mdRespawn(Number(put.dataset.put)); return; }
    const li = e.target.closest('li'); if (!li) return;
    const it = sc().mdItems.find((x) => x.id === Number(li.dataset.id)); if (!it) return;
    editId = it.id; form.color = it.color; form.hours = it.hours; form.name = it.name; nameIn.value = it.name; render();
  });
  render();
}
