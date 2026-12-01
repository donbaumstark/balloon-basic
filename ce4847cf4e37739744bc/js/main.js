// Balloon 2.0, round one: one guy, one balloon, one room. Keep it up.
import {
  VERSION, WIDTH, HEIGHT, BACKGROUND, FLOOR_Y, BALLOON_TYPES, BALLOON_START, GUY,
  REHIT_MIN_VY, REHIT_COOLDOWN_MS, OBSTACLES, STORAGE_BEST, debugEnabled,
} from './config.js?v=20261130v3c';
import {
  DEFAULTS, SLIDERS, TOGGLES, COLOR_CHOICES, getSettings, setSetting, restoreDefaults, onSettingsChange,
} from './settings.js?v=20261130v3c';
import { unlockAudio, playPop, popCount } from './sound.js?v=20261130v3c';
import * as Sound from './sound.js?v=20261130v3c';
import * as Rec from './recorder.js?v=20261130v3c'; // 3.0 session recorder (read-only)

const JOY = { restX: 96, restY: FLOOR_Y + 80, radius: 46, knob: 22, dead: 0.15 };
const HIT_HINT = { x: WIDTH * 0.75, y: FLOOR_Y + 80 };
const TEXT_RES = 2;

function loadBest() {
  try { return Math.max(0, parseInt(localStorage.getItem(STORAGE_BEST) || '0', 10) || 0); } catch (e) { return 0; }
}
function saveBest(n) {
  try { localStorage.setItem(STORAGE_BEST, String(n)); } catch (e) { /* private mode */ }
}
const hex = (c) => parseInt(String(c).replace('#', ''), 16);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Round one balloon = BALLOON_TYPES[0] with admin overrides.
function balloonSpec() {
  const s = getSettings();
  return { ...BALLOON_TYPES[0], color: s.balloonColor, gravity: s.balloonGravity, radius: s.balloonRadius };
}

class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  create() {
    this.physics.world.setBounds(0, 0, WIDTH, FLOOR_Y);
    this.input.addPointer(2);

    this.hits = 0;
    this.best = loadBest();
    this.over = false;
    this.overAt = 0;
    this.lastHitAt = -1e9;
    this.hitThisJump = false;
    this.jumpRequestAt = -1e9;
    this.runPhase = 0;
    this.joy = { id: null, baseX: JOY.restX, baseY: JOY.restY, knobX: JOY.restX, knobY: JOY.restY, axis: 0 };

    this.drawRoom();
    this.obstacles = this.createObstacles(OBSTACLES);

    // Guy: invisible arcade box; the stick figure is drawn on top.
    this.guy = this.add.rectangle(WIDTH / 2, FLOOR_Y - GUY.height / 2, GUY.width, GUY.height, 0x000000, 0);
    this.physics.add.existing(this.guy);
    this.guy.body.setCollideWorldBounds(true).setBounce(0, 0).setGravityY(GUY.gravity);
    if (this.obstacles) this.physics.add.collider(this.guy, this.obstacles);

    this.balloonGfx = this.add.graphics().setDepth(5);
    this.guyGfx = this.add.graphics().setDepth(6);
    this.uiGfx = this.add.graphics().setDepth(8);
    this.makeBalloon(BALLOON_START.x, BALLOON_START.y, 0, 0);

    const font = { fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontStyle: 'bold', resolution: TEXT_RES };
    this.hitsText = this.add.text(16, 12, '', { ...font, fontSize: '28px', color: '#eceae4' }).setDepth(20);
    this.bestText = this.add.text(WIDTH - 16, 18, '', { ...font, fontSize: '18px', color: '#c9a227' }).setOrigin(1, 0).setDepth(20);
    this.hintText = this.add.text(HIT_HINT.x, HIT_HINT.y, 'TAP TO HIT', { ...font, fontSize: '17px', color: '#9a9890' })
      .setOrigin(0.5).setDepth(9);
    // Time-to-ground timer (display only): follows the balloon, dark outline for contrast.
    this.timerText = this.add.text(0, 0, '', { ...font, fontSize: '18px', color: '#eceae4', stroke: '#0f1210', strokeThickness: 5 })
      .setOrigin(0.5, 1).setDepth(19).setVisible(false);
    this.timerValue = null;

    this.overPanel = this.add.container(WIDTH / 2, FLOOR_Y / 2).setDepth(30).setVisible(false);
    const bg = this.add.rectangle(0, 0, 300, 210, 0x0f1210, 0.92).setStrokeStyle(2, 0xc9a227);
    this.overTitle = this.add.text(0, -70, 'Game over', { ...font, fontSize: '32px', color: '#eceae4' }).setOrigin(0.5);
    this.overHits = this.add.text(0, -22, '', { ...font, fontSize: '22px', color: '#eceae4' }).setOrigin(0.5);
    this.overBest = this.add.text(0, 12, '', { ...font, fontSize: '18px', color: '#c9a227' }).setOrigin(0.5);
    this.overTap = this.add.text(0, 66, 'Tap to play again', { ...font, fontSize: '20px', color: '#c9a227' }).setOrigin(0.5);
    this.overPanel.add([bg, this.overTitle, this.overHits, this.overBest, this.overTap]);

    this.bindInput();
    this.applyUi();
    this.recDir = 0; this.recTouchAxis = 0; // recorder hook
    Rec.startSession(this.time.now, getSettings(), 'load'); // recorder hook
    this.unsub = onSettingsChange((s, key) => this.onSettings(key));
    this.events.once('shutdown', () => this.unsub && this.unsub());
  }

  // ---- Room ----
  drawRoom() {
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x161a17, 1).fillRect(0, FLOOR_Y, WIDTH, HEIGHT - FLOOR_Y);
    g.lineStyle(3, 0x3a3e3a, 1);
    g.strokeRect(1.5, 1.5, WIDTH - 3, FLOOR_Y - 1.5);
    g.lineStyle(4, 0x6f6d66, 1).lineBetween(0, FLOOR_Y, WIDTH, FLOOR_Y);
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
    // Walls / ceiling / floor do not bounce: bounce 0, so it stops sideways
    // motion and slides down a wall.
    b.body.setCollideWorldBounds(true).setBounce(0, 0).setGravityY(spec.gravity).setDragX(30);
    b.body.setVelocity(vx, vy);
    this.balloon = b;
    this.balloonR = r;
    if (this.obstacles) this.balloonCollider = this.physics.add.collider(b, this.obstacles);
  }

  // ---- Input ----
  bindInput() {
    this.input.on('pointerdown', (p) => {
      unlockAudio();
      if (this.over) {
        if (this.time.now - this.overAt > 450) this.restart();
        return;
      }
      if (p.x < WIDTH / 2) {
        if (this.joy.id === null) {
          Rec.input(this.time.now, 'touchDown', { source: 'touch', side: 'left', x: Math.round(p.x), y: Math.round(p.y) }); // recorder hook
          this.joy.id = p.id;
          this.joy.baseX = p.x; this.joy.baseY = p.y;
          this.joy.knobX = p.x; this.joy.knobY = p.y;
          this.joy.axis = 0;
        }
      } else {
        Rec.input(this.time.now, 'jump', { source: 'touch', x: Math.round(p.x), y: Math.round(p.y) }); // recorder hook
        this.requestJump();
      }
    });
    this.input.on('pointermove', (p) => {
      if (p.id !== this.joy.id) return;
      const dx = clamp(p.x - this.joy.baseX, -JOY.radius, JOY.radius);
      this.joy.knobX = this.joy.baseX + dx;
      this.joy.knobY = this.joy.baseY;
      const a = dx / JOY.radius;
      this.joy.axis = Math.abs(a) < JOY.dead ? 0 : a;
      const ax = this.joy.axis; // recorder hook: log joystick axis changes (>= 0.05 or to/from 0)
      if (Math.abs(ax - this.recTouchAxis) >= 0.05 || (ax === 0) !== (this.recTouchAxis === 0)) {
        this.recTouchAxis = ax;
        Rec.input(this.time.now, 'axis', { source: 'touch', axis: Math.round(ax * 100) / 100 });
      }
    });
    const release = (p) => {
      if (p.id !== this.joy.id) return;
      Rec.input(this.time.now, 'touchUp', { source: 'touch', side: 'left' }); // recorder hook
      this.recTouchAxis = 0; // recorder hook
      this.joy.id = null; this.joy.axis = 0;
      this.joy.baseX = this.joy.knobX = JOY.restX;
      this.joy.baseY = this.joy.knobY = JOY.restY;
    };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);

    const kb = this.input.keyboard;
    if (kb) {
      this.keys = kb.addKeys('LEFT,RIGHT,A,D');
      kb.on('keydown', (e) => {
        if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
          unlockAudio();
          if (this.over) { if (this.time.now - this.overAt > 450) this.restart(); }
          else { Rec.input(this.time.now, 'jump', { source: 'keyboard', key: e.code }); this.requestJump(); } // recorder hook
        }
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code) && !e.repeat) Rec.input(this.time.now, 'key', { source: 'keyboard', key: e.code, down: true }); // recorder hook
      });
      kb.on('keyup', (e) => { // recorder hook
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) Rec.input(this.time.now, 'key', { source: 'keyboard', key: e.code, down: false });
      });
      kb.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    }
  }

  requestJump() { this.jumpRequestAt = this.time.now; }

  onGround() {
    const b = this.guy.body;
    return b.blocked.down || b.touching.down;
  }

  // ---- Loop ----
  update(time) {
    this.debugFrames = (this.debugFrames || 0) + 1;
    if (!this.over) {
      const s = getSettings();
      let axis = this.joy.axis;
      if (this.keys) {
        const k = this.keys;
        const kAxis = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
        if (kAxis !== 0) axis = kAxis;
      }
      this.guy.body.setVelocityX(axis * s.runSpeed);
      const dir = Math.sign(axis); // recorder hook: run direction changes (touch or keyboard)
      if (dir !== this.recDir) { this.recDir = dir; Rec.input(time, 'direction', { source: axis === this.joy.axis ? 'touch' : 'keyboard', dir, axis: Math.round(axis * 100) / 100 }); }
      const grounded = this.onGround();
      if (grounded && time - this.jumpRequestAt < 120) {
        this.guy.body.setVelocityY(-s.jumpStrength);
        this.jumpRequestAt = -1e9;
        this.hitThisJump = false;
      }
      if (grounded) this.hitThisJump = false;
      this.runPhase += Math.abs(axis) * 0.25;
      if (!grounded || this.guy.body.velocity.y < 0) this.checkHit(time, s);
      Rec.frame(time, this.game.loop.frame, this.balloon.body, this.guy.body); // recorder hook
      this.checkFloor();
    }
    this.draw();
  }

  contactZones() {
    const top = this.guy.body.y;
    const x = this.guy.body.center.x;
    return [
      { x, y: top + GUY.headRadius, r: GUY.headRadius },
      { x: x - 15, y: top - 14, r: GUY.handRadius },
      { x: x + 15, y: top - 14, r: GUY.handRadius },
    ];
  }

  // Hit only while the guy is jumping (head or raised hands touch the balloon).
  checkHit(time, s) {
    const bb = this.balloon.body;
    const bx = bb.center.x, by = bb.center.y, r = this.balloonR;
    let best = null;
    for (const z of this.contactZones()) {
      const d = Math.hypot(bx - z.x, by - z.y);
      if (d < r + z.r && (!best || d < best.d)) best = { ...z, d };
    }
    if (!best) return;
    if (s.midAirRehits) {
      if (time - this.lastHitAt < REHIT_COOLDOWN_MS) return;
    } else {
      if (this.hitThisJump) return;
      if (bb.velocity.y < REHIT_MIN_VY) return;
    }
    const offset = clamp((bx - best.x) / (r + best.r), -1, 1);
    bb.setVelocity(offset * s.sidePush + this.guy.body.velocity.x * 0.2, -s.hitPower);
    this.hitThisJump = true;
    this.lastHitAt = time;
    this.hits += 1;
    if (this.hits > this.best) { this.best = this.hits; saveBest(this.best); }
    if (s.sound) playPop();
    Rec.setHits(this.hits); // recorder hook
    Rec.event(time, 'hit', { hits: this.hits, zone: best.r === GUY.headRadius ? 'head' : (best.x < this.guy.body.center.x ? 'leftHand' : 'rightHand'), balloonX: Math.round(bx), balloonY: Math.round(by), newVx: Math.round(bb.velocity.x), newVy: Math.round(bb.velocity.y) }); // recorder hook
    this.applyUi();
  }

  // Seconds until the balloon's bottom reaches the floor line used by
  // checkFloor (FLOOR_Y - 0.5), from its current y / vy and effective gravity
  // (body gravityY + world gravity), assuming no hit. Accounts for the
  // ceiling stop (bounce 0: a rising balloon that would pass y=0 stops there
  // and falls from rest) and maxVelocity.y. Vertical drag is 0 (only dragX
  // is set), so it is not modelled. Display only; never changes physics.
  timeToGround() {
    const bb = this.balloon.body;
    const floor = FLOOR_Y - 0.5;
    const g = bb.allowGravity ? bb.gravity.y + this.physics.world.gravity.y : 0;
    const vmax = bb.maxVelocity.y;
    let vy = clamp(bb.velocity.y, -vmax, vmax);
    let bottom = bb.bottom;
    let t = 0;
    if (bottom >= floor) return 0;
    if (vy < 0 && g > 1e-6 && bb.y - (vy * vy) / (2 * g) < 0) {
      t = (-vy - Math.sqrt(Math.max(0, vy * vy - 2 * g * bb.y))) / g; // time to reach the ceiling
      bottom = bb.height; vy = 0;
    }
    const d = floor - bottom;
    if (g <= 1e-6) return vy > 1e-6 ? t + d / vy : Infinity;
    let tf = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * d))) / g;
    if (vy + g * tf > vmax) {
      const ta = (vmax - vy) / g;
      tf = ta + (d - (vy * ta + 0.5 * g * ta * ta)) / vmax;
    }
    return t + tf;
  }

  drawTimer(s) {
    const tt = this.timerText;
    if (this.over || !s.showTimer) { tt.setVisible(false); this.timerValue = null; return; } // hidden on the game-over freeze
    const v = this.timeToGround();
    this.timerValue = v;
    tt.setText(Number.isFinite(v) ? `${v.toFixed(1)}s` : '--');
    tt.setColor(v < 0.5 ? '#ff6b6b' : (v < 1 ? '#f2c94c' : '#eceae4'));
    const bb = this.balloon.body;
    const r = this.balloonR;
    const halfW = tt.width / 2;
    const x = clamp(bb.center.x, halfW + 6, WIDTH - halfW - 6);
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
    this.joy.id = null; this.joy.axis = 0;
    this.joy.baseX = this.joy.knobX = JOY.restX;
    this.joy.baseY = this.joy.knobY = JOY.restY;
    this.overHits.setText(`Hits: ${this.hits}`);
    this.overBest.setText(`Best: ${this.best}`);
    this.applyUi();
    Rec.endSession(this.time.now, 'gameover', { hits: this.hits, best: this.best, balloonX: Math.round(this.balloon.body.center.x), balloonY: Math.round(this.balloon.body.center.y), playerX: Math.round(this.guy.body.center.x) }); // recorder hook
  }

  restart() {
    this.over = false;
    this.hits = 0;
    this.hitThisJump = false;
    this.lastHitAt = -1e9;
    this.jumpRequestAt = -1e9;
    this.guy.body.reset(WIDTH / 2, FLOOR_Y - GUY.height / 2);
    this.makeBalloon(BALLOON_START.x, BALLOON_START.y, 0, 0);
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
    } else if (key === 'balloonGravity') {
      this.balloon.body.setGravityY(getSettings().balloonGravity);
    }
    this.applyUi();
  }

  applyUi() {
    const s = getSettings();
    this.hitsText.setText(`${this.hits}`).setVisible(s.showHits);
    this.bestText.setText(`Best ${this.best}`).setVisible(s.showBest);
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

    // Stick figure, always two arms; both raised on a jump.
    const gg = this.guyGfx;
    gg.clear();
    const body = this.guy.body;
    const gx = body.center.x, top = body.y, feet = body.bottom;
    const jumping = !this.onGround() || body.velocity.y < 0;
    const headY = top + GUY.headRadius, neck = top + 2 * GUY.headRadius, hip = feet - 34, shoulder = neck + 6;
    gg.lineStyle(4, 0xeceae4, 1);
    gg.strokeCircle(gx, headY, GUY.headRadius - 1);
    gg.lineBetween(gx, neck, gx, hip);
    if (jumping) {
      gg.lineBetween(gx, shoulder, gx - 15, top - 14);
      gg.lineBetween(gx, shoulder, gx + 15, top - 14);
      gg.lineBetween(gx, hip, gx - 10, feet - 10); gg.lineBetween(gx - 10, feet - 10, gx - 8, feet);
      gg.lineBetween(gx, hip, gx + 10, feet - 10); gg.lineBetween(gx + 10, feet - 10, gx + 8, feet);
    } else {
      const sw = Math.sin(this.runPhase) * 10;
      gg.lineBetween(gx, shoulder, gx - 12 - sw * 0.4, shoulder + 26);
      gg.lineBetween(gx, shoulder, gx + 12 - sw * 0.4, shoulder + 26);
      gg.lineBetween(gx, hip, gx - 9 + sw, feet);
      gg.lineBetween(gx, hip, gx + 9 - sw, feet);
    }

    // Thumb strip UI.
    const u = this.uiGfx;
    u.clear();
    if (s.showJoystick) {
      u.lineStyle(2, 0x6f6d66, this.joy.id === null ? 0.6 : 0.9);
      u.strokeCircle(this.joy.baseX, this.joy.baseY, JOY.radius);
      u.fillStyle(0xeceae4, this.joy.id === null ? 0.25 : 0.5);
      u.fillCircle(this.joy.knobX, this.joy.knobY, JOY.knob);
      if (this.joy.id === null) {
        u.fillStyle(0x6f6d66, 0.8);
        u.fillTriangle(JOY.restX - JOY.radius - 14, JOY.restY, JOY.restX - JOY.radius - 4, JOY.restY - 8, JOY.restX - JOY.radius - 4, JOY.restY + 8);
        u.fillTriangle(JOY.restX + JOY.radius + 14, JOY.restY, JOY.restX + JOY.radius + 4, JOY.restY - 8, JOY.restX + JOY.radius + 4, JOY.restY + 8);
      }
    }
    if (s.showHitHint) {
      u.lineStyle(2, 0x6f6d66, 0.6);
      u.strokeRoundedRect(HIT_HINT.x - 70, HIT_HINT.y - 34, 140, 68, 14);
    }
  }

  debugState() {
    const bb = this.balloon.body;
    const s = getSettings();
    return {
      version: VERSION,
      hits: this.hits,
      best: this.best,
      over: this.over,
      physicsPaused: this.physics.world.isPaused,
      frames: this.debugFrames || 0,
      loopFrame: this.game.loop.frame,
      balloon: { x: bb.center.x, y: bb.center.y, vx: bb.velocity.x, vy: bb.velocity.y, r: this.balloonR, gravity: bb.gravity.y, color: s.balloonColor },
      guy: { x: this.guy.body.center.x, top: this.guy.body.y, feet: this.guy.body.bottom, vy: this.guy.body.velocity.y, onGround: this.onGround() },
      floorY: FLOOR_Y,
      popCount: Sound.popCount,
      ui: {
        hits: this.hitsText.visible, best: this.bestText.visible, hitHint: this.hintText.visible,
        gameOver: this.overPanel.visible, joystick: s.showJoystick,
        timer: this.timerText.visible,
        timerText: this.timerText.text,
        timerValue: this.timerValue,
        timerBox: this.timerText.getBounds(),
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
      if (sl.key === 'hitPower') group('Hit and guy');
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
      if (t.key === 'midAirRehits') {
        const help = document.createElement('div');
        help.className = 'settings-help';
        help.textContent = 'Off: one hit per jump, and only while the balloon is falling or near the top of its arc. On: hit it again any time.';
        body.appendChild(help);
      }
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
    const sc = getScene();
    if (sc) { sc.best = 0; sc.applyUi(); }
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
    jump: () => sceneRef().requestJump(),
    restart: () => sceneRef().restart(),
    settings: () => ({ ...getSettings() }),
    set: (k, v) => setSetting(k, v),
    defaults: () => ({ ...DEFAULTS }),
  };
}
if (debugEnabled()) window.__balloon3Log = Rec; // recorder hook (debug only)
export { game };
