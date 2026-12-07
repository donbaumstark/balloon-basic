import { TAPS, TVS, STARS, SPEED_MUL } from './config.js?v=20261201v5ckc';
// 5.7.24: location decides placed vs flexible (Don, t705u, "Location."). Color still sets category and default focus.
// IMPORTANT: no calendar connector returns colorId (Google Calendar, Google Calendar-xai and Zapier were all checked on Dec 4, 2026), so the
// colorId on each today.json event comes from Don's color key (GAM-54, applied by hand, field gcolor), not a live read. If a live colorId ever
// appears on an event (e.colorId) it wins over gcolor.
// Each color gives DEFAULTS for category, movable vs fixed, and focus. Placed vs flexible is NOT taken from the color: a balloon is
// PLACED (can clash, keeps its location) when its calendar event has a real location, and FLEXIBLE (no location, never a rival) when it
// has none. Work (the anchor) and work-special balloons that pause Work stay placed at home. Every default can be overridden per balloon
// in today.json with: flexible, movable, category, focus, exclusive, keepLoc, loc, anchor, lockException, commitMins (+ overrideNote).
//  flexible = optional, no place, never a rival, so it never knocks out or is knocked out by a located or full-focus event. He can catch
//  it alongside other balloons or skip it (low priority). Not catching it is not a miss he is blamed for.
//  clear = placed vs flexible is settled (by location, or by the Work / pausesWork exception). Other open questions can still be listed.
// 5.7.24 commitment (Don, t706u): once he starts a ref game he is committed for the rest of that game; once he arrives at Lights he is
// locked there for COMMIT.lightsMins game minutes (a tunable constant). He cannot leave, undo, or catch anything else until it lifts.
export const COMMIT = {
  lightsMins: 15,   // game minutes locked at Lights after he arrives; change this one number
};
export const GCOLOR_IDS = { lavender: '1', sage: '2', grape: '3', flamingo: '4', banana: '5', tangerine: '6', peacock: '7', graphite: '8', blueberry: '9', basil: '10', tomato: '11', default: 'default' };
export const COLOR_RULES = {
  '11': { name: 'Tomato (red)', hex: '#D50000', category: 'info', movable: true, focus: 'partial', note: 'Don: red is often info-only or optional (TV shows). 5.7.24: placed vs flexible comes from location, not this color.' },
  '7': { name: 'Peacock', hex: '#039BE5', category: 'action', movable: true, focus: 'partial', note: 'important action items: ref games (fixed, full focus, at a field) and also Dashcam / Project photo' },
  '6': { name: 'Tangerine', hex: '#F4511E', category: 'meeting', movable: false, focus: 'full', meeting: true, note: 'Don (5.7.26): orange = meetings, focus balloons (cameras on), except Lunch and PTO. Once he touches one he is locked to it until it ends (like a ref); Work is held at the top by a string and keeps paying; a meeting that lands snaps the string and docks its length at workHourly.' },
  '3': { name: 'Grape', hex: '#8E24AA', category: 'task', movable: true, focus: 'partial', note: 'To Do List; no place in the calendar, so flexible as of 5.7.24' },
  '8': { name: 'Graphite', hex: '#616161', category: 'errand', movable: true, focus: 'partial', note: 'Shopping; no place in the calendar, so flexible as of 5.7.24' },
  'default': { name: 'Calendar default (blue)', hex: '#4285F4', category: 'work', movable: false, focus: 'background', note: 'Work: the anchor balloon, placed at home' },
  '1': { name: 'Lavender', hex: '#7986CB', category: 'other', movable: true, focus: 'partial', note: 'no event uses it yet' },
  '2': { name: 'Sage', hex: '#33B679', category: 'other', movable: true, focus: 'partial', note: 'no event uses it yet' },
  '4': { name: 'Flamingo', hex: '#E67C73', category: 'other', movable: true, focus: 'partial', note: 'no event uses it yet' },
  '5': { name: 'Banana', hex: '#F6BF26', category: 'other', movable: true, focus: 'partial', note: 'no event uses it yet' },
  '9': { name: 'Blueberry', hex: '#3F51B5', category: 'other', movable: true, focus: 'partial', note: 'no event uses it yet' },
  '10': { name: 'Basil', hex: '#0B8043', category: 'other', movable: true, focus: 'partial', note: 'no event uses it yet' },
};
export const UNKNOWN_RULE = { name: 'No color', hex: '', category: 'other', movable: true, focus: 'partial', note: 'the event has no color' };
export const colorIdOf = (e) => {
  if (e && e.colorId != null && String(e.colorId) !== '') return String(e.colorId);
  const g = String((e && e.gcolor) || '').trim().toLowerCase();
  return GCOLOR_IDS[g] || '';
};
// 5.7.26: orange (colorId 6) events are meetings (focus balloons) except Lunch and PTO (these stay the old partial-focus work-special). e.meeting true/false overrides.
export const MEETING = { exempt: /\b(?:lunch|pto|paid time off|time off|vacation|out of office)\b/i };
export const isMeeting = (e) => !!e && e.pay !== 'work' && (typeof e.meeting === 'boolean' ? e.meeting : colorIdOf(e) === '6' && !MEETING.exempt.test(`${e.title || ''} ${e.short || ''}`));
const EXEMPT_ORANGE = { ...COLOR_RULES['6'], category: 'work-special', focus: 'partial', meeting: false, note: 'Orange but Lunch / PTO: not a meeting (no lock, no tether); touching it freezes Work as before.' };
export const colorRule = (e) => { const id = colorIdOf(e); if (id === '6' && !isMeeting(e) && !(e && e.meeting === true)) return EXEMPT_ORANGE; return COLOR_RULES[id] || UNKNOWN_RULE; };
// a real calendar location (non-empty loc field). An empty string is "no place", not home-as-a-spot, for this rule.
export const hasRealLoc = (e) => String((e && e.loc) || '').trim().length > 0;
// Location beats color. Work (anchor) and pausesWork balloons stay placed even with no address.
export const defaultFlexible = (e) => {
  if (e && (e.anchor === true || e.pay === 'work' || e.pausesWork === true || isMeeting(e))) return false;
  return !hasRealLoc(e);
};
export const commitKindOf = (it) => {
  if (!it || it.flexible) return null;
  if (it.pay === 'ref' || it.category === 'ref') return 'ref';
  if (it.meeting) return 'meeting';   // 5.7.26: a meeting locks him to it until it ends, like a ref
  if (it.lockMins || it.slowFall || it.category === 'outing' || (Number(it.commitMins) > 0)) return 'lights';
  return null;
};
export const commitUntilOf = (it, fromClock) => {
  const kind = commitKindOf(it);
  if (kind === 'ref' || kind === 'meeting') return it.end;
  if (kind === 'lights') {
    const mins = Number.isFinite(Number(it.commitMins)) && Number(it.commitMins) > 0 ? Math.min(180, Math.max(1, Number(it.commitMins))) : COMMIT.lightsMins;
    return fromClock + mins;
  }
  return null;
};
export const colorTable = (usedIds = null) => Object.entries(COLOR_RULES).filter(([id]) => !usedIds || usedIds.has(id)).map(([id, r]) => ({ colorId: id, color: r.name, hex: r.hex, category: r.category, kind: 'location decides', movable: r.movable ? 'movable' : 'fixed', focus: r.focus, note: r.note }));

// 5.7.26 taps: { n, finish, rule } for an event-like object (it.taps wins; else by category, TAPS.byCategory), or null (old focus timers). Needs start / end (minutes).
export function tapsFor(it) {
  if (!it || it.legs || it.oneHit) return null;
  const mins = Math.max(1, (Number(it.end) - Number(it.start)) || 0);
  const own = Number(it.taps);
  if (Number.isFinite(own) && own >= 1) return { n: Math.round(own), finish: it.tapsFinish === true, rule: 'this balloon' };
  const r = TAPS.byCategory[it.category]; if (!r) return null;
  const n = r.n != null ? r.n : r.everyMins != null ? mins / r.everyMins : r.perHour != null ? (mins / 60) * r.perHour : 0;
  return n >= 1 ? { n: Math.round(n), finish: !!r.finish, rule: `category ${it.category}` } : null;
}
// 5.7.26 one TV: a red, no-place, info balloon is a TV show (or set tv: true / false on the event). TVS says how many can be up at once.
export const isTv = (it) => !!it && (it.tv === true || (it.tv !== false && it.flexible === true && it.category === 'info' && !it.lockMins && !it.cost));
export { TVS };
// 5.7.33: the TVs he has right now: TVS (1) until a star unlock raises it (myday.js sets it from the saved total). Day-long constant; a day remembers its own (today.tvs).
let tvsNow = TVS;
export const getTvs = () => tvsNow;
// 5.7.35 walking / run speed multiplier (the Running shoes unlock). Same idea as the TVs: a day keeps the value it started with.
let speedNow = SPEED_MUL;
export const getSpeedMul = () => speedNow;
export const setSpeedMul = (n) => { speedNow = Math.max(SPEED_MUL, Math.min(1.5, Number(n) || SPEED_MUL)); };
// 5.7.36 the cat helper (the 25-star unlock): on or off for the day; a day keeps the value it started with (today.cat)
let catNow = false;
export const getCat = () => catNow;
export const setCat = (on) => { catNow = !!on; };
// 5.7.37 the phone (the 30-star unlock): one extra screen for TV shows. Show slots = TVs + 1, except during a focus lock (a ref game or a meeting / Team Ties: cameras on, no screens),
// when only the TVs count. On or off for the day; a day keeps the value it started with (today.phone).
// 5.8.0 the Tesla unlock (opens the Spark evening board): on or off for the day; a day keeps the value it started with (today.spark)
let sparkNow = false;
export const getSpark = () => sparkNow;
export const setSpark = (on) => { sparkNow = !!on; };
// 5.8.3 the white earbuds (the 50-star unlock): the early ping is on or off for the day; a day keeps the value it started with (today.earbuds)
let earbudsNow = false;
export const getEarbuds = () => earbudsNow;
export const setEarbuds = (on) => { earbudsNow = !!on; };
// 5.8.6 Black Beats (the 60-star unlock): the daily ping cap is 5 instead of 3; a day keeps the value it started with (today.earbuds.cap)
let beatsNow = false;
export const getBeatsOn = () => beatsNow;
export const setBeatsOn = (on) => { beatsNow = !!on; };
let phoneNow = false;
export const getPhone = () => phoneNow;
export const setPhone = (on) => { phoneNow = !!on; };
export const showSlots = (tvs, phone, focusLocked = false) => Math.max(1, Math.round(Number(tvs) || 1)) + (phone && !focusLocked ? 1 : 0);
export const setTvs = (n) => { tvsNow = Math.max(TVS, Math.min(4, Math.round(Number(n)) || TVS)); };

// 5.7.27 end-of-day stars: { stars 0..3, work, mustDo, flexible, notes[] }. Rival refs lost to a lock never cost a star (only refs he committed to count); a TV show skipped for the one TV does not count (one win per overlapping TV group is enough).
export function starsFor(items, tvs = tvsNow, phone = phoneNow) {
  const list = Array.isArray(items) ? items : [];
  const won = (i) => i.state === 'won', notes = [];
  const wk = list.find((i) => i.pay === 'work');
  const work = !wk || (won(wk) && (wk.docks || 0) <= STARS.workMaxDocks);
  if (wk && !work) notes.push(won(wk) ? `Work docked ${wk.docks} times (max ${STARS.workMaxDocks})` : 'Work not kept');
  let must = true;
  for (const i of list) {
    const ref = i.pay === 'ref' || i.category === 'ref';
    const chosen = i.meeting || (ref && ((i.tapCount || 0) > 0 || i.commitUntil != null));
    if (chosen && (!won(i) || i.dockedMeeting)) { must = false; notes.push(`${i.short} ${i.meeting ? 'meeting' : 'ref'} not won`); }
  }
  let flex = true;
  const tvs0 = list.filter((i) => isTv(i)), seen = new Set();
  const nTv = Math.max(1, Math.round(Number(tvs) || 1));   // 5.7.33: a group of overlapping shows needs min(slots, group size) wins: with one TV one win is enough, with two TVs two shows that overlap are both needed; a show skipped only because every screen is busy never costs a star
  // 5.7.37: with the phone the slots are TVs + 1, but the phone cannot be used during a focus lock (a meeting, or a ref he committed to). If any stretch where the group needs the extra
  // screen (more shows up than TVs) touches such a lock, the phone does not count for that group: a show only the phone could cover is blocked, so it never costs a star.
  const locks = list.filter((i) => i.meeting || ((i.pay === 'ref' || i.category === 'ref') && ((i.tapCount || 0) > 0 || i.commitUntil != null)));
  const phoneFree = (grp) => {
    const pts = [...new Set(grp.flatMap((g) => [g.start, g.end]))].sort((a, b) => a - b);
    for (let k = 0; k + 1 < pts.length; k += 1) {
      const a = pts[k], b = pts[k + 1], up = grp.filter((g) => g.start < b && a < g.end).length;
      if (up > nTv && locks.some((l) => l.start < b && a < l.end)) return false;
    }
    return true;
  };
  for (const a of tvs0) {
    if (seen.has(a)) continue; const grp = [a]; seen.add(a);
    for (let k = 0; k < grp.length; k++) for (const b of tvs0) if (!seen.has(b) && b.start < grp[k].end && grp[k].start < b.end) { grp.push(b); seen.add(b); }
    const usePhone = !!phone && phoneFree(grp), slots = nTv + (usePhone ? 1 : 0);
    // 5.7.39: a show that was lost while he was locked (a ref, a meeting, Lights: it.lockSeen, set by the game) was blocked, so it never costs a star: the extra wins a group needs shrink by the blocked ones, but one win is always needed
    const blocked = grp.filter((g) => !won(g) && g.lockSeen).length, need = Math.min(slots, grp.length, Math.max(1, grp.length - blocked));
    if (grp.filter(won).length < need) { flex = false; notes.push(`TV not won (${grp.map((g) => g.short).join(' / ')}${slots > 1 ? `, ${nTv} TV${nTv > 1 ? 's' : ''}${usePhone ? ' + phone' : ''}` : ''})`); }
  }
  for (const i of list) {
    const ref = i.pay === 'ref' || i.category === 'ref';
    if (isTv(i) || i.meeting || ref || i.pay === 'work' || i.pay === 'spark') continue;
    if ((i.flexible || i.lockMins) && !won(i)) { flex = false; notes.push(`${i.short} not won`); }
  }
  const stars = !work ? 0 : !must ? 1 : !flex ? 2 : 3;
  return { stars, work, mustDo: work && must, flexible: work && must && flex, notes };
}
