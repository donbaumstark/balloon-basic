// 5.7.13 "My Day": a separate bonus board (open it with ?board=myday). One fixed room, the same guy and controls, a vertical
// hour scale (0 h at the floor to 24 h at the top) and up to 16 balloons you add yourself. A balloon rises to its hour height
// once hit, then falls slowly like on the boards. Saved in localStorage. Boards 1-10 never load this scene (see main.js).
import { WIDTH, HEIGHT, FLOOR_Y, WALL, GUY } from './config.js?v=20261201v5chr';
import * as Rec from './recorder.js?v=20261201v5chr';
import { getTune } from './tune.js?v=20261201v5chr';
import { getSettings } from './settings.js?v=20261201v5chr';
import { playChime } from './sound.js?v=20261201v5chr';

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

export const isMyDay = () => { try { return (new URLSearchParams(location.search).get('board') || '').toLowerCase() === 'myday'; } catch (e) { return false; } };

// 24 h scale. hourY(h) is the y of the h line: 0 h on the floor, 24 h at MYDAY_SCALE_TOP_Y. A balloon's bottom edge stops there.
export const hourY = (h) => FLOOR_Y - h * ((FLOOR_Y - MYDAY_SCALE_TOP_Y) / 24);
export const clampHours = (h) => Math.min(MYDAY_HOURS_MAX, Math.max(MYDAY_HOURS_MIN, Math.round(Number(h)) || MYDAY_HOURS_DEFAULT));
const clampColor = (c) => { const n = Math.round(Number(c)); return Number.isFinite(n) && n >= 0 && n < MYDAY_COLORS.length ? n : 0; };
const cleanName = (n) => String(n == null ? '' : n).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, MYDAY_NAME_MAX);

// 16 spots spread across the room: four columns (two each side of the guy in the middle) by four rows.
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
export const TODAY_URL = 'today.json?v=20261201v5chr';
export const TODAY_MAX = MYDAY_MAX;     // the 16-balloon limit still holds; more events: the first 16 by start
export const TODAY_BED_MIN = 22 * 60;   // bedtime; the day runs longer only if an event ends later
export const TODAY_WAKE_MIN = 6 * 60;   // wake, unless an event starts earlier (then 1 h before the first one)
const hm = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const lighten = (hex, k = 0.5) => { const n = parseInt(hex.slice(1), 16), f = (c) => Math.round(c + (255 - c) * k); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join(''); };
export const fmtShort = (min) => { const h = Math.floor(min / 60) % 24, m = Math.round(min % 60); const h12 = h % 12 || 12; return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''}${h < 12 ? 'a' : 'p'}`; };
export const fmtClock = (min) => { const t = Math.floor(min), h = Math.floor(t / 60) % 24, m = t % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
// data: { label, events:[{title, short, start:'HH:MM', end:'HH:MM', allDay, declined, color}] } -> { wake, end, items }
export function buildToday(data) {
  const evs = (data && Array.isArray(data.events) ? data.events : []).filter((e) => e && !e.declined);
  const timed = evs.filter((e) => !e.allDay && hm(e.start) != null && hm(e.end) != null);
  const wake = timed.length ? Math.min(TODAY_WAKE_MIN, Math.min(...timed.map((e) => hm(e.start))) - 60) : TODAY_WAKE_MIN;
  const end = Math.max(TODAY_BED_MIN, ...timed.map((e) => hm(e.end)));
  const rows = evs.map((e, i) => {
    const all = !!e.allDay || hm(e.start) == null || hm(e.end) == null;
    const start = all ? wake : hm(e.start), stop = all ? end : Math.max(hm(e.end), hm(e.start) + 1);
    return { n: i, title: String(e.title || 'Event').slice(0, 28), short: String(e.short || e.title || 'Event').slice(0, 10), start, end: stop, allDay: all,
      color: /^#[0-9a-f]{6}$/i.test(String(e.color)) ? e.color : '#7986cb', hours: all ? 8 : Math.min(MYDAY_HOURS_MAX, Math.max(3, Math.ceil((stop - start) / 60))) };
  });
  rows.sort((a, b) => a.start - b.start || a.n - b.n);
  const items = rows.slice(0, TODAY_MAX).map((r, i) => ({ ...r, idx: i, state: 'waiting' }));
  return { wake, end, items, label: String((data && data.label) || 'Today'), total: rows.length };
}
export async function fetchToday() {
  const res = await fetch(new URL(TODAY_URL, document.baseURI).toString(), { cache: 'no-cache' });
  if (!res.ok) throw new Error('today.json ' + res.status);
  return res.json();
}

const listeners = [];
export const onDayChange = (fn) => { listeners.push(fn); };

export function makeMyDayScene(GameScene) {
  return class MyDayScene extends GameScene {
    // ---- not a numbered board: no scripted step, no timers, power-ups, gems, helpers, door or obstacles ----
    levelNum() { return 12; }
    lv() { return { obstacles: false, gems: false, timers: false, arrows: false }; }
    boardLabel() { return 'My Day'; }
    preStep() {}
    syncHelpers() { this.helpers = []; }
    resetWallGems() { this.wallGems = []; this.wallHits = { left: 0, right: 0 }; }
    shownColor(b) { return b.kind.color; }
    board1Flight() { return true; }   // the slow float-and-fall feel of boards 1-2
    // 5.7.14: one fixed screen is pinned on both walls; steer from the guy (a finger to his left/right walks him there and stops), not from screen center.
    get steerFromGuy() { return true; }
    // Same character and controls as the later boards: run, hop and the two arms. No sprint here.
    walkOnly() { return false; }
    hopLocked() { return false; }
    sprintLocked() { return true; }

    // ---- the room: reuse the boards 1-4 room machinery (rise to a stop, soft bump, floor pop, touch reach) with one fixed screen ----
    roomOn() { return true; }
    roomSection() { return 0; }
    roomBounds() { return { left: 0, right: WIDTH }; }
    roomGuyLimits() { return { lo: WALL + GUY.width / 2 + 1, hi: WIDTH - WALL - GUY.width / 2 - 1 }; }
    roomObjectOver(b) {
      if (b.mdFalling) return { id: 'drop', bottom: -1e6 };   // a Today balloon falls in from the top: no ceiling until his first touch
      return { id: 'hour', bottom: hourY(b.mdHours || MYDAY_HOURS_MAX) - 2 * b.r };
    }
    roomRise(b, by) { b.mdFalling = false; return super.roomRise(b, by); }   // the balloon's bottom edge stops at its hour line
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
      b.mdItem = it.id; b.mdHours = it.hours; b.board1 = true; b.mdText = it.name ? `${it.name}\n${it.hours}h` : `${it.hours}h`;
      this.lockBalloon(b);
      this.balloons.push(b); this.syncAlias(); if (this.mdLabels) this.applyUi();
      return b;
    }
    mdBalloon(id) { return this.balloons.find((b) => b.mdItem === id) || null; }
    mdIsUp(id) { return !!this.mdBalloon(id); }
    mdUpCount() { return this.balloons.length; }
    mdAdd({ color = 0, hours = MYDAY_HOURS_DEFAULT, name = '' } = {}) {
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
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = []; this.mdItems = []; this.syncAlias(); this.applyUi(); this.mdChanged();
    }
    mdChanged() { saveDay(this.mdItems); this.applyUi(); for (const fn of listeners) fn(this); }
    roomPop(b) {   // a floor hit pops it for real; the saved balloon stays in the list so it can be put back
      super.roomPop(b);
      if (b.mdToday && b.mdToday.state === 'up') { b.mdToday.state = 'missed'; this.mdTodayUi(); }   // a floor pop marks it missed: no game over, it can be put back
      for (const fn of listeners) fn(this);
    }

    // ---- scene ----
    create() {
      this.mdItems = loadDay();
      super.create();
      this.best = Number.MAX_SAFE_INTEGER;   // never overwrite the real best hit count from here
      this.guy.body.reset(WIDTH / 2, FLOOR_Y - GUY.height / 2);
      this.applyWorldBounds();
      this.mdDrawScale();
      this.mdLabels = new Map();
      this.applyUi();
      for (const fn of listeners) fn(this);
      Rec.event(this.time.now, 'myday', { items: this.mdItems.length });
      try { if (new URLSearchParams(location.search).get('today')) this.mdTodayLoad(); } catch (e) { /* no query */ }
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
      super.update(time, delta);
      this.mdTodayStep(time, delta);
      this.mdFrame();
    }

    // ---- Today: the calendar day as a clock; each event is a balloon that drops at its start and must be kept up until its end ----
    mdTodayLoad() {
      this.mdTodayMsg = 'Loading\u2026';
      return fetchToday().then((d) => { this.mdTodayMsg = ''; this.mdTodayStart(d); }).catch((e) => { this.mdTodayMsg = 'Could not load the day'; for (const fn of listeners) fn(this); });
    }
    mdTodayStart(data) {
      if (this.mdMode === 'today') this.mdTodayStop(false);
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = [];
      const day = buildToday(data);
      this.mdMode = 'today';
      this.today = { ...day, clock: day.wake, over: false, leavers: [] };
      const mk = (size, color, weight) => this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: size, color, fontStyle: weight || 'normal' });
      this.mdClockText = mk('19px', '#eceae4', 'bold').setOrigin(0.5, 0).setPosition(WIDTH / 2, 8).setDepth(9);
      this.mdSumText = mk('11px', '#9a9e98').setOrigin(0.5, 0).setPosition(WIDTH / 2, 32).setDepth(9);
      this.mdMarker = this.add.graphics().setDepth(1.7);
      this.mdLegend = day.items.map((it, i) => mk('10px', lighten(it.color)).setOrigin(1, 0).setPosition(WIDTH - WALL - 6, 76 + i * 12).setDepth(1.4));
      if (this.mdAwakeText) this.mdAwakeText.setVisible(false);
      this.mdScaleGfx.setVisible(false); this.mdDrawScale2();
      this.syncAlias(); this.applyUi(); this.mdTodayUi();
      Rec.event(this.time.now, 'myday-today', { events: day.items.length, wake: day.wake, end: day.end });
      for (const fn of listeners) fn(this);
    }
    mdDrawScale2() {   // the scale again without the "awake" dashes (the 16 h line means something else in Today)
      if (this.mdScaleGfx2) this.mdScaleGfx2.destroy();
      const g = this.add.graphics().setDepth(1.5), axisX = 16;
      g.lineStyle(1, 0x8a8f88, 0.45).lineBetween(axisX, hourY(24), axisX, FLOOR_Y);
      for (let h = 0; h <= 24; h += 2) g.lineStyle(1, 0x8a8f88, 0.55).lineBetween(axisX, hourY(h), axisX + 6, hourY(h));
      this.mdScaleGfx2 = g;
    }
    mdTodayStop(restore = true) {
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = [];
      const t = this.today;
      if (t) for (const l of t.leavers) l.g.destroy();
      for (const o of [this.mdClockText, this.mdSumText, this.mdMarker, this.mdScaleGfx2, ...(this.mdLegend || [])]) if (o) o.destroy();
      this.mdClockText = this.mdSumText = this.mdMarker = this.mdScaleGfx2 = null; this.mdLegend = null; this.today = null; this.mdMode = 'free';
      if (this.mdAwakeText) this.mdAwakeText.setVisible(true);
      this.mdScaleGfx.setVisible(true);
      if (restore) { this.makeBalloons(); this.applyUi(); for (const fn of listeners) fn(this); }
    }
    mdTodayCounts() {
      const it = this.today ? this.today.items : [];
      const n = (st) => it.filter((x) => x.state === st).length;
      return { done: n('done'), missed: n('missed'), up: n('up'), waiting: n('waiting'), total: it.length };
    }
    mdTodayDrop(it) {
      const kind = { id: `td${it.idx}`, label: it.short, color: it.color, fallTime: 60, rise: 500 };
      const x = Math.min(WIDTH - 48, Math.max(48, SLOT_X[it.idx % 4] + ((it.idx * 53) % 50) - 25));
      const b = this.makeOneBalloon(kind, x, 52);
      b.mdItem = `t${it.idx}`; b.mdToday = it; b.mdHours = it.hours; b.board1 = true; b.mdFalling = true;
      b.mdText = `${it.short}\n${fmtShort(it.start)}`;
      this.balloons.push(b); this.syncAlias();
      it.state = 'up';
      return b;
    }
    mdTodayBalloon(it) { return this.balloons.find((b) => b.mdToday === it) || null; }
    mdTodayPutBack(idx) {
      const t = this.today; const it = t && t.items[idx];
      if (!it || it.state !== 'missed' || t.clock >= it.end || t.over) return false;
      this.mdTodayDrop(it); this.mdTodayUi();
      return true;
    }
    mdTodayDone(it) {
      const b = this.mdTodayBalloon(it);
      it.state = 'done';
      if (b) {   // it floats away: a fading copy rises while the real one is taken out of play
        const g = this.add.graphics().setDepth(6.5);
        this.today.leavers.push({ g, x: b.body.center.x, y: b.body.center.y, r: b.r, kind: b.kind, vy: -150, age: 0 });
        this.removeBalloonSprite(b); this.balloons = this.balloons.filter((x) => x !== b); this.syncAlias();
        const c = this.add.text(b.body.center.x, b.body.center.y - 50, '+1 done', { fontFamily: 'system-ui, sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#f2c94c', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
        this.tweens.add({ targets: c, y: c.y - 60, alpha: 0, duration: 1400, onComplete: () => c.destroy() });
      }
      if (getSettings().sound) playChime();
      Rec.event(this.time.now, 'myday-done', { title: it.title });
      this.mdTodayUi();
    }
    mdTodayUi() { this.applyUi(); for (const fn of listeners) fn(this); }
    mdTodaySet(min) { if (this.today) { this.today.clock = Math.min(this.today.end, Math.max(this.today.wake, min)); } }
    mdTodayStep(time, delta) {
      const t = this.today; if (this.mdMode !== 'today' || !t) return;
      const dt = Math.min(250, delta || 16.7) / 1000;
      if (!t.over) {
        t.clock += dt * (Number(getTune().daySpeed) || 4);   // day minutes per real second (4 = the 16 awake hours take 4 minutes)
        if (t.clock >= t.end) { t.clock = t.end; t.over = true; }
      }
      for (const it of t.items) {
        if (it.state === 'waiting' && t.clock >= it.start) { if (t.clock >= it.end) it.state = 'missed'; else { this.mdTodayDrop(it); this.mdTodayUi(); } }
        else if (it.state === 'up' && t.clock >= it.end) this.mdTodayDone(it);
      }
      for (const l of [...t.leavers]) {
        l.age += dt; l.y += l.vy * dt;
        l.g.clear(); l.g.setAlpha(Math.max(0, 1 - l.age / 1.5));
        this.drawBalloon(l.g, { body: { center: { x: l.x, y: l.y } }, kind: l.kind, r: l.r });
        if (l.age >= 1.5) { l.g.destroy(); t.leavers.splice(t.leavers.indexOf(l), 1); }
      }
      this.mdTodayDraw();
    }
    mdTodayDraw() {
      const t = this.today; if (!t || !this.mdClockText) return;
      const c = this.mdTodayCounts();
      this.mdClockText.setText(`${t.label.split(' ')[0]} ${fmtClock(t.clock)}${t.over ? ' \u00b7 over' : ''}`);
      this.mdSumText.setText(`+${c.done} done  x${c.missed} missed  ${c.waiting} to come`);
      const y = hourY(t.clock / 60), g = this.mdMarker; g.clear();
      g.lineStyle(1, 0x38c7e0, 0.18).lineBetween(30, y, WIDTH - WALL, y);
      g.fillStyle(0x38c7e0, 0.95).fillTriangle(8, y - 5, 8, y + 5, 17, y);
      g.lineStyle(2, 0x38c7e0, 0.9).lineBetween(16, y, 60, y);
      t.items.forEach((it, i) => {
        const tx = this.mdLegend[i], pre = it.state === 'done' ? '+ ' : it.state === 'missed' ? 'x ' : it.state === 'up' ? '> ' : '  ';
        const txt = `${pre}${it.allDay ? 'all day' : fmtShort(it.start)} ${it.title}`;
        if (tx.text !== txt) tx.setText(txt);
        tx.setAlpha(it.state === 'done' ? 0.4 : it.state === 'missed' ? 0.55 : it.state === 'up' ? 1 : 0.75);
      });
    }
    mdFrame() {
      if (!this.mdLabels) return;
      const live = new Set();
      for (const b of this.balloons) {
        if (b.mdItem == null) continue;
        live.add(b.mdItem);
        let t = this.mdLabels.get(b.mdItem);
        if (!t) { t = this.add.text(0, 0, '', { fontFamily: 'system-ui, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffffff', stroke: '#1a1d1a', strokeThickness: 3 }).setOrigin(0.5).setDepth(7); this.mdLabels.set(b.mdItem, t); }
        const txt = b.mdText || '';
        if (t.text !== txt) t.setText(txt);
        t.setPosition(b.body.center.x, b.body.center.y).setVisible(true);
      }
      for (const [id, t] of this.mdLabels) if (!live.has(id)) { t.destroy(); this.mdLabels.delete(id); }
    }
    applyUi() {
      super.applyUi();
      if (!this.mdLabels) return;
      this.hitsText.setText(`${this.balloons.length} up`);   // Today: the same count (balloons in the air)
      this.bestText.setVisible(false);
      this.chipTexts.forEach((t) => t.setVisible(false));
    }
  };
}

// ---- the page side: entry / Back buttons everywhere, the "+ Balloon" panel only on the My Day board ----
export function bindMyDay(getScene) {
  const $ = (id) => document.getElementById(id);
  const on = isMyDay();
  const go = (fn) => () => { const u = new URL(location.href); fn(u.searchParams); location.href = u.toString(); };
  const entry = $('myday-btn'), back = $('myday-back'), addBtn = $('myday-add-btn');
  if (entry) { entry.hidden = on; entry.onclick = go((q) => q.set('board', 'myday')); }
  if (!on) return;
  if (back) { back.hidden = false; back.onclick = go((q) => q.delete('board')); }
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
    if (!t) return;
    const c = s.mdTodayCounts();
    $('md-today-title').textContent = `${t.label} \u00b7 ${t.total > t.items.length ? `first ${t.items.length} of ${t.total}` : `${t.items.length} events`}`;
    $('md-today-sum').textContent = `${fmtClock(t.clock)} \u00b7 +${c.done} done \u00b7 x${c.missed} missed \u00b7 ${c.up} up \u00b7 ${c.waiting} to come`;
    const ul = $('md-today-list'); ul.textContent = '';
    for (const it of t.items) {
      const li = document.createElement('li'); li.dataset.idx = String(it.idx);
      const dot = document.createElement('span'); dot.className = 'md-dot'; dot.style.background = it.color;
      const nm = document.createElement('span'); nm.className = 'md-row-name'; nm.textContent = `${it.allDay ? 'all day' : fmtShort(it.start) + '\u2013' + fmtShort(it.end)} ${it.title}`;
      const st = document.createElement('span'); st.className = 'md-row-state'; st.textContent = it.state === 'waiting' ? 'later' : it.state;
      li.append(dot, nm, st);
      if (it.state === 'missed' && t.clock < it.end && !t.over) { const put = document.createElement('button'); put.type = 'button'; put.className = 'md-btn md-row-put'; put.dataset.tput = String(it.idx); put.textContent = 'Put back'; li.append(put); }
      ul.appendChild(li);
    }
  };
  const render = () => {
    const s = sc(); renderToday(s); const items = s && s.mdItems ? s.mdItems : [];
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
  $('md-today-load').addEventListener('click', () => { const s = sc(); if (s) s.mdTodayLoad(); render(); });
  $('md-today-stop').addEventListener('click', () => { const s = sc(); if (s) s.mdTodayStop(true); render(); });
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
