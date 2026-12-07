// Balloon 5.7.6: player boards 1-4 are ONE connected room (player view only). Installed onto GameScene by main.js.
// Don (Dec 2, 1:24 PM ET): Max starts at the left wall of board 1 and walks right to the green. Board 2's space is to the
// right, where its blue appears; the green stays where it was left. Same for boards 3 and 4. No resets, no doors and no
// board-complete card between boards 1-4 (only at the end of board 4). Balloons never disappear once added.
// Each section keeps its hard gate: the green's hits settle it before the section's blue unlocks, and the blue's 3 hits
// open the next section (the hard stop on the right moves out). The board number (level 1-4) still picks each board's
// rules (walk only, Jump on board 2's green, Run on board 3's green, board 4's higher blue).
import { board1HeadY, CEILING_VISIBLE, GUY, WALL, BALLOON_START, BALLOON_KINDS, BALLOON_STOP_Y, BOARD1_VIEW_MARGIN, BOARD1_SPAWN_DX, BOARD1_BLUE_Y, BOARD2_BLUE_MAX_Y, BOARD4_BLUE_Y } from './config.js?v=20261201v5cjw';
import { tuneBlueX } from './tune.js?v=20261201v5cjw';
import { getSettings, isAdminView, setSetting } from './settings.js?v=20261201v5cjw';
import { playPop, playClink } from './sound.js?v=20261201v5cjw';
import * as Rec from './recorder.js?v=20261201v5cjw';
import { loadProgress, saveProgress, markCleared } from './progress.js?v=20261201v5cjw';

// World px. The left wall's outer edge is ROOM.left (Max starts beside it at BALLOON_START.x 780, the green at 910 as before).
export const ROOM = {
  left: BALLOON_START.x - 60,
  green: { x: BALLOON_START.x + BOARD1_SPAWN_DX, y: board1HeadY() },
  blueX: { 1: 1080, 2: 1010, 3: 1110, 4: 1980 }, // each section's blue, left to right (its height is the board's own). 5.7.12: boards 2-3 sit 100 px apart (~0.8 s / about 3% walk-energy from the previous balloon; was 220 px / ~1.8 s / ~7%), so Max can keep both up without the health meter mattering yet. Wider gaps come later (around board 5).
  stop: { 1: 1240, 2: 1500, 3: 1840, 4: 2120 },  // hard stop for Max's center per section (right side)
  // Float (5.7.6 B1): a hit balloon floats up until something stops it: the object hanging over it, else the ceiling.
  ceilY: 300,        // room ceiling line, drawn (balloon top stops here when nothing lower is above it)
  overshoot: 10,     // a hit aims this far past the stop, so the balloon arrives with a little speed left
  minRise: 24,       // a touch right under the stop still lifts it this much (and so bumps it)
  bounceVy: 18,      // px/s down after it meets the stop: a soft bounce, never a pop
  bounceKeep: 0.35,  // ...or this share of its arrival speed, whichever is more
  wobble: 0.08,      // bump wobble: squash share (draw only)
  wobbleMs: 450,
  lampKick: 0.2, lampKickMax: 0.35, lampK: 16, lampDamp: 1.1, lampMaxAng: 0.12, // the lamp's sway (rad, rad/s): a few degrees, rings out in ~3 s
  greenRestY: board1HeadY(),  // 5.7.8: the green spawns and rests at HEAD height (y 612): Max touches it by walking into it (no jump needed)
  settleMs: 600,
  keepHits: 5, // 5.7.9: from board 2 on, a round clears when at least 2 balloons are still up with this many hits each, and the board's new balloon is one of those two
};

const BLUE = BALLOON_KINDS.find((k) => k.id === 'blue');
const BLUE_Y = { 1: BOARD1_BLUE_Y, 2: BOARD2_BLUE_MAX_Y, 3: BOARD1_BLUE_Y, 4: BOARD4_BLUE_Y }; // each board's own blue height (as in 5.7.5)

// 5.7.6 B3: what hangs in the room, scattered Castlevania style. Each one's underside sits at a color's stop height
// (config BALLOON_STOP_Y) and every balloon's spot has one above it, so the stop is always something Max can see.
// All fixed: nothing here can be pushed, moved or passed on boards 1-4.
const G = BALLOON_STOP_Y.green, B = BALLOON_STOP_Y.blue;
export const ROOM_OBJECTS = [
  { id: 'shelf1', kind: 'shelf', x1: 734, x2: 812, bottom: G },  // a shelf by the left wall
  { id: 'beam1', kind: 'beam', x1: 850, x2: 975, bottom: G },    // over the green
  { id: 'lamp1', kind: 'lamp', x1: 1040, x2: 1120, bottom: B, swing: true },  // over board 1's blue, on a chain: it sways a little when bumped
  { id: 'pipe1', kind: 'pipe', x1: 1190, x2: 1460, bottom: B },  // a pipe run over board 2's blue
  { id: 'beam2', kind: 'beam', x1: 1500, x2: 1600, bottom: G },
  { id: 'shelf2', kind: 'shelf', x1: 1640, x2: 1760, bottom: B }, // over board 3's blue
  { id: 'beam3', kind: 'beam', x1: 1910, x2: 2050, bottom: B },  // over board 4's blue
];
const OVER = 0.7; // an object stops a balloon whose center is within 0.7 r of its span (the balloon's top is under it)

const roomMethods = {
  roomOn() { const n = this.levelNum(); return !isAdminView() && n >= 1 && n <= 4; },
  roomSection() { return this.levelNum(); },
  roomBlueX(k = this.roomSection()) { return tuneBlueX(k, ROOM.blueX); },
  roomGuyLimits() { return { lo: ROOM.left + WALL + GUY.width / 2 + 1, hi: ROOM.stop[this.roomSection()] }; },
  roomBounds() { return { left: ROOM.left, right: ROOM.stop[this.roomSection()] + BOARD1_VIEW_MARGIN }; },

  // A settled balloon: locked where it was left, ignores touches, never falls, never leaves.
  // After its last hit (HOORAY) the green settles down to walk-in height (ROOM.greenRestY) at its x, so the next board's green hits start in reach.
  roomPark(b, settle = false) {
    if (!b) return;
    this.lockBalloon(b);
    b.parked = true; b.parkX = b.body.center.x; b.parkY = b.body.center.y;
    if (b.jumpBalloon) { b.jumpBalloon = false; b.roomBlue = true; }
    if (settle && b.roomGreen && b.parkY < ROOM.greenRestY) {
      const x = b.parkX, y0 = b.parkY, y1 = ROOM.greenRestY;
      b.settling = true; b.parkY = y1;
      this.tweens.addCounter({ from: 0, to: 1, duration: ROOM.settleMs, ease: 'Sine.easeInOut',
        onUpdate: (tw) => { if (b.settling && b.body) b.body.reset(x, y0 + (y1 - y0) * tw.getValue()); },
        onComplete: () => { if (b.settling && b.body) { b.settling = false; b.body.reset(x, y1); } } });
    }
    b.restX = b.parkX; b.restY = b.parkY; // where it rests for good (never above hand reach)
    if (b.roomGreen) this.roomGreenSpot = { x: b.restX, y: b.restY };
    b.cpX = b.parkX; b.cpY = b.parkY; // a settled balloon that reaches the floor pops back to this spot, locked
  },
  // The next section starts: the green is back at its spot, locked until Max touches it (even if it was hit in flight).
  roomUnpark(b) { if (!b) return; b.parked = false; b.settling = false; const x = b.restX ?? b.parkX ?? b.body.center.x, y = b.restY ?? b.parkY ?? b.body.center.y; b.body.reset(x, y); this.lockBalloon(b); b.cpX = x; b.cpY = y; },

  // Board start (load, reload, retry or a board picked in the gear panel): the room as it stands at section k.
  // The green at its spot, the blues of the finished sections settled at theirs, Max at the left wall.
  roomBuild(green) {
    const k = this.roomSection();
    this.room = { k, green };
    this.board3Origin = null; this.board3DoorX = null;
    green.roomGreen = true; green.cpX = green.body.center.x; green.cpY = green.body.center.y;
    if (green.board4) { green.board4 = null; }
    // 5.7.9: board 1 has only the green (five hits finish it), so there is never a section-1 blue to restore.
    for (let j = 2; j < k; j += 1) {
      const b = this.makeOneBalloon(BLUE, this.roomBlueX(j), BLUE_Y[j]);
      b.board1 = true; b.doorHits = 3; b.roomBlue = true; b.roomSec = j;
      this.roomPark(b);
      this.balloons.push(b);
    }
    if (k === 2) this.roomGiveCurrentBlue(); // 5.7.9: board 2 gives the blue at its start
  },
  // 5.7.9: one new item per board, given at the beginning. Board 2's item is the blue.
  roomGiveCurrentBlue() {
    if (!this.roomOn() || this.balloons.some((b) => b.jumpBalloon)) return;
    this.spawnJumpBalloon();
    for (const x of this.balloons) x.gateHits = 0; // board-1 hits do not count toward board 2's gate
  },
  // 5.7.9 (Don 2:24-2:25 PM): from board 2 on, a round clears when Max keeps at least 2 balloons up with
  // ROOM.keepHits each, AND the board's new balloon is one of those two. 5.7.9 only builds this on board 2.
  roomRoundClear() {
    if (!this.roomOn() || this.roomSection() !== 2) return false;
    const need = ROOM.keepHits;
    const up = this.balloons.filter((x) => x.body);
    const withHits = up.filter((x) => (x.gateHits || 0) >= need);
    const newbie = up.find((x) => x.jumpBalloon); // this board's new balloon: its 5 hits are required specifically
    return withHits.length >= 2 && !!newbie && (newbie.gateHits || 0) >= need;
  },
  roomGateHit(b, time) {
    if (!b || !this.roomOn() || this.roomSection() !== 2 || this.over) return false;
    b.gateHits = (b.gateHits || 0) + 1;
    if (this.roomRoundClear()) { this.roomNext(time); return true; }
    return false;
  },

  // The section's last blue hit: no card, no scene restart. The hard stop on the right moves out to the next space.
  // Board 1->2 still parks nothing (no blue yet) and leaves the green locked at its rest spot, then gives the blue.
  // 5.7.11: board 2->3 must not park or unpark. The green and the blue keep their current flight (no snap, no lock,
  // no drop to the floor). The board-2 blue is only retagged so board 3 can later give its own new balloon.
  // Other handoffs still settle the section's blue and put the green back at its rest spot, locked until touched.
  roomNext(time) {
    const k = this.roomSection();
    const blue = this.balloons.find((b) => b.jumpBalloon);
    if (blue) {
      blue.roomSec = k;
      if (k === 2) { blue.jumpBalloon = false; blue.roomBlue = true; } // keep it in play
      else this.roomPark(blue);
    }
    markCleared(k);
    this.continuing = true;
    setSetting('level', k + 1);
    this.continuing = false;
    saveProgress({ reached: Math.max(loadProgress().reached, k + 1) });
    this.room = { ...(this.room || {}), k: k + 1 };
    this.boardStep = 1;
    this.stepHits = 0;
    this.door = { state: 'locked', at: 0 };
    this.board3Origin = null; this.board3DoorX = null;
    let g = this.balloons.find((b) => b.roomGreen);
    if (g) { if (k !== 2) this.roomUnpark(g); }
    else { // 5.7.8: the green was popped while it was no longer needed: the new section starts with a fresh one at its rest spot (head height)
      g = this.spawnBoard1Green(); g.roomGreen = true;
      const sp = this.roomGreenSpot || { x: g.body.center.x, y: ROOM.greenRestY };
      g.body.reset(sp.x, ROOM.greenRestY); this.lockBalloon(g); g.cpX = sp.x; g.cpY = ROOM.greenRestY;
      this.balloons.push(g); this.room.green = g;
    }
    this.applyWorldBounds();
    this.resetMoveEnergy();
    this.showBoard4Text(`BOARD ${k + 1}`);
    this.syncAlias();
    this.applyUi();
    if (k + 1 === 2) this.roomGiveCurrentBlue(); // 5.7.9: arriving on board 2, the blue is given at the start
    Rec.event(time, 'roomSection', { from: k, to: k + 1 });
  },

  // 5.7.8 (Don 9:21 PM): a balloon on the floor in the room is a real pop and the balloon is gone.
  // The balloon the current gate needs (the green on step 1, the blue on step 2) popping is "out": Try again, the section restarts
  // with the earlier balloons restored. An earlier, no-longer-needed balloon popping is just removed.
  roomPop(b) {
    if (this.over || !b || b.popped) return;
    b.popped = true; b.settling = false;
    if (getSettings().sound && !this.roomQuietPop) playPop();   // 5.8.8: the Dean skin plays a splat instead (roomQuietPop is only ever set in myday.js)
    this.roomPopFx = { x: b.body.center.x, y: b.body.center.y, at: this.time.now, color: b.kind.color };
    // 5.7.9 board 2: both the green and the new blue are needed (the clear requires both still up). Either popping is out.
    const needed = this.roomSection() === 2 ? !!(b.roomGreen || b.jumpBalloon) : ((b.roomGreen && this.boardStep === 1) || !!b.jumpBalloon);
    this.roomPops = (this.roomPops || 0) + 1;
    Rec.event(this.time.now, 'roomPop', { id: b.id, color: b.kind.id, needed, pops: this.roomPops, remaining: this.balloons.length - 1 });
    if (needed) this.gameOver(b);
    this.removeBalloonSprite(b);
    this.balloons = this.balloons.filter((x) => x !== b);
    this.syncAlias(); this.applyUi();
  },
  // The pop ring (drawn here so it shows with the room's objects hidden).
  roomDrawPop() {
    const fx = this.roomPopFx; if (!fx) return;
    const k = (this.time.now - fx.at) / 750;
    if (k >= 1) { this.roomPopFx = null; return; }
    if (!this.roomGfx) this.roomGfx = this.add.graphics().setDepth(2.4);
    const g = this.roomGfx;
    g.lineStyle(3, 0xffffff, 0.85 * (1 - k));
    for (let i = 0; i < 8; i += 1) { const a = i * Math.PI / 4; g.lineBetween(fx.x + Math.cos(a) * 10 * (1 + k * 2), fx.y + Math.sin(a) * 10 * (1 + k * 2), fx.x + Math.cos(a) * 22 * (1 + k * 2), fx.y + Math.sin(a) * 22 * (1 + k * 2)); }
    g.lineStyle(2, fx.color || 0xffffff, 0.7 * (1 - k)).strokeCircle(fx.x, fx.y, 14 + k * 40);
  },

  // Every frame: a settled balloon holds its exact spot (the early size ease must not creep it).
  roomStep(time, s) {
    if (!this.roomOn()) return;
    this.roomCeiling(time, s);
    for (const b of this.balloons) {
      if (!b.parked || b.settling || b.parkX == null) continue;
      if (Math.abs(b.body.center.x - b.parkX) > 0.01 || Math.abs(b.body.center.y - b.parkY) > 0.01) b.body.reset(b.parkX, b.parkY);
    }
  },

  // The line a room balloon's top can not pass: the underside of the object over it (set at its color's stop height), else the ceiling.
  roomStopTop(b) { const o = this.roomObjectOver(b); return o ? o.bottom : ROOM.ceilY; },
  // The lowest object over a balloon (its underside above the balloon's top), or null (then the ceiling stops it).
  roomObjectOver(b, x = b.body.center.x, top = b.body.y) {
    let best = null;
    for (const o of ROOM_OBJECTS) {
      if (x < o.x1 - b.r * OVER || x > o.x2 + b.r * OVER) continue;
      if (o.bottom > top + 2) continue;
      if (!best || o.bottom > best.bottom) best = o;
    }
    return best;
  },
  roomRise(b, by) { return Math.max(ROOM.minRise, (by - b.r) - this.roomStopTop(b) + ROOM.overshoot); },
  // Hard limit: a rising balloon meets its stop, rests against it for an instant and drifts back down.
  roomCeiling(time, s) {
    for (const b of this.balloons) {
      if (!b.body || b.pinned || b.parked) continue;
      const o = this.roomObjectOver(b);
      const top = o ? o.bottom : ROOM.ceilY;
      if (b.body.y < top) {
        b.body.y = top;
        if (b.body.velocity.y < 0) { const vin = -b.body.velocity.y; b.body.setVelocityY(Math.max(ROOM.bounceVy, vin * ROOM.bounceKeep)); b.peakY = null; this.roomBump(b, time, o, vin); }
      }
    }
  },
  // 5.7.6 B4: the bump is a soft bounce: a quiet clink and a short wobble, never a pop.
  roomBump(b, time, o = null, vin = 0) {
    b.bumpAt = time; this.roomBumps = (this.roomBumps || 0) + 1;
    if (CEILING_VISIBLE && o && o.swing) this.roomLampKick(o, b, vin); // 5.7.7: no sway while invisible
    if (CEILING_VISIBLE && getSettings().sound) playClink(); // 5.7.7: no clink while the objects are invisible
    Rec.event(time, 'roomBump', { id: b.id, color: b.kind.id, x: Math.round(b.body.center.x), on: o ? o.id : 'ceiling' });
  },
  // 5.7.6 B5: the lamp on a chain sways a little when a balloon bumps it (a hint for later: it looks loose). Cosmetic only:
  // its stop never moves, it can't be pushed, and at rest it hangs dead still.
  roomLampKick(o, b, vin) {
    const L = this.roomLamp || (this.roomLamp = { ang: 0, vel: 0, kicks: 0, maxAng: 0 });
    const side = b.body.center.x < (o.x1 + o.x2) / 2 ? 1 : -1; // pushed away from where the balloon hit
    L.vel += side * Math.min(ROOM.lampKickMax, ROOM.lampKick + vin * 0.004);
    if (Math.abs(b.body.center.x - (o.x1 + o.x2) / 2) < 4) L.vel += (L.kicks % 2 ? -1 : 1) * ROOM.lampKick * 0.5; // a dead-centre bump still rocks it
    L.kicks += 1;
  },
  roomLampStep(time) {
    const L = this.roomLamp; const last = this.roomLampAt ?? time; this.roomLampAt = time;
    if (!L || (L.ang === 0 && L.vel === 0)) return;
    const dt = Math.min(0.05, Math.max(0, (time - last) / 1000));
    const acc = -ROOM.lampK * L.ang - ROOM.lampDamp * L.vel;
    L.vel += acc * dt; L.ang += L.vel * dt;
    L.ang = Math.max(-ROOM.lampMaxAng, Math.min(ROOM.lampMaxAng, L.ang));
    L.maxAng = Math.max(L.maxAng, Math.abs(L.ang));
    if (Math.abs(L.ang) < 0.0005 && Math.abs(L.vel) < 0.002) { L.ang = 0; L.vel = 0; }
  },
  // Draw-only wobble after a bump: a squash that rings out over ROOM.wobbleMs.
  roomWobble(b, now = this.time.now) {
    if (!CEILING_VISIBLE || !b.bumpAt) return 0; // 5.7.7: no wobble while invisible
    const t = (now - b.bumpAt) / ROOM.wobbleMs;
    if (t < 0 || t >= 1) return 0;
    return ROOM.wobble * (1 - t) * Math.sin(t * Math.PI * 5);
  },

  roomDraw() {
    if (!this.roomOn() || !CEILING_VISIBLE) { if (this.roomGfx) this.roomGfx.clear(); if (this.roomOn()) this.roomDrawPop(); return; } // 5.7.7: invisible for now
    this.roomLampStep(this.time.now);
    if (!this.roomGfx) this.roomGfx = this.add.graphics().setDepth(2.4);
    const g = this.roomGfx; g.clear();
    const L = this.playLeft ?? ROOM.left, R = this.playRight ?? (L + 2000), C = ROOM.ceilY;
    g.fillStyle(0x171a17, 1).fillRect(L + 10, 0, R - L - 10, C);       // the ceiling (solid above the line)
    g.fillStyle(0x232723, 1).fillRect(L + 10, C - 22, R - L - 10, 22);
    g.lineStyle(3, 0x6f6d66, 1).lineBetween(L, C, R, C);
    for (const o of ROOM_OBJECTS) this.roomDrawObject(g, o);
    this.roomDrawPop();
  },
  roomDrawObject(g, o) {
    const C = ROOM.ceilY, w = o.x2 - o.x1, cx = (o.x1 + o.x2) / 2;
    if (o.kind === 'beam') {             // a wooden beam on two iron straps
      g.fillStyle(0x6f6d66, 1).fillRect(o.x1 + 10, C, 4, o.bottom - 22 - C).fillRect(o.x2 - 14, C, 4, o.bottom - 22 - C);
      g.fillStyle(0x8a5a2b, 1).fillRect(o.x1, o.bottom - 22, w, 22);
      g.lineStyle(2, 0x5a3a1b, 1).strokeRect(o.x1, o.bottom - 22, w, 22).lineBetween(o.x1 + 6, o.bottom - 11, o.x2 - 6, o.bottom - 11);
    } else if (o.kind === 'shelf') {     // a plank on brackets, hung from the ceiling
      g.fillStyle(0x6f6d66, 1).fillRect(o.x1 + 8, C, 3, o.bottom - 10 - C).fillRect(o.x2 - 11, C, 3, o.bottom - 10 - C);
      g.fillStyle(0xa0703a, 1).fillRect(o.x1, o.bottom - 10, w, 10);
      g.fillStyle(0x6f6d66, 1).fillTriangle(o.x1 + 6, o.bottom - 10, o.x1 + 22, o.bottom - 10, o.x1 + 6, o.bottom - 26).fillTriangle(o.x2 - 6, o.bottom - 10, o.x2 - 22, o.bottom - 10, o.x2 - 6, o.bottom - 26);
      g.fillStyle(0x3e8ed0, 0.9).fillRect(o.x1 + 28, o.bottom - 24, 10, 14); g.fillStyle(0xc9a227, 0.9).fillRect(o.x1 + 42, o.bottom - 20, 14, 10); // a jar and a box on it
    } else if (o.kind === 'pipe') {      // a pipe run on hanger straps
      for (let x = o.x1 + 30; x < o.x2 - 10; x += 90) g.fillStyle(0x6f6d66, 1).fillRect(x, C, 4, o.bottom - 16 - C);
      g.fillStyle(0x7d8a96, 1).fillRect(o.x1, o.bottom - 16, w, 16);
      g.fillStyle(0xaab4bd, 0.6).fillRect(o.x1, o.bottom - 14, w, 3);
      g.fillStyle(0x5d6872, 1);
      for (let x = o.x1; x <= o.x2 - 8; x += 60) g.fillRect(x, o.bottom - 19, 8, 22);
      g.fillRect(o.x2 - 8, o.bottom - 19, 8, 22);
    } else if (o.kind === 'lamp') {      // a lamp shade on a chain
      this.roomDrawLamp(g, o, o.swing && this.roomLamp ? this.roomLamp.ang : 0);
    }
  },
  roomDrawLamp(g, o, ang) {
    const C = ROOM.ceilY, cx = (o.x1 + o.x2) / 2, w = o.x2 - o.x1, len = o.bottom - C;
    const rot = (dx, dy) => [cx + dx * Math.cos(ang) - dy * Math.sin(ang), C + dx * Math.sin(ang) + dy * Math.cos(ang)];
    g.fillStyle(0x6f6d66, 1).fillRect(cx - 8, C, 16, 5);
    for (let y = 6; y < len - 30; y += 10) { const [x1, y1] = rot(0, y), [x2, y2] = rot(0, y + 8); g.lineStyle(3, 0x9a9890, 1).lineBetween(x1, y1, x2, y2); }
    const a = rot(-w / 2, len), b2 = rot(w / 2, len), c = rot(w / 4, len - 30), d = rot(-w / 4, len - 30);
    g.fillStyle(0xc9a227, 1).fillTriangle(a[0], a[1], b2[0], b2[1], c[0], c[1]).fillTriangle(a[0], a[1], c[0], c[1], d[0], d[1]);
    g.lineStyle(2, 0x8a6d12, 1).strokeTriangle(a[0], a[1], b2[0], b2[1], c[0], c[1]);
    const bulb = rot(0, len + 2); g.fillStyle(0xfff2b0, 0.9).fillCircle(bulb[0], bulb[1], 6);
  },

  roomState() {
    if (!this.roomOn()) return { on: false };
    const gl = this.roomGuyLimits(), wb = this.roomBounds();
    return {
      on: true, visible: CEILING_VISIBLE, section: this.roomSection(), left: ROOM.left, wallFace: ROOM.left + WALL, stop: gl.hi, guyLimits: gl, bounds: wb,
      pops: this.roomPops || 0, misses: this.roomPops || 0, bumps: this.roomBumps || 0, lamp: this.roomLamp ? { ang: +this.roomLamp.ang.toFixed(4), vel: +this.roomLamp.vel.toFixed(4), kicks: this.roomLamp.kicks, maxAng: +this.roomLamp.maxAng.toFixed(4) } : { ang: 0, vel: 0, kicks: 0, maxAng: 0 },
      objects: ROOM_OBJECTS.map((o) => ({ id: o.id, kind: o.kind, x1: o.x1, x2: o.x2, bottom: o.bottom })), ceilY: ROOM.ceilY,
      covered: this.balloons.every((b) => { const o = this.roomObjectOver(b, b.body.center.x, b.body.y); return !!o && o.bottom === BALLOON_STOP_Y[b.kind.id]; }),
      balloons: this.balloons.map((b) => ({ id: b.id, color: b.kind.id, x: Math.round(b.body.center.x), y: Math.round(b.body.center.y), parked: !!b.parked, locked: !!b.locked, green: !!b.roomGreen, sec: b.roomSec ?? null, active: !!b.jumpBalloon, over: (this.roomObjectOver(b) || {}).id || null })),
    };
  },
};

export function installRoom(Scene) { Object.assign(Scene.prototype, roomMethods); }
