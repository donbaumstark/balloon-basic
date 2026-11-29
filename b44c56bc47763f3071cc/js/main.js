import {
  WIDTH,
  HEIGHT,
  BACKGROUND,
  COLORS,
  player as P,
  debugEnabled,
} from './config.js?v=20261129j';
import { bus } from './events.js?v=20261129j';
import { createBalloon, resetBalloon, balloonHitsFloor } from './balloon.js?v=20261129j';
import { createPlayer } from './player.js?v=20261129j';
import { bindInput } from './input.js?v=20261129j';
import { createScoring } from './scoring.js?v=20261129j';
import { createRoundManager, balloonSlot } from './rounds.js?v=20261129j';
import { applyArcadeBody } from './physics.js?v=20261129j';
import {
  DEFAULTS,
  SLIDERS,
  getSettings,
  setSetting,
  resetSettings,
  onSettingsChange,
  uiFromReal,
  realFromUi,
  snapUi,
  displayUi,
} from './settings.js?v=20261129j';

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
      getCount: () => getSettings().balloons,
    });

    bindInput(this, {
      balloons: this.balloons,
      onTap: (sprite) => this.player.runTo(sprite),
    });
    this.lastHitAt = -Infinity;

    this.bindSettings();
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
    const s = getSettings();
    sprite.body.setVelocity(offset * s.sideMax, s.speedY);
    this.lastHitAt = this.time.now;
    this.player.playHit(this.time.now);
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    this.scoring.registerHit();
    this.refreshHud();
    bus.emit('onHit', { offset, hits: this.scoring.hits(), round: this.rounds.getRound() });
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

  syncBalloonCount() {
    const want = getSettings().balloons;
    const live = this.balloons.filter((s) => s.active);
    if (live.length === want) return;
    if (want > live.length) {
      for (let i = live.length; i < want; i += 1) {
        const { x, y } = balloonSlot(i, want);
        const payload = { index: i, round: this.rounds.getRound(), x, y };
        bus.emit('spawnBalloon', payload);
        this.spawnBalloon(payload);
      }
      return;
    }
    const sorted = live.slice().sort((a, b) => (b.getData('index') ?? 0) - (a.getData('index') ?? 0));
    const toRemove = sorted.slice(0, live.length - want);
    for (const sprite of toRemove) {
      sprite.setActive(false).setVisible(false);
      sprite.body.stop();
      this.pool.push(sprite);
      const i = this.balloons.indexOf(sprite);
      if (i >= 0) this.balloons.splice(i, 1);
    }
  }

  onSettingChanged(key) {
    if (key === 'balloons' || key === '*') this.syncBalloonCount();
    if (key !== 'balloons') this.applyPhysicsToAll();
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
    for (const meta of SLIDERS) {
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
      input.step = meta.key === 'balloons' ? '1' : '0.1';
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

  update(time, delta) {
    const now = this.time.now;
    const contact = this.player.update(now, delta, getSettings().runSpeed);
    if (contact && now - this.lastHitAt >= getSettings().cooldownMs) {
      this.hitBalloon(contact.sprite, contact.offset);
    }

    const live = this.balloons.filter((s) => s.active);

    if (this.bannerUntil && now > this.bannerUntil) {
      this.banner.setAlpha(0);
      this.bannerUntil = 0;
    }

    // Zero balloons: no miss, no reset; the figure and HUD stay up.
    if (!live.length) return;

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
        player: this.player.debugState(),
        settingsOpen: !!(document.getElementById('settings') && !document.getElementById('settings').hidden),
        frame: this.game.loop.frame,
        settings: getSettings(),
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
