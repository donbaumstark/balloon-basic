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
  EASY_RUN_SPEED,
} from './config.js?v=20261130e';

// One-time bump (Nov 30 2026): a stored Run speed still at the old 450
// default moves to EASY_RUN_SPEED. A speed you set yourself is kept.
const runSpeedBumpKey = 'balloon-admin-runspeed-bump';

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
  runSpeed: EASY_RUN_SPEED,
  greenCount: 1,
  yellowCount: 0,
  redCount: 0,
  greenSpeed: P.gravityY,
  yellowSpeed: 250,
  redSpeed: 350,
  armSpeed: 5,
  hitStrength: 5,
  intensity: 5,
  fatigue: 0,
};


export const SLIDERS = [
  { key: 'balloons', label: 'Balloons', min: 0, max: MAX_BALLOONS, step: 1, uiStep: 1 },
  { key: 'gravityY', label: 'Drop speed', min: 20, max: 400, step: 5, uiStep: 0.5 },
  { key: 'drag', label: 'Drag', min: 0.9, max: 1, step: 0.005, uiStep: 0.5 },
  { key: 'bounce', label: 'Bounce', min: 0, max: 1, step: 0.05, uiStep: 0.5 },
  { key: 'maxVelocityY', label: 'Max speed', min: 80, max: 800, step: 10, uiStep: 0.5 },
  { key: 'speedY', label: 'Hit power', min: -800, max: -40, step: 10, uiStep: 0.5, invert: true },
  { key: 'sideMax', label: 'Side push', min: 0, max: 500, step: 10, uiStep: 0.5 },
  { key: 'radius', label: 'Tap radius', min: 40, max: 200, step: 4, uiStep: 0.5 },
  { key: 'cooldownMs', label: 'Hit cooldown', min: 0, max: 800, step: 10, uiStep: 0.5 },
  { key: 'runSpeed', label: 'Run speed', min: 200, max: 900, step: 25, uiStep: 0.5 },
  { key: 'greenCount', label: 'Green balloons', min: 0, max: MAX_BALLOONS, step: 1, uiStep: 1, group: 'Colors' },
  { key: 'yellowCount', label: 'Yellow balloons', min: 0, max: MAX_BALLOONS, step: 1, uiStep: 1, group: 'Colors' },
  { key: 'redCount', label: 'Red balloons', min: 0, max: MAX_BALLOONS, step: 1, uiStep: 1, group: 'Colors' },
  { key: 'greenSpeed', label: 'Green speed', min: 20, max: 400, step: 5, uiStep: 0.5, group: 'Colors' },
  { key: 'yellowSpeed', label: 'Yellow speed', min: 20, max: 400, step: 5, uiStep: 0.5, group: 'Colors' },
  { key: 'redSpeed', label: 'Red speed', min: 20, max: 400, step: 5, uiStep: 0.5, group: 'Colors' },
  { key: 'armSpeed', label: 'Arm speed', min: 0, max: 10, step: 0.5, uiStep: 0.5, group: 'Play' },
  { key: 'hitStrength', label: 'Hit strength', min: 0, max: 10, step: 0.5, uiStep: 0.5, group: 'Play' },
  { key: 'intensity', label: 'Intensity', min: 0, max: 10, step: 0.5, uiStep: 0.5, group: 'Play' },
  { key: 'fatigue', label: 'Fatigue', min: 0, max: 10, step: 0.5, uiStep: 0.5, group: 'Play' },
];



// UI is a 0–10 scale. Real values map linearly from min (at 0) to max
// (at 10), except Hit power, which is inverted: UI 0 is weakest (-40)
// and UI 10 is strongest (-800). Stored values stay in real units.
// On load, a real default is kept exact and the thumb/label show the
// nearest one-decimal 0–10 position; moving a slider snaps to 0.5
// (Balloons stays whole steps).

export function uiFromReal(meta, real) {
  const span = meta.max - meta.min;
  if (!span) return 0;
  const t = (Number(real) - meta.min) / span;
  const ui = (meta.invert ? 1 - t : t) * 10;
  return ui;
}

export function realFromUi(meta, ui) {
  const t = Number(ui) / 10;
  const u = meta.invert ? 1 - t : t;
  return tidyReal(meta, meta.min + u * (meta.max - meta.min));
}

export function snapUi(meta, ui) {
  const step = meta.uiStep ?? (meta.key === 'balloons' ? 1 : 0.5);
  const n = Number(ui);
  if (!Number.isFinite(n)) return 0;
  const snapped = Math.round(n / step) * step;
  const v = Math.min(10, Math.max(0, snapped));
  return Number(v.toFixed(step < 1 ? 1 : 0));
}

export function displayUi(meta, real) {
  const ui = uiFromReal(meta, real);
  if ((meta.uiStep ?? (meta.key === 'balloons' ? 1 : 0.5)) >= 1) {
    return String(Math.round(ui));
  }
  return (Math.round(ui * 10) / 10).toFixed(1);
}

function tidyReal(meta, n) {
  if (!Number.isFinite(n)) return DEFAULTS[meta.key];
  const v = Math.min(meta.max, Math.max(meta.min, n));
  if (Number.isInteger(meta.min) && Number.isInteger(meta.max)
      && Math.abs(v - Math.round(v)) < 1e-9) {
    return Math.round(v);
  }
  return Number(Number(v.toFixed(5)));
}


const listeners = new Set();
let current = { ...DEFAULTS };

function clamp(key, raw) {
  const meta = SLIDERS.find((s) => s.key === key);
  const n = Number(raw);
  if (!Number.isFinite(n)) return DEFAULTS[key];
  if (!meta) return n;
  // Keep stored and default reals exact. Only the slider thumb snaps
  // to 0.5 when the user moves it (see realFromUi / snapUi).
  return tidyReal(meta, n);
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
    if (raw) {
      const stored = JSON.parse(raw);
      if (stored && stored.greenCount == null && stored.yellowCount == null && stored.redCount == null) {
        current.greenCount = current.balloons;
        current.yellowCount = 0;
        current.redCount = 0;
      }
    }
    capColorCounts();
    if (localStorage.getItem(runSpeedBumpKey) !== String(EASY_RUN_SPEED)) {
      if (current.runSpeed === PLAYER.runSpeed) current.runSpeed = EASY_RUN_SPEED;
      localStorage.setItem(runSpeedBumpKey, String(EASY_RUN_SPEED));
    }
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


export function scaleFromCenter(ui, low, mid, high) {
  const u = Math.max(0, Math.min(10, Number(ui)));
  if (u <= 5) return low + (u / 5) * (mid - low);
  return mid + ((u - 5) / 5) * (high - mid);
}

export function colorPlan() {
  const plan = [];
  for (let i = 0; i < (Number(current.greenCount) || 0); i += 1) plan.push('green');
  for (let i = 0; i < (Number(current.yellowCount) || 0); i += 1) plan.push('yellow');
  for (let i = 0; i < (Number(current.redCount) || 0); i += 1) plan.push('red');
  return plan.slice(0, MAX_BALLOONS);
}

export function balloonTotal() {
  return colorPlan().length;
}

function syncBalloonTotal() {
  current.balloons = balloonTotal();
}

function capColorCounts(changedKey) {
  const keys = ['greenCount', 'yellowCount', 'redCount'];
  let sum = keys.reduce((n, k) => n + (Number(current[k]) || 0), 0);
  if (sum <= MAX_BALLOONS) {
    syncBalloonTotal();
    return;
  }
  if (changedKey && keys.includes(changedKey)) {
    const others = keys.filter((k) => k !== changedKey).reduce((n, k) => n + (Number(current[k]) || 0), 0);
    current[changedKey] = Math.max(0, MAX_BALLOONS - others);
  }
  syncBalloonTotal();
}

function applyBalloonTotal(total) {
  const want = Math.max(0, Math.min(MAX_BALLOONS, Math.round(Number(total) || 0)));
  let sum = balloonTotal();
  if (sum === want) {
    current.balloons = want;
    return;
  }
  if (sum === 0) {
    current.greenCount = want;
    current.yellowCount = 0;
    current.redCount = 0;
    current.balloons = want;
    return;
  }
  if (want > sum) {
    current.greenCount = (Number(current.greenCount) || 0) + (want - sum);
  } else {
    let need = sum - want;
    for (const key of ['redCount', 'yellowCount', 'greenCount']) {
      const n = Math.min(Number(current[key]) || 0, need);
      current[key] = (Number(current[key]) || 0) - n;
      need -= n;
    }
  }
  syncBalloonTotal();
}

export function colorPhysics(color) {
  const s = current;
  const key = color === 'yellow' ? 'yellowSpeed' : color === 'red' ? 'redSpeed' : 'greenSpeed';
  const baseG = Number(s[key]);
  const gRef = DEFAULTS.gravityY;
  const master = (Number(s.gravityY) || gRef) / gRef;
  const intense = scaleFromCenter(s.intensity, 0.5, 1, 1.5);
  const gravityY = baseG * master * intense;
  const maxVelocityY = (Number(s.maxVelocityY) || DEFAULTS.maxVelocityY) * (gravityY / gRef);
  return { gravityY, maxVelocityY, color: color || 'green' };
}

export function getPlayTuning() {
  const s = current;
  const armUi = Number(s.armSpeed);
  const hitUi = Number(s.hitStrength);
  const strength = scaleFromCenter(hitUi, 0.25, 1, 1.75);
  const coolMult = scaleFromCenter(armUi, 2, 1, 0.5);
  return {
    swingMs: scaleFromCenter(armUi, 280, 140, 70),
    holdMs: scaleFromCenter(armUi, 700, 350, 100),
    cooldownMs: (Number(s.cooldownMs) || 0) * coolMult,
    speedY: (Number(s.speedY) || 0) * strength,
    sideMax: (Number(s.sideMax) || 0) * strength,
    intensity: Number(s.intensity),
    intensityMult: scaleFromCenter(s.intensity, 0.5, 1, 1.5),
    armSpeed: armUi,
    hitStrength: hitUi,
    fatigue: Number(s.fatigue) || 0,
  };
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
  if (key === 'balloons') applyBalloonTotal(next);
  if (key === 'greenCount' || key === 'yellowCount' || key === 'redCount') capColorCounts(key);
  save();
  const notify = (key === 'balloons' || key === 'greenCount' || key === 'yellowCount' || key === 'redCount') ? '*' : key;
  for (const fn of listeners) fn(notify, next, getSettings());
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
