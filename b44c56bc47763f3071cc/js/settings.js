// Live game settings. Defaults are the exact values from config.js
// (commit 9174efc). A stored JSON blob is the source of truth; older
// keys are migrated once and then removed.

import {
  MAX_BALLOONS,
  physics as P,
  hit as HIT,
  player as PLAYER,
  secondBalloonKey,
  balloonCountKey,
  settingsStorageKey,
} from './config.js';

export const DEFAULTS = {
  balloons: 1,
  gravityY: P.gravityY,
  drag: P.drag,
  bounce: P.bounce,
  maxVelocityY: P.maxVelocityY,
  speedY: HIT.speedY,
  sideMax: HIT.sideMax,
  radius: HIT.radius,
  cooldownMs: HIT.cooldownMs,
  runSpeed: PLAYER.runSpeed,
};

export const SLIDERS = [
  { key: 'balloons', label: 'Balloons', min: 0, max: MAX_BALLOONS, step: 1 },
  { key: 'gravityY', label: 'Drop speed', min: 20, max: 400, step: 5 },
  { key: 'drag', label: 'Drag', min: 0.9, max: 1, step: 0.005 },
  { key: 'bounce', label: 'Bounce', min: 0, max: 1, step: 0.05 },
  { key: 'maxVelocityY', label: 'Max speed', min: 80, max: 800, step: 10 },
  { key: 'speedY', label: 'Hit power', min: -800, max: -40, step: 10 },
  { key: 'sideMax', label: 'Side push', min: 0, max: 500, step: 10 },
  { key: 'radius', label: 'Tap radius', min: 40, max: 200, step: 4 },
  { key: 'cooldownMs', label: 'Hit cooldown', min: 0, max: 800, step: 10 },
  { key: 'runSpeed', label: 'Run speed', min: 200, max: 900, step: 25 },
];

const listeners = new Set();
let current = { ...DEFAULTS };

function clamp(key, raw) {
  const meta = SLIDERS.find((s) => s.key === key);
  const n = Number(raw);
  if (!Number.isFinite(n)) return DEFAULTS[key];
  if (!meta) return n;
  const stepped = meta.step >= 1
    ? Math.round(n / meta.step) * meta.step
    : Math.round(n / meta.step) * meta.step;
  const v = Math.min(meta.max, Math.max(meta.min, stepped));
  // Avoid 0.9900000002 from float steps; keep drag/bounce tidy.
  if (meta.step < 1) return Number(v.toFixed(3));
  return v;
}

function migrateLegacyCount() {
  try {
    const stored = localStorage.getItem(settingsStorageKey);
    if (stored != null) {
      localStorage.removeItem(secondBalloonKey);
      localStorage.removeItem(balloonCountKey);
      return null;
    }
    const countRaw = localStorage.getItem(balloonCountKey);
    if (countRaw != null) {
      const n = clamp('balloons', countRaw);
      localStorage.removeItem(balloonCountKey);
      localStorage.removeItem(secondBalloonKey);
      return n;
    }
    const flag = localStorage.getItem(secondBalloonKey);
    if (flag != null) {
      const n = flag === 'on' ? 2 : 1;
      localStorage.removeItem(secondBalloonKey);
      return n;
    }
  } catch {
    return null;
  }
  return null;
}

function load() {
  current = { ...DEFAULTS };
  try {
    const migrated = migrateLegacyCount();
    const raw = localStorage.getItem(settingsStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const key of Object.keys(DEFAULTS)) {
          if (parsed[key] != null) current[key] = clamp(key, parsed[key]);
        }
      }
    }
    if (migrated != null && (raw == null)) current.balloons = migrated;
    // Persist after migration so legacy keys stay gone.
    localStorage.setItem(settingsStorageKey, JSON.stringify(current));
  } catch {
    current = { ...DEFAULTS };
  }
}

function save() {
  try {
    localStorage.setItem(settingsStorageKey, JSON.stringify(current));
    localStorage.removeItem(secondBalloonKey);
    localStorage.removeItem(balloonCountKey);
  } catch {
    // Private mode — keep the in-memory values only.
  }
}

load();

export function getSettings() {
  return { ...current };
}

// At the default maxVelocityY (320), this returns the exact default
// maxVelocityX (260). Other values keep the same ratio.
export function maxVelocityXFor(maxVelocityY) {
  return Math.round(P.maxVelocityX * (maxVelocityY / P.maxVelocityY));
}

export function setSetting(key, value) {
  if (!(key in DEFAULTS)) return getSettings();
  const next = clamp(key, value);
  if (current[key] === next) return getSettings();
  current[key] = next;
  save();
  for (const fn of listeners) fn(key, next, getSettings());
  return getSettings();
}

export function resetSettings() {
  current = { ...DEFAULTS };
  save();
  for (const fn of listeners) fn('*', null, getSettings());
  return getSettings();
}

export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export { MAX_BALLOONS };
