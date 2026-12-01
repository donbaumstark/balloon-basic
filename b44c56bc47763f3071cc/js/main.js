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
  ADMIN_VERSION,
  HIT_ASSIST,
} from './config.js?v=20261130k';
import { bus } from './events.js?v=20261130k';
import {
  createBalloon,
  resetBalloon,
  balloonHitsFloor,
  applyBalloonColor,
  radiusOf,
  radiusFor,
  drawGem,
  STONE_COLORS,
  BALLOON_PALETTE,
} from './balloon.js?v=20261130k';
import { createPlayer } from './player.js?v=20261130k';
import { bindInput } from './input.js?v=20261130k';
import { createScoring } from './scoring.js?v=20261130k';
import { createRoundManager, balloonSlot } from './rounds.js?v=20261130k';
import { applyArcadeBody } from './physics.js?v=20261130k';
import {
  DEFAULTS,
  SLIDERS,
  getSettings,
  getPlayTuning,
  colorPlan,
  colorPhysics,
  setSetting,
  resetSettings,
  onSettingsChange,
  uiFromReal,
  realFromUi,
  snapUi,
  displayUi,
} from './settings.js?v=20261130k';
import {
  getLevelState,
  onLevelsChange,
  addLevelFromSliders,
  updateLevelFromSliders,
  setLevelHits,
  loadLevelIntoSliders,
  deleteLevel,
  moveLevel,
  startLevels,
  goToLevel,
  advanceLevel,
  stopLevels,
} from './levels.js?v=20261130k';

// ---- Per-balloon hit counter (0-5), ported from public 0697599 ----
const LABEL_GAP = 4;
const LABEL_DEPTH = 15;

function ensureHitLabel(scene, sprite) {
  let label = sprite.getData('label');
  if (!label || !label.scene) {
    label = scene.add
      .text(sprite.x, sprite.y - radiusOf(sprite) - LABEL_GAP, '0/5', {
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
  // Golds (helium cores at the ceiling, 1.6): counter sits just under the
  // core so the stone inside stays visible. Others: above the balloon.
  const r = radiusOf(sprite);
  const top = sprite.y - r - LABEL_GAP;
  if (sprite.getData('color') === 'gold') {
    label.setOrigin(0.5, 0);
    label.setPosition(sprite.x, sprite.y + r + 4);
  } else if (top - 22 < 0) {
    label.setOrigin(0.5, 0);
    label.setPosition(sprite.x, sprite.y + r + LABEL_GAP + 8);
  } else {
    label.setOrigin(0.5, 1);
    label.setPosition(sprite.x, top);
  }
  label.setDepth(LABEL_DEPTH);
  return label;
}

// ---- Win art: drawn in code, no outside assets ----
// 1.6: open palm, white outline, no glove (Don's pick, Nov 30 ET:
// design/infinity-stone-option1-open-palm.jpg). Five sockets in an arc
// across the palm, one per stone. Returns socket positions relative to
// the container.
function drawPalm(g) {
  const line = (w, a) => g.lineStyle(w, 0xffffff, a);
  const palmPts = [
    { x: -62, y: -36 }, { x: 64, y: -36 }, { x: 70, y: 40 }, { x: 52, y: 92 },
    { x: -44, y: 92 }, { x: -64, y: 50 },
  ];
  const fingers = [
    { x: -62, w: 28, h: 78 },
    { x: -30, w: 28, h: 98 },
    { x: 2, w: 28, h: 100 },
    { x: 34, w: 26, h: 84 },
  ];
  const thumb = [
    { x: -64, y: 50 }, { x: -104, y: 6 }, { x: -118, y: -26 }, { x: -100, y: -38 },
    { x: -80, y: -14 }, { x: -62, y: 4 },
  ];
  for (const [w, a] of [[12, 0.12], [4, 0.95]]) {
    line(w, a);
    g.fillStyle(0xffffff, a === 0.95 ? 0.05 : 0);
    g.fillPoints(palmPts, true);
    g.strokePoints(palmPts, true);
    for (const f of fingers) g.strokeRoundedRect(f.x, -36 - f.h, f.w, f.h + 8, 13);
    g.strokePoints(thumb, true);
    // wrist
    g.lineBetween(-44, 92, -40, 132);
    g.lineBetween(52, 92, 48, 132);
  }
  const slots = [-56, -28, 0, 28, 56].map((x) => ({
    x,
    y: 4 + Math.round(((x / 56) ** 2) * 16),
  }));
  for (const sl of slots) {
    g.fillStyle(0x000000, 0.45);
    g.fillCircle(sl.x, sl.y, 12);
    g.lineStyle(2, 0xffffff, 0.8);
    g.strokeCircle(sl.x, sl.y, 12);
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

    this.add
      .text(WIDTH - 8, HEIGHT - 6, `admin v${ADMIN_VERSION}`, {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '11px',
        color: '#9a9890',
      })
      .setOrigin(1, 1)
      .setDepth(20);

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

    this.levelHits = 0;
    this.bindSettings();
    this.bindLevels();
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
    // 1.6: each helium core carries its own stone (lowest free of 0-4).
    let stone = null;
    if (c === 'gold') {
      const used = new Set(
        this.balloons
          .filter((sp) => sp !== sprite && sp.active && sp.getData('color') === 'gold')
          .map((sp) => sp.getData('stone')),
      );
      stone = 0;
      while (used.has(stone)) stone += 1;
    }
    applyBalloonColor(sprite, c, stone);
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
  // 1.6: the outer skin bursts: shreds of the parent color fly out and a
  // ring fades, then the smaller balloons inside launch from that spot.
  popSkin(x, y, color, r) {
    const pal = BALLOON_PALETTE[color] || BALLOON_PALETTE.green;
    const ring = this.add.circle(x, y, r, pal.fill, 0).setStrokeStyle(4, pal.fill, 0.9).setDepth(6);
    this.tweens.add({
      targets: ring, scale: 1.6, alpha: 0, duration: 260, ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });
    const n = 9;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const shred = this.add
        .triangle(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 0, 0, 10, 3, 3, 11, pal.fill)
        .setDepth(6)
        .setRotation(a);
      this.tweens.add({
        targets: shred,
        x: x + Math.cos(a) * (r + 40),
        y: y + Math.sin(a) * (r + 40) + 18,
        rotation: a + 3,
        alpha: 0,
        duration: 380,
        ease: 'Cubic.Out',
        onComplete: () => shred.destroy(),
      });
    }
  }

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
    this.popSkin(x, y, color, radiusOf(sprite));
    this.removeBalloon(sprite);
    const kids = [];
    // Which child gets the faster launch alternates each split.
    this.splitFlip = !this.splitFlip;
    for (const dir of room >= 2 ? [-1, 1] : [0]) {
      const cr = radiusFor(next);
      const cx = Math.max(cr, Math.min(WIDTH - cr, x + dir * SPLIT.offset));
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
    // 1.7 (Don, Nov 30 7:12 PM ET): short-round check removed. A fallen
    // balloon only removes itself; play continues with whatever is left.
    // Score is now the most balloons in the air at once.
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
    this.onLevelHit();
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

  // ---- Win: each core's stone flies to the open palm (1.6) ----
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

    const glove = this.add.container(WIDTH / 2, HEIGHT * 0.52).setDepth(31).setAlpha(0).setScale(0.6);
    const gg = this.add.graphics();
    const slots = drawPalm(gg);
    glove.add(gg);
    art.push(glove);

    const stones = [];
    const stoneSlot = [];
    // 1.6: each core's own stone flies out of it to its socket on the palm.
    const usedSlots = new Set();
    golds.slice(0, slots.length).forEach((sp, i) => {
      let st = Number(sp.getData('stone'));
      if (!Number.isInteger(st) || st < 0 || st >= slots.length || usedSlots.has(st)) {
        st = 0;
        while (usedSlots.has(st)) st += 1;
      }
      usedSlots.add(st);
      const c = this.add.container(sp.x, sp.y).setDepth(32).setScale(0.45);
      const g = this.add.graphics();
      drawGem(g, 0, 0, 16, STONE_COLORS[st % STONE_COLORS.length]);
      c.add(g);
      art.push(c);
      stones.push(c);
      stoneSlot.push(st);
    });
    for (const sp of golds) {
      hideHitLabel(sp);
      this.tweens.add({ targets: sp, alpha: 0, scale: 1.4, duration: 450 });
    }
    for (const c of stones) this.tweens.add({ targets: c, scale: 1.6, duration: 450, ease: 'Back.Out' });
    this.time.delayedCall(700, () => {
      this.tweens.add({ targets: glove, alpha: 1, scale: 1, duration: 600, ease: 'Back.Out' });
      stones.forEach((c, i) => {
        const sl = slots[stoneSlot[i]];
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
    const sub = this.add.text(WIDTH / 2, HEIGHT * 0.17 + 46, 'Every gold hit 5 times.\nAll five stones are in the palm.', {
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
    this.levelHits = 0;
    this.resetBalloons();
    this.rounds.start(this.rounds.getRound() + 1);
    this.showBanner(`Round ${this.rounds.getRound()}`, 1500);
    this.refreshHud();
  }

  showBanner(text, ms) {
    this.banner.setText(text).setAlpha(1);
    this.bannerUntil = this.time.now + ms;
  }

  refreshHud() {
    const lv = getLevelState();
    if (lv.playing) {
      this.hudRound.setText(`LEVEL ${lv.number}/${lv.total}   ${this.levelHits}/${lv.hitsToAdvance}`);
    } else {
      this.hudRound.setText(`ROUND ${this.rounds.getRound()}`);
    }
    const gs = this.goldStatus ? this.goldStatus() : null;
    if (gs && gs.golds) this.hudRound.setText(`${this.hudRound.text}   GOLD ${gs.done}/${GOLD_TARGET}`);
    this.hudHits.setText(`Hits ${this.scoring.hits()}   Best ${this.scoring.best()}`);
  }

  applyPhysicsToAll() {
    for (const sprite of this.balloons) {
      if (sprite.active && sprite.body) applyArcadeBody(sprite);
    }
  }

  syncBalloonCount() {
    const plan = colorPlan();
    const want = plan.length;
    const live = this.balloons.filter((s) => s.active);
    const have = { green: [], yellow: [], red: [] };
    for (const sprite of live) {
      const c = sprite.getData('color') || 'green';
      (have[c] || have.green).push(sprite);
    }
    const wantN = { green: 0, yellow: 0, red: 0 };
    for (const c of plan) wantN[c] += 1;
    for (const color of ['green', 'yellow', 'red']) {
      while (have[color].length > wantN[color]) {
        const sprite = have[color].pop();
        sprite.setActive(false).setVisible(false);
        sprite.body.stop();
        this.pool.push(sprite);
        const i = this.balloons.indexOf(sprite);
        if (i >= 0) this.balloons.splice(i, 1);
      }
    }
    const liveNow = this.balloons.filter((s) => s.active);
    if (liveNow.length === want) {
      this.applyPhysicsToAll();
      return;
    }
    for (let i = liveNow.length; i < want; i += 1) {
      const { x, y } = balloonSlot(i, want);
      const payload = { index: i, round: this.rounds.getRound(), x, y, color: plan[i] };
      bus.emit('spawnBalloon', payload);
      this.spawnBalloon(payload);
    }
    this.applyPhysicsToAll();
  }

  // Chain mode: color/balloon-count sliders no longer reset the live
  // balloon set during play (syncBalloonCount is kept for the debug hook
  // only). Speed and play sliders still apply live.
  onSettingChanged() {
    this.applyPhysicsToAll();
  }

  formatValue(key, value) {
    const meta = SLIDERS.find((s) => s.key === key);
    if (!meta) return String(value);
    return displayUi(meta, value);
  }

  bindSettings() {
    const root = document.getElementById('settings');
    const btn = document.getElementById('settings-btn');
    const closeBtn = document.getElementById('settings-close');
    const resetBtn = document.getElementById('settings-reset');
    const mount = document.getElementById('settings-sliders');
    if (!root || !btn || !closeBtn || !resetBtn || !mount) return;

    mount.replaceChildren();
    const rows = {};
    let lastGroup = null;
    for (const meta of SLIDERS) {
      if (meta.group && meta.group !== lastGroup) {
        const heading = document.createElement('h3');
        heading.className = 'settings-group';
        heading.textContent = meta.group;
        mount.append(heading);
        lastGroup = meta.group;
      }
      const row = document.createElement('label');
      row.className = 'settings-row';
      const name = document.createElement('span');
      name.className = 'settings-name';
      name.textContent = meta.label;
      const value = document.createElement('span');
      value.className = 'settings-value';
      value.dataset.key = meta.key;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '10';
      // 0.1 lets an unsnapped default sit on its one-decimal mark (e.g. 4.2).
      // Moving the slider snaps to uiStep (0.5, or 1 for Balloons).
      input.step = (meta.uiStep ?? 0.5) >= 1 ? '1' : '0.1';
      input.id = `setting-${meta.key}`;
      input.setAttribute('aria-label', meta.label);
      input.addEventListener('input', () => {
        const ui = snapUi(meta, input.value);
        setSetting(meta.key, realFromUi(meta, ui));
        this.syncSettingsUI();
      });
      // Stop the control itself from falling through; overlay is outside the canvas.
      input.addEventListener('pointerdown', (event) => event.stopPropagation());
      row.append(name, value, input);
      mount.append(row);
      rows[meta.key] = { input, value, meta };
    }
    this.settingRows = rows;

    const stop = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    const open = () => {
      // Game keeps running; sliders apply live.
      root.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      this.syncSettingsUI();
    };
    const close = () => {
      root.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    };

    this.openSettings = open;
    this.closeSettings = close;

    btn.addEventListener('pointerdown', (event) => {
      stop(event);
      if (root.hidden) open();
      else close();
    });
    closeBtn.addEventListener('pointerdown', (event) => {
      stop(event);
      close();
    });
    resetBtn.addEventListener('pointerdown', (event) => {
      stop(event);
      resetSettings();
      this.syncSettingsUI();
    });

    this.syncSettingsUI();
    onSettingsChange((key) => this.onSettingChanged(key));
  }

  syncSettingsUI() {
    const s = getSettings();
    const rows = this.settingRows || {};
    for (const [key, row] of Object.entries(rows)) {
      row.input.value = this.formatValue(key, s[key]);
      row.value.textContent = this.formatValue(key, s[key]);
    }
  }

  // Level play: each hit counts toward the current level's target.
  // Reaching it moves to the next level (a miss restarts the count on
  // the same level). On the last level play just keeps going.
  onLevelHit() {
    const lv = getLevelState();
    if (!lv.playing) return;
    this.levelHits += 1;
    if (this.levelHits < lv.hitsToAdvance) return;
    const next = advanceLevel();
    if (next != null) {
      this.levelHits = 0;
      this.showBanner(`Level ${next}`, 1500);
    } else if (this.levelHits === lv.hitsToAdvance) {
      this.showBanner('All levels done', 2000);
    }
    this.syncSettingsUI();
  }

  bindLevels() {
    const mount = document.getElementById('settings-levels');
    if (!mount) return;
    const pct = (key, real) => this.formatValue(key, real);
    const button = (text, fn, cls) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      if (cls) b.className = cls;
      b.addEventListener('click', (event) => {
        event.stopPropagation();
        fn();
        this.syncSettingsUI();
        this.refreshHud();
        render();
      });
      return b;
    };
    const render = () => {
      const lv = getLevelState();
      mount.replaceChildren();
      const heading = document.createElement('h3');
      heading.className = 'settings-group';
      heading.textContent = 'Levels';
      const help = document.createElement('p');
      help.className = 'levels-help';
      help.textContent = lv.playing
        ? `Playing Level ${lv.number} of ${lv.total}. Stop puts your sliders back.`
        : 'Set the Colors and Play sliders, then Add level. Repeat for each level, then Play levels.';
      const top = document.createElement('div');
      top.className = 'levels-actions';
      top.append(button('Add level from sliders', () => addLevelFromSliders(), 'levels-add'));
      if (lv.playing) {
        top.append(button('Stop levels', () => { stopLevels(); this.levelHits = 0; }, 'levels-stop'));
      } else if (lv.total) {
        top.append(button('Play levels', () => {
          if (startLevels()) {
            this.levelHits = 0;
            this.showBanner('Level 1', 1500);
          }
        }, 'levels-play'));
      }
      mount.append(heading, help, top);
      lv.levels.forEach((level, i) => {
        const v = level.values;
        const card = document.createElement('div');
        card.className = 'level-card' + (lv.playing && lv.index === i ? ' level-current' : '');
        card.dataset.level = String(level.number);
        const title = document.createElement('div');
        title.className = 'level-title';
        title.textContent = `Level ${level.number}`;
        const sum = document.createElement('div');
        sum.className = 'level-summary';
        sum.textContent = `Green ${v.greenCount ?? 0} @ ${pct('greenSpeed', v.greenSpeed)}, `
          + `Yellow ${v.yellowCount ?? 0} @ ${pct('yellowSpeed', v.yellowSpeed)}, `
          + `Red ${v.redCount ?? 0} @ ${pct('redSpeed', v.redSpeed)} · `
          + `Arm ${pct('armSpeed', v.armSpeed)}, Hit ${pct('hitStrength', v.hitStrength)}, `
          + `Intensity ${pct('intensity', v.intensity)}, Fatigue ${pct('fatigue', v.fatigue)}`;
        const hitsRow = document.createElement('label');
        hitsRow.className = 'level-hits';
        hitsRow.textContent = i === lv.levels.length - 1 ? 'Hits to finish ' : 'Hits to next level ';
        const hits = document.createElement('input');
        hits.type = 'number';
        hits.min = '1';
        hits.max = '999';
        hits.inputMode = 'numeric';
        hits.value = String(level.hitsToAdvance);
        hits.addEventListener('change', () => {
          setLevelHits(i, hits.value);
          this.refreshHud();
          render();
        });
        hitsRow.append(hits);
        const row = document.createElement('div');
        row.className = 'levels-actions';
        if (lv.playing) {
          row.append(button('Jump here', () => { goToLevel(i); this.levelHits = 0; this.showBanner(`Level ${i + 1}`, 1500); }));
        } else {
          row.append(button('Load', () => loadLevelIntoSliders(i)));
        }
        row.append(
          button('Save sliders', () => updateLevelFromSliders(i)),
          button('↑', () => moveLevel(i, -1)),
          button('↓', () => moveLevel(i, 1)),
          button('Delete', () => {
            if (window.confirm(`Delete Level ${i + 1}?`)) deleteLevel(i);
          }),
        );
        card.append(title, sum, hitsRow, row);
        mount.append(card);
      });
    };
    this.renderLevels = render;
    onLevelsChange(() => render());
    render();
  }

  // Floating golds glide to evenly spaced spots along the ceiling (by
  // their current left-to-right order) so they never stack.
  spreadGolds() {
    const golds = this.balloons
      .filter((sp) => sp.active && sp.getData('color') === 'gold' && sp.getData('goldState') !== 'fall')
      .sort((a, b) => a.x - b.x);
    if (!golds.length) return;
    const gr = radiusFor('gold');
    const pad = gr + 6;
    const n = golds.length;
    const zigzag = n > 4;
    const restY = GOLD.ceilingY + gr;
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
      if (sp.y < GOLD.ceilingY + gr + 60 && sp.body.velocity.y > 0) sp.body.velocity.y *= 0.85;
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
    this.levelHits = 0;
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
    this.levelHits = 0;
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
        player: this.player.debugState(),
        settingsOpen: !!(document.getElementById('settings') && !document.getElementById('settings').hidden),
        frame: this.game.loop.frame,
        settings: getSettings(),
        playTuning: getPlayTuning(),
        colorPlan: colorPlan(),
        defaults: { ...DEFAULTS },
        sliderUi: Object.fromEntries(SLIDERS.map((meta) => {
          const real = getSettings()[meta.key];
          return [meta.key, {
            label: meta.label,
            real,
            ui: displayUi(meta, real),
            uiExact: uiFromReal(meta, real),
            realAt0: realFromUi(meta, 0),
            realAt5: realFromUi(meta, 5),
            realAt10: realFromUi(meta, 10),
            invert: !!meta.invert,
          }];
        })),
        balloons: this.balloons.filter((s) => s.active).map((s) => ({
          index: s.getData('index'),
          color: s.getData('color') || 'green',
          x: s.x,
          y: s.y,
          vx: s.body.velocity.x,
          vy: s.body.velocity.y,
          gravityY: s.body.gravity.y,
          dragX: s.body.drag.x,
          bounceY: s.body.bounce.y,
          maxVX: s.body.maxVelocity.x,
          maxVY: s.body.maxVelocity.y,
          hits: Number(s.getData('hits')) || 0,
          done: !!s.getData('done'),
          goldState: s.getData('goldState') || null,
          r: radiusOf(s),
          stone: s.getData('stone'),
          bodyR: s.body.halfWidth,
          label: (() => {
            const l = s.getData('label');
            return l && l.scene ? { text: l.text, visible: l.visible, x: l.x, y: l.y } : null;
          })(),
        })),
        over: !!this.over,
        winReady: !!this.winReady,
        gold: this.goldStatus(),
        floorRestartsRound: FLOOR_RESTARTS_ROUND,
        idle: !!this.idle,
        version: ADMIN_VERSION,
        lastSpawnX: this.lastSpawnX,
        roundHits: this.roundHits,
      }),
      fps: () => this.game.loop.actualFps,
      settings: () => getSettings(),
      setSetting: (key, value) => {
        const s = setSetting(key, value);
        this.syncSettingsUI();
        return s;
      },
      resetSettings: () => {
        const s = resetSettings();
        this.syncSettingsUI();
        return s;
      },
      levels: {
        state: () => ({ ...getLevelState(), levelHits: this.levelHits }),
        addFromSliders: (hits) => { const n = addLevelFromSliders(hits); this.renderLevels?.(); return n; },
        play: () => { const ok = startLevels(); this.levelHits = 0; this.syncSettingsUI(); this.refreshHud(); this.renderLevels?.(); return ok; },
        stop: () => { stopLevels(); this.levelHits = 0; this.syncSettingsUI(); this.refreshHud(); this.renderLevels?.(); },
      },
      openSettings: () => this.openSettings?.(),
      closeSettings: () => this.closeSettings?.(),
      hit: (offset = 0, index) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = index == null
          ? live[0]
          : live.find((s) => s.getData('index') === index) || live[index];
        if (sprite) this.hitBalloon(sprite, offset);
      },
      miss: () => {
        this.player.cancel();
        this.scoring.resetRound();
        this.levelHits = 0;
        this.rounds.miss({ debug: true });
        this.showBanner('Miss', 700);
        this.refreshHud();
      },
      // Chain-mode test helpers (admin ?debug only; no effect otherwise).
      chain: {
        // Put a balloon one hit from its split/finish (hits = 4).
        setHits: (index, n) => {
          const sp = this.balloons.find((b) => b.active && b.getData('index') === index);
          if (sp) sp.setData('hits', Math.max(0, Math.min(HITS_TO_SPLIT - 1, Number(n) || 0)));
          this.syncHitLabels();
          return !!sp;
        },
        tap: (index) => {
          const sp = this.balloons.find((b) => b.active && b.getData('index') === index);
          if (sp) this.onBalloonTap(sp);
          return !!sp;
        },
        // Hit every live, unfinished balloon of a color n times via hitBalloon.
        hitAll: (color, n = 1) => {
          for (let k = 0; k < n; k += 1) {
            for (const sp of this.balloons.filter((b) => b.active && !b.getData('done') && (!color || b.getData('color') === color))) {
              this.hitBalloon(sp, 0);
            }
          }
          return this.goldStatus();
        },
        restart: () => this.restartAfterWin(),
        setPlayerX: (x) => { this.player.cancel(); this.player.setX(x); },
        setVel: (index, vx, vy) => {
          const sp = this.balloons.find((b) => b.active && b.getData('index') === index);
          if (sp) sp.body.setVelocity(vx, vy);
          return !!sp;
        },
      },
      setPos: (x, y, index = 0) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) resetBalloon(sprite, x, y);
      },
    };
  }
}

function preventPageGestures() {
  const inSettings = (event) =>
    event.target instanceof Element && event.target.closest('#settings, #chrome');
  const block = (event) => {
    // Let Settings sliders and the gear receive native touch (iOS range inputs
    // need touchmove). Block the rest so the page itself does not scroll/zoom.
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
