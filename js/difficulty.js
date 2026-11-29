// Easy / Normal / Hard presets. Normal is the exact Phase One
// defaults from config.js. The choice is stored per device;
// best scores are kept per level so an Easy run cannot replace
// a Hard one.

import {
  physics as P,
  hit as HIT,
  player as PLAYER,
  balloon as B,
  storageKey,
} from './config.js?v=20261129f';

export const LEVELS = ['easy', 'normal', 'hard'];
export const LABELS = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
export const difficultyKey = 'balloon-basic-difficulty';
export const bestsKey = 'balloon-basic-bests';

function maxVelocityXFor(maxVelocityY) {
  return Math.round(P.maxVelocityX * (maxVelocityY / P.maxVelocityY));
}

export const PRESETS = {
  easy: {
    balloons: 1,
    gravityY: 90,
    drag: 0.99,
    bounce: 0.7,
    maxVelocityY: 280,
    maxVelocityX: maxVelocityXFor(280),
    speedY: -400,
    sideMax: 160,
    radius: 128,
    cooldownMs: 120,
    runSpeed: 650,
    spawnY: 220,
  },
  normal: {
    balloons: 1,
    gravityY: P.gravityY,
    drag: P.drag,
    bounce: P.bounce,
    maxVelocityY: P.maxVelocityY,
    maxVelocityX: P.maxVelocityX,
    speedY: HIT.speedY,
    sideMax: HIT.sideMax,
    radius: HIT.radius,
    cooldownMs: HIT.cooldownMs,
    runSpeed: PLAYER.runSpeed,
    spawnY: B.spawnY,
  },
  hard: {
    balloons: 1,
    gravityY: 230,
    drag: 0.99,
    bounce: 0.7,
    maxVelocityY: 400,
    maxVelocityX: maxVelocityXFor(400),
    speedY: -300,
    sideMax: 300,
    radius: 72,
    cooldownMs: 220,
    runSpeed: 350,
    spawnY: 340,
  },
};

function isLevel(value) {
  return LEVELS.includes(value);
}

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode — keep the in-memory value only.
  }
}

function loadBests() {
  const bests = { easy: 0, normal: 0, hard: 0 };
  const stored = readJson(bestsKey);
  if (stored && typeof stored === 'object') {
    for (const level of LEVELS) {
      const n = Number(stored[level]);
      if (Number.isFinite(n) && n > 0) bests[level] = n;
    }
  }
  try {
    const legacy = Number(localStorage.getItem(storageKey));
    if (Number.isFinite(legacy) && legacy > bests.normal) bests.normal = legacy;
  } catch {
    // Ignore blocked storage.
  }
  return bests;
}

let current = 'normal';
let bests = { easy: 0, normal: 0, hard: 0 };

function load() {
  bests = loadBests();
  try {
    const stored = localStorage.getItem(difficultyKey);
    current = isLevel(stored) ? stored : 'normal';
  } catch {
    current = 'normal';
  }
}

load();

export function getDifficulty() {
  return current;
}

export function setDifficulty(level) {
  if (!isLevel(level)) return current;
  current = level;
  try {
    localStorage.setItem(difficultyKey, level);
  } catch {
    // Private mode — keep the in-memory value only.
  }
  return current;
}

export function getPreset(level = current) {
  return { ...PRESETS[isLevel(level) ? level : 'normal'] };
}

export function readBest(level = current) {
  return bests[isLevel(level) ? level : 'normal'] || 0;
}

export function writeBest(n, level = current) {
  const key = isLevel(level) ? level : 'normal';
  const value = Number(n);
  if (!Number.isFinite(value) || value < 0) return readBest(key);
  if (value > bests[key]) bests[key] = value;
  writeJson(bestsKey, bests);
  return bests[key];
}

export function bindDifficultyControl({ onChange } = {}) {
  const btn = document.getElementById('difficulty-btn');
  const menu = document.getElementById('difficulty-menu');
  if (!btn || !menu) return;

  const sync = () => {
    const level = getDifficulty();
    btn.textContent = LABELS[level];
    btn.setAttribute('aria-label', `Difficulty: ${LABELS[level]}`);
    for (const item of menu.querySelectorAll('[data-level]')) {
      item.setAttribute('aria-checked', item.dataset.level === level ? 'true' : 'false');
    }
  };

  const open = () => {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  };

  const stop = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  btn.addEventListener('pointerdown', (event) => {
    stop(event);
    if (menu.hidden) open();
    else close();
  });

  menu.addEventListener('pointerdown', (event) => {
    const item = event.target.closest('[data-level]');
    if (!item) return;
    stop(event);
    const level = item.dataset.level;
    close();
    if (!isLevel(level) || level === getDifficulty()) return;
    setDifficulty(level);
    sync();
    onChange?.(level);
  });

  document.addEventListener('pointerdown', () => {
    if (!menu.hidden) close();
  });

  sync();
  return { sync, close };
}
