import { COLORS, WIDTH, balloon as B, player as P } from './config.js?v=20261129k';

// Stick figure drawn with shapes. A valid tap on a balloon sends him
// running along the ground toward the x under it at a set speed
// (px/s). Once the balloon is within reach his arm swings up; only
// his hand touching the balloon counts as a hit.

const DEG = Math.PI / 180;
const ARM_DOWN = 42 * DEG; // idle arm angle, matches the old idle pose
const ARM_MIN = -70 * DEG; // highest: up and out, clear of the head
const ARM_MAX = -15 * DEG; // lowest "up" angle toward a side balloon
const MIN_X = 28;
const MAX_X = WIDTH - 28;

export function createPlayer(scene) {
  const root = scene.add.container(WIDTH / 2, P.groundY);
  root.setDepth(6);

  const ink = COLORS.fg;
  const g = scene.add.graphics();
  root.add(g);

  const state = {
    root,
    pose: 0, // 0 idle, 1 just hit
    hop: 0,
    until: 0,
    target: null, // balloon sprite he is going for
    side: 1, // which arm swings: 1 right, -1 left
    swing: 0, // 0 idle, 1 swinging up, 2 holding up, 3 dropping
    swingAt: 0,
    angle: ARM_DOWN, // right-side angle of the swinging arm
    stride: 0,
    running: false,
    fatigueLeft: 0,
    fatigueRight: 0,
    lastHitLeft: -Infinity,
    lastHitRight: -Infinity,
    lastRearmMs: 0,
    lastSwingMs: 0,
  };

  const shoulderY = () => -58 - state.hop;
  const pivot = () => ({ x: root.x, y: root.y + shoulderY() + 8 });

  function hand() {
    const p = pivot();
    return {
      x: p.x + state.side * Math.cos(state.angle) * P.armLength,
      y: p.y + Math.sin(state.angle) * P.armLength,
    };
  }

  function draw() {
    g.clear();
    const shoulder = shoulderY();
    g.lineStyle(3, ink, 1);
    // legs: a simple stride while running
    const step = state.running ? Math.sin(state.stride) * 10 : 0;
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(-16 + step, 0);
    g.moveTo(0, -2);
    g.lineTo(16 - step, 0);
    g.strokePath();
    // body
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(0, shoulder);
    g.strokePath();
    // arms: the free arm stays out; the swing arm rotates about the shoulder
    const py = shoulder + 8;
    const free = -state.side;
    const hx = state.side * Math.cos(state.angle) * P.armLength;
    const hy = py + Math.sin(state.angle) * P.armLength;
    g.beginPath();
    g.moveTo(0, py);
    g.lineTo(free * 22, shoulder + 28);
    g.moveTo(0, py);
    g.lineTo(hx, hy);
    g.strokePath();
    // hand
    g.fillStyle(ink, 1);
    g.fillCircle(hx, hy, P.handRadius);
    // head
    const headR = 11;
    const headY = shoulder - headR - 2;
    g.lineStyle(3, ink, 1);
    g.strokeCircle(0, headY, headR);
  }

  function aimAngle(sprite) {
    const p = pivot();
    const dx = Math.abs(sprite.x - p.x);
    const dy = sprite.y - p.y;
    return Math.max(ARM_MIN, Math.min(ARM_MAX, Math.atan2(dy, dx)));
  }

  function inReach(sprite) {
    const p = pivot();
    const reach = P.armLength + B.radius + P.handRadius * P.handHitScale + P.reachLead;
    const dx = sprite.x - p.x;
    const dy = sprite.y - p.y;
    return dy < 0 && dx * dx + dy * dy <= reach * reach;
  }

  function touching(sprite) {
    const h = hand();
    const r = B.radius + P.handRadius * P.handHitScale;
    const dx = sprite.x - h.x;
    const dy = sprite.y - h.y;
    return dx * dx + dy * dy <= r * r;
  }

  function startDrop(now) {
    state.swing = 3;
    state.swingAt = now;
  }

  draw();

  return {
    root,
    // A valid tap: go for this balloon.
    runTo(sprite) {
      if (!sprite || !sprite.active) return;
      state.target = sprite;
    },
    cancel() {
      state.target = null;
      state.running = false;
      state.swing = 0;
      state.angle = ARM_DOWN;
      draw();
    },
    playHit(now, tune = {}) {
      state.pose = 1;
      state.hop = 8;
      state.until = now + 280;
      state.target = null;
      if (state.side === 1) state.lastHitRight = now;
      else state.lastHitLeft = now;
      const f = Number(tune.fatigue) || 0;
      if (f > 0) {
        const add = (f / 10) * 0.25;
        if (state.side === 1) state.fatigueRight = Math.min(1, state.fatigueRight + add);
        else state.fatigueLeft = Math.min(1, state.fatigueLeft + add);
      }
      startDrop(now);
      draw();
    },
    // Returns { sprite, offset } when the hand touches the target.
    update(now, deltaMs, runSpeed, tune = {}) {
      const dt = Math.min(deltaMs || 0, 50) / 1000;
      const fatigueAmount = Number(tune.fatigue) || 0;
      const fatigueScale = (side) => {
        if (fatigueAmount <= 0) return 1;
        const f = side === 1 ? state.fatigueRight : state.fatigueLeft;
        return 1 + f * (0.5 + 1.5 * (fatigueAmount / 10));
      };
      const swingMs = (tune.swingMs ?? P.swingMs) * fatigueScale(state.side);
      const holdMs = (tune.holdMs ?? P.holdMs) * fatigueScale(state.side);
      const cooldownMs = (tune.cooldownMs ?? 180) * fatigueScale(state.side);
      state.lastSwingMs = swingMs;
      state.lastHoldMs = holdMs;
      state.lastCooldownMs = cooldownMs;
      if (fatigueAmount > 0) {
        const recover = 0.08 + 0.42 * (1 - fatigueAmount / 10);
        if (state.swing === 0 || state.side !== 1) {
          state.fatigueRight = Math.max(0, state.fatigueRight - recover * dt);
        }
        if (state.swing === 0 || state.side !== -1) {
          state.fatigueLeft = Math.max(0, state.fatigueLeft - recover * dt);
        }
      } else {
        state.fatigueLeft = 0;
        state.fatigueRight = 0;
      }
      if (state.pose && now >= state.until) {
        state.pose = 0;
        state.hop = 0;
      }
      let contact = null;
      const t = state.target;
      if (t && !t.active) state.target = null;

      // Run along the ground toward the x under the target.
      state.running = false;
      if (state.target) {
        const goal = Math.max(MIN_X, Math.min(MAX_X, state.target.x));
        const dx = goal - root.x;
        const stepPx = runSpeed * dt;
        if (Math.abs(dx) > 0.5) {
          root.x += Math.sign(dx) * Math.min(Math.abs(dx), stepPx);
          state.running = true;
          state.stride += stepPx / 9;
        }
      }

      // Arm: swing up when the balloon comes within reach.
      if (state.target && state.swing === 0 && inReach(state.target)) {
        const nextSide = state.target.x >= root.x ? 1 : -1;
        const last = nextSide === 1 ? state.lastHitRight : state.lastHitLeft;
        const wait = (tune.cooldownMs ?? 180) * fatigueScale(nextSide);
        if (now - last >= wait) {
          if (last > 0 && last !== -Infinity) state.lastRearmMs = now - last;
          state.side = nextSide;
          state.swing = 1;
          state.swingAt = now;
        }
      }
      if (state.swing === 1 || state.swing === 2) {
        const sprite = state.target;
        const aim = sprite ? aimAngle(sprite) : ARM_MIN;
        if (state.swing === 1) {
          const k = Math.min(1, (now - state.swingAt) / swingMs);
          const ease = 1 - (1 - k) * (1 - k);
          state.angle = ARM_DOWN + (aim - ARM_DOWN) * ease;
          if (k >= 1) {
            state.swing = 2;
            state.swingAt = now;
          }
        } else {
          state.angle = aim;
          if (now - state.swingAt >= holdMs) startDrop(now);
        }
        if (sprite && touching(sprite)) {
          const h = hand();
          const r = B.radius + P.handRadius * P.handHitScale;
          const offset = Math.max(-1, Math.min(1, (sprite.x - h.x) / r));
          contact = { sprite, offset };
          state.lastContact = {
            hand: { x: h.x, y: h.y },
            balloon: { x: sprite.x, y: sprite.y },
            dist: Math.hypot(sprite.x - h.x, sprite.y - h.y),
            limit: r,
            armDeg: state.angle / DEG,
          };
        }
      } else if (state.swing === 3) {
        const k = Math.min(1, (now - state.swingAt) / swingMs);
        state.angle = state.angle + (ARM_DOWN - state.angle) * k;
        if (k >= 1) {
          state.swing = 0;
          state.angle = ARM_DOWN;
        }
      }

      draw();
      return contact;
    },
    debugState() {
      const h = hand();
      return {
        x: root.x,
        running: state.running,
        swing: state.swing,
        armDeg: Math.round((state.angle / DEG) * 10) / 10,
        side: state.side,
        fatigueLeft: +state.fatigueLeft.toFixed(3),
        fatigueRight: +state.fatigueRight.toFixed(3),
        lastRearmMs: state.lastRearmMs,
        swingMs: state.lastSwingMs,
        holdMs: state.lastHoldMs,
        cooldownMs: state.lastCooldownMs,
        hand: { x: h.x, y: h.y, r: P.handRadius, hitR: P.handRadius * P.handHitScale },
        hasTarget: !!state.target,
        lastContact: state.lastContact || null,
      };
    },
  };
}
