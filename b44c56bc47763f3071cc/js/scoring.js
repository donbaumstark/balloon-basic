import { storageKey } from './config.js?v=20261130g';

function readBest() {
  try {
    const n = Number(localStorage.getItem(storageKey));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function writeBest(n) {
  try {
    localStorage.setItem(storageKey, String(n));
  } catch {
    // Private mode or blocked storage — keep the in-memory best only.
  }
}

export function createScoring() {
  let hits = 0;
  let best = readBest();

  return {
    hits: () => hits,
    best: () => best,
    registerHit() {
      hits += 1;
      if (hits > best) {
        best = hits;
        writeBest(best);
      }
      return { hits, best };
    },
    resetRound() {
      hits = 0;
      return { hits, best };
    },
  };
}
