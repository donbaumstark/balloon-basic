// 5.7.22 (GAM-59) My Day autoplay and run log. Open with ?auto=1 or the "Autoplay my day" button in + Balloon.
// The autoplayer steers the guy with the same steer input a finger uses (no teleports, no extra powers) and plays the day by Don's rules:
//  1. ANCHOR: Work (anchor: true) is the anchor. He roams and takes any other balloon, but keeps a time reserve: when
//     (walk time to the anchor + AUTO_RULES.anchorMarginSecs) >= the anchor's time to the floor, he drops what he is doing and goes to it.
//  2. COMMITMENT (5.7.24): once he starts a ref he stays for the rest of that game; once he arrives at Lights he is locked there for COMMIT.lightsMins (15). He catches nothing else (flexible included). Autoplay will not start a commitment that would make him miss Work.
//  3. LOCATION: rivals come from buildToday (different spots, or two full/exclusive, overlapping in time).
//  4. RIVAL PICK (one simple rule): higher pay, then higher focus (full > partial > background), then earlier start, then Field 1 (Don: he generally refs Field 1), then listed first.
//     A balloon he already caught keeps its place. Every pick not settled by pay is logged as a DECISION for Don.
//  5. RUN LOG: at day end a report lists caught, missed-rival (expected) and missed-unexpected balloons with times and reasons,
//     the decisions and the flags. Saved in localStorage (AUTO_KEY) and printed to the console as JSON; shown on screen in autoplay.
import { payFor, fmtMoney, workDockCents } from './pay.js?v=20261201v5ckj';
import { LUNCH, LIGHTS, FLOOR } from './config.js?v=20261201v5ckj';   // 5.7.26
import { starsFor, colorTable, COMMIT, commitKindOf, commitUntilOf, getTvs, getPhone, showSlots } from './rules.js?v=20261201v5ckj';   // 5.7.24

export const AUTO_KEY = 'balloon3.autoplay.v1';
export const AUTO_RULES = {
  preDropMins: 4,          // 5.7.27: idle, he moves under a kept balloon that drops in within this many game minutes
  anchorMarginSecs: 1.5,   // the reserve: seconds of slack on top of the walk back to the anchor
  replanMs: 250,           // how often the plan is redone (real ms)
  pickOrder: ['higher pay', 'higher focus', 'earlier start', 'preferred spot (Field 1)', 'listed first'],
};
const FOCUS_RANK = { background: 0, partial: 1, full: 2 };
export const fmtT = (min) => { if (!Number.isFinite(min)) return '-'; const t = Math.floor(min), h = Math.floor(t / 60) % 24, m = t % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const payCents = (it) => { const p = payFor(it); return p ? p.cents : 0; };
const name = (it) => (it ? `${it.title}${/field\s*\d/i.test(it.loc || '') ? ` (${/field\s*\d+/i.exec(it.loc)[0]})` : ''}` : '-');
const span = (it) => `${fmtT(it.start)}\u2013${fmtT(it.end)}`;
// 5.7.23 (Don): on a same-pay, same-focus, same-start tie he prefers Field 1 (he generally refs Field 1)
export const PREFER_SPOTS = [/\bfield\s*#?\s*1\b/i];
const prefScore = (it) => (PREFER_SPOTS.some((re) => re.test(`${it.loc || ''} ${it.title || ''}`)) ? 1 : 0);
const tvLen = (a, b) => (a.isTv && b.isTv ? (b.end - b.start) - (a.end - a.start) : 0);   // 5.7.26 one TV: among TV shows the longest (the most taps) is picked first
const rankSort = (a, b) => (payCents(b) - payCents(a)) || ((FOCUS_RANK[b.focus] || 0) - (FOCUS_RANK[a.focus] || 0)) || tvLen(a, b) || (a.start - b.start) || (prefScore(b) - prefScore(a)) || (a.idx - b.idx);
// which of two rivals wins, and by which step of the rule
export function compareRank(a, b) {
  const pa = payCents(a), pb = payCents(b);
  if (pa !== pb) return { win: pa > pb ? a : b, rule: 'higher pay' };
  const fa = FOCUS_RANK[a.focus] || 0, fb = FOCUS_RANK[b.focus] || 0;
  if (fa !== fb) return { win: fa > fb ? a : b, rule: 'higher focus' };
  if (a.start !== b.start) return { win: a.start < b.start ? a : b, rule: 'earlier start' };
  if (prefScore(a) !== prefScore(b)) return { win: prefScore(a) > prefScore(b) ? a : b, rule: 'preferred spot (Field 1)' };
  return { win: a.idx < b.idx ? a : b, rule: 'listed first' };
}
// Greedy plan over the balloons still to play: caught ones first, then by rank; each one is kept unless a kept rival blocks it.
// opts.lockedTo: the Lights item he is locked at; opts.reachable(it): may a balloon that was skipped as a rival come back now?
const scr = (n) => (n === 1 ? 'one screen' : n + ' screens');   // 5.7.37: TV slots (TVs + the phone)
export function planDay(items, { committed = [], lockedTo = null, wasSkipped = new Set(), reachable = () => true } = {}) {
  const live = items.filter((it) => it.state === 'waiting' || it.state === 'up');
  const keep = [], skip = new Map();
  const order = [...live.filter((it) => committed.includes(it)), ...live.filter((it) => !committed.includes(it)).sort(rankSort)];
  for (const it of order) {
    if (lockedTo && it !== lockedTo) { const until = lockedTo.commitUntil != null ? lockedTo.commitUntil : lockedTo.end; if (it.start < until) { skip.set(it.idx, { by: lockedTo.idx, rule: `committed at ${lockedTo.short} until ${fmtT(until)}`, kind: 'lock' }); continue; } }
    if (it.isTv) {   // 5.7.26 one TV: only TVS shows at a time; an overlapping show cannot be counted
      const held = keep.filter((k) => k.isTv && k.start < it.end && it.start < k.end);
      const focusOver = keep.some((k) => (k.meeting || k.pay === 'ref' || k.category === 'ref') && k.start < it.end && it.start < k.end);   // 5.7.37: the phone cannot be used while a ref / meeting lock overlaps
      const slots = showSlots(getTvs(), getPhone(), focusOver);
      if (held.length >= slots) { skip.set(it.idx, { by: held[0].idx, rule: `${scr(slots)} (TVS ${getTvs()}${getPhone() ? ', phone' + (focusOver ? ' blocked by a focus lock' : '') : ''})`, kind: 'tv' }); continue; }
    }
    const blk = keep.find((k) => (k.rivals || []).includes(it.idx));
    if (blk) { const c = compareRank(blk, it), caught = committed.includes(blk); skip.set(it.idx, { by: blk.idx, rule: caught && c.win !== blk ? `already caught ${blk.short} (the rule would pick ${it.short}, but it was out of reach when the earlier rival ended)` : c.rule, caught, kind: 'rival' }); continue; }
    if (wasSkipped.has(it.idx) && it.state === 'up' && !reachable(it)) { skip.set(it.idx, { by: null, rule: 'its rivals are over, but it lands before he can get there', kind: 'late' }); continue; }
    keep.push(it);
  }
  return { keep: new Set(keep.map((k) => k.idx)), skip };
}

export class AutoPilot {
  constructor(sc, { drive = false } = {}) {
    this.sc = sc; this.drive = drive; this.mode = 'roam'; this.target = null; this.lastPlan = -1e9; this.plan = null;
    this.prev = new Map(); this.dockSeen = new Map(); this.firstCatch = new Map(); this.skipSeen = new Map(); this.decided = new Set();
    this.log = []; this.decisions = []; this.flags = []; this.outcomes = []; this.report = null; this.anchorBounces = 0;
    this.startedAt = null;
    this.onErr = (e) => this.flag(null, `script error: ${(e && (e.message || (e.reason && e.reason.message))) || 'unknown'}`);
    try { window.addEventListener('error', this.onErr); window.addEventListener('unhandledrejection', this.onErr); } catch (e) { /* no window */ }
    if (this.drive) this.mkLabel();
  }
  mkLabel() {
    if (this.label || !this.sc.add) return;
    this.label = this.sc.add.text(26, 700, 'AUTO', { fontFamily: 'system-ui, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#7ee08a', stroke: '#0f1210', strokeThickness: 3 }).setOrigin(0, 0.5).setDepth(9);
  }
  setDrive(on) {
    this.drive = !!on;
    if (on) this.mkLabel(); else { if (this.label) { this.label.destroy(); this.label = null; } if (this.sc.steer) this.sc.steer.id = null; }
  }
  destroy() {
    try { window.removeEventListener('error', this.onErr); window.removeEventListener('unhandledrejection', this.onErr); } catch (e) { /* */ }
    if (this.label) { this.label.destroy(); this.label = null; }
    if (this.drive && this.sc.steer) this.sc.steer.id = null;
  }
  clock() { return this.sc.today ? this.sc.today.clock : 0; }
  ev(type, it, extra = {}) { this.log.push({ at: fmtT(this.clock()), min: +this.clock().toFixed(1), type, balloon: it ? name(it) : null, ...extra }); }
  flag(it, why) { const f = { at: fmtT(this.clock()), balloon: it ? `${name(it)} ${span(it)}` : null, why }; this.flags.push(f); this.ev('FLAG', it, { why }); }
  decide(key, d) { if (this.decided.has(key)) return; this.decided.add(key); this.decisions.push({ at: fmtT(this.clock()), ...d }); }
  replan() {
    const sc = this.sc, t = sc.today, items = t.items, v = sc.mdWalkSpeedNow(), gx = sc.guy.body.center.x;
    const old = this.plan;
    const committed = items.filter((it) => it.state === 'up' && this.firstCatch.has(it.idx) && (!old || old.keep.has(it.idx)));
    const reachable = (it) => { const b = sc.mdTodayBalloon(it); if (!b || !b.body) return false; return Math.abs(b.body.center.x - gx) / v + 0.3 < sc.mdGroundSecs(b); };
    const plan = planDay(items, { committed, lockedTo: sc.mdLockedTo || null, wasSkipped: new Set(this.skipSeen.keys()), reachable });
    for (const [idx, s] of plan.skip) {
      const it = items[idx], by = s.by != null ? items[s.by] : null, prevS = this.skipSeen.get(idx);
      if (!prevS || prevS.by !== s.by || prevS.kind !== s.kind) {   // a new skip (the blocker getting caught later does not change why)
        this.skipSeen.set(idx, { ...s, at: fmtT(this.clock()) });
        this.ev('skip', it, { for: by ? name(by) : null, rule: s.rule });
        if (s.kind === 'rival' && by && s.rule !== 'higher pay' && s.rule !== 'preferred spot (Field 1)' && !s.caught) {   // Field 1 is Don's own rule: not a question
          this.decide(`${s.by}>${idx}`, { pick: `${name(by)} ${span(by)}`, over: `${name(it)} ${span(it)}`, rule: s.rule,
            why: s.rule === 'listed first' ? 'same pay, same focus, same start: the rule falls through to the calendar order. Your call.' :
              s.rule === 'higher focus' ? `same pay; ${by.short} needs more focus (${by.focus} vs ${it.focus}).` :
              `same pay and focus; ${by.short} starts first. They overlap ${Math.round(Math.min(by.end, it.end) - Math.max(by.start, it.start))} min.` });
        }
        const ov = by ? Math.min(by.end, it.end) - Math.max(by.start, it.start) : 0;
        if (s.kind === 'rival' && by && s.rule === 'higher pay' && ov > 0 && ov <= 0.25 * (it.end - it.start)) {   // the rule is clear, but the clash is small: a preference question
          this.decide(`ov${s.by}>${idx}`, { pick: `${name(by)} ${span(by)}`, over: `${name(it)} ${span(it)}`, rule: 'higher pay',
            why: `they only overlap ${Math.round(ov)} min of ${it.short}'s ${Math.round(it.end - it.start)} min. He joins ${it.short} after ${by.short} only if it has not landed yet. Allow a short clash instead? Your call.` });
        }
      }
    }
    for (const idx of plan.keep) if (this.skipSeen.has(idx) && !(old && old.keep.has(idx)) && old) { this.ev('back-in-play', items[idx], { was: this.skipSeen.get(idx).rule }); this.skipSeen.delete(idx); }
    for (const k of plan.keep) {   // a winner that knocks out more pay than it is worth
      const it = items[k], lost = [...plan.skip].filter(([, s]) => s.by === k && s.kind === 'rival').map(([i]) => items[i]);
      const sum = lost.reduce((a, x) => a + payCents(x), 0);
      if (lost.length > 1 && sum > payCents(it)) this.decide(`sum${k}`, { pick: `${name(it)} ${span(it)}`, over: lost.map((x) => name(x)).join(' + '), rule: 'higher pay (one by one)', why: `together the skipped ones pay ${fmtMoney(sum)}, more than ${fmtMoney(payCents(it))}.` });
    }
    this.plan = plan;
  }
  watch() {
    const sc = this.sc, t = sc.today;
    for (const it of t.items) {
      const b = sc.mdTodayBalloon(it);
      if (b && !this.firstCatch.has(it.idx) && ((b.mdBounces || 0) > 0 || (b.hits || 0) > 0)) {
        this.firstCatch.set(it.idx, t.clock); this.ev('catch', it);
        const s = this.plan && this.plan.skip.get(it.idx);
        if (s && s.kind === 'rival') this.flag(it, `touched a rival the plan skipped (for ${t.items[s.by] ? t.items[s.by].short : '?'}): the two balloons sit too close`);
      }
      if ((it.docks || 0) > (this.dockSeen.get(it.idx) || 0)) { this.dockSeen.set(it.idx, it.docks); if (this.drive) this.flag(it, `WORK DOCKED: it landed (${it.docks} so far, ${fmtMoney(workDockCents())} each)`); this.ev('dock', it, { docks: it.docks }); }
      const p = this.prev.get(it.idx);
      if (p === it.state) continue;
      this.prev.set(it.idx, it.state);
      if (p === undefined && it.state === 'waiting') continue;
      if (it.state === 'up' && p === 'waiting') this.ev('drop', it);
      if (it.state === 'won' || it.state === 'lost' || it.state === 'gone') this.outcome(it);
    }
  }
  outcome(it) {
    const sc = this.sc, s = this.plan && this.plan.skip.get(it.idx), seen = this.skipSeen.get(it.idx);
    const base = { balloon: name(it), time: span(it), at: fmtT(this.clock()), pay: payCents(it) ? fmtMoney(payCents(it)) : null, taps: it.tapCount || 0, tapsTarget: it.taps || null, docks: it.docks || 0 };
    if (it.state === 'won') {
      const o = { ...base, kind: 'caught', firstTouch: this.firstCatch.has(it.idx) ? fmtT(this.firstCatch.get(it.idx)) : 'never (its window closed before it landed)', paid: it.paid ? fmtMoney(it.paid) + (it.lunchCents ? ` (lunch unpaid -${fmtMoney(it.lunchCents)})` : '') + (it.dockedCents ? ` (after -${fmtMoney(it.dockedCents)} docked, ${it.docks} x ${fmtMoney(workDockCents())})` : '') : null, spent: it.spent ? `-${fmtMoney(it.spent)}` : null };
      this.outcomes.push(o); this.ev('won', it);
      return;
    }
    const sk = seen || s;
    if (it.flexible) {   // 5.7.23: info-only / optional: skipping it is fine, low priority
      const gx2 = Math.round(sc.guy.body.center.x), tgt2 = this.target && this.target.mdToday;
      const tvBy = sk && sk.kind === 'tv' && sk.by != null ? sc.today.items[sk.by] : null;
      const why2 = tvBy ? `${scr(sc.mdShowSlots())} (TVS ${getTvs()}${getPhone() ? ' + phone' : ''}): ${tvBy.short} is up, so overlapping shows cannot be counted` : sc.mdLockedTo && !it.lockException ? `locked at ${sc.mdLockedTo.short} (location lock)` : !this.drive ? 'manual play: it reached the floor' : tgt2 ? `he was busy with ${tgt2.short} (x ${gx2}); flexible balloons only get a detour that is safe for the others` : 'reached the floor while he was idle';
      this.outcomes.push({ ...base, kind: 'missed-flexible', state: it.state, reason: why2, oneTv: !!tvBy });
      this.ev(it.state, it, { expected: true, flexible: true });
      return;
    }
    if (sk && (sk.kind === 'rival' || sk.kind === 'lock' || sk.kind === 'late')) {
      const by = sk.by != null ? sc.today.items[sk.by] : null;
      this.outcomes.push({ ...base, kind: 'missed-rival', state: it.state, reason: sk.kind === 'rival' && by ? `rival of ${name(by)} (picked by ${sk.rule})` : sk.rule });
      this.ev(it.state, it, { expected: true });
      return;
    }
    const gx = Math.round(sc.guy.body.center.x), tgt = this.target && this.target.mdToday;
    const why = !this.drive ? 'manual play: it reached the floor' :
      `reached the floor; he was at x ${gx}${tgt ? `, heading for ${tgt.short}` : ', idle'} (${this.mode})${sc.mdLockedTo ? `, locked at ${sc.mdLockedTo.short}` : ''}`;
    this.outcomes.push({ ...base, kind: 'missed-unexpected', state: it.state, reason: why });
    if (this.drive) this.flag(it, `${it.anchor ? 'ANCHOR LOST. ' : ''}${why}`);
    this.ev(it.state, it, { expected: false });
  }
  wouldMissAnchor(it) {   // 5.7.24: do not start a ref or Lights commitment if Work would hit the floor before he is free and can get back
    const sc = this.sc, t = sc.today; if (!it || !t || it.flexible) return false;
    if (!commitKindOf(it) || this.firstCatch.has(it.idx) || it.commitUntil != null) return false;
    const anc = t.items.find((i) => i.anchor && i.state === 'up'), ab = anc && sc.mdTodayBalloon(anc);
    if (!anc || !ab || !ab.body || ab.mdWorkPaused) return false;
    const until = commitUntilOf(it, t.clock); if (until == null) return false;
    const commitSecs = Math.max(0, (until - t.clock) / (sc.mdDaySpeed ? sc.mdDaySpeed() : 4));
    const workLeft = sc.mdGroundSecs(ab); if (!Number.isFinite(workLeft)) return false;
    const bx = (sc.mdTodayBalloon(it) && sc.mdTodayBalloon(it).body) ? sc.mdTodayBalloon(it).body.center.x : sc.guy.body.center.x;
    const walk = Math.abs(ab.body.center.x - bx) / sc.mdWalkSpeedNow();
    // 5.7.26: Work landing now docks a half hour instead of losing Work. Skip a ref only when the docks it would cost are as much as the game pays; Lights (no pay) is a planned outing, so it is allowed and the docks are reported.
    const horizon = commitSecs + walk + AUTO_RULES.anchorMarginSecs, P = sc.mdWorkCycle(anc);
    const docks = horizon >= workLeft ? 1 + Math.floor((horizon - workLeft) / P) : 0;
    if (!docks) return false;
    return payCents(it) > 0 && docks * workDockCents() >= payCents(it);
  }
  steerTo(x) {
    const sc = this.sc, g = sc.guy.body.center.x, rem = x - g;
    sc.steer.id = 99; sc.steer.sx = Math.abs(rem) > 14 ? g + Math.sign(rem) * 160 : x;   // full walk speed until close, then settle on the spot
  }
  step(time) {
    const sc = this.sc, t = sc.today; if (!t || sc.mdMode !== 'today') return;
    if (this.startedAt == null) this.startedAt = t.clock;
    if (!this.plan || time - this.lastPlan >= AUTO_RULES.replanMs) { this.replan(); this.lastPlan = time; }
    this.watch();
    if (t.over) { if (t.summary && !this.report) this.finish(); if (this.drive) sc.steer.id = null; return; }
    if (!this.drive) return;
    const v = sc.mdWalkSpeedNow(), g = sc.guy.body.center.x, items = t.items;
    if (sc.mdLockedTo) {   // 5.7.24: stay on the committed balloon; he cannot leave or catch anything else until it lifts
      const lb = sc.mdTodayBalloon(sc.mdLockedTo);
      if (lb && lb.body) { this.steerTo(lb.body.center.x); if (this.label) this.label.setText(`AUTO \u00b7 LOCKED ${sc.mdLockedTo.short}`); this.target = lb; return; }
    }
    let target = null, why = '';
    const anc = items.find((i) => i.anchor && i.state === 'up'), ab = anc && sc.mdTodayBalloon(anc);
    const ancOk = ab && ab.body && !ab.mdWorkPaused && !(sc.mdLockedTo && sc.mdLockedTo !== anc) && this.plan.keep.has(anc.idx);
    if (ancOk) {
      const left = sc.mdGroundSecs(ab), reach = Math.abs(ab.body.center.x - g) / v + 0.15;
      const lunchDue = !!anc.lunch && anc.lunchState === 'before' && this.clock() >= anc.lunch.start - LUNCH.slackMins && this.clock() < anc.lunch.end;   // 5.7.26: lunch time: tap Work now to go to lunch (orange), do not wait for it to land
      if (lunchDue && this.mode !== 'anchor') {
        this.mode = 'anchor'; this.anchorBounces = ab.mdBounces || 0; target = ab; why = 'lunch';
        this.ev('lunch-start', anc, { secsLeft: Number.isFinite(left) ? +left.toFixed(1) : null });
      } else if (this.mode === 'anchor') {
        if ((ab.mdBounces || 0) > this.anchorBounces) { this.mode = 'roam'; this.ev('anchor-saved', anc, { secsLeft: +left.toFixed(1) }); }
        else { target = ab; why = 'reserve'; }
      } else if (Number.isFinite(left) && reach + AUTO_RULES.anchorMarginSecs >= left) {
        this.mode = 'anchor'; this.anchorBounces = ab.mdBounces || 0; target = ab; why = 'reserve';
        this.ev('anchor-return', anc, { secsLeft: +left.toFixed(1), walkSecs: +reach.toFixed(1), dropped: this.target && this.target.mdToday && this.target !== ab ? this.target.mdToday.short : null });
      }
    } else if (this.mode === 'anchor') this.mode = 'roam';
    if (!target) {   // roam: the kept balloon that lands soonest and that he can still reach (else the soonest one anyway)
      let best = null, bd = Infinity, any = null, ad = Infinity, flex = null, fd = Infinity;
      for (const it of items) {
        if (it.state !== 'up' || it.anchor || !this.plan.keep.has(it.idx)) continue;
        if (sc.mdLockedTo && sc.mdLockedTo !== it) continue;
        const b = sc.mdTodayBalloon(it); if (!b || !b.body || (b.mdSafe && FLOOR.rebound === true) || b.mdLockRise || b.mdWorkPaused) continue;   // 5.10.16: with no floor rebound a safe balloon lands like any other, so he keeps tapping it
        const left = sc.mdGroundSecs(b); if (!Number.isFinite(left)) continue;
        const reach = Math.abs(b.body.center.x - g) / v;
        if (!this.firstCatch.has(it.idx) && this.wouldMissAnchor(it)) {   // starting this commitment would make him miss Work
          const anc = sc.today.items.find((i) => i.anchor && i.state === 'up');
          if (!this.skipSeen.has(it.idx) || this.skipSeen.get(it.idx).kind !== 'anchor') {
            this.skipSeen.set(it.idx, { by: anc ? anc.idx : null, rule: 'starting this commitment would make him miss Work', kind: 'anchor' });
            this.ev('skip', it, { rule: 'would miss Work' });
          }
          continue;
        }
        if (it.flexible) { if (reach < left && left < fd) { fd = left; flex = b; } continue; }   // 5.7.23: flexible balloons are low priority, handled below
        if (reach < left && left < bd) { bd = left; best = b; }
        if (left < ad) { ad = left; any = b; }
      }
      target = best || any; why = target ? 'soonest' : 'idle';
      if (flex) {   // a flexible balloon only when nothing else needs him, or when the detour still leaves the safe margin for the soonest other balloon
        if (!target) { target = flex; why = 'flexible'; }
        else {
          const lt = sc.mdGroundSecs(target), detour = Math.abs(flex.body.center.x - g) / v + Math.abs(flex.body.center.x - target.body.center.x) / v + 0.6;
          if (Number.isFinite(lt) && detour + AUTO_RULES.anchorMarginSecs < lt) { target = flex; why = 'flexible'; }
        }
      }
    }
    if (!target && !sc.mdLockedTo && !items.some((it) => it.state === 'waiting' && it.start - this.clock() <= AUTO_RULES.preDropMins && it.start >= this.clock() && this.plan.keep.has(it.idx))) {   // 5.7.30: Lights bonus taps (Sara smiles) only when nothing else needs him
      for (const it of items) { if (!it.bonus || it.state !== 'won' || it.bonus.gone || it.bonus.leaveAt || it.bonus.n >= LIGHTS.bonusMax) continue; const bb = sc.mdTodayBalloon(it); if (bb && bb.body) { target = bb; why = 'bonus'; break; } }
    }
    let preX = null;   // 5.7.27: idle and a kept balloon is about to drop in: wait under where it will land (a new balloon is only reachable in the last second of its drop)
    if (!target && !(sc.mdLockedTo)) {
      let soon = null;
      for (const it of items) if (it.state === 'waiting' && it.start - this.clock() <= AUTO_RULES.preDropMins && it.start >= this.clock() && this.plan.keep.has(it.idx) && (!soon || it.start < soon.start)) soon = it;
      if (soon) { try { preX = sc.mdTodayX(soon); } catch (e) { preX = null; } }
    }
    if (this.target !== target) { this.target = target; if (target) this.ev('go', target.mdToday, { why }); }
    this.steerTo(target ? target.body.center.x : preX != null ? preX : g);
    if (this.label) { const s = target ? `AUTO \u2192 ${target.mdToday.short}${why === 'reserve' ? ' (reserve)' : ''}` : 'AUTO'; if (this.label.text !== s) this.label.setText(s); }
  }
  finish() {
    const sc = this.sc, t = sc.today;
    for (const it of t.items) if (!this.outcomes.some((o) => o.balloon === name(it) && o.time === span(it))) {   // anything still open at day end
      if (it.state === 'won' || it.state === 'lost' || it.state === 'gone') this.outcome(it);
      else { this.outcomes.push({ balloon: name(it), time: span(it), kind: 'missed-unexpected', state: it.state, reason: `still ${it.state} at day end` }); if (this.drive) this.flag(it, `still ${it.state} at day end`); }
    }
    const by = (k) => this.outcomes.filter((o) => o.kind === k);
    const build = (typeof window !== 'undefined' && window.BALLOON_BUILD) || {};
    this.report = {
      version: build.version || null, cache: build.cache || null, day: t.label, date: t.date, mode: this.drive ? 'autoplay' : 'manual',
      daySpeed: sc.mdDaySpeed ? sc.mdDaySpeed() : null, from: fmtT(this.startedAt), to: fmtT(t.clock), savedAt: new Date().toISOString(),
      rules: { anchor: (t.items.find((i) => i.anchor) || {}).title || null, anchorMarginSecs: AUTO_RULES.anchorMarginSecs, pickOrder: AUTO_RULES.pickOrder },
      totals: { caught: by('caught').length, missedRival: by('missed-rival').length, missedFlexible: by('missed-flexible').length, missedUnexpected: by('missed-unexpected').length, of: t.items.length, earned: fmtMoney(sc.earnedCents || 0), docked: fmtMoney(sc.dockedCents || 0), spent: fmtMoney(sc.spentCents || 0), net: fmtMoney(sc.dayCents || 0) },
      caught: by('caught'), missedRival: by('missed-rival'), missedFlexible: by('missed-flexible'), missedUnexpected: by('missed-unexpected'),
      colorTable: colorTable(new Set(t.items.map((i) => i.colorId))), rules: t.items.map((i) => ruleRow(i)), unclear: t.items.filter((i) => !i.colorClear).map((i) => unclearRow(i)),
      taps: t.items.map((i) => ({ balloon: name(i), time: span(i), target: i.taps || null, measured: i.tapCount || 0, docks: i.docks || 0, meetingDocked: i.dockedMeeting || 0, miss: i.pay === 'ref' ? 'game lost, $30 not earned' : i.pay === 'work' ? 'docks $13 per landing, Work goes on' : i.meeting ? 'string snaps, Work goes on, meeting time docked from Work' : i.lockMins ? 'none (the $10 at arrival is already paid)' : 'none', lunchOut: i.lunchOutAt != null ? fmtT(i.lunchOutAt) : null, lunchIn: i.lunchInAt != null ? fmtT(i.lunchInAt) : null, lunchLate: !!i.lunchLate, lunchMins: i.lunchOutAt != null && i.lunchInAt != null ? Math.round(i.lunchInAt - i.lunchOutAt) : null, finish: !!i.tapsFinish, rule: i.tapsRule || 'old focus timer', state: i.state, tv: !!i.isTv })), tvs: t.tvs || getTvs(),
      stars: starsFor(t.items, t.tvs, t.phone), phone: !!t.phone, saraSmiles: sc.saraSmiles || 0, catSaves: t.cat ? t.cat.saves : null,   // 5.7.30: Lights bonus taps
      decisions: this.decisions, flags: this.flags, log: this.log,
    };
    try { localStorage.setItem(AUTO_KEY, JSON.stringify(this.report)); } catch (e) { /* storage blocked */ }
    try { window.__autoReport = this.report; console.log('[balloon autoplay report] ' + JSON.stringify(this.report)); } catch (e) { /* */ }
    if (this.drive) showReport(this.report);
  }
}

const spotOf = (it) => (it.locKey && it.locKey !== 'home' ? (it.loc || it.locKey) : 'home / none');
export const ruleRow = (it) => ({ balloon: name(it), time: span(it), color: `${it.colorId || '-'} ${it.colorName || ''}`.trim(), category: it.category, spot: spotOf(it), focus: it.focus, kind: it.flexible ? 'flexible' : 'placed', movable: it.movable ? 'movable' : 'fixed', anchor: !!it.anchor, overrides: it.overrides || [], overrideNote: it.overrideNote || '' });
export const unclearRow = (it) => ({ balloon: name(it), time: span(it), color: `${it.colorId || '-'} ${it.colorName || ''}`.trim(), assumed: `${it.category}, ${it.flexible ? 'flexible' : 'placed'}, ${it.movable ? 'movable' : 'fixed'}, ${it.focus} focus, ${spotOf(it)}`,
  why: it.overrideNote || it.colorNote || 'the color does not settle the category',
  ask: `${it.title}: is it flexible (optional, no place, never a rival), or placed? Fixed or movable? Full focus or partial?` });
export function reportText(r) {
  const L = [];
  L.push(`${r.day} \u00b7 ${r.mode} \u00b7 ${r.version || ''} \u00b7 Day speed ${r.daySpeed}`);
  L.push(`Caught ${r.totals.caught} of ${r.totals.of} \u00b7 missed rival ${r.totals.missedRival} \u00b7 skipped flexible ${r.totals.missedFlexible} \u00b7 missed unexpected ${r.totals.missedUnexpected}`);
  L.push(`Money: earned ${r.totals.earned}${r.totals.docked && r.totals.docked !== '$0.00' ? ` (Work docks already taken off: ${r.totals.docked})` : ''} \u00b7 spent ${r.totals.spent} \u00b7 NET ${r.totals.net}`);
  L.push('', 'CAUGHT'); for (const o of r.caught) L.push(`+ ${o.time}  ${o.balloon}  (first touch ${o.firstTouch}${o.paid ? `, ${o.paid}` : ''}${o.spent ? `, ${o.spent}` : ''})`);
  L.push('', 'MISSED, RIVAL (expected)'); for (const o of r.missedRival) L.push(`- ${o.time}  ${o.balloon}  ${o.state} ${o.at}: ${o.reason}`);
  L.push('', 'SKIPPED, FLEXIBLE (optional, low priority)'); if (!(r.missedFlexible || []).length) L.push('none'); for (const o of r.missedFlexible || []) L.push(`~ ${o.time}  ${o.balloon}  ${o.state} ${o.at}: ${o.reason}`);
  L.push('', `TAPS per balloon (measured vs target; TVS ${r.tvs}${r.phone ? ' + phone' : ''}: ${r.tvs === 1 ? 'one TV' : r.tvs + ' TVs'})`); for (const k of r.taps || []) L.push(`${k.balloon.padEnd(26)} ${k.time.padEnd(18)} target ${String(k.target == null ? '-' : k.target).padStart(2)}  measured ${String(k.measured).padStart(2)}  ${k.state}${k.finish ? ' (won on its last tap)' : ''}${k.docks ? `  DOCKED ${k.docks} x half hour` : ''}${k.state === 'lost' || k.state === 'gone' ? `  [miss: ${k.miss}]` : ''}${k.meetingDocked ? `  MEETING MISSED: -${fmtMoney(k.meetingDocked)} off Work` : ''}${k.lunchOut ? `  LUNCH out ${k.lunchOut} in ${k.lunchIn || '-'} (${k.lunchMins == null ? '?' : k.lunchMins} min unpaid)${k.lunchLate ? ' LATE: docked' : ''}` : ''}`);
  if (r.catSaves != null) L.push('', `Cat saves: ${r.catSaves}  (the cat helper bats one flexible balloon back up per day; not one of his taps)`);
  if (r.saraSmiles != null) L.push('', `Sara smiles: ${r.saraSmiles}  (optional bonus taps on Lights after its win; no money, no stars)`);
  if (r.stars) L.push('', `STARS: ${'\u2605'.repeat(r.stars.stars)}${'\u2606'.repeat(3 - r.stars.stars)} (${r.stars.stars} of 3)  work kept: ${r.stars.work ? 'yes' : 'no'}  must-dos: ${r.stars.mustDo ? 'yes' : 'no'}  flexible: ${r.stars.flexible ? 'yes' : 'no'}${r.stars.notes.length ? '  \u2014 ' + r.stars.notes.join('; ') : ''}`);
  L.push('', 'MISSED, UNEXPECTED'); if (!r.missedUnexpected.length) L.push('none'); for (const o of r.missedUnexpected) L.push(`! ${o.time}  ${o.balloon}  ${o.state} ${o.at}: ${o.reason}`);
  L.push('', 'DECISIONS for Don'); if (!r.decisions.length) L.push('none'); for (const d of r.decisions) L.push(`? ${d.pick} over ${d.over} (${d.rule}). ${d.why}`);
  L.push('', 'UNCLEAR FROM COLOR (ask Don one by one)'); if (!(r.unclear || []).length) L.push('none'); for (const u of r.unclear || []) L.push(`? ${u.balloon} ${u.time} [${u.color}] assumed: ${u.assumed}. ${u.why}`);
  L.push('', 'COLOR RULES (colorId from Don\'s key, not a live read)'); for (const c of r.colorTable || []) L.push(`${c.colorId.padEnd(7)} ${c.color}: ${c.category}, ${c.kind}, ${c.movable}, ${c.focus} focus`);
  L.push('', 'FLAGS'); if (!r.flags.length) L.push('none'); for (const f of r.flags) L.push(`FLAG ${f.at} ${f.balloon || ''}: ${f.why}`);
  return L.join('\n');
}
export function showReport(r) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('auto-report');
  if (!el) {
    el = document.createElement('div'); el.id = 'auto-report'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Autoplay report');
    el.style.cssText = 'position:fixed;left:6px;right:6px;top:8%;max-height:80%;overflow:auto;z-index:60;background:#0f1210f2;color:#eceae4;border:2px solid #7ee08a;border-radius:10px;padding:10px 12px;font:11px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;';
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close'; close.id = 'auto-report-close';
    close.style.cssText = 'float:right;margin:0 0 6px 8px;background:#1a1d1a;color:#7ee08a;border:1px solid #7ee08a;border-radius:6px;padding:4px 10px;font:12px system-ui,sans-serif;';
    close.onclick = () => { el.hidden = true; };
    const pre = document.createElement('div'); pre.id = 'auto-report-text';
    el.append(close, pre); document.body.appendChild(el);
  }
  el.hidden = false; document.getElementById('auto-report-text').textContent = reportText(r);
}
