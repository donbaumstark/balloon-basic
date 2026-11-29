// Tiny event bus. Named hooks match the Phase One contract so later
// rounds, obstacles, and power-ups can subscribe without a rewrite.

const listeners = new Map();

function subscribe(name, fn) {
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(fn);
  return () => listeners.get(name).delete(fn);
}

export function emit(name, payload) {
  const set = listeners.get(name);
  if (!set) return;
  for (const fn of set) fn(payload);
}

export const bus = {
  onHit: (fn) => subscribe('onHit', fn),
  onMiss: (fn) => subscribe('onMiss', fn),
  onRoundStart: (fn) => subscribe('onRoundStart', fn),
  onRoundEnd: (fn) => subscribe('onRoundEnd', fn),
  spawnBalloon: (fn) => subscribe('spawnBalloon', fn),
  emit,
};
