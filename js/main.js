import {
  WIDTH,
  HEIGHT,
  BACKGROUND,
  COLORS,
  player as P,
  balloon as B,
  debugEnabled,
} from './config.js?v=20261129j';
import { bus } from './events.js?v=20261129j';
import { createBalloon, resetBalloon, balloonHitsFloor } from './balloon.js?v=20261129j';
import { createPlayer } from './player.js?v=20261129j';
import { bindInput } from './input.js?v=20261129j';
import { createScoring } from './scoring.js?v=20261129j';
import { createRoundManager } from './rounds.js?v=20261129j';
import { applyArcadeBody } from './physics.js?v=20261129j';
import {
  LABELS,
  getPreset,
  getDifficulty,
  setDifficulty,
  bindDifficultyControl,
} from './difficulty.js?v=20261129j';

const HUD_ROUND_Y = 18;
const HUD_HITS_Y = 40;
const MAX_LIVE_BALLOONS = 10;
const LABEL_GAP = 10;
const LABEL_DEPTH = 12;

// Read env(safe-area-inset-top) from a CSS probe's computed padding-top.
// A registered custom property can stay at its initial 0px on iOS Safari;
// padding-top: env() on a probe element is reliable in Safari and the
// home-screen app. Falls back to 0 on desktop when the inset is missing.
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
  label.setVisible(true);
  label.setText(`${Number(sprite.getData('hits')) || 0}/5`);
  label.setPosition(sprite.x, sprite.y - B.radius - LABEL_GAP);
  label.setDepth(LABEL_DEPTH);
  return label;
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
      .text(20, HUD_ROUND_Y, '', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '15px',
        color: '#c9a227',
        letterSpacing: 2,
      })
      .setDepth(20);
    this.hudHits = this.add
      .text(20, HUD_HITS_Y, '', {
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontSize: '22px',
        color: '#eceae4',
      })
      .setDepth(20);
    this.layoutHud();
    this.scale.on('resize', () => this.layoutHud());
    this.time.delayedCall(0, () => this.layoutHud());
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
    });

    bindInput(this, {
      balloons: this.balloons,
      onTap: (sprite) => this.player.runTo(sprite),
      isPaused: () => this.over,
    });
    this.bindGameOverUi();
    this.lastHitAt = -Infinity;

    this.difficultyUi = bindDifficultyControl({
      onChange: (level) => this.applyDifficulty(level),
    });

    this.rounds.start(1);
    this.showBanner(`Round ${this.rounds.getRound()}`, 2000);
    this.refreshHud();
    this.syncHitLabels();
    // After physics so the label tracks this frame's balloon position.
    this.events.on('postupdate', () => this.syncHitLabels());
    this.sys.events.on('prerender', () => this.syncHitLabels());
    this.bindDebug();
  }

  drawGround() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.line, 1);
    g.fillRect(0, P.groundY, WIDTH, HEIGHT - P.groundY);
    g.lineStyle(1, 0x3a3e3a, 1);
    g.lineBetween(0, P.groundY, WIDTH, P.groundY);
  }

  spawnBalloon({ x, y, index }) {
    let sprite = this.pool.pop();
    if (!sprite) {
      sprite = createBalloon(this, x, y);
    } else {
      resetBalloon(sprite, x, y);
    }
    sprite.setData('index', index);
    sprite.setData('hits', 0);
    if (!this.balloons.includes(sprite)) this.balloons.push(sprite);
    ensureHitLabel(this, sprite);
    syncHitLabel(sprite);
    return sprite;
  }

  removeBalloon(sprite) {
    if (!sprite) return;
    const index = sprite.getData('index');
    if (this._pins && index != null) delete this._pins[index];
    if (sprite.body) {
      sprite.body.stop();
      sprite.body.setVelocity(0, 0);
      sprite.disableBody(true, true);
    } else {
      sprite.setActive(false).setVisible(false);
    }
    sprite.setData('hits', 0);
    hideHitLabel(sprite);
    const at = this.balloons.indexOf(sprite);
    if (at >= 0) this.balloons.splice(at, 1);
    if (!this.pool.includes(sprite)) this.pool.push(sprite);
  }

  resetBalloons() {
    for (const sprite of [...this.balloons]) this.removeBalloon(sprite);
    this.balloons.length = 0;
  }

  hitBalloon(sprite, offset, armName) {
    if (this.over) return;
    const s = getPreset();
    sprite.body.setVelocity(offset * s.sideMax, s.speedY);
    this.lastHitAt = this.time.now;
    this.player.playHit(this.time.now, armName);
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    this.scoring.registerHit();
    const personal = (Number(sprite.getData('hits')) || 0) + 1;
    if (personal >= 5) {
      sprite.setData('hits', 0);
      this.spawnFromPersonalHits();
    } else {
      sprite.setData('hits', personal);
    }
    this.refreshHud();
    this.syncHitLabels();
    bus.emit('onHit', { offset, hits: this.scoring.hits(), round: this.rounds.getRound() });
  }

  // When one balloon's own hit counter reaches 5, add one more (cap 10)
  // and reset that balloon's counter. The HUD Hits total is unchanged.
  spawnFromPersonalHits() {
    const live = this.balloons.filter((s) => s.active);
    if (live.length >= MAX_LIVE_BALLOONS) return;
    const { x, y } = this.placeNewBalloon(live);
    const nextIndex = live.reduce((m, s) => Math.max(m, Number(s.getData('index')) || 0), 0) + 1;
    this.spawnBalloon({
      index: nextIndex,
      round: this.rounds.getRound(),
      x,
      y,
    });
  }

  placeNewBalloon(live) {
    const preset = getPreset();
    const y0 = preset.spawnY;
    const minDist = B.radius * 2.4;
    const pad = B.radius + 8;
    const xs = [];
    for (let i = 0; i < MAX_LIVE_BALLOONS; i += 1) {
      xs.push(pad + ((WIDTH - pad * 2) * i) / (MAX_LIVE_BALLOONS - 1));
    }
    const ys = [y0, y0 + 52, y0 - 52, y0 + 104];
    let best = { x: WIDTH / 2, y: y0, score: -1 };
    for (const y of ys) {
      if (y < 80 || y > HEIGHT - 200) continue;
      for (const x of xs) {
        let minD = Infinity;
        for (const s of live) {
          const d = Math.hypot(s.x - x, s.y - y);
          if (d < minD) minD = d;
        }
        if (!live.length) minD = 1000;
        if (minD > best.score) best = { x, y, score: minD };
        if (minD >= minDist && y === y0) return { x, y };
      }
    }
    return { x: best.x, y: best.y };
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

  showBanner(text, ms) {
    this.banner.setText(text).setAlpha(1);
    this.bannerUntil = this.time.now + ms;
  }

  refreshHud() {
    this.hudRound.setText(`ROUND ${this.rounds.getRound()}`);
    this.hudHits.setText(`Hits ${this.scoring.hits()}   Best ${this.scoring.best()}`);
  }

  syncHitLabels() {
    const live = new Set(this.balloons.filter((s) => s.active));
    for (const sprite of this.balloons) {
      if (live.has(sprite)) {
        ensureHitLabel(this, sprite);
        syncHitLabel(sprite);
      } else {
        hideHitLabel(sprite);
      }
    }
    for (const sprite of this.pool) hideHitLabel(sprite);
  }

  applyPhysicsToAll() {
    for (const sprite of this.balloons) {
      if (sprite.active && sprite.body) {
        sprite.body.allowGravity = true;
        applyArcadeBody(sprite);
      }
    }
  }

  bindGameOverUi() {
    const root = document.getElementById('game-over');
    const btn = document.getElementById('play-again-btn');
    this.gameOverEl = root;
    this.gameOverHitsEl = document.getElementById('game-over-hits');
    this.gameOverBestEl = document.getElementById('game-over-best');
    if (!btn || !root) return;
    const go = (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.playAgain();
    };
    btn.addEventListener('pointerdown', go);
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
  }

  isPaused() {
    return !!this.over;
  }

  freezeWorld() {
    this.player.cancel();
    if (this.physics && this.physics.world) this.physics.world.pause();
    for (const sprite of this.balloons) {
      if (sprite.body) {
        sprite.body.setVelocity(0, 0);
        sprite.body.allowGravity = false;
      }
    }
  }

  gameOver() {
    if (this.over) return;
    this.over = true;
    this._pins = {};
    this.freezeWorld();
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    if (this.gameOverHitsEl) this.gameOverHitsEl.textContent = String(this.scoring.hits());
    if (this.gameOverBestEl) this.gameOverBestEl.textContent = String(this.scoring.best());
    if (this.gameOverEl) this.gameOverEl.hidden = false;
    this.syncHitLabels();
  }

  playAgain() {
    this.over = false;
    if (this.gameOverEl) this.gameOverEl.hidden = true;
    this._pins = {};
    this.player.cancel();
    this.player.setX(WIDTH / 2);
    this.lastHitAt = -Infinity;
    this.scoring.resetRound();
    this.resetBalloons();
    if (this.physics && this.physics.world) this.physics.world.resume();
    this.rounds.start(1);
    this.applyPhysicsToAll();
    this.showBanner(`Round ${this.rounds.getRound()}`, 1200);
    this.refreshHud();
    this.syncHitLabels();
  }

  applyDifficulty(level) {
    const wasOver = !!this.over;
    this.over = false;
    if (this.gameOverEl) this.gameOverEl.hidden = true;
    if (this.physics && this.physics.world) this.physics.world.resume();
    this.scoring.setLevel(level);
    this.player.cancel();
    this.player.setX(WIDTH / 2);
    this.lastHitAt = -Infinity;
    this.resetBalloons();
    this.rounds.start(this.rounds.getRound());
    this.applyPhysicsToAll();
    this.showBanner(LABELS[level] || 'Normal', 1200);
    this.refreshHud();
    this.syncHitLabels();
    if (wasOver) {
      // Changing difficulty after Game Over starts a fresh unpaused game.
    }
  }

  applyPins() {
    const pins = this._pins;
    if (!pins) return;
    for (const sprite of this.balloons) {
      if (!sprite.active) continue;
      const pin = pins[sprite.getData('index')];
      if (!pin) continue;
      sprite.setPosition(pin.x, pin.y);
      if (sprite.body) {
        sprite.body.reset(pin.x, pin.y);
        sprite.body.setVelocity(0, 0);
        sprite.body.setGravityY(0);
      }
    }
  }

  update(time, delta) {
    const now = this.time.now;
    const s = getPreset();
    this.applyPins();
    const live = this.balloons.filter((sp) => sp.active);
    if (this.over) {
      if (this.bannerUntil && now > this.bannerUntil) {
        this.banner.setAlpha(0);
        this.bannerUntil = 0;
      }
      this.syncHitLabels();
      return;
    }
    const contacts = this.player.update(now, delta, s.runSpeed, live, s.cooldownMs) || [];
    const seen = new Set();
    for (const contact of contacts) {
      if (!contact.sprite || !contact.sprite.active || seen.has(contact.sprite)) continue;
      seen.add(contact.sprite);
      this.hitBalloon(contact.sprite, contact.offset, contact.arm);
    }
    this.applyPins();


    if (this.bannerUntil && now > this.bannerUntil) {
      this.banner.setAlpha(0);
      this.bannerUntil = 0;
    }

    const fallen = [];
    for (const sprite of live) {
      if (balloonHitsFloor(sprite, P.groundY)) fallen.push(sprite);
    }
    for (const sprite of fallen) this.removeBalloon(sprite);
    const remaining = this.balloons.filter((sp) => sp.active);
    if (remaining.length === 0) this.gameOver();
    this.syncHitLabels();
  }

  bindDebug() {
    if (!debugEnabled()) return;
    window.__balloonDebug = {
      state: () => {
        this.syncHitLabels();
        return {
        over: !!this.over,
        paused: !!this.over,
        round: this.rounds.getRound(),
        hits: this.scoring.hits(),
        best: this.scoring.best(),
        difficulty: getDifficulty(),
        settings: getPreset(),
        player: this.player.debugState(),
        hud: this._hud,
        balloons: this.balloons.filter((s) => s.active).map((s) => {
          const label = s.getData('label');
          const top = s.y - B.radius;
          return {
            index: s.getData('index'),
            hits: Number(s.getData('hits')) || 0,
            x: s.x,
            y: s.y,
            vx: s.body.velocity.x,
            vy: s.body.velocity.y,
            gravityY: s.body.gravity.y,
            bodyEnable: !!(s.body && s.body.enable),
            dragX: s.body.drag.x,
            bounceY: s.body.bounce.y,
            maxVX: s.body.maxVelocity.x,
            maxVY: s.body.maxVelocity.y,
            label: label && label.scene ? {
              text: label.text,
              x: label.x,
              y: label.y,
              visible: label.visible,
              depth: label.depth,
              dx: label.x - s.x,
              dy: label.y - s.y,
              dyFromTop: label.y - top,
            } : null,
          };
        }),
      };
      },
      labels: () => {
        this.syncHitLabels();
        const rows = [];
        for (const s of [...this.balloons, ...this.pool]) {
          const label = s.getData('label');
          if (!label || !label.scene) continue;
          rows.push({
            index: s.getData('index'),
            balloonActive: !!s.active,
            balloonVisible: !!s.visible,
            text: label.text,
            visible: label.visible,
            x: label.x,
            y: label.y,
            depth: label.depth,
          });
        }
        return rows;
      },
      allBodies: () => [...this.balloons, ...this.pool].map((s) => ({
        index: s.getData('index'),
        active: s.active,
        visible: s.visible,
        bodyEnable: !!(s.body && s.body.enable),
        y: s.y,
        vy: s.body ? s.body.velocity.y : 0,
      })),
      layoutHud: () => this.layoutHud(),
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
          : live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) this.hitBalloon(sprite, offset);
      },
      miss: () => {
        const live = this.balloons.filter((s) => s.active);
        if (live[0]) this.removeBalloon(live[0]);
        if (!this.balloons.filter((s) => s.active).length) this.gameOver();
      },
      removeBalloon: (index) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) this.removeBalloon(sprite);
        if (!this.balloons.filter((s) => s.active).length) this.gameOver();
        return this.balloons.filter((s) => s.active).length;
      },
      playAgain: () => this.playAgain(),
      isPaused: () => !!this.over,
      isOver: () => !!this.over,
      setPos: (x, y, index = 0) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) resetBalloon(sprite, x, y);
      },
      spawnAt: (x, y) => {
        const live = this.balloons.filter((s) => s.active);
        if (live.length >= MAX_LIVE_BALLOONS) return null;
        const nextIndex = live.reduce((m, s) => Math.max(m, Number(s.getData('index')) || 0), 0) + 1;
        this.spawnBalloon({ index: nextIndex, round: this.rounds.getRound(), x, y });
        return nextIndex;
      },
      pin: (index, x, y) => {
        this._pins = this._pins || {};
        this._pins[index] = { x, y };
        this.applyPins();
      },
      unpin: (index) => {
        if (index == null) this._pins = {};
        else if (this._pins) delete this._pins[index];
        this.applyPhysicsToAll();
      },
      setPlayerX: (x) => this.player.setX(x),
      runTo: (index) => {
        const live = this.balloons.filter((s) => s.active);
        const sprite = live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) this.player.runTo(sprite);
      },
      log: () => this.player.getLog(),
      clearLog: () => this.player.clearLog(),
    };
  }
}

function preventPageGestures() {
  const inUi = (event) =>
    event.target instanceof Element && event.target.closest('#difficulty, #game-over');
  const block = (event) => {
    if (inUi(event)) return;
    event.preventDefault();
  };
  document.addEventListener('gesturestart', block, { passive: false });
  document.addEventListener('gesturechange', block, { passive: false });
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
