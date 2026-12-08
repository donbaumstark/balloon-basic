// 5.10.9: load anybody's calendar from a local .ics file (?cal=file).
// Parsed only in the browser. Nothing is uploaded. Nothing is stored past
// this session unless they tap Save (localStorage on this device only).
// Events map through the existing Today builder (required vs optional,
// time windows, fakes if on). Dean is left alone.
import { CAL } from './config.js?v=20261201v5ckd';

const C = () => CAL || {};

const flagVal = () => {
  try { return (new URLSearchParams(location.search).get((C().flag) || 'cal') || '').toLowerCase(); } catch (e) { return ''; }
};

export const deviceTz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
};

const pad2 = (n) => String(n).padStart(2, '0');
const ymd = (y, mo, d) => `${y}-${pad2(mo)}-${pad2(d)}`;
const hmStr = (h, mi) => `${pad2(h)}:${pad2(mi)}`;

const partsInTz = (ms, tz) => {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short'
  });
  const o = {};
  for (const p of fmt.formatToParts(new Date(ms))) o[p.type] = p.value;
  let h = Number(o.hour); if (h === 24) h = 0;
  return { y: +o.year, mo: +o.month, d: +o.day, h, mi: +o.minute, s: +o.second, wd: o.weekday };
};

const wallInTzToUtcMs = (y, mo, d, h, mi, s, tz) => {
  let guess = Date.UTC(y, mo - 1, d, h, mi, s);
  for (let i = 0; i < 4; i++) {
    const p = partsInTz(guess, tz);
    const err = Date.UTC(y, mo - 1, d, h, mi, s) - Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s);
    if (err === 0) return guess;
    guess += err;
  }
  return guess;
};

const addDays = (y, mo, d, n) => {
  const dt = new Date(Date.UTC(y, mo - 1, d + n));
  return { y: dt.getUTCFullYear(), mo: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
};

const dowUtc = (y, mo, d) => new Date(Date.UTC(y, mo - 1, d)).getUTCDay(); // 0=Sun
const BYDAY = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

const unfold = (text) => String(text || '').replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');

const unescapeText = (s) => String(s || '').replace(/\\[nN]/g, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');

const parseParams = (raw) => {
  const out = {};
  for (const part of String(raw || '').split(';')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    out[part.slice(0, eq).toUpperCase()] = part.slice(eq + 1);
  }
  return out;
};

const parseLine = (line) => {
  const cut = line.search(/[;:]/);
  if (cut < 0) return null;
  const name = line.slice(0, cut).toUpperCase();
  let rest = line.slice(cut), params = {}, value = '';
  if (rest[0] === ';') {
    const colon = rest.indexOf(':');
    if (colon < 0) return { name, params, value: '' };
    params = parseParams(rest.slice(1, colon));
    value = rest.slice(colon + 1);
  } else value = rest.slice(1);
  return { name, params, value };
};

const parseStamp = (value, params) => {
  const v = String(value || '').trim();
  const dateOnly = (params && String(params.VALUE || '').toUpperCase() === 'DATE') || /^\d{8}$/.test(v);
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?(Z)?$/.exec(v);
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const h = m[4] != null ? +m[4] : 0, mi = m[5] != null ? +m[5] : 0, s = m[6] != null ? +m[6] : 0;
  const z = !!m[7] || (params && String(params.VALUE || '').toUpperCase() === 'DATE-TIME' && false);
  const tzid = (params && (params.TZID || params.TZID)) ? String(params.TZID).replace(/^"|"$/g, '') : '';
  return { y, mo, d, h, mi, s, dateOnly: dateOnly && m[4] == null, utc: !!m[7], tzid };
};

const parseDuration = (value) => {
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(value || '').trim());
  if (!m) return 0;
  return ((Number(m[1]) || 0) * 7 + (Number(m[2]) || 0)) * 1440 + (Number(m[3]) || 0) * 60 + (Number(m[4]) || 0) + Math.round((Number(m[5]) || 0) / 60);
};

const stampToLocal = (st, tz) => {
  if (!st) return null;
  if (st.dateOnly) return { y: st.y, mo: st.mo, d: st.d, h: 0, mi: 0, s: 0, dateOnly: true };
  let ms;
  if (st.utc) ms = Date.UTC(st.y, st.mo - 1, st.d, st.h, st.mi, st.s);
  else if (st.tzid) {
    try { ms = wallInTzToUtcMs(st.y, st.mo, st.d, st.h, st.mi, st.s, st.tzid); }
    catch (e) { ms = wallInTzToUtcMs(st.y, st.mo, st.d, st.h, st.mi, st.s, tz); }
  } else {
    // floating: already wall time in the device zone
    return { y: st.y, mo: st.mo, d: st.d, h: st.h, mi: st.mi, s: st.s, dateOnly: false };
  }
  const p = partsInTz(ms, tz);
  return { y: p.y, mo: p.mo, d: p.d, h: p.h, mi: p.mi, s: p.s, dateOnly: false };
};

const parseRrule = (raw) => {
  const out = { freq: '', interval: 1, count: 0, until: null, byday: [] };
  for (const part of String(raw || '').split(';')) {
    const eq = part.indexOf('='); if (eq < 0) continue;
    const k = part.slice(0, eq).toUpperCase(), v = part.slice(eq + 1);
    if (k === 'FREQ') out.freq = v.toUpperCase();
    else if (k === 'INTERVAL') out.interval = Math.max(1, parseInt(v, 10) || 1);
    else if (k === 'COUNT') out.count = Math.max(0, parseInt(v, 10) || 0);
    else if (k === 'UNTIL') out.until = parseStamp(v, v.length === 8 ? { VALUE: 'DATE' } : (v.endsWith('Z') ? {} : {}));
    else if (k === 'BYDAY') out.byday = v.split(',').map((x) => x.replace(/^-?\d+/, '').toUpperCase()).filter((x) => x in BYDAY);
  }
  return out;
};

const untilYmd = (until, tz) => {
  if (!until) return null;
  if (until.dateOnly) return ymd(until.y, until.mo, until.d);
  const loc = stampToLocal(until, tz);
  return loc ? ymd(loc.y, loc.mo, loc.d) : null;
};

const expandRrule = (start, rule, horizonEnd, tz) => {
  const dates = [];
  if (!rule || !rule.freq || (rule.freq !== 'DAILY' && rule.freq !== 'WEEKLY')) {
    dates.push({ y: start.y, mo: start.mo, d: start.d });
    return dates;
  }
  const cap = Math.max(1, Math.round(C().maxInstances != null ? C().maxInstances : 400));
  const until = untilYmd(rule.until, tz);
  const interval = rule.interval || 1;
  const wantDow = (rule.byday.length ? rule.byday : null);
  let y = start.y, mo = start.mo, d = start.d;
  let n = 0, steps = 0;
  const startKey = ymd(start.y, start.mo, start.d);
  const endKey = ymd(horizonEnd.y, horizonEnd.mo, horizonEnd.d);
  const matches = (yy, mm, dd) => {
    if (!wantDow || rule.freq !== 'WEEKLY') return true;
    const dow = dowUtc(yy, mm, dd);
    return wantDow.some((k) => BYDAY[k] === dow);
  };
  // WEEKLY without BYDAY uses the start weekday
  const weekDow = wantDow || [Object.keys(BYDAY).find((k) => BYDAY[k] === dowUtc(start.y, start.mo, start.d))].filter(Boolean);
  if (rule.freq === 'WEEKLY' && !rule.byday.length) rule = { ...rule, byday: weekDow };

  while (steps < cap + 14 && n < cap) {
    const key = ymd(y, mo, d);
    if (key > endKey) break;
    if (until && key > until) break;
    if (key >= startKey && matches(y, mo, d)) {
      dates.push({ y, mo, d });
      n += 1;
      if (rule.count && n >= rule.count) break;
    }
    steps += 1;
    if (rule.freq === 'DAILY') {
      const nx = addDays(y, mo, d, interval);
      y = nx.y; mo = nx.mo; d = nx.d;
    } else {
      const nx = addDays(y, mo, d, 1);
      y = nx.y; mo = nx.mo; d = nx.d;
      // skip weeks by jumping after a Sunday when interval > 1? Simpler: from start, add 7*interval after each matching week.
      // Walking day by day is fine with cap.
      if (interval > 1 && dowUtc(y, mo, d) === dowUtc(start.y, start.mo, start.d)) {
        // after completing a week starting at the same weekday, skip (interval-1) weeks
        // This is messy. Better expansion for WEEKLY below.
      }
    }
  }
  if (rule.freq === 'WEEKLY' && interval > 1) {
    // re-expand properly by weeks
    const out = [];
    const days = (rule.byday.length ? rule.byday : weekDow).map((k) => BYDAY[k]);
    let wk = 0;
    let base = { y: start.y, mo: start.mo, d: start.d };
    // back up to the week start (Sunday or the DTSTART week)
    while (out.length < cap && wk < cap) {
      for (const dow of days) {
        const delta = (dow - dowUtc(base.y, base.mo, base.d) + 7) % 7;
        const dt = addDays(base.y, base.mo, base.d, delta);
        const key = ymd(dt.y, dt.mo, dt.d);
        if (key < startKey) continue;
        if (key > endKey || (until && key > until)) continue;
        if (!out.some((x) => ymd(x.y, x.mo, x.d) === key)) out.push(dt);
        if (rule.count && out.length >= rule.count) return out;
      }
      const nx = addDays(base.y, base.mo, base.d, 7 * interval);
      if (ymd(nx.y, nx.mo, nx.d) > endKey && (!until || ymd(nx.y, nx.mo, nx.d) > until) && wk > 0) break;
      base = nx; wk += 1;
    }
    return out.sort((a, b) => ymd(a.y, a.mo, a.d) < ymd(b.y, b.mo, b.d) ? -1 : 1);
  }
  return dates;
};

const parseExdates = (values, tz) => {
  const set = new Set();
  for (const { value, params } of values || []) {
    for (const part of String(value || '').split(',')) {
      const st = parseStamp(part.trim(), params);
      const loc = stampToLocal(st, tz);
      if (loc) set.add(ymd(loc.y, loc.mo, loc.d));
    }
  }
  return set;
};

export function parseIcs(text, { tz } = {}) {
  const zone = tz || deviceTz();
  const out = { ok: false, error: '', events: [], raw: [], tz: zone };
  const src = unfold(text);
  if (!src || !String(src).trim()) { out.error = C().emptyMsg || "That file is empty."; return out; }
  if (!/BEGIN:VCALENDAR/i.test(src) && !/BEGIN:VEVENT/i.test(src)) { out.error = C().badFileMsg || "That file doesn't look like a calendar. Try a .ics file."; return out; }
  const lines = src.split('\n').map((l) => l.replace(/\r$/, '')).filter((l) => l.length);
  const evs = [];
  let cur = null, inEvent = false;
  for (const line of lines) {
    const p = parseLine(line);
    if (!p) continue;
    if (p.name === 'BEGIN' && p.value.toUpperCase() === 'VEVENT') { cur = { props: [] }; inEvent = true; continue; }
    if (p.name === 'END' && p.value.toUpperCase() === 'VEVENT') { if (cur) evs.push(cur); cur = null; inEvent = false; continue; }
    if (inEvent && cur) cur.props.push(p);
  }
  if (!evs.length) { out.error = C().noEventsMsg || "That calendar has no events we can read."; return out; }

  const horizonDays = Math.max(7, Math.round(C().horizonDays != null ? C().horizonDays : 180));
  const todayP = partsInTz(Date.now(), zone);
  const horizonEnd = addDays(todayP.y, todayP.mo, todayP.d, horizonDays);

  const instances = [];
  for (const ev of evs) {
    const get = (name) => ev.props.filter((x) => x.name === name);
    const one = (name) => get(name)[0] || null;
    const startP = one('DTSTART'); if (!startP) continue;
    const startSt = parseStamp(startP.value, startP.params); if (!startSt) continue;
    const endP = one('DTEND');
    const durP = one('DURATION');
    let endSt = endP ? parseStamp(endP.value, endP.params || startP.params) : null;
    if (!endSt && durP) {
      const mins = parseDuration(durP.value);
      if (startSt.dateOnly) {
        const nx = addDays(startSt.y, startSt.mo, startSt.d, Math.max(1, Math.round(mins / 1440) || 1));
        endSt = { y: nx.y, mo: nx.mo, d: nx.d, h: 0, mi: 0, s: 0, dateOnly: true, utc: false, tzid: '' };
      } else {
        const base = startSt.utc ? Date.UTC(startSt.y, startSt.mo - 1, startSt.d, startSt.h, startSt.mi, startSt.s)
          : wallInTzToUtcMs(startSt.y, startSt.mo, startSt.d, startSt.h, startSt.mi, startSt.s, startSt.tzid || zone);
        const later = new Date(base + mins * 60000);
        endSt = startSt.utc
          ? { y: later.getUTCFullYear(), mo: later.getUTCMonth() + 1, d: later.getUTCDate(), h: later.getUTCHours(), mi: later.getUTCMinutes(), s: later.getUTCSeconds(), dateOnly: false, utc: true, tzid: '' }
          : (() => { const p = partsInTz(later.getTime ? later.getTime() : later, startSt.tzid || zone); return { y: p.y, mo: p.mo, d: p.d, h: p.h, mi: p.mi, s: p.s, dateOnly: false, utc: false, tzid: startSt.tzid || '' }; })();
      }
    }
    if (!endSt) {
      if (startSt.dateOnly) {
        const nx = addDays(startSt.y, startSt.mo, startSt.d, 1);
        endSt = { ...startSt, y: nx.y, mo: nx.mo, d: nx.d };
      } else {
        const def = Math.max(1, Math.round(C().defaultMins != null ? C().defaultMins : 60));
        const mi = startSt.mi + def;
        endSt = { ...startSt, h: startSt.h + Math.floor(mi / 60), mi: mi % 60 };
      }
    }
    const status = ((one('STATUS') || {}).value || '').toUpperCase();
    const summary = unescapeText((one('SUMMARY') || {}).value || C().untitled || 'Event');
    const loc = unescapeText((one('LOCATION') || {}).value || '');
    const desc = unescapeText((one('DESCRIPTION') || {}).value || '');
    const uid = ((one('UID') || {}).value || '').slice(0, 80);
    const rruleP = one('RRULE');
    const rrule = rruleP ? parseRrule(rruleP.value) : null;
    const ex = parseExdates(get('EXDATE'), zone);
    const startLoc = stampToLocal(startSt, zone);
    const endLoc = stampToLocal(endSt, zone);
    if (!startLoc) continue;

    const allDay = !!(startSt.dateOnly || (endSt && endSt.dateOnly));
    const seedDates = rrule ? expandRrule(startLoc, rrule, horizonEnd, zone) : (allDay
      ? (() => {
          const days = [];
          // all-day DTEND is exclusive
          let y = startLoc.y, mo = startLoc.mo, d = startLoc.d;
          const endKey = endLoc ? ymd(endLoc.y, endLoc.mo, endLoc.d) : ymd(addDays(y, mo, d, 1).y, addDays(y, mo, d, 1).mo, addDays(y, mo, d, 1).d);
          for (let i = 0; i < 40; i++) {
            const key = ymd(y, mo, d);
            if (key >= endKey) break;
            days.push({ y, mo, d });
            const nx = addDays(y, mo, d, 1);
            y = nx.y; mo = nx.mo; d = nx.d;
          }
          return days.length ? days : [{ y: startLoc.y, mo: startLoc.mo, d: startLoc.d }];
        })()
      : (() => {
          // timed: if it crosses local midnight, emit on both days
          const days = [{ y: startLoc.y, mo: startLoc.mo, d: startLoc.d }];
          if (endLoc && ymd(endLoc.y, endLoc.mo, endLoc.d) > ymd(startLoc.y, startLoc.mo, startLoc.d) && !(endLoc.h === 0 && endLoc.mi === 0 && endLoc.s === 0)) {
            days.push({ y: endLoc.y, mo: endLoc.mo, d: endLoc.d });
          }
          return days;
        })());

    for (const dt of seedDates) {
      const key = ymd(dt.y, dt.mo, dt.d);
      if (ex.has(key)) continue;
      let sh = startLoc.h, sm = startLoc.mi, eh, em, dayAll = allDay;
      if (allDay) { sh = 0; sm = 0; eh = 0; em = 0; dayAll = true; }
      else if (endLoc && ymd(endLoc.y, endLoc.mo, endLoc.d) !== ymd(startLoc.y, startLoc.mo, startLoc.d)) {
        if (key === ymd(startLoc.y, startLoc.mo, startLoc.d)) { eh = 23; em = 59; }
        else if (key === ymd(endLoc.y, endLoc.mo, endLoc.d)) { sh = 0; sm = 0; eh = endLoc.h; em = endLoc.mi; }
        else { sh = 0; sm = 0; eh = 23; em = 59; }
      } else { eh = endLoc ? endLoc.h : startLoc.h; em = endLoc ? endLoc.mi : startLoc.mi; }
      if (!dayAll && eh * 60 + em <= sh * 60 + sm) { eh = sh; em = sm + 1; if (em >= 60) { eh += 1; em -= 60; } }
      instances.push({
        date: key, title: summary, loc, desc, uid, declined: status === 'CANCELLED',
        allDay: dayAll, start: dayAll ? '' : hmStr(sh, sm), end: dayAll ? '' : hmStr(eh, em)
      });
    }
  }

  out.ok = true;
  out.raw = instances;
  out.events = instances.filter((e) => !e.declined);
  return out;
}

const todayYmd = (tz) => {
  const p = partsInTz(Date.now(), tz || deviceTz());
  return ymd(p.y, p.mo, p.d);
};

export function calDays(parsed) {
  const map = new Map();
  for (const e of (parsed && parsed.events) || []) {
    if (!map.has(e.date)) map.set(e.date, []);
    map.get(e.date).push(e);
  }
  return [...map.keys()].sort().map((date) => ({ date, n: map.get(date).length, events: map.get(date) }));
}

export function calPickDate(days, tz) {
  if (!days || !days.length) return null;
  const today = todayYmd(tz);
  const hit = days.find((d) => d.date === today);
  return (hit || days[0]).date;
}

const payOf = (title) => {
  const t = String(title || '');
  for (const row of (C().payHints || [])) {
    try { if (row && row.re && new RegExp(row.re, row.flags || 'i').test(t)) return row.pay; } catch (e) { /* bad dial */ }
  }
  return null;
};

export function calToToday(parsed, date, { tz } = {}) {
  const zone = (parsed && parsed.tz) || tz || deviceTz();
  const days = calDays(parsed);
  const picked = date || calPickDate(days, zone);
  const evs = ((days.find((d) => d.date === picked) || {}).events || []).slice();
  evs.sort((a, b) => (a.allDay === b.allDay ? 0 : a.allDay ? 1 : -1) || String(a.start).localeCompare(String(b.start)) || String(a.title).localeCompare(String(b.title)));
  const mapped = evs.map((e) => {
    const pay = payOf(e.title);
    const short = String(e.title || 'Event').replace(/\s+/g, ' ').trim().slice(0, C().shortLen != null ? C().shortLen : 10);
    return {
      title: String(e.title || 'Event').slice(0, C().titleLen != null ? C().titleLen : 28),
      short, start: e.start, end: e.end, allDay: !!e.allDay, loc: e.loc || '',
      declined: !!e.declined, pay, color: (pay && C().colors && C().colors[pay]) || C().defaultColor || '#4285F4',
      gcolor: pay === 'work' ? '' : '', calendar: 'file'
    };
  });
  // nest a Lunch event into Work when both exist that day (same idea as Don's calendar)
  if (C().nestLunch !== false) {
    const work = mapped.find((e) => e.pay === 'work' && !e.allDay);
    const lunch = mapped.find((e) => work && !e.pay && /\blunch\b/i.test(e.title || '') && !e.allDay);
    if (work && lunch && lunch.start && lunch.end) {
      work.lunch = { start: lunch.start, end: lunch.end };
      const i = mapped.indexOf(lunch); if (i >= 0) mapped.splice(i, 1);
    }
  }
  const label = picked ? fmtDay(picked) : (C().label || 'Today');
  return { date: picked || '', label, tz: zone, source: 'file', events: mapped };
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDay(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ''));
  if (!m) return String(date || '');
  const y = +m[1], mo = +m[2], d = +m[3];
  const wd = WEEKDAYS[dowUtc(y, mo, d)];
  return `${wd} ${MONTHS[mo - 1]} ${d}`;
}

export function attachCal(proto) {
  proto.mdCalOn = function () {
    if (this.mdStoryOn && this.mdStoryOn()) return false;   // Dean is left alone
    const def = this.mdSkinDef && this.mdSkinDef();
    if (def && (def.story || def.noCal)) return false;
    if (C().compareOff !== false && this.mdCompareOn && this.mdCompareOn()) return false;
    const v = flagVal();
    return v === 'file' || v === '1' || v === 'true' || v === 'on';
  };

  proto.mdCalBoot = function () {
    if (!this.mdCalOn()) return false;
    this.mdCalShow('loader');
    // If they already saved a calendar, offer it; do not auto-play Don's baked day.
    this.mdCalPaint();
    return true;
  };

  proto.mdCalParse = function (text) { return parseIcs(text, { tz: deviceTz() }); };

  proto.mdCalLoadText = function (text, name) {
    const parsed = this.mdCalParse(text);
    this.mdCalError = parsed.ok ? '' : (parsed.error || (C().badFileMsg || "That file doesn't look like a calendar. Try a .ics file."));
    this.mdCalParsed = parsed.ok ? parsed : null;
    this.mdCalName = name || '';
    this.mdCalDays = parsed.ok ? calDays(parsed) : [];
    this.mdCalDate = parsed.ok ? calPickDate(this.mdCalDays, parsed.tz) : null;
    this.mdCalPaint();
    return parsed;
  };

  proto.mdCalPlay = function (date) {
    if (!this.mdCalParsed || !this.mdCalParsed.ok) return false;
    const day = date || this.mdCalDate || calPickDate(this.mdCalDays, this.mdCalParsed.tz);
    if (!day) return false;
    this.mdCalDate = day;
    const data = calToToday(this.mdCalParsed, day);
    this.mdCalLastData = data;
    this.mdTodayMsg = '';
    this.mdLastTodayData = data;
    this.mdTodayStart(data);
    if (this.today) {
      const first = (this.today.items || []).find((i) => !i.allDay);
      if (first && this.mdTodaySet) this.mdTodaySet(first.start + 0.2);
    }
    this.mdCalHide();
    this.mdCalPaint();
    return true;
  };

  proto.mdCalSave = function () {
    if (!this.mdCalSource) return false;
    const row = { v: 1, name: String(this.mdCalName || 'calendar.ics').slice(0, 80), ics: String(this.mdCalSource).slice(0, Math.max(1000, C().maxBytes || 2e6)), at: new Date().toISOString(), date: this.mdCalDate || '' };
    try {
      localStorage.setItem((C().key) || 'balloon3.cal.v1', JSON.stringify(row));
      this.mdCalSaved = true;
      this.mdCalPaint();
      return true;
    } catch (e) { this.mdCalError = C().saveFailMsg || 'Could not save on this device.'; this.mdCalPaint(); return false; }
  };

  proto.mdCalLoadSaved = function () {
    const row = this.mdCalReadSaved();
    if (!row || !row.ics) return false;
    this.mdCalSource = row.ics;
    const parsed = this.mdCalLoadText(row.ics, row.name);
    if (parsed && parsed.ok && row.date && (this.mdCalDays || []).some((d) => d.date === row.date)) this.mdCalDate = row.date;
    this.mdCalPaint();
    return !!(parsed && parsed.ok);
  };

  proto.mdCalReadSaved = function () {
    try {
      const r = JSON.parse(localStorage.getItem((C().key) || 'balloon3.cal.v1') || 'null');
      if (r && typeof r === 'object' && typeof r.ics === 'string' && r.ics) return r;
    } catch (e) { /* blocked */ }
    return null;
  };

  proto.mdCalClearSaved = function () {
    try { localStorage.removeItem((C().key) || 'balloon3.cal.v1'); } catch (e) { /* blocked */ }
    this.mdCalSaved = false;
    this.mdCalPaint();
  };

  proto.mdCalLoadSample = async function () {
    const url = C().sampleUrl || 'sample-day.ics';
    try {
      const res = await fetch(new URL(url, document.baseURI).toString(), { cache: 'no-cache' });
      if (!res.ok) throw new Error('sample');
      const text = await res.text();
      this.mdCalSource = text;
      const parsed = this.mdCalLoadText(text, C().sampleName || 'sample-day.ics');
      if (parsed && parsed.ok && C().autoPlaySample !== false) this.mdCalPlay(this.mdCalDate);
      return !!(parsed && parsed.ok);
    } catch (e) {
      this.mdCalError = C().sampleFailMsg || 'Could not load the sample calendar.';
      this.mdCalPaint();
      return false;
    }
  };

  proto.mdCalPickFile = function () {
    const input = this.mdCalEnsure() && document.getElementById('md-cal-file');
    if (input) { input.value = ''; input.click(); }
  };

  proto.mdCalOnFile = async function (file) {
    const max = Math.max(1000, C().maxBytes != null ? C().maxBytes : 2 * 1024 * 1024);
    if (!file) return false;
    if (file.size > max) { this.mdCalError = C().tooBigMsg || 'That file is too big to open here.'; this.mdCalPaint(); return false; }
    let text = '';
    try { text = await file.text(); } catch (e) { this.mdCalError = C().badFileMsg || "That file doesn't look like a calendar. Try a .ics file."; this.mdCalPaint(); return false; }
    this.mdCalSource = text;
    const parsed = this.mdCalLoadText(text, file.name || 'calendar.ics');
    return !!(parsed && parsed.ok);
  };

  proto.mdCalCss = function () {
    const S = C();
    const font = S.fontSize != null ? S.fontSize : 18;
    const title = S.titleSize != null ? S.titleSize : 24;
    const btnH = S.btnMinH != null ? S.btnMinH : 56;
    return `#md-cal{position:fixed;inset:0;z-index:80;display:flex;align-items:stretch;justify-content:center;background:rgba(12,14,12,0.72);padding:12px;box-sizing:border-box;}
#md-cal[hidden]{display:none!important;}
#md-cal .md-cal-card{display:flex;flex-direction:column;width:100%;max-width:430px;max-height:100%;background:#1a1e1a;color:#eceae4;border-radius:16px;padding:16px;box-sizing:border-box;font-family:ui-sans-serif,system-ui,sans-serif;overflow:auto;}
#md-cal .md-cal-title{margin:0 0 8px;font-size:${title}px;font-weight:700;color:#c9a227;text-align:center;}
#md-cal .md-cal-note{margin:0 0 14px;font-size:${Math.max(12, font - 4)}px;color:#9a9e98;text-align:center;line-height:1.35;}
#md-cal .md-cal-err{margin:0 0 12px;font-size:${Math.max(13, font - 3)}px;color:#f0c0b8;text-align:center;}
#md-cal .md-cal-btn{display:block;width:100%;min-height:${btnH}px;margin:0 0 10px;border:0;border-radius:12px;background:#c9a227;color:#1a1e1a;font-size:${font}px;font-weight:700;cursor:pointer;}
#md-cal .md-cal-btn.secondary{background:#2a4a32;color:#eceae4;}
#md-cal .md-cal-btn.quiet{background:#2a2e2a;color:#eceae4;}
#md-cal .md-cal-btn[disabled]{opacity:0.5;cursor:not-allowed;}
#md-cal .md-cal-days{margin:8px 0 12px;flex:1;}
#md-cal .md-cal-day{display:flex;align-items:center;justify-content:space-between;min-height:${Math.max(48, btnH - 8)}px;padding:0 12px;margin:0 0 8px;border:0;border-radius:12px;background:#2a2e2a;color:#eceae4;font-size:${font}px;width:100%;cursor:pointer;text-align:left;}
#md-cal .md-cal-day.is-on{background:#c9a227;color:#1a1e1a;font-weight:700;}
#md-cal .md-cal-count{font-size:${Math.max(12, font - 4)}px;opacity:0.8;}
#md-cal-file{position:absolute;width:0;height:0;opacity:0;pointer-events:none;}`;
  };

  proto.mdCalEnsure = function () {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('md-cal');
    if (el) return el;
    if (!document.getElementById('md-cal-css')) {
      const st = document.createElement('style');
      st.id = 'md-cal-css'; st.textContent = this.mdCalCss();
      document.head.appendChild(st);
    }
    el = document.createElement('div');
    el.id = 'md-cal';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="md-cal-card">
      <h2 class="md-cal-title"></h2>
      <p class="md-cal-note"></p>
      <p class="md-cal-err" hidden></p>
      <input id="md-cal-file" type="file" accept=".ics,text/calendar,text/plain">
      <button type="button" class="md-cal-btn" data-act="load"></button>
      <button type="button" class="md-cal-btn secondary" data-act="sample"></button>
      <button type="button" class="md-cal-btn quiet" data-act="saved" hidden></button>
      <button type="button" class="md-cal-btn quiet" data-act="clear" hidden></button>
      <div class="md-cal-days" hidden></div>
      <button type="button" class="md-cal-btn" data-act="play" hidden></button>
      <button type="button" class="md-cal-btn secondary" data-act="save" hidden></button>
    </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', (ev) => ev.stopPropagation());
    el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    const file = el.querySelector('#md-cal-file');
    if (file) file.addEventListener('change', () => { const f = file.files && file.files[0]; if (f) this.mdCalOnFile(f); });
    el.querySelector('[data-act="load"]').addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalPickFile(); });
    el.querySelector('[data-act="sample"]').addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalLoadSample(); });
    el.querySelector('[data-act="saved"]').addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalLoadSaved(); });
    el.querySelector('[data-act="clear"]').addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalClearSaved(); });
    el.querySelector('[data-act="play"]').addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalPlay(this.mdCalDate); });
    el.querySelector('[data-act="save"]').addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalSave(); });
    return el;
  };

  proto.mdCalPaint = function () {
    const el = this.mdCalEnsure(); if (!el) return;
    const S = C();
    const title = el.querySelector('.md-cal-title');
    const note = el.querySelector('.md-cal-note');
    const err = el.querySelector('.md-cal-err');
    const daysEl = el.querySelector('.md-cal-days');
    const set = (act, text, show) => { const b = el.querySelector(`[data-act="${act}"]`); if (!b) return; b.textContent = text; b.hidden = show === false; };
    if (title) title.textContent = S.title || 'Load a calendar';
    if (note) note.textContent = S.privacy || 'Nothing is uploaded. It stays on this device.';
    if (err) { const msg = this.mdCalError || ''; err.textContent = msg; err.hidden = !msg; }
    set('load', S.loadLabel || 'Load a calendar', true);
    set('sample', S.sampleLabel || 'Try a sample', true);
    const saved = this.mdCalReadSaved();
    set('saved', S.savedLabel || 'Use saved calendar', !!saved);
    set('clear', S.clearLabel || 'Clear saved', !!saved);
    const days = this.mdCalDays || [];
    const has = days.length > 0;
    if (daysEl) {
      daysEl.hidden = !has;
      daysEl.innerHTML = '';
      for (const d of days) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'md-cal-day' + (d.date === this.mdCalDate ? ' is-on' : '');
        b.dataset.date = d.date;
        b.innerHTML = `<span>${fmtDay(d.date)}</span><span class="md-cal-count">${d.n} ${d.n === 1 ? 'event' : 'events'}</span>`;
        b.addEventListener('click', (ev) => { ev.preventDefault(); this.mdCalDate = d.date; this.mdCalPaint(); });
        daysEl.appendChild(b);
      }
    }
    set('play', S.playLabel || 'Play this day', has);
    set('save', S.saveLabel || 'Save on this device', has && !!this.mdCalSource);
  };

  proto.mdCalShow = function () {
    this.mdCalOpen = true;
    const el = this.mdCalEnsure();
    this.mdCalPaint();
    if (el) el.hidden = false;
  };

  proto.mdCalHide = function () {
    this.mdCalOpen = false;
    const el = typeof document !== 'undefined' ? document.getElementById('md-cal') : null;
    if (el) el.hidden = true;
  };

  proto.mdCalState = function () {
    const el = typeof document !== 'undefined' ? document.getElementById('md-cal') : null;
    const saved = this.mdCalReadSaved();
    const data = this.mdCalLastData;
    const day = this.today && this.mdCalLastData ? {
      date: this.today.date, label: this.today.label, n: (this.today.items || []).length,
      titles: (this.today.items || []).map((i) => i.title),
      starts: (this.today.items || []).map((i) => ({ title: i.title, start: i.start, end: i.end, allDay: !!i.allDay, loc: i.loc, pay: i.pay, flexible: !!i.flexible }))
    } : null;
    return {
      on: !!this.mdCalOn(),
      open: !!this.mdCalOpen,
      visible: !!(el && !el.hidden),
      error: this.mdCalError || '',
      name: this.mdCalName || '',
      date: this.mdCalDate || null,
      days: (this.mdCalDays || []).map((d) => ({ date: d.date, n: d.n })),
      nDays: (this.mdCalDays || []).length,
      saved: !!saved,
      playing: !!(this.today && this.mdCalLastData),
      day,
      tz: deviceTz()
    };
  };

  const create = proto.create;
  if (create) {
    // boot is hooked from myday auto-load; no wrap needed if the hook is present
  }
}

