// Balloon 5.7.6: player boards 1-4 are ONE connected room (player view only). Installed onto GameScene by main.js.
// Don (Dec 2, 1:24 PM ET): Max starts at the left wall of board 1 and walks right to the green. Board 2's space is to the
// right, where its blue appears; the green stays where it was left. Same for boards 3 and 4. No resets, no doors and no
// board-complete card between boards 1-4 (only at the end of board 4). Balloons never disappear once added.
// Each section keeps its hard gate: the green's hits settle it before the section's blue unlocks, and the blue's 3 hits
// open the next section (the hard stop on the right moves out). The board number (level 1-4) still picks each board's
// rules (walk only, Jump on board 2's green, Run on board 3's green, board 4's higher blue).
import { GUY, WALL, BALLOON_START, BALLOON_KINDS, BALLOON_STOP_Y, BOARD1_VIEW_MARGIN, BOARD1_SPAWN_DX, BOARD1_SPAWN_Y, BOARD1_BLUE_Y, BOARD2_BLUE_MAX_Y, BOARD4_BLUE_Y } from './config.js?v=20261201v5chj';
import { getSettings, isAdminView, setSetting } from './settings.js?v=20261201v5chj';
import { playPop } from './sound.js?v=20261201v5chj';
import * as Rec from './recorder.js?v=20261201v5chj';
import { loadProgress, saveProgress, markCleared } from './progress.js?v=20261201v5chj';

// World px. The left wall's outer edge is ROOM.left (Max starts beside it at BALLOON_START.x 780, the green at 910 as before).
export const ROOM = {
  left: BALLOON_START.x - 60,
  green: { x: BALLOON_START.x + BOARD1_SPAWN_DX, y: BOARD1_SPAWN_Y },
  blueX: { 1: 1080, 2: 1330, 3: 1700, 4: 1980 }, // each section's blue, left to right (its height is the board's own)
  stop: { 1: 1240, 2: 1500, 3: 1840, 4: 2120 },  // hard stop for Max's center per section (right side)
  // Float (5.7.6 B1): a hit balloon floats up until something stops it. Nothing hangs in the room yet, so it rises to
  // the ceiling line and rests against it softly, then drifts back down at the 5.7.5 fall speed.
  ceilY: 300,        // room ceiling line (balloon top stops here when nothing lower is above it)
  overshoot: 10,     // a hit aims this far past the stop, so the balloon arrives with a little speed left
  minRise: 24,       // a touch right under the stop still lifts it this much (and so bumps it)
  bounceVy: 18,      // px/s down after it meets the stop: a soft stop, never a pop
  greenRestY: 575,  // a settled green waits no higher than this (balloon center y; standing hands reach 540)
  settleMs: 600,
};

const BLUE = BALLOON_KINDS.find((k) => k.id === 'blue');
const BLUE_Y = { 1: BOARD1_BLUE_Y, 2: BOARD2_BLUE_MAX_Y, 3: BOARD1_BLUE_Y, 4: BOARD4_BLUE_Y }; // each board's own blue height (as in 5.7.5)

const roomMethods = {
  roomOn() { const n = this.levelNum(); return !isAdminView() && n >= 1 && n <= 4; },
  roomSection() { return this.levelNum(); },
  roomBlueX(k = this.roomSection()) { return ROOM.blueX[k]; },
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
        onUpdate: (tw) => { if (b.body) b.body.reset(x, y0 + (y1 - y0) * tw.getValue()); },
        onComplete: () => { b.settling = false; if (b.body) b.body.reset(x, y1); } });
    }
  },
  roomUnpark(b) { if (!b) return; b.parked = false; this.lockBalloon(b); b.cpX = b.parkX ?? b.body.center.x; b.cpY = b.parkY ?? b.body.center.y; },

  // Board start (load, reload, retry or a board picked in the gear panel): the room as it stands at section k.
  // The green at its spot, the blues of the finished sections settled at theirs, Max at the left wall.
  roomBuild(green) {
    const k = this.roomSection();
    this.room = { k, green };
    this.board3Origin = null; this.board3DoorX = null;
    green.roomGreen = true; green.cpX = green.body.center.x; green.cpY = green.body.center.y;
    if (green.board4) { green.board4 = null; }
    for (let j = 1; j < k; j += 1) {
      const b = this.makeOneBalloon(BLUE, ROOM.blueX[j], BLUE_Y[j]);
      b.board1 = true; b.doorHits = 3; b.roomBlue = true; b.roomSec = j;
      this.roomPark(b);
      this.balloons.push(b);
    }
  },

  // The section's last blue hit: no card, no reset. The blue settles where it is, the next board's rules start,
  // the green is live again (locked until touched) and the hard stop on the right moves out to the next space.
  roomNext(time) {
    const k = this.roomSection();
    const blue = this.balloons.find((b) => b.jumpBalloon);
    if (blue) { blue.roomSec = k; this.roomPark(blue); }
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
    const g = this.balloons.find((b) => b.roomGreen);
    if (g) this.roomUnpark(g);
    this.applyWorldBounds();
    this.resetMoveEnergy();
    this.showBoard4Text(`BOARD ${k + 1}`);
    this.syncAlias();
    this.applyUi();
    Rec.event(time, 'roomSection', { from: k, to: k + 1 });
  },

  // A balloon on the floor in the room: the pop, then it floats back to its last spot, locked; that gate's count
  // starts again. Nothing leaves the room and it is never a game over.
  roomMiss(b) {
    if (getSettings().sound) playPop();
    const x = b.cpX ?? b.spawnX, y = b.cpY ?? b.spawnY;
    b.body.reset(x, y);
    this.lockBalloon(b);
    b.peakY = null;
    if (b.roomGreen && this.boardStep === 1) this.stepHits = 0;
    if (b.jumpBalloon) b.doorHits = 0;
    this.roomMisses = (this.roomMisses || 0) + 1;
    this.showBoard4Text('MISSED');
    Rec.event(this.time.now, 'roomMiss', { id: b.id, color: b.kind.id, misses: this.roomMisses });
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

  // The line a room balloon's top can not pass: its color's stop height (config BALLOON_STOP_Y), else the ceiling.
  roomStopTop(b) { return BALLOON_STOP_Y[b.kind.id] ?? ROOM.ceilY; },
  roomRise(b, by) { return Math.max(ROOM.minRise, (by - b.r) - this.roomStopTop(b) + ROOM.overshoot); },
  // Hard limit: a rising balloon meets its stop, rests against it for an instant and drifts back down.
  roomCeiling(time, s) {
    for (const b of this.balloons) {
      if (!b.body || b.pinned || b.parked) continue;
      const top = this.roomStopTop(b);
      if (b.body.y < top) {
        b.body.y = top;
        if (b.body.velocity.y < 0) { b.body.setVelocityY(ROOM.bounceVy); b.peakY = null; this.roomBump(b, time); }
      }
    }
  },
  roomBump(b, time) { b.bumpAt = time; Rec.event(time, 'roomBump', { id: b.id, color: b.kind.id, x: Math.round(b.body.center.x) }); },

  roomState() {
    if (!this.roomOn()) return { on: false };
    const gl = this.roomGuyLimits(), wb = this.roomBounds();
    return {
      on: true, section: this.roomSection(), left: ROOM.left, wallFace: ROOM.left + WALL, stop: gl.hi, guyLimits: gl, bounds: wb,
      misses: this.roomMisses || 0,
      balloons: this.balloons.map((b) => ({ id: b.id, color: b.kind.id, x: Math.round(b.body.center.x), y: Math.round(b.body.center.y), parked: !!b.parked, locked: !!b.locked, green: !!b.roomGreen, sec: b.roomSec ?? null, active: !!b.jumpBalloon })),
    };
  },
};

export function installRoom(Scene) { Object.assign(Scene.prototype, roomMethods); }
