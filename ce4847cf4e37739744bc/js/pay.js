// 5.7.20 money for My Day. Whole cents everywhere (no float drift). A persistent wallet in localStorage (the player's spendable total, for later
// upgrades: watch, car, glasses; there is no store yet), a per-day ledger, and a data-only helper hook (the helper gets the money, not the player).
import { PAY } from './config.js?v=20261201v5chx';

export const WALLET_KEY = 'balloon3.wallet.v1';
export const cents = (dollars) => Math.round(Number(dollars) * 100);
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

// What a Today item pays when won: { cents, kind, label, placeholder, toWallet } or null (no pay on this balloon).
export function payFor(it) {
  if (!it || !it.pay) return null;
  if (it.pay === 'ref') return { kind: 'ref', label: PAY.ref.label, cents: cents(PAY.ref.perGame), placeholder: false, toWallet: true };
  if (it.pay === 'spark') return { kind: 'spark', label: PAY.spark.label, cents: cents(PAY.spark.total), placeholder: false, toWallet: true };
  if (it.pay === 'work') return { kind: 'work', label: PAY.work.label, cents: cents(PAY.work.perHour * ((it.end - it.start) / 60)), placeholder: !!PAY.work.placeholder, toWallet: !!PAY.work.toWallet };
  return null;
}
// Spark legs from PAY.spark (minutes of the day): { at, note, heavy }.
export function sparkLegs() {
  const hm = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  return PAY.spark.stops.map((s) => ({ at: hm(s.at), note: s.note || '', heavy: !!s.heavy }));
}
export const sparkPickup = () => { const [h, m] = PAY.spark.pickup.at.split(':').map(Number); return h * 60 + m; };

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
    w.ledger.push({ at: nowIso || '', day: dayKey, title: it.title, kind: p.kind, cents: p.cents, who: who || 'player', placeholder: p.placeholder, banked });
  }
  saveWallet(w);
  return { cents: dup ? 0 : p.cents, playerCents: dup ? 0 : playerC, who: who || 'player', placeholder: p.placeholder, banked, dup, wallet: w.cents };
}
