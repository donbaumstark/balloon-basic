// 5.7.12: a small player-only tune panel, gated by SHOW_TUNE in config.js.
// When the flag is false there is no gear, saved values are ignored, and the game uses TUNE_DEFAULTS.
import { SHOW_TUNE, STORAGE_TUNE, TUNE_DEFAULTS, PAY, BALLOON_START, BOARD1_SPAWN_DX } from './config.js?v=20261201v5ckf';

const GREEN_X = BALLOON_START.x + BOARD1_SPAWN_DX; // 910
const FIELDS = [
  { key: 'spacing', label: 'Balloon spacing (boards 2-3, px)', min: 60, max: 250, step: 5 },
  { key: 'greenRise', label: 'Green rise speed', min: 0.2, max: 1.5, step: 0.05 },
  { key: 'greenFall', label: 'Green fall speed', min: 0.1, max: 1.5, step: 0.05 },
  { key: 'blueFall', label: 'Blue fall speed', min: 0.2, max: 1.5, step: 0.05 },
  { key: 'touch', label: 'Touch radius', min: 0.8, max: 2, step: 0.05 },
  { key: 'drain', label: 'Health drain (%/s walk)', min: 0, max: 20, step: 0.5 },
  { key: 'walkMul', label: 'Walk speed x', min: 0.2, max: 0.9, step: 0.05 },
  { key: 'dayFall', label: 'Fall speed (Easy 1 - Hard 10)', min: 1, max: 10, step: 1, myDayOnly: true },
  { key: 'dayLift', label: 'Bounce height (Low 1 - Ceiling 10)', min: 1, max: 10, step: 1, myDayOnly: true },
  { key: 'dayTimers', label: 'Show timers (1 on, 0 off)', min: 0, max: 1, step: 1, myDayOnly: true },
  { key: 'daySpeed', label: 'Day speed (day min per s)', min: 1, max: 20, step: 1, myDayOnly: true }, // 5.7.14: shown only on the My Day board
  ...(PAY.rateSetting && PAY.rateSetting.on !== false ? [{ ...PAY.rateSetting, key: 'payRate', payRate: true }] : []),   // 5.10.11: Work pay rate ($/h), a number box (cents) with the same tune-row style
];
const onMyDayPage = () => { try { if ((new URLSearchParams(location.search).get('board') || '').toLowerCase() === 'myday') return true; const p = location.pathname || ''; return /\/myday\/index\.html$/i.test(p) || /\/myday\/?$/i.test(p); } catch (e) { return false; } };

const CLAMPED = { daySpeed: [1, 20], dayFall: [1, 10], dayLift: [1, 10], dayTimers: [0, 1] };
let forcedOff = false;
let current = load();
let getScene = () => null;

export const tuneEnabled = () => SHOW_TUNE && !forcedOff;

function load() {
  if (!SHOW_TUNE) return { ...TUNE_DEFAULTS };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_TUNE) || '{}');
    const out = { ...TUNE_DEFAULTS };
    for (const k of Object.keys(TUNE_DEFAULTS)) {
      if (k in raw && typeof raw[k] === 'number' && Number.isFinite(raw[k])) out[k] = CLAMPED[k] ? Math.min(CLAMPED[k][1], Math.max(CLAMPED[k][0], raw[k])) : raw[k];
    }
    return out;
  } catch (e) {
    return { ...TUNE_DEFAULTS };
  }
}

function save() {
  if (!SHOW_TUNE) return;
  try { localStorage.setItem(STORAGE_TUNE, JSON.stringify(current)); } catch (e) { /* private mode */ }
}

export function getTune() { return tuneEnabled() ? { ...current } : { ...TUNE_DEFAULTS }; }

export function setTune(key, value) {
  if (!(key in TUNE_DEFAULTS)) return;
  let n = Number(value);
  if (!Number.isFinite(n)) return;
  if (CLAMPED[key]) n = Math.min(CLAMPED[key][1], Math.max(CLAMPED[key][0], n)); // 5.7.15: the My Day sliders are always inside their range
  current = { ...current, [key]: n };
  save();
  applyTuneToScene(getScene());
}

export function resetTune() {
  current = { ...TUNE_DEFAULTS };
  save();
  applyTuneToScene(getScene());
}

export function roomGreenRise() { return getTune().greenRise; }
export function roomGreenFall() { return getTune().greenFall; }
export function roomBlueFall() { return getTune().blueFall; }
export function roomTouch() { return getTune().touch; }

export function tuneBlueX(k, table) {
  if (k === 2 || k === 3) return GREEN_X + getTune().spacing * (k === 2 ? 1 : 2);
  return table[k];
}

export function tuneWalkOverlay(s) {
  if (!tuneEnabled()) return s;
  const t = getTune();
  return { ...s, walkMul: t.walkMul, walkDrain: t.drain, runDrain: t.drain * 2, sprintDrain: t.drain * 4 };
}

export function applyTuneToScene(sc) {
  if (!sc || !sc.roomOn || !sc.roomOn() || !sc.balloons) return;
  for (const b of sc.balloons) {
    if (!b.body) continue;
    let nx = null;
    if (b.roomSec === 2) nx = sc.roomBlueX(2);
    else if (b.roomSec === 3) nx = sc.roomBlueX(3);
    else if (b.jumpBalloon) nx = sc.roomBlueX();
    if (nx == null || Math.abs(b.body.center.x - nx) < 0.5) continue;
    const y = b.body.center.y, vx = b.body.velocity.x, vy = b.body.velocity.y;
    b.body.reset(nx, y);
    if (!b.parked && !b.locked) b.body.setVelocity(vx, vy);
    if (b.parked) { b.parkX = nx; if (b.restX != null) b.restX = nx; b.cpX = nx; }
  }
}

export function debugForceTuneOff(on) {
  forcedOff = !!on;
  syncTuneChrome();
  applyTuneToScene(getScene());
}

function fmt(v, step) {
  const d = String(step).includes('.') ? String(step).split('.')[1].length : 0;
  return Number(v).toFixed(d);
}

function renderTune() {
  const body = document.getElementById('tune-body');
  if (!body) return;
  body.innerHTML = '';
  const t = getTune();
  for (const f of FIELDS) {
    if (f.myDayOnly && !onMyDayPage()) continue;
    const row = document.createElement('label');
    row.className = 'tune-row';
    const name = document.createElement('span'); name.className = 'tune-name'; name.textContent = f.label;
    const val = document.createElement('span'); val.className = 'tune-value'; val.textContent = fmt(t[f.key], f.step);
    const input = document.createElement('input');
    if (f.payRate) {   // 5.10.11: number box in dollars and cents, saved in the tune store like the sliders
      input.type = 'number'; input.inputMode = 'decimal'; input.min = f.min; input.max = f.max; input.step = f.step;
      input.value = Number(t[f.key]).toFixed(2); input.id = `tune-${f.key}`;
      input.style.cssText = 'grid-column:2;width:96px;min-height:32px;font-size:14px;text-align:right;background:#2a2e2a;color:#eceae4;border:1px solid #3a3e3a;border-radius:6px;padding:2px 6px;box-sizing:border-box';
      val.textContent = '';
      input.addEventListener('change', () => {
        let n = Number(input.value);
        if (input.value === '' || !Number.isFinite(n)) n = PAY.workHourly;
        n = Math.round(Math.min(f.max == null ? Infinity : f.max, Math.max(f.min == null ? 0 : f.min, n)) * 100) / 100;
        setTune(f.key, n); input.value = Number(getTune()[f.key]).toFixed(2);
      });
      row.append(name, input);
      body.appendChild(row);
      continue;
    }
    input.type = 'range'; input.min = f.min; input.max = f.max; input.step = f.step;
    input.value = t[f.key]; input.id = `tune-${f.key}`;
    input.addEventListener('input', () => {
      setTune(f.key, Number(input.value));
      val.textContent = fmt(getTune()[f.key], f.step);
    });
    row.append(name, val, input);
    body.appendChild(row);
  }
}

function openTune(on) {
  const panel = document.getElementById('tune-panel');
  const btn = document.getElementById('settings-btn');
  if (!panel || !btn) return;
  panel.hidden = !on;
  btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  btn.setAttribute('aria-controls', 'tune-panel');
  if (on) renderTune();
}

export function syncTuneChrome() {
  const btn = document.getElementById('settings-btn');
  const panel = document.getElementById('tune-panel');
  if (!btn) return;
  const admin = document.documentElement.classList.contains('admin-view');
  const show = admin || tuneEnabled();
  btn.hidden = !show;
  if (panel && (!tuneEnabled() || admin)) {
    panel.hidden = true;
    if (!admin) btn.setAttribute('aria-expanded', 'false');
  }
}

export function bindTunePanel(getSc) {
  getScene = getSc || getScene;
  current = load();
  const btn = document.getElementById('settings-btn');
  const panel = document.getElementById('tune-panel');
  const reset = document.getElementById('tune-reset');
  const close = document.getElementById('tune-close');
  if (!btn || !panel) return;
  syncTuneChrome();
  new MutationObserver(syncTuneChrome).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  btn.addEventListener('click', (e) => {
    if (!tuneEnabled()) return;
    e.stopImmediatePropagation();
    openTune(panel.hidden);
  }, true);
  if (reset) reset.addEventListener('click', () => { resetTune(); renderTune(); });
  if (close) close.addEventListener('click', () => openTune(false));
}

export { FIELDS as TUNE_FIELDS, SHOW_TUNE };
