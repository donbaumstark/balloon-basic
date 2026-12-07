// 5.9.0 FAKE balloons for ?fakes=1: seeded drop x and look-alike extras mixed into the regular Today list.
import { WIDTH, WALL, FAKE_DAY } from './config.js?v=20261201v5cjt';

export function pathsRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s += 0x6D2B79F5; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const loX = () => WALL + 36, hiX = () => WIDTH - WALL - 36;
const hh = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m) % 60).padStart(2, '0')}`;

// Place every balloon (reals too) on a reachable, random-looking x, then append FAKE_DAY.fakes look-alikes. Mutates `items` and returns it.
export function fakesAppend(items, wake, end, rng) {
  const P = FAKE_DAY, reals = items.filter((it) => !it.mdFake), lo = (wake || 360) + 8, hi = (end || 1320) - 40, span = Math.max(60, hi - lo);
  const walk = 126, maxD = Math.min(hiX() - loX(), walk * 2.4);
  let gx = WIDTH / 2;
  const place = () => {
    let dx = (rng() * 2 - 1) * maxD;
    if ((gx + dx) < loX() + 8) dx = Math.abs(dx);
    if ((gx + dx) > hiX() - 8) dx = -Math.abs(dx);
    const x = Math.round(Math.max(loX(), Math.min(hiX(), gx + dx)));
    gx = x; return x;
  };
  for (const it of reals) it.mdPathX = place();
  const n = P.fakes || 18, minGap = 22;
  const times = [];
  for (let i = 0; i < n; i++) times.push(lo + (0.06 + (i + 0.5) / n * 0.88) * span + (rng() * 2 - 1) * (span / n) * 0.3);
  times.sort((a, b) => a - b);
  for (let i = 1; i < times.length; i++) if (times[i] < times[i - 1] + minGap) times[i] = times[i - 1] + minGap;
  const fakes = times.map((start0, i) => {
    const src = reals[Math.floor(rng() * reals.length)] || reals[0] || { color: '#7986cb', short: 'B', title: 'Balloon' };
    const start = Math.round(Math.max(lo, Math.min(hi, start0))), dur = 48 + Math.floor(rng() * 40);
    const side = rng() < 0.5 ? -1 : 1, x = Math.round(Math.max(loX(), Math.min(hiX(), (src.mdPathX || gx) + side * (70 + rng() * 120))));
    const endMin = Math.min((end || 1320) - 1, start + dur);
    return {
      n: items.length + i, title: src.title || 'Balloon', short: src.short || 'B', start, end: endMin, allDay: false,
      exclusive: false, group: '', type: 'movable', focus: 'partial', hitSecs: 2.15, oneHit: false, hitFixed: false,
      meeting: false, pausesWork: false, lunch: null, lunchState: 'before', lunchUnpaid: 0, lunchOutAt: null, lunchInAt: null, lunchLate: false,
      tetherTo: null, taps: null, tapsFinish: false, tv: false, pay: null, cost: null, legs: null, legsDone: 0, order: false,
      helper: null, slowFall: false, lockMins: null, gcolor: src.gcolor || '', loc: '', locKey: 'home',
      colorId: src.colorId || '', category: 'flexible', flexible: true, movable: true, colorName: src.colorName || '', colorNote: '',
      hasLoc: false, defaultFlexible: true, colorClear: true, commitMins: null, overrides: [], overrideNote: '',
      anchor: false, lockException: false, color: src.color || '#7986cb', hours: 8,
      mdPathX: x, mdFake: true, mdDistract: true,
      idx: items.length + i, state: 'waiting', rivals: [], together: [], tapCount: 0, isTv: false, tapsRule: null
    };
  });
  items.push(...fakes);
  return items;
}

// 5.9.2: three reveal power-ups, timer-picked in quiet stretches of the day, reachable x that looks random.
export function boostsPlace(wake, end, rng) {
  const n = FAKE_DAY.boosts || 3, lo = loX() + 8, hi = hiX() - 8;
  const wins = [
    [8 * 60 + 8, 9 * 60 + 25],     // Work only; the fall is done before Dashcam even at autoplay day speed
    [13 * 60 + 20, 14 * 60 + 40],  // Work only, after lunch
    [15 * 60 + 30, 16 * 60 + 15],  // Work only, mid-afternoon, well before the evening refs
  ];
  const out = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = wins[i] || [((wake || 240) + 60), ((end || 1380) - 60)];
    const start = Math.round(a + rng() * Math.max(1, b - a));
    let x = Math.round(lo + rng() * (hi - lo)), tries = 0;
    while (tries < 8 && out.some((d) => Math.abs(d.x - x) < 48)) { x = Math.round(lo + rng() * (hi - lo)); tries += 1; }
    out.push({ i, start, x, state: 'wait' });
  }
  return out;
}

export function fakeRanks(items, rng) {   // a fixed order of the bad balloons; a growing prefix of this list is shown as poop
  const fakes = (items || []).filter((it) => it.mdFake);
  const order = fakes.map((it) => it.idx);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
  const rank = {}; order.forEach((idx, r) => { rank[idx] = r; });
  return rank;
}

export { hh, loX, hiX };
