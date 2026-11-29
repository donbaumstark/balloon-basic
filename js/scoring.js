import { getDifficulty, readBest, writeBest } from './difficulty.js?v=20261129h';

export function createScoring() {
  let hits = 0;
  let level = getDifficulty();
  let best = readBest(level);

  return {
    hits: () => hits,
    best: () => best,
    level: () => level,
    setLevel(next) {
      level = next;
      best = readBest(level);
      hits = 0;
      return { hits, best };
    },
    registerHit() {
      hits += 1;
      if (hits > best) {
        best = hits;
        writeBest(best, level);
      }
      return { hits, best };
    },
    resetRound() {
      hits = 0;
      return { hits, best };
    },
  };
}
