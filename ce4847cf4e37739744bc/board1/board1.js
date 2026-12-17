// 5.11.0 Board 1: a side-scrolling balloon-feel sandbox. One balloon, plain blocks.
// Reuses the shared guy drawing (character.js drawKid, two working arms), the shared GUY box/gravity and FEEL walk/bounce numbers (config.js, read only).
// New here: the plain level, the balloon float/follow, the tune panel. No shared file is edited, so My Day is unchanged.
import { GUY, FEEL } from '../js/config.js?v=20261201v5ckj';
import { getSettings } from '../js/settings.js?v=20261201v5ckj';
import { drawKid } from '../js/character.js?v=20261201v5ckj';

// Every number is a dial. The tune panel edits the ones listed in TUNE; they save in localStorage (balloon3.board1.v1). URL ?key=value also overrides.
export const BOARD1 = {
  worldH: 560, groundY: 480, levelW: 3700, viewW: 440,  // view: at least viewW world px wide (phones zoom out to fit)
  run: 280, accel: FEEL.accel, decel: FEEL.decel, turn: FEEL.turn,
  jump: 700, hopHeight: 163, gravity: GUY.gravity,   // 5.11.1 side hop height (the game's own setting is 80, too low for these pipes; dial) jumpCut: 0.45, coyoteMs: 90,
  riseG: FEEL.bounceG,   // the established pop-up: decelerates at this rate and stops at the top of the screen (about 0.8 s up)
  topPad: 18,            // px of sky left above the balloon at the top of its rise
  fallSecs: 6,           // a soft fall from the top to the ground takes about this long
  drag: 2.2,             // air drag (1/s): how quickly it settles into its slow fall after the top (higher = floatier start, less stone)
  sway: 18,              // side-to-side sway while it drifts down (px)
  swayHz: 0.45,          // sway speed (cycles per second)
  follow: 0,             // 5.11.1: auto-follow toward him, off by default (how hard it drifts toward his x, 1/s)
  followMax: 240,        // fastest sideways drift (px/s)
  hitPushPx: 90,         // 5.11.1: a hit on one side of the balloon nudges it the other way at this speed (px/s)
  hDrag: 1.1,            // 5.11.1: horizontal air drag (1/s): it coasts to a stop, then only sways and falls
  carry: 0.35,           // share of his running speed a hit gives the balloon
  reach: 30,             // extra hit reach around his hands and head (px)
  minRise: 140,          // a hit near the top still lifts at least this much (px)
  hitCooldownMs: 220, respawnMs: 700, radius: 22,
  startX: 120,           // the start (a pit or a pop puts him back here)
  popRestarts: true,     // 5.11.1: a balloon pop (or his pit fall) ends the run: "Popped! Starting over", then back to the start. false = the 5.11.0 behavior
  popMsgMs: 1000,        // how long the message shows
  popOnObjects: false,   // 5.11.2: false = the balloon only pops on the ground (or down a pit); on top of a block, pipe, stair or the wall it sits, then slides off. true = 5.11.1 (any landing pops)
  objectRestMs: 250,     // 5.11.2: how long it sits on an object top before it starts sliding off (ms)
  objectSlide: 40,       // 5.11.2: slide-off speed on an object top (px/s)
  objectEdge: 6,         // 5.11.2: how far past the object's edge its center goes before it drops off (px)
  jumpFit: 0.85,         // 5.11.1: the tallest obstacle he must clear stays under jump height (jump^2 / 2 gravity) x this, so every obstacle is passable both ways
};
const TUNE = [
  ['riseG', 'Rise strength (pop-up gravity)', 400, 4000, 50],
  ['fallSecs', 'Fall time top to ground (s)', 1.5, 14, 0.1],
  ['drag', 'Air drag', 0.3, 8, 0.1],
  ['sway', 'Sway (px)', 0, 60, 1],
  ['swayHz', 'Sway speed (Hz)', 0, 1.5, 0.05],
  ['follow', 'Follow speed (auto toward him)', 0, 6, 0.1],
  ['hitPushPx', 'Hit push (px/s)', 0, 300, 5],
  ['hDrag', 'Side air drag', 0, 5, 0.1],
  ['followMax', 'Follow max (px/s)', 40, 600, 10],
  ['reach', 'Hit reach (px)', 0, 80, 1],
  ['carry', 'Carry his speed', 0, 1, 0.05],
  ['run', 'Run speed', 120, 500, 10],
  ['jump', 'Jump', 400, 1000, 10],
  ['gravity', 'Guy gravity', 600, 3000, 50],
];
const KEY = 'balloon3.board1.v1';
const DEF = { ...BOARD1 };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const [k] of TUNE) if (typeof s[k] === 'number') BOARD1[k] = s[k]; if (typeof s.popRestarts === 'boolean') BOARD1.popRestarts = s.popRestarts; if (typeof s.popOnObjects === 'boolean') BOARD1.popOnObjects = s.popOnObjects; } catch (e) {}
const QS = new URLSearchParams(location.search);
for (const k of Object.keys(BOARD1)) if (QS.has(k) && QS.get(k) !== '' && isFinite(+QS.get(k))) BOARD1[k] = typeof BOARD1[k] === 'boolean' ? +QS.get(k) !== 0 : +QS.get(k);
const AUTO = QS.get('auto');   // test only: auto=1 runs and keeps it up; auto=run runs and never hits; auto=stand stands still

const C = BOARD1, G = C.groundY;
// Plain level: [x, y(top), w, h]. Flat start, floating blocks, pipes of rising height, 3 pits, a stair run, an end wall.
const H = (x, w, h) => [x, G - h, w, h];
const SOLIDS = [
  [0, G, 1100, 200], [1220, G, 680, 200], [2030, G, 570, 200], [2720, G, 980, 200],   // ground (pits at 1100, 1900, 2600)
  [420, G - 130, 120, 32], [700, G - 130, 40, 32], [1460, G - 140, 120, 32], [2200, G - 130, 80, 32],   // floating blocks
  H(840, 64, 70), H(1010, 64, 105), H(1320, 64, 130), H(1760, 64, 130),   // 5.11.1: pipes 140 -> 130, under the jump height x jumpFit   // pipes
  ...[1, 2, 3].map((i) => H(2860 + i * 40, 40, 36 * i)), H(2980, 240, 108),   // stairs up to a top platform (5.11.1: the 144 and 180 steps were too tall to jump back up)
  ...[2, 1].map((i, k) => H(3220 + k * 40, 40, 36 * i)),   // stairs down on the right side, so he can climb back
  H(C.levelW - 40, 40, 360),   // the end wall (no win: this is a sandbox)
];
const COLORS = { sky: 0x6fa8dc, ground: 0x7a5a3a, block: 0xb5763c, pipe: 0x3fa34d, stair: 0x8a6a4a, wall: 0x5a4a3a };
const kindOf = (i) => i < 4 ? 'ground' : i < 8 ? 'block' : i < 12 ? 'pipe' : i === SOLIDS.length - 1 ? 'wall' : 'stair';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const STEER_DEAD = 6, AIR_NUDGE = 150;   // main.js constants

class Board1 extends Phaser.Scene {
  constructor() { super('board1'); }
  create() {
    this.physics.world.setBounds(0, 0, C.levelW, C.worldH + 400);
    this.physics.world.checkCollision.down = false;
    const solids = this.physics.add.staticGroup();
    SOLIDS.forEach(([x, y, w, h]) => { const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0, 0); solids.add(r); });
    this.solids = solids;
    this.sky = this.add.graphics().setDepth(-2);
    this.lvl = this.add.graphics().setDepth(-1);
    SOLIDS.forEach(([x, y, w, h], i) => { this.lvl.fillStyle(COLORS[kindOf(i)], 1).fillRect(x, y, w, h); this.lvl.lineStyle(2, 0x000000, 0.25).strokeRect(x, y, w, h); });
    const g0 = this.add.rectangle(C.startX, G - GUY.height / 2, GUY.width, GUY.height, 0, 0);
    this.physics.add.existing(g0);
    this.guy = g0; this.guy.body.setCollideWorldBounds(true); this.guy.body.setGravityY(0);
    this.physics.add.collider(this.guy, solids);
    this.gg = this.add.graphics().setDepth(2);
    this.bg = this.add.graphics().setDepth(3);
    this.fx = this.add.graphics().setDepth(4);
    this.hits = 0; this.misses = 0; this.frames = 0; this.facing = 1; this.phase = 0; this.swingAt = -1e9; this.lastGround = 0; this.pitFalls = 0; this.run = 1; this.dist = 0; this.ending = false; this.msg = null; try { this.best = +localStorage.getItem('balloon3.board1.best.v1') || 0; } catch (e) { this.best = 0; } this.pose = null; this.pops = [];
    const cam = this.cameras.main; cam.setBounds(0, 0, C.levelW, C.worldH); cam.startFollow(this.guy, true, 0.15, 0.15);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D', up: 'UP', w: 'W', space: 'SPACE' });
    this.fit(); this.scale.on('resize', () => this.fit());
    this.bindTouch();
    this.spawn();
  }
  // 5.11.1: the game's established touch controls (main.js bindInput), copied: hold / drag a finger = run toward it; a quick tap = side hop in his running (or last facing) direction; a tap during a hop = air nudge toward that half.
  bindTouch() {
    this.presses = new Map(); this.steer = { id: null, sx: 0 }; this.runDir = 0; this.lastFacing = 1; this.hopping = false; this.hopVx = 0;
    const st = () => getSettings();
    this.input.on('pointerdown', (p) => { this.presses.set(p.id, { x: p.x, y: p.y, lastX: p.x, t: this.time.now }); });
    this.input.on('pointermove', (p) => {
      if (p.id === this.steer.id) { this.steer.sx = p.x; return; }
      const pr = this.presses.get(p.id); if (!pr) return;
      pr.lastX = p.x;
      if (Math.hypot(p.x - pr.x, p.y - pr.y) >= st().tapPx) this.promotePress(p.id);
    });
    const release = (p) => {
      const pr = this.presses.get(p.id);
      if (pr) {
        this.presses.delete(p.id);
        const ms = this.time.now - pr.t, moved = Math.hypot(p.x - pr.x, p.y - pr.y), s = st();
        if (ms < s.tapMs && moved < s.tapPx) {
          const half = pr.x < this.scale.width / 2 ? -1 : 1;
          if (this.hopping && s.airSteer > 0) { this.hopVx = half > 0 ? Math.max(this.hopVx, Math.min(this.hopVx + AIR_NUDGE, C.run)) : Math.min(this.hopVx, Math.max(this.hopVx - AIR_NUDGE, -C.run)); this.guy.body.setVelocityX(this.hopVx); return; }
          this.hop(this.runDir || this.lastFacing);
        }
        return;
      }
      if (p.id === this.steer.id) this.steer.id = null;
    };
    this.input.on('pointerup', release); this.input.on('pointerupoutside', release);
    this.input.keyboard.on('keydown', (e) => { if (['Space', 'ArrowUp'].includes(e.code) && !e.repeat) this.hop(this.runDir || this.lastFacing); });
  }
  promotePress(id) {
    const pr = this.presses.get(id); if (!pr) return;
    this.presses.delete(id);
    if (this.steer.id !== null) return;
    this.steer.id = id; this.steer.sx = pr.lastX;
  }
  hop(dir) {   // side hop: reaches hop height, carries hopDistance sideways (straight up when standing still)
    const s = getSettings(), gb = this.guy.body;
    if (!this.onGround() || this.hopping) return false;
    const G = C.gravity, h = C.hopHeight, vy = Math.sqrt(2 * G * h), flight = (2 * vy) / G;
    const moving = Math.abs(gb.velocity.x) > 16;
    this.hopVx = moving ? (dir < 0 ? -1 : 1) * s.hopDistance / flight : 0;
    gb.setVelocity(this.hopVx, -vy);
    this.hopping = true; this.hopAt = this.time.now;
    return true;
  }
  fit() {
    const cam = this.cameras.main, W = this.scale.width, Hh = this.scale.height;
    const z = Math.min(W / C.viewW, Hh / C.worldH); cam.setZoom(z);
    this.sky.clear().fillStyle(COLORS.sky, 1).fillRect(-2000, -2000, C.levelW + 4000, C.worldH + 2000);
  }
  view() { const cam = this.cameras.main; const w = cam.width / cam.zoom; return { x0: cam.scrollX + (cam.width - w) / 2, w }; }
  topY() { return C.radius + C.topPad; }
  spawn() { const gx = this.guy.body.center.x; this.b = { x: gx, y: this.topY(), vx: 0, vy: 0, mode: 'fall', t: 0, swayT: 0, lastHit: -1e9, alive: true }; }
  onGround() { const b = this.guy.body; return b.blocked.down || b.touching.down; }
  solidTopUnder(x, y0, y1) { for (const [sx, sy, w] of SOLIDS) if (x >= sx && x <= sx + w && sy >= y0 && sy <= y1) return sy; return null; }
  solidTopHit(x, y0, y1) { let best = null; for (const r of SOLIDS) if (x >= r[0] && x <= r[0] + r[2] && r[1] >= y0 && r[1] <= y1 && (!best || r[1] < best[1])) best = r; return best; }   // 5.11.2: the highest solid top crossed, as the rect
  groundUnder(x) { for (let i = 0; i < 4; i++) { const [sx, , w] = SOLIDS[i]; if (x >= sx && x <= sx + w) return true; } return false; }   // 5.11.2: is there ground (not a pit) under x
  landOnObject(b, rct, now) {   // 5.11.2: sit on the object top; after objectRestMs slide toward the nearer edge (or the edge away from a wall) and drop off
    const [sx, sy, w] = rct; b.y = sy - C.radius; b.vy = 0; b.vx = 0;
    if (b.mode !== 'rest') { b.mode = 'rest'; b.restAt = now; b.restOn = rct; const dl = b.x - sx, dr = sx + w - b.x; b.slideDir = this.solidAt(sx - 2, sy + 4) && !this.solidAt(sx + w + 2, sy + 4) ? 1 : this.solidAt(sx + w + 2, sy + 4) && !this.solidAt(sx - 2, sy + 4) ? -1 : (dl <= dr ? -1 : 1); }
  }
  solidAt(x, y) { return SOLIDS.some(([sx, sy, w, h]) => x >= sx && x <= sx + w && y >= sy && y <= sy + h); }
  update(time, dms) {
    const dt = Math.min(0.05, dms / 1000); this.frames++;
    const body = this.guy.body, now = this.time.now;
    body.setGravityY(C.gravity - this.physics.world.gravity.y);
    const S = getSettings();
    for (const [id, pr] of [...this.presses]) if (now - pr.t >= S.tapMs) this.promotePress(id);   // a press held past tapMs turns into a run
    const kAxis = (this.keys.right.isDown || this.keys.d.isDown ? 1 : 0) - (this.keys.left.isDown || this.keys.a.isDown ? 1 : 0);
    let want = 0, tv = 0;
    if (this.steer.id !== null) {   // run toward the finger: full speed at fullSpeedPx away
      const dx = this.steer.sx + this.cameras.main.scrollX - body.center.x, adx = Math.abs(dx), span = Math.max(1, (S.fullSpeedPx ?? 150) - STEER_DEAD);
      if (adx > STEER_DEAD) { want = Math.sign(dx); tv = want * C.run * Math.min(1, (adx - STEER_DEAD) / span); }
    }
    if (kAxis !== 0) { want = kAxis; tv = kAxis * C.run; }
    let AJ = false;
    if (AUTO && !kAxis && this.steer.id === null) { const a = this.autopilot(); want = (a.R ? 1 : 0) - (a.L ? 1 : 0); tv = want * C.run; AJ = a.J; }
    const ground = this.onGround(); if (ground) this.lastGround = now;
    if (this.hopping && ground && now - this.hopAt > 80) this.hopping = false;
    if (this.hopping) body.setVelocityX(this.hopVx);
    else {
      const vx = body.velocity.x;   // walk: the My Day FEEL ramp (accel / decel / turn)
      const rate = want === 0 ? C.decel : (Math.sign(vx) && Math.sign(vx) !== want ? C.turn : C.accel);
      body.setVelocityX(vx < tv ? Math.min(tv, vx + rate * dt) : Math.max(tv, vx - rate * dt));
    }
    this.runDir = this.hopping ? this.runDir : want;
    if (want) { this.facing = want; if (!this.hopping) this.lastFacing = want; }
    if (AJ && !this.autoJumpHeld && ground) this.hop(want || this.lastFacing);   // test driver hops
    this.autoJumpHeld = AJ;
    if (Math.abs(body.velocity.x) > 8) this.phase += dt * Math.abs(body.velocity.x) / 22;
    this.dist = Math.max(this.dist || 0, body.center.x - C.startX);
    if (body.top > C.worldH + 40) {   // fell in a pit
      this.pitFalls = (this.pitFalls || 0) + 1;
      if (C.popRestarts) this.endRun(now); else body.reset(C.startX, G - GUY.height / 2);
    }
    this.stepBalloon(dt, now);
    this.draw(now);
  }
  stepBalloon(dt, now) {
    const b = this.b; if (!b.alive) return;
    const gb = this.guy.body, r = C.radius, top = this.topY();
    // hit: hands (last drawn pose) or head inside reach
    const pts = [[gb.center.x, gb.y + 16]];
    if (this.pose && this.pose.hand) for (const s of ['-1', '1']) { const h = this.pose.hand[s]; if (h) pts.push([h.x, h.y]); }
    const near = pts.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < r + C.reach);
    if (near && now - b.lastHit > C.hitCooldownMs && b.vy > -200) {
      b.lastHit = now; this.hits++; this.swingAt = now; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xffffff });
      const rise = Math.max(C.minRise, b.y - top);
      b.vy = -Math.sqrt(2 * C.riseG * rise); b.mode = 'rise'; b.restOn = null;
      const tp = pts.reduce((m, p) => (Math.hypot(b.x - p[0], b.y - p[1]) < Math.hypot(b.x - m[0], b.y - m[1]) ? p : m), pts[0]);   // the hand or head that touched it
      const off = Math.abs(b.x - tp[0]) > 4 ? Math.sign(b.x - tp[0]) : 0, side = Math.abs(tp[0] - gb.center.x) > gb.halfWidth + 6;   // a touch from a hand out to the side pushes it away; a touch from below (under the balloon) only carries his motion
      b.vx = gb.velocity.x * C.carry + (side ? off * C.hitPushPx : 0);   // 5.11.1: carry his motion, plus a nudge away from the side he touched
    }
    // vertical: rise decelerates at riseG and stops at the top; then a light balloon falls with air drag toward a slow terminal speed
    const prevBottom = b.y + r;
    if (b.mode === 'rise') { b.vy += C.riseG * dt; if (b.vy >= 0 || b.y <= top) { b.vy = 0; b.mode = 'fall'; b.t = 0; } }
    else { const term = (G - r - top) / Math.max(0.3, C.fallSecs); b.vy += (term * C.drag - C.drag * b.vy) * dt; b.t += dt; }
    b.y = Math.max(top, b.y + b.vy * dt);
    // horizontal: 5.11.1 no auto-follow by default; horizontal air drag coasts it to a stop; plus a gentle sway on the way down. Only an optional follow dial pulls it toward him.
    b.vx -= b.vx * Math.min(1, C.hDrag * dt);
    if (C.follow > 0) { const tvx = clamp((gb.center.x - b.x) * C.follow, -C.followMax, C.followMax); b.vx += (tvx - b.vx) * Math.min(1, 2.5 * dt); }
    const swayV = b.mode === 'fall' ? Math.cos(b.t * Math.PI * 2 * C.swayHz) * C.sway * Math.PI * 2 * C.swayHz * Math.min(1, b.t) : 0;
    b.x += (b.vx + swayV) * dt;
    const v = this.view(), lo = v.x0 + r + 4, hi = v.x0 + v.w - r - 4;   // 5.11.1: the view edges are soft walls: clamp, drop the outward speed, keep falling
    if (b.x < lo) { b.x = lo; if (b.vx < 0) b.vx = 0; } else if (b.x > hi) { b.x = hi; if (b.vx > 0) b.vx = 0; }
    // 5.11.2: down a pit pops it. On the ground it pops. On top of an object (block, pipe, stair, wall) it only pops if popOnObjects is on; otherwise it sits and slides off.
    if (b.mode === 'rest' && !C.popOnObjects) {
      const o = b.restOn;
      if (!o || b.y + r < o[1] - 1) { b.mode = 'fall'; }
      else {
        b.y = o[1] - r;
        if (now - b.restAt >= C.objectRestMs) b.x += b.slideDir * C.objectSlide * dt;
        const off = b.slideDir < 0 ? b.x < o[0] - C.objectEdge : b.x > o[0] + o[2] + C.objectEdge;
        if (off) { b.mode = 'fall'; b.restOn = null; if (!this.groundUnder(b.x) && b.y - r > C.worldH) this.pop(now); }
        else { const nx = this.solidTopHit(b.x, b.y + r - 1, b.y + r + 1); if (nx && nx !== o && nx[1] <= o[1]) { if (nx[1] >= G - 0.5 && nx[1] === G) this.pop(now); else b.restOn = nx; } }
      }
      return;
    }
    if (b.y - r > C.worldH) { this.pop(now); return; }
    if (b.vy > 0) {
      const hitR = this.solidTopHit(b.x, prevBottom - 1, b.y + r);
      if (hitR) {
        if (C.popOnObjects || hitR[1] >= G - 0.5) this.pop(now);
        else this.landOnObject(b, hitR, now);
      }
    }
  }
  pop(now) {
    const b = this.b; b.alive = false; this.misses++; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xff6b6b, big: true });
    if (C.popRestarts) { this.endRun(now); return; }
    this.time.delayedCall(C.respawnMs, () => this.spawn());
  }
  endRun(now) {   // 5.11.1: the run is over. Show the message, then reset him, the balloon and the camera to the start (run + 1)
    if (this.ending) return;
    this.ending = true; this.b.alive = false;
    this.saveBest();
    this.msg = { text: 'Popped! Starting over', until: now + C.popMsgMs };
    this.time.delayedCall(C.popMsgMs, () => {
      this.ending = false; this.msg = null; this.run = (this.run || 1) + 1; this.dist = 0;
      this.guy.body.reset(C.startX, G - GUY.height / 2); this.guy.body.setVelocity(0, 0);
      const cam = this.cameras.main; cam.stopFollow(); cam.setScroll(0, 0); cam.startFollow(this.guy, true, 0.15, 0.15);
      this.spawn();
    });
  }
  saveBest() {
    const d = Math.round(Math.max(0, this.dist || 0));
    if (d > (this.best || 0)) { this.best = d; try { localStorage.setItem('balloon3.board1.best.v1', String(d)); } catch (e) {} }
  }
  draw(now) {
    const gg = this.gg; gg.clear();
    const gb = this.guy.body, b = this.b;
    this.pose = drawKid(gg, gb, { now, phase: this.phase, swingAt: this.swingAt, handScale: 1, armsUp: !this.onGround(), sprint: false, facing: this.facing, moving: Math.abs(gb.velocity.x) > 8 && this.onGround(), aim: b && b.alive ? { x: b.x, y: b.y } : null });
    const g = this.bg; g.clear();
    if (b && b.alive) {   // the same balloon look as the game (string, knot, highlight)
      const x = b.x, y = b.y, r = C.radius;
      g.lineStyle(1.5, 0x9a9890, 0.8); g.beginPath(); g.moveTo(x, y + r + 7); g.lineTo(x - 3, y + r + 18); g.lineTo(x + 2, y + r + 30); g.strokePath();
      g.fillStyle(0xe53935, 1).fillTriangle(x, y + r - 2, x - 6, y + r + 8, x + 6, y + r + 8); g.fillCircle(x, y, r);
      g.fillStyle(0xffffff, 0.28).fillEllipse(x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.65);
    }
    const fx = this.fx; fx.clear();
    this.pops = this.pops.filter((p) => now - p.t < 350);
    for (const p of this.pops) { const k = (now - p.t) / 350; fx.lineStyle(3, p.c, 1 - k).strokeCircle(p.x, p.y, C.radius + k * (p.big ? 50 : 26)); }
    this.saveBest();
    document.getElementById('hud').textContent = C.popRestarts ? `Run ${this.run} · Best ${this.best || 0}` : `Hits ${this.hits} · Misses ${this.misses}`;
    let msg = document.getElementById('msg');
    if (!msg) { msg = document.createElement('div'); msg.id = 'msg'; msg.style.cssText = 'position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:4;padding:14px 22px;border-radius:14px;background:rgba(15,18,16,.85);border:2px solid #f2d36b;color:#f2d36b;font:700 22px system-ui,sans-serif;pointer-events:none'; document.getElementById('game').appendChild(msg); }
    msg.textContent = this.msg ? this.msg.text : ''; msg.style.display = this.msg ? 'block' : 'none';
  }
  autopilot() {   // test driver: run right, hop obstacles and pits, and (auto=1) tap the balloon back up when it gets low
    const gb = this.guy.body, x = gb.center.x, b = this.b, f = AUTO === 'back' ? -1 : 1;   // 5.11.1 test driver: auto=back walks left from the end wall
    let J = false;
    const wall = this.solidAt(x + 34 * f, gb.bottom - 6) || this.solidAt(x + 34 * f, gb.y + 10);
    const pit = (!this.solidAt(x + 40 * f, gb.bottom + 6) || !this.solidAt(x + 70 * f, gb.bottom + 6)) && this.onGround();
    if (wall || pit) J = true;
    if (AUTO === '1' && b && b.alive && b.vy > 0 && b.y > gb.y - 150 && Math.abs(b.x - x) < 60) J = true;
    if (this.autoHeld && !this.onGround()) J = gb.velocity.y < 0;   // hold to the top of the jump
    this.autoHeld = J || (!this.onGround() && this.autoHeld);
    if (this.onGround() && !J) this.autoHeld = false;
    const go = AUTO !== 'stand' && (f > 0 ? x < C.levelW - 260 : x > C.startX + 20);
    return { L: go && f < 0, R: go && f > 0, J };
  }
}

// tune panel
const tune = document.getElementById('tune');
function saveTune() { const s = { popRestarts: !!C.popRestarts }; for (const [kk] of TUNE) s[kk] = C[kk]; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
function buildTune() {
  tune.innerHTML = '';
  for (const [k, label, lo, hi, step] of TUNE) {
    const l = document.createElement('label'); l.innerHTML = `${label} <span></span><input type="range" min="${lo}" max="${hi}" step="${step}">`;
    const inp = l.querySelector('input'), sp = l.querySelector('span'); inp.value = C[k]; sp.textContent = C[k]; inp.dataset.k = k;
    inp.addEventListener('input', () => { C[k] = +inp.value; sp.textContent = inp.value; saveTune(); });
    tune.appendChild(l);
  }
  const tg = document.createElement('label'); tg.innerHTML = `Pop restarts the run <input type="checkbox" id="tPop" style="float:right">`;
  tg.querySelector('input').checked = !!C.popRestarts;
  tg.querySelector('input').addEventListener('change', (e) => { C.popRestarts = e.target.checked; saveTune(); });
  tune.appendChild(tg);
  const row = document.createElement('div'); row.className = 'row';
  row.innerHTML = '<button type="button" id="tReset">Reset</button><button type="button" id="tClose">Close</button>';
  tune.appendChild(row);
  row.querySelector('#tReset').onclick = () => { for (const [k] of TUNE) C[k] = DEF[k]; try { localStorage.removeItem(KEY); } catch (e) {} buildTune(); };
  row.querySelector('#tClose').onclick = () => tune.classList.remove('open');
}
buildTune();
document.getElementById('tuneBtn').onclick = () => tune.classList.toggle('open');

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#0f1210',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },
  input: { activePointers: 3 }, scene: [Board1],
});
window.__board1 = {
  game, cfg: C, solids: SOLIDS,
  state() { const s = game.scene.getScene('board1'); if (!s || !s.guy) return { frames: 0 }; const b = s.b; return { frames: s.frames, x: s.guy.body.center.x, y: s.guy.body.bottom, hits: s.hits, misses: s.misses, pitFalls: s.pitFalls, run: s.run, best: s.best, ending: !!s.ending, msg: s.msg ? s.msg.text : null, cam: s.cameras.main.scrollX, balloonVx: b ? b.vx : null, balloon: b ? { x: b.x, y: b.y, vy: b.vy, mode: b.mode, alive: b.alive } : null, view: s.view() }; },
};
