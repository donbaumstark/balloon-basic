import {
  WIDTH,
  HEIGHT,
  BACKGROUND,
  COLORS,
  player as P,
  balloon as B,
  debugEnabled,
} from './config.js';
import { bus } from './events.js';
import { createBalloon, resetBalloon, balloonHitsFloor } from './balloon.js';
import { createPlayer } from './player.js';
import { bindInput } from './input.js';
import { createScoring } from './scoring.js';
import { createRoundManager } from './rounds.js';
import { applyArcadeBody } from './physics.js';
import {
  LABELS,
  getPreset,
  getDifficulty,
  setDifficulty,
  bindDifficultyControl,
} from './difficulty.js';

const HUD_ROUND_Y = 18;
const HUD_HITS_Y = 40;

// Read env(safe-area-inset-top) once from the :root --sat custom property.
// Falls back to 0 when the env() value is missing (desktop / regular Safari).
// No DOM is added to body, so Phaser FIT is not retriggered.
function readSafeAreaTopPx() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--sat').trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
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
    // One-time inset: CSS px * displayScale (game units per CSS pixel).
    const insetPx = readSafeAreaTopPx();
    const rawScale = this.scale.displayScale && this.scale.displayScale.y;
    const displayScale = rawScale && Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;
    const insetGame = insetPx * displayScale;
    this.hudRound.setY(HUD_ROUND_Y + insetGame);
    this.hudHits.setY(HUD_HITS_Y + insetGame);
    this._hud = { roundY: HUD_ROUND_Y + insetGame, hitsY: HUD_HITS_Y + insetGame, insetPx, displayScale };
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
    });
    this.lastHitAt = -Infinity;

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

  spawnBalloon({ x, y, index }) {
    let sprite = this.pool.pop();
    if (!sprite) {
      sprite = createBalloon(this, x, y);
    } else {
      resetBalloon(sprite, x, y);
    }
    sprite.setData('index', index);
    if (!this.balloons.includes(sprite)) this.balloons.push(sprite);
    return sprite;
  }

  resetBalloons() {
    for (const sprite of this.balloons) {
      sprite.setActive(false).setVisible(false);
      sprite.body.stop();
      this.pool.push(sprite);
    }
    this.balloons.length = 0;
  }

  hitBalloon(sprite, offset) {
    const s = getPreset();
    sprite.body.setVelocity(offset * s.sideMax, s.speedY);
    this.lastHitAt = this.time.now;
    this.player.playHit(this.time.now);
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    this.scoring.registerHit();
    this.maybeSpawnSecondBalloon();
    this.refreshHud();
    bus.emit('onHit', { offset, hits: this.scoring.hits(), round: this.rounds.getRound() });
  }

  // After 5 hits in a run, add a second balloon. A miss or difficulty
  // change resets the field through rounds.start(), which still
  // begins with one balloon, so the rule starts over.
  maybeSpawnSecondBalloon() {
    if (this.scoring.hits() < 5) return;
    const live = this.balloons.filter((s) => s.active);
    if (live.length >= 2) return;
    const preset = getPreset();
    const spread = B.radius * 2.6;
    const left = WIDTH / 2 - spread / 2;
    const right = WIDTH / 2 + spread / 2;
    const firstX = live[0] ? live[0].x : WIDTH / 2;
    const x = Math.abs(firstX - right) >= Math.abs(firstX - left) ? right : left;
    this.spawnBalloon({
      index: 1,
      round: this.rounds.getRound(),
      x,
      y: preset.spawnY,
    });
  }

  showBanner(text, ms) {
    this.banner.setText(text).setAlpha(1);
    this.bannerUntil = this.time.now + ms;
  }

  refreshHud() {
    this.hudRound.setText(`ROUND ${this.rounds.getRound()}`);
    this.hudHits.setText(`Hits ${this.scoring.hits()}   Best ${this.scoring.best()}`);
  }

  applyPhysicsToAll() {
    for (const sprite of this.balloons) {
      if (sprite.active && sprite.body) applyArcadeBody(sprite);
    }
  }

  applyDifficulty(level) {
    this.scoring.setLevel(level);
    this.player.cancel();
    this.lastHitAt = -Infinity;
    this.resetBalloons();
    this.rounds.start(this.rounds.getRound());
    this.applyPhysicsToAll();
    this.showBanner(LABELS[level] || 'Normal', 1200);
    this.refreshHud();
  }

  update(time, delta) {
    const now = this.time.now;
    const s = getPreset();
    const contact = this.player.update(now, delta, s.runSpeed);
    if (contact && now - this.lastHitAt >= s.cooldownMs) {
      this.hitBalloon(contact.sprite, contact.offset);
    }

    const live = this.balloons.filter((s) => s.active);

    if (this.bannerUntil && now > this.bannerUntil) {
      this.banner.setAlpha(0);
      this.bannerUntil = 0;
    }

    for (const sprite of live) {
      if (balloonHitsFloor(sprite, P.groundY)) {
        this.player.cancel();
        this.scoring.resetRound();
        this.rounds.miss({ x: sprite.x, y: sprite.y });
        this.showBanner('Miss', 700);
        this.refreshHud();
        break;
      }
    }
  }

  bindDebug() {
    if (!debugEnabled()) return;
    window.__balloonDebug = {
      state: () => ({
        round: this.rounds.getRound(),
        hits: this.scoring.hits(),
        best: this.scoring.best(),
        difficulty: getDifficulty(),
        settings: getPreset(),
        player: this.player.debugState(),
        hud: this._hud,
        balloons: this.balloons.filter((s) => s.active).map((s) => ({
          x: s.x,
          y: s.y,
          vx: s.body.velocity.x,
          vy: s.body.velocity.y,
          gravityY: s.body.gravity.y,
          dragX: s.body.drag.x,
          bounceY: s.body.bounce.y,
          maxVX: s.body.maxVelocity.x,
          maxVY: s.body.maxVelocity.y,
        })),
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
          : live.find((s) => s.getData('index') === index) || live[index] || live[0];
        if (sprite) this.hitBalloon(sprite, offset);
      },
      miss: () => {
        this.player.cancel();
        this.scoring.resetRound();
        this.rounds.miss({ debug: true });
        this.showBanner('Miss', 700);
        this.refreshHud();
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
  const inUi = (event) =>
    event.target instanceof Element && event.target.closest('#difficulty');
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
