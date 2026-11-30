import {
  WIDTH,
  HEIGHT,
  BACKGROUND,
  COLORS,
  player as P,
  debugEnabled,
} from './config.js?v=20261129l';
import { bus } from './events.js?v=20261129l';
import { createBalloon, resetBalloon, balloonHitsFloor, applyBalloonColor } from './balloon.js?v=20261129l';
import { createPlayer } from './player.js?v=20261129l';
import { bindInput } from './input.js?v=20261129l';
import { createScoring } from './scoring.js?v=20261129l';
import { createRoundManager, balloonSlot } from './rounds.js?v=20261129l';
import { applyArcadeBody } from './physics.js?v=20261129l';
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
} from './settings.js?v=20261129l';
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
} from './levels.js?v=20261129l';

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

  spawnBalloon({ x, y, index, color }) {
    const plan = colorPlan();
    const c = color || plan[index] || plan[0] || 'green';
    let sprite = this.pool.pop();
    if (!sprite) {
      sprite = createBalloon(this, x, y, c);
    } else {
      resetBalloon(sprite, x, y, c);
    }
    sprite.setData('index', index);
    applyBalloonColor(sprite, c);
    if (!this.balloons.includes(sprite)) this.balloons.push(sprite);
    applyArcadeBody(sprite);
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
    const tune = getPlayTuning();
    sprite.body.setVelocity(offset * tune.sideMax, tune.speedY);
    this.lastHitAt = this.time.now;
    this.player.playHit(this.time.now, tune);
    this.banner.setAlpha(0);
    this.bannerUntil = 0;
    this.scoring.registerHit();
    this.onLevelHit();
    this.refreshHud();
    bus.emit('onHit', { offset, hits: this.scoring.hits(), round: this.rounds.getRound() });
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

  onSettingChanged(key) {
    if (key === 'balloons' || key === 'greenCount' || key === 'yellowCount' || key === 'redCount' || key === '*') {
      this.syncBalloonCount();
    }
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

  update(time, delta) {
    const now = this.time.now;
    const tune = getPlayTuning();
    const contact = this.player.update(now, delta, getSettings().runSpeed, tune);
    if (contact && now - this.lastHitAt >= tune.cooldownMs) {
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
        this.levelHits = 0;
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
