// Balloon 3.0 session recorder. Read-only observation: it never touches
// physics, movement, hits or tuning. main.js calls these hooks.
//
// One session = one play (start or restart -> game over or restart).
// Bounds: each session keeps the most recent MAX_FRAMES frames (about 10
// minutes at 60 fps) and MAX_INPUTS input events. When a cap is reached the
// OLDEST entries are dropped (so the end of a long session, including the
// game over, is always kept) and the session is marked truncated.
// Only the last MAX_SESSIONS sessions are kept. Ended sessions are also
// saved best-effort to localStorage (balloon3.log.v1) so they survive a
// reload; if storage is full, older sessions are left out of the saved copy.
import { VERSION, STORAGE_LOG } from './config.js?v=20261201v5cki';

const MAX_SESSIONS = 5;
const MAX_FRAMES = 36000;      // ~10 min at 60 fps
const MAX_INPUTS = 20000;
const MAX_EVENTS = 5000;
const DROP_CHUNK = 600;        // drop oldest in chunks (cheap)

// Per-frame columns (each frame is one array, compact for memory).
export const FRAME_COLUMNS = ['t', 'frame', 'balloonX', 'balloonY', 'balloonVx', 'balloonVy', 'playerX', 'playerY', 'playerVx', 'playerVy', 'cameraX', 'others'];
// 'others' = [[balloonId, x, y, vy], ...] for balloons 2..n (first balloon is in balloonX/Y).

const r1 = (n) => Math.round(n * 10) / 10;
let sessions = loadSaved();
let cur = null;
let nextId = sessions.reduce((m, s) => Math.max(m, s.id || 0), 0) + 1;

function loadSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_LOG) || '[]');
    return Array.isArray(raw) ? raw.slice(-MAX_SESSIONS).map((s) => ({ ...s, restored: true })) : [];
  } catch (e) { return []; }
}

function persist() {
  const ended = sessions.filter((s) => s.endedAt);
  for (let k = 0; k < ended.length; k += 1) {
    try { localStorage.setItem(STORAGE_LOG, JSON.stringify(ended.slice(k))); return; } catch (e) { /* too big, drop oldest */ }
  }
  try { localStorage.removeItem(STORAGE_LOG); } catch (e) { /* ignore */ }
}

function trim(arr, max, s, key) {
  if (arr.length > max) {
    const n = Math.max(arr.length - max, Math.min(DROP_CHUNK, arr.length));
    arr.splice(0, n);
    s.dropped[key] += n;
    s.truncated = true;
  }
}

function screenInfo() {
  const c = document.querySelector('#game canvas');
  const rect = c ? c.getBoundingClientRect() : null;
  return {
    viewportW: window.innerWidth, viewportH: window.innerHeight,
    screenW: (window.screen && window.screen.width) || null, screenH: (window.screen && window.screen.height) || null,
    dpr: window.devicePixelRatio || 1,
    canvasCssW: rect ? Math.round(rect.width) : null, canvasCssH: rect ? Math.round(rect.height) : null,
    userAgent: navigator.userAgent,
  };
}

export function startSession(now, settings, reason) {
  if (cur && !cur.endedAt) endSession(now, 'restart');
  const d = new Date();
  cur = {
    id: nextId++,
    version: VERSION,
    startedAt: d.toISOString(),
    startedLocal: d.toLocaleString(),
    startReason: reason,
    screen: screenInfo(),
    settings: { ...settings },
    frameColumns: FRAME_COLUMNS,
    note: 'Times (t) are ms since session start (game clock). Frames: newest ~10 min kept; oldest dropped if longer.',
    t0: now,
    endedAt: null, endReason: null, durationMs: 0,
    hits: 0, gems: 0, truncated: false, dropped: { frames: 0, inputs: 0, events: 0 },
    inputs: [], events: [], frames: [],
  };
  sessions.push(cur);
  while (sessions.length > MAX_SESSIONS) sessions.shift();
  event(now, 'start', { reason });
}

// Player input: { type: 'steerDown'|'steerUp'|'direction'|'key', source, ... }
export function input(now, type, data) {
  if (!cur || cur.endedAt) return;
  cur.inputs.push({ t: Math.round(now - cur.t0), type, ...data });
  trim(cur.inputs, MAX_INPUTS, cur, 'inputs');
}

export function event(now, type, data) {
  if (!cur || cur.endedAt) return;
  cur.events.push({ t: Math.round(now - cur.t0), type, ...(data || {}) });
  trim(cur.events, MAX_EVENTS, cur, 'events');
}

export function frame(now, loopFrame, bb, gb, camX, others) {
  if (!cur || cur.endedAt) return;
  cur.frames.push([Math.round(now - cur.t0), loopFrame,
    r1(bb.center.x), r1(bb.center.y), r1(bb.velocity.x), r1(bb.velocity.y),
    r1(gb.center.x), r1(gb.center.y), r1(gb.velocity.x), r1(gb.velocity.y), r1(camX || 0), others || []]);
  trim(cur.frames, MAX_FRAMES, cur, 'frames');
}

export function endSession(now, reason, data) {
  if (!cur || cur.endedAt) return;
  event(now, reason, data);
  cur.endedAt = new Date().toISOString();
  cur.endReason = reason;
  cur.durationMs = Math.round(now - cur.t0);
  if (data && typeof data.hits === 'number') cur.hits = data.hits;
  if (data && typeof data.gems === 'number') cur.gems = data.gems;
  persist();
}

export function setHits(n) { if (cur) cur.hits = n; }
export function setMeta(obj) { if (cur) Object.assign(cur, obj); }
export function setGems(n) { if (cur) cur.gems = n; }

export function getSessions() { return sessions; }

export function summary(s) {
  const secs = ((s.endedAt ? s.durationMs : (s.frames.length ? s.frames[s.frames.length - 1][0] : 0)) / 1000).toFixed(1);
  const state = s.endedAt ? (s.endReason === 'gameover' ? 'game over' : s.endReason) : 'in progress';
  return `#${s.id} ${s.startedLocal}: ${secs}s, ${s.hits} hits, ${s.gems || 0} gems, ${s.inputs.length} inputs, ${s.frames.length} frames, ${state}${s.truncated ? ' (oldest dropped)' : ''}${s.restored ? ' (saved)' : ''}`;
}

export function exportObject() {
  return {
    app: 'Balloon', version: VERSION, exportedAt: new Date().toISOString(),
    limits: { sessions: MAX_SESSIONS, framesPerSession: MAX_FRAMES, inputsPerSession: MAX_INPUTS, policy: 'drop oldest' },
    frameColumns: FRAME_COLUMNS,
    sessions: sessions.map(({ t0, ...rest }) => rest),
  };
}

// Pretty JSON, but each frame row stays on one line so it is readable.
export function exportJSON() {
  const ph = [];
  const obj = exportObject();
  obj.sessions = obj.sessions.map((s) => ({ ...s, frames: s.frames.map((f) => { ph.push(JSON.stringify(f)); return `@@F${ph.length - 1}@@`; }) }));
  return JSON.stringify(obj, null, 2).replace(/"@@F(\d+)@@"/g, (m, i) => ph[+i]);
}

export function fileName() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `balloon3-log-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}

export function clearAll() {
  sessions = cur && !cur.endedAt ? [cur] : [];
  try { localStorage.removeItem(STORAGE_LOG); } catch (e) { /* ignore */ }
}

// ---- Log view (admin gear panel -> 'Log') ----
export function download() {
  const json = exportJSON();
  const name = fileName();
  let url = null;
  try {
    const blob = new Blob([json], { type: 'application/json' });
    url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    if ('download' in a) {
      a.href = url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return { ok: true, method: 'anchor', name, bytes: json.length };
    }
    const w = window.open(url, '_blank');
    if (w) return { ok: true, method: 'tab', name, bytes: json.length };
  } catch (e) { /* fall through */ }
  showText(json);
  return { ok: true, method: 'textarea', name, bytes: json.length };
}

function showText(json) {
  const ta = document.getElementById('log-text');
  if (!ta) return;
  ta.hidden = false;
  ta.value = json;
  ta.focus(); ta.select();
}

export async function copy() {
  const json = exportJSON();
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(json); return 'copied'; }
  } catch (e) { /* fall back */ }
  showText(json);
  try { if (document.execCommand('copy')) return 'copied'; } catch (e) { /* ignore */ }
  return 'selected';
}

export function bindLogView() {
  const btn = document.getElementById('log-btn');
  const root = document.getElementById('log-view');
  if (!btn || !root) return;
  const list = document.getElementById('log-list');
  const status = document.getElementById('log-status');
  const ta = document.getElementById('log-text');
  const render = () => {
    list.innerHTML = '';
    const all = getSessions().slice().reverse();
    if (!all.length) { const li = document.createElement('li'); li.textContent = 'No sessions yet. Play a round first.'; list.appendChild(li); }
    for (const s of all) { const li = document.createElement('li'); li.textContent = summary(s); list.appendChild(li); }
    status.textContent = `Keeps the last ${MAX_SESSIONS} sessions, about 10 min of frames each (oldest frames dropped past that).`;
    ta.hidden = true; ta.value = '';
  };
  const open = (on) => { root.hidden = !on; if (on) render(); };
  // Let the list and JSON box scroll on phones (the page blocks touchmove outside #settings).
  root.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
  btn.addEventListener('click', () => {
    const settings = document.getElementById('settings');
    if (settings) settings.hidden = true;
    const gear = document.getElementById('settings-btn');
    if (gear) gear.setAttribute('aria-expanded', 'false');
    open(true);
  });
  document.getElementById('log-close').addEventListener('click', () => open(false));
  root.addEventListener('click', (e) => { if (e.target === root) open(false); });
  document.getElementById('log-download').addEventListener('click', () => {
    const r = download();
    status.textContent = r.method === 'textarea' ? 'Download not supported here: JSON shown below, copy it.' : `Downloaded ${r.name} (${Math.round(r.bytes / 1024)} KB).`;
  });
  document.getElementById('log-copy').addEventListener('click', async () => {
    const r = await copy();
    status.textContent = r === 'copied' ? 'Copied the JSON log.' : 'JSON selected below: press Copy.';
  });
  document.getElementById('log-show').addEventListener('click', () => showText(exportJSON()));
  document.getElementById('log-clear').addEventListener('click', () => { clearAll(); render(); });
}
