import {
  WIDTH,
  HEIGHT,
  BACKGROUND,
  COLORS,
  player as P,
  balloon as B,
  debugEnabled,
  FLOOR_RESTARTS_ROUND,
  PAUSE_AFTER_UNTOUCHED_ROUND,
  PAUSE_AFTER_EVERY_ROUND,
  HITS_TO_SPLIT,
  START_CHAIN,
  NEXT_COLOR,
  SPLIT,
  GOLD,
  GOLD_TARGET,
  NEW_BALLOON,
  HIT_ASSIST,
} from './config.js?v=20261130p';
import { bus } from './events.js?v=20261130p';
import { createBalloon, resetBalloon, balloonHitsFloor, applyBalloonColor } from './balloon.js?v=20261130p';
import { createPlayer } from './player.js?v=20261130p';
import { bindInput } from './input.js?v=20261130p';
import { createScoring } from './scoring.js?v=20261130p';
import { createRoundManager } from './rounds.js?v=20261130p';
import { applyArcadeBody } from './physics.js?v=20261130p';
import { getSettings, getPlayTuning, colorPlan } from './settings.js?v=20261130p';
import {
  LABELS,
  getPreset,
  getDifficulty,
  setDifficulty,
  bindDifficultyControl,
} from './difficulty.js?v=20261130p';

const HUD_ROUND_Y = 18;
const HUD_HITS_Y = 40;

// Read env(safe-area-inset-top) from a CSS probe's computed padding-top
// (kept from the public build so the HUD clears the notch).
function readSafeAreaTopPx() {
  const probe = document.getElementById('sat-probe');
  if (probe) {
    const n = parseFloat(getComputedStyle(probe).paddingTop);
    if (Number.isFinite(n) && n > 0) return n;
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--sat').trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// ---- Per-balloon hit counter (0-5), ported from public 0697599 ----
const LABEL_GAP = 4;
const LABEL_DEPTH = 15;

function ensureHitLabel(scene, sprite) {
  let label = sprite.getData('label');
  if (!label || !label.scene) {
    label = scene.add
      .text(sprite.x, sprite.y - B.radius - LABEL_GAP, '0/5', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#eceae4',
        stroke: '#0f1210',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5, 1)
      .setDepth(LABEL_DEPTH)
      .setShadow(0, 1, '#000000', 4, true, true);
    sprite.setData('label', label);
  }
  return label;
}

function hideHitLabel(sprite) {
  const label = sprite.getData('label');
  if (label && label.scene) label.setVisible(false);
}

function syncHitLabel(sprite) {
  const label = sprite.getData('label');
  if (!label || !label.scene) return null;
  if (!sprite.active || !sprite.visible) {
    label.setVisible(false);
    return label;
  }
  const hits = Math.min(HITS_TO_SPLIT, Number(sprite.getData('hits')) || 0);
  const done = !!sprite.getData('done');
  label.setVisible(true);
  label.setText(done ? `${hits}/${HITS_TO_SPLIT} ★` : `${hits}/${HITS_TO_SPLIT}`);
  label.setColor(done ? '#ffd86b' : '#eceae4');
  // Golds (up to 8, two rows at the ceiling): counter sits ON the balloon
  // so it never overlaps a neighbor. Others: above the balloon.
  const top = sprite.y - B.radius - LABEL_GAP;
  if (sprite.getData('color') === 'gold') {
    label.setOrigin(0.5, 0.5);
    label.setPosition(sprite.x, sprite.y + 4);
  } else if (top - 22 < 0) {
    label.setOrigin(0.5, 0);
    label.setPosition(sprite.x, sprite.y + B.radius + LABEL_GAP + 8);
  } else {
    label.setOrigin(0.5, 1);
    label.setPosition(sprite.x, top);
  }
  label.setDepth(LABEL_DEPTH);
  return label;
}

// ---- Win art: drawn in code, no outside assets ----
// Five stone colors (purple, blue, red, orange, green); 1.3.
const STONE_COLORS = [0x9b4dff, 0x2f7bff, 0xff3b3b, 0xff8c1a, 0x2fd16a]; // 1.3: 5 stones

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
  // top facets lighter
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

// Simple gold glove (fingers up) with five gem slots (1.3). Returns slot
// positions relative to the container.
function drawGauntlet(g) {
  const gold = 0xd4a72c;
  const dark = 0x6e500c;
  const lite = 0xf3d36b;
  g.lineStyle(3, dark, 1);
  // cuff
  g.fillStyle(0xb88a1e, 1);
  g.fillRoundedRect(-62, 70, 124, 70, 10);
  g.strokeRoundedRect(-62, 70, 124, 70, 10);
  g.fillStyle(lite, 0.5);
  g.fillRect(-56, 84, 112, 6);
  g.fillRect(-56, 118, 112, 6);
  // palm
  g.fillStyle(gold, 1);
  g.fillRoundedRect(-66, -40, 132, 116, 22);
  g.strokeRoundedRect(-66, -40, 132, 116, 22);
  // fingers
  const fingers = [
    { x: -60, h: 74 },
    { x: -29, h: 92 },
    { x: 3, h: 96 },
    { x: 35, h: 84 },
  ];
  for (const f of fingers) {
    g.fillStyle(gold, 1);
    g.fillRoundedRect(f.x, -40 - f.h, 26, f.h + 20, 12);
    g.strokeRoundedRect(f.x, -40 - f.h, 26, f.h + 20, 12);
    g.lineStyle(2, dark, 0.8);
    g.lineBetween(f.x + 4, -40 - f.h * 0.45, f.x + 22, -40 - f.h * 0.45);
    g.lineStyle(3, dark, 1);
    g.fillStyle(lite, 0.55);
    g.fillRoundedRect(f.x + 4, -40 - f.h + 6, 6, f.h - 10, 3);
  }
  // thumb (angled out to the left)
  const thumb = [
    { x: -66, y: 30 }, { x: -104, y: -14 }, { x: -110, y: -40 },
    { x: -92, y: -48 }, { x: -70, y: -16 }, { x: -60, y: -6 },
  ];
  g.fillStyle(gold, 1);
  g.fillPoints(thumb, true);
  g.strokePoints(thumb, true);
  // palm shine
  g.fillStyle(lite, 0.45);
  g.fillRoundedRect(-54, -30, 18, 90, 8);
  // slots: 4 knuckles + thumb = 5 (1.3: back-of-hand slot dropped)
  const slots = [
    { x: -94, y: -30 },
    { x: -47, y: -50 }, { x: -16, y: -54 }, { x: 16, y: -54 }, { x: 48, y: -50 },
  ];
  for (const sl of slots) {
    g.fillStyle(dark, 1);
    g.fillCircle(sl.x, sl.y, 11);
  }
  return slots;
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('game');
  }

  create() {
    this.cameras.main.setBackgroundColor(BACKGROUND);
    this.drawGround();

    this.balloons = [];
    this.pool = [];
    this.player = createPlayer(this);
    this.scoring = createScoring();
    this.bannerUntil = 0;

    this.hudRound = this.add
      .text(20, 18, '', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '15px',
        color: '#c9a227',
        letterSpacing: 2,
      })
      .setDepth(20);
    this.hudHits = this.add
      .text(20, 40, '', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '22px',
        color: '#eceae4',
      })
      .setDepth(20);
    this.banner = this.add
      .text(WIDTH / 2, HEIGHT * 0.28, '', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '36px',
        color: '#eceae4',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(21)
      .setAlpha(0);


    this.rounds = createRoundManager({
      spawn: (payload) => this.spawnBalloon(payload),
      resetAll: () => this.resetBalloons(),
      onHud: () => this.refreshHud(),
      // Chain mode: every round starts with START_CHAIN (one yellow).
      // The color-count sliders no longer add/remove balloons in play.
      getCount: () => START_CHAIN.length,
      getColor: (i) => START_CHAIN[i] || 'red',
      getSpawn: (i, total) => this.newRoundSpawn(i, total),
    });

    this.over = false;
    this.winReady = false;
    this.winArt = [];
    bindInput(this, {
      balloons: this.balloons,
      canTap: (sprite) => !sprite.getData('done') && !sprite.getData('splitting'),
      onTap: (sprite) => this.onBalloonTap(sprite),
      isPaused: () => this.over || this.idle,
      onPausedTap: () => {
        if (this.idle) this.resumeFromTap();
        else if (this.winReady) this.restartAfterWin();
      },
    });
    this.idle = false;
    this.idleArt = [];
    this.roundHits = 0;
    bus.onRoundStart(() => { this.roundHits = 0; });
    this.events.on('postupdate', () => this.syncHitLabels());
    this.sys.events.on('prerender', () => this.syncHitLabels());
    this.lastHitAt = -Infinity;

    this.layoutHud();
    this.scale.on('resize', () => this.layoutHud());
    this.time.delayedCall(0, () => this.layoutHud());
    this.difficultyUi = bindDifficultyControl({
      onChange: (level) => this.applyDifficulty(level),
    });
    this.rounds.start(1);
    this.showBanner(`Round ${this.rounds.getRound()}`, 2000);
    this.refreshHud();
    this.bindDebug();
  }

  drawGround() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.line, 1);
    g.fillRect(0, P.groundY, WIDTH, HEIGHT - P.groundY);
    g.lineStyle(1, 0x3a3e3a, 1);
    g.lineBetween(0, P.groundY, WIDTH, P.groundY);
  }

  // New-round balloon: random x across the play width, never within
  // NEW_BALLOON.minMove px of the last round's x, tossed up a little.
  newRoundSpawn(index, total) {
    const lo = NEW_BALLOON.pad;
    const hi = WIDTH - NEW_BALLOON.pad;
    // Uniform over the width minus a band of +-minMove around the last x.
    const last = this.lastSpawnX;
    const segs = last == null
      ? [[lo, hi]]
      : [[lo, Math.min(hi, last - NEW_BALLOON.minMove)], [Math.max(lo, last + NEW_BALLOON.minMove), hi]]
        .filter(([s0, s1]) => s1 > s0);
    const span = segs.reduce((m, [s0, s1]) => m + (s1 - s0), 0);
    let pick = Math.random() * span;
    let x = segs.length ? segs[0][0] : WIDTH / 2;
    for (const [s0, s1] of segs) {
      if (pick <= s1 - s0) { x = s0 + pick; break; }
      pick -= s1 - s0;
    }
    if (index === 0) this.lastSpawnX = x;
    return { x: Math.round(x), y: B.spawnY + (index % 3) * 24, vy: NEW_BALLOON.tossY };
  }

  spawnBalloon({ x, y, index, color, vy }) {
    const plan = colorPlan();
    const c = color || plan[index] || plan[0] || 'green';
    let sprite = this.pool.pop();
    if (!sprite) {
      sprite = createBalloon(this, x, y, c);
    } else {
      resetBalloon(sprite, x, y, c);
    }
    if (sprite.body && !sprite.body.enable) sprite.enableBody(true, x, y, true, true);
    sprite.setData('index', index);
    sprite.setData('hits', 0);
    sprite.setData('done', false);
    sprite.setData('splitting', false);
    sprite.setData('goldState', c === 'gold' ? 'float' : null);
    sprite.setAlpha(1).setScale(1);
    applyBalloonColor(sprite, c);
    if (!this.balloons.includes(sprite)) this.balloons.push(sprite);
    applyArcadeBody(sprite);
    if (vy != null && sprite.body) sprite.body.setVelocityY(vy);
    ensureHitLabel(this, sprite);
    syncHitLabel(sprite);
    return sprite;
  }

  removeBalloon(sprite) {
    if (!sprite) return;
    sprite.setActive(false).setVisible(false);
    if (sprite.body) {
      sprite.body.stop();
      sprite.body.setVelocity(0, 0);
    }
    sprite.setData('hits', 0);
    sprite.setData('done', false);
    hideHitLabel(sprite);
    const at = this.balloons.indexOf(sprite);
    if (at >= 0) this.balloons.splice(at, 1);
    if (!this.pool.includes(sprite)) this.pool.push(sprite);
  }

  resetBalloons() {
    for (const sprite of [...this.balloons]) this.removeBalloon(sprite);
    this.balloons.length = 0;
  }

  syncHitLabels() {
    // Win screen: the golds have become stones, so their counters go away.
    if (this.over) {
      for (const sprite of this.balloons) hideHitLabel(sprite);
      return;
    }
    for (const sprite of this.balloons) syncHitLabel(sprite);
  }

  nextIndex() {
    return this.balloons.reduce((m, sp) => Math.max(m, Number(sp.getData('index')) || 0), -1) + 1;
  }

  // Tap: send the figure. A floating gold is knocked loose so it falls.
  onBalloonTap(sprite) {
    if (this.over || !sprite || !sprite.active) return;
    if (sprite.getData('color') === 'gold' && sprite.getData('goldState') !== 'fall') {
      sprite.setData('goldState', 'fall');
      applyArcadeBody(sprite);
      sprite.body.setVelocityY(Math.max(sprite.body.velocity.y, GOLD.fallKick));
    }
    this.player.runTo(sprite);
  }

  // 5th hit: remove the parent and launch two of the next color up from
  // the same spot, pushed apart in opposite directions.
  splitBalloon(sprite) {
    const color = sprite.getData('color');
    const next = NEXT_COLOR[color];
    if (!next) return [];
    const x = sprite.x;
    const y = sprite.y;
    const vyParent = sprite.body ? sprite.body.velocity.y : 0;
    // 1.3: golds are capped at GOLD_TARGET (2 if room, 1 if one spot left).
    // 1.5 (Don, Nov 30 5:42 PM ET): with no gold room left the green does
    // not split or vanish; it stays a green and keeps bouncing.
    const room = next === 'gold' ? GOLD_TARGET - this.goldStatus().golds : 2;
    if (room <= 0) {
      sprite.setData('splitting', false);
      return [];
    }
    this.removeBalloon(sprite);
    const kids = [];
    // Which child gets the faster launch alternates each split.
    this.splitFlip = !this.splitFlip;
    for (const dir of room >= 2 ? [-1, 1] : [0]) {
      const cx = Math.max(B.radius, Math.min(WIDTH - B.radius, x + dir * SPLIT.offset));
      const payload = { index: this.nextIndex(), round: this.rounds.getRound(), x: cx, y, color: next };
      bus.emit('spawnBalloon', payload);
      const kid = this.spawnBalloon(payload);
      // Keep going up: at least SPLIT.upSpeed, faster if the parent was.
      const up = dir === 0 ? SPLIT.upSpeeds[1] : SPLIT.upSpeeds[(dir === -1) === this.splitFlip ? 0 : 1];
      kid.body.setVelocity(dir * SPLIT.sideSpeed, Math.min(up, vyParent));
      kids.push(kid);
    }
    bus.emit('onSplit', { from: color, to: next, x, y });
    this.showBanner(next === 'gold' ? 'Gold!' : 'Split!', 700);
    if (next === 'gold' && this.goldStatus().golds >= GOLD_TARGET) {
      // All 5 golds are up. 1.5: leftover greens/yellows keep playing.
      this.showBanner(`${GOLD_TARGET} golds!`, 900);
    }
    return kids;
  }

  goldStatus() {
    const live = this.balloons.filter((sp) => sp.active);
    const golds = live.filter((sp) => sp.getData('color') === 'gold');
    const done = golds.filter((sp) => sp.getData('done')).length;
    const others = live.length - golds.length;
    return { golds: golds.length, done, others };
  }

  checkWin() {
    const g = this.goldStatus();
    if (this.over || this.idle) return;
    // 1.3: GOLD_TARGET finished golds = win (the only win).
    if (g.done >= GOLD_TARGET) {
      this.win();
      return;
    }
    // 1.4 (Don, Nov 30 4:23 PM ET: "Short round should restart, no win"):
    // once balloons were lost so 5 golds can no longer be made, the round
    // ends through the normal floor flow (restart with one red, or Tap to
    // play if untouched / PAUSE_AFTER_EVERY_ROUND). No win screen.
    if (this.goldReach() < GOLD_TARGET) {
      this.endRound(null);
      if (!this.idle) this.showBanner('Short round', 1400);
    }
  }

  // Most golds this round can still end up with: golds up now plus what
  // the rest can split into (green 2, yellow 4, red 8), capped at the target.
  goldReach() {
    let n = 0;
    for (const sp of this.balloons) {
      if (!sp.active) continue;
      let c = sp.getData('color') || 'green';
      let k = 1;
      while (NEXT_COLOR[c]) { c = NEXT_COLOR[c]; k *= 2; }
      n += c === 'gold' ? k : 0;
    }
    return Math.min(GOLD_TARGET, n);
  }

  hitBalloon(sprite, offset, armName) {
    if (this.over || !sprite || !sprite.active || sprite.getData('done') || sprite.getData('splitting')) return;
    const tune = getPlayTuning();
    const isGold = sprite.getData('color') === 'gold';
    if (isGold) {
      // Bounce it up; helium takes it back to the ceiling.
      sprite.setData('goldState', 'float');
      applyArcadeBody(sprite);
    }
    const vx = offset * tune.sideMax * HIT_ASSIST.sidePushScale
      + (WIDTH / 2 - sprite.x) * HIT_ASSIST.centerPull;
    const g = Math.max(0, sprite.body.gravity.y);
    const vy = Math.min(tune.speedY, -Math.sqrt(2 * g * HIT_ASSIST.minRise));
    sprite.body.setVelocity(vx, vy);
    this.lastHitAt = this.time.now;
    this.roundHits += 1;
    this.player.playHit(this.time.now, armName, tune);
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    this.scoring.registerHit();
    const personal = (Number(sprite.getData('hits')) || 0) + 1;
    sprite.setData('hits', Math.min(HITS_TO_SPLIT, personal));
    if (personal >= HITS_TO_SPLIT) {
      if (NEXT_COLOR[sprite.getData('color')]) {
        // Split on the way up: it rises from this hit, then splits.
        sprite.setData('splitting', true);
        sprite.setData('splitAt', this.time.now + SPLIT.delayMs);
      } else {
        sprite.setData('done', true);
        this.checkWin();
      }
    }
    this.refreshHud();
    this.syncHitLabels();
    bus.emit('onHit', { offset, hits: this.scoring.hits(), round: this.rounds.getRound() });
  }

  // ---- Win: golds become stones, the gauntlet appears ----
  win() {
    this.over = true;
    this.winReady = false;
    this.player.cancel();
    if (this.physics && this.physics.world) this.physics.world.pause();
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    const golds = this.balloons.filter((sp) => sp.active && sp.getData('color') === 'gold');
    const art = this.winArt;
    const dim = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0).setDepth(30);
    art.push(dim);
    this.tweens.add({ targets: dim, fillAlpha: 0.55, duration: 600 });

    const glove = this.add.container(WIDTH / 2, HEIGHT * 0.5).setDepth(31).setAlpha(0).setScale(0.6);
    const gg = this.add.graphics();
    const slots = drawGauntlet(gg);
    glove.add(gg);
    art.push(glove);

    const stones = [];
    // 1.3: one stone per finished gold, one gauntlet slot each (5 slots).
    golds.slice(0, slots.length).forEach((sp, i) => {
      const c = this.add.container(sp.x, sp.y).setDepth(32).setScale(0.2);
      const g = this.add.graphics();
      drawGem(g, 0, 0, 16, STONE_COLORS[i % STONE_COLORS.length]);
      c.add(g);
      art.push(c);
      stones.push(c);
    });
    for (const sp of golds) {
      hideHitLabel(sp);
      this.tweens.add({ targets: sp, alpha: 0, scale: 1.4, duration: 450 });
    }
    for (const c of stones) this.tweens.add({ targets: c, scale: 1.6, duration: 450, ease: 'Back.Out' });
    this.time.delayedCall(700, () => {
      this.tweens.add({ targets: glove, alpha: 1, scale: 1, duration: 600, ease: 'Back.Out' });
      stones.forEach((c, i) => {
        const sl = slots[i];
        this.tweens.add({
          targets: c,
          x: glove.x + sl.x,
          y: glove.y + sl.y,
          scale: 0.62,
          delay: 500 + i * 140,
          duration: 500,
          ease: 'Cubic.InOut',
        });
      });
    });
    const title = this.add.text(WIDTH / 2, HEIGHT * 0.17, 'YOU WIN!', {
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#ffd86b',
      stroke: '#0f1210',
      strokeThickness: 6,
    }).setOrigin(0.5).setDepth(33).setAlpha(0);
    const sub = this.add.text(WIDTH / 2, HEIGHT * 0.17 + 46, 'Every gold hit 5 times.\nThe gauntlet is complete.', {
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      fontSize: '18px',
      color: '#eceae4',
      align: 'center',
    }).setOrigin(0.5, 0).setDepth(33).setAlpha(0);
    const again = this.add.text(WIDTH / 2, HEIGHT * 0.8, 'GAME OVER · Tap to play again', {
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      fontSize: '18px',
      color: '#eceae4',
      backgroundColor: '#2a2e2a',
      padding: { x: 14, y: 10 },
    }).setOrigin(0.5).setDepth(33).setAlpha(0);
    art.push(title, sub, again);
    this.tweens.add({ targets: [title, sub], alpha: 1, delay: 1600, duration: 500 });
    this.tweens.add({ targets: again, alpha: 1, delay: 2400, duration: 400 });
    this.time.delayedCall(2600, () => { this.winReady = true; });
    bus.emit('onRoundEnd', { round: this.rounds.getRound(), reason: 'win' });
    this.refreshHud();
  }

  clearWinArt() {
    for (const obj of this.winArt) {
      this.tweens.killTweensOf(obj);
      obj.destroy();
    }
    this.winArt.length = 0;
  }

  restartAfterWin() {
    this.clearWinArt();
    for (const sp of this.balloons) this.tweens.killTweensOf(sp);
    this.over = false;
    this.winReady = false;
    if (this.physics && this.physics.world) this.physics.world.resume();
    this.player.cancel();
    this.scoring.resetRound();
    this.resetBalloons();
    this.rounds.start(this.rounds.getRound() + 1);
    this.showBanner(`Round ${this.rounds.getRound()}`, 1500);
    this.refreshHud();
  }

  showBanner(text, ms) {
    this.banner.setText(text).setAlpha(1);
    this.bannerUntil = this.time.now + ms;
  }

  layoutHud() {
    if (!this.hudRound || !this.hudHits) return;
    const insetPx = readSafeAreaTopPx();
    const canvas = this.game.canvas;
    const rect = canvas ? canvas.getBoundingClientRect() : { top: 0, height: HEIGHT };
    const cssPerGame = rect.height > 0 ? rect.height / HEIGHT : 1;
    const belowCanvasTop = Math.max(0, insetPx - (rect.top || 0));
    const insetGame = belowCanvasTop / cssPerGame;
    const roundY = insetGame + HUD_ROUND_Y;
    const hitsY = insetGame + HUD_HITS_Y;
    this.hudRound.setY(roundY);
    this.hudHits.setY(hitsY);
    this._hud = { roundY, hitsY, insetPx, insetGame, canvasTop: rect.top, canvasHeight: rect.height };
  }

  // Difficulty change (public menu): fresh round under the new preset.
  applyDifficulty(level) {
    this.clearWinArt();
    for (const obj of this.idleArt) {
      this.tweens.killTweensOf(obj);
      obj.destroy();
    }
    this.idleArt.length = 0;
    this.idle = false;
    this.over = false;
    this.winReady = false;
    if (this.physics && this.physics.world) this.physics.world.resume();
    this.scoring.setLevel(level);
    this.player.cancel();
    this.player.setX(WIDTH / 2);
    this.lastHitAt = -Infinity;
    this.resetBalloons();
    this.rounds.start(this.rounds.getRound());
    this.showBanner(LABELS[level] || 'Normal', 1200);
    this.refreshHud();
  }

  refreshHud() {
    this.hudRound.setText(`ROUND ${this.rounds.getRound()}`);
    const gs = this.goldStatus ? this.goldStatus() : null;
    if (gs && gs.golds) this.hudRound.setText(`${this.hudRound.text}   GOLD ${gs.done}/${GOLD_TARGET}`);
    this.hudHits.setText(`Hits ${this.scoring.hits()}   Best ${this.scoring.best()}`);
  }

  applyPhysicsToAll() {
    for (const sprite of this.balloons) {
      if (sprite.active && sprite.body) applyArcadeBody(sprite);
    }
  }


  // Chain mode: color/balloon-count sliders no longer reset the live
  // balloon set during play (syncBalloonCount is kept for the debug hook
  // only). Speed and play sliders still apply live.




  // Level play: each hit counts toward the current level's target.
  // Reaching it moves to the next level (a miss restarts the count on
  // the same level). On the last level play just keeps going.


  // Floating golds glide to evenly spaced spots along the ceiling (by
  // their current left-to-right order) so they never stack.
  spreadGolds() {
    const golds = this.balloons
      .filter((sp) => sp.active && sp.getData('color') === 'gold' && sp.getData('goldState') !== 'fall')
      .sort((a, b) => a.x - b.x);
    if (!golds.length) return;
    const pad = B.radius + 6;
    const n = golds.length;
    const zigzag = n > 4;
    const restY = GOLD.ceilingY + B.radius;
    golds.forEach((sp, i) => {
      // i-th from the left goes to the i-th evenly spaced spot (keeps order,
      // so golds never swap targets or stack). 5-8 golds: odd spots sit one
      // row lower (zigzag), so same-row neighbors are 2 spots apart.
      const target = n === 1 ? WIDTH / 2 : pad + ((WIDTH - pad * 2) * i) / (n - 1);
      const vx = Math.max(-GOLD.steerMax, Math.min(GOLD.steerMax, (target - sp.x) * GOLD.steer));
      sp.body.setVelocityX(vx);
      if (zigzag && i % 2 === 1) {
        // Hold the lower row: steer to restY + rowGap against the helium.
        const ty = restY + GOLD.rowGap;
        sp.body.setVelocityY(Math.max(-GOLD.steerMax, Math.min(GOLD.steerMax, (ty - sp.y) * GOLD.steer)));
        return;
      }
      // Settle under the ceiling instead of bobbing.
      if (sp.y < GOLD.ceilingY + B.radius + 60 && sp.body.velocity.y > 0) sp.body.velocity.y *= 0.85;
    });
  }

  update(time, delta) {
    const now = this.time.now;
    if (this.bannerUntil && now > this.bannerUntil) {
      this.banner.setAlpha(0);
      this.bannerUntil = 0;
    }
    if (this.over || this.idle) return;
    const tune = getPlayTuning();
    const live = this.balloons.filter((s) => s.active);
    // Pending splits (5th hit, still rising) split at their current spot.
    for (const sp of live) {
      if (sp.active && sp.getData('splitting') && this.time.now >= sp.getData('splitAt')) this.splitBalloon(sp);
    }
    const chase = this.balloons.filter((s) => s.active && !s.getData('done') && !s.getData('splitting'));
    const contacts = this.player.update(now, delta, getSettings().runSpeed, chase, tune) || [];
    const seen = new Set();
    for (const contact of contacts) {
      if (!contact.sprite || !contact.sprite.active || seen.has(contact.sprite)) continue;
      seen.add(contact.sprite);
      this.hitBalloon(contact.sprite, contact.offset, contact.arm);
      if (this.over) return;
    }
    this.spreadGolds();

    // Zero balloons: no miss, no reset; the figure and HUD stay up.
    const after = this.balloons.filter((s) => s.active);
    if (!after.length) return;

    const fallen = after.filter((sprite) => balloonHitsFloor(sprite, P.groundY));
    if (!fallen.length) return;
    if (FLOOR_RESTARTS_ROUND) {
      this.endRound(fallen[0]);
      return;
    }
    for (const sprite of fallen) this.removeBalloon(sprite);
    if (!this.balloons.some((s) => s.active)) this.endRound(fallen[0]);
    else {
      this.showBanner(`${this.balloons.filter((s) => s.active).length} left`, 700);
      this.checkWin();
    }
    this.refreshHud();
  }

  // Every balloon is on the floor. Untouched round (or every round, if
  // PAUSE_AFTER_EVERY_ROUND) -> pause on Tap to play; else restart now.
  endRound(sprite) {
    const untouched = this.roundHits === 0;
    if (PAUSE_AFTER_EVERY_ROUND || (PAUSE_AFTER_UNTOUCHED_ROUND && untouched)) {
      this.pauseForTap(untouched);
      return;
    }
    this.missRound(sprite);
  }

  pauseForTap(untouched) {
    this.player.cancel();
    this.scoring.resetRound();
    bus.emit('onRoundEnd', { round: this.rounds.getRound(), reason: untouched ? 'untouched' : 'miss' });
    this.resetBalloons();
    this.idle = true;
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    const dim = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.5).setDepth(30);
    const title = this.add.text(WIDTH / 2, HEIGHT * 0.36, 'Tap to play', {
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#eceae4',
      stroke: '#0f1210',
      strokeThickness: 6,
    }).setOrigin(0.5).setDepth(31);
    const sub = this.add.text(WIDTH / 2, HEIGHT * 0.36 + 44,
      untouched ? 'The balloon hit the floor.' : 'All balloons hit the floor.', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '18px',
        color: '#9a9890',
        align: 'center',
      }).setOrigin(0.5, 0).setDepth(31);
    this.idleArt.push(dim, title, sub);
    this.tweens.add({ targets: title, scale: 1.06, duration: 700, yoyo: true, repeat: -1 });
    this.refreshHud();
  }

  resumeFromTap() {
    for (const obj of this.idleArt) {
      this.tweens.killTweensOf(obj);
      obj.destroy();
    }
    this.idleArt.length = 0;
    this.idle = false;
    this.player.cancel();
    this.lastHitAt = -Infinity;
    this.resetBalloons();
    this.rounds.start(this.rounds.getRound());
    this.showBanner(`Round ${this.rounds.getRound()}`, 1200);
    this.refreshHud();
  }

  missRound(sprite) {
    this.player.cancel();
    this.scoring.resetRound();
    this.rounds.miss({ x: sprite ? sprite.x : null, y: sprite ? sprite.y : null });
    this.showBanner('Miss', 700);
    this.refreshHud();
  }

  bindDebug() {
    if (!debugEnabled()) return;
    window.__balloonDebug = {
      state: () => ({
        round: this.rounds.getRound(),
        hits: this.scoring.hits(),
        best: this.scoring.best(),
        difficulty: getDifficulty(),
        settings: getSettings(),
        player: this.player.debugState(),
        hud: this._hud,
        balloons: this.balloons.filter((s) => s.active).map((s) => ({
          index: s.getData('index'),
          color: s.getData('color') || 'green',
          x: s.x,
          y: s.y,
          vx: s.body.velocity.x,
          vy: s.body.velocity.y,
          gravityY: s.body.gravity.y,
          hits: Number(s.getData('hits')) || 0,
          done: !!s.getData('done'),
          goldState: s.getData('goldState') || null,
          label: (() => {
            const l = s.getData('label');
            return l && l.scene ? { text: l.text, visible: l.visible, x: l.x, y: l.y } : null;
          })(),
        })),
        over: !!this.over,
        winReady: !!this.winReady,
        idle: !!this.idle,
        gold: this.goldStatus(),
        roundHits: this.roundHits,
      }),
      setDifficulty: (level) => {
        setDifficulty(level);
        this.difficultyUi?.sync();
        this.applyDifficulty(level);
        return getPreset();
      },
      hit: (offset = 0, index) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = index == null
          ? live[0]
          : live.find((s) => s.getData('index') === index) || live[index];
        if (sprite) this.hitBalloon(sprite, offset);
      },
      setPos: (x, y, index = 0) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) resetBalloon(sprite, x, y);
      },
      setPlayerX: (x) => { this.player.cancel(); this.player.setX(x); },
      runTo: (index) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) this.player.runTo(sprite);
      },
    };
  }
}

function preventPageGestures() {
  const inSettings = (event) =>
    event.target instanceof Element && event.target.closest('#difficulty, #game-over');
  const block = (event) => {
    // Let the difficulty menu receive native touch; block the rest so the
    // page itself does not scroll/zoom.
    if (inSettings(event)) return;
    event.preventDefault();
  };
  document.addEventListener('gesturestart', block, { passive: false });
  document.addEventListener('gesturechange', block, { passive: false });
  document.addEventListener('touchstart', block, { passive: false });
  document.addEventListener('touchmove', block, { passive: false });
  document.addEventListener('dblclick', block, { passive: false });
  document.addEventListener('contextmenu', block);
}

preventPageGestures();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: BACKGROUND,
  antialias: true,
  physics: {
    default: 'arcade',
    arcade: {
      // Per-body gravity on the balloon (the gas dial). World gravity stays 0
      // so the stick figure is not a physics object.
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: GameScene,
});

export { game };
