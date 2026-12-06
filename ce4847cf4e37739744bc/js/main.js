// Balloon 4.0 scroller: one guy, 1-5 balloons, a world about four screens wide.
// One finger: the guy runs toward wherever the finger is. Any touch between a
// balloon and the guy launches it straight up (no jump, no hit button).
// Each balloon color is a type with its own fall time and max height.
// Balloons float down slowly (capped fall speed); any balloon touching the
// ground ends the game.
import {
  VERSION, WIDTH, HEIGHT, BACKGROUND, FLOOR_Y, BALLOON_TYPES, BALLOON_START, GUY,
  OBSTACLES, STORAGE_BEST, STORAGE_BEST_GEMS, WORLD_W, WALL, FLOAT_GRAVITY, GEM, GEM_COLORS,
  BALLOON_KINDS, NEUTRAL_BALLOON, MAX_BALLOONS, HELPER, OBSTACLE_KINDS, HOP, POWERUPS, POWERUP, REVEAL_BLINK_MS, debugEnabled,
  LEVELS, accumulatedAdds, BOARD1_SPAWN_DX, BOARD1_SPAWN_Y, EARLY, BOARD1_BLUE_Y, BOARD1_BLUE_X, BOARD1_DOOR, DOOR_OPEN_MS, BOARD2_BLUE_Y, BOARD2_BLUE_MAX_Y, BOARD3_FALL_BOOST, BALLOON_FEEL, ROOM_FALL, ROOM_GREEN_RISE, ROOM_GREEN_FALL, ROOM_TOUCH, BOARD3_BLUE_DIST, BOARD3_DOOR_GAP, BOARD3_WORLD_EXT, BOARD2_WORLD_EXT, PEEK_PAN_MS, PEEK_HOLD_MS, BOUNDS_HAND_REACH, BOUNDS_MARGIN, BOARD4_ZONE, BOARD4_BAND, BOARD4_GREEN, BOARD4_BLUE_SPAWN_X, BOARD4_BLUE_Y, BOARD4_DOOR_X, BOARD4_BLUE_RANGE_MAX, BOARD4_BLUE_RISE, BOARD4_BURST, BOARD4_CAMP_PX, BOARD4_CAMP_MS, BOARD4_CAMP_STANDOFF, BOARD4_ESCAPE_DIST, BOARD4_ESCAPE_OFFSCREEN_MS, BOARD1_VIEW_MARGIN, board1HeadY,
} from './config.js?v=20261201v5civ';
import {
  DEFAULTS, SLIDERS, TOGGLES, HELPER_CONTROLS, NEXT_BUILD_CONTROLS, getSettings, setSetting, restoreDefaults, onSettingsChange, featureOn,
  isAdminView, setAdminView, onAdminViewChange, bindAdminEntry, isPlayerToggle,
} from './settings.js?v=20261201v5civ';
import { unlockAudio, playPop, playChime, popCount } from './sound.js?v=20261201v5civ';
import { bindTunePanel, debugForceTuneOff, getTune, resetTune, setTune, roomGreenRise, roomGreenFall, roomBlueFall, roomTouch, tuneEnabled, SHOW_TUNE } from './tune.js?v=20261201v5civ';
import * as Sound from './sound.js?v=20261201v5civ';
import * as Rec from './recorder.js?v=20261201v5civ'; // 3.0 session recorder (read-only)
import { LEVEL_MIN, LEVEL_MAX, LEVEL_TOGGLES, clampLevel, getLevelToggles, setLevelToggle, onLevelChange } from './levels.js?v=20261201v5civ';
import { openBadges, badgeCountText } from './badges.js?v=20261201v5civ';
import { loadWalls, saveWall, clearWalls, loadProgress, saveProgress, markCleared, clearedBoards, hasJump, markJump, hasRun, markRun, hasDive } from './progress.js?v=20261201v5civ';
import { installChapter1 } from './chapter1.js?v=20261201v5civ'; // 5.8+: player boards 5-8
import { installRoom, ROOM } from './room.js?v=20261201v5civ'; // 5.7.6: player boards 1-4 are one connected room
import { isMyDay, makeMyDayScene, bindMyDay } from './myday.js?v=20261201v5civ';
import { drawKid } from './character.js?v=20261201v5civ'; // 5.7.19: the big-head cartoon kid (draw only) // 5.7.13: the separate My Day bonus board (?board=myday only)

const HINT = { x: WIDTH / 2, y: FLOOR_Y + 80 };
const TEXT_RES = 2;
const SWING_MS = 400;      // cosmetic arm swing after a touch (5.7.5: was 260, softer)
const STEER_DEAD = 6;      // px: close enough, stop under the finger
const NO_DOOR_BOARDS = [1, 3, 4, 5, 6, 7, 8, 9, 11]; // 5.7.4: player boards that finish on the win card with no exit door (see noDoor())
// Mid-air hop steering (Dec 1 10:27 AM ET). Scaled by the 'Air steering' slider
// (k = airSteer / 50, so 50 = these values; soft default 20 does not reverse a hop; 0 = off):
// holding a finger / key eases air vx toward dir * runSpeed * max * k at accel * k px/s^2;
// a quick tap in the air nudges vx by nudge toward the screen half tapped (clamped to +-runSpeed).
const AIR = { max: 1.0, accel: 900, nudge: 150 };
const KIND_BY_ID = Object.fromEntries(BALLOON_KINDS.map((k) => [k.id, k]));

function loadBest(key = STORAGE_BEST) {
  try { return Math.max(0, parseInt(localStorage.getItem(key) || '0', 10) || 0); } catch (e) { return 0; }
}
function saveBest(n, key = STORAGE_BEST) {
  try { localStorage.setItem(key, String(n)); } catch (e) { /* private mode */ }
}

// Faceted gem (hexagon with light/dark facets), same look as admin 1.6/1.7 drawGem.
function drawGem(g, x, y, r, color) {
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    pts.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 1.15 });
  }
  g.fillStyle(0x000000, 0.35);
  g.fillCircle(x + 1.5, y + 2, r * 1.05);
  g.fillStyle(color, 1);
  g.fillPoints(pts, true);
  g.fillStyle(0xffffff, 0.28);
  g.fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, x, y);
  g.fillTriangle(pts[5].x, pts[5].y, pts[0].x, pts[0].y, x, y);
  g.fillStyle(0x000000, 0.22);
  g.fillTriangle(pts[2].x, pts[2].y, pts[3].x, pts[3].y, x, y);
  g.fillTriangle(pts[3].x, pts[3].y, pts[4].x, pts[4].y, x, y);
  g.lineStyle(1.5, 0xffffff, 0.6);
  g.strokePoints(pts, true);
  g.fillStyle(0xffffff, 0.9);
  g.fillCircle(x - r * 0.35, y - r * 0.45, Math.max(1.5, r * 0.18));
}
const hex = (c) => parseInt(String(c).replace('#', ''), 16);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Dashed white outline for hidden figures revealed by flash / showHidden (not found).
function dashCircle(g, x, y, r, color = 0xffffff, a = 0.9) {
  const n = 20;
  for (let i = 0; i < n; i += 2) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    g.lineStyle(1.6, color, a);
    g.beginPath();
    g.arc(x, y, r, a0, a1, false);
    g.strokePath();
  }
}
function dashRect(g, left, top, w, h, color = 0xffffff, a = 0.9) {
  const segs = [[left, top, left + w, top], [left + w, top, left + w, top + h], [left + w, top + h, left, top + h], [left, top + h, left, top]];
  for (const [x1, y1, x2, y2] of segs) {
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const dx = (x2 - x1) / len, dy = (y2 - y1) / len;
    const dash = 5, gap = 4;
    let d = 0, on = true;
    while (d < len) {
      const take = Math.min(on ? dash : gap, len - d);
      if (on) {
        g.lineStyle(1.6, color, a);
        g.lineBetween(x1 + dx * d, y1 + dy * d, x1 + dx * (d + take), y1 + dy * (d + take));
      }
      d += take; on = !on;
    }
  }
}


// Speed dynamic for one color. From its fall time (ceiling to ground, s) and
// max height (px climbed after a touch), work out a gentle gravity g, a capped
// fall speed vmax (terminal velocity) and the launch speed.
// Distance d = vmax*T - vmax^2/(2g)  ->  vmax = gT - sqrt(g^2 T^2 - 2 g d).
function physicsFor(s, kind) {
  const r = s.balloonRadius;
  const d = Math.max(1, FLOOR_Y - 2 * r);           // ceiling to ground for the balloon's bottom
  const T = Math.max(1, (s[`fall_${kind.id}`] ?? kind.fallTime) * s.fallScale / 100);
  const H = Math.max(1, (s[`rise_${kind.id}`] ?? kind.rise) * s.riseScale / 100);
  const g = Math.max(FLOAT_GRAVITY, (2.5 * d) / (T * T));
  const vmax = g * T - Math.sqrt(Math.max(0, g * g * T * T - 2 * g * d));
  const launch = Math.sqrt(2 * g * H);
  return { g, vmax, launch, d, T, H, riseMul: 1, riseG: g };
}

// Per-balloon height and rise-speed spread around the color's values.
// Rise speed is its own multiplier; rise gravity is set so the balloon still
// reaches its personal height cap (game physics, Mario-simple and tunable).
function spreadPhys(s, kind, keep) {
  const base = physicsFor(s, kind);
  const hS = Math.max(0, (s.heightSpread ?? 0) / 100);
  const rS = Math.max(0, (s.riseSpread ?? 0) / 100);
  const jitter = (spread) => (spread ? 1 + (Math.random() * 2 - 1) * spread : 1);
  const H = keep && keep.H ? keep.H : Math.max(20, base.H * jitter(hS));
  const riseMul = keep && keep.riseMul != null ? keep.riseMul : Math.max(0.2, jitter(rS));
  const launch = riseMul * Math.sqrt(2 * base.g * H);
  const riseG = launch * launch / (2 * H);
  return { ...base, H, launch, riseMul, riseG };
}

// Helpers: start x offsets from the guy (staggered by color index), idle offsets
// from the guy when a helper has no balloon of its color to chase, draw spacing.
const HELPER_START = [-70, 70, -120, 120];
const HELPER_IDLE = [-60, 60, -100, 100];
const HELPER_SPACING = 24;
const HELPER_TOP_MARGIN = 10; // px: a 2x helper touch peaks the balloon's top no higher than this under the ceiling

class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  create() {
    this.physics.world.setBounds(WALL, 0, WORLD_W - 2 * WALL, FLOOR_Y);
    this.input.addPointer(2);

    this.hits = 0;
    this.best = loadBest();
    this.gemsGot = 0;
    this.bestGems = loadBest(STORAGE_BEST_GEMS);
    this.gems = [];
    this.gemSeq = 0;
    this.balloons = [];
    this.balloonSeq = 0;
    this.goneBalloons = []; // 5.1: balloons that left play (floor), oldest first
    this.topBoardPuGiven = 0;
    this.energyWasFull = true; // start at 100%; offer only after a drop then return to 100
    this.lastKind = null;
    this.forceKinds = null;   // debug: kinds for the next round
    this.over = false;
    this.overAt = 0;
    this.lastHitAt = -1e9;
    this.swingAt = -1e9;
    this.runPhase = 0;
    this.steer = { id: null, sx: 0 }; // finger in screen px; converted to world x every frame

    this.drawWorld();
    this.obstacles = this.createObstacles(OBSTACLES);

    // Guy: invisible arcade box; the stick figure is drawn on top.
    this.guy = this.add.rectangle(BALLOON_START.x, FLOOR_Y - GUY.height / 2, GUY.width, GUY.height, 0x000000, 0);
    this.physics.add.existing(this.guy);
    this.guy.body.setCollideWorldBounds(true).setBounce(0, 0).setGravityY(GUY.gravity);
    if (this.obstacles) this.physics.add.collider(this.guy, this.obstacles);
    // Ground obstacles (crates, low walls: solid for the guy only; puddles slow him).
    // 5.4: the group, its collider and its graphics exist only while there are obstacles
    // (never on player board 1). See ensureObstacles / clearObstacles.
    this.obsGroup = null; this.obsCollider = null; this.obsGfx = null;
    this.obsList = [];
    this.obsSeq = 0;
    this.inPuddle = null;
    this.hopping = false;
    this.hopVx = 0;
    this.presses = new Map(); // pointer id -> press not yet a run (may become a hop tap)
    this.lastFacing = 1; // +1 right / -1 left: last nonzero run direction (tap hops this way when standing)
    this.runDir = 0;
    this.resetMoveEnergy();

    // Auto helpers (admin): one smaller stick person per balloon color, drawn in that color.
    // No collider with the guy, each other, or obstacles (they pass through).
    // 5.4: they are only created when allowed (never on player board 1). See syncHelpers.
    this.helpers = [];
    this.syncHelpers();

    this.doorGfx = this.add.graphics().setDepth(2.5);
    this.door = { state: 'locked', at: 0 };
    this.gemGfx = this.add.graphics().setDepth(4);
    this.balloonGfx = this.add.graphics().setDepth(5);
    this.guyGfx = this.add.graphics().setDepth(6);
    this.uiGfx = this.add.graphics().setDepth(18).setScrollFactor(0);

    // Camera follows the guy sideways only; the world is exactly one screen tall.
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, HEIGHT);
    cam.startFollow(this.guy, false, 0.18, 0);
    cam.centerOn(this.guy.x, HEIGHT / 2);

    const font = { fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontStyle: 'bold', resolution: TEXT_RES };
    this.font = font;
    this.hitsText = this.add.text(16, 12, '', { ...font, fontSize: '28px', color: '#eceae4' }).setDepth(20).setScrollFactor(0);
    this.bestText = this.add.text(WIDTH - 16, 42, '', { ...font, fontSize: '18px', color: '#c9a227' }).setOrigin(1, 0).setDepth(20).setScrollFactor(0);
    // 5.3 board counter (Mario-style world number): plain number in a badge, top right.
    this.boardText = this.add.text(WIDTH - 16 - 20, 22, '1', { ...font, fontSize: '20px', color: '#f6edc0', stroke: '#14110a', strokeThickness: 3 })
      .setOrigin(0.5).setDepth(20).setScrollFactor(0);
    this.boardBadge = { x: WIDTH - 16 - 40, y: 6, w: 40, h: 32 };
    // Gem counter (fixed HUD): icon drawn in uiGfx, count next to it; best gems under the high score.
    this.gemsText = this.add.text(42, 50, '', { ...font, fontSize: '22px', color: '#eceae4' }).setOrigin(0, 0).setDepth(20).setScrollFactor(0);
    this.bestGemsText = this.add.text(WIDTH - 16, 64, '', { ...font, fontSize: '15px', color: '#c9a227' }).setOrigin(1, 0).setDepth(20).setScrollFactor(0);
    this.hintText = this.add.text(HINT.x, HINT.y, 'HOLD A FINGER TO RUN, TAP TO HOP', { ...font, fontSize: '16px', color: '#9a9890' })
      .setOrigin(0.5).setDepth(9).setScrollFactor(0);
    // Balloon type chips (top center of the HUD): one dot + label per balloon.
    this.chipTexts = [];
    for (let i = 0; i < MAX_BALLOONS; i += 1) {
      this.chipTexts.push(this.add.text(0, 40, '', { ...font, fontSize: '10px', color: '#eceae4' }).setOrigin(0.5, 0).setDepth(20).setScrollFactor(0).setVisible(false));
    }
    // Time-to-ground timers (one per balloon, world space) and off-screen arrow labels (fixed).
    this.timerTexts = [];
    this.arrowTexts = [];
    for (let i = 0; i < MAX_BALLOONS; i += 1) {
      this.timerTexts.push(this.add.text(0, 0, '', { ...font, fontSize: '18px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 5 })
        .setOrigin(0.5, 1).setDepth(19).setVisible(false));
      this.arrowTexts.push(this.add.text(0, 0, '', { ...font, fontSize: '15px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 4 })
        .setOrigin(0.5).setDepth(19).setScrollFactor(0).setVisible(false));
    }
    this.timerText = this.timerTexts[0]; // first balloon's timer (tests / old hooks)
    this.timerValue = null;
    this.arrowSide = 0;
    this.arrowsShown = [];

    // Power-ups on the ground (letter + label, world space) and active ones in the HUD.
    this.puMarks = [];
    for (let i = 0; i < 8; i += 1) {
      this.puMarks.push({
        text: this.add.text(0, 0, '', { ...font, fontSize: '14px', color: '#0f1210' }).setOrigin(0.5).setDepth(5).setVisible(false),
        label: this.add.text(0, 0, '', { ...font, fontSize: '10px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5).setVisible(false),
      });
    }
    this.puText = this.puMarks[0].text;
    this.puLabel = this.puMarks[0].label;
    this.puHud = Object.keys(POWERUPS).map(() => this.add.text(0, 66, '', { ...font, fontSize: '13px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 3 }).setOrigin(0.5, 0).setDepth(20).setScrollFactor(0).setVisible(false));
    this.puBanner = this.add.text(WIDTH / 2, 150, '', { ...font, fontSize: '20px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 5 }).setOrigin(0.5).setDepth(21).setScrollFactor(0).setVisible(false);
    this.resetPowerups();
    this.resetWallGems();
    this.addText = this.add.text(WIDTH / 2, 190, '+1 BALLOON', { ...font, fontSize: '22px', color: '#c9a227', stroke: '#0f1210', strokeThickness: 5 })
      .setOrigin(0.5).setDepth(21).setScrollFactor(0).setVisible(false);
    this.addedAt = -1e9;
    this.overPanel = this.add.container(WIDTH / 2, FLOOR_Y / 2).setDepth(30).setVisible(false).setScrollFactor(0);
    const bg = this.add.rectangle(0, 0, 300, 290, 0x0f1210, 0.92).setStrokeStyle(2, 0xc9a227);
    this.overTitle = this.add.text(0, -110, 'Game over', { ...font, fontSize: '32px', color: '#eceae4' }).setOrigin(0.5);
    this.overGems = this.add.text(0, -62, '', { ...font, fontSize: '24px', color: '#eceae4' }).setOrigin(0.5);
    this.overHits = this.add.text(0, -28, '', { ...font, fontSize: '18px', color: '#eceae4' }).setOrigin(0.5);
    this.overBest = this.add.text(0, 2, '', { ...font, fontSize: '16px', color: '#c9a227' }).setOrigin(0.5);
    this.overTypes = this.add.text(0, 40, '', { ...font, fontSize: '14px', color: '#9a9890', align: 'center', wordWrap: { width: 270 } }).setOrigin(0.5);
    this.overTap = this.add.text(0, 104, 'Tap to play again', { ...font, fontSize: '20px', color: '#c9a227' }).setOrigin(0.5);
    this.overPanel.add([bg, this.overTitle, this.overGems, this.overHits, this.overBest, this.overTypes, this.overTap]);

    this.makeBalloons();
    this.layoutObstacles();
    this.resetGems();
    this.bindInput();
    // 5.7.3: the guy's limits hold after EVERY physics step, not once per frame. A slow frame runs several fixed steps
    // with the same velocity, and the one-per-frame clamp let him run past a limit inside the frame (and hit balloons from there).
    if (this._holdLimits) this.physics.world.off('worldstep', this._holdLimits);
    this._holdLimits = () => this.holdGuyLimits();
    this.physics.world.on('worldstep', this._holdLimits);
    this.events.on('postupdate', () => this.holdGuyLimits());
    this.applyUi();
    this.recDir = 0; // recorder hook
    this.startRec('load');
    this.unsub = onSettingsChange((s, key) => this.onSettings(key));
    this.unsubLv = onLevelChange((n, key) => { if (n === this.levelNum()) this.applyLevel(key); });
    this.unsubAdmin = onAdminViewChange(() => { this.rebuildBoard1Extras(); if (this.worldExtApplied !== this.worldExt()) this.applyWorldBounds(); this.applyUi(); });
    this.events.once('shutdown', () => { if (this.unsub) this.unsub(); if (this.unsubLv) this.unsubLv(); if (this.unsubAdmin) this.unsubAdmin(); });
  }

  // Board 1 extras on/off, or admin view entered/left: rebuild what depends on it.
  rebuildBoard1Extras() {
    if (this.levelNum() !== 1) return;
    this.applyLevel(null); // obstacles, ground gems, power-ups and wall gems follow the viewer
    if (!this.over && !this.winOpen && this.boardStep === 1) this.makeBalloons();
  }

  // 5.3 board number shown to the player: just the number. Admin view shows chapter.board (10 boards a chapter): 1.1, 1.2 ... 2.1.
  boardLabel(n = this.levelNum()) {
    n = clampLevel(n);
    return isAdminView() ? `${Math.ceil(n / 10)}.${((n - 1) % 10) + 1}` : `${n}`;
  }

  drawBoardBadge(u) {
    const t = this.boardText;
    t.setText(this.boardLabel());
    const w = Math.max(40, Math.round(t.width + 24)), h = 32, x = WIDTH - 16 - w, y = 6;
    this.boardBadge = { x, y, w, h };
    t.setPosition(x + w / 2, y + h / 2 + 1);
    u.fillStyle(0x000000, 0.4).fillRoundedRect(x + 1, y + 3, w, h, 9);
    u.fillStyle(0x1b1810, 1).fillRoundedRect(x, y, w, h, 9);
    u.fillStyle(0x2c2713, 1).fillRoundedRect(x + 2, y + 2, w - 4, h / 2 - 1, { tl: 7, tr: 7, bl: 2, br: 2 });
    u.lineStyle(2, 0xc9a227, 1).strokeRoundedRect(x + 1, y + 1, w - 2, h - 2, 8);
    u.lineStyle(1, 0xf2dc7a, 0.45).strokeRoundedRect(x + 3.5, y + 3.5, w - 7, h - 7, 6);
    u.fillStyle(0xf2dc7a, 0.9).fillCircle(x + 6, y + h / 2, 1.5).fillCircle(x + w - 6, y + h / 2, 1.5);
  }

  // Level design toggles for the level being played (admin only).
  // 5.3: board 1 in player view ignores any saved override: no obstacles, no ground
  // gems (admin view still honors the saved level toggles).
  lv() {
    const t = getLevelToggles(getSettings().level);
    return this.playerScripted() ? { ...t, obstacles: false, gems: false } : t;
  }
  levelNum() { return clampLevel(getSettings().level); }

  // Level or one of its toggles changed: apply right away.
  applyLevel(key) {
    const s = getSettings();
    const L = this.lv();
    if (!key || key === 'obstacles') this.layoutObstacles(this.guy.body.center.x);
    if (!key || key === 'gems') {
      if (!L.gems) {
        this.gems = [];
        this.powerups = (this.powerups || []).filter((p) => p.kind !== 'burst');
        if (this.powerup && this.powerup.kind === 'burst') this.powerup = null;
      } else if (!this.gems.some((g) => !g.bonus)) this.resetGems();
    }
    if (!key) { this.resetPowerups(); this.resetWallGems(); }
    Rec.setMeta({ level: this.levelNum(), levelToggles: L });
    Rec.event(this.time.now, 'level', { level: this.levelNum(), toggles: L, changed: key || 'level' }); // recorder hook
    this.applyUi();
  }

  startRec(reason) {
    Rec.startSession(this.time.now, getSettings(), reason); // recorder hook
    const list = this.balloons.map((b) => ({ id: b.id, color: b.kind.id, type: b.kind.label, fallTime: Math.round(b.phys.T * 10) / 10, maxHeight: Math.round(b.phys.H), vmax: Math.round(b.phys.vmax * 10) / 10 }));
    Rec.setMeta({ balloons: list, showColors: getSettings().showColors, level: this.levelNum(), levelToggles: this.lv() });
    Rec.event(this.time.now, 'level', { level: this.levelNum(), toggles: this.lv() });
    Rec.event(this.time.now, 'balloons', { balloons: list, showColors: getSettings().showColors });
    if (this.obsList) Rec.event(this.time.now, 'obstacles', { list: this.obsList.map((o) => ({ id: o.id, kind: o.kind, x: Math.round(o.x), w: o.w, h: o.h })) });
  }

  // ---- World: floor, walls at both map ends, faint markers so scrolling reads ----
  // playLeft / playRight open by one screen when an edge wall becomes a door.
  drawWorld() {
    this.playLeft = 0;
    this.playRight = WORLD_W;
    this.wallStageMap = { left: 'solid', right: 'solid' };
    this.pendingOpen = { left: false, right: false };
    this.worldGfx = this.add.graphics().setDepth(1);
    this.wallGfx = this.add.graphics().setDepth(2);
    this.redrawWorld();
  }

  // Scroll markers: off keeps 130/65; on uses walkMul x runSpeed as 1 s (dashes at half-seconds).
  markerSpacing() {
    const s = getSettings();
    if (!featureOn('scrollTimeMarks', s)) return { tall: 130, dash: 65 };
    const tall = Math.max(20, (s.walkMul || 0.45) * (s.runSpeed || 280));
    return { tall, dash: tall / 2 };
  }

  wallStage(side) { return (this.wallStageMap && this.wallStageMap[side]) || 'solid'; }

  redrawWorld() {
    const L = this.playLeft ?? 0, R = this.playRight ?? WORLD_W;
    const g = this.worldGfx;
    g.clear();
    g.fillStyle(0x161a17, 1).fillRect(L, FLOOR_Y, R - L, HEIGHT - FLOOR_Y);
    for (let x = L; x < R; x += WIDTH) {
      const i = Math.round(x / WIDTH);
      g.fillStyle(i % 2 ? 0x121512 : 0x101311, 1).fillRect(x, 0, Math.min(WIDTH, R - x), FLOOR_Y);
    }
    const mark = this.markerSpacing();
    const lines = getSettings().showLines !== false; // 5.3 player toggle: vertical scroll lines + floor ticks
    g.lineStyle(2, 0x1d211e, 1);
    if (lines) for (let x = L + mark.tall; x < R; x += mark.tall) g.lineBetween(x, 40, x, FLOOR_Y - 40);
    g.lineStyle(3, 0x3a3e3a, 1).lineBetween(L, 1.5, R, 1.5);
    g.lineStyle(4, 0x6f6d66, 1).lineBetween(L, FLOOR_Y, R, FLOOR_Y);
    g.lineStyle(2, 0x3a3e3a, 1);
    if (lines) for (let x = L; x <= R; x += mark.dash) g.lineBetween(x, FLOOR_Y + 2, x, FLOOR_Y + 12);
    // New outer ends (solid world bounds after a door opens).
    g.fillStyle(0x6f6d66, 1).fillRect(L, 0, WALL, FLOOR_Y).fillRect(R - WALL, 0, WALL, FLOOR_Y);
    g.fillStyle(0xc9a227, 1).fillRect(L + WALL - 2, 0, 2, FLOOR_Y).fillRect(R - WALL, 0, 2, FLOOR_Y);
    this.redrawDoors();
  }

  redrawDoors() {
    const g = this.wallGfx;
    g.clear();
    const drawDoor = (x, stage) => {
      if (stage === 'gone') return;
      g.fillStyle(0x6f6d66, 1).fillRect(x, 0, WALL, FLOOR_Y);
      g.fillStyle(0xc9a227, 1).fillRect(x + (x < WORLD_W / 2 ? WALL - 2 : 0), 0, 2, FLOOR_Y);
    };
    if (this.roomOn()) return; // 5.7.6: the room draws its own left wall (redrawWorld); no walls inside it
    if (this.worldExt() > 0) return; // 5.6: the hidden walls moved out (player boards 2-3); the outer ends are drawn by redrawWorld
    drawDoor(0, this.wallStage('left'));
    drawDoor(WORLD_W - WALL, this.wallStage('right'));
  }

  applyWorldBounds() {
    const leftOpen = this.wallStage('left') !== 'solid';
    const rightOpen = this.wallStage('right') !== 'solid';
    const ext = this.worldExt();
    this.worldExtApplied = this.roomOn() ? `room${this.roomSection()}` : ext;
    this.playLeft = leftOpen ? -WIDTH : (ext ? -ext : 0);
    this.playRight = rightOpen ? WORLD_W + WIDTH : WORLD_W + ext;
    if (this.roomOn()) { const rb = this.roomBounds(); this.playLeft = rb.left; this.playRight = rb.right; } // 5.7.6: the connected room (left wall in view, hard stop on the right)
    this.physics.world.setBounds(this.playLeft + WALL, 0, (this.playRight - this.playLeft) - 2 * WALL, FLOOR_Y);
    this.cameras.main.setBounds(this.playLeft, 0, this.playRight - this.playLeft, HEIGHT);
    if (this.ch1Late()) this.ch1Camera(); // 5.8: boards 5-8: the camera never shows past the hard stop
    this.redrawWorld();
  }

  overlapsDoor(body, side) {
    if (side === 'left') return body.x < WALL && body.right > 0;
    return body.right > WORLD_W - WALL && body.x < WORLD_W;
  }

  restoreWallProgress() {
    // 5.4: board 1 walls are always solid in player view; an old saved wall stage is ignored.
    const solid = { stage: 'solid', hits: 0 };
    const saved = this.board1Clean() ? { left: solid, right: solid } : loadWalls(this.levelNum());
    this.wallStageMap = { left: saved.left.stage, right: saved.right.stage };
    this.wallHits = this.wallHits || { left: 0, right: 0 };
    for (const side of ['left', 'right']) {
      if (saved[side].stage !== 'solid') this.wallHits[side] = Math.max(this.wallHits[side] || 0, saved[side].hits);
    }
    this.pendingOpen = { left: false, right: false };
    this.applyWorldBounds();
  }

  resetWallSave() {
    clearWalls();
    this.wallStageMap = { left: 'solid', right: 'solid' };
    this.pendingOpen = { left: false, right: false };
    this.resetWallGems();
    this.applyWorldBounds();
  }

  // Obstacle hook: static bodies from config (empty in 3.0).
  createObstacles(list) {
    if (!list || !list.length) return null;
    const group = this.physics.add.staticGroup();
    const g = this.add.graphics().setDepth(2);
    for (const o of list) {
      const r = this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h, 0x000000, 0);
      group.add(r);
      g.fillStyle(0x3a3e3a, 1).fillRect(o.x, o.y, o.w, o.h);
    }
    group.refresh();
    return group;
  }

  // ---- Balloons ----
  // Kinds for a new round: admin 'balloonKind' fixes one color; otherwise
  // random, all different while there are enough colors, and a single
  // balloon never repeats last round's color.
  pickKinds(n, s) {
    if (this.forceKinds) { const f = this.forceKinds; this.forceKinds = null; return Array.from({ length: n }, (_, i) => KIND_BY_ID[f[i % f.length]] || BALLOON_KINDS[0]); }
    if (s.balloonKind !== 'random' && KIND_BY_ID[s.balloonKind]) return Array.from({ length: n }, () => KIND_BY_ID[s.balloonKind]);
    let pool = [...BALLOON_KINDS];
    if (n === 1 && this.lastKind && pool.length > 1) pool = pool.filter((k) => k.id !== this.lastKind);
    const out = [];
    for (let i = 0; i < n; i += 1) {
      if (!pool.length) pool = [...BALLOON_KINDS];
      out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return out;
  }

  makeOneBalloon(kind, x, y, vx = 0, vy = 0, id = null, keepPhys = null) {
    const s = getSettings();
    const r = this.earlyRadius(s);
    const phys = spreadPhys(s, kind, keepPhys);
    const obj = this.add.circle(x, y, r, 0x000000, 0);
    this.physics.add.existing(obj);
    obj.body.setCircle(r, 0, 0);
    // Ceiling / walls / floor do not bounce (bounce 0). No wind: no sideways motion.
    obj.body.setCollideWorldBounds(true).setBounce(0, 0).setGravityY(phys.g).setDragX(30);
    obj.body.setVelocity(vx, vy);
    if (id === null) { this.balloonSeq += 1; id = this.balloonSeq; }
    const b = { id, kind, obj, body: obj.body, r, phys, spawnX: x, spawnY: y, hits: 0, pinned: false, inert: false };
    if (this.obstacles) b.collider = this.physics.add.collider(obj, this.obstacles);
    return b;
  }

  destroyBalloons() {
    for (const b of this.balloons) { if (b.collider) b.collider.destroy(); b.obj.destroy(); }
    this.balloons = [];
  }

  // Start of a round: n balloons spread around the middle, staggered heights.
  startCount(s) { return clamp(Math.round(Math.min(s.startBalloons, s.maxBalloons)), 1, MAX_BALLOONS); }

  makeBalloons() {
    const s = getSettings();
    this.door = { state: 'locked', at: 0 }; // 5.5: every board start has a locked door
    this.ch1Build(); // 5.8: board 5-8 objects (block, spikes, gaps, ledge); clears them on other boards
    this.board3DoorX = null; this.peekStage = 0;
    if (this.worldExtApplied !== (this.roomOn() ? `room${this.roomSection()}` : this.worldExt())) this.applyWorldBounds(); // 5.6: hidden walls move out on player boards 2-3
    this.foundHelpers = loadProgress().foundHelpers || [];
    if (featureOn('levelBreaksOn', s) && !this.playerScripted()) {
      this.makeLevelBreakBalloons(s);
      return;
    }
    if (this.boardOnEff(s) && (this.levelNum() <= 3 || this.playerBoard4() || this.ch1Late())) {
      this.makeBoardBalloons(s);
      return;
    }
    this.boardStep = null;
    const n = this.startCount(s);
    this.rampAt = this.time.now;
    const kinds = this.pickKinds(n, s);
    this.destroyBalloons();
    const gap = n > 1 ? Math.min(300, (WORLD_W - 2 * WALL - 200) / (n - 1)) : 0;
    for (let i = 0; i < n; i += 1) {
      const x = BALLOON_START.x + (i - (n - 1) / 2) * gap;
      const y = BALLOON_START.y + (i % 2) * 60;
      this.balloons.push(this.makeOneBalloon(kinds[i], x, y));
    }
    this.lastKind = kinds[0].id;
    this.syncAlias();
  }

  // Continuous level 1-2 board. 5.2: board 1 is only the green starter, pinned
  // at walk-in head height beside the guy. Five hits move to step two, the
  // existing pinned blue jump balloon. Level 2 is unchanged (red + blue).
  makeBoardBalloons(s) {
    this.destroyBalloons();
    this.rampAt = this.time.now;
    this.armEarlyEase();
    const first = KIND_BY_ID.red;
    const second = KIND_BY_ID.blue;
    if (this.levelNum() >= 2 && !this.playerScripted()) {
      this.boardStep = 'free';
      this.balloons.push(this.makeOneBalloon(first, BALLOON_START.x - 80, BALLOON_START.y));
      this.balloons.push(this.makeOneBalloon(second, BALLOON_START.x + 80, BALLOON_START.y));
      this.placeFarHelper();
    } else {
      this.boardStep = 1;
      this.stepHits = 0;
      this.b4s = { attempts: 0, greenResets: 0, blueEscapes: 0, lastFail: null };
      this.balloons.push(this.spawnBoard1Green());
      if (this.roomOn()) this.roomBuild(this.balloons[0]); // 5.7.6: the room as it stands at this board (earlier blues settled)
      if (this.board1ExtrasOn(s)) this.ensureSecondColor(); // admin test extra only
    }
    this.lastKind = this.balloons[0].kind.id;
    this.syncAlias();
  }

  // 5.1 level breaks (admin toggle): L1 is the same green-only board 1 start;
  // later levels accumulate adds from LEVELS (blue is not present at L1 start).
  makeLevelBreakBalloons(s) {
    this.destroyBalloons();
    this.rampAt = this.time.now;
    const adds = accumulatedAdds(this.levelNum());
    this.stepHits = 0;
    if (this.levelNum() <= 1) {
      this.boardStep = 1;
      this.balloons.push(this.spawnBoard1Green());
    } else {
      this.boardStep = adds.has('jumpBalloon') ? 'free' : 1;
      this.balloons.push(this.makeOneBalloon(KIND_BY_ID.red, BALLOON_START.x, BALLOON_START.y));
      if (adds.has('jumpBalloon')) this.spawnJumpBalloon();
    }
    if (adds.has('secondColor')) this.ensureSecondColor();
    if (this.levelNum() >= 2) this.placeFarHelper();
    this.lastKind = this.balloons[0].kind.id;
    this.syncAlias();
  }

  // 5.2: the only balloon on board 1 start. Pinned, no gravity, at head height
  // to the side of the guy so he walks into it. No other balloon is spawned.
  // 5.7.3 (Don 5:45 PM): on player boards 1-10 a balloon spawns LOCKED where it spawns: no gravity, no drift, no sweep, no
  // dodge, no pull. It starts falling only when Max first touches it (checkHit unlocks it with the normal hit). A relaunched or
  // respawned balloon waits locked at its spawn again. The early-game slowdown starts counting from that first touch.
  lockBalloon(b) {
    if (!this.playerScripted()) return false;
    b.pinned = true; b.drifting = false; b.inert = false; b.locked = true; b.peakY = null; b.reDrift = false;
    b.body.setGravityY(0); b.body.setVelocity(0, 0);
    return true;
  }
  firstTouch(b) {
    if (this.earlyHold) { this.earlyHold = false; this.earlyAt = this.time.now; }
    if (!b.locked) return;
    b.locked = false;
    Rec.event(this.time.now, 'firstTouch', { id: b.id, color: b.kind.id, x: Math.round(b.body.center.x), y: Math.round(b.body.center.y) });
  }

  spawnBoard1Green() {
    const x = BALLOON_START.x + BOARD1_SPAWN_DX;
    const y = this.roomOn() ? ROOM.green.y : this.earlySpawnY(BOARD1_SPAWN_Y); // 5.7.8: in the room the green waits at head height (no early lift)
    // No height/rise-speed spread: board-1 airtime has to stay under the
    // run-to-wall budget, so the first balloon is deterministic.
    const kind = KIND_BY_ID.green;
    const b = this.makeOneBalloon(kind, x, y, 0, 0, null, { H: physicsFor(getSettings(), kind).H, riseMul: 1 });
    b.drifting = true; // 5.3: drifts down at spawnDriftPct until touched (admin / unscripted boards only; player boards lock it below)
    b.board1 = true;
    if (this.playerBoard4()) { b.board4 = 'green'; b.dir = 1; b.body.setDragX(0); } // 5.7: board 4's green (a floor landing is a failed try)
    b.body.setGravityY(0);
    b.body.setVelocity(0, this.driftSpeed(b));
    this.lockBalloon(b);
    return b;
  }

  // 5.3: drift speed of an untouched spawn: spawnDriftPct % of its normal fall
  // speed (terminal speed, times the board-1 fall multiplier the green falls at).
  driftSpeed(b, s = getSettings()) {
    const pct = clamp(Number(s.spawnDriftPct), 0, 100);
    return this.ch1DriftSpeed(b, (Number.isFinite(pct) ? pct : 10) / 100 * this.fallCap(b) * this.board1GravityMul(s) * this.earlySpeedMul());
  }

  isBoard1Starter(b) {
    return !!(b && (b.board1 || (this.boardStep === 1 && b.kind && b.kind.id === 'green')));
  }

  // 5.5: the slow, capped board-1 flight (launch height, fall speed) applies to every balloon
  // flagged board1: the green at step 1, and on the clean boards the blue as well.
  board1Flight(b) { return !!(this.isBoard1Starter(b) && (this.boardStep === 1 || (b.board1 && this.board1Clean()))); }

  board1GravityMul(s = getSettings()) {
    const mul = Number(s.board1FallMul);
    const base = Number.isFinite(mul) && mul > 0 ? mul : 12;
    return BALLOON_FEEL.fall * ((this.playerBoard3() || this.playerBoard4() || this.ch1Late()) ? base * BOARD3_FALL_BOOST : base); // 5.7.5 slower; 5.6: board 3 balloons fall about 10 % faster than board 2's
  }

  highBalloonY() { return FLOOR_Y - 190; }

  spawnJumpBalloon(x = null) {
    const second = KIND_BY_ID.blue;
    const gx = this.guy?.body?.center?.x ?? BALLOON_START.x;
    let doorDir = 0;
    if (x === null && this.roomOn()) x = this.roomBlueX(); // 5.7.6: each section's blue sits in its own space to the right
    if (x === null && this.playerBoard3()) { // 5.6: far from the guy, on the side with more room (toward the middle of the world), inside the safe zone
      const s3 = getSettings(), z = this.boundsZone(s3);
      const dist = clamp(Math.round(Number(s3.board3BlueDist)) || BOARD3_BLUE_DIST, 150, 900);
      doorDir = gx >= BALLOON_START.x ? -1 : 1;
      x = gx + doorDir * dist;
      if (z) x = clamp(x, z.lo, z.hi);
      this.board3DoorX = x + doorDir * BOARD3_DOOR_GAP; // the door stands past the blue, away from the guy
      // Walk-only reach from this origin (speed x the 2.5 s figure) stays short of the blue; Run covers it.
      // The figure only sizes the reach. It does not pop the balloon.
      this.board3Origin = gx;
      this.board3BlueDir = doorDir;
    }
    if (x === null) x = this.board1Clean() ? BOARD1_BLUE_X : clamp(gx + 200, WALL + 80, WORLD_W - WALL - 80); // 5.5: fixed spot on the clean boards
    let baseY = this.playerBoard4() ? BOARD4_BLUE_Y : (this.playerBoard2() ? BOARD2_BLUE_MAX_Y : (this.board1Clean() ? BOARD1_BLUE_Y : this.highBalloonY())); // 5.7: board 4 blue stays just above standing reach
    if (this.roomOn() && this.roomSection() === 2) baseY = board1HeadY(); // 5.7.9: board 2's blue rests at walking/head height (touch it by walking in)
    const y = this.playerScripted() ? baseY : this.earlySpawnY(baseY); // 5.7.3: a locked blue waits exactly at its gate height (board 2: the hop-reach cap, 526), never lifted out of reach
    const b = this.makeOneBalloon(second, x, y);
    b.drifting = true; // 5.3: the blue jump step drifts the same way (no longer pinned)
    b.jumpBalloon = true;
    if (this.board1Clean()) { b.board1 = true; b.doorHits = 0; } // 5.5: capped board-1 flight; counts hits toward the door
    if (this.playerBoard4()) { b.board4 = 'blue'; b.dir = 1; b.offMs = 0; b.body.setDragX(0); b.body.setVelocity(0, 0); } // 5.7: board 4's blue (a floor landing is a failed try)
    else { b.body.setVelocity(0, this.driftSpeed(b)); }
    b.body.setGravityY(0);
    this.lockBalloon(b);
    this.ch1PlaceBlue(b); // 5.8: board 5-8 blue spot / hover
    this.balloons.push(b);
    return b;
  }

  startBoardStep2() {
    if (this.roomOn()) { // 5.7.6: the green stays where it was left (settled); nothing is removed
      const g = this.balloons.find((x) => x.roomGreen);
      if (g && !g.parked && g.restY == null) this.roomPark(g); // park in place; settle only after HOORAY (a real hit), never on an untouched green
      if (this.balloons.some((x) => x.jumpBalloon)) { // 5.7.9: board 2 already gave the blue at its start
        this.boardStep = 2; this.syncAlias(); this.applyUi(); return;
      }
    } else if (this.playerBoard4()) { // 5.7: the green is gone, the moving blue is released at its spawn
      for (const g of this.balloons.filter((x) => x.board4 === 'green')) this.removeBalloonSprite(g);
      this.balloons = this.balloons.filter((x) => x.board4 !== 'green');
    } else if (this.playerScripted()) {
      // Don 4:34 PM: a balloon leaves only on the floor, and a fail happens only at 0 balloons.
      // When the blue takes over on boards 1-3, the green is removed so a missed blue is a real empty-board fail.
      for (const b of [...this.balloons]) this.removeBalloonSprite(b);
      this.balloons = [];
    }
    const b = this.spawnJumpBalloon(this.playerBoard4() && !this.roomOn() ? BOARD4_BLUE_SPAWN_X : null);
    this.boardStep = 2;
    this.syncAlias();
    this.applyUi();
    Rec.event(this.time.now, 'boardStep', { step: 2, color: 'blue', x: Math.round(b.spawnX), y: Math.round(b.spawnY) });
  }

  ensureSecondColor() {
    if (this.board1Clean()) return; // 5.3: no purple Heavy balloon on board 1
    if (this.balloons.some((b) => b.kind.id === 'purple' || b.breakColor)) return;
    const cap = Math.min(getSettings().maxBalloons || MAX_BALLOONS, MAX_BALLOONS);
    if (this.balloons.length >= cap) return;
    const gx = this.guy?.body?.center?.x ?? BALLOON_START.x;
    const x = clamp(gx - 200, WALL + 80, WORLD_W - WALL - 80);
    const b = this.makeOneBalloon(KIND_BY_ID.purple, x, BALLOON_START.y);
    b.breakColor = true;
    this.balloons.push(b);
    this.syncAlias();
    Rec.event(this.time.now, 'secondColor', { color: 'purple', x: Math.round(x), id: b.id });
    return b;
  }

  applyLevelBreakAdds() {
    if (!featureOn('levelBreaksOn', getSettings()) || this.playerScripted()) return;
    const adds = accumulatedAdds(this.levelNum());
    if (adds.has('jumpBalloon') && !this.balloons.some((b) => b.jumpBalloon)) this.spawnJumpBalloon();
    if (adds.has('secondColor')) this.ensureSecondColor();
    this.syncAlias();
    this.applyUi();
  }

  // 5.3: board 1 extras (wall gems, placed Lightning, random power-up drops, the
  // purple second color) exist only in admin view with the admin toggle on.
  // Players never see them on board 1. Other boards are unchanged.
  board1ExtrasOn(s = getSettings()) { return isAdminView() && !!s.board1Extras; }
  // 5.4: the 1-2 board flow is always on for players on board 1, whatever an old admin save says.
  boardOnEff(s = getSettings()) { return !!s.boardOn || this.playerScripted(); }
  // 5.6: and player board 3.
  // 5.5: also true for player board 2 (same stripped treatment: no extras, walls solid, time limit, no ground loss).
  board1Clean(s = getSettings()) { return (this.levelNum() === 1 && !this.board1ExtrasOn(s)) || this.playerBoard2() || this.playerBoard3() || this.playerBoard4() || this.ch1Late(); }
  // 5.3: board 1 movement is walk only (admin view can switch it off to test).
  // 5.5: hop is locked on board 1, and on player board 2 until Jump is unlocked (fifth green hit). Run, sprint and dive stay locked on board 2.
  // 5.6: board 3 starts walk-only too (Jump carries in, so hop is open there); the fifth green hit unlocks plain Run.
  hopLocked(s = getSettings()) { return this.walkOnly(s) && !((this.playerBoard2() && hasJump()) || this.playerBoard3()); }
  // 5.6: Run on board 3 is plain run only. Sprint (hold to dash) and the sprint dive stay locked there; they get their own gate later.
  // 5.7.4: board 11 earns Dive (the fifth green hit saves it); sprint and the auto dive open there and stay locked on boards 3-10.
  sprintLocked() { if (this.ch1Late() && this.levelNum() >= 11 && hasDive()) return false; return this.playerBoard3() || this.playerBoard4() || this.ch1Late(); } // 5.8: sprint and dive stay locked on boards 5-8 // 5.7: and board 4
  // 5.6: a hop's sideways speed is capped: board 2 at its own hop speed, board 3 before Run at the walk speed, so hop chains and mid-air nudges cannot out-walk the time limit.
  hopSpeedCap(s = getSettings()) {
    if (this.playerBoard3() && !hasRun()) return s.runSpeed * (s.walkMul || 0.45);
    if (this.playerBoard2()) return this.naturalHopVx(s); // board 2 keeps its hop (130 px per hop); a mid-air nudge cannot add to it
    return Infinity;
  }
  naturalHopVx(s = getSettings()) { const G = GUY.gravity, h = Math.max(HOP.minHeight, DEFAULTS.hopHeight), flight = (2 * Math.sqrt(2 * G * h)) / G; return s.hopDistance / flight; }
  capHopVx(s = getSettings()) { const c = this.hopSpeedCap(s); if (Number.isFinite(c)) this.hopVx = clamp(this.hopVx, -c, c); }
  // 5.6: how far the hidden walls sit outside the stock 4-screen world on each side (player view only).
  worldExt() { return this.playerBoard3() ? BOARD3_WORLD_EXT : (this.playerBoard2() ? BOARD2_WORLD_EXT : 0); }
  // 5.6 bounds rule. Fastest speed the guy can have sideways right now (walk, or plain run once unlocked on board 3; hops are capped to the walk until then).
  boundsSpeed(s = getSettings()) { const z = this.boundsZone(s); return z ? z.speedMax : s.runSpeed * (s.walkMul || 0.45); }
  // Guy's hidden limits (guy centre x): the invisible stop that keeps the walls off screen.
  guyLimits() {
    if (this.ch1Late()) return this.ch1GuyLimits(); // 5.8: boards 5-8: zone + hand reach
    if (this.roomOn()) return this.roomGuyLimits(); // 5.7.6: left wall to the section's hard stop
    if (this.playerBoard4()) return { lo: BOARD4_BAND.lo, hi: BOARD4_BAND.hi }; // 5.7: board 4's reachable area = the balloon zone + hand reach
    return { lo: (this.playLeft ?? 0) + BOARD1_VIEW_MARGIN, hi: (this.playRight ?? WORLD_W) - BOARD1_VIEW_MARGIN };
  }
  // Balloon safe zone (player boards 1-3): sized from fastest speed x the 2.5 s figure + hand reach + margin, so a
  // balloon at the zone edge still leaves the guy short of his hidden limits. The figure only sizes the zone; it does
  // not pop balloons (Don 4:34 PM). Null when the figure is off (admin) or in admin view. Board 4 uses a fixed chase zone.
  boundsZone(s = getSettings()) {
    if (this.ch1Late()) return this.ch1BoundsZone(s); // 5.8: boards 5-8 have their own zone
    if (!this.playerScripted() || this.roomOn()) return null; // 5.7.6: room balloons only move up and down; the hard stop bounds Max
    if (this.playerBoard4()) return { lo: BOARD4_ZONE.lo, hi: BOARD4_ZONE.hi, reach: BOARD4_BAND.hi - BOARD4_ZONE.hi, speedMax: s.runSpeed, limit: this.limitSecs(s) }; // 5.7: fixed chase zone, balloons are the primary range gate
    const lim = this.limitSecs(s);
    if (!(lim > 0)) return null;
    const walk = s.runSpeed * (s.walkMul || 0.45);
    const speedMax = this.playerBoard3() ? s.runSpeed : (this.playerBoard2() ? Math.max(walk, this.naturalHopVx(s)) : walk); // board 3 zone is sized for Run, so it holds before and after the unlock
    const reach = speedMax * lim + BOUNDS_HAND_REACH + BOUNDS_MARGIN;
    const g = this.guyLimits();
    let lo = g.lo + reach, hi = g.hi - reach;
    if (lo > hi) { lo = hi = (g.lo + g.hi) / 2; }
    return { lo, hi, reach, speedMax, limit: lim };
  }
  // Keep every balloon inside the zone (a hit's sideways kick or a drift can never walk it, and the guy after it, toward a wall).
  clampBalloonsToZone(s) {
    const z = this.boundsZone(s);
    for (const b of this.balloons) {
      if (z) {
        const x = b.body.center.x;
        const baseR = s.balloonRadius || 36;
        const extra = Math.max(0, (b.r || baseR) - baseR); // bigger early balloons: keep center+radius inside the same zone edge
        const lo = z.lo + extra, hi = z.hi - extra;
        if (x < lo) { b.body.x += lo - x; b.body.velocity.x = Math.max(0, b.body.velocity.x); }
        else if (x > hi) { b.body.x += hi - x; b.body.velocity.x = Math.min(0, b.body.velocity.x); }
      }
    }
  }
  // Board 3 Run gate without popping the blue mid-air: if Run is still locked, Max cannot walk or hop farther
  // toward the blue than a walk covers in the 2.5 s figure (315 px). That stays short of the 500 px spawn.
  // Once Run is unlocked, this extra stop is off and his normal hidden limits apply.
  board3WalkStop(s = getSettings()) {
    if (!this.playerBoard3() || hasRun() || this.board3Origin == null || !this.balloons.some((b) => b.jumpBalloon)) return null;
    const lim = this.limitSecs(s) || 2.5;
    const travel = s.runSpeed * (s.walkMul || 0.45) * lim;
    const o = this.board3Origin, dir = this.board3BlueDir || 1, gl = this.guyLimits();
    if (dir > 0) return { lo: gl.lo, hi: Math.min(gl.hi, o + travel) };
    return { lo: Math.max(gl.lo, o - travel), hi: gl.hi };
  }
  effectiveGuyLimits(s = getSettings()) {
    const gl = this.guyLimits(), w = this.board3WalkStop(s);
    if (!w) return gl;
    return { lo: Math.max(gl.lo, w.lo), hi: Math.min(gl.hi, w.hi) };
  }
  greenHitsNeeded(s = getSettings()) { if (this.ch1Late()) return this.ch1GreenHits(s); if (this.playerBoard4()) return this.b4(s).greenHits; return this.playerBoard3() ? clamp(Math.round(Number(s.board3GreenHits)) || 5, 1, 10) : 5; }
  walkOnly(s = getSettings()) { return (this.levelNum() === 1 && (!isAdminView() || !!s.board1WalkOnly)) || this.playerBoard2() || (this.playerBoard3() && !hasRun()); }
  // Player view on board 1: the world has no visible end.
  wallsHidden(s = getSettings()) { return this.playerScripted(); }

  // 5.3 proof numbers for the infinite board 1 (px, s). The guy walks at
  // runSpeed x walkMul. One green balloon can stay up either untouched (drift to
  // the floor) or, after a hit, for its rise and fall back down. The wall comes on
  // screen once the camera's edge passes it, long before he could touch it.
  board1WallProof(s = getSettings()) {
    const walk = s.runSpeed * (s.walkMul || 0.45);
    const startX = BALLOON_START.x;
    const toWallContact = (startX - WALL - GUY.width / 2) / walk;
    // Worst case on screen: walking left from the start spot, or right from the far side of the green's reach (where he is for the blue step).
    const leftVis = startX - (WALL + WIDTH / 2);
    const rightVis = (WORLD_W - WALL - WIDTH / 2) - (startX + BOARD1_SPAWN_DX + GUY.width / 2 + 32);
    const toWallOnScreen = Math.min(leftVis, rightVis) / walk;
    const kind = KIND_BY_ID.green;
    const ph = physicsFor(s, kind);
    const r = s.balloonRadius;
    const floorC = FLOOR_Y - 0.5 - r;
    const mul = this.board1GravityMul(s);
    const cap = ph.vmax * mul;
    const dv = clamp(Number(s.spawnDriftPct), 0, 100) / 100 * cap;
    const drift = dv > 1e-6 ? (floorC - BOARD1_SPAWN_Y) / dv : Infinity;
    // After a hit: worst case = hit as high as his hands reach, then no second hit.
    const hitY = FLOOR_Y - GUY.height - 14 - GUY.handRadius - r;
    const rise = Math.min(ph.H, Math.max(1, Math.min(s.board1LaunchH ?? 90, BALLOON_FEEL.launchCap)));
    const g = ph.g * mul;
    let y = hitY, v = -Math.sqrt(2 * g * rise), t = 0;
    const peak = hitY - rise;
    let rising = true;
    while (y < floorC && t < 30) {
      const dt = 1 / 240;
      v = Math.min(cap, v + g * dt);
      y += v * dt; t += dt;
      if (rising && (y <= peak || v >= 0)) { rising = false; v = Math.max(0, v); }
    }
    const afterHit = t;
    const blue = KIND_BY_ID.blue;
    const bdv = clamp(Number(s.spawnDriftPct), 0, 100) / 100 * physicsFor(s, blue).vmax * mul;
    const blueDrift = bdv > 1e-6 ? (floorC - BOARD1_BLUE_Y) / bdv : Infinity;
    const naturalStayUp = Math.max(drift, afterHit, blueDrift);
    const limitSecs = Math.max(0, Number(s.board1LimitSecs) || 0);
    const stayUp = limitSecs > 0 ? Math.min(naturalStayUp, limitSecs) : naturalStayUp; // 5.4: the time limit caps it
    return {
      walkSpeed: walk, startX, toWallContact, toWallOnScreen,
      driftSecs: drift, blueDriftSecs: blueDrift, afterHitSecs: afterHit, naturalStayUpSecs: naturalStayUp, limitSecs, maxSafeLimitSecs: toWallOnScreen, stayUpSecs: stayUp,
      farthestWalkPx: stayUp * walk, nearestWallVisibleAtPx: Math.min(leftVis, rightVis),
      marginPx: Math.min(leftVis, rightVis) - stayUp * walk, ok: stayUp < toWallOnScreen,
    };
  }

  wallGemsOn(s = getSettings()) { return !!s.wallGems && !this.board1Clean(s) && !this.playerScripted(); }

  doorsAllowed(s = getSettings()) {
    if (!s.wallBreakOn) return false;
    if (this.board1Clean(s)) return false; // board 1 walls stay solid; the pass is five green hits
    if (featureOn('levelBreaksOn', s) && !accumulatedAdds(this.levelNum()).has('firstDoor')) return false;
    return true;
  }

  showHooray() {
    if (this.boardStep !== 1) return;
    this.boardStep = 'hooray';
    this.hoorayUntil = this.time.now + 1800;
    if (this.roomOn()) this.roomPark(this.balloons.find((x) => x.roomGreen), true); // 5.7.6: the green settles where it was hit
    // 5.5: on player board 2 the fifth green hit unlocks Jump for good, with a short item flash.
    const jump = this.playerBoard2() && !hasJump();
    if (jump) { markJump(); this.jumpGotAt = this.time.now; }
    // 5.6: on player board 3 the green's last hit unlocks Run for good (plain run only), with a RUN! flash, and refills energy so the run is not slowed.
    const run = this.playerBoard3() && !hasRun();
    if (run) { markRun(); this.runGotAt = this.time.now; this.resetMoveEnergy(); this.applyUi(); }
    const ab = this.ch1Unlock(); // 5.8+: Push / Steer / Ball on boards 5-7
    if (ab) { this.abilityGotAt = this.time.now; this.resetMoveEnergy(); this.applyUi(); }
    if (!this.hoorayText) {
      this.hoorayText = this.add.text(WIDTH / 2, 200, 'HOORAY!', { fontFamily: 'system-ui, sans-serif', fontStyle: '700', fontSize: '36px', color: '#c9a227', stroke: '#0f1210', strokeThickness: 6 })
        .setOrigin(0.5).setDepth(28).setScrollFactor(0);
    }
    this.hoorayText.setText(ab ? ab.word : (jump ? 'JUMP!' : (run ? 'RUN!' : 'HOORAY!'))).setVisible(true);
    if (jump || run || ab) this.playJumpFlash(ab ? ab.sub : (run ? 'HOLD A FINGER TO RUN' : 'TAP TO HOP')); else this.hideJumpFlash();
    this.physics.pause();
    Rec.event(this.time.now, jump ? 'jumpUnlocked' : (run ? 'runUnlocked' : 'hooray'), { step: 1, hits: this.stepHits });
  }

  // Metroid-style item flash: a white screen flash that fades, the word pops in, and the new control is named.
  playJumpFlash(sub = 'TAP TO HOP') {
    if (!this.jumpFlashRect) {
      this.jumpFlashRect = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0xffffff, 0).setScrollFactor(0).setDepth(27);
      this.jumpSubText = this.add.text(WIDTH / 2, 246, 'TAP TO HOP', { fontFamily: 'system-ui, sans-serif', fontStyle: '700', fontSize: '18px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 4 })
        .setOrigin(0.5).setDepth(28).setScrollFactor(0);
    }
    this.jumpFlashRect.setAlpha(0.9).setVisible(true);
    this.tweens.add({ targets: this.jumpFlashRect, alpha: 0, duration: 700, ease: 'Quad.easeOut' });
    this.hoorayText.setScale(0.4);
    this.tweens.add({ targets: this.hoorayText, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.jumpSubText.setText(sub).setVisible(true);
    if (getSettings().sound) playChime();
  }
  hideJumpFlash() {
    if (this.jumpFlashRect) { this.tweens.killTweensOf(this.jumpFlashRect); this.jumpFlashRect.setAlpha(0).setVisible(false); }
    if (this.jumpSubText) this.jumpSubText.setVisible(false);
    if (this.hoorayText) { this.tweens.killTweensOf(this.hoorayText); this.hoorayText.setScale(1); }
  }

  endHooray() {
    this.hoorayUntil = 0;
    this.hideJumpFlash();
    this.applyUi();
    if (this.hoorayText) this.hoorayText.setVisible(false);
    if (this.winOpen) return;
    this.physics.resume();
    // 5.7.9: in the room, five green hits finish board 1 (HOORAY already shown). No blue on board 1; board 2 is next.
    if (this.roomOn() && this.roomSection() === 1) { this.roomNext(this.time.now); return; }
    // 5.2: both the default board and the level-breaks L1 path move to the
    // pinned blue jump balloon after five green hits (board 1.2).
    this.startBoardStep2();
    if (this.playerBoard3() && !this.over) this.startPeek();
  }

  // 5.6 board 3: the blue appears farther than the screen shows, so the camera glides to it, holds, and comes back (play is paused
  // meanwhile, so the blue's time limit has not started). The off-screen arrow keeps pointing at it afterwards.
  startPeek() {
    const b = this.balloons.find((x) => x.jumpBalloon);
    if (!b) return;
    const cam = this.cameras.main, t = this.time.now;
    this.physics.pause();
    this.steer.id = null; this.presses.clear();
    cam.stopFollow();
    cam.pan(b.body.center.x, HEIGHT / 2, PEEK_PAN_MS, 'Sine.easeInOut', true);
    this.peekStage = 1;
    this.peekAt = t + PEEK_PAN_MS + PEEK_HOLD_MS;
    Rec.event(t, 'peekBlue', { blueX: Math.round(b.body.center.x), guyX: Math.round(this.guy.body.center.x) });
  }
  stepPeek(time) {
    if (!this.peekStage || time < this.peekAt) return;
    const cam = this.cameras.main;
    if (this.peekStage === 1) {
      cam.pan(this.guy.body.center.x, HEIGHT / 2, PEEK_PAN_MS, 'Sine.easeInOut', true);
      this.peekStage = 2; this.peekAt = time + PEEK_PAN_MS + 40;
    } else {
      this.peekStage = 0;
      cam.startFollow(this.guy, false, 0.18, 0);
      if (!this.winOpen && !this.over && this.boardStep !== 'door') this.physics.resume();
    }
  }

  placeFarHelper() {
    this.syncHelpers();
    const h = (this.helpers || []).find((x) => x.kind.id === 'red');
    if (!h) return;
    const found = (this.foundHelpers || []).includes('red');
    const x = found ? BALLOON_START.x + 70 : WORLD_W - WALL - HELPER.width / 2 - 2;
    h.body.reset(x, FLOOR_Y - HELPER.height / 2);
    h.target = null;
  }

  findBoardHelper(side) {
    const s = getSettings();
    if (!s.boardOn || this.levelNum() < 2 || side !== 'right' || this.playerScripted()) return;
    if ((this.foundHelpers || []).includes('red')) return;
    this.foundHelpers = [...(this.foundHelpers || []), 'red'];
    saveProgress({ foundHelpers: this.foundHelpers, reached: Math.max(loadProgress().reached, 2) });
    const h = (this.helpers || []).find((x) => x.kind.id === 'red');
    if (h) h.swingAt = this.time.now;
    Rec.event(this.time.now, 'helperFound', { color: 'red', how: 'farWall' });
  }

  onBoardContinue(next) {
    if (this.playerScripted()) { this.applyUi(); return; } // 5.5: boards 1-2 are scripted; enterBoardFresh built them
    if (featureOn('levelBreaksOn', getSettings()) && !this.playerScripted()) {
      this.foundHelpers = loadProgress().foundHelpers || [];
      this.boardStep = 'free';
      this.placeFarHelper();
      this.applyLevelBreakAdds();
      this.applyUi();
      return;
    }
    if (!getSettings().boardOn) return;
    this.foundHelpers = loadProgress().foundHelpers || [];
    this.boardStep = 'free';
    this.placeFarHelper();
    this.applyUi();
  }

  // Keep the round's balloons when an admin slider changes, rebuilding bodies
  // (radius) or physics (fall/height) in place; count changes add/remove.
  refreshBalloons(rebuild, n = this.balloons.length) {
    const s = getSettings();
    n = clamp(Math.round(n), 1, MAX_BALLOONS);
    // Board 1 start is green-only; a start-count slider must not add others.
    if (this.boardStep === 1) n = Math.min(n, Math.max(1, this.balloons.length));
    const keep = this.balloons.slice(0, n).map((b) => ({ id: b.id, kind: b.kind, x: b.body.center.x, y: b.body.center.y, vx: b.body.velocity.x, vy: b.body.velocity.y, phys: b.phys, peakY: b.peakY, pinned: b.pinned, inert: b.inert, spawnX: b.spawnX, spawnY: b.spawnY, hits: b.hits, jumpBalloon: b.jumpBalloon, breakColor: b.breakColor, board1: b.board1, drifting: b.drifting, board4: b.board4, dir: b.dir, doorHits: b.doorHits }));
    if (rebuild || keep.length !== this.balloons.length) {
      this.destroyBalloons();
      for (const k of keep) {
        const nb = this.makeOneBalloon(k.kind, k.x, Math.min(k.y, FLOOR_Y - s.balloonRadius - 2), k.vx, k.vy, k.id, k.phys);
        nb.peakY = k.peakY; nb.pinned = k.pinned; nb.inert = k.inert;
        nb.spawnX = k.spawnX; nb.spawnY = k.spawnY; nb.hits = k.hits;
        nb.jumpBalloon = k.jumpBalloon; nb.breakColor = k.breakColor; nb.board1 = k.board1; nb.drifting = k.drifting; nb.board4 = k.board4; nb.dir = k.dir; nb.doorHits = k.doorHits; if (nb.board4) nb.body.setDragX(0);
        if (nb.pinned || nb.inert) { nb.body.setGravityY(0); nb.body.setVelocity(0, 0); }
        else if (nb.drifting) { nb.body.setGravityY(0); nb.body.setVelocity(0, this.driftSpeed(nb)); }
        this.balloons.push(nb);
      }
    } else {
      for (const b of this.balloons) {
        b.phys = spreadPhys(s, b.kind, b.phys);
        if (!b.pinned && !b.drifting) b.body.setGravityY(b.body.velocity.y < 0 ? b.phys.riseG : b.phys.g);
      }
    }
    while (this.balloons.length < n) this.addBalloon('admin');
    this.syncAlias();
  }

  // One more balloon (ramp or admin): a color not in play if possible, high
  // up, 250-450 px to one side of the guy so it is reachable.
  addBalloon(reason) {
    const s = getSettings();
    const used = new Set(this.balloons.map((b) => b.kind.id));
    const fixed = s.balloonKind !== 'random' && KIND_BY_ID[s.balloonKind];
    const fresh = BALLOON_KINDS.filter((k) => !used.has(k.id));
    const pool = fresh.length ? fresh : BALLOON_KINDS;
    const kind = fixed || pool[Math.floor(Math.random() * pool.length)];
    const gx = this.guy.body.center.x;
    let side = Math.random() < 0.5 ? -1 : 1;
    let x = gx + side * (250 + Math.random() * 200);
    if (x < WALL + 60 || x > WORLD_W - WALL - 60) { side = -side; x = gx + side * (250 + Math.random() * 200); }
    x = clamp(x, WALL + 60, WORLD_W - WALL - 60);
    const b = this.makeOneBalloon(kind, x, 110);
    this.balloons.push(b);
    this.syncAlias();
    this.addedAt = this.time.now;
    Rec.event(this.time.now, 'balloonAdded', { reason, id: b.id, color: kind.id, balloonType: kind.label, x: Math.round(x), count: this.balloons.length }); // recorder hook
    this.applyUi();
    return b;
  }

  // Ramp: start with startBalloons, add one every rampEvery s up to maxBalloons.
  stepRamp(time, s) {
    if (featureOn('levelBreaksOn', s) || (this.boardOnEff(s) && (this.levelNum() <= 3 || this.playerBoard4() || this.ch1Late()))) { this.rampAt = time; return; }
    if (!s.rampOn || !this.balloons.length || this.balloons.length >= Math.min(s.maxBalloons, MAX_BALLOONS)) { this.rampAt = time; return; }
    if (time - this.rampAt >= s.rampEvery * 1000) { this.rampAt = time; this.addBalloon('ramp'); }
  }

  syncAlias() {
    const b = this.balloons[0];
    this.balloon = b ? b.obj : null; this.balloonR = b ? b.r : 0; this.phys = b ? b.phys : this.phys;
  }

  shownColor(b) { return getSettings().showColors ? b.kind.color : NEUTRAL_BALLOON; }

  // ---- Input ----
  // A quick tap (shorter than tapMs, moving less than tapPx) hops him in the
  // direction he is running (steering finger or keys), or, standing still, the
  // way he last faced (default right at round start); the screen half tapped
  // no longer picks the direction (Dec 1 10:20 AM ET). A
  // press that is held past tapMs, or drags past tapPx, becomes the steering
  // finger and he runs toward it. Steering starts only once a press is known
  // to be a hold/drag, so a tap never walks him first (e.g. off a crate top).
  bindInput() {
    this.input.on('pointerdown', (p) => {
      unlockAudio();
      if (this.over) {
        if (this.time.now - this.overAt > 450) this.restart();
        return;
      }
      this.presses.set(p.id, { x: p.x, y: p.y, lastX: p.x, t: this.time.now });
      this.ch1PointerDown(p); // 5.10: board 7+ swipe-down ball
    });
    this.input.on('pointermove', (p) => {
      this.ch1PointerMove(p); // 5.10: a quick swipe down curls him into the ball
      if (p.id === this.steer.id) { this.steer.sx = p.x; return; }
      const pr = this.presses.get(p.id);
      if (!pr) return;
      pr.lastX = p.x;
      if (Math.hypot(p.x - pr.x, p.y - pr.y) >= getSettings().tapPx) this.promotePress(p.id, 'drag');
    });
    const release = (p) => {
      const pr = this.presses.get(p.id);
      if (pr) {
        this.presses.delete(p.id);
        const ms = this.time.now - pr.t;
        const moved = Math.hypot(p.x - pr.x, p.y - pr.y);
        const s = getSettings();
        if (!this.over && ms < s.tapMs && moved < s.tapPx) {
          const half = pr.x < WIDTH / 2 ? -1 : 1;
          if (this.hopping && getSettings().airSteer > 0) { this.airNudge(half, { half: half < 0 ? 'left' : 'right' }); return; }
          const why = this.runDir ? 'running' : 'lastFacing';
          this.requestSideHop(this.runDir || this.lastFacing, { x: pr.x, y: pr.y, ms, moved, source: 'touch', why, half: pr.x < WIDTH / 2 ? 'left' : 'right' });
        }
        return;
      }
      if (p.id !== this.steer.id) return;
      Rec.input(this.time.now, 'steerUp', { source: 'touch' }); // recorder hook
      this.steer.id = null;
    };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);

    const kb = this.input.keyboard;
    if (kb) {
      this.keys = kb.addKeys('LEFT,RIGHT,A,D');
      kb.on('keydown', (e) => {
        if (['Space', 'Enter'].includes(e.code)) {
          unlockAudio();
          if (this.over && this.time.now - this.overAt > 450) this.restart();
        }
        if (['ArrowDown', 'KeyS'].includes(e.code) && !e.repeat) this.ch1RequestBall('key'); // 5.10: desktop ball
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code) && !e.repeat) Rec.input(this.time.now, 'key', { source: 'keyboard', key: e.code, down: true }); // recorder hook
      });
      kb.on('keyup', (e) => { // recorder hook
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) Rec.input(this.time.now, 'key', { source: 'keyboard', key: e.code, down: false });
      });
      kb.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    }
  }

  // Pin the guy's body inside his hidden limits (body x, center refreshed, sideways velocity and any hop carry stopped).
  holdGuyLimits() {
    if (!this.guy || !this.guy.body || !this.wallsHidden()) return;
    const gb = this.guy.body, gl = this.effectiveGuyLimits(), x = gb.x + gb.halfWidth;
    if (x < gl.lo) { gb.x += gl.lo - x; gb.updateCenter(); gb.velocity.x = 0; if (this.hopping) this.hopVx = 0; }
    else if (x > gl.hi) { gb.x += gl.hi - x; gb.updateCenter(); gb.velocity.x = 0; if (this.hopping) this.hopVx = 0; }
  }

  onGround() {
    const b = this.guy.body;
    return b.blocked.down || b.touching.down;
  }

  // A held/dragged press becomes the steering finger (first one wins).
  promotePress(id, why) {
    const pr = this.presses.get(id);
    if (!pr) return;
    this.presses.delete(id);
    if (this.steer.id !== null) return;
    this.steer.id = id; this.steer.sx = pr.lastX;
    Rec.input(this.time.now, 'steerDown', { source: 'touch', why, heldMs: Math.round(this.time.now - pr.t), x: Math.round(pr.lastX), y: Math.round(pr.y), worldX: Math.round(pr.lastX + this.cameras.main.scrollX) }); // recorder hook
  }

  // Presses held past tapMs turn into a run (called every frame).
  stepPresses(time) {
    const ms = getSettings().tapMs;
    for (const [id, pr] of [...this.presses]) if (time - pr.t >= ms) this.promotePress(id, 'hold');
  }

  // Side hop: dir -1 = left, +1 = right (running direction, else last facing). Only
  // from the ground or a crate top, never mid-air. The arc reaches hopHeight
  // and carries the full hopDistance sideways. Both arms go up for the hop;
  // a balloon it reaches is hit by the normal touch rule.
  requestSideHop(dir, info = {}) {
    const s = getSettings();
    const gb = this.guy.body;
    const grounded = this.onGround();
    const side = dir < 0 ? 'left' : 'right';
    Rec.input(this.time.now, 'hopTap', { source: info.source || 'touch', side, dir, why: info.why || 'debug', half: info.half || null, x: Math.round(info.x || 0), y: Math.round(info.y || 0), ms: Math.round(info.ms || 0), moved: Math.round(info.moved || 0), grounded, hopping: this.hopping }); // recorder hook
    if (this.hopLocked(s) || this.ch1NoHop(info) || !grounded || this.hopping || this.diving || this.isRecovering() || this.over) return false; // 5.3: no hop on board 1
    const G = GUY.gravity;
    const h = Math.max(HOP.minHeight, (this.playerBoard2() || this.playerBoard3() || this.ch1Late()) ? DEFAULTS.hopHeight : s.hopHeight); // 5.5: board 2 hop height is fixed, so the blue's hover height is tuned to it
    const vy = Math.sqrt(2 * G * h);
    const flight = (2 * vy) / G;
    // Standing still (|vx| <= 16, same 'not moving' line as energy): hop goes straight up.
    // A running tap keeps the existing side hop.
    const moving = Math.abs(gb.velocity.x) > 16;
    this.hopVx = moving ? dir * s.hopDistance / flight : 0;
    this.capHopVx(s);
    gb.setVelocity(this.hopVx, -vy);
    this.hopping = true;
    this.airSeg = null;
    this.hopAt = this.time.now;
    // One-time jump cost at takeoff (ground or crate top). Never blocks the hop; clamp at 0.
    if (s.energyOn) this.energy = Math.max(0, this.energy - Math.max(0, s.jumpCost ?? 8));
    Rec.event(this.time.now, 'hop', { side, dir, why: info.why || 'debug', up: !moving, guyX: Math.round(gb.center.x), guyFeet: Math.round(gb.bottom), cameraX: Math.round(this.cameras.main.scrollX), vx: Math.round(this.hopVx), vy: Math.round(-vy), height: h, distance: moving ? s.hopDistance : 0 }); // recorder hook
    return true;
  }

  // Mid-air steering while hopping: a held finger / key eases hopVx toward that side.
  stepAirSteer(time, s, delta, source) {
    if (this.diving) return;
    const k = clamp(s.airSteer, 0, 100) / 50;
    const dir = this.runDir; // steering finger or keys this frame (computed before the hop override)
    const why = source === 'keyboard' ? 'key' : 'hold';
    const seg = this.airSeg;
    if (seg && (seg.dir !== dir || seg.why !== why)) this.endAirSteer(time);
    if (!dir || k <= 0) return;
    if (!this.airSeg) this.airSeg = { dir, why, vxBefore: this.hopVx, at: time };
    const goal = dir * s.runSpeed * AIR.max * k;
    // Soft default (k < 1): the steer cap can be below hop vx. Holding the same
    // way must never slow the hop; only ease toward the cap when it's faster,
    // or when holding the opposite way.
    if (dir && Math.sign(this.hopVx || dir) === dir && Math.abs(this.hopVx) >= Math.abs(goal)) return;
    const step = AIR.accel * k * Math.min(50, delta) / 1000;
    this.hopVx = this.hopVx < goal ? Math.min(goal, this.hopVx + step) : Math.max(goal, this.hopVx - step);
    this.capHopVx(s);
  }

  endAirSteer(time) {
    const seg = this.airSeg;
    if (!seg) return;
    this.airSeg = null;
    Rec.event(time, 'airSteer', { why: seg.why, dir: seg.dir, vxBefore: Math.round(seg.vxBefore), vxAfter: Math.round(this.hopVx), ms: Math.round(time - seg.at), guyX: Math.round(this.guy.body.center.x) }); // recorder hook
  }

  // A quick tap while airborne from a hop: one-time nudge toward the screen half tapped.
  airNudge(dir, info = {}) {
    const s = getSettings();
    if (!this.hopping || this.diving || this.over || s.airSteer <= 0) return false;
    const before = this.hopVx;
    // Toward that side by AIR.nudge, never past +-runSpeed (an already faster vx that way is kept).
    this.hopVx = dir > 0 ? Math.max(before, Math.min(before + AIR.nudge, s.runSpeed)) : Math.min(before, Math.max(before - AIR.nudge, -s.runSpeed));
    this.capHopVx(s);
    this.guy.body.setVelocityX(this.hopVx);
    Rec.event(this.time.now, 'airSteer', { why: 'tap', dir, half: info.half || null, vxBefore: Math.round(before), vxAfter: Math.round(this.hopVx), guyX: Math.round(this.guy.body.center.x) }); // recorder hook
    return true;
  }

  steerTargetX() {
    if (this.steer.id === null) return null;
    return this.steer.sx + this.cameras.main.scrollX;
  }

  // Guy's run speed right now (power-ups / obstacles hook in here).
  guySpeed(s) {
    // 5.3: board 1 is walk only: always the walk speed, never run / boots / sprint.
    if (this.walkOnly(s)) return s.runSpeed * (s.walkMul || 0.45);
    const ch1Cap = this.ch1SpeedCap(s); // 5.8: pushing the block / rolling caps the speed
    if (Number.isFinite(ch1Cap)) return ch1Cap;
    let mul = (this.inPuddle ? OBSTACLE_KINDS.puddle.slow : 1) * (this.isActive('boots') ? POWERUPS.boots.speedMul : 1);
    if (s.energyOn && this.energy < 10) mul *= (s.walkMul || 0.45); // red / out of energy: slow to a walk, never stop, arms still work
    else if (this.sprinting && s.sprintOn) mul *= (s.sprintMul || 1.6);
    return s.runSpeed * mul;
  }

  resetMoveEnergy() {
    this.energy = 100;
    this.energyBand = 'green';
    this.sprinting = false;
    this.sprintDir = 0;
    this.runHoldAt = 0;
    this.runHoldDir = 0;
    this.diving = false;
    this.diveRecoverUntil = 0;
    this.mercyRolls = {};
    this.lastEnergyLog = 0;
  }

  isRecovering(time = this.time.now) { return time < (this.diveRecoverUntil || 0); }
  isRevealed(time = this.time.now) { return this.isFlashing(time) || !!getSettings().showHidden; }

  energyColor(s = getSettings()) {
    const min = s.sprintMin ?? 33;
    if (this.energy >= min) return 'green';
    if (this.energy >= 10) return 'yellow';
    return 'red';
  }

  logEnergy(time, why) {
    Rec.event(time, 'energy', { energy: Math.round(this.energy), band: this.energyColor(), why, sprinting: !!this.sprinting, diving: !!this.diving }); // recorder hook
    this.lastEnergyLog = time;
  }

  stepEnergy(time, s, delta, vx) {
    if (!s.energyOn) { this.energy = 100; this.energyBand = 'green'; this.energyWasFull = true; return; }
    const dt = Math.min(50, delta) / 1000;
    const moving = Math.abs(vx) > 16;
    const before = this.energy;
    if (this.diving) {
      // a dive already paid its burst
    } else if (this.hopping) {
      // Unsteered hop: no further drain (the jump cost is paid at takeoff).
      // Holding a mid-air steer adds airSteerDrain %/s on top, clamped at 0.
      if (this.runDir && (s.airSteerDrain || 0) > 0) {
        this.energy = Math.max(0, this.energy - s.airSteerDrain * dt);
      }
    } else if (!moving || this.isRecovering(time)) {
      this.energy = Math.min(100, this.energy + (s.energyRegen || 0) * dt);
    } else if (this.onGround()) {
      if (this.energy < 10) this.energy = Math.max(0, this.energy); // walking while red: no further drain, rest to recover
      else {
        const drain = this.sprinting ? (s.sprintDrain || 0)
          : (Math.abs(vx) < 0.7 * s.runSpeed ? (s.walkDrain || 0) : (s.runDrain || 0));
        this.energy = Math.max(0, this.energy - drain * dt);
      }
    }
    if (this.energy < 100) this.energyWasFull = false;
    if (featureOn('topBoardPuOn', s) && before < 100 && this.energy >= 100 && !this.energyWasFull) {
      this.energyWasFull = true;
      this.offerTopBoardPu(time, s);
    }
    const band = this.energyColor(s);
    if (band !== this.energyBand) { this.energyBand = band; this.logEnergy(time, 'band'); }
  }

  offerTopBoardPu(time, s) {
    const max = Math.max(0, Math.round(s.topBoardPuMax ?? 1));
    if (max <= 0 || (this.topBoardPuGiven || 0) >= max || this.over) return;
    const gx = this.guy.body.center.x;
    const lo = WALL + 30, hi = WORLD_W - WALL - 30;
    let x = clamp(gx + 120, lo, hi);
    if (Math.abs(x - gx) < 50) x = clamp(gx - 120, lo, hi);
    const pu = this.spawnPowerup(time, s, null, x, { placed: true, hidden: false, topBoard: true });
    if (!pu) return;
    this.topBoardPuGiven = (this.topBoardPuGiven || 0) + 1;
    Rec.event(time, 'topBoardPu', { id: pu.id, kind: pu.kind, x: Math.round(x), given: this.topBoardPuGiven, max });
  }

  endSprint(time, why) {
    if (!this.sprinting) return;
    this.sprinting = false;
    Rec.event(time, 'sprintEnd', { why, energy: Math.round(this.energy), dir: this.sprintDir }); // recorder hook
    this.sprintDir = 0;
  }

  stepSprint(time, s, dir) {
    if (!s.sprintOn || this.walkOnly(s) || this.sprintLocked() || this.diving || this.isRecovering(time)) {
      this.endSprint(time, 'off');
      this.runHoldAt = 0; this.runHoldDir = 0;
      return;
    }
    const minE = s.energyOn ? (s.sprintMin ?? 33) : 0;
    const canStart = this.energy >= minE;
    if (this.onGround() && dir && !this.hopping) {
      if (this.runHoldDir !== dir) { this.runHoldDir = dir; this.runHoldAt = time; }
      const held = time - (this.runHoldAt || time);
      if (canStart && held >= (s.sprintHold || 1) * 1000) {
        if (!this.sprinting) {
          this.sprinting = true;
          this.sprintDir = dir;
          Rec.event(time, 'sprintStart', { dir, energy: Math.round(this.energy), heldMs: Math.round(held) }); // recorder hook
        }
      }
    } else if (this.onGround() && !dir) {
      this.endSprint(time, 'stop');
      this.runHoldAt = 0; this.runHoldDir = 0;
    }
    // A sprint starts only at/above sprintMin, but it keeps going until energy
    // drops below the 10% walk line (or stop / turn / dive as before).
    if (this.sprinting && s.energyOn && this.energy < 10) this.endSprint(time, 'energy');
    if (this.sprinting && dir && this.sprintDir && dir !== this.sprintDir && this.onGround() && !this.hopping) {
      this.endSprint(time, 'turn');
      this.runHoldDir = dir; this.runHoldAt = time;
    }
  }

  maybeDive(time, s) {
    if (!s.diveOn || !this.sprinting || this.hopping || this.diving || this.isRecovering(time) || !this.onGround()) return;
    const gx = this.guy.body.center.x;
    const hopX = (s.hopDistance || 130) + GUY.width / 2 + GUY.handRadius + 8;
    const diveX = (s.diveDistance || 260) + GUY.width / 2 + GUY.handRadius + 8;
    const hopY = Math.max(HOP.minHeight, s.hopHeight || 80);
    const diveY = Math.max(hopY + 10, s.diveHeight || 140);
    const mercy = s.diveMercyPx || 0;
    const chance = s.diveMercyChance || 0;
    let best = null;
    for (const b of this.balloons) {
      if (b.body.velocity.y < 0) continue; // falling (or resting) balloons only
      const dx = b.body.center.x - gx;
      const adx = Math.abs(dx);
      const above = FLOOR_Y - b.body.center.y;
      const inHop = adx <= hopX && above <= hopY + b.r + 30;
      const inDive = adx <= diveX && above <= diveY + b.r + 30;
      const near = !inDive && adx <= diveX + mercy && above <= diveY + b.r + 30 + mercy;
      if (inHop) continue;
      let why = null;
      if (inDive) why = 'inReach';
      else if (near) {
        const key = String(b.id);
        if (this.mercyRolls[key] == null) this.mercyRolls[key] = Math.random() * 100 < chance;
        if (this.mercyRolls[key]) why = 'mercy';
      }
      if (why && (!best || adx < best.adx)) best = { b, dir: dx < 0 ? -1 : 1, why, adx };
    }
    if (best) this.requestDive(best.dir, best.why, best.b);
  }

  requestDive(dir, why, balloon) {
    const s = getSettings();
    const time = this.time.now;
    const gb = this.guy.body;
    if (this.walkOnly(s) || this.sprintLocked() || !this.onGround() || this.hopping || this.over) return false;
    const G = GUY.gravity;
    const h = Math.max((s.hopHeight || 80) + 10, s.diveHeight || 140);
    const dist = Math.max((s.hopDistance || 130) + 10, s.diveDistance || 260);
    const vy = Math.sqrt(2 * G * h);
    const flight = (2 * vy) / G;
    this.hopVx = dir * dist / flight;
    gb.setVelocity(this.hopVx, -vy);
    this.hopping = true;
    this.diving = true;
    this.airSeg = null;
    this.hopAt = time;
    const cost = (s.diveCostSec || 2) * (s.sprintDrain || 16);
    if (s.energyOn) { this.energy = Math.max(0, this.energy - cost); this.logEnergy(time, 'dive'); }
    this.endSprint(time, 'dive');
    Rec.event(time, 'dive', { why, dir, balloonId: balloon && balloon.id, color: balloon && balloon.kind.id, energy: Math.round(this.energy), cost: Math.round(cost), height: h, distance: dist, guyX: Math.round(gb.center.x) }); // recorder hook
    return true;
  }


  // ---- Obstacles ----
  // Random layout per round: spread out, off the start spot, inside the walls.
  // 5.4: player view on board 1 has no obstacles, gems, wall gems or helpers: they are never created at all.
  // 5.5: player view, boards 1 and 2: the stripped, scripted boards (green and blue only).
  // 5.6: board 3 is a stripped, scripted board too (green and blue only), so boards 1-3 are scripted in player view.
  // 5.7: board 4 (the chase) is a stripped, scripted board too: boards 1-4 are scripted in player view.
  playerScripted() { return (this.levelNum() <= 4 && !isAdminView()) || this.ch1Late(); } // 5.8: and player boards 5-8
  playerBoard1() { return this.levelNum() === 1 && !isAdminView(); }
  playerBoard2() { return this.levelNum() === 2 && !isAdminView(); }
  playerBoard3() { return this.levelNum() === 3 && !isAdminView(); }
  playerBoard4() { return this.levelNum() === 4 && !isAdminView(); }

  // 5.7.2: early-game ease on player board 1, and again at the start of board 2.
  // Size, spawn height and fall/drift speed start boosted/slower and ease to the 5.7.1 values.
  earlyOn() { return this.playerBoard1() || this.playerBoard2(); }
  armEarlyEase() { this.earlyAt = this.earlyOn() ? this.time.now : null; this.earlyHold = this.earlyOn() && this.playerScripted(); }
  earlyProgress() {
    if (!this.earlyOn() || this.earlyAt == null) return 1;
    if (this.earlyHold) return 0; // locked until the first touch: the slowdown starts when the balloon starts to fall
    const hits = Math.max(0, this.hits || 0);
    const secs = Math.max(0, (this.time.now - this.earlyAt) / 1000);
    return clamp(Math.max(hits / EARLY.hits, secs / EARLY.secs), 0, 1);
  }
  earlySizeMul() { return this.earlyOn() ? EARLY.size + (1 - EARLY.size) * this.earlyProgress() : 1; }
  earlySpeedMul() { return this.earlyOn() ? EARLY.speed + (1 - EARLY.speed) * this.earlyProgress() : 1; }
  earlyLift() { return this.earlyOn() ? EARLY.lift * (1 - this.earlyProgress()) : 0; }
  earlySpawnY(base) {
    const r = this.earlyRadius();
    // Keep the top of the balloon on screen (below the canvas top, with a small margin).
    return Math.max(r + 8, base - this.earlyLift());
  }
  earlyRadius(s = getSettings()) { return (s.balloonRadius || 36) * this.earlySizeMul(); }
  applyEarlyBalloonSize(s = getSettings()) {
    if (!this.balloons || !this.balloons.length) return;
    const r = this.earlyOn() ? this.earlyRadius(s) : (s.balloonRadius || 36);
    for (const b of this.balloons) {
      if (!b.body) continue;
      if (Math.abs((b.r || 0) - r) < 0.05) { b.r = r; continue; }
      const cx = b.body.center.x, cy = b.body.center.y;
      const vx = b.body.velocity.x, vy = b.body.velocity.y;
      b.r = r;
      if (b.obj && b.obj.setRadius) b.obj.setRadius(r);
      b.body.setCircle(r);
      b.body.position.x = cx - b.body.halfWidth;
      b.body.position.y = cy - b.body.halfHeight;
      b.body.velocity.set(vx, vy);
    }
  }

  clearObstacles() {
    if (this.obsCollider) { this.obsCollider.destroy(); this.obsCollider = null; }
    if (this.obsGroup) { this.obsGroup.clear(true, true); this.obsGroup.destroy(); this.obsGroup = null; }
    if (this.obsGfx) { this.obsGfx.destroy(); this.obsGfx = null; }
  }
  ensureObstacles() {
    if (this.obsGroup) return;
    this.obsGroup = this.physics.add.staticGroup();
    this.obsGfx = this.add.graphics().setDepth(3);
    this.obsCollider = this.physics.add.collider(this.guy, this.obsGroup, (guy, rect) => this.onObstacleTouch(rect));
  }

  // Helpers (admin tool, plus the board-2 red helper). Created on demand, destroyed on player board 1.
  syncHelpers() {
    const want = !this.playerScripted();
    if (!want) {
      if (this.helpers && this.helpers.length) { for (const h of this.helpers) h.obj.destroy(); this.helpers = []; }
      return;
    }
    if (this.helpers && this.helpers.length) return;
    this.helpers = BALLOON_KINDS.map((kind, i) => {
      const obj = this.add.rectangle(BALLOON_START.x + HELPER_START[i % HELPER_START.length], FLOOR_Y - HELPER.height / 2, HELPER.width, HELPER.height, 0x000000, 0);
      this.physics.add.existing(obj);
      obj.body.setCollideWorldBounds(true).setBounce(0, 0).setGravityY(GUY.gravity);
      return { kind, index: i, obj, body: obj.body, phase: 0, swingAt: -1e9, target: null, active: false, drawX: obj.body.center.x, last: '' };
    });
  }

  layoutObstacles(avoidX = BALLOON_START.x) {
    const s = getSettings();
    this.clearObstacles();
    this.obsList = [];
    this.inPuddle = null;
    const kinds = ['crate', 'wall', 'puddle'];
    const n = (this.lv().obstacles && !this.playerScripted()) ? clamp(Math.round(s.obstacleCount), 0, 10) : 0; // level toggle: obstacles off = none (hop still works)
    if (n > 0) this.ensureObstacles();
    const gap = clamp((WORLD_W - 2 * WALL - 180 - 260) / Math.max(1, n) - 75, 30, 150); // tighter when there are many
    for (let i = 0; i < n; i += 1) {
      const kind = kinds[i % kinds.length];
      const k = OBSTACLE_KINDS[kind];
      let x = null;
      for (let tries = 0; tries < 400 && x === null; tries += 1) {
        const c = WALL + 90 + Math.random() * (WORLD_W - 2 * WALL - 180);
        if (Math.abs(c - avoidX) < 130) continue;
        if (this.obsList.some((o) => Math.abs(o.x - c) < (o.w + k.w) / 2 + gap)) continue;
        x = c;
      }
      if (x === null) continue;
      this.obsSeq += 1;
      const o = { id: this.obsSeq, kind, x, w: k.w, h: k.h, solid: !!k.solid };
      if (o.solid) {
        const rect = this.add.rectangle(x, FLOOR_Y - k.h / 2, k.w, k.h, 0x000000, 0);
        this.obsGroup.add(rect);
        rect.setData('obs', o);
        o.rect = rect;
      }
      this.obsList.push(o);
    }
    if (this.obsGroup) this.obsGroup.refresh();
    this.drawObstacles();
    // Gems that now sit on an obstacle move elsewhere.
    for (const g of this.gems) if (this.blockedSpot(g.x)) g.x = this.pickGemX(s);
    Rec.event(this.time.now, 'obstacles', { list: this.obsList.map((o) => ({ id: o.id, kind: o.kind, x: Math.round(o.x), w: o.w, h: o.h })) }); // recorder hook
  }

  // Is x on (or right next to) an obstacle? Gems and pickups stay off them.
  blockedSpot(x) { return this.obsList.some((o) => Math.abs(o.x - x) < o.w / 2 + 24); }

  drawObstacles() {
    const g = this.obsGfx;
    if (!g) return;
    g.clear();
    for (const o of this.obsList) {
      const k = OBSTACLE_KINDS[o.kind];
      const left = o.x - o.w / 2, top = FLOOR_Y - o.h;
      if (o.kind === 'puddle') {
        g.fillStyle(k.color, 0.55).fillEllipse(o.x, FLOOR_Y - 2, o.w, 10);
        g.lineStyle(1.5, k.edge, 0.7).strokeEllipse(o.x, FLOOR_Y - 2, o.w, 10);
      } else if (o.kind === 'crate') {
        g.fillStyle(k.color, 1).fillRect(left, top, o.w, o.h);
        g.lineStyle(2, k.edge, 0.8).strokeRect(left + 1, top + 1, o.w - 2, o.h - 2);
        g.lineBetween(left + 3, top + 3, left + o.w - 3, top + o.h - 3);
        g.lineBetween(left + o.w - 3, top + 3, left + 3, top + o.h - 3);
      } else {
        g.fillStyle(k.color, 1).fillRect(left, top, o.w, o.h);
        g.lineStyle(1.5, k.edge, 0.5);
        for (let y = top + 13; y < FLOOR_Y; y += 13) g.lineBetween(left, y, left + o.w, y);
        g.strokeRect(left, top, o.w, o.h);
      }
    }
  }

  // Solid obstacle contact (bump into it or land on it): logged once per touch.
  onObstacleTouch(rect) {
    const o = rect.getData('obs');
    if (!o) return;
    const now = this.time.now;
    if (this.lastObs === o.id && now - this.lastObsAt < 400) { this.lastObsAt = now; return; }
    this.lastObs = o.id; this.lastObsAt = now;
    const gb = this.guy.body;
    Rec.event(now, 'obstacle', { id: o.id, kind: o.kind, x: Math.round(o.x), guyX: Math.round(gb.center.x), onTop: gb.touching.down, side: gb.touching.left ? 'left' : (gb.touching.right ? 'right' : null), hopping: this.hopping }); // recorder hook
  }

  // Puddle enter / leave (feet in it on the ground).
  stepPuddles(time) {
    const gb = this.guy.body;
    const p = gb.bottom >= FLOOR_Y - 1 ? this.obsList.find((o) => o.kind === 'puddle' && Math.abs(o.x - gb.center.x) < o.w / 2) : null;
    if ((p && p.id) !== (this.inPuddle && this.inPuddle.id)) {
      if (this.inPuddle) Rec.event(time, 'obstacle', { id: this.inPuddle.id, kind: 'puddle', exit: true, guyX: Math.round(gb.center.x) }); // recorder hook
      if (p) Rec.event(time, 'obstacle', { id: p.id, kind: 'puddle', enter: true, x: Math.round(p.x), guyX: Math.round(gb.center.x) }); // recorder hook
      this.inPuddle = p || null;
    }
  }

  // ---- Loop ----
  update(time, delta = 16.7) {
    this.debugFrames = (this.debugFrames || 0) + 1;
    if (this.boardStep === 'hooray' && this.hoorayUntil && time >= this.hoorayUntil) this.endHooray();
    if (this.peekStage) this.stepPeek(time);
    if (this.boardStep === 'door' && this.doorUntil && time >= this.doorUntil && !this.over) this.finishDoor();
    if (!this.over && !this.winOpen) {
      const s = getSettings();
      this.applyEarlyBalloonSize(s);
      this.roomStep(time, s); // 5.7.6: settled room balloons hold their spot
      // Terminal velocity per balloon: fall speed is capped; rising is not.
      for (const b of this.balloons) {
        if (b.pinned) { b.body.setGravityY(0); b.body.setVelocity(0, 0); }
        else if (b.drifting) {
          b.body.setGravityY(0);
          b.body.setVelocity(0, this.driftSpeed(b, s));
        } // 5.3: slow drift until touched
        else {
          const board1 = this.board1Flight(b);
          const fallMul = (board1 ? this.board1GravityMul(s) : 1) * this.earlySpeedMul() * (this.roomOn() ? (b.kind.id === 'green' ? roomGreenFall() : roomBlueFall()) : 1); // 5.7.9: green is slower again in the room
          if (b.body.velocity.y < 0) {
            b.body.setGravityY(b.phys.riseG || b.phys.g * fallMul);
            if (b.peakY != null && b.body.center.y <= b.peakY) { b.body.setVelocityY(0); b.body.setGravityY(b.phys.g * fallMul); b.peakY = null; if (b.reDrift) { b.reDrift = false; b.drifting = true; b.body.setGravityY(0); b.body.setVelocity(0, this.driftSpeed(b, s)); } }
          } else {
            b.body.setGravityY(b.phys.g * fallMul);
            if (b.body.velocity.y > this.fallCap(b) * fallMul) b.body.velocity.y = this.fallCap(b) * fallMul;
          }
        }
      }

      this.stepBoard4(time, delta, s);
      this.stepPresses(time);
      const recovering = this.isRecovering(time);
      const wish = (speed) => {
        let vx = 0, source = 'touch';
        const tx = this.steerTargetX();
        if (tx !== null) {
          let dx = tx - this.guy.body.center.x;
          // 5.3: no slowdown near a wall. At a world edge the camera stops following,
          // so the guy walks off-center toward the wall and the finger-distance speed
          // ramp (full speed only at fullSpeedPx from the finger) faded to a stop short
          // of the wall. While the camera is pinned at an edge and the finger is on the
          // wall side of screen center, measure from screen center instead: the same
          // speed he had just before the camera pinned, held right into the wall.
          const cam = this.cameras.main;
          const cx = cam.scrollX + WIDTH / 2;
          const pinnedRight = cam.scrollX >= (this.playRight ?? WORLD_W) - WIDTH - 0.5;
          const pinnedLeft = cam.scrollX <= (this.playLeft ?? 0) + 0.5;
          if (!this.steerFromGuy && ((pinnedRight && tx - cx > STEER_DEAD) || (pinnedLeft && cx - tx > STEER_DEAD))) dx = tx - cx; // 5.7.14: My Day's one fixed screen is pinned on both sides, so it steers from the guy (steerFromGuy)
          const adx = Math.abs(dx);
          if (adx > STEER_DEAD) {
            // Speed rises steadily from the 6 px deadzone to full speed at fullSpeedPx (default 150).
            const span = Math.max(1, (s.fullSpeedPx ?? 150) - STEER_DEAD);
            vx = Math.sign(dx) * speed * Math.min(1, (adx - STEER_DEAD) / span);
          }
        }
        if (this.keys) {
          const k = this.keys;
          const kAxis = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
          if (kAxis !== 0) { vx = kAxis * speed; source = 'keyboard'; }
        }
        if (recovering) vx = 0;
        return { vx, source };
      };
      let { vx, source } = wish(this.guySpeed(s));
      // Facing: running direction from the steering finger or keys; standing
      // still keeps the last nonzero one (a tap hops that way).
      this.runDir = Math.sign(vx);
      if (this.runDir && !this.hopping && !this.diving) this.lastFacing = this.runDir;
      if (this.hopping) {
        // In the air: keep the hop/dive sideways speed (re-applied, so brushing a
        // crate side doesn't kill it). Landed: back to running, or dive recovery.
        if (this.onGround() && this.time.now - this.hopAt > 80) {
          if (this.diving) {
            this.diveRecoverUntil = time + (s.diveRecover || 1) * 1000;
            Rec.event(time, 'diveLand', { energy: Math.round(this.energy), recover: s.diveRecover || 1, guyX: Math.round(this.guy.body.center.x) }); // recorder hook
          }
          this.hopping = false;
          this.diving = false;
          this.endAirSteer(time);
          ({ vx, source } = wish(this.guySpeed(s)));
          this.runDir = Math.sign(vx);
        } else { this.stepAirSteer(time, s, delta, source); vx = this.hopVx; }
      }
      if (!this.hopping && !recovering) {
        this.stepSprint(time, s, this.runDir);
        ({ vx, source } = wish(this.guySpeed(s)));
        this.runDir = Math.sign(vx);
        this.maybeDive(time, s);
        if (this.diving) vx = this.hopVx;
      }
      // 5.3: board 1 in player view never shows a side wall (see board1WallProof).
      if (this.wallsHidden(s)) {
        const gx0 = this.guy.body.center.x, gl = this.effectiveGuyLimits(s);
        if ((gx0 <= gl.lo && vx < 0) || (gx0 >= gl.hi && vx > 0)) { vx = 0; if (this.hopping) this.hopVx = 0; }
      }
      vx = this.ch1Step(time, s, delta, vx); // 5.8: push, safe-zone clamps and the hard stop on boards 5-8
      this.stepEnergy(time, s, delta, vx);
      this.guy.body.setVelocityX(vx);
      if (this.wallsHidden(s)) { // 5.6: hard stop: a mid-air nudge cannot creep him past the hidden limits
        this.holdGuyLimits();
      }
      this.stepPuddles(time);
      const dir = Math.sign(vx); // recorder hook: run direction changes
      if (dir !== this.recDir) { this.recDir = dir; Rec.input(time, 'direction', { source, dir }); }
      this.runPhase += (Math.abs(vx) / Math.max(1, s.runSpeed)) * 0.25;
      this.preStep(time, s);
      if (!this.ch1Ball()) for (const b of this.balloons) this.checkHit(time, s, b, this.guy.body, 'guy'); // 5.10: rolled up, his arms are tucked in
      this.checkGems(time, s);
      const b0 = this.balloons[0];
      if (b0) {
        const others = this.balloons.slice(1).map((b) => [b.id, Math.round(b.body.center.x), Math.round(b.body.center.y), Math.round(b.body.velocity.y)]);
        Rec.frame(time, this.game.loop.frame, b0.body, this.guy.body, this.cameras.main.scrollX, others); // recorder hook
      }
      this.clampBalloonsToZone(s); // 5.6: balloons never leave the safe zone
      this.stepBalloonLimits(delta, s);
      this.checkFloor();
    }
    this.trackGuy();
    this.draw();
  }

  // 5.7 standing rule: every frame, remember how close the guy's body came to each wall (inner face x = WALL and
  // WORLD_W - WALL) and the x range he covered. Read by the debug state in the playtests; no gameplay effect.
  trackGuy() {
    const gb = this.guy.body;
    const t = this.xTrack || (this.xTrack = { frames: 0, minX: 1e9, maxX: -1e9, leftGap: 1e9, rightGap: 1e9 });
    t.frames += 1;
    t.minX = Math.min(t.minX, gb.center.x); t.maxX = Math.max(t.maxX, gb.center.x);
    const wl = this.roomOn() ? (this.playLeft + WALL) : WALL, wr = this.roomOn() ? (this.playRight - WALL) : (WORLD_W - WALL); // 5.7.6: the room's own walls
    t.leftGap = Math.min(t.leftGap, gb.left - wl);
    t.rightGap = Math.min(t.rightGap, wr - gb.right);
  }

  // ---- 5.7 board 4: the chase ----
  // Admin sliders (board4*), clamped so the balloons stay inside BOARD4_ZONE whatever is saved.
  b4(s = getSettings()) {
    const walk = s.runSpeed * (s.walkMul || 0.45);
    const num = (v, d, lo, hi) => { const n = Number(v); return clamp(Number.isFinite(n) && n > 0 ? n : d, lo, hi); };
    return {
      greenSpeed: num(s.board4GreenDrift, walk * 0.5, 10, 140),
      blueSpeed: s.runSpeed * num(s.board4BlueMul, 1.15, 0.5, 1.6),
      blueRange: num(s.board4BlueRange, 400, 100, BOARD4_BLUE_RANGE_MAX),
      greenHits: Math.round(num(s.board4GreenHits, 5, 1, 10)),
    };
  }

  // 5.7.3: no sweeping, no dodging, no turning away from a still player. Board 4's balloons are locked at their spawn until
  // Max first touches them, then they fall and move from his hits only. This keeps the escape rule (too far or off screen
  // too long returns the balloon to its locked spawn, never despawns it) and the zone clamp.
  stepBoard4(time, delta, s) {
    if (this.b4TextUntil && time >= this.b4TextUntil) { this.b4TextUntil = 0; if (this.b4Text) this.b4Text.setVisible(false); }
    if (!this.playerBoard4() || this.roomOn() || this.over || this.winOpen) return; // 5.7.6: no escape or zone rule in the room
    const gx = this.guy.body.center.x;
    for (const b of [...this.balloons]) {
      if (b.board4 !== 'blue' || b.pinned) continue;
      const x = b.body.center.x;
      const cam = this.cameras.main;
      const off = x + b.r < cam.scrollX || x - b.r > cam.scrollX + WIDTH;
      b.offMs = off ? (b.offMs || 0) + Math.min(delta, 100) : 0;
      if (Math.abs(x - gx) > BOARD4_ESCAPE_DIST) this.board4Fail(b, 'far');
      else if (b.offMs > BOARD4_ESCAPE_OFFSCREEN_MS) this.board4Fail(b, 'offscreen');
    }
    for (const b of this.balloons) { // balloons are the primary range gate: never outside the zone
      if (!b.board4) continue;
      const x = b.body.center.x;
      if (x < BOARD4_ZONE.lo || x > BOARD4_ZONE.hi) { b.body.x += clamp(x, BOARD4_ZONE.lo, BOARD4_ZONE.hi) - x; b.dir = x < BOARD4_ZONE.lo ? 1 : -1; }
    }
    if (this.b4TextUntil && time >= this.b4TextUntil) { this.b4TextUntil = 0; if (this.b4Text) this.b4Text.setVisible(false); }
  }

  // The attempt failed (the green landed or its timer ran out). The count goes back to zero, no game over: the green
  // is relaunched and the guy goes back to the start spot with full energy, so a failure always ends the run
  // from wherever the last touch carried him (standing rule: the timer fails him, he never wanders on).
  board4Fail(b, why) {
    if (this.over || this.winOpen || !b || !b.board4) return;
    const st = this.b4s || (this.b4s = { attempts: 0, greenResets: 0, blueEscapes: 0, lastFail: null });
    st.attempts += 1; st.lastFail = { balloon: b.board4, why };
    if (b.board4 === 'green') {
      st.greenResets += 1;
      this.stepHits = 0;
      this.removeBalloonSprite(b);
      this.balloons = this.balloons.filter((x) => x !== b);
      this.balloons.push(this.spawnBoard1Green());
      this.showBoard4Text('MISSED');
    } else {
      // The blue got away (too far, off screen too long, or its time ran out): it floats back to its spawn and the hits reset.
      st.blueEscapes += 1;
      b.doorHits = 0; b.dir = 1; b.offMs = 0; b.timedOut = false;
      b.drifting = false; b.peakY = null; b.reDrift = false;
      b.body.reset(b.spawnX, b.spawnY);
      b.body.setGravityY(0); b.body.setVelocity(0, 0);
      this.lockBalloon(b); // back at its spawn, locked until Max touches it again
      this.refillLimit(b);
      this.showBoard4Text('IT GOT AWAY');
    }
    this.board4Retry();
    this.syncAlias();
    this.applyUi();
    Rec.event(this.time.now, 'board4Fail', { balloon: b.board4, why, attempts: st.attempts });
  }

  board4Retry() {
    this.guy.body.reset(BALLOON_START.x, FLOOR_Y - GUY.height / 2);
    // A retry that puts him back on the same spot must not open a fresh 1 s window for a camper.
    const gx = BALLOON_START.x;
    if (this.b4Camp && Math.abs(gx - this.b4Camp.x) <= BOARD4_CAMP_PX) this.b4Camp.x = gx;
    else this.b4Camp = { x: gx, at: this.time.now };
    this.resetMoveEnergy();
    this.hopping = false; this.hopVx = 0;
    this.steer.id = null; this.presses.clear();
    this.cameras.main.centerOn(BALLOON_START.x, HEIGHT / 2);
  }

  showBoard4Text(msg) {
    if (!this.b4Text) {
      this.b4Text = this.add.text(WIDTH / 2, 200, '', { fontFamily: 'system-ui, sans-serif', fontStyle: '700', fontSize: '30px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 6 })
        .setOrigin(0.5).setDepth(28).setScrollFactor(0);
    }
    this.b4Text.setText(msg).setVisible(true);
    this.b4TextUntil = this.time.now + 900;
  }

  // 5.4: board1LimitSecs still sizes the balloon safe zone and the board 3 walk-vs-Run reach
  // (fastest speed x the figure + hand reach). Don 4:34 PM: it no longer pops or removes a balloon.
  // A balloon leaves play only when it touches the floor. Game over or a failed try only when none remain
  // (board 4 floor contact is a failed try: green respawns, blue returns to spawn).
  limitSecs(s = getSettings()) { return this.board1Clean(s) ? clamp(Number(s.board1LimitSecs) || 0, 0, 10) : 0; }
  refillLimit(b, s = getSettings()) { const lim = this.limitSecs(s); b.limitMax = lim; b.limitLeft = lim > 0 ? lim : null; }
  stepBalloonLimits(delta, s) {
    // Do not tick a fail ring and never teleport, despawn, or fail a board 4 try mid-air.
    for (const b of this.balloons) { b.limitLeft = null; b.limitMax = 0; b.timedOut = false; }
  }

  // Runs every live frame before touches are checked.
  preStep(time, s) { this.stepRamp(time, s); this.stepPowerups(time, s); this.stepWallGems(time, s); this.stepHelper(time, s); }

  // Per-color helper settings (real type, even when colors are hidden).
  helperCfg(h, s) {
    const id = h.kind.id;
    const ability = clamp(Number(s[`helperAbility_${id}`]) || 0, 0, 100);
    // 5.4: in player view a helper (found, or switched on by an old admin save) acts only
    // from board 2 on, where placeFarHelper introduces it. Board 1 has no helpers. Admin view unchanged.
    const boardOne = this.playerScripted(); // 5.5: boards 1 and 2 have no helpers in player view
    const found = !boardOne && !!(s.boardOn && (this.foundHelpers || []).includes(id));
    return { on: !boardOne && (!!s[`helperOn_${id}`] || found), visible: !boardOne && (!!s[`helperVis_${id}`] || found), ability, mul: ability / 50, found };
  }
  helperAny(s) { return BALLOON_KINDS.some((k) => s[`helperOn_${k.id}`]); }

  // Auto helpers: each color's helper chases the soonest-landing balloon of ITS
  // color only and taps it up with the same touch rule. Active only while its
  // switch is on AND a balloon of its color is in play this round; otherwise it
  // stands still and isn't drawn. Ability scales run speed (runSpeed x mul) and
  // the rise of its touch (mul x the normal rise). No target: idles near the guy
  // at a per-color offset.
  stepHelper(time, s) {
    this.syncHelpers();
    const gx = this.guy.body.center.x;
    for (const h of this.helpers) {
      const hb = h.body;
      const c = this.helperCfg(h, s);
      const mine = this.balloons.filter((b) => b.kind.id === h.kind.id);
      h.active = c.on && mine.length > 0;
      if (!h.active || c.mul <= 0) { hb.setVelocityX(0); h.target = null; this.logHelper(time, h, c); continue; }
      let best = null;
      for (const b of mine) {
        const t = this.timeToGround(b);
        if (!best || t < best.t) best = { b, t };
      }
      h.target = best ? best.b.id : null;
      const speed = s.runSpeed * c.mul;
      const goal = best ? best.b.body.center.x : clamp(gx + HELPER_IDLE[h.index % HELPER_IDLE.length], WALL + HELPER.width, WORLD_W - WALL - HELPER.width);
      const dx = goal - hb.center.x;
      const vx = Math.abs(dx) > 4 ? Math.sign(dx) * Math.min(speed, Math.abs(dx) * 8) : 0;
      hb.setVelocityX(vx);
      h.phase += (Math.abs(vx) / Math.max(1, speed)) * 0.3;
      for (const b of mine) {
        if (this.checkHit(time, s, b, hb, 'helper', { h, ...c }) && c.visible) h.swingAt = time;
      }
      this.logHelper(time, h, c);
    }
  }

  helperInfo(h, s) {
    const c = this.helperCfg(h, s);
    return { color: h.kind.id, on: c.on, visible: c.visible, ability: c.ability, active: h.active, x: Math.round(h.body.center.x), vx: Math.round(h.body.velocity.x), drawX: Math.round(h.drawX), drawn: !!h.drawn, swingAt: h.swingAt, target: h.target };
  }

  // Recorder: one helperState event whenever a helper's on / visible / ability / active / target changes.
  logHelper(time, h, c) {
    const key = `${c.on}|${c.visible}|${c.ability}|${h.active}|${h.target}`;
    if (key === h.last) return;
    h.last = key;
    Rec.event(time, 'helperState', { color: h.kind.id, on: c.on, visible: c.visible, ability: c.ability, active: h.active, x: Math.round(h.body.center.x), target: h.target }); // recorder hook
  }

  fallCap(b) { return b.phys.vmax * (this.isActive('slowmo') ? POWERUPS.slowmo.fallMul : 1); }

  contactZones(body, scale = 1) {
    const top = body.y;
    const x = body.center.x;
    const h = body.height / GUY.height; // helper is smaller
    return [
      { x, y: top + GUY.headRadius * h, r: GUY.headRadius * h * scale, zone: 'head' },
      { x: x - 15 * h * scale, y: top - 14 * h, r: GUY.handRadius * h * scale, zone: 'leftHand' },
      { x: x + 15 * h * scale, y: top - 14 * h, r: GUY.handRadius * h * scale, zone: 'rightHand' },
    ];
  }

  handScale() { return this.isActive('hands') ? POWERUPS.hands.handMul : 1; }

  // ---- Power-ups ----
  isActive(kind) { return !!(this.active && this.active[kind] && this.active[kind] > this.time.now); }
  isFlashing(time = this.time.now) { return !!(this.flashUntil && time < this.flashUntil); }

  resetPowerups() {
    this.powerups = [];           // all ground pickups
    this.powerup = null;          // last timer / debug spawn (tests read this)
    this.active = {};             // kind -> until (ms, game clock)
    this.puSeq = this.puSeq || 0;
    this.nextPowerupAt = this.time.now + getSettings().powerupEvery * 1000;
    this.puFlash = null;
    this.flashAt = 0;
    this.flashUntil = 0;
    this.puOverlap = new Set();
    this.placeStartPowerups();
  }

  // Level 1: one visible lightning pickup and one hidden one, so the flash has something to reveal.
  placeStartPowerups() {
    const s = getSettings();
    if (this.levelNum() !== 1 || !s.lightningOn || this.board1Clean(s)) return; // 5.3: none on board 1 for players
    const time = this.time.now;
    this.spawnPowerup(time, s, 'flash', 1280, { placed: true, hidden: false });
    this.spawnPowerup(time, s, 'flash', 280, { placed: true, hidden: true });
    this.powerup = null; // placed pickups are not the timer/debug slot
  }

  spawnPowerup(time, s, kind = null, x = null, opts = {}) {
    if (this.board1Clean(s) && !opts.force) return null; // 5.3: no power-ups at all on board 1 (placed, random drop, top-of-board)
    const kinds = Object.keys(POWERUPS);
    const allowed = (k) => k && (k !== 'burst' || this.lv().gems) && (k !== 'flash' || s.lightningOn);
    // Lightning is placed once per round on level 1, never from the timer pool.
    if (!allowed(kind)) {
      const pool = kinds.filter((k) => allowed(k) && k !== 'flash');
      kind = pool[Math.floor(Math.random() * pool.length)];
    }
    if (!kind) return null;
    if (x === null) {
      const gx = this.guy.body.center.x;
      const lo = WALL + 30, hi = WORLD_W - WALL - 30;
      for (let tries = 0; tries < 80; tries += 1) {
        const c = gx + (Math.random() < 0.5 ? -1 : 1) * (POWERUP.near + Math.random() * (POWERUP.far - POWERUP.near));
        if (c < lo || c > hi || this.blockedSpot(c) || this.gems.some((g) => Math.abs(g.x - c) < 40) || (this.powerups || []).some((p) => Math.abs(p.x - c) < 40)) continue;
        x = c; break;
      }
      if (x === null) x = clamp(gx + 300, lo, hi);
    }
    this.puSeq += 1;
    const pu = { id: this.puSeq, kind, x, bornAt: time, placed: !!opts.placed, hidden: !!opts.hidden, state: opts.hidden ? 'hidden' : 'ready', revealedAt: 0 };
    this.powerups = this.powerups || [];
    this.powerups.push(pu);
    if (!pu.placed) this.powerup = pu;
    Rec.event(time, 'powerupSpawn', { id: pu.id, kind, x: Math.round(x), hidden: !!pu.hidden, placed: !!pu.placed }); // recorder hook
    return pu;
  }

  stepPowerups(time, s) {
    for (const k of Object.keys(this.active)) {
      if (this.active[k] && this.active[k] <= time) { delete this.active[k]; Rec.event(time, 'powerupEnd', { kind: k }); } // recorder hook
    }
    for (const pu of this.powerups || []) {
      if (pu.state === 'blink' && time - pu.revealedAt >= REVEAL_BLINK_MS) pu.state = 'ready';
    }
    this.powerups = (this.powerups || []).filter((pu) => {
      if (pu.placed) return true;
      if (time - pu.bornAt > POWERUP.groundSecs * 1000) {
        Rec.event(time, 'powerupExpire', { id: pu.id, kind: pu.kind }); // recorder hook
        if (this.powerup && this.powerup.id === pu.id) {
          this.powerup = null;
          this.nextPowerupAt = time + s.powerupEvery * 1000;
        }
        return false;
      }
      return true;
    });
    const gb = this.guy.body;
    const reach = GUY.width / 2 + POWERUP.radius;
    const overlapping = new Set();
    if (gb.bottom >= FLOOR_Y - 40) {
      for (const pu of [...this.powerups]) {
        if (Math.abs(pu.x - gb.center.x) <= reach) {
          overlapping.add(pu.id);
          // A new touch, not staying on it: the reveal contact must not also collect.
          // 5.1 auto-collect (admin): if he is still overlapping after the reveal, collect next frame.
          const wasOn = (this.puOverlap || new Set()).has(pu.id);
          if (!wasOn) this.touchPowerup(time, s, pu);
          else if (featureOn('puAutoCollect', s) && pu.state !== 'hidden') this.collectPowerup(time, s, pu);
        }
      }
    }
    this.puOverlap = overlapping;
    const hasTimer = this.powerups.some((p) => !p.placed);
    if (!hasTimer) {
      if (s.powerupEvery > 0 && time >= this.nextPowerupAt) this.spawnPowerup(time, s);
      else if (s.powerupEvery <= 0) this.nextPowerupAt = time;
    }
  }

  touchPowerup(time, s, pu) {
    if (pu.state === 'hidden') {
      pu.state = 'blink';
      pu.revealedAt = time;
      Rec.event(time, 'powerupReveal', { id: pu.id, kind: pu.kind, x: Math.round(pu.x) }); // recorder hook
      return; // revealing touch starts the blink; it does not collect
    }
    // Blink is visual only: collectible from the first blink, and once solid.
    this.collectPowerup(time, s, pu);
  }

  collectPowerup(time, s, pu = this.powerup) {
    if (!pu) return;
    const def = POWERUPS[pu.kind];
    this.powerups = (this.powerups || []).filter((p) => p.id !== pu.id);
    if (this.powerup && this.powerup.id === pu.id) {
      this.powerup = null;
      this.nextPowerupAt = time + s.powerupEvery * 1000;
    }
    this.puFlash = { kind: pu.kind, at: time, x: pu.x };
    if (s.sound) playChime();
    if (def.flash) {
      const ms = Math.max(200, (s.flashSecs || 1) * 1000);
      this.flashAt = time;
      this.flashUntil = time + ms;
    } else if (def.instant) {
      const tight = { ...s, gemSpacing: Math.min(s.gemSpacing, 45) };
      for (let i = 0; i < def.gems; i += 1) this.addGem(time, tight, { center: this.guy.body.center.x, min: 90, max: 420 }, true);
    } else {
      this.active[pu.kind] = time + s.powerupSecs * 1000;
    }
    Rec.event(time, 'powerup', { id: pu.id, kind: pu.kind, x: Math.round(pu.x), guyX: Math.round(this.guy.body.center.x), cameraX: Math.round(this.cameras.main.scrollX), seconds: def.flash ? (s.flashSecs || 1) : (def.instant ? 0 : s.powerupSecs), bonusGems: def.gems || 0, flash: !!def.flash }); // recorder hook
  }

  puVisible(pu, now) {
    if (pu.state === 'hidden') return this.isRevealed(now); // flash / showHidden reveals it, does not find it
    if (pu.state === 'blink') return Math.floor(now / 150) % 2 === 1;
    if (!pu.placed) {
      const left = POWERUP.groundSecs * 1000 - (now - pu.bornAt);
      if (left < 3000 && Math.floor(now / 150) % 2 === 0) return 'dim';
    }
    return true;
  }

  drawPowerup(g) {
    const now = this.time.now;
    const list = this.powerups || [];
    this.puMarks.forEach((m, i) => {
      const pu = list[i];
      if (!pu) { m.text.setVisible(false); m.label.setVisible(false); return; }
      const show = this.puVisible(pu, now);
      if (!show) { m.text.setVisible(false); m.label.setVisible(false); return; }
      const def = POWERUPS[pu.kind];
      const y = FLOOR_Y - POWERUP.lift + Math.sin(now / 260 + pu.id) * 3;
      const ghost = pu.state === 'hidden';
      const a = show === 'dim' ? 0.35 : (ghost ? 0.4 : 1);
      g.fillStyle(0x000000, 0.35 * a).fillCircle(pu.x + 1.5, y + 2, POWERUP.radius + 1);
      g.fillStyle(def.color, a).fillCircle(pu.x, y, POWERUP.radius);
      if (ghost) dashCircle(g, pu.x, y, POWERUP.radius + 4, 0xffffff, 0.95);
      else {
        g.lineStyle(2, 0xffffff, 0.85 * a).strokeCircle(pu.x, y, POWERUP.radius);
        g.lineStyle(1.5, def.color, 0.5 * a).strokeCircle(pu.x, y, POWERUP.radius + 5 + Math.sin(now / 200) * 2);
      }
      m.text.setText(def.letter).setPosition(pu.x, y).setAlpha(a).setVisible(true);
      m.label.setText(def.label).setColor(def.css).setAlpha(a).setVisible(true);
      const half = m.label.width / 2 + 4;
      m.label.setPosition(clamp(pu.x, half, WORLD_W - half), y - POWERUP.radius - 6);
    });
  }

  // Any touch launches the balloon straight up, standing or running. No
  // cooldown: it bounces every time it comes back down. It only triggers while
  // the balloon is not already rising, so one touch is counted once.
  checkHit(time, s, b, body, who, hc = null) {
    const bb = b.body;
    if (who === 'helper' && (!hc || hc.mul <= 0 || b.kind.id !== hc.h.kind.id)) return false; // own color only
    if (bb.velocity.y < 0) return false;
    if (b.hitLockUntil && time < b.hitLockUntil) return false; // 5.5 board 2 blue: one hit per hop
    const bx = bb.center.x, by = bb.center.y, r = b.r;
    let best = null;
    for (const z of this.contactZones(body, who === 'guy' ? this.handScale() * (this.roomOn() ? roomTouch() : 1) : 1)) {
      const d = Math.hypot(bx - z.x, by - z.y);
      if (d < r + z.r && (!best || d < best.d)) best = { ...z, d };
    }
    if (!best) return false;
    let rise = b.phys.H;
    const board1 = this.board1Flight(b);
    if (board1) rise = Math.min(rise, Math.max(1, Math.min(s.board1LaunchH ?? 90, BALLOON_FEEL.launchCap)));
    if (board1 && this.roomOn()) rise = this.roomRise(b, by); // 5.7.6: in the room a hit balloon floats up until something stops it
    if (who === 'guy') rise = this.ch1HitRise(b, by, rise, time); // 5.8: hovering blues on boards 5-8
    if (who === 'helper') {
      // Ability scales the rise HEIGHT. Rise speed still uses this balloon's riseMul.
      rise = rise * hc.mul;
      if (hc.mul > 1) rise = Math.min(rise, Math.max(b.phys.H, by - r - HELPER_TOP_MARGIN));
    }
    const gHit = b.phys.g * (board1 ? this.board1GravityMul(s) : 1);
    const launch = (b.phys.riseMul || 1) * Math.sqrt(2 * gHit * rise) * (this.roomOn() && b.kind.id === 'green' ? roomGreenRise() : 1); // 5.7.9: slower green rise, same height
    const riseG = launch * launch / (2 * Math.max(1, rise));
    let newVx = 0;
    if (featureOn('lateralNudge', s)) {
      const N = Math.max(0, s.lateralNudgePx ?? 6);
      const off = clamp((bx - best.x) / (r + best.r), -1, 1);
      const kick = off * Math.sqrt(60 * N);
      newVx = clamp(bb.velocity.x + kick, -60, 60);
    }
    if (who === 'guy') newVx = this.ch1HitVx(b, best, newVx, s); // 5.9: Steer on boards 6-8
    bb.setVelocity(newVx, -launch);
    bb.setGravityY(riseG);
    b.peakY = by - rise;
    if (who === 'guy') {
      this.lastHitAt = time;
      this.swingAt = time;
      this.hits += 1;
      b.hits = (b.hits || 0) + 1;
      if (this.limitSecs(s) > 0) this.refillLimit(b, s); // 5.4: every touch refills the time limit
      if (this.hits > this.best) { this.best = this.hits; saveBest(this.best); }
      Rec.setHits(this.hits); // recorder hook
      if (who === 'guy') this.firstTouch(b);
      if (b.parked) { b.parked = false; b.settling = false; } // 5.7.7: a settled room balloon wakes on touch, rises to its stop and falls back like any other
      if (b.pinned || b.inert || b.drifting) { b.pinned = false; b.inert = false; b.drifting = false; b.body.setGravityY(riseG); if (this.boardStep === 2 && !this.board1Clean(s)) this.boardStep = 'free'; }
      if (this.boardStep === 1 && this.isBoard1Starter(b) && (!this.roomOn() || b.roomGreen)) { // 5.7.7: in the room only this section's green counts
        // 5.7.9: on board 2 the blue is already given at the start, so further green hits are keep-up, not a second gate
        if (!(this.roomOn() && this.roomSection() === 2 && this.balloons.some((x) => x.jumpBalloon))) {
          this.stepHits = (this.stepHits || 0) + 1;
          if (this.stepHits >= this.greenHitsNeeded(s)) this.showHooray();
        }
      }
      // 5.3: with no wall gems on board 1, hitting the blue step-two balloon passes the board
      // (5.2 passed it by collecting both wall gems). Admin extras on keeps the 5.2 pass.
      // 5.5: the blue needs doorHits hits (each refills its time limit); the last one opens the door.
      if (this.roomOn() && this.roomSection() === 2 && who === 'guy') this.roomGateHit(b, time); // 5.7.9: 5+5, both up, the new blue's 5 hits are required
      if (b.jumpBalloon && this.board1Clean(s) && !this.winOpen && this.boardStep !== 'door' && !(this.roomOn() && this.roomSection() === 2)) {
        b.doorHits = (b.doorHits || 0) + 1;
        Rec.event(time, 'doorHit', { n: b.doorHits, of: this.doorHitsNeeded(s) });
        if (b.doorHits >= this.doorHitsNeeded(s)) this.startDoorOpen(time);
      }
      if (featureOn('fiveHitRespawn', s) && b.hits > 0 && b.hits % 5 === 0) this.tryFiveHitRespawn(b, time);
      if (featureOn('levelBreaksOn', s) && !this.playerScripted()) {
        if (b.jumpBalloon) this.breakHitJump = true;
        if (b.breakColor) this.breakHitColor = true;
        this.maybeLevelBreak();
      }
    }
    const silent = who === 'helper' && !hc.visible; // invisible helper: no sound, no effects, no HUD change
    if (s.sound && !silent) playPop();
    const extra = who === 'helper' ? { helperColor: hc.h.kind.id, visible: hc.visible, ability: hc.ability, rise: Math.round(rise), normalRise: Math.round(b.phys.H) } : {};
    Rec.event(time, who === 'guy' ? 'hit' : 'helperTap', { hits: this.hits, balloonId: b.id, color: b.kind.id, balloonType: b.kind.label, zone: best.zone, balloonX: Math.round(bx), balloonY: Math.round(by), newVx: Math.round(bb.velocity.x), newVy: Math.round(bb.velocity.y), guyVx: Math.round(body.velocity.x), cameraX: Math.round(this.cameras.main.scrollX), ...extra }); // recorder hook
    if (who === 'guy') this.applyUi();
    return true;
  }

  // 5.1: when any one in-play balloon reaches 5, 10, 15... hits, respawn the
  // oldest balloon that has left play (live code: a floor landing; this scroller
  // does not split or pop balloons on a hit). It returns at its original spawn,
  // pinned and inert until the player touches it. If nothing is out of play, or
  // the in-play count is already at MAX_BALLOONS, do nothing. The last balloon
  // hitting the floor ends the round, so this cannot revive a last balloon.
  tryFiveHitRespawn(src, time) {
    if (this.over) return;
    const cap = Math.min(getSettings().maxBalloons || MAX_BALLOONS, MAX_BALLOONS);
    if (this.balloons.length >= cap) return;
    const gone = (this.goneBalloons || []).slice().sort((a, c) => a.leftPlayAt - c.leftPlayAt);
    const rec = gone[0];
    if (!rec) return;
    this.goneBalloons = (this.goneBalloons || []).filter((g) => g !== rec);
    const b = this.makeOneBalloon(rec.kind, rec.spawnX, rec.spawnY, 0, 0, rec.id, rec.phys);
    b.spawnX = rec.spawnX;
    b.spawnY = rec.spawnY;
    b.hits = 0;
    b.pinned = true;
    b.inert = true;
    b.body.setGravityY(0);
    b.body.setVelocity(0, 0);
    this.balloons.push(b);
    this.syncAlias();
    Rec.event(time, 'fiveHitRespawn', { triggerId: src.id, triggerHits: src.hits, id: b.id, color: b.kind.id, x: Math.round(b.spawnX), y: Math.round(b.spawnY) });
    this.applyUi();
  }

  // ---- Wall gems (4.0): one hidden gem flush against each edge wall ----
  resetWallGems() {
    this.wallHits = { left: 0, right: 0 };
    this.wallHitAt = { left: 0, right: 0 };
    const s = getSettings();
    this.restoreWallProgress();
    if (!this.wallGemsOn(s)) { this.wallGems = []; return; }
    this.wallGems = [
      { id: 'left', side: 'left', x: WALL + GEM.radius + 1, y: FLOOR_Y - GEM.lift, color: GEM_COLORS[4], state: 'hidden', revealedAt: 0, collected: false, needLeave: false },
      { id: 'right', side: 'right', x: WORLD_W - WALL - GEM.radius - 1, y: FLOOR_Y - GEM.lift, color: GEM_COLORS[3], state: 'hidden', revealedAt: 0, collected: false, needLeave: false },
    ];
  }

  // Debug / tests: count a wall touch and maybe reveal, ignoring the anti-spam window.
  forceWallHit(side, n = 1) {
    const s = getSettings();
    const time = this.time.now;
    for (let i = 0; i < n; i += 1) this.registerWallHit(time, s, side, true);
  }

  registerWallHit(time, s, side, force = false) {
    if (side !== 'left' && side !== 'right') return;
    const cool = Math.max(0, s.wallHitMs || 300);
    if (!force && time - (this.wallHitAt[side] || 0) < cool) return;
    this.wallHitAt[side] = time;
    this.wallHits[side] = (this.wallHits[side] || 0) + 1;
    Rec.event(time, 'wallHit', { side, hits: this.wallHits[side], hopping: this.hopping, guyX: Math.round(this.guy.body.center.x) }); // recorder hook
    this.findBoardHelper(side);
    const g = (this.wallGems || []).find((x) => x.side === side && !x.collected);
    if (g && g.state === 'hidden' && this.wallHits[side] >= s.wallGemTouches) {
      g.state = 'blink';
      g.revealedAt = time;
      g.needLeave = true; // 5th wall touch only starts the blink; collect by running or hopping into the gem
      Rec.event(time, 'wallGemReveal', { side, hits: this.wallHits[side], x: Math.round(g.x) }); // recorder hook
    }
    if (this.doorsAllowed(s)) {
      const openAt = Math.max(s.wallGemTouches || 5, s.wallOpenHits || 10);
      const vanishAt = Math.max(openAt, s.wallVanishHits || 20);
      const hits = this.wallHits[side];
      const stage = this.wallStage(side);
      if (stage === 'solid' && hits >= openAt) {
        this.wallStageMap[side] = 'open';
        this.pendingOpen[side] = true; // bounce on this touch; walk-through starts next frame
        saveWall(this.levelNum(), side, { stage: 'open', hits });
        Rec.event(time, 'wallOpen', { side, hits, x: side === 'left' ? 0 : WORLD_W }); // recorder hook
        this.breakHitDoor = true;
        this.maybeLevelBreak();
      } else if (stage === 'open' && hits >= vanishAt) {
        this.wallStageMap[side] = 'gone';
        saveWall(this.levelNum(), side, { stage: 'gone', hits });
        this.redrawDoors();
        Rec.event(time, 'wallVanish', { side, hits }); // recorder hook
      } else if (stage === 'open' || stage === 'gone') {
        saveWall(this.levelNum(), side, { stage, hits });
      }
    }
  }

  stepWallGems(time, s) {
    const gemsOn = this.wallGemsOn(s);
    for (const g of this.wallGems || []) {
      if (!g.collected && g.state === 'blink' && time - g.revealedAt >= REVEAL_BLINK_MS) g.state = 'solid';
    }
    if (this.pendingOpen && (this.pendingOpen.left || this.pendingOpen.right)) {
      this.pendingOpen = { left: false, right: false };
      this.applyWorldBounds();
    }
    const b = this.guy.body;
    let side = null;
    const leftStage = this.wallStage('left');
    const rightStage = this.wallStage('right');
    // Solid walls: same count as today (blocked or overlapping the edge).
    if (leftStage === 'solid' && (b.blocked.left || b.x <= WALL + 0.6)) side = 'left';
    else if (rightStage === 'solid' && (b.blocked.right || b.right >= WORLD_W - WALL - 0.6)) side = 'right';
    // Walk-through (still visible): walking or running through does not count
    // (left undecided). A hop that overlaps the door still counts toward vanish.
    else if (leftStage === 'open' && this.hopping && this.overlapsDoor(b, 'left')) side = 'left';
    else if (rightStage === 'open' && this.hopping && this.overlapsDoor(b, 'right')) side = 'right';
    if (side) this.registerWallHit(time, s, side, false);
    if (!gemsOn) return;
    const reach = GUY.width / 2 + GEM.radius;
    const gx = b.center.x;
    const onFloor = b.bottom >= FLOOR_Y - 40;
    for (const g of this.wallGems || []) {
      if (g.needLeave && (!onFloor || Math.abs(g.x - gx) > reach)) g.needLeave = false;
    }
    if (!onFloor) return;
    for (const g of this.wallGems || []) {
      if (g.collected || (g.state !== 'solid' && g.state !== 'blink') || g.needLeave) continue;
      if (Math.abs(g.x - gx) > reach) continue;
      g.collected = true;
      this.gemsGot += 1;
      if (this.gemsGot > this.bestGems) { this.bestGems = this.gemsGot; saveBest(this.bestGems, STORAGE_BEST_GEMS); }
      this.sparkle = { x: g.x, y: g.y, color: g.color, at: time };
      if (s.sound) playChime();
      Rec.setGems(this.gemsGot); // recorder hook
      Rec.event(time, 'gem', { gems: this.gemsGot, gemId: `wall-${g.side}`, wall: true, bonus: false, gemX: Math.round(g.x), guyX: Math.round(gx), guyVx: Math.round(b.velocity.x), cameraX: Math.round(this.cameras.main.scrollX), balloonX: Math.round((this.balloons[0] || this.droppedBalloon || { body: { center: { x: 0 } } }).body?.center?.x || 0), balloonY: Math.round((this.balloons[0] || this.droppedBalloon || { body: { center: { y: 0 } } }).body?.center?.y || 0), timeToGround: Math.round((this.soonest().t || 0) * 10) / 10 }); // recorder hook
      this.applyUi();
      this.maybeWinGate();
    }
  }

  bothWallGemsCollected() {
    const list = this.wallGems || [];
    return list.length >= 2 && list.every((g) => g.collected);
  }

  maybeWinGate() {
    const s = getSettings();
    if (featureOn('levelBreaksOn', s) && !this.playerScripted()) { this.maybeLevelBreak(); return; }
    if (!s.winGateOn || this.winOpen || this.over) return;
    if (this.levelNum() !== 1) return;
    if (!this.bothWallGemsCollected()) return;
    this.openWinCard();
  }

  maybeLevelBreak() {
    const s = getSettings();
    if (!featureOn('levelBreaksOn', s) || this.winOpen || this.over || this.playerScripted()) return;
    const win = LEVELS[this.levelNum()]?.win;
    if (!win) return;
    if (win === 'wallGems' && this.bothWallGemsCollected()) this.openWinCard();
    else if (win === 'jumpBalloon' && this.breakHitJump) this.openWinCard();
    else if (win === 'secondColor' && this.breakHitColor) this.openWinCard();
    else if (win === 'firstDoor' && this.breakHitDoor) this.openWinCard();
  }

  openWinCard() {
    const s = getSettings();
    const card = document.getElementById('level-up');
    const congrats = document.getElementById('level-up-congrats');
    const lesson = document.getElementById('level-up-lesson');
    // 5.3: name the finished board and the next one (was a bare 'Congratulations!').
    const done = this.levelNum();
    if (congrats) congrats.textContent = `Board ${this.boardLabel(done)} complete!`;
    if (lesson) lesson.textContent = `Next: Board ${this.boardLabel(done + 1)}`;
    if (card) card.hidden = false;
    this.winOpen = true;
    this.physics.pause();
    Rec.event(this.time.now, 'levelUp', { from: this.levelNum(), congrats: `Board ${this.boardLabel(done)} complete!`, lesson: `Next: Board ${this.boardLabel(done + 1)}` }); // recorder hook
  }

  continueLevel() {
    const card = document.getElementById('level-up');
    if (card) card.hidden = true;
    this.winOpen = false;
    const next = Math.max(2, this.levelNum() + 1);
    markCleared(this.levelNum()); // 5.4: the board just passed is cleared (replayable from the gear panel)
    this.continuing = true; // passing a board is not an admin jump
    setSetting('level', next);
    this.continuing = false;
    saveProgress({ reached: Math.max(loadProgress().reached, next) });
    this.physics.resume();
    this.resetMoveEnergy(); // 5.5: a board always starts with full energy (continued, replayed or new)
    this.steer.id = null;
    this.presses.clear();
    this.breakHitJump = false;
    this.breakHitColor = false;
    this.breakHitDoor = false;
    Rec.event(this.time.now, 'levelContinue', { level: next }); // recorder hook
    if (this.directPass) this.enterBoardFresh();
    this.onBoardContinue && this.onBoardContinue(next);
    this.applyUi();
  }

  // 5.3: the board that follows a five-hit pass starts fresh: guy back at the
  // start spot, new balloons for the new board (score, Best and gems carry over).
  enterBoardFresh() {
    this.directPass = false;
    this.guy.body.reset(BALLOON_START.x, FLOOR_Y - GUY.height / 2);
    this.hopping = false; this.hopVx = 0; this.resetMoveEnergy();
    this.makeBalloons();
    this.cameras.main.centerOn(BALLOON_START.x, HEIGHT / 2);
  }

  wallGemVisible(g, now) {
    if (g.collected) return false;
    if (g.state === 'hidden') return this.isRevealed(now);
    if (g.state === 'blink') return Math.floor(now / 150) % 2 === 1;
    return true;
  }

    // ---- Gems on the ground ----
  gemSpotOk(x, s, away) {
    const lo = WALL + GEM.radius + 6, hi = WORLD_W - WALL - GEM.radius - 6;
    if (x < lo || x > hi) return false;
    if (away && Math.abs(x - this.guy.body.center.x) < away) return false;
    if (this.blockedSpot && this.blockedSpot(x)) return false;
    return this.gems.every((g) => Math.abs(g.x - x) >= s.gemSpacing);
  }

  pickGemX(s, range) {
    const lo = WALL + GEM.radius + 6, hi = WORLD_W - WALL - GEM.radius - 6;
    for (let tries = 0; tries < 60; tries += 1) {
      let x;
      if (range) {
        const side = Math.random() < 0.5 ? -1 : 1;
        x = range.center + side * (range.min + Math.random() * (range.max - range.min));
      } else {
        x = lo + Math.random() * (hi - lo);
      }
      if (this.gemSpotOk(x, s, GEM.keepAwayFromGuy)) return x;
    }
    // Crowded (high count / big gap): relax the gap, keep it off the guy and obstacles.
    for (let tries = 0; tries < 80; tries += 1) {
      const x = lo + Math.random() * (hi - lo);
      if (Math.abs(x - this.guy.body.center.x) >= GEM.keepAwayFromGuy && !(this.blockedSpot && this.blockedSpot(x))) return x;
    }
    return lo + Math.random() * (hi - lo);
  }

  addGem(time, s, range, bonus = false) {
    if (this.playerScripted()) return; // 5.4: no gems at all on player board 1
    const x = this.pickGemX(s, range);
    this.gemSeq += 1;
    this.gems.push({ id: this.gemSeq, x, y: FLOOR_Y - GEM.lift, color: GEM_COLORS[this.gemSeq % GEM_COLORS.length], bornAt: time, bonus });
  }

  // Start of a round: one gem near the first balloon, one far, the rest anywhere.
  resetGems() {
    const s = getSettings();
    const now = this.time.now;
    this.gems = [];
    if (!this.lv().gems) return; // level toggle: gems off
    const bx = this.balloons.length ? this.balloons[0].body.center.x : BALLOON_START.x;
    for (let i = 0; i < s.gemCount; i += 1) {
      if (i === 0) this.addGem(now, s, { center: bx, min: GEM.keepAwayFromGuy, max: GEM.near });
      else if (i === 1) this.addGem(now, s, { center: bx, min: GEM.far, max: WORLD_W });
      else this.addGem(now, s);
    }
  }

  // Keep the ground at gemCount regular gems (bonus gems are extra).
  syncGemCount(time, s) {
    if (!this.lv().gems) { if (this.gems.length) this.gems = []; return; }
    const regular = () => this.gems.filter((g) => !g.bonus).length;
    while (regular() < s.gemCount) this.addGem(time, s);
    while (regular() > s.gemCount) { const i = this.gems.findIndex((g) => !g.bonus); this.gems.splice(i, 1); }
  }

  // Pick up by running over it: the guy's box overlaps the gem sideways.
  checkGems(time, s) {
    const gx = this.guy.body.center.x;
    const reach = GUY.width / 2 + GEM.radius;
    if (this.guy.body.bottom < FLOOR_Y - 40) return this.syncGemCount(time, s); // in the air over it: no pickup
    for (let i = this.gems.length - 1; i >= 0; i -= 1) {
      const gem = this.gems[i];
      if (Math.abs(gem.x - gx) > reach) continue;
      this.gems.splice(i, 1);
      this.gemsGot += 1;
      if (this.gemsGot > this.bestGems) { this.bestGems = this.gemsGot; saveBest(this.bestGems, STORAGE_BEST_GEMS); }
      this.sparkle = { x: gem.x, y: gem.y, color: gem.color, at: time };
      if (s.sound) playChime();
      Rec.setGems(this.gemsGot); // recorder hook
      Rec.event(time, 'gem', { gems: this.gemsGot, gemId: gem.id, bonus: !!gem.bonus, gemX: Math.round(gem.x), guyX: Math.round(gx), guyVx: Math.round(this.guy.body.velocity.x), cameraX: Math.round(this.cameras.main.scrollX), balloonX: Math.round((this.balloons[0] || this.droppedBalloon || { body: { center: { x: 0 } } }).body?.center?.x || 0), balloonY: Math.round((this.balloons[0] || this.droppedBalloon || { body: { center: { y: 0 } } }).body?.center?.y || 0), timeToGround: Math.round((this.soonest().t || 0) * 10) / 10 }); // recorder hook
      if (!gem.bonus) this.addGem(time, s); // a new one appears elsewhere, so there's always something to run for
      this.applyUi();
    }
    this.syncGemCount(time, s);
  }

  // Seconds until a balloon's bottom reaches the floor line used by
  // checkFloor (FLOOR_Y - 0.5), from its y / vy, gravity and capped fall
  // speed (rising is not capped), assuming no touch. Accounts for the
  // ceiling stop (bounce 0). Display only; never changes physics.
  timeToGround(b = this.balloons[0]) {
    const bb = b.body;
    const floor = FLOOR_Y - 0.5;
    if (b.drifting) { const v = this.driftSpeed(b); return v > 1e-6 ? Math.max(0, floor - bb.bottom) / v : Infinity; }
    const g = bb.allowGravity ? bb.gravity.y + this.physics.world.gravity.y : 0;
    const vmax = this.fallCap(b);
    let vy = Math.min(bb.velocity.y, vmax);
    let bottom = bb.bottom;
    let t = 0;
    if (bottom >= floor) return 0;
    if (vy < 0 && g > 1e-6 && bb.y - (vy * vy) / (2 * g) < 0) {
      t = (-vy - Math.sqrt(Math.max(0, vy * vy - 2 * g * bb.y))) / g; // time to reach the ceiling
      bottom = bb.height; vy = 0;
    }
    if (g <= 1e-6) return vy > 1e-6 ? t + (floor - bottom) / vy : Infinity;
    if (vy < 0) { t += -vy / g; bottom -= (vy * vy) / (2 * g); vy = 0; } // up to the peak
    const d = floor - bottom;
    let tf = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * d))) / g;
    if (vy + g * tf > vmax) {
      const ta = Math.max(0, (vmax - vy) / g);
      tf = ta + (d - (vy * ta + 0.5 * g * ta * ta)) / vmax;
    }
    return t + tf;
  }

  soonest() {
    if (!this.balloons.length) return { b: this.droppedBalloon || null, t: Infinity };
    let best = { b: this.balloons[0], t: Infinity };
    for (const b of this.balloons) { const t = this.timeToGround(b); if (t < best.t) best = { b, t }; }
    return best;
  }

  // 5.3: the time-to-ground timer (and the seconds on the off-screen arrows) is
  // admin only. Whatever an old save says, it is off when admin view is off.
  timerOn(s = getSettings()) { return isAdminView() && !!s.showTimer; }

  // Per-balloon timers above each balloon. If two crowd (labels overlap),
  // only the sooner one shows.
  drawTimers(s) {
    const times = this.balloons.map((b, i) => ({ b, i, t: (b.pinned || b.inert) ? Infinity : this.timeToGround(b) }));
    this.timerValue = times.length ? times[0].t : null;
    this.timerTimes = times.map((x) => x.t);
    for (const tt of this.timerTexts) tt.setVisible(false);
    if (this.over || !this.timerOn(s) || !this.lv().timers) return; // level toggle: timers off; 5.3 admin view only
    const placed = [];
    for (const it of [...times].sort((a, b) => a.t - b.t)) {
      if (it.b.inert || !Number.isFinite(it.t)) continue; // five-hit respawn: no timer until touched
      const tt = this.timerTexts[it.i];
      const v = it.t;
      tt.setText(Number.isFinite(v) ? `${v.toFixed(1)}s` : '--');
      tt.setColor(v < 0.5 ? '#ff6b6b' : (v < 1 ? '#f2c94c' : '#eceae4'));
      const bb = it.b.body;
      const r = it.b.r;
      const halfW = tt.width / 2;
      const x = clamp(bb.center.x, halfW + 6, WORLD_W - halfW - 6);
      let y = bb.center.y - r - 6;
      if (y - tt.height < 6) { tt.setOrigin(0.5, 0); y = clamp(bb.center.y + r + 34, 6, FLOOR_Y - tt.height - 4); } else { tt.setOrigin(0.5, 1); }
      tt.setPosition(x, y);
      const box = tt.getBounds();
      if (placed.some((p) => Phaser.Geom.Intersects.RectangleToRectangle(p, box))) continue; // crowded: sooner one wins
      placed.push(box);
      tt.setVisible(true);
    }
  }

  // 4.0: a balloon that hits the floor leaves play; the round ends only when none remain.
  removeBalloonSprite(b) {
    if (b.collider) { b.collider.destroy(); b.collider = null; }
    if (b.obj) { if (b.obj.body) b.obj.body.enable = false; b.obj.destroy(); }
  }

  // Don 4:34 PM: a balloon pops only on first floor contact (no bounce). Game over only when 0 remain.
  // Board 4 floor contact is a failed try, not game over: the green relaunches, the blue returns to spawn.
  checkFloor() {
    // 5.7.3: only the real ground pops a balloon. blocked.down also turns true for a balloon resting on an obstacle, a block,
    // a ledge or any other collider, which popped it as a 'floor' landing high in the air. Those rest and stay in play.
    const onFloor = (b) => b.body && b.body.bottom >= FLOOR_Y - 0.5;
    if (this.roomOn()) { for (const b of [...this.balloons]) if (onFloor(b)) this.roomPop(b); return; } // 5.7.8: a floor hit is a real pop; the gate balloon popping is out (Try again)
    if (this.playerBoard4()) {
      for (const b of [...this.balloons]) if (onFloor(b) && b.board4) this.board4Fail(b, 'landed');
    }
    const left = this.balloons.filter((b) => onFloor(b));
    if (!left.length) return;
    const staying = this.balloons.filter((b) => !left.includes(b));
    this.goneBalloons = this.goneBalloons || [];
    for (const b of left) {
      this.goneBalloons.push({
        id: b.id, kind: b.kind, phys: b.phys,
        spawnX: b.spawnX ?? b.body.center.x, spawnY: b.spawnY ?? b.body.center.y,
        leftPlayAt: this.time.now, hits: b.hits || 0, reason: 'floor',
      });
      Rec.event(this.time.now, 'balloonLeave', { reason: 'floor', id: b.id, color: b.kind.id, balloonType: b.kind.label, x: Math.round(b.body.center.x), y: Math.round(b.body.center.y), remaining: staying.length }); // recorder hook
    }
    if (!staying.length) this.gameOver(left[left.length - 1]);
    for (const b of left) this.removeBalloonSprite(b);
    this.balloons = staying;
    this.syncAlias();
    this.applyUi();
  }

  gameOver(b) {
    const room = this.roomOn(); // 5.7.8: in the room a lost gate balloon is a gentle "Try again", not "Game over"
    this.overTitle.setText(room ? 'Try again' : 'Game over');
    this.overTap.setText(room ? 'Tap to try again' : 'Tap to play again');
    this.over = true;
    this.overAt = this.time.now;
    this.droppedBalloon = b;
    this.physics.pause(); // freeze on contact
    this.steer.id = null;
    this.presses.clear();
    const s = getSettings();
    const gemsOn = this.lv().gems || this.gemsGot > 0;
    this.overGems.setText(gemsOn ? `Gems: ${this.gemsGot}` : '');
    this.overHits.setText(`Hits: ${this.hits}`);
    this.overBest.setText(gemsOn ? `Best: ${this.bestGems} ${this.bestGems === 1 ? 'gem' : 'gems'}, ${this.best} ${this.best === 1 ? 'hit' : 'hits'}` : `Best: ${this.best} ${this.best === 1 ? 'hit' : 'hits'}`);
    const names = this.balloons.map((x) => x.kind.label);
    this.overTypes.setText(s.showColors ? `Dropped: ${b.kind.label} (${b.kind.id})\nBalloons: ${names.join(', ')}` : '').setVisible(s.showColors);
    this.applyUi();
    Rec.endSession(this.time.now, 'gameover', { hits: this.hits, best: this.best, gems: this.gemsGot, bestGems: this.bestGems, balloonId: b.id, color: b.kind.id, balloonType: b.kind.label, balloonX: Math.round(b.body.center.x), balloonY: Math.round(b.body.center.y), playerX: Math.round(this.guy.body.center.x), cameraX: Math.round(this.cameras.main.scrollX) }); // recorder hook
  }

  restart() {
    const fromOver = this.over;
    if (this.winOpen) { const card = document.getElementById('level-up'); if (card) card.hidden = true; this.winOpen = false; this.physics.resume(); }
    if (this.hoorayText) this.hoorayText.setVisible(false);
    this.hideJumpFlash();
    this.hoorayUntil = 0;
    this.directPass = false;
    this.over = false;
    this.hits = 0;
    this.gemsGot = 0;
    this.sparkle = null;
    this.lastHitAt = -1e9;
    this.swingAt = -1e9;
    this.steer.id = null;
    this.presses.clear();
    this.lastFacing = 1; this.runDir = 0;
    this.droppedBalloon = null;
    this.goneBalloons = [];
    this.topBoardPuGiven = 0;
    this.energyWasFull = true;
    this.breakHitJump = false;
    this.breakHitColor = false;
    this.breakHitDoor = false;
    this.guy.body.reset(BALLOON_START.x, FLOOR_Y - GUY.height / 2);
    this.syncHelpers();
    this.helpers.forEach((h, i) => { h.body.reset(BALLOON_START.x + HELPER_START[i % HELPER_START.length], FLOOR_Y - HELPER.height / 2); h.target = null; h.swingAt = -1e9; h.last = ''; });
    this.makeBalloons();
    this.cameras.main.centerOn(BALLOON_START.x, HEIGHT / 2);
    this.resetRound({ fromOver });
    this.resetGems();
    this.physics.resume();
    this.applyUi();
    this.recDir = 0; // recorder hook
    this.startRec('restart');
  }

  // Hook for later features: reset per-round state.
  resetRound(opts = {}) {
    this.hopping = false; this.hopVx = 0; this.resetMoveEnergy(); this.layoutObstacles(); this.resetPowerups();
    // 5.1: Game Over + tap to restart is a new game (clear saved walls) when
    // the admin toggle is on (default). Reload mid-level still keeps progress.
    if (opts.fromOver && getSettings().clearWallsOnGameOver) clearWalls();
    this.resetWallGems();
  }

  onSettings(key) {
    Rec.event(this.time.now, 'setting', { key, value: key === '*' ? 'defaults' : getSettings()[key] }); // recorder hook
    if (key === 'balloonRadius' || key === '*') this.refreshBalloons(true);
    else if (key === 'startBalloons') this.refreshBalloons(false, this.startCount(getSettings()));
    else if (key === 'maxBalloons') this.refreshBalloons(false, Math.min(this.balloons.length, getSettings().maxBalloons));
    else if (key === 'obstacleCount') this.layoutObstacles(this.guy.body.center.x);
    else if (key === 'level') { this.applyLevel(null); if (!this.continuing) this.restart(); } // 5.3: admin jump-to-board starts that board fresh
    else if (key === 'fallScale' || key === 'riseScale' || key === 'heightSpread' || key === 'riseSpread' || /^(fall|rise)_/.test(key)) this.refreshBalloons(false);
    if (key === 'showLines' || key === 'scrollTimeMarks' || key === 'walkMul' || key === 'runSpeed' || key === '*') this.redrawWorld();
    if (key === 'wallGems' || key === '*') this.resetWallGems();
    if (key === 'board1Extras') this.rebuildBoard1Extras();
    if (key === 'levelBreaksOn' || key === '*') { this.makeBalloons(); this.applyLevel && this.applyLevel(null); }
    if (key === '*') this.resetPowerups();
    else if (key === 'lightningOn') {
      if (getSettings().lightningOn) {
        if (!(this.powerups || []).some((p) => p.kind === 'flash' && p.placed)) this.placeStartPowerups();
      } else {
        this.powerups = (this.powerups || []).filter((p) => p.kind !== 'flash');
        if (this.powerup && this.powerup.kind === 'flash') this.powerup = null;
      }
    }
    this.applyUi();
  }

  applyUi() {
    const s = getSettings();
    this.hitsText.setText(`${this.hits}`).setVisible(s.showHits);
    this.bestText.setText(`Best ${this.best}`).setVisible(s.showBest);
    const gemsOn = s.showGems && (this.lv().gems || this.gemsGot > 0); // HUD also shows after a wall gem is collected
    this.gemsText.setText(`${this.gemsGot}`).setVisible(gemsOn);
    this.bestGemsText.setText(`Best gems ${this.bestGems}`).setVisible(s.showBest && gemsOn);
    this.hintText.setText(this.walkOnly(s) ? (this.hopLocked(s) ? 'HOLD A FINGER TO WALK' : 'HOLD TO WALK, TAP TO HOP') : 'HOLD A FINGER TO RUN, TAP TO HOP').setVisible(s.showHitHint);
    this.overPanel.setVisible(this.over && s.showGameOver);
    const v = document.getElementById('version-label');
    if (v) v.classList.toggle('off', !s.showVersion);
    // Type chips: hidden entirely when colors are hidden.
    const n = this.balloons.length;
    const step = Math.min(40, 200 / Math.max(1, n));
    this.chipTexts.forEach((t, i) => {
      if (i >= n || !s.showColors) { t.setVisible(false); return; }
      const k = this.balloons[i].kind;
      t.setText(n > 4 ? k.label[0] : k.label).setColor(k.color).setPosition(WIDTH / 2 + (i - (n - 1) / 2) * step, 34).setVisible(true);
    });
  }

  // ---- Drawing ----
  drawBalloon(g, b) {
    const bb = b.body;
    const x = bb.center.x, y = bb.center.y, r = b.r;
    const c = hex(this.shownColor(b));
    g.lineStyle(1.5, 0x9a9890, 0.8);
    g.beginPath(); g.moveTo(x, y + r + 7);
    g.lineTo(x - 3, y + r + 18); g.lineTo(x + 2, y + r + 30); g.strokePath();
    g.fillStyle(c, 1).fillTriangle(x, y + r - 2, x - 6, y + r + 8, x + 6, y + r + 8);
    const wob = this.roomWobble ? this.roomWobble(b) : 0; // 5.7.6: a short squash after a bump in the room (draw only)
    if (wob) g.fillEllipse(x, y, 2 * r * (1 + wob), 2 * r * (1 - wob)); else g.fillCircle(x, y, r);
    g.fillStyle(0xffffff, 0.28).fillEllipse(x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.65);
    // 5.7.5: the three hit-counter dots above the blue are gone (the pop feedback is enough; the 3-hit rule stays).
    // 5.4: time-limit ring. A full ring that shrinks clockwise-to-nothing as the limit runs out;
    // white, then amber under half, red under a quarter.
    if (b.limitMax > 0 && b.limitLeft != null && !this.over) {
      const f = clamp(b.limitLeft / b.limitMax, 0, 1);
      const col = f > 0.5 ? 0xeceae4 : (f > 0.25 ? 0xf2c94c : 0xff6b6b);
      const rr = r + 6, a0 = -Math.PI / 2;
      g.lineStyle(2, 0xeceae4, 0.18); g.strokeCircle(x, y, rr);
      if (f > 0.003) { g.lineStyle(3.5, col, 0.95); g.beginPath(); g.arc(x, y, rr, a0, a0 + Math.PI * 2 * f, false); g.strokePath(); }
    }
  }

  // 5.7.19: the player is the big-head cartoon kid (character.js). Draw only: the physics box, hit zones and mechanics are unchanged.
  // The nearest balloon (if any) is passed so an arm can swing toward it; the stick figure below still draws the admin helpers.
  drawGuy(gg) {
    const gb = this.guy.body, gx = gb.center.x;
    let aim = null, best = 1e9;
    for (const b of this.balloons || []) {
      if (!b.body) continue;
      const d = Math.abs(b.body.center.x - gx) + Math.max(0, gb.y - b.body.center.y) * 0.25;
      if (d < best) { best = d; aim = { x: b.body.center.x, y: b.body.center.y }; }
    }
    const sprint = !!this.sprinting && !this.diving;
    if (sprint) this.sprintDrew = true;
    this.kidPose = drawKid(gg, gb, { now: this.time.now, phase: this.runPhase, swingAt: this.swingAt, handScale: this.handScale(), armsUp: this.hopping, sprint, facing: this.sprintDir || this.lastFacing || 1, moving: Math.abs(gb.velocity.x) > 8 && !this.hopping, aim });
    return true;
  }

  // Stick figure, always two arms. After a touch both arms swing up in a V
  // for a moment (eye candy only; the launch already happened).
  // While sprinting: lean forward, a longer stride, and a few short speed lines
  // trailing behind (draw only; no gameplay effect). Arms still work.
  drawStick(gg, body, opts) {
    const k = body.height / GUY.height;
    const gx = body.center.x, top = body.y, feet = body.bottom;
    const hr = GUY.headRadius * k;
    const headY = top + hr, neck = top + 2 * hr, hip = feet - 34 * k, shoulder = neck + 6 * k;
    const sprint = !!opts.sprint;
    const face = opts.facing || 1;
    const lean = (sprint && !opts.armsUp) ? 8 * k * face : 0;
    const headX = gx + lean;
    const neckX = gx + lean * 0.75;
    const shx = gx + lean * 0.55;
    gg.lineStyle(opts.line || 4, opts.color || 0xeceae4, opts.ghost ? 0.4 : 1);
    gg.strokeCircle(headX, headY, hr - 1);
    gg.lineBetween(neckX, neck, gx, hip);
    const amp = sprint && !opts.armsUp ? 16 : 10;
    const sw = Math.sin(opts.phase) * amp * k;
    const elapsed = this.time.now - opts.swingAt;
    if (opts.armsUp) {
      // Hop: both arms straight up in a V for the whole hop.
      const spread = 15 * k * (opts.handScale || 1);
      gg.lineBetween(gx, shoulder, gx - spread, top - 14 * k);
      gg.lineBetween(gx, shoulder, gx + spread, top - 14 * k);
    } else if (elapsed < SWING_MS) {
      const t = clamp((elapsed / SWING_MS - 0.5) * 2, 0, 1); // up, hold, then back down
      const up = top - 14 * k, down = shoulder + 26 * k;
      const handY = up + (down - up) * t;
      const spread = 15 * k * (opts.handScale || 1);
      gg.lineBetween(shx, shoulder, shx - spread, handY);
      gg.lineBetween(shx, shoulder, shx + spread, handY);
    } else {
      gg.lineBetween(shx, shoulder, shx - 12 * k - sw * 0.4, shoulder + 26 * k);
      gg.lineBetween(shx, shoulder, shx + 12 * k - sw * 0.4, shoulder + 26 * k);
    }
    if (opts.armsUp) {
      // Tucked hop legs (same as the 2.0 jump pose).
      gg.lineBetween(gx, hip, gx - 10 * k, feet - 10 * k); gg.lineBetween(gx - 10 * k, feet - 10 * k, gx - 8 * k, feet);
      gg.lineBetween(gx, hip, gx + 10 * k, feet - 10 * k); gg.lineBetween(gx + 10 * k, feet - 10 * k, gx + 8 * k, feet);
    } else {
      const stride = sprint ? 16 : 9;
      gg.lineBetween(gx, hip, gx - stride * k + sw, feet);
      gg.lineBetween(gx, hip, gx + stride * k - sw, feet);
    }
    if (sprint) {
      this.sprintDrew = true;
      const c = opts.color || 0xeceae4;
      for (let i = 0; i < 3; i += 1) {
        const y = shoulder + 8 * k + i * 9 * k;
        const flicker = ((Math.floor(this.time.now / 70) + i) % 3);
        const back = gx - face * (20 * k + flicker * 5 * k);
        const len = 11 * k + (i % 2) * 4 * k;
        gg.lineStyle(2, c, 0.55);
        gg.lineBetween(back, y, back - face * len, y - 1.5 * k);
      }
    }
    if (opts.ghost) dashRect(gg, gx - 18 * k, top - 8 * k, 36 * k, feet - top + 10 * k, 0xffffff, 0.95);
  }

  // Don 4:43 PM: player board 2 has no door. Boards 1, 3 and 4 keep theirs.
  // 5.7.4: no decorative exit doors on player boards. A door stays only where it IS a gate (board 10's chapter 1 door;
  // board 5's hidden room is its own concealed doorway). NO_DOOR_BOARDS grows one board per commit.
  noDoor() { return this.playerBoard2() || (!isAdminView() && NO_DOOR_BOARDS.includes(this.levelNum())); }
  doorX() { if (this.noDoor()) return null; return this.playerBoard3() ? (this.board3DoorX ?? null) : (this.playerBoard4() ? BOARD4_DOOR_X : BOARD1_DOOR.x); }
  hasBoardDoor() { return this.board1Clean() && !this.noDoor(); }
  doorHitsNeeded(s = getSettings()) { return clamp(Math.round(Number(s.doorHits) || 3), 1, 8); }

  // The last blue hit: freeze play like the HOORAY beat, run the door-opening animation, then show the card.
  startDoorOpen(time) {
    if (this.roomOn() && this.roomSection() < 4) { this.roomNext(time); return; } // 5.7.6: no card inside the room
    if (this.roomOn()) { const bl = this.balloons.find((x) => x.jumpBalloon); if (bl) { bl.roomSec = 4; this.roomPark(bl); } }
    this.directPass = true;
    this.steer.id = null; this.presses.clear();
    this.physics.pause();
    // Boards without a door (2, and 5.7.4 the rest): no opening animation. The last blue hit still show the board-complete card.
    if (this.noDoor()) {
      this.door = { state: 'open', at: time };
      Rec.event(time, 'boardComplete', { level: this.levelNum(), noDoor: true });
      if (!this.winOpen) this.openWinCard();
      return;
    }
    this.boardStep = 'door';
    this.door = { state: 'opening', at: time };
    this.doorUntil = time + DOOR_OPEN_MS;
    Rec.event(time, 'doorOpen', { level: this.levelNum() });
  }
  finishDoor() {
    this.doorUntil = 0;
    this.door = { state: 'open', at: this.time.now };
    if (!this.winOpen) this.openWinCard();
  }

  // 5.5: the door of a clean board. Locked (dim, padlock) until the blue's last hit, then a short
  // opening animation (DOOR_OPEN_MS), then open (gold outline, dark inside). Purely decorative.
  drawDoor() {
    const g = this.doorGfx;
    g.clear();
    if (!this.hasBoardDoor()) return;
    const { w, h } = BOARD1_DOOR;
    const x = this.doorX();
    if (x === null) return; // 5.6: board 3's door appears with the blue (its spot depends on where the guy stood)
    const left = x - w / 2, top = FLOOR_Y - h;
    const d = this.door || { state: 'locked' };
    const f = d.state === 'open' ? 1 : (d.state === 'opening' ? clamp((this.time.now - d.at) / DOOR_OPEN_MS, 0, 1) : 0);
    g.fillStyle(0x0b0d0b, 0.85).fillRect(left, top, w, h);
    if (f > 0) g.fillStyle(0xc9a227, 0.22 * f).fillRect(left, top, w, h);
    // the swinging panel: its width shrinks as it opens
    const pw = (w - 6) * (1 - f);
    if (pw > 0.5) g.fillStyle(0x3a3426, 1).fillRect(left + 3, top + 3, pw, h - 3);
    g.lineStyle(3, f > 0 ? 0xc9a227 : 0x6a665a, f > 0 ? 1 : 0.85).strokeRect(left, top, w, h);
    if (f < 1) { // padlock, fades out while opening
      const a = 1 - Math.min(1, f * 2.2);
      const cx = x, cy = top + h * 0.5;
      g.fillStyle(0x8a8576, a).fillRect(cx - 8, cy, 16, 12);
      g.lineStyle(3, 0x8a8576, a); g.beginPath(); g.arc(cx, cy - 1, 5.5, Math.PI, Math.PI * 2, false); g.strokePath();
    }
  }

  draw() {
    const s = getSettings();
    const g = this.balloonGfx;
    g.clear();
    for (const b of this.balloons) this.drawBalloon(g, b);
    this.drawTimers(s);
    this.drawDoor();
    this.ch1Draw(); // 5.8: block / spikes / gaps / ledge
    this.roomDraw(); // 5.7.6: the room's ceiling and what hangs from it

    // Gems: gentle bob, pop-in scale when new; sparkle ring on pickup.
    const gm = this.gemGfx;
    gm.clear();
    const now = this.time.now;
    for (const gem of this.gems) {
      const age = Math.min(1, (now - gem.bornAt) / 250);
      const bob = Math.sin(now / 320 + gem.id) * 2;
      drawGem(gm, gem.x, gem.y + bob, GEM.radius * (0.4 + 0.6 * age), gem.color);
    }
    for (const gem of this.wallGems || []) {
      if (!this.wallGemVisible(gem, now)) continue;
      const bob = Math.sin(now / 320 + (gem.side === 'left' ? 1 : 2)) * 2;
      const ghost = gem.state === 'hidden';
      if (ghost) {
        gm.fillStyle(gem.color, 0.35).fillCircle(gem.x, gem.y + bob, GEM.radius);
        dashCircle(gm, gem.x, gem.y + bob, GEM.radius + 4, 0xffffff, 0.95);
      } else {
        drawGem(gm, gem.x, gem.y + bob, GEM.radius, gem.color);
      }
    }
    this.drawPowerup(gm);
    if (this.sparkle) {
      const k = (now - this.sparkle.at) / 350;
      if (k >= 1) this.sparkle = null;
      else gm.lineStyle(3, this.sparkle.color, 1 - k).strokeCircle(this.sparkle.x, this.sparkle.y, GEM.radius + 24 * k);
    }

    const gg = this.guyGfx;
    gg.clear();
    this.drawExtras(gg, s);
    this.sprintDrew = false;
    if (!this.ch1DrawBall(gg)) this.drawGuy(gg);

    // Fixed HUD: gem icon, type chip dots, finger marker, off-screen arrows.
    const u = this.uiGfx;
    u.clear();
    if (s.showGems && (this.lv().gems || this.gemsGot > 0)) drawGem(u, 26, 63, 9, GEM_COLORS[2]);
    if (s.showColors) {
      this.chipTexts.forEach((t, i) => { if (t.visible && this.balloons[i]) u.fillStyle(hex(this.balloons[i].kind.color), 1).fillCircle(t.x, 26, 6); });
    }
    if (this.steer.id !== null && !this.over) {
      u.lineStyle(2, 0xc9a227, 0.7).strokeCircle(this.steer.sx, FLOOR_Y + 22, 10);
    }
    const since = this.time.now - this.addedAt;
    this.addText.setVisible(!this.over && since < 1500).setAlpha(since < 1000 ? 1 : 1 - (since - 1000) / 500);
    this.drawBoardBadge(u);
    this.drawHudExtras(u, s);
    this.drawArrows(u, s);
    if (this.isFlashing(now)) {
      const dur = Math.max(1, this.flashUntil - this.flashAt);
      const life = (now - this.flashAt) / dur;
      const a = (life < 0.15 ? life / 0.15 : 1 - (life - 0.15) / 0.85) * 0.55;
      u.fillStyle(0xfff6c0, Math.max(0, a)).fillRect(0, 0, WIDTH, HEIGHT);
    }
  }

  drawExtras(gg, s) {
    // Visible, active helpers only, each in its balloon color. Spacing is draw-only:
    // two helpers closer than HELPER_SPACING are drawn nudged apart (physics untouched).
    const flash = this.isRevealed();
    const shown = this.helpers.filter((h) => h.active && this.helperCfg(h, s).mul > 0 && (this.helperCfg(h, s).visible || flash));
    for (const h of this.helpers) { h.drawX = h.body.center.x; h.drawn = shown.includes(h); }
    shown.sort((a, b) => a.body.center.x - b.body.center.x || a.index - b.index);
    for (let i = 1; i < shown.length; i += 1) {
      const gap = shown[i].drawX - shown[i - 1].drawX;
      if (gap < HELPER_SPACING) {
        const push = (HELPER_SPACING - gap) / 2;
        shown[i - 1].drawX -= push; shown[i].drawX += push;
      }
    }
    for (const h of shown) {
      const off = h.drawX - h.body.center.x;
      const view = { center: { x: h.drawX }, y: h.body.y, bottom: h.body.bottom, height: h.body.height };
      const ghost = !this.helperCfg(h, s).visible; // revealed by flash / showHidden, not found
      this.drawStick(gg, off ? view : h.body, { phase: h.phase, swingAt: h.swingAt, color: hex(h.kind.color), line: 3, ghost });
    }
  }
  // Active power-ups with a countdown (fixed HUD, under the type chips), plus a short banner on pickup.
  drawHudExtras(u) {
    const now = this.time.now;
    const act = Object.keys(POWERUPS).filter((k) => this.isActive(k));
    this.puHud.forEach((t, i) => {
      if (this.over || i >= act.length) { t.setVisible(false); return; }
      const def = POWERUPS[act[i]];
      const left = (this.active[act[i]] - now) / 1000;
      t.setText(`${def.label} ${left.toFixed(1)}s`).setColor(def.css).setPosition(WIDTH / 2 + (i - (act.length - 1) / 2) * 112, 84).setVisible(true);
      u.fillStyle(def.color, 1).fillCircle(t.x - t.width / 2 - 8, 92, 5);
    });
    const f = this.puFlash;
    if (f && now - f.at < 1300 && !this.over) {
      const def = POWERUPS[f.kind];
      const banner = def.flash ? `${def.name}!` : (def.instant ? `${def.name}! +${def.gems} gems` : `${def.name}!`);
      this.puBanner.setText(banner).setColor(def.css).setAlpha(now - f.at < 900 ? 1 : 1 - (now - f.at - 900) / 400).setVisible(true);
    } else this.puBanner.setVisible(false);
    this.drawEnergyBar(u, getSettings());
  }

  // Energy bar: visible from the start of the round when energy is on (Don, 11:10 AM ET).
  drawEnergyBar(u, s) {
    if (!s.energyOn || !s.showEnergy || this.over || !this.ch1EnergyShown()) return; // 5.10: hidden until the ball unlocks on board 7 (player view)
    const x = 16, y = 108, w = 128, h = 10;
    const band = this.energyColor(s);
    const color = band === 'green' ? 0x2fd16a : (band === 'yellow' ? 0xf2c94c : 0xe5484d);
    u.fillStyle(0x000000, 0.45).fillRect(x - 1, y - 1, w + 2, h + 2);
    u.fillStyle(0x1a1e1a, 1).fillRect(x, y, w, h);
    const fill = w * clamp(this.energy, 0, 100) / 100;
    if (fill > 0) u.fillStyle(color, 1).fillRect(x, y, fill, h);
    u.lineStyle(1, 0xeceae4, 0.7).strokeRect(x, y, w, h);
  }

  // One arrow per off-screen balloon at its height; if two crowd on the same
  // side, only the sooner one shows.
  drawArrows(u, s) {
    const cam = this.cameras.main;
    for (const t of this.arrowTexts) t.setVisible(false);
    this.arrowSide = 0;
    this.arrowsShown = [];
    if (this.over || !s.showArrow || !this.lv().arrows) return; // level toggle: arrows off
    const items = this.balloons.map((b, i) => ({ b, i, t: this.timerTimes ? this.timerTimes[i] : this.timeToGround(b) })).sort((a, b) => a.t - b.t);
    for (const it of items) {
      const bb = it.b.body;
      const sx = bb.center.x - cam.scrollX;
      let side = 0;
      if (sx + it.b.r < 0) side = -1; else if (sx - it.b.r > WIDTH) side = 1;
      if (!side) continue;
      const ay = clamp(bb.center.y, 90, FLOOR_Y - 30);
      if (this.arrowsShown.some((a) => a.side === side && Math.abs(a.y - ay) < 34)) continue;
      this.arrowsShown.push({ side, y: ay, id: it.b.id, t: it.t });
      if (!this.arrowSide) this.arrowSide = side;
      const ax = side < 0 ? 12 : WIDTH - 12;
      const c = hex(this.shownColor(it.b));
      u.fillStyle(c, 1);
      u.fillTriangle(ax, ay, ax - side * 22, ay - 15, ax - side * 22, ay + 15);
      u.lineStyle(2, 0xeceae4, 0.9).strokeTriangle(ax, ay, ax - side * 22, ay - 15, ax - side * 22, ay + 15);
      const v = it.t;
      this.arrowTexts[it.i].setText(Number.isFinite(v) ? `${v.toFixed(1)}s` : '').setPosition(ax - side * 44, ay)
        .setColor(v < 0.5 ? '#ff6b6b' : (v < 1 ? '#f2c94c' : '#eceae4')).setVisible(this.timerOn(s) && this.lv().timers);
    }
  }

  debugState() {
    const s = getSettings();
    const cam = this.cameras.main;
    const bal = (b) => b && b.body ? ({ id: b.id, color: b.kind.id, type: b.kind.label, shown: this.shownColor(b), x: b.body.center.x, y: b.body.center.y, top: b.body.y, bottom: b.body.bottom, vx: b.body.velocity.x, vy: b.body.velocity.y, r: b.r, gravity: b.body.gravity.y, fallCap: this.fallCap(b), phys: { ...b.phys }, hits: b.hits || 0, spawnX: b.spawnX, spawnY: b.spawnY, pinned: !!b.pinned, inert: !!b.inert, jumpBalloon: !!b.jumpBalloon, breakColor: !!b.breakColor, board1: !!b.board1, drifting: !!b.drifting }) : null;
    const firstArrow = this.arrowTexts.find((t) => t.visible);
    const firstTimer = this.timerTexts[0];
    return {
      version: VERSION,
      hits: this.hits,
      best: this.best,
      over: this.over,
      physicsPaused: this.physics.world.isPaused,
      frames: this.debugFrames || 0,
      loopFrame: this.game.loop.frame,
      balloon: bal(this.balloons[0] || this.droppedBalloon),
      balloons: this.balloons.map(bal),
      phys: this.balloons[0] ? { ...this.balloons[0].phys } : (this.droppedBalloon ? { ...this.droppedBalloon.phys } : null),
      dropped: this.droppedBalloon ? this.droppedBalloon.id : null,
      guy: { x: this.guy.body.center.x, left: this.guy.body.x, right: this.guy.body.right, top: this.guy.body.y, feet: this.guy.body.bottom, vx: this.guy.body.velocity.x, vy: this.guy.body.velocity.y, onGround: this.onGround() },
      camera: { scrollX: cam.scrollX, width: cam.width },
      world: { width: WORLD_W, wall: WALL, playLeft: this.playLeft ?? 0, playRight: this.playRight ?? WORLD_W, wallStages: { ...(this.wallStageMap || { left: 'solid', right: 'solid' }) } },
      steering: this.steer.id !== null,
      presses: this.presses.size,
      helper: { on: this.helperAny(s), height: HELPER.height, handles: BALLOON_KINDS.filter((k) => s[`helperOn_${k.id}`]).map((k) => k.id), active: this.helpers.filter((h) => h.active).map((h) => h.kind.id) },
      helpers: this.helpers.map((h) => this.helperInfo(h, s)),
      obstacles3: this.obsList.map((o) => ({ id: o.id, kind: o.kind, x: o.x, w: o.w, h: o.h })),
      hopping: this.hopping, lastFacing: this.lastFacing, runDir: this.runDir,
      energy: Math.round(this.energy * 10) / 10,
      energyBand: this.energyColor(s),
      sprinting: !!this.sprinting,
      sprintDraw: !!this.sprintDrew,
      diving: !!this.diving,
      recovering: this.isRecovering(),
      showHidden: !!s.showHidden,
      winOpen: !!this.winOpen,
      bounds: { zone: this.boundsZone(s), guyLimits: this.guyLimits(), speed: this.boundsSpeed(s) },
      early: { on: this.earlyOn(), progress: this.earlyProgress(), sizeMul: this.earlySizeMul(), speedMul: this.earlySpeedMul(), lift: this.earlyLift(), radius: this.earlyRadius(s), at: this.earlyAt, hits: this.hits || 0, secs: this.earlyAt == null ? 0 : (this.time.now - this.earlyAt) / 1000 },
      run: { unlocked: hasRun(), walkOnly: this.walkOnly(s), sprintLocked: this.sprintLocked(), hopCap: Number.isFinite(this.hopSpeedCap(s)) ? this.hopSpeedCap(s) : null, speed: this.guySpeed(s), greenHitsNeeded: this.greenHitsNeeded(s), flash: !!(this.hoorayText && this.hoorayText.visible && this.hoorayText.text === 'RUN!'), energy: this.energy },
      jump: { unlocked: hasJump(), hopLocked: this.hopLocked(s), flash: !!(this.hoorayText && this.hoorayText.visible && this.hoorayText.text === 'JUMP!'), flashAlpha: this.jumpFlashRect ? this.jumpFlashRect.alpha : 0, sub: !!(this.jumpSubText && this.jumpSubText.visible) },
      xTrack: this.xTrack ? { ...this.xTrack } : null,
      door: { on: this.hasBoardDoor(), state: (this.door || {}).state, x: this.doorX(), w: BOARD1_DOOR.w, blueX: BOARD1_BLUE_X },
      boardStep: this.boardStep || null,
      ch1: this.ch1State(), // 5.8: boards 5-8
      room: this.roomState(), // 5.7.6: boards 1-4 connected room
      stepHits: this.stepHits || 0,
      board1: (() => {
        const st = getSettings();
        const b = (this.balloons || []).find((x) => x.board1 || (x.kind && x.kind.id === 'green' && this.boardStep === 1)) || this.balloons[0];
        return {
          launchH: st.board1LaunchH, fallMul: st.board1FallMul,
          count: (this.balloons || []).length,
          kinds: (this.balloons || []).map((x) => x.kind.id),
          spawnX: b ? b.spawnX : null, spawnY: b ? b.spawnY : null,
          headY: board1HeadY(), dx: BOARD1_SPAWN_DX, spawnYConst: BOARD1_SPAWN_Y,
          proof: this.board1WallProof(st), wallsHidden: this.wallsHidden(st),
          doorHits: (this.balloons || []).map((x) => (x.jumpBalloon ? (x.doorHits || 0) : null)), limitSecs: this.limitSecs(st), limitLeft: (this.balloons || []).map((x) => (x.limitLeft == null ? null : Math.round(x.limitLeft * 100) / 100)),
          driftPct: st.spawnDriftPct, driftSpeed: b ? this.driftSpeed(b, st) : null, drifting: b ? !!b.drifting : false,
        };
      })(),
      foundHelpers: [...(this.foundHelpers || [])],
      pinned: (this.balloons || []).filter((b) => b.pinned).map((b) => b.id),
      goneBalloons: (this.goneBalloons || []).map((g) => ({ id: g.id, color: g.kind.id, spawnX: g.spawnX, spawnY: g.spawnY, leftPlayAt: g.leftPlayAt, reason: g.reason })),
      features: { puAutoCollect: featureOn('puAutoCollect', s), fiveHitRespawn: featureOn('fiveHitRespawn', s), lateralNudge: featureOn('lateralNudge', s), scrollTimeMarks: featureOn('scrollTimeMarks', s), levelBreaksOn: featureOn('levelBreaksOn', s), topBoardPuOn: featureOn('topBoardPuOn', s), clearWallsOnGameOver: !!s.clearWallsOnGameOver },
      markerSpacing: this.markerSpacing(),
      showLines: s.showLines !== false,
      topBoardPuGiven: this.topBoardPuGiven || 0,
      levelTable: LEVELS[this.levelNum()] || null,
      winCard: !!(typeof document !== 'undefined' && document.getElementById('level-up') && !document.getElementById('level-up').hidden),
      level: { n: this.levelNum(), toggles: this.lv() },
      powerups: {
        ground: this.powerup ? { kind: this.powerup.kind, x: this.powerup.x, id: this.powerup.id, state: this.powerup.state, hidden: this.powerup.state === 'hidden', placed: !!this.powerup.placed } : null,
        groundList: (this.powerups || []).map((pu) => ({ kind: pu.kind, x: pu.x, id: pu.id, state: pu.state, hidden: pu.state === 'hidden', placed: !!pu.placed })),
        flashing: this.isFlashing(),
        flashLeft: this.isFlashing() ? (this.flashUntil - this.time.now) / 1000 : 0,
        active: Object.fromEntries(Object.keys(this.active).filter((k) => this.isActive(k)).map((k) => [k, (this.active[k] - this.time.now) / 1000])),
        hud: this.puHud.filter((t) => t.visible).map((t) => t.text),
        handScale: this.handScale(),
        speed: this.guySpeed(s),
        nextIn: (this.nextPowerupAt - this.time.now) / 1000,
      },
      wallHits: { ...(this.wallHits || { left: 0, right: 0 }) },
      wallGems: (this.wallGems || []).map((g) => ({ id: g.id, side: g.side, x: g.x, y: g.y, state: g.state, collected: !!g.collected, visible: this.wallGemVisible(g, this.time.now) })),
      inPuddle: this.inPuddle ? this.inPuddle.id : null,
      gems: this.gems.map((g) => ({ id: g.id, x: g.x, y: g.y, bonus: !!g.bonus })),
      gemsGot: this.gemsGot,
      bestGems: this.bestGems,
      arrowSide: this.arrowSide,
      arrows: this.arrowsShown,
      floorY: FLOOR_Y,
      popCount: Sound.popCount,
      ui: {
        gemsText: this.gemsText.visible ? this.gemsText.text : null,
        overGems: this.overGems.text,
        overTypes: this.overTypes.visible ? this.overTypes.text : '',
        chips: this.chipTexts.filter((t) => t.visible).map((t) => t.text),
        hits: this.hitsText.visible, best: this.bestText.visible, hitHint: this.hintText.visible,
        board: { text: this.boardText.text, badge: { ...this.boardBadge }, textBounds: (({ x, y, width, height }) => ({ x, y, width, height }))(this.boardText.getBounds()) },
        hud: Object.fromEntries([['hits', this.hitsText], ['best', this.bestText], ['gems', this.gemsText], ['bestGems', this.bestGemsText], ['hint', this.hintText], ['board', this.boardText], ...this.chipTexts.map((t, i) => [`chip${i}`, t]), ...this.puHud.map((t, i) => [`pu${i}`, t]), ['puBanner', this.puBanner], ['addText', this.addText]].map(([k, t]) => [k, t.visible ? (({ x, y, width, height }) => ({ x, y, width, height }))(t.getBounds()) : null])),
        hintText: this.hintText.text,
        energyBar: !!(s.energyOn && s.showEnergy && !this.over && this.ch1EnergyShown()),
        gameOver: this.overPanel.visible,
        timer: firstTimer.visible,
        timersShown: this.timerTexts.filter((t) => t.visible).length,
        timerText: firstTimer.text,
        timerValue: this.timerValue,
        timerBox: firstTimer.getBounds(),
        arrowText: firstArrow ? firstArrow.text : null,
        version: !document.getElementById('version-label').classList.contains('off'),
      },
      obstacles: OBSTACLES.length,
    };
  }
}

// ---- Admin settings panel (this hidden build only) ----
function buildSettingsPanel(getScene) {
  const btn = document.getElementById('settings-btn');
  const root = document.getElementById('settings');
  const body = document.getElementById('settings-body');
  const title = document.getElementById('settings-title');

  const addToggle = (t, s) => {
    const row = document.createElement('label');
    row.className = 'settings-row';
    const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = t.label;
    const input = document.createElement('input');
    input.type = 'checkbox'; input.checked = !!s[t.key]; input.id = `set-${t.key}`;
    input.addEventListener('change', () => setSetting(t.key, input.checked));
    row.append(name, input); body.appendChild(row);
  };

  const render = () => {
    const s = getSettings();
    const admin = isAdminView();
    body.innerHTML = '';
    title.textContent = admin ? `Settings (${VERSION}, admin)` : `Settings (${VERSION})`;
    const show = (id, on) => { const el = document.getElementById(id); if (el) el.hidden = !on; };
    show('log-btn', admin);
    show('reset-walls', admin);
    show('settings-reset', admin);
    show('admin-exit', admin);
    show('reset-best', true);
    show('settings-close', true);

    const group = (name) => {
      const h = document.createElement('div');
      h.className = 'settings-group'; h.textContent = name; body.appendChild(h);
    };

    // Player-usable toggles always come first. Admin-only rows are not rendered
    // in the player view (hidden entirely, not collapsed). Values are never changed by filtering.
    const playerToggles = TOGGLES.filter((t) => isPlayerToggle(t.key));
    const adminToggles = TOGGLES.filter((t) => !isPlayerToggle(t.key));
    let lastGroup = null;
    for (const t of playerToggles) {
      if (t.group !== lastGroup) { group(t.group); lastGroup = t.group; }
      addToggle(t, s);
    }

    // 5.4 board select (player view). Only boards the player has cleared are listed,
    // plus the current one (marked). Uncleared and later boards are not shown at all,
    // so he cannot tell they exist. Picking a cleared board starts it fresh and closes
    // the panel. The row style is the same as the other gear-panel rows. Admin keeps
    // the jump-to-any-board selector below instead.
    if (!admin) {
      const cur = clampLevel(s.level);
      const others = clearedBoards(cur).filter((n) => n !== cur);
      if (others.length) {
        group('Replay a board');
        for (const n of [...others, cur].sort((a, b) => a - b)) {
          const row = document.createElement('label');
          row.className = 'settings-row';
          const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = n === cur ? `Board ${n} (now)` : `Board ${n}`;
          const input = document.createElement('input');
          input.type = 'checkbox'; input.id = `board-${n}`; input.checked = n === cur;
          input.addEventListener('change', () => {
            if (n === cur) { input.checked = true; return; }
            setSetting('level', n); // starts that board fresh (onSettings -> restart)
            open(false);
          });
          row.append(name, input); body.appendChild(row);
        }
      }
    }

    // 5.4 badges: one row in the same area as board select (player and admin). It opens the
    // badge collection overlay; the count is the only text about badges outside it.
    {
      group('Badges');
      const row = document.createElement('button');
      row.type = 'button'; row.className = 'settings-row settings-link'; row.id = 'badges-btn';
      const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = 'Badges';
      const val = document.createElement('span'); val.className = 'settings-value'; val.textContent = `${badgeCountText()} \u203A`;
      row.append(name, val);
      row.addEventListener('click', () => openBadges());
      body.appendChild(row);
    }

    if (!admin) return;

    // Level design (admin only): pick the level, then its four switches.
    group('Jump to board and board design (admin)');
    const lrow = document.createElement('label');
    lrow.className = 'settings-row';
    lrow.innerHTML = '<span class="settings-name">Jump to board (also the board played)</span>';
    const lsel = document.createElement('select');
    lsel.id = 'set-level';
    for (let n = LEVEL_MIN; n <= LEVEL_MAX; n += 1) {
      const o = document.createElement('option'); o.value = String(n); o.textContent = `Board ${n} (${Math.ceil(n / 10)}.${((n - 1) % 10) + 1})`;
      if (n === clampLevel(s.level)) o.selected = true;
      lsel.appendChild(o);
    }
    lsel.addEventListener('change', () => { setSetting('level', Number(lsel.value)); render(); });
    lrow.appendChild(lsel); body.appendChild(lrow);
    const lt = getLevelToggles(s.level);
    for (const t of LEVEL_TOGGLES) {
      const row = document.createElement('label');
      row.className = 'settings-row';
      const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = `Board ${clampLevel(s.level)}: ${t.label}`;
      const input = document.createElement('input');
      input.type = 'checkbox'; input.checked = lt[t.key]; input.id = `lvl-${t.key}`;
      input.addEventListener('change', () => setLevelToggle(getSettings().level, t.key, input.checked));
      row.append(name, input); body.appendChild(row);
    }
    group('Next-build features (admin)');
    const shipped = document.createElement('div');
    shipped.className = 'settings-row';
    shipped.innerHTML = '<span class="settings-name">Counter cutoff fix: shipped (always on)</span><span class="settings-value">5.0.1</span>';
    body.appendChild(shipped);
    const shippedHelp = document.createElement('div');
    shippedHelp.className = 'settings-help';
    shippedHelp.textContent = 'The score and Best sit below the top bar. This cannot be turned off.';
    body.appendChild(shippedHelp);
    for (const c of NEXT_BUILD_CONTROLS) {
      const row = document.createElement('label');
      row.className = 'settings-row';
      const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = c.label;
      const input = document.createElement('input');
      input.id = `set-${c.key}`;
      if (c.type === 'slider') {
        const val = document.createElement('span'); val.className = 'settings-value'; val.textContent = s[c.key];
        input.type = 'range'; input.min = c.min; input.max = c.max; input.step = c.step; input.value = s[c.key];
        input.addEventListener('input', () => { val.textContent = input.value; setSetting(c.key, Number(input.value)); });
        row.append(name, val, input);
      } else {
        input.type = 'checkbox'; input.checked = !!s[c.key];
        input.addEventListener('change', () => setSetting(c.key, input.checked));
        row.append(name, input);
      }
      body.appendChild(row);
    }

    const crow = document.createElement('label');
    crow.className = 'settings-row';
    crow.innerHTML = '<span class="settings-name">Balloon color / type</span>';
    const sel = document.createElement('select');
    sel.id = 'set-balloonKind';
    for (const [val, name] of [['random', 'Random each round'], ...BALLOON_KINDS.map((k) => [k.id, `${k.label} (${k.id})`])]) {
      const o = document.createElement('option'); o.value = val; o.textContent = name;
      if (val === s.balloonKind) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener('change', () => setSetting('balloonKind', sel.value));
    crow.appendChild(sel);

    for (const sl of SLIDERS) {
      if (sl.group) group(sl.group);
      if (sl.key === 'startBalloons') body.appendChild(crow);
      const row = document.createElement('label');
      row.className = 'settings-row';
      const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = sl.label;
      const val = document.createElement('span'); val.className = 'settings-value'; val.textContent = s[sl.key];
      const input = document.createElement('input');
      input.type = 'range'; input.min = sl.min; input.max = sl.max; input.step = sl.step; input.value = s[sl.key];
      input.id = `set-${sl.key}`;
      input.addEventListener('input', () => { val.textContent = input.value; setSetting(sl.key, Number(input.value)); });
      row.append(name, val, input); body.appendChild(row);
    }
    // Auto helper (admin): per color, on/off, visible, ability slider (50 = main character).
    group('Auto helper (admin)');
    for (const c of HELPER_CONTROLS) {
      const row = document.createElement('label');
      row.className = 'settings-row';
      const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = c.label;
      const input = document.createElement('input');
      input.id = `set-${c.key}`;
      if (c.type === 'slider') {
        const val = document.createElement('span'); val.className = 'settings-value'; val.textContent = s[c.key];
        input.type = 'range'; input.min = c.min; input.max = c.max; input.step = c.step; input.value = s[c.key];
        input.addEventListener('input', () => { val.textContent = input.value; setSetting(c.key, Number(input.value)); });
        row.append(name, val, input);
      } else {
        input.type = 'checkbox'; input.checked = !!s[c.key];
        input.addEventListener('change', () => setSetting(c.key, input.checked));
        row.append(name, input);
      }
      body.appendChild(row);
    }
    lastGroup = null;
    for (const t of adminToggles) {
      // showHidden lives in the Play group in data, but the player Play block
      // already listed the player-usable Play toggles at the top. Keep this one
      // clearly admin-only so the header is not repeated as a second Play group.
      const gname = t.group === 'Play' ? 'Play (admin)' : t.group;
      if (gname !== lastGroup) { group(gname); lastGroup = gname; }
      addToggle(t, s);
    }
  };

  const open = (on) => {
    root.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) render();
  };
  document.getElementById('level-up-continue').addEventListener('click', () => {
    const sc = getScene();
    if (sc) sc.continueLevel();
  });
  btn.addEventListener('click', () => open(root.hidden));
  document.getElementById('settings-close').addEventListener('click', () => open(false));
  root.addEventListener('click', (e) => { if (e.target === root) open(false); });
  document.getElementById('settings-reset').addEventListener('click', () => { restoreDefaults(); render(); });
  document.getElementById('reset-walls').addEventListener('click', () => {
    const sc = getScene();
    if (sc) sc.resetWallSave();
  });
  document.getElementById('reset-best').addEventListener('click', () => {
    saveBest(0);
    saveBest(0, STORAGE_BEST_GEMS);
    const sc = getScene();
    if (sc) { sc.best = 0; sc.bestGems = 0; sc.applyUi(); }
  });
  document.getElementById('admin-exit').addEventListener('click', () => { setAdminView(false); render(); });
  onAdminViewChange(() => { if (!root.hidden) render(); });
  bindAdminEntry();
}

function preventPageGestures() {
  const block = (e) => e.preventDefault();
  document.addEventListener('gesturestart', block, { passive: false });
  document.addEventListener('gesturechange', block, { passive: false });
  document.addEventListener('dblclick', block, { passive: false });
  document.addEventListener('contextmenu', block);
  const outsideSettings = (e) => {
    if (!e.target.closest || !e.target.closest('#settings, #tune-panel, #settings-btn, #myday-panel')) e.preventDefault();
  };
  document.addEventListener('touchmove', outsideSettings, { passive: false });
}

preventPageGestures();

// No custom pause code: Phaser's built-in visibility handling pauses the
// game loop when the page is hidden and resumes it when shown.
installChapter1(GameScene); // 5.8: boards 5-8 methods
installRoom(GameScene); // 5.7.6: boards 1-4 room methods
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: BACKGROUND,
  antialias: true,
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, parent: 'game', expandParent: false },
  input: { activePointers: 3 },
  scene: isMyDay() ? makeMyDayScene(GameScene) : GameScene, // 5.7.13: ?board=myday loads the My Day scene; every other URL loads the unchanged game
});

// Keep FIT sized to the flex region below the top bar (safe-area padding can land after the first measure).
// Phaser's refresh() uses the cached parentSize; measure first or the canvas stays
// at the old height and autoCenter pulls it up under the bar (negative marginTop).
{
  const host = document.getElementById('game');
  const refreshScale = () => {
    if (!game.scale) return;
    game.scale.getParentBounds();
    game.scale.refresh();
  };
  if (host && typeof ResizeObserver !== 'undefined') new ResizeObserver(refreshScale).observe(host);
  window.addEventListener('resize', refreshScale);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', refreshScale);
  game.events.once('ready', refreshScale);
  requestAnimationFrame(refreshScale);
}

const sceneRef = () => game.scene.getScene('game');
buildSettingsPanel(sceneRef);
bindTunePanel(sceneRef);
bindMyDay(sceneRef); // 5.7.13: My Day entry / Back buttons (and the + Balloon panel on ?board=myday)
Rec.bindLogView(); // recorder hook: 'Log' button in the gear panel

if (debugEnabled()) {
  window.__balloon2Debug = {
    game,
    state: () => sceneRef().debugState(),
    place: (x, y, vx = 0, vy = 0) => { const sc = sceneRef(); sc.balloon.body.reset(x, y); sc.balloon.body.setVelocity(vx, vy); },
    placeB: (i, x, y, vx = 0, vy = 0) => { const b = sceneRef().balloons[i]; if (b) { b.body.reset(x, y); b.body.setVelocity(vx, vy); } },
    nextKinds: (ids) => { sceneRef().forceKinds = ids; },
    levelToggle: (n, key, v) => setLevelToggle(n, key, v),
    powerup: (kind, x, opts) => { const sc = sceneRef(); sc.spawnPowerup(sc.time.now, getSettings(), kind, x, { force: true, ...(opts || {}) }); },
    hop: (dir = 1) => sceneRef().requestSideHop(dir < 0 ? -1 : 1, { source: 'debug' }),
    wallHit: (side = 'left', n = 1) => sceneRef().forceWallHit(side, n),
    resetWalls: () => sceneRef().resetWallSave(),
    continueLevel: () => sceneRef().continueLevel(),
    flashNow: (secs) => { const sc = sceneRef(); const ms = Math.max(200, (secs ?? getSettings().flashSecs ?? 1) * 1000); sc.flashAt = sc.time.now; sc.flashUntil = sc.time.now + ms; },
    setEnergy: (n) => { const sc = sceneRef(); sc.energy = Math.max(0, Math.min(100, Number(n))); sc.energyBand = sc.energyColor(); },
    sprintNow: () => { const sc = sceneRef(); const s = getSettings(); if (!s.sprintOn) return false; sc.sprinting = true; sc.sprintDir = sc.runDir || sc.lastFacing || 1; sc.runHoldDir = sc.sprintDir; sc.runHoldAt = sc.time.now - (s.sprintHold || 1) * 1000; return true; },
    diveNow: (dir, why = 'debug') => sceneRef().requestDive(dir < 0 ? -1 : 1, why, sceneRef().balloons[0]),
    facing: (dir) => { sceneRef().lastFacing = dir < 0 ? -1 : 1; },
    placeObs: (i, x) => { const sc = sceneRef(); const o = sc.obsList[i]; if (!o) return; o.x = x; if (o.rect) { o.rect.setPosition(x, o.rect.y); o.rect.body.updateFromGameObject(); } sc.drawObstacles(); },
    guyX: (x) => { const b = sceneRef().guy.body; b.reset(x, b.center.y); },
    camera: () => ({ scrollX: sceneRef().cameras.main.scrollX }),
    placeGem: (i, x) => { const g = sceneRef().gems[i]; if (g) g.x = x; },
    restart: () => sceneRef().restart(),
    resetXTrack: () => { sceneRef().xTrack = null; },
    settings: () => ({ ...getSettings() }),
    set: (k, v) => setSetting(k, v),
    defaults: () => ({ ...DEFAULTS }),
    tune: () => getTune(),
    setTune: (k, v) => setTune(k, v),
    resetTune: () => resetTune(),
    tuneEnabled: () => tuneEnabled(),
    showTune: () => SHOW_TUNE,
    forceTuneOff: (on) => debugForceTuneOff(on),
  };
}
if (debugEnabled()) window.__balloon3Log = Rec; // recorder hook (debug only)
export { game };
