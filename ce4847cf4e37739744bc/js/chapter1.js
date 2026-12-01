// Balloon 5.8+ chapter 1 boards 5-8 (player view only). Installed onto GameScene by main.js.
// Board 5 Push, board 6 Spikes + Steer, board 7 Ball, board 8 first chain.
// Bounds rule (Don, Dec 1 2026): balloons are the primary range gate. Every balloon is clamped
// inside its board's zone; the guy has a hard stop at zone + hand reach; the camera never shows past it.
// The 2.5 s per-touch time limit stays as the backstop.
import { FLOOR_Y, GUY, WIDTH, HEIGHT, BALLOON_START } from './config.js?v=20261201v5cha';
import { getSettings, isAdminView } from './settings.js?v=20261201v5cha';
import { playPop, playChime } from './sound.js?v=20261201v5cha';
import * as Rec from './recorder.js?v=20261201v5cha';
import { hasPush, markPush } from './progress.js?v=20261201v5cha';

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
};

export const ch1Methods = {
  ch1Late() { const n = this.levelNum(); return n >= 5 && n <= 8 && !!BOARDS[n] && !isAdminView(); },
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
    if (!this.ch1Gfx) this.ch1Gfx = this.add.graphics().setDepth(3);
    this.ch1Camera();
  },
  ch1Teardown() {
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
    return null;
  },
  ch1SpeedCap(s = getSettings()) {
    if (!this.ch1Late()) return Infinity;
    if (this.ch1 && this.ch1.pushing) return this.ch1PushSpeed(s);
    return Infinity;
  },
  ch1PushSpeed(s = getSettings()) { return clamp(Number(s.board5PushSpeed) || 90, 30, s.runSpeed * (s.walkMul || 0.45)); },
  ch1NoHop() { return false; },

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
    return 592;
  },
  // Rise after a guy hit: hovering blues go back up a little and come back to their hover height.
  ch1HitRise(b, by, rise, time) {
    if (!this.ch1Late() || b.hoverY == null) return rise;
    b.reDrift = true; b.hitLockUntil = time + 600;
    return Math.max(30, Math.min(rise, by - b.hoverY + 30));
  },
  ch1HitVx(b, zone, vx) { return vx; },
  ch1DoorHitCounts(b) { return true; },
  // A balloon flagged hoverY drifts back down to it and then holds there (timer still runs).
  ch1DriftSpeed(b, v) {
    if (b.hoverY == null) return v;
    return b.body.center.y < b.hoverY - 1 ? Math.max(v, 30) : 0;
  },
  // Landing surface under a balloon (floor or a solid top).
  ch1SurfaceY(b) { return FLOOR_Y; },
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
    // The balloon safe zone is held by main.js clampBalloonsToZone (boundsZone -> ch1BoundsZone); balloons also rest on the block.
    if (this.ch1Block) for (const b of this.balloons) if (b.body) this.physics.collide(b.obj, this.ch1Block.obj);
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
      push: hasPush(), pushing: !!(this.ch1 && this.ch1.pushing), greenHitsNeeded: this.ch1GreenHits(),
      block: bl ? { x: bl.body.center.x, top: bl.body.top, left: bl.body.left, right: bl.body.right, track: bl.track } : null,
      pops: this.ch1 ? this.ch1.pops : 0, minGuyX: this.ch1 ? this.ch1.minGuyX : null, maxGuyX: this.ch1 ? this.ch1.maxGuyX : null,
    };
  },
};

export function installChapter1(Scene) { Object.assign(Scene.prototype, ch1Methods); }
