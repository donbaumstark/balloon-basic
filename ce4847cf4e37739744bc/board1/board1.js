// 5.11.0 Board 1: a side-scrolling balloon-feel sandbox. One balloon, plain blocks.
// Reuses the shared guy drawing (character.js drawKid, two working arms), the shared GUY box/gravity and FEEL walk/bounce numbers (config.js, read only).
// New here: the plain level, the balloon float/follow, the tune panel. No shared file is edited, so My Day is unchanged.
import { GUY, FEEL } from '../js/config.js?v=20261201v5cki';
import { drawKid } from '../js/character.js?v=20261201v5cki';

// Every number is a dial. The tune panel edits the ones listed in TUNE; they save in localStorage (balloon3.board1.v1). URL ?key=value also overrides.
export const BOARD1 = {
  worldH: 560, groundY: 480, levelW: 3700, viewW: 440,  // view: at least viewW world px wide (phones zoom out to fit)
  run: 280, accel: FEEL.accel, decel: FEEL.decel, turn: FEEL.turn,
  jump: 700, gravity: GUY.gravity, jumpCut: 0.45, coyoteMs: 90,
  riseG: FEEL.bounceG,   // the established pop-up: decelerates at this rate and stops at the top of the screen (about 0.8 s up)
  topPad: 18,            // px of sky left above the balloon at the top of its rise
  fallSecs: 6,           // a soft fall from the top to the ground takes about this long
  drag: 2.2,             // air drag (1/s): how quickly it settles into its slow fall after the top (higher = floatier start, less stone)
  sway: 18,              // side-to-side sway while it drifts down (px)
  swayHz: 0.45,          // sway speed (cycles per second)
  follow: 1.6,           // how hard it drifts toward his x (1/s)
  followMax: 240,        // fastest sideways drift (px/s)
  hitKick: 3,            // a hit off-center pushes it sideways this much x the offset
  carry: 0.35,           // share of his running speed a hit gives the balloon
  reach: 30,             // extra hit reach around his hands and head (px)
  minRise: 140,          // a hit near the top still lifts at least this much (px)
  hitCooldownMs: 220, respawnMs: 700, radius: 22,
  startX: 120,           // a fall into a pit puts him back here
};
const TUNE = [
  ['riseG', 'Rise strength (pop-up gravity)', 400, 4000, 50],
  ['fallSecs', 'Fall time top to ground (s)', 1.5, 14, 0.1],
  ['drag', 'Air drag', 0.3, 8, 0.1],
  ['sway', 'Sway (px)', 0, 60, 1],
  ['swayHz', 'Sway speed (Hz)', 0, 1.5, 0.05],
  ['follow', 'Follow speed', 0, 6, 0.1],
  ['followMax', 'Follow max (px/s)', 40, 600, 10],
  ['reach', 'Hit reach (px)', 0, 80, 1],
  ['carry', 'Carry his speed', 0, 1, 0.05],
  ['run', 'Run speed', 120, 500, 10],
  ['jump', 'Jump', 400, 1000, 10],
  ['gravity', 'Guy gravity', 600, 3000, 50],
];
const KEY = 'balloon3.board1.v1';
const DEF = { ...BOARD1 };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const [k] of TUNE) if (typeof s[k] === 'number') BOARD1[k] = s[k]; } catch (e) {}
const QS = new URLSearchParams(location.search);
for (const k of Object.keys(BOARD1)) if (QS.has(k) && QS.get(k) !== '' && isFinite(+QS.get(k))) BOARD1[k] = +QS.get(k);
const AUTO = QS.get('auto');   // test only: auto=1 runs and keeps it up; auto=run runs and never hits; auto=stand stands still

const C = BOARD1, G = C.groundY;
// Plain level: [x, y(top), w, h]. Flat start, floating blocks, pipes of rising height, 3 pits, a stair run, an end wall.
const H = (x, w, h) => [x, G - h, w, h];
const SOLIDS = [
  [0, G, 1100, 200], [1220, G, 680, 200], [2030, G, 570, 200], [2720, G, 980, 200],   // ground (pits at 1100, 1900, 2600)
  [420, G - 130, 120, 32], [700, G - 130, 40, 32], [1460, G - 140, 120, 32], [2200, G - 130, 80, 32],   // floating blocks
  H(840, 64, 70), H(1010, 64, 105), H(1320, 64, 140), H(1760, 64, 140),   // pipes
  ...[1, 2, 3, 4, 5].map((i) => H(2860 + i * 40, 40, 36 * i)), H(3100, 120, 180),   // stairs up to a top step
  H(C.levelW - 40, 40, 360),   // the end wall (no win: this is a sandbox)
];
const COLORS = { sky: 0x6fa8dc, ground: 0x7a5a3a, block: 0xb5763c, pipe: 0x3fa34d, stair: 0x8a6a4a, wall: 0x5a4a3a };
const kindOf = (i) => i < 4 ? 'ground' : i < 8 ? 'block' : i < 12 ? 'pipe' : i === SOLIDS.length - 1 ? 'wall' : 'stair';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const input = { left: false, right: false, jump: false };

class Board1 extends Phaser.Scene {
  constructor() { super('board1'); }
  create() {
    this.physics.world.setBounds(0, 0, C.levelW, C.worldH + 400);
    this.physics.world.checkCollision.down = false;
    const solids = this.physics.add.staticGroup();
    SOLIDS.forEach(([x, y, w, h]) => { const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0, 0); solids.add(r); });
    this.solids = solids;
    this.sky = this.add.graphics().setDepth(-2);
    this.lvl = this.add.graphics().setDepth(-1);
    SOLIDS.forEach(([x, y, w, h], i) => { this.lvl.fillStyle(COLORS[kindOf(i)], 1).fillRect(x, y, w, h); this.lvl.lineStyle(2, 0x000000, 0.25).strokeRect(x, y, w, h); });
    const g0 = this.add.rectangle(C.startX, G - GUY.height / 2, GUY.width, GUY.height, 0, 0);
    this.physics.add.existing(g0);
    this.guy = g0; this.guy.body.setCollideWorldBounds(true); this.guy.body.setGravityY(0);
    this.physics.add.collider(this.guy, solids);
    this.gg = this.add.graphics().setDepth(2);
    this.bg = this.add.graphics().setDepth(3);
    this.fx = this.add.graphics().setDepth(4);
    this.hits = 0; this.misses = 0; this.frames = 0; this.facing = 1; this.phase = 0; this.swingAt = -1e9; this.lastGround = 0; this.pitFalls = 0; this.pose = null; this.pops = [];
    const cam = this.cameras.main; cam.setBounds(0, 0, C.levelW, C.worldH); cam.startFollow(this.guy, true, 0.15, 0.15);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D', up: 'UP', w: 'W', space: 'SPACE' });
    this.fit(); this.scale.on('resize', () => this.fit());
    this.spawn();
  }
  fit() {
    const cam = this.cameras.main, W = this.scale.width, Hh = this.scale.height;
    const z = Math.min(W / C.viewW, Hh / C.worldH); cam.setZoom(z);
    this.sky.clear().fillStyle(COLORS.sky, 1).fillRect(-2000, -2000, C.levelW + 4000, C.worldH + 2000);
  }
  view() { const cam = this.cameras.main; const w = cam.width / cam.zoom; return { x0: cam.scrollX + (cam.width - w) / 2, w }; }
  topY() { return C.radius + C.topPad; }
  spawn() { const gx = this.guy.body.center.x; this.b = { x: gx, y: this.topY(), vx: 0, vy: 0, mode: 'fall', t: 0, swayT: 0, lastHit: -1e9, alive: true }; }
  onGround() { const b = this.guy.body; return b.blocked.down || b.touching.down; }
  solidTopUnder(x, y0, y1) { for (const [sx, sy, w] of SOLIDS) if (x >= sx && x <= sx + w && sy >= y0 && sy <= y1) return sy; return null; }
  solidAt(x, y) { return SOLIDS.some(([sx, sy, w, h]) => x >= sx && x <= sx + w && y >= sy && y <= sy + h); }
  update(time, dms) {
    const dt = Math.min(0.05, dms / 1000); this.frames++;
    const body = this.guy.body, now = this.time.now;
    body.setGravityY(C.gravity - this.physics.world.gravity.y);
    let L = input.left || this.keys.left.isDown || this.keys.a.isDown, R = input.right || this.keys.right.isDown || this.keys.d.isDown;
    let J = input.jump || this.keys.up.isDown || this.keys.w.isDown || this.keys.space.isDown;
    if (AUTO) ({ L, R, J } = this.autopilot());
    const ground = this.onGround(); if (ground) this.lastGround = now;
    // walk: the My Day FEEL ramp (accel / decel / turn)
    const want = (R ? 1 : 0) - (L ? 1 : 0), vx = body.velocity.x, tv = want * C.run;
    const rate = want === 0 ? C.decel : (Math.sign(vx) && Math.sign(vx) !== want ? C.turn : C.accel);
    body.setVelocityX(vx < tv ? Math.min(tv, vx + rate * dt) : Math.max(tv, vx - rate * dt));
    if (want) this.facing = want;
    if (J && !this.jumpHeld && now - this.lastGround < C.coyoteMs) { body.setVelocityY(-C.jump); this.lastGround = -1e9; this.jumping = true; }
    if (!J && this.jumping && body.velocity.y < 0) { body.setVelocityY(body.velocity.y * C.jumpCut); this.jumping = false; }
    if (ground && body.velocity.y >= 0) this.jumping = false;
    this.jumpHeld = J;
    if (Math.abs(body.velocity.x) > 8) this.phase += dt * Math.abs(body.velocity.x) / 22;
    if (body.top > C.worldH + 40) { body.reset(C.startX, G - GUY.height / 2); this.pitFalls = (this.pitFalls || 0) + 1; }   // fell in a pit: back at the start (no tries in the sandbox)
    this.stepBalloon(dt, now);
    this.draw(now);
  }
  stepBalloon(dt, now) {
    const b = this.b; if (!b.alive) return;
    const gb = this.guy.body, r = C.radius, top = this.topY();
    // hit: hands (last drawn pose) or head inside reach
    const pts = [[gb.center.x, gb.y + 16]];
    if (this.pose && this.pose.hand) for (const s of ['-1', '1']) { const h = this.pose.hand[s]; if (h) pts.push([h.x, h.y]); }
    const near = pts.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < r + C.reach);
    if (near && now - b.lastHit > C.hitCooldownMs && b.vy > -200) {
      b.lastHit = now; this.hits++; this.swingAt = now; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xffffff });
      const rise = Math.max(C.minRise, b.y - top);
      b.vy = -Math.sqrt(2 * C.riseG * rise); b.mode = 'rise';
      b.vx += (b.x - gb.center.x) * C.hitKick + gb.velocity.x * C.carry;
    }
    // vertical: rise decelerates at riseG and stops at the top; then a light balloon falls with air drag toward a slow terminal speed
    const prevBottom = b.y + r;
    if (b.mode === 'rise') { b.vy += C.riseG * dt; if (b.vy >= 0 || b.y <= top) { b.vy = 0; b.mode = 'fall'; b.t = 0; } }
    else { const term = (G - r - top) / Math.max(0.3, C.fallSecs); b.vy += (term * C.drag - C.drag * b.vy) * dt; b.t += dt; }
    b.y = Math.max(top, b.y + b.vy * dt);
    // horizontal: drift toward his x (never left behind at the screen edge), plus a gentle sway on the way down
    const tvx = clamp((gb.center.x - b.x) * C.follow, -C.followMax, C.followMax);
    b.vx += (tvx - b.vx) * Math.min(1, 2.5 * dt);
    const swayV = b.mode === 'fall' ? Math.cos(b.t * Math.PI * 2 * C.swayHz) * C.sway * Math.PI * 2 * C.swayHz * Math.min(1, b.t) : 0;
    b.x += (b.vx + swayV) * dt;
    const v = this.view(); b.x = clamp(b.x, v.x0 + r + 4, v.x0 + v.w - r - 4);
    // a landing pops it: ground, a block top, a pipe, a stair, or down a pit
    if (b.vy > 0 && (this.solidTopUnder(b.x, prevBottom - 1, b.y + r) != null || b.y - r > C.worldH)) this.pop(now);
  }
  pop(now) {
    const b = this.b; b.alive = false; this.misses++; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xff6b6b, big: true });
    this.time.delayedCall(C.respawnMs, () => this.spawn());
  }
  draw(now) {
    const gg = this.gg; gg.clear();
    const gb = this.guy.body, b = this.b;
    this.pose = drawKid(gg, gb, { now, phase: this.phase, swingAt: this.swingAt, handScale: 1, armsUp: !this.onGround(), sprint: false, facing: this.facing, moving: Math.abs(gb.velocity.x) > 8 && this.onGround(), aim: b && b.alive ? { x: b.x, y: b.y } : null });
    const g = this.bg; g.clear();
    if (b && b.alive) {   // the same balloon look as the game (string, knot, highlight)
      const x = b.x, y = b.y, r = C.radius;
      g.lineStyle(1.5, 0x9a9890, 0.8); g.beginPath(); g.moveTo(x, y + r + 7); g.lineTo(x - 3, y + r + 18); g.lineTo(x + 2, y + r + 30); g.strokePath();
      g.fillStyle(0xe53935, 1).fillTriangle(x, y + r - 2, x - 6, y + r + 8, x + 6, y + r + 8); g.fillCircle(x, y, r);
      g.fillStyle(0xffffff, 0.28).fillEllipse(x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.65);
    }
    const fx = this.fx; fx.clear();
    this.pops = this.pops.filter((p) => now - p.t < 350);
    for (const p of this.pops) { const k = (now - p.t) / 350; fx.lineStyle(3, p.c, 1 - k).strokeCircle(p.x, p.y, C.radius + k * (p.big ? 50 : 26)); }
    document.getElementById('hud').textContent = `Hits ${this.hits} · Misses ${this.misses}`;
  }
  autopilot() {   // test driver: run right, hop obstacles and pits, and (auto=1) tap the balloon back up when it gets low
    const gb = this.guy.body, x = gb.center.x, b = this.b, f = 1;
    let J = false;
    const wall = this.solidAt(x + 34, gb.bottom - 6) || this.solidAt(x + 34, gb.y + 10);
    const pit = (!this.solidAt(x + 40, gb.bottom + 6) || !this.solidAt(x + 70, gb.bottom + 6)) && this.onGround();
    if (wall || pit) J = true;
    if (AUTO === '1' && b && b.alive && b.vy > 0 && b.y > gb.y - 150 && Math.abs(b.x - x) < 60) J = true;
    if (this.autoHeld && !this.onGround()) J = gb.velocity.y < 0;   // hold to the top of the jump
    this.autoHeld = J || (!this.onGround() && this.autoHeld);
    if (this.onGround() && !J) this.autoHeld = false;
    const R = AUTO !== 'stand' && x < C.levelW - 260;
    return { L: false, R: R && f > 0, J };
  }
}

// touch + mouse pad
for (const [id, k] of [['bLeft', 'left'], ['bRight', 'right'], ['bJump', 'jump']]) {
  const el = document.getElementById(id);
  const on = (e) => { e.preventDefault(); input[k] = true; el.classList.add('on'); };
  const off = (e) => { e.preventDefault(); input[k] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
}
// tune panel
const tune = document.getElementById('tune');
function buildTune() {
  tune.innerHTML = '';
  for (const [k, label, lo, hi, step] of TUNE) {
    const l = document.createElement('label'); l.innerHTML = `${label} <span></span><input type="range" min="${lo}" max="${hi}" step="${step}">`;
    const inp = l.querySelector('input'), sp = l.querySelector('span'); inp.value = C[k]; sp.textContent = C[k]; inp.dataset.k = k;
    inp.addEventListener('input', () => { C[k] = +inp.value; sp.textContent = inp.value; const s = {}; for (const [kk] of TUNE) s[kk] = C[kk]; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} });
    tune.appendChild(l);
  }
  const row = document.createElement('div'); row.className = 'row';
  row.innerHTML = '<button type="button" id="tReset">Reset</button><button type="button" id="tClose">Close</button>';
  tune.appendChild(row);
  row.querySelector('#tReset').onclick = () => { for (const [k] of TUNE) C[k] = DEF[k]; try { localStorage.removeItem(KEY); } catch (e) {} buildTune(); };
  row.querySelector('#tClose').onclick = () => tune.classList.remove('open');
}
buildTune();
document.getElementById('tuneBtn').onclick = () => tune.classList.toggle('open');

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#0f1210',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },
  input: { activePointers: 3 }, scene: [Board1],
});
window.__board1 = {
  game, cfg: C,
  state() { const s = game.scene.getScene('board1'); if (!s || !s.guy) return { frames: 0 }; const b = s.b; return { frames: s.frames, x: s.guy.body.center.x, y: s.guy.body.bottom, hits: s.hits, misses: s.misses, pitFalls: s.pitFalls, balloon: b ? { x: b.x, y: b.y, vy: b.vy, mode: b.mode, alive: b.alive } : null, view: s.view() }; },
};
