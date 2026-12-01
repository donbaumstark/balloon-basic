// Balloon 5.8+ chapter 1 boards 5-8 (player view only). Installed onto GameScene by main.js.
// Board 5 Push, board 6 Spikes + Steer, board 7 Ball, board 8 first chain.
// Bounds rule (Don, Dec 1 2026): balloons are the primary range gate. Every balloon is clamped
// inside its board's zone; the guy has a hard stop at zone + hand reach; the camera never shows past it.
// The 2.5 s per-touch time limit stays as the backstop.
import { FLOOR_Y, GUY, WIDTH, HEIGHT, BALLOON_START } from './config.js?v=20261201v5che';
import { getSettings, isAdminView } from './settings.js?v=20261201v5che';
import { playPop, playChime } from './sound.js?v=20261201v5che';
import * as Rec from './recorder.js?v=20261201v5che';
import { hasPush, markPush, hasSteer, markSteer, hasBall, markBall } from './progress.js?v=20261201v5che';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Horizontal hand reach from the guy's center to a balloon center he can still touch:
// hand offset 15 + hand radius 10 + balloon radius 36 = 61 px.
export const HAND_REACH = 61;
const STOP_PAD = HAND_REACH + 4;

// Per-board layout (world px, guy starts at x 780). zone = balloon center x range.
export const BOARDS = {
  5: {
    word: 'PUSH!', sub: 'WALK INTO THE BLOCK',
    zone: [540, 1040],
    block: { x: 640, w: 56, h: 44, track: [610, 1000] },
    blue: { x: 980, pinned: true },
  },
  // 5.9 board 6: one fixed spike strip in the middle of the floor (pops balloons only, never hurts him).
  // The block carries in; its track ends partway over the strip, so it can cover only the strip's left part.
  // A gentle pull (wind) draws balloons toward the strip center; Steer (an aimed hit) is the answer.
  6: {
    word: 'STEER!', sub: 'HIT THE SIDE TO AIM',
    zone: [540, 1040],
    block: { x: 640, w: 56, h: 44, track: [610, 788] },
    spikes: { x: 820 },
    wind: 25, windHoldMs: 1500,
    blue: { x: 860, y: 560, pinned: true, safeOnly: true },
  },
  // 5.10 board 7: the ball. A low gap (a slab hanging to 46 px above the floor) closes a pocket on the right;
  // only the rolled-up ball (34 px tall) fits under it. The blue waits in the pocket. Spikes carry in (3 pops fail).
  7: {
    word: 'BALL!', sub: 'SWIPE DOWN TO ROLL',
    zone: [540, 1180],
    spikes: { x: 900 },
    solids: [
      { kind: 'ceil', x1: 1040, x2: 1080, top: 300, bottom: FLOOR_Y - 46 },
      { kind: 'wall', x1: 1240, x2: 1260, top: 300, bottom: FLOOR_Y },
    ],
    greenMaxX: 1000, blueMinX: 1120,
    blue: { x: 1170, y: 592, pinned: true },
  },
  // 5.11 board 8: the first chain, no new ability. Push the block flush to a ledge (top 100 px up: a floor hop
  // can't reach it, a hop from the block can), hop up, roll under a low gap over the ledge, and hit the blue
  // in the far pocket. The chain is the only way there. Spikes carry in (3 pops fail).
  8: {
    zone: [540, 1220],
    block: { x: 640, w: 56, h: 44, track: [600, 972] },
    spikes: { x: 900 },
    solids: [
      { kind: 'ledge', x1: 1000, x2: 1270, top: FLOOR_Y - 100, bottom: FLOOR_Y },
      { kind: 'ceil', x1: 1080, x2: 1130, top: 300, bottom: FLOOR_Y - 100 - 46 },
      { kind: 'wall', x1: 1270, x2: 1290, top: 300, bottom: FLOOR_Y },
    ],
    greenMaxX: 960, blueMinX: 1150,
    blue: { x: 1200, y: 496, pinned: true },
  },
  // 5.12 board 9: helper teaser. The green sweeps side to side over a spike strip. After the fifth clean hit (HELPER!)
  // a small red helper travels under it and taps it up, but it never steps onto the spikes: over the strip the green
  // is Max's, and a pop there still counts (3 pops fail). The helper never touches the blue, so it never solves the
  // board. The green stays in play (and comes back after a pop) for all of step 2. No ability is saved.
  9: {
    word: 'HELPER!', sub: 'RED KEEPS GREEN UP',
    zone: [540, 1100],
    spikes: { x: 820 },
    sweep: { lo: 600, hi: 1040, v: 50 },
    helper: { speed: 160, color: 0xe5484d },
    keepGreen: true,
    blue: { x: 1060, y: 500, pinned: true },
  },
  // 5.13 board 10: the chapter 1 door. No new ability: board 8's chain mirrored to the left (push the block left
  // flush to the ledge, hop up, one roll under the gap), with board 6's pull toward a spike strip in the green phase
  // (steer it off). 3 hits on the blue in the pocket open the chapter 1 door.
  10: {
    zone: [340, 1020],
    block: { x: 700, w: 56, h: 44, track: [588, 960] },
    spikes: { x: 880 },
    wind: 20, windHoldMs: 1500,
    solids: [
      { kind: 'ledge', x1: 290, x2: 560, top: FLOOR_Y - 100, bottom: FLOOR_Y },
      { kind: 'ceil', x1: 430, x2: 480, top: 300, bottom: FLOOR_Y - 100 - 46 },
      { kind: 'wall', x1: 270, x2: 290, top: 300, bottom: FLOOR_Y },
    ],
    greenMinX: 600, blueMaxX: 410,
    blue: { x: 360, y: 496, pinned: true },
  },
};
const HELPER_H = 60;
const BALL_H = 34;

export const ch1Methods = {
  ch1Late() { const n = this.levelNum(); return n >= 5 && n <= 10 && !!BOARDS[n] && !isAdminView(); },
  ch1Cfg() { return this.ch1Late() ? BOARDS[this.levelNum()] : null; },
  ch1Stops(c = this.ch1Cfg()) { return c ? [c.zone[0] - STOP_PAD, c.zone[1] + STOP_PAD] : null; },
  // main.js guyLimits() (5.6/5.7 hard stop, held before and right after the physics step) uses this on boards 5-8.
  ch1GuyLimits() { const st = this.ch1Stops(); return { lo: st[0], hi: st[1] }; },
  // 5.6 bounds-zone shape for boards 5-8 (main.js boundsZone / clampBalloonsToZone use it).
  ch1BoundsZone(s = getSettings()) { const c = this.ch1Cfg(); const lim = this.limitSecs(s); return { lo: c.zone[0], hi: c.zone[1], reach: HAND_REACH, speedMax: s.runSpeed, limit: lim }; },
  ch1GreenHits(s = getSettings()) { const n = this.levelNum(); return clamp(Math.round(Number(s[`board${n}GreenHits`])) || 5, 1, 10); },

  // ---- build / teardown (every board start, restart, continue) ----
  ch1Build() {
    this.ch1Teardown();
    const c = this.ch1Cfg();
    this.ch1 = { pops: 0, respawnGreenAt: 0, respawnBlueAt: 0, pushing: false, maxGuyX: -1e9, minGuyX: 1e9 };
    if (!c) { const L = this.playLeft ?? 0, R = this.playRight ?? (BALLOON_START.x * 2); this.cameras.main.setBounds(L, 0, R - L, HEIGHT); return; }
    if (c.block) {
      const b = c.block;
      const r = this.add.rectangle(b.x, FLOOR_Y - b.h / 2, b.w, b.h, 0x000000, 0);
      this.physics.add.existing(r);
      r.body.setImmovable(true).setAllowGravity(false);
      r.body.setCollideWorldBounds(true);
      this.ch1Block = { obj: r, body: r.body, w: b.w, h: b.h, track: b.track };
      this.ch1BlockCol = this.physics.add.collider(this.guy, r);
    }
    this.ch1Solids = [];
    for (const o of c.solids || []) {
      const r = this.add.rectangle((o.x1 + o.x2) / 2, (o.top + o.bottom) / 2, o.x2 - o.x1, o.bottom - o.top, 0x000000, 0);
      this.physics.add.existing(r, true);
      this.ch1Solids.push({ ...o, obj: r, col: this.physics.add.collider(this.guy, r) });
    }
    if (!this.ch1Gfx) this.ch1Gfx = this.add.graphics().setDepth(3);
    this.ch1Camera();
  },
  ch1Teardown() {
    if (this.ch1 && this.ch1.ball) { const gb = this.guy.body; gb.setSize(GUY.width, GUY.height, false); gb.setOffset(0, 0); this.ch1.ball = null; }
    if (this.ch1Swipes) this.ch1Swipes.clear();
    for (const o of this.ch1Solids || []) { o.col.destroy(); o.obj.destroy(); }
    this.ch1Solids = [];
    if (this.ch1BlockCol) { this.ch1BlockCol.destroy(); this.ch1BlockCol = null; }
    if (this.ch1Block) { this.ch1Block.obj.destroy(); this.ch1Block = null; }
    if (this.ch1Gfx) this.ch1Gfx.clear();
  },
  // Camera bounds: never past the hard stop (guy body edge at the stop).
  ch1Camera() {
    const st = this.ch1Stops();
    if (!st) return false;
    const lo = st[0] - GUY.width / 2, hi = st[1] + GUY.width / 2;
    const w = Math.max(WIDTH, hi - lo);
    this.cameras.main.setBounds(lo, 0, w, HEIGHT);
    return true;
  },

  // ---- abilities ----
  ch1Unlock() {
    const n = this.levelNum();
    if (!this.ch1Late()) return null;
    if (n === 5 && !hasPush()) { markPush(); Rec.event(this.time.now, 'pushUnlocked', {}); return BOARDS[5]; }
    if (n === 6 && !hasSteer()) { markSteer(); Rec.event(this.time.now, 'steerUnlocked', {}); return BOARDS[6]; }
    if (n === 9 && this.ch1 && !this.ch1.helper) { // teaser only: nothing is saved
      const g = this.balloons.find((b) => !b.jumpBalloon); const c = BOARDS[9];
      this.ch1.helper = { x: this.ch1HelperGoal(g ? g.body.center.x : 780), phase: 0, swingAt: -1e9, taps: 0, spikeMs: 0, onSpikes: 0 };
      Rec.event(this.time.now, 'helperTeaser', { x: Math.round(this.ch1.helper.x) }); return c;
    }
    if (n === 7 && !hasBall()) { markBall(); Rec.event(this.time.now, 'ballUnlocked', {}); return BOARDS[7]; }
    return null;
  },
  ch1SpeedCap(s = getSettings()) {
    if (!this.ch1Late()) return Infinity;
    if (this.ch1 && this.ch1.pushing) return this.ch1PushSpeed(s);
    if (this.ch1Ball()) return s.runSpeed * (s.walkMul || 0.45); // 5.10: the ball rolls at walk speed at most
    return Infinity;
  },
  ch1PushSpeed(s = getSettings()) { return clamp(Number(s.board5PushSpeed) || 90, 30, s.runSpeed * (s.walkMul || 0.45)); },
  // No hop while rolled up; a tap (a hop request) pops him out early instead.
  ch1NoHop(info) { if (!this.ch1Ball()) return false; if (info) this.ch1EndBall('tap'); return true; },

  // ---- 5.10 ball (boards 7-8) ----
  ch1Ball() { return !!(this.ch1 && this.ch1.ball); },
  ch1BallMax(s = getSettings()) { return clamp(Number(s.ballMaxSecs) || 5, 1, 10); },
  ch1BallCooldown(s = getSettings()) { return clamp(Number(s.ballCooldownSecs ?? 2), 0, 6); },
  ch1EnergyShown() { return isAdminView() || hasBall(); },
  ch1BallAllowed(time = this.time.now) {
    if (!this.ch1Late() || this.levelNum() < 7 || !hasBall() || !this.ch1 || this.over || this.winOpen) return false;
    if (this.ch1.ball || this.hopping || this.diving || !this.onGround()) return false;
    if (time < (this.ch1.ballCoolUntil || 0)) return false;
    const s = getSettings();
    if (s.energyOn && this.energy <= 10) return false;
    return true;
  },
  ch1RequestBall(why = 'swipe') {
    const time = this.time.now;
    if (!this.ch1BallAllowed(time)) { if (this.ch1Late() && this.levelNum() >= 7) Rec.event(time, 'ballRefused', { why, cooling: !!(this.ch1 && time < (this.ch1.ballCoolUntil || 0)), unlocked: hasBall() }); return false; }
    const gb = this.guy.body;
    gb.setSize(GUY.width, BALL_H, false); gb.setOffset(0, GUY.height - BALL_H);
    this.ch1.ball = { at: time, until: time + this.ch1BallMax() * 1000, x0: gb.center.x, why };
    Rec.event(time, 'ballStart', { why, guyX: Math.round(gb.center.x), energy: Math.round(this.energy) });
    return true;
  },
  ch1EndBall(why) {
    const b = this.ch1 && this.ch1.ball; if (!b) return false;
    const time = this.time.now, gb = this.guy.body;
    gb.setSize(GUY.width, GUY.height, false); gb.setOffset(0, 0);
    // standing up under the low gap: step to the nearest clear side
    let moved = 0;
    for (const cl of (this.ch1Solids || []).filter((o) => o.kind === 'ceil')) {
      const half = GUY.width / 2, x = gb.center.x;
      if (x + half > cl.x1 && x - half < cl.x2) {
        const L = cl.x1 - half - 1, R = cl.x2 + half + 1; const to = (x - L) <= (R - x) ? L : R;
        moved = to - x; this.guy.x += moved;
      }
    }
    gb.reset(this.guy.x, this.guy.y); gb.setVelocity(0, 0);
    this.ch1.ball = null; this.ch1.ballCoolUntil = time + this.ch1BallCooldown() * 1000;
    this.ch1.lastRoll = { secs: Math.round((time - b.at) / 100) / 10, px: Math.round(Math.abs(gb.center.x - moved - b.x0)), why, moved: Math.round(moved) };
    Rec.event(time, 'ballEnd', { why, ...this.ch1.lastRoll, energy: Math.round(this.energy) });
    return true;
  },
  // Swipe down: the finger moves down 40+ px within 350 ms, mostly vertical.
  ch1PointerDown(p) { if (!this.ch1Swipes) this.ch1Swipes = new Map(); this.ch1Swipes.set(p.id, { x: p.x, y: p.y, t: this.time.now }); },
  ch1PointerMove(p) {
    const m = this.ch1Swipes; const a = m && m.get(p.id); if (!a) return;
    const dy = p.y - a.y, dx = p.x - a.x, dt = this.time.now - a.t;
    if (dt > 350) { m.delete(p.id); return; }
    if (dy >= 40 && dy > 1.5 * Math.abs(dx)) { m.delete(p.id); this.ch1RequestBall('swipe'); }
  },
  ch1DrawBall(gg) {
    if (!this.ch1Ball()) return false;
    const gb = this.guy.body, r = BALL_H / 2, x = gb.center.x, y = gb.bottom - r;
    const a = (x - this.ch1.ball.x0) / r; // rolls as it moves
    gg.lineStyle(4, 0xeceae4, 1).strokeCircle(x, y, r - 2);
    gg.lineBetween(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), x - Math.cos(a) * (r - 2), y - Math.sin(a) * (r - 2));
    gg.lineStyle(3, 0xeceae4, 1); // two little arms
    gg.lineBetween(x - r + 3, y - 4, x - r - 6, y - 12); gg.lineBetween(x + r - 3, y - 4, x + r + 6, y - 12);
    return true;
  },

  // ---- blue placement ----
  ch1PlaceBlue(b) {
    const c = this.ch1Cfg();
    if (!c || !c.blue) return;
    const s = getSettings();
    const y = this.ch1BlueY(s);
    b.body.reset(c.blue.x, y);
    b.spawnX = c.blue.x; b.spawnY = y;
    b.hoverY = y;
    if (c.blue.pinned) { b.pinned = true; b.drifting = false; b.body.setVelocity(0, 0); }
  },
  ch1BlueY(s = getSettings()) {
    const n = this.levelNum();
    if (n === 5) return clamp(Number(s.board5BlueY) || 438, 380, 520);
    const c = BOARDS[n];
    return c && c.blue && c.blue.y ? c.blue.y : 592;
  },
  // Rise after a guy hit: hovering blues go back up a little and come back to their hover height.
  ch1HitRise(b, by, rise, time) {
    if (!this.ch1Late() || b.hoverY == null) return rise;
    b.reDrift = true; b.hitLockUntil = time + 600;
    return Math.max(30, Math.min(rise, by - b.hoverY + 30));
  },
  // 5.9 Steer: on boards 6-8 once earned, where the hand meets the balloon sets its sideways drift
  // (direction only; the push is capped at walk speed and never adds height). Before Steer on board 6 hits go straight up.
  ch1HitVx(b, zone, vx, s = getSettings()) {
    const n = this.levelNum();
    if (!this.ch1Late() || n < 6) return vx;
    if (!hasSteer()) return 0;
    const cap = s.runSpeed * (s.walkMul || 0.45);
    const sv = clamp(Number(s.board6SteerVx) || 110, 0, cap);
    const off = clamp((b.body.center.x - zone.x) / (b.r + zone.r), -1, 1);
    b.windAfter = this.time.now + ((this.ch1Cfg() || {}).windHoldMs || 1500);
    return off * sv;
  },
  // 5.12: the helper follows the green but waits at the spike strip's nearest edge (never on it)
  ch1HelperGoal(x, from = x) {
    const c = this.ch1Cfg(); const sr = this.ch1SpikeRange(); const pad = 10;
    let g = clamp(x, c.zone[0], c.zone[1]);
    if (sr) g = from <= (sr[0] + sr[1]) / 2 ? Math.min(g, sr[0] - pad) : Math.max(g, sr[1] + pad); // stays on its own side
    return g;
  },
  ch1SpikeRange(s = getSettings()) {
    const c = this.ch1Cfg(); if (!c || !c.spikes) return null;
    const w = clamp(Number(s.board6SpikeW) || 120, 40, 240);
    return [c.spikes.x - w / 2, c.spikes.x + w / 2];
  },
  // Board 6: a blue hit counts toward the door only when the blue is off the spike strip.
  ch1DoorHitCounts(b) {
    const c = this.ch1Cfg(); if (!c || !c.blue || !c.blue.safeOnly) return true;
    const sr = this.ch1SpikeRange(); const x = b.body.center.x;
    const counts = !(sr && x > sr[0] && x < sr[1]);
    if (!counts) Rec.event(this.time.now, 'doorHitOverSpikes', { x: Math.round(x) });
    return counts;
  },
  ch1PopLimit(s = getSettings()) { return clamp(Math.round(Number(s[`board${this.levelNum()}PopLimit`] ?? s.board6PopLimit)) || 3, 1, 9); },
  // A spike pop: the balloon is gone. Green: the count resets and it comes back in 1 s. Blue: back in 1 s.
  // The pop limit fails the board (same Game Over card as the timer).
  ch1Pop(b, time) {
    const keep = !!(this.ch1Cfg() || {}).keepGreen;
    const counts = b.jumpBalloon ? this.boardStep === 2 : (this.boardStep === 1 || (keep && this.boardStep === 2)); // a leftover green after the gate just goes (board 9 keeps it)
    if (counts) this.ch1.pops += 1;
    const s = getSettings();
    Rec.event(time, 'spikePop', { color: b.kind.id, x: Math.round(b.body.center.x), pops: this.ch1.pops, of: this.ch1PopLimit(s) });
    if (s.sound) playPop();
    this.ch1.popFx = { x: b.body.center.x, y: FLOOR_Y - 20, at: time, color: b.kind.color };
    if (counts && this.ch1.pops >= this.ch1PopLimit(s)) { this.gameOver(b); }
    this.removeBalloonSprite(b);
    this.balloons = this.balloons.filter((x) => x !== b);
    if (this.over) { this.syncAlias(); this.applyUi(); return; }
    if (b.jumpBalloon) this.ch1.respawnBlueAt = time + 1000;
    else {
      if (this.boardStep === 1) { this.stepHits = 0; this.ch1.respawnGreenAt = time + 1000; }
    }
    this.syncAlias(); this.applyUi();
  },
  // A balloon flagged hoverY drifts back down to it and then holds there (timer still runs).
  ch1DriftSpeed(b, v) {
    if (b.hoverY == null) return v;
    return b.body.center.y < b.hoverY - 1 ? Math.max(v, 30) : 0;
  },
  // Landing surface under a balloon (floor or a solid top).
  ch1SurfaceY(b) { const L = this.ch1LedgeUnder(b); return L ? L.top : FLOOR_Y; },
  // 5.11: the ledge a balloon is over (its center x inside, its bottom near or above the top)
  ch1LedgeUnder(b) {
    const x = b.body.center.x, bot = b.body.bottom;
    return (this.ch1Solids || []).find((o) => o.kind === 'ledge' && x > o.x1 && x < o.x2 && bot <= o.top + 8) || null;
  },
  ch1FloorBounced(b) {
    if (!this.ch1Late()) return;
    if (this.boardStep === 1 && this.isBoard1Starter(b) && (this.stepHits || 0) > 0) {
      Rec.event(this.time.now, 'greenReset', { hits: this.stepHits, why: 'landed' });
      this.stepHits = 0; this.applyUi();
    }
  },

  // ---- per frame (before the guy's velocity is set) ----
  ch1Step(time, s, delta, vx) {
    const c = this.ch1Cfg();
    if (!c) return vx;
    const gb = this.guy.body;
    const gx = gb.center.x;
    // Push: walking into the block from the floor. Locked until Push is earned (he just stands against it).
    this.ch1.pushing = false;
    const bl = this.ch1Block;
    if (bl) {
      const bb = bl.body;
      bb.setVelocity(0, 0);
      const dir = Math.sign(vx);
      const onFloor = gb.bottom >= FLOOR_Y - 1.5;
      const vOverlap = gb.bottom > bb.top + 2;
      const touchR = dir > 0 && Math.abs(bb.left - gb.right) <= 4;
      const touchL = dir < 0 && Math.abs(gb.left - bb.right) <= 4;
      if (onFloor && vOverlap && (touchR || touchL) && !this.hopping) {
        const atEnd = (dir > 0 && bb.center.x >= bl.track[1] - 0.5) || (dir < 0 && bb.center.x <= bl.track[0] + 0.5);
        if (hasPush() && !atEnd) {
          this.ch1.pushing = true;
          const sp = this.ch1PushSpeed(s);
          vx = dir * sp;
          bb.setVelocity(vx, 0);
          if (!this.ch1.pushLogAt || time - this.ch1.pushLogAt > 500) { this.ch1.pushLogAt = time; Rec.event(time, 'push', { dir, blockX: Math.round(bb.center.x) }); }
        } else {
          vx = 0;
        }
      }
      // fixed track: the block never leaves it
      const x = bl.obj.x;
      if (x < bl.track[0] || x > bl.track[1]) { bl.obj.x = clamp(x, bl.track[0], bl.track[1]); bb.setVelocity(0, 0); bb.updateFromGameObject(); }
    }
    // 5.9 spikes: pull toward the strip, pops on landing, respawns
    const sr = this.ch1SpikeRange(s);
    if (sr) {
      const cx = (sr[0] + sr[1]) / 2;
      for (const b of [...this.balloons]) {
        const bb = b.body; if (!bb || b.pinned) continue;
        if (c.wind && time >= (b.windAfter || 0)) { const dx = cx - bb.center.x; bb.velocity.x = Math.abs(dx) < 4 ? 0 : Math.sign(dx) * c.wind; }
        const covered = this.ch1Block && Math.abs(bb.center.x - this.ch1Block.body.center.x) < this.ch1Block.w / 2;
        if (!b.timedOut && bb.bottom >= FLOOR_Y - 2 && bb.velocity.y >= 0 && bb.center.x > sr[0] && bb.center.x < sr[1] && !covered) this.ch1Pop(b, time);
        if (this.over) return 0;
      }
      if (this.ch1.respawnGreenAt && time >= this.ch1.respawnGreenAt && this.boardStep === 1) {
        this.ch1.respawnGreenAt = 0; this.balloons.push(this.spawnBoard1Green()); this.syncAlias(); this.applyUi(); Rec.event(time, 'greenRespawn', {});
      }
    }
    // 5.10 ball: ends at the cap (default 5 s) or at 10% energy, whichever is first; drains energy while rolling
    const ball = this.ch1.ball;
    if (ball) {
      if (time >= ball.until) this.ch1EndBall('cap');
      else if (s.energyOn && this.energy <= 10) this.ch1EndBall('energy');
      else if (s.energyOn) this.energy = Math.max(0, this.energy - (Number(s.ballDrain) || 15) * Math.min(50, delta) / 1000);
    }
    // 5.12 board 9: the green sweeps; the helper follows it on its own side and taps it up
    if (c.sweep) for (const b of this.balloons) {
      const bb = b.body; if (!bb || b.jumpBalloon || b.pinned) continue;
      if (!b.sweepDir) b.sweepDir = 1;
      if (bb.center.x >= c.sweep.hi) b.sweepDir = -1; else if (bb.center.x <= c.sweep.lo) b.sweepDir = 1;
      bb.velocity.x = b.sweepDir * c.sweep.v;
    }
    const hp = this.ch1.helper;
    if (hp) {
      const g = this.balloons.find((b) => !b.jumpBalloon);
      const dt = Math.min(50, delta) / 1000;
      const goal = g ? this.ch1HelperGoal(g.body.center.x, hp.x) : hp.x;
      const dx = goal - hp.x; const step = Math.min(Math.abs(dx), c.helper.speed * dt);
      hp.x += Math.sign(dx) * step; hp.phase += step * 0.04;
      if (g) {
        const gb2 = g.body;
        const sr2 = this.ch1SpikeRange(s); if (sr2 && gb2.center.x > sr2[0] && gb2.center.x < sr2[1]) hp.spikeMs += delta;
        if (sr2 && hp.x + 8 > sr2[0] && hp.x - 8 < sr2[1]) hp.onSpikes += 1; // must stay 0
        if (gb2.velocity.y > 0 && Math.abs(gb2.center.x - hp.x) < 30 && gb2.bottom >= FLOOR_Y - HELPER_H - 10) {
          const rise = Math.min(g.phys.H, 100), gg = g.phys.g * this.board1GravityMul(s);
          const launch = (g.phys.riseMul || 1) * Math.sqrt(2 * gg * rise);
          g.drifting = false; g.pinned = false;
          gb2.setVelocityY(-launch); gb2.setGravityY(launch * launch / (2 * rise)); g.peakY = gb2.center.y - rise;
          if (this.refillLimit) this.refillLimit(g, s);
          hp.taps += 1; hp.swingAt = time;
          Rec.event(time, 'helperTap', { color: 'red', x: Math.round(gb2.center.x), taps: hp.taps });
        }
      }
    }
    // board 9: the green stays in play for step 2: after a pop or a timeout it comes back in 1 s (the helper picks it up)
    if (c.keepGreen && this.boardStep === 2 && !this.over && !this.balloons.some((b) => !b.jumpBalloon)) {
      if (!this.ch1.respawnGreenAt) this.ch1.respawnGreenAt = time + 1000;
      else if (time >= this.ch1.respawnGreenAt) { this.ch1.respawnGreenAt = 0; this.balloons.push(this.spawnBoard1Green()); this.syncAlias(); this.applyUi(); Rec.event(time, 'greenRespawn', { step: 2 }); }
    }
    // board 7: greens stay left of the low gap, the blue stays in the pocket
    for (const b of this.balloons) {
      const bb = b.body; if (!bb) continue;
      if (!b.jumpBalloon && c.greenMaxX && bb.center.x > c.greenMaxX) { bb.x -= bb.center.x - c.greenMaxX; if (bb.velocity.x > 0) bb.velocity.x = 0; }
      if (b.jumpBalloon && c.blueMinX && bb.center.x < c.blueMinX) { bb.x += c.blueMinX - bb.center.x; if (bb.velocity.x < 0) bb.velocity.x = 0; }
      if (!b.jumpBalloon && c.greenMinX && bb.center.x < c.greenMinX) { bb.x += c.greenMinX - bb.center.x; if (bb.velocity.x < 0) bb.velocity.x = 0; }
      if (b.jumpBalloon && c.blueMaxX && bb.center.x > c.blueMaxX) { bb.x -= bb.center.x - c.blueMaxX; if (bb.velocity.x > 0) bb.velocity.x = 0; }
    }
    // The balloon safe zone is held by main.js clampBalloonsToZone (boundsZone -> ch1BoundsZone); balloons also rest on the block.
    if (this.ch1Block) for (const b of this.balloons) if (b.body) this.physics.collide(b.obj, this.ch1Block.obj);
    for (const o of this.ch1Solids || []) for (const b of this.balloons) if (b.body) this.physics.collide(b.obj, o.obj); // 5.10: the low gap and pocket wall are solid for balloons too
    // 5.11: a balloon landing on the ledge is a landing like the floor: it bounces; a timed-out one leaves (#12: the blue comes back at its spot)
    for (const b of [...this.balloons]) {
      const bb = b.body; if (!bb || b.pinned || b.drifting) continue;
      const L = this.ch1LedgeUnder(b); if (!L || bb.bottom < L.top - 1.5 || bb.velocity.y < 0) continue;
      if (!b.timedOut) { this.floorBounce(b); continue; }
      Rec.event(time, 'balloonLeave', { reason: 'timeout', id: b.id, color: b.kind.id, x: Math.round(bb.center.x), on: 'ledge' });
      const staying = this.balloons.filter((x) => x !== b);
      if (!staying.length) { this.gameOver(b); return 0; }
      this.removeBalloonSprite(b); this.balloons = staying; this.syncAlias(); this.applyUi();
    }
    // Blue respawn: if the blue timed out while the green is still up, it comes back at its spot (hits reset).
    if (this.boardStep === 2 && !this.over && !this.balloons.some((b) => b.jumpBalloon)) {
      if (!this.ch1.respawnBlueAt) this.ch1.respawnBlueAt = time + 1000;
      else if (time >= this.ch1.respawnBlueAt) { this.ch1.respawnBlueAt = 0; this.spawnJumpBalloon(); this.syncAlias(); this.applyUi(); Rec.event(time, 'blueRespawn', {}); }
    }
    // The guy's hard stop (zone + hand reach) is main.js guyLimits(), held in update and right after the physics step.
    this.ch1.maxGuyX = Math.max(this.ch1.maxGuyX, gb.center.x);
    this.ch1.minGuyX = Math.min(this.ch1.minGuyX, gb.center.x);
    return vx;
  },

  // ---- drawing ----
  ch1Draw() {
    const g = this.ch1Gfx;
    if (!g) return;
    g.clear();
    const sr = this.ch1SpikeRange();
    if (sr) {
      g.fillStyle(0x9aa3a8, 1);
      for (let x = sr[0]; x < sr[1] - 1; x += 12) g.fillTriangle(x, FLOOR_Y, x + 6, FLOOR_Y - 12, Math.min(sr[1], x + 12), FLOOR_Y);
      g.lineStyle(2, 0x5c6468, 1).lineBetween(sr[0], FLOOR_Y - 1, sr[1], FLOOR_Y - 1);
    }
    const fx = this.ch1 && this.ch1.popFx;
    if (fx) {
      const k = (this.time.now - fx.at) / 400;
      if (k >= 1) this.ch1.popFx = null;
      else { g.lineStyle(3, 0xffffff, 1 - k); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.lineBetween(fx.x + Math.cos(a) * 10 * (1 + k * 2), fx.y + Math.sin(a) * 10 * (1 + k * 2), fx.x + Math.cos(a) * 18 * (1 + k * 2), fx.y + Math.sin(a) * 18 * (1 + k * 2)); } }
    }
    for (const o of this.ch1Solids || []) {
      g.fillStyle(o.kind === 'ledge' ? 0x6b5640 : 0x3b4450, 1).fillRect(o.x1, o.top, o.x2 - o.x1, o.bottom - o.top);
      if (o.kind === 'ledge') g.fillStyle(0x8f7556, 1).fillRect(o.x1, o.top, o.x2 - o.x1, 6);
      g.lineStyle(2, 0x252b33, 1).strokeRect(o.x1 + 1, o.top + 1, o.x2 - o.x1 - 2, o.bottom - o.top - 2);
      if (o.kind === 'ceil') g.fillStyle(0xe0b04a, 1).fillRect(o.x1, o.bottom - 6, o.x2 - o.x1, 6); // the gap's edge
    }
    const hp = this.ch1 && this.ch1.helper;
    if (hp) {
      this.drawStick(g, { height: HELPER_H, center: { x: hp.x }, y: FLOOR_Y - HELPER_H, bottom: FLOOR_Y }, { phase: hp.phase, swingAt: hp.swingAt, color: 0xe5484d, line: 3, armsUp: this.time.now - hp.swingAt < 250, facing: 1 });
    }
    const bl = this.ch1Block;
    if (bl) {
      const x = bl.body.x, y = bl.body.y, w = bl.w, h = bl.h;
      const unlocked = hasPush();
      g.fillStyle(0x7a5a3a, 1).fillRect(x, y, w, h);
      g.lineStyle(2, unlocked ? 0xe0894a : 0x4e3c2a, 1).strokeRect(x + 1, y + 1, w - 2, h - 2);
      g.lineStyle(2, 0x4e3c2a, 0.9).lineBetween(x + 4, y + h / 2, x + w - 4, y + h / 2);
    }
  },

  // Board objects (world px) for the layout check: everything must sit below the HUD and inside the canvas.
  ch1Objects() {
    const c = this.ch1Cfg(); if (!c) return [];
    const out = [];
    if (this.ch1Block) out.push({ kind: 'block', top: this.ch1Block.body.top, bottom: this.ch1Block.body.bottom });
    const sr = this.ch1SpikeRange(); if (sr) out.push({ kind: 'spikes', top: FLOOR_Y - 12, bottom: FLOOR_Y });
    for (const o of this.ch1Solids || []) out.push({ kind: { ceil: 'low gap', wall: 'pocket wall', ledge: 'ledge' }[o.kind], top: o.top, bottom: o.bottom });
    if (c.blue) { const y = this.ch1BlueY(); out.push({ kind: 'blue spot', top: y - 36 - 22, bottom: y + 36 }); } // 22 px of hit dots above it
    return out;
  },
  ch1State() {
    const c = this.ch1Cfg();
    if (!c) return { on: false };
    const bl = this.ch1Block;
    return {
      on: true, board: this.levelNum(), zone: c.zone, stops: this.ch1Stops(c),
      camera: { lo: this.cameras.main._bounds ? this.cameras.main._bounds.x : null, w: this.cameras.main._bounds ? this.cameras.main._bounds.width : null, scrollX: this.cameras.main.scrollX },
      steer: hasSteer(), spikes: this.ch1SpikeRange(), popLimit: this.ch1PopLimit(), push: hasPush(), pushing: !!(this.ch1 && this.ch1.pushing), greenHitsNeeded: this.ch1GreenHits(),
      block: bl ? { x: bl.body.center.x, top: bl.body.top, left: bl.body.left, right: bl.body.right, track: bl.track } : null,
      helper: this.ch1 && this.ch1.helper ? { x: Math.round(this.ch1.helper.x), taps: this.ch1.helper.taps, greenOverSpikesMs: Math.round(this.ch1.helper.spikeMs), helperOnSpikesFrames: this.ch1.helper.onSpikes } : null,
      ball: this.ch1Ball(), ballUnlocked: hasBall(), ballAllowed: this.ch1BallAllowed(), lastRoll: this.ch1 ? this.ch1.lastRoll || null : null, guyH: this.guy.body.height,
      ballCoolUntil: this.ch1 ? this.ch1.ballCoolUntil || 0 : 0, solids: (this.ch1Solids || []).map((o) => ({ kind: o.kind, x1: o.x1, x2: o.x2, top: o.top, bottom: o.bottom })),
      pops: this.ch1 ? this.ch1.pops : 0, minGuyX: this.ch1 ? this.ch1.minGuyX : null, maxGuyX: this.ch1 ? this.ch1.maxGuyX : null,
    };
  },
};

export function installChapter1(Scene) { Object.assign(Scene.prototype, ch1Methods); }
