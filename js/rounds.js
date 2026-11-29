import { balloonsForRound, WIDTH, balloon as B } from './config.js';
import { bus } from './events.js';

// Handles N balloons so later rounds can add more (and, later,
// obstacles or power-ups) without rewriting the loop. Phase one
// asks balloonsForRound() for a single balloon and a miss resets
// the current round.

export function createRoundManager({ spawn, resetAll, onHud }) {
  let round = 1;

  function start(nextRound = round) {
    round = nextRound;
    bus.emit('onRoundStart', { round, count: balloonsForRound(round) });
    const count = balloonsForRound(round);
    for (let i = 0; i < count; i += 1) {
      const x = WIDTH / 2 + (i - (count - 1) / 2) * (B.radius * 2.6);
      const payload = { index: i, round, x, y: B.spawnY };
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
