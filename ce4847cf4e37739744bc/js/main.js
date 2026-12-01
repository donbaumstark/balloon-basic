// Balloon 3.0 scroller: one guy, one balloon, a world about four screens wide.
// One finger: the guy runs toward wherever the finger is. Any touch between
// the balloon and the guy launches it straight up (no jump, no hit button).
// The balloon floats down slowly (capped fall speed); touching the ground ends the game.
import {
  VERSION, WIDTH, HEIGHT, BACKGROUND, FLOOR_Y, BALLOON_TYPES, BALLOON_START, GUY,
  OBSTACLES, STORAGE_BEST, STORAGE_BEST_GEMS, WORLD_W, WALL, FLOAT_GRAVITY, GEM, GEM_COLORS, debugEnabled,
} from './config.js?v=20261201v3f';
import {
  DEFAULTS, SLIDERS, TOGGLES, COLOR_CHOICES, getSettings, setSetting, restoreDefaults, onSettingsChange,
} from './settings.js?v=20261201v3f';
import { unlockAudio, playPop, playChime, popCount } from './sound.js?v=20261201v3f';
import * as Sound from './sound.js?v=20261201v3f';
import * as Rec from './recorder.js?v=20261201v3f'; // 3.0 session recorder (read-only)

const HINT = { x: WIDTH / 2, y: FLOOR_Y + 80 };
const TEXT_RES = 2;
const SWING_MS = 260;      // cosmetic arm swing after a touch
const STEER_DEAD = 6;      // px: close enough, stop under the finger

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

// Speed dynamic. From the admin "fall time" (ceiling to ground, seconds) and
// "rise height" (px climbed after a touch), work out a gentle gravity g, a
// capped fall speed vmax (terminal velocity) and the launch speed.
// Distance d = vmax*T - vmax^2/(2g)  ->  vmax = gT - sqrt(g^2 T^2 - 2 g d).
function physicsFor(s) {
  const r = s.balloonRadius;
  const d = Math.max(1, FLOOR_Y - 2 * r);           // ceiling to ground for the balloon's bottom
  const T = Math.max(1, s.fallTime);
  const g = Math.max(FLOAT_GRAVITY, (2.5 * d) / (T * T));
  const vmax = g * T - Math.sqrt(Math.max(0, g * g * T * T - 2 * g * d));
  const launch = Math.sqrt(2 * g * Math.max(1, s.riseHeight));
  return { g, vmax, launch, d, T };
}

function balloonSpec() {
  const s = getSettings();
  return { ...BALLOON_TYPES[0], color: s.balloonColor, radius: s.balloonRadius, ...physicsFor(s) };
}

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

    this.gemGfx = this.add.graphics().setDepth(4);
    this.balloonGfx = this.add.graphics().setDepth(5);
    this.guyGfx = this.add.graphics().setDepth(6);
    this.uiGfx = this.add.graphics().setDepth(18).setScrollFactor(0);
    this.makeBalloon(BALLOON_START.x, BALLOON_START.y, 0, 0);

    // Camera follows the guy sideways only; the world is exactly one screen tall.
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, HEIGHT);
    cam.startFollow(this.guy, false, 0.18, 0);
    cam.centerOn(this.guy.x, HEIGHT / 2);

    const font = { fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontStyle: 'bold', resolution: TEXT_RES };
    this.hitsText = this.add.text(16, 12, '', { ...font, fontSize: '28px', color: '#eceae4' }).setDepth(20).setScrollFactor(0);
    this.bestText = this.add.text(WIDTH - 16, 18, '', { ...font, fontSize: '18px', color: '#c9a227' }).setOrigin(1, 0).setDepth(20).setScrollFactor(0);
    // Gem counter (fixed HUD): icon drawn in uiGfx, count next to it; best gems under the high score.
    this.gemsText = this.add.text(42, 50, '', { ...font, fontSize: '22px', color: '#eceae4' }).setOrigin(0, 0).setDepth(20).setScrollFactor(0);
    this.bestGemsText = this.add.text(WIDTH - 16, 42, '', { ...font, fontSize: '15px', color: '#c9a227' }).setOrigin(1, 0).setDepth(20).setScrollFactor(0);
    this.hintText = this.add.text(HINT.x, HINT.y, 'HOLD A FINGER TO RUN THERE', { ...font, fontSize: '16px', color: '#9a9890' })
      .setOrigin(0.5).setDepth(9).setScrollFactor(0);
    // Time-to-ground timer (display only): follows the balloon, dark outline for contrast.
    this.timerText = this.add.text(0, 0, '', { ...font, fontSize: '18px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 5 })
      .setOrigin(0.5, 1).setDepth(19).setVisible(false);
    this.timerValue = null;
    // Off-screen balloon arrow label (time to ground), fixed on screen.
    this.arrowText = this.add.text(0, 0, '', { ...font, fontSize: '15px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(19).setScrollFactor(0).setVisible(false);
    this.arrowSide = 0;

    this.overPanel = this.add.container(WIDTH / 2, FLOOR_Y / 2).setDepth(30).setVisible(false).setScrollFactor(0);
    const bg = this.add.rectangle(0, 0, 300, 260, 0x0f1210, 0.92).setStrokeStyle(2, 0xc9a227);
    this.overTitle = this.add.text(0, -92, 'Game over', { ...font, fontSize: '32px', color: '#eceae4' }).setOrigin(0.5);
    this.overGems = this.add.text(0, -44, '', { ...font, fontSize: '24px', color: '#eceae4' }).setOrigin(0.5);
    this.overHits = this.add.text(0, -10, '', { ...font, fontSize: '18px', color: '#eceae4' }).setOrigin(0.5);
    this.overBest = this.add.text(0, 22, '', { ...font, fontSize: '16px', color: '#c9a227' }).setOrigin(0.5);
    this.overTap = this.add.text(0, 86, 'Tap to play again', { ...font, fontSize: '20px', color: '#c9a227' }).setOrigin(0.5);
    this.overPanel.add([bg, this.overTitle, this.overGems, this.overHits, this.overBest, this.overTap]);

    this.resetGems();
    this.bindInput();
    this.applyUi();
    this.recDir = 0; // recorder hook
    Rec.startSession(this.time.now, getSettings(), 'load'); // recorder hook
    this.unsub = onSettingsChange((s, key) => this.onSettings(key));
    this.events.once('shutdown', () => this.unsub && this.unsub());
  }

  // ---- World: floor, walls at both map ends, faint markers so scrolling reads ----
  drawWorld() {
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x161a17, 1).fillRect(0, FLOOR_Y, WORLD_W, HEIGHT - FLOOR_Y);
    // Background panels, one shade change per screen.
    for (let i = 0; i < WORLD_W / WIDTH; i += 1) {
      g.fillStyle(i % 2 ? 0x121512 : 0x101311, 1).fillRect(i * WIDTH, 0, WIDTH, FLOOR_Y);
    }
    g.lineStyle(2, 0x1d211e, 1);
    for (let x = 65; x < WORLD_W; x += 130) g.lineBetween(x, 40, x, FLOOR_Y - 40);
    g.lineStyle(3, 0x3a3e3a, 1).lineBetween(0, 1.5, WORLD_W, 1.5); // ceiling
    g.lineStyle(4, 0x6f6d66, 1).lineBetween(0, FLOOR_Y, WORLD_W, FLOOR_Y);
    g.lineStyle(2, 0x3a3e3a, 1);
    for (let x = 0; x <= WORLD_W; x += 65) g.lineBetween(x, FLOOR_Y + 2, x, FLOOR_Y + 12);
    // Walls at the map ends.
    g.fillStyle(0x6f6d66, 1).fillRect(0, 0, WALL, FLOOR_Y).fillRect(WORLD_W - WALL, 0, WALL, FLOOR_Y);
    g.fillStyle(0xc9a227, 1).fillRect(WALL - 2, 0, 2, FLOOR_Y).fillRect(WORLD_W - WALL, 0, 2, FLOOR_Y);
  }

  // Obstacle hook: static bodies from config, colliding with balloon + guy.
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

  // ---- Balloon ----
  makeBalloon(x, y, vx, vy) {
    if (this.balloonCollider) { this.balloonCollider.destroy(); this.balloonCollider = null; }
    if (this.balloon) this.balloon.destroy();
    const spec = balloonSpec();
    const r = spec.radius;
    const b = this.add.circle(x, y, r, 0x000000, 0);
    this.physics.add.existing(b);
    b.body.setCircle(r, 0, 0);
    // Ceiling / walls / floor do not bounce (bounce 0). No wind: no sideways motion.
    b.body.setCollideWorldBounds(true).setBounce(0, 0).setGravityY(spec.g).setDragX(30);
    b.body.setVelocity(vx, vy);
    this.balloon = b;
    this.balloonR = r;
    this.phys = spec;
    if (this.obstacles) this.balloonCollider = this.physics.add.collider(b, this.obstacles);
  }

  // ---- Input: one finger steers; nothing else ----
  bindInput() {
    this.input.on('pointerdown', (p) => {
      unlockAudio();
      if (this.over) {
        if (this.time.now - this.overAt > 450) this.restart();
        return;
      }
      if (this.steer.id === null) {
        this.steer.id = p.id; this.steer.sx = p.x;
        Rec.input(this.time.now, 'steerDown', { source: 'touch', x: Math.round(p.x), y: Math.round(p.y), worldX: Math.round(p.x + this.cameras.main.scrollX) }); // recorder hook
      }
    });
    this.input.on('pointermove', (p) => {
      if (p.id === this.steer.id) this.steer.sx = p.x;
    });
    const release = (p) => {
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
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code) && !e.repeat) Rec.input(this.time.now, 'key', { source: 'keyboard', key: e.code, down: true }); // recorder hook
      });
      kb.on('keyup', (e) => { // recorder hook
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) Rec.input(this.time.now, 'key', { source: 'keyboard', key: e.code, down: false });
      });
      kb.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    }
  }

  onGround() {
    const b = this.guy.body;
    return b.blocked.down || b.touching.down;
  }

  // Steering target in world x, or null when no finger is down.
  steerTargetX() {
    if (this.steer.id === null) return null;
    return this.steer.sx + this.cameras.main.scrollX;
  }

  // ---- Loop ----
  update(time) {
    this.debugFrames = (this.debugFrames || 0) + 1;
    if (!this.over) {
      const s = getSettings();
      const bb = this.balloon.body;
      // Terminal velocity: fall speed is capped; rising is not.
      if (bb.velocity.y > this.phys.vmax) bb.velocity.y = this.phys.vmax;

      let vx = 0;
      let source = 'touch';
      const tx = this.steerTargetX();
      if (tx !== null) {
        const dx = tx - this.guy.body.center.x;
        if (Math.abs(dx) > STEER_DEAD) vx = Math.sign(dx) * Math.min(s.runSpeed, Math.abs(dx) * 8);
      }
      if (this.keys) {
        const k = this.keys;
        const kAxis = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
        if (kAxis !== 0) { vx = kAxis * s.runSpeed; source = 'keyboard'; }
      }
      this.guy.body.setVelocityX(vx);
      const dir = Math.sign(vx); // recorder hook: run direction changes
      if (dir !== this.recDir) { this.recDir = dir; Rec.input(time, 'direction', { source, dir }); }
      this.runPhase += (Math.abs(vx) / Math.max(1, s.runSpeed)) * 0.25;
      this.checkHit(time, s);
      this.checkGems(time, s);
      Rec.frame(time, this.game.loop.frame, bb, this.guy.body, this.cameras.main.scrollX); // recorder hook
      this.checkFloor();
    }
    this.draw();
  }

  contactZones() {
    const top = this.guy.body.y;
    const x = this.guy.body.center.x;
    return [
      { x, y: top + GUY.headRadius, r: GUY.headRadius, zone: 'head' },
      { x: x - 15, y: top - 14, r: GUY.handRadius, zone: 'leftHand' },
      { x: x + 15, y: top - 14, r: GUY.handRadius, zone: 'rightHand' },
    ];
  }

  // Any touch launches the balloon straight up, standing or running. No
  // cooldown: it bounces every time it comes back down. It only triggers while
  // the balloon is not already rising, so one touch is counted once.
  checkHit(time, s) {
    const bb = this.balloon.body;
    if (bb.velocity.y < 0) return;
    const bx = bb.center.x, by = bb.center.y, r = this.balloonR;
    let best = null;
    for (const z of this.contactZones()) {
      const d = Math.hypot(bx - z.x, by - z.y);
      if (d < r + z.r && (!best || d < best.d)) best = { ...z, d };
    }
    if (!best) return;
    bb.setVelocity(0, -this.phys.launch);
    this.lastHitAt = time;
    this.swingAt = time;
    this.hits += 1;
    if (this.hits > this.best) { this.best = this.hits; saveBest(this.best); }
    if (s.sound) playPop();
    Rec.setHits(this.hits); // recorder hook
    Rec.event(time, 'hit', { hits: this.hits, zone: best.zone, balloonX: Math.round(bx), balloonY: Math.round(by), newVx: 0, newVy: Math.round(bb.velocity.y), guyVx: Math.round(this.guy.body.velocity.x), cameraX: Math.round(this.cameras.main.scrollX) }); // recorder hook
    this.applyUi();
  }

  // ---- Gems on the ground ----
  // Is x a free spot: inside the walls, at least gemSpacing from other gems,
  // and (if given) at least `away` px from the guy.
  gemSpotOk(x, s, away) {
    const lo = WALL + GEM.radius + 6, hi = WORLD_W - WALL - GEM.radius - 6;
    if (x < lo || x > hi) return false;
    if (away && Math.abs(x - this.guy.body.center.x) < away) return false;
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
    // Crowded (high count / big gap): relax the gap, keep it off the guy.
    for (let tries = 0; tries < 60; tries += 1) {
      const x = lo + Math.random() * (hi - lo);
      if (Math.abs(x - this.guy.body.center.x) >= GEM.keepAwayFromGuy) return x;
    }
    return lo + Math.random() * (hi - lo);
  }

  addGem(time, s, range) {
    const x = this.pickGemX(s, range);
    this.gemSeq += 1;
    this.gems.push({ id: this.gemSeq, x, y: FLOOR_Y - GEM.lift, color: GEM_COLORS[this.gemSeq % GEM_COLORS.length], bornAt: time });
  }

  // Start of a round: one gem near the balloon, one far, the rest anywhere.
  resetGems() {
    const s = getSettings();
    const now = this.time.now;
    this.gems = [];
    const bx = this.balloon ? this.balloon.body.center.x : BALLOON_START.x;
    for (let i = 0; i < s.gemCount; i += 1) {
      if (i === 0) this.addGem(now, s, { center: bx, min: GEM.keepAwayFromGuy, max: GEM.near });
      else if (i === 1) this.addGem(now, s, { center: bx, min: GEM.far, max: WORLD_W });
      else this.addGem(now, s);
    }
  }

  // Keep the ground at gemCount gems (admin slider changes take effect live).
  syncGemCount(time, s) {
    while (this.gems.length < s.gemCount) this.addGem(time, s);
    while (this.gems.length > s.gemCount) this.gems.pop();
  }

  // Pick up by running over it: the guy's box overlaps the gem sideways.
  checkGems(time, s) {
    const gx = this.guy.body.center.x;
    const reach = GUY.width / 2 + GEM.radius;
    for (let i = this.gems.length - 1; i >= 0; i -= 1) {
      const gem = this.gems[i];
      if (Math.abs(gem.x - gx) > reach) continue;
      this.gems.splice(i, 1);
      this.gemsGot += 1;
      if (this.gemsGot > this.bestGems) { this.bestGems = this.gemsGot; saveBest(this.bestGems, STORAGE_BEST_GEMS); }
      this.sparkle = { x: gem.x, y: gem.y, color: gem.color, at: time };
      if (s.sound) playChime();
      Rec.setGems(this.gemsGot); // recorder hook
      Rec.event(time, 'gem', { gems: this.gemsGot, gemId: gem.id, gemX: Math.round(gem.x), guyX: Math.round(gx), guyVx: Math.round(this.guy.body.velocity.x), cameraX: Math.round(this.cameras.main.scrollX), balloonX: Math.round(this.balloon.body.center.x), balloonY: Math.round(this.balloon.body.center.y), timeToGround: Math.round(this.timeToGround() * 10) / 10 }); // recorder hook
      this.addGem(time, s); // a new one appears elsewhere, so there's always something to run for
      this.applyUi();
    }
    this.syncGemCount(time, s);
  }

  // Seconds until the balloon's bottom reaches the floor line used by
  // checkFloor (FLOOR_Y - 0.5), from its current y / vy, gravity and the
  // capped fall speed (rising is not capped), assuming no touch. Accounts for
  // the ceiling stop (bounce 0). Display only; never changes physics.
  timeToGround() {
    const bb = this.balloon.body;
    const floor = FLOOR_Y - 0.5;
    const g = bb.allowGravity ? bb.gravity.y + this.physics.world.gravity.y : 0;
    const vmax = this.phys.vmax;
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

  drawTimer(s) {
    const tt = this.timerText;
    if (this.over || !s.showTimer) { tt.setVisible(false); this.timerValue = this.over ? null : this.timeToGround(); return; } // hidden on the game-over freeze
    const v = this.timeToGround();
    this.timerValue = v;
    tt.setText(Number.isFinite(v) ? `${v.toFixed(1)}s` : '--');
    tt.setColor(v < 0.5 ? '#ff6b6b' : (v < 1 ? '#f2c94c' : '#eceae4'));
    const bb = this.balloon.body;
    const r = this.balloonR;
    const halfW = tt.width / 2;
    const x = clamp(bb.center.x, halfW + 6, WORLD_W - halfW - 6);
    let y = bb.center.y - r - 6; // bottom of the text, just above the balloon
    if (y - tt.height < 6) {
      // No room above (balloon near the ceiling): put it under the string.
      tt.setOrigin(0.5, 0);
      y = clamp(bb.center.y + r + 34, 6, FLOOR_Y - tt.height - 4);
    } else {
      tt.setOrigin(0.5, 1);
    }
    tt.setPosition(x, y).setVisible(true);
  }

  checkFloor() {
    const bb = this.balloon.body;
    if (bb.blocked.down || bb.bottom >= FLOOR_Y - 0.5) this.gameOver();
  }

  gameOver() {
    this.over = true;
    this.overAt = this.time.now;
    this.physics.pause(); // freeze on contact
    this.steer.id = null;
    this.overGems.setText(`Gems: ${this.gemsGot}`);
    this.overHits.setText(`Hits: ${this.hits}`);
    this.overBest.setText(`Best: ${this.bestGems} ${this.bestGems === 1 ? 'gem' : 'gems'}, ${this.best} ${this.best === 1 ? 'hit' : 'hits'}`);
    this.applyUi();
    Rec.endSession(this.time.now, 'gameover', { hits: this.hits, best: this.best, gems: this.gemsGot, bestGems: this.bestGems, balloonX: Math.round(this.balloon.body.center.x), balloonY: Math.round(this.balloon.body.center.y), playerX: Math.round(this.guy.body.center.x), cameraX: Math.round(this.cameras.main.scrollX) }); // recorder hook
  }

  restart() {
    this.over = false;
    this.hits = 0;
    this.gemsGot = 0;
    this.sparkle = null;
    this.lastHitAt = -1e9;
    this.swingAt = -1e9;
    this.steer.id = null;
    this.guy.body.reset(BALLOON_START.x, FLOOR_Y - GUY.height / 2);
    this.makeBalloon(BALLOON_START.x, BALLOON_START.y, 0, 0);
    this.cameras.main.centerOn(BALLOON_START.x, HEIGHT / 2);
    this.resetGems();
    this.physics.resume();
    this.applyUi();
    this.recDir = 0; // recorder hook
    Rec.startSession(this.time.now, getSettings(), 'restart'); // recorder hook (ends any open session as 'restart')
  }

  onSettings(key) {
    Rec.event(this.time.now, 'setting', { key, value: key === '*' ? 'defaults' : getSettings()[key] }); // recorder hook
    if (key === 'balloonRadius' || key === '*') {
      const bb = this.balloon.body;
      this.makeBalloon(bb.center.x, Math.min(bb.center.y, FLOOR_Y - getSettings().balloonRadius - 2), bb.velocity.x, bb.velocity.y);
    } else if (key === 'fallTime' || key === 'riseHeight') {
      this.phys = balloonSpec();
      this.balloon.body.setGravityY(this.phys.g);
    }
    this.applyUi();
  }

  applyUi() {
    const s = getSettings();
    this.hitsText.setText(`${this.hits}`).setVisible(s.showHits);
    this.bestText.setText(`Best ${this.best}`).setVisible(s.showBest);
    this.gemsText.setText(`${this.gemsGot}`).setVisible(s.showGems);
    this.bestGemsText.setText(`Best gems ${this.bestGems}`).setVisible(s.showBest && s.showGems);
    this.hintText.setVisible(s.showHitHint);
    this.overPanel.setVisible(this.over && s.showGameOver);
    const v = document.getElementById('version-label');
    if (v) v.classList.toggle('off', !s.showVersion);
  }

  // ---- Drawing ----
  draw() {
    const s = getSettings();
    // Balloon: circle body; knot + string are cosmetic only.
    const g = this.balloonGfx;
    const bb = this.balloon.body;
    const x = bb.center.x, y = bb.center.y, r = this.balloonR;
    const c = hex(s.balloonColor);
    g.clear();
    g.lineStyle(1.5, 0x9a9890, 0.8);
    g.beginPath(); g.moveTo(x, y + r + 7);
    g.lineTo(x - 3, y + r + 18); g.lineTo(x + 2, y + r + 30); g.strokePath();
    g.fillStyle(c, 1).fillTriangle(x, y + r - 2, x - 6, y + r + 8, x + 6, y + r + 8);
    g.fillCircle(x, y, r);
    g.fillStyle(0xffffff, 0.28).fillEllipse(x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.65);
    this.drawTimer(s);

    // Gems: gentle bob, pop-in scale when new; sparkle ring on pickup.
    const gm = this.gemGfx;
    gm.clear();
    const now = this.time.now;
    for (const gem of this.gems) {
      const age = Math.min(1, (now - gem.bornAt) / 250);
      const bob = Math.sin(now / 320 + gem.id) * 2;
      drawGem(gm, gem.x, gem.y + bob, GEM.radius * (0.4 + 0.6 * age), gem.color);
    }
    if (this.sparkle) {
      const k = (now - this.sparkle.at) / 350;
      if (k >= 1) this.sparkle = null;
      else gm.lineStyle(3, this.sparkle.color, 1 - k).strokeCircle(this.sparkle.x, this.sparkle.y, GEM.radius + 24 * k);
    }

    // Stick figure, always two arms. After a touch both arms swing up in a V
    // for a moment (eye candy only; the launch already happened).
    const gg = this.guyGfx;
    gg.clear();
    const body = this.guy.body;
    const gx = body.center.x, top = body.y, feet = body.bottom;
    const swinging = this.time.now - this.swingAt < SWING_MS;
    const headY = top + GUY.headRadius, neck = top + 2 * GUY.headRadius, hip = feet - 34, shoulder = neck + 6;
    gg.lineStyle(4, 0xeceae4, 1);
    gg.strokeCircle(gx, headY, GUY.headRadius - 1);
    gg.lineBetween(gx, neck, gx, hip);
    const sw = Math.sin(this.runPhase) * 10;
    if (swinging) {
      const k = clamp(((this.time.now - this.swingAt) / SWING_MS - 0.5) * 2, 0, 1); // up, hold, then back down
      const handY = (top - 14) + (shoulder + 26 - (top - 14)) * k;
      gg.lineBetween(gx, shoulder, gx - 15, handY);
      gg.lineBetween(gx, shoulder, gx + 15, handY);
    } else {
      gg.lineBetween(gx, shoulder, gx - 12 - sw * 0.4, shoulder + 26);
      gg.lineBetween(gx, shoulder, gx + 12 - sw * 0.4, shoulder + 26);
    }
    gg.lineBetween(gx, hip, gx - 9 + sw, feet);
    gg.lineBetween(gx, hip, gx + 9 - sw, feet);

    // Fixed HUD: finger marker + off-screen balloon arrow.
    const u = this.uiGfx;
    u.clear();
    if (s.showGems) drawGem(u, 26, 63, 9, GEM_COLORS[2]);
    if (this.steer.id !== null && !this.over) {
      u.lineStyle(2, 0xc9a227, 0.7).strokeCircle(this.steer.sx, FLOOR_Y + 22, 10);
    }
    const cam = this.cameras.main;
    const sx = x - cam.scrollX;
    let side = 0;
    if (sx + r < 0) side = -1; else if (sx - r > WIDTH) side = 1;
    this.arrowSide = side;
    if (side && s.showArrow && !this.over) {
      const ay = clamp(y, 70, FLOOR_Y - 30);
      const ax = side < 0 ? 12 : WIDTH - 12;
      u.fillStyle(c, 1);
      u.fillTriangle(ax, ay, ax - side * 22, ay - 15, ax - side * 22, ay + 15);
      u.lineStyle(2, 0xeceae4, 0.9).strokeTriangle(ax, ay, ax - side * 22, ay - 15, ax - side * 22, ay + 15);
      const v = this.timerValue;
      this.arrowText.setText(Number.isFinite(v) ? `${v.toFixed(1)}s` : '').setPosition(ax - side * 44, ay)
        .setColor(v < 0.5 ? '#ff6b6b' : (v < 1 ? '#f2c94c' : '#eceae4')).setVisible(s.showTimer);
    } else {
      this.arrowText.setVisible(false);
    }
  }

  debugState() {
    const bb = this.balloon.body;
    const s = getSettings();
    const cam = this.cameras.main;
    return {
      version: VERSION,
      hits: this.hits,
      best: this.best,
      over: this.over,
      physicsPaused: this.physics.world.isPaused,
      frames: this.debugFrames || 0,
      loopFrame: this.game.loop.frame,
      balloon: { x: bb.center.x, y: bb.center.y, top: bb.y, bottom: bb.bottom, vx: bb.velocity.x, vy: bb.velocity.y, r: this.balloonR, gravity: bb.gravity.y, color: s.balloonColor },
      phys: { ...this.phys },
      guy: { x: this.guy.body.center.x, left: this.guy.body.x, right: this.guy.body.right, top: this.guy.body.y, feet: this.guy.body.bottom, vx: this.guy.body.velocity.x, vy: this.guy.body.velocity.y, onGround: this.onGround() },
      camera: { scrollX: cam.scrollX, width: cam.width },
      world: { width: WORLD_W, wall: WALL },
      steering: this.steer.id !== null,
      gems: this.gems.map((g) => ({ id: g.id, x: g.x, y: g.y })),
      gemsGot: this.gemsGot,
      bestGems: this.bestGems,
      arrowSide: this.arrowSide,
      floorY: FLOOR_Y,
      popCount: Sound.popCount,
      ui: {
        gemsText: this.gemsText.visible ? this.gemsText.text : null,
        overGems: this.overGems.text,
        hits: this.hitsText.visible, best: this.bestText.visible, hitHint: this.hintText.visible,
        gameOver: this.overPanel.visible,
        timer: this.timerText.visible,
        timerText: this.timerText.text,
        timerValue: this.timerValue,
        timerBox: this.timerText.getBounds(),
        arrowText: this.arrowText.visible ? this.arrowText.text : null,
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

  const render = () => {
    const s = getSettings();
    body.innerHTML = '';
    const group = (name) => {
      const h = document.createElement('div');
      h.className = 'settings-group'; h.textContent = name; body.appendChild(h);
    };
    group('Balloon');
    const crow = document.createElement('label');
    crow.className = 'settings-row';
    crow.innerHTML = '<span class="settings-name">Balloon color</span>';
    const sel = document.createElement('select');
    sel.id = 'set-balloonColor';
    for (const [name, val] of COLOR_CHOICES) {
      const o = document.createElement('option'); o.value = val; o.textContent = name;
      if (val.toLowerCase() === s.balloonColor.toLowerCase()) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener('change', () => setSetting('balloonColor', sel.value));
    crow.appendChild(sel); body.appendChild(crow);

    for (const sl of SLIDERS) {
      if (sl.key === 'fallTime') group('Speed dynamic (admin)');
      if (sl.key === 'balloonRadius') group('Balloon and guy');
      if (sl.key === 'gemCount') group('Gems (admin)');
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
    let lastGroup = null;
    for (const t of TOGGLES) {
      if (t.group !== lastGroup) { group(t.group); lastGroup = t.group; }
      const row = document.createElement('label');
      row.className = 'settings-row';
      const name = document.createElement('span'); name.className = 'settings-name'; name.textContent = t.label;
      const input = document.createElement('input');
      input.type = 'checkbox'; input.checked = !!s[t.key]; input.id = `set-${t.key}`;
      input.addEventListener('change', () => setSetting(t.key, input.checked));
      row.append(name, input); body.appendChild(row);
    }
  };

  const open = (on) => {
    root.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) render();
  };
  btn.addEventListener('click', () => open(root.hidden));
  document.getElementById('settings-close').addEventListener('click', () => open(false));
  root.addEventListener('click', (e) => { if (e.target === root) open(false); });
  document.getElementById('settings-reset').addEventListener('click', () => { restoreDefaults(); render(); });
  document.getElementById('reset-best').addEventListener('click', () => {
    saveBest(0);
    saveBest(0, STORAGE_BEST_GEMS);
    const sc = getScene();
    if (sc) { sc.best = 0; sc.bestGems = 0; sc.applyUi(); }
  });
}

function preventPageGestures() {
  const block = (e) => e.preventDefault();
  document.addEventListener('gesturestart', block, { passive: false });
  document.addEventListener('gesturechange', block, { passive: false });
  document.addEventListener('dblclick', block, { passive: false });
  document.addEventListener('contextmenu', block);
  const outsideSettings = (e) => {
    if (!e.target.closest || !e.target.closest('#settings')) e.preventDefault();
  };
  document.addEventListener('touchmove', outsideSettings, { passive: false });
}

preventPageGestures();

// No custom pause code: Phaser's built-in visibility handling pauses the
// game loop when the page is hidden and resumes it when shown.
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: BACKGROUND,
  antialias: true,
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  scene: GameScene,
});

const sceneRef = () => game.scene.getScene('game');
buildSettingsPanel(sceneRef);
Rec.bindLogView(); // recorder hook: 'Log' button in the gear panel

if (debugEnabled()) {
  window.__balloon2Debug = {
    game,
    state: () => sceneRef().debugState(),
    place: (x, y, vx = 0, vy = 0) => { const sc = sceneRef(); sc.balloon.body.reset(x, y); sc.balloon.body.setVelocity(vx, vy); },
    guyX: (x) => { const b = sceneRef().guy.body; b.reset(x, b.center.y); },
    camera: () => ({ scrollX: sceneRef().cameras.main.scrollX }),
    placeGem: (i, x) => { const g = sceneRef().gems[i]; if (g) g.x = x; },
    restart: () => sceneRef().restart(),
    settings: () => ({ ...getSettings() }),
    set: (k, v) => setSetting(k, v),
    defaults: () => ({ ...DEFAULTS }),
  };
}
if (debugEnabled()) window.__balloon3Log = Rec; // recorder hook (debug only)
export { game };
