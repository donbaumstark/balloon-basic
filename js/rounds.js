import { WIDTH, balloon as B } from './config.js?v=20261129h';
import { bus } from './events.js?v=20261129h';
import { getPreset } from './difficulty.js?v=20261129h';

// Handles N balloons so later rounds can add more (and, later,
// obstacles or power-ups) without rewriting the loop. Count and
// spawn height come from the current difficulty preset.

export function createRoundManager({ spawn, resetAll, onHud }) {
  let round = 1;

  function start(nextRound = round) {
    round = nextRound;
    const preset = getPreset();
    const count = preset.balloons;
    bus.emit('onRoundStart', { round, count });
    for (let i = 0; i < count; i += 1) {
      const x = WIDTH / 2 + (i - (count - 1) / 2) * (B.radius * 2.6);
      const payload = { index: i, round, x, y: preset.spawnY };
      bus.emit('spawnBalloon', payload);
      spawn(payload);
    }
    onHud?.({ round });
  }

  function miss(info) {
    bus.emit('onMiss', { round, ...info });
    bus.emit('onRoundEnd', { round, reason: 'miss' });
    resetAll();
    start(round);
  }

  return {
    start,
    miss,
    getRound: () => round,
  };
}
