import { WIDTH, balloon as B } from './config.js?v=20261130b';
import { bus } from './events.js?v=20261130b';

// Handles N balloons (including 0) so later rounds, obstacles, or
// power-ups can hook the same loop. Count comes from getCount() so
// a miss/reset follows the current Settings value.

export function balloonSlot(index, total) {
  const pad = B.radius + 8;
  const n = Math.max(1, total);
  const x = n === 1 ? WIDTH / 2 : pad + ((WIDTH - pad * 2) * index) / (n - 1);
  const y = B.spawnY + (index % 3) * 24;
  return { x, y };
}

export function createRoundManager({ spawn, resetAll, onHud, getCount, getColor }) {
  let round = 1;

  function spawnOne(index, total) {
    const { x, y } = balloonSlot(index, total);
    const payload = { index, round, x, y, color: getColor ? getColor(index) : undefined };
    bus.emit('spawnBalloon', payload);
    spawn(payload);
  }

  function start(nextRound = round) {
    round = nextRound;
    const count = getCount();
    bus.emit('onRoundStart', { round, count });
    for (let i = 0; i < count; i += 1) spawnOne(i, count);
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
