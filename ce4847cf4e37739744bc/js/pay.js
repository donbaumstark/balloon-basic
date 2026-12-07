// 5.7.20 money for My Day. Whole cents everywhere (no float drift). A persistent wallet in localStorage (the player's spendable total, for later
// upgrades: watch, car, glasses; there is no store yet), a per-day ledger, and a data-only helper hook (the helper gets the money, not the player).
import { PAY, SPARK } from './config.js?v=20261201v5ckb';
import { getTune } from './tune.js?v=20261201v5ckb';

export const WALLET_KEY = 'balloon3.wallet.v1';
export const cents = (dollars) => Math.round(Number(dollars) * 100);
// 5.10.11: the Work pay rate ($/h) is a player setting (gear menu). It falls back to PAY.workHourly (26) when unset or not a number.
export function workHourly() {
  const R = PAY.rateSetting || {}, v = Number(getTune() && getTune().payRate);
  if (R.on === false || !Number.isFinite(v) || v < 0) return PAY.workHourly;
  const lo = Number.isFinite(R.min) ? R.min : 0, hi = Number.isFinite(R.max) ? R.max : Infinity;
  return Math.round(Math.min(hi, Math.max(lo, v)) * 100) / 100;
}

export const workDockCents = () => cents(workHourly() * PAY.workMissHours);   // 5.7.26: one miss of the Work balloon
export const meetingDockCents = (it) => cents(workHourly() * (((it.end - it.start) || 0) / 60) * PAY.meetingMissFrac);   // 5.7.26: a meeting landing docks its length at the Work rate
export const fmtMoney = (c) => { const n = Math.round(Number(c) || 0), neg = n < 0, a = Math.abs(n); return `${neg ? '-' : ''}$${Math.floor(a / 100).toLocaleString('en-US')}.${String(a % 100).padStart(2, '0')}`; };

export function loadWallet() {
  const w = { v: 1, cents: 0, helpers: {}, ledger: [], paid: {} };
  try {
    const r = JSON.parse(localStorage.getItem(WALLET_KEY) || 'null');
    if (r && typeof r === 'object') {
      w.cents = Number.isFinite(r.cents) ? Math.max(0, Math.round(r.cents)) : 0;
      if (r.helpers && typeof r.helpers === 'object') for (const k of Object.keys(r.helpers)) if (Number.isFinite(r.helpers[k])) w.helpers[String(k).slice(0, 24)] = Math.max(0, Math.round(r.helpers[k]));
      if (Array.isArray(r.ledger)) w.ledger = r.ledger.slice(-60);
      if (r.paid && typeof r.paid === 'object') w.paid = r.paid;
    }
  } catch (e) { /* blocked storage: the wallet lives for this visit only */ }
  return w;
}
export function saveWallet(w) {
  try { localStorage.setItem(WALLET_KEY, JSON.stringify({ v: 1, cents: w.cents, helpers: w.helpers, ledger: w.ledger.slice(-60), paid: w.paid })); } catch (e) { /* ignore */ }
}

// What a Today item pays when won: { cents, kind, label, toWallet } or null (no pay on this balloon).
export function payFor(it) {
  if (!it || !it.pay) return null;
  if (it.pay === 'ref') return { kind: 'ref', label: PAY.ref.label, cents: cents(PAY.ref.perGame), toWallet: true };
  if (it.pay === 'spark' && it.orderCents != null) return { kind: 'spark', label: 'Spark order', cents: Math.max(0, Math.round(it.orderCents)), toWallet: true };   // 5.8.0: one Spark evening order
  if (it.pay === 'spark') return { kind: 'spark', label: PAY.spark.label, cents: cents(PAY.spark.total), toWallet: true };
  if (it.pay === 'work') {   // 5.7.26: each time Work landed it docked a half hour; the docks come off the pay (never below $0)
    const base = cents(workHourly() * ((it.end - it.start) / 60)), lunch = Math.min(base, cents(workHourly() * Math.max(0, it.lunchUnpaid || 0) / 60));   // 5.7.26: lunch is unpaid
    const gross = base - lunch, meetingDocked = Math.max(0, it.meetingDocked || 0), docked = Math.min(gross, Math.max(0, it.docks || 0) * workDockCents() + meetingDocked);
    return { kind: 'work', label: PAY.work.label, cents: gross - docked, gross, docked, meetingDocked, lunch, toWallet: true };
  }
  return null;
}
// What a Today item COSTS when it is caught (Christmas Lights): { cents, kind, label } or null. dateStr is the day as YYYY-MM-DD; the price is by weekday.
export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const weekdayOf = (dateStr) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || '')); return m ? WEEKDAYS[new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDay()] : null; };
export function costFor(it, dateStr) {
  if (!it || it.cost !== 'lights') return null;
  const d = weekdayOf(dateStr), v = d && Object.prototype.hasOwnProperty.call(PAY.lightsCost, d) ? PAY.lightsCost[d] : PAY.lightsCostDefault;
  return { kind: 'lights', label: 'Christmas Lights', cents: cents(v), weekday: d };
}
// Take a cost out of the wallet (never below $0). Returns { cents, taken, wallet } for the caller to show.
export function spendCost(w, it, dayKey, nowIso) {
  const c = costFor(it, dayKey); if (!c || c.cents <= 0) return null;
  const taken = Math.min(c.cents, w.cents); w.cents -= taken;
  w.ledger.push({ at: nowIso || '', day: dayKey, title: it.title, kind: 'cost', cents: -c.cents, taken: -taken });
  saveWallet(w);
  return { cents: c.cents, taken, wallet: w.cents, weekday: c.weekday };
}
// Spark legs from PAY.spark (minutes of the day): { at, note, heavy }.
export function sparkLegs() {
  const hm = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  return PAY.spark.stops.map((s) => ({ at: hm(s.at), note: s.note || '', heavy: !!s.heavy }));
}
export const sparkPickup = () => { const [h, m] = PAY.spark.pickup.at.split(':').map(Number); return h * 60 + m; };

// 5.8.2 the Spark evening's order list: Food / Groceries / Shop in a mix picked from the date (same date = same evening). Pure and testable.
// Orders run back to back from SPARK.firstAt (SPARK.gapMins between), never end after SPARK.lastEnd, never more than SPARK.maxOrders, never more of a type than its max. The first is always Food.
// Returns [{ kind, label, color, cents, at, legs:[{ n, at }] }] in minutes of the day (legs[i].at = when that tap's timer ends).
export function sparkPlan(seed = '', cfg = SPARK, force = null) {
  const hm = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  let h = 2166136261; for (const ch of `spark|${seed}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) % 100000) / 100000; };   // small seeded random
  const types = cfg.types, ids = Object.keys(types), counts = {}, out = [], last = hm(cfg.lastEnd), cap = Math.max(0, Math.round(cfg.maxOrders));
  const dur = (id) => types[id].legs.reduce((a, l) => a + l.m, 0);
  let t = hm(cfg.firstAt);
  while (out.length < cap) {
    let id;
    if (force) { if (out.length >= force.length) break; id = types[force[out.length]] ? force[out.length] : ids[0]; }   // debug only: ?spark=food,groceries,...
    else {
      const open = ids.filter((k) => (counts[k] || 0) < (types[k].max == null ? 99 : types[k].max));
      if (!open.length) break;
      if (!out.length && open.includes(ids[0])) id = ids[0];
      else { const tot = open.reduce((a, k) => a + types[k].weight, 0); let r = rnd() * tot; id = open[open.length - 1]; for (const k of open) { r -= types[k].weight; if (r < 0) { id = k; break; } } }
      if (t + dur(id) > last) id = open.filter((k) => t + dur(k) <= last).sort((a, b) => dur(a) - dur(b))[0];   // the one picked does not fit: the shortest that does, else stop
    }
    if (!id || t + dur(id) > last) break;
    counts[id] = (counts[id] || 0) + 1;
    const ty = types[id]; let at = t; const legs = ty.legs.map((l) => { at += l.m; return { n: l.n, at }; });
    out.push({ kind: id, label: ty.label, color: ty.color, cents: Math.round(ty.cents), at: t, legs });
    t = at + Math.round(cfg.gapMins);
  }
  return out;
}

// Helper hook (data only): who gets this balloon's money. null = the player.
export function recipientOf(it) { return it && typeof it.helper === 'string' && it.helper ? it.helper.slice(0, 24) : null; }

// Bank a win. Returns { cents, who, wallet cents after, banked } for the caller to show. A helper's share goes to wallet.helpers[id], not the player's total.
export function bankWin(w, it, dayKey, nowIso) {
  const p = payFor(it); if (!p || p.cents <= 0) return null;
  const key = `${dayKey}|${it.title}|${it.start}`;
  const dup = !!PAY.oncePerDay && !!w.paid[key];
  const who = recipientOf(it);
  const helperC = who ? Math.round(p.cents * Math.min(1, Math.max(0, PAY.helperShare))) : 0;
  const playerC = p.cents - helperC;
  const banked = !dup && p.toWallet;
  if (!dup) {
    if (who) w.helpers[who] = (w.helpers[who] || 0) + helperC;
    if (banked) w.cents += playerC;
    w.paid[key] = nowIso || 1;
    w.ledger.push({ at: nowIso || '', day: dayKey, title: it.title, kind: p.kind, cents: p.cents, docked: p.docked || 0, lunch: p.lunch || 0, who: who || 'player', banked });
  }
  saveWallet(w);
  return { lunch: dup ? 0 : (p.lunch || 0), docked: dup ? 0 : (p.docked || 0), cents: dup ? 0 : p.cents, playerCents: dup ? 0 : playerC, who: who || 'player', banked, dup, wallet: w.cents };
}
