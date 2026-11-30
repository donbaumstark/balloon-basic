import { COLORS, WIDTH, balloon as B, player as P, TAP_TO_TRACK } from './config.js?v=20261130j';
import { radiusOf } from './balloon.js?v=20261130j';

// Stick figure drawn with shapes. A valid tap on a balloon sends him
// running along the ground until a free arm is within reach. Both arms
// are attached at fixed shoulders and move with the body. A hit counts
// only when that arm's hand is physically on the balloon.
//
// Admin port of the public two-arm chase (balloon-basic 8919a03), plus
// the admin Play sliders: swing/hold/cooldown come from getPlayTuning()
// and Fatigue slows each arm on its own. Fatigue never disables an arm:
// the slowest an arm can get is FATIGUE_MAX_SLOWDOWN x its normal timing.

const DEG = Math.PI / 180;
const ARM_DOWN = 42 * DEG; // idle arm angle, matches the old idle pose
const ARM_MIN = -70 * DEG; // highest: up and out, clear of the head
const ARM_MAX = -15 * DEG; // lowest "up" angle toward a side balloon
const MIN_X = 28;
const MAX_X = WIDTH - 28;
const FATIGUE_MAX_SLOWDOWN = 3;
// An idle arm switches to a tapped balloon landing this much sooner.
const STEAL_MARGIN_MS = 250;

export function createPlayer(scene) {
  const root = scene.add.container(WIDTH / 2, P.groundY);
  root.setDepth(6);

  const ink = COLORS.fg;
  const g = scene.add.graphics();
  root.add(g);

  function makeArm(side, name) {
    return {
      name,
      side,
      angle: ARM_DOWN,
      swing: 0, // 0 idle, 1 swinging up, 2 holding up, 3 dropping
      swingAt: 0,
      target: null,
      lastHitAt: -Infinity,
      restAt: 0,
      lastContact: null,
      _readyLogged: true,
      fatigue: 0, // 0..1, slows this arm only
      swingMs: P.swingMs,
      holdMs: P.holdMs,
      cooldownMs: 180,
    };
  }

  const state = {
    root,
    pose: 0, // 0 idle, 1 just hit
    hop: 0,
    until: 0,
    stride: 0,
    running: false,
    arms: {
      left: makeArm(-1, 'left'),
      right: makeArm(1, 'right'),
    },
    pursuit: [],
    log: [],
    walk: null,
    lastHitArm: null,
  };

  const armList = () => [state.arms.left, state.arms.right];

  const shoulderY = () => -58 - state.hop;
  const pivot = () => ({ x: root.x, y: root.y + shoulderY() + 8 });

  function log(type, data) {
    const entry = { t: Math.round(scene.time.now), type, bodyX: Math.round(root.x * 10) / 10, ...data };
    state.log.push(entry);
    if (state.log.length > 300) state.log.splice(0, state.log.length - 300);
  }

  function handOf(arm) {
    const p = pivot();
    return {
      x: p.x + arm.side * Math.cos(arm.angle) * P.armLength,
      y: p.y + Math.sin(arm.angle) * P.armLength,
    };
  }

  function balloonId(sprite) {
    if (!sprite) return null;
    const n = sprite.getData('index');
    return n == null ? null : n;
  }

  function dropPursuit(sprite) {
    state.pursuit = state.pursuit.filter((s) => s !== sprite && s && s.active);
  }

  function aimAngle(arm, sprite) {
    const p = pivot();
    const dx = arm.side * (sprite.x - p.x);
    const dy = sprite.y - p.y;
    return Math.max(ARM_MIN, Math.min(ARM_MAX, Math.atan2(dy, dx)));
  }

  // True when this arm's hand can physically get to the balloon from
  // where the body now stands (armLength, hand hitbox, reachLead).
  function armCanReach(arm, sprite) {
    if (!sprite || !sprite.active) return false;
    const p = pivot();
    const dy = sprite.y - p.y;
    if (dy >= 0) return false;
    const theta = aimAngle(arm, sprite);
    const hx = p.x + arm.side * Math.cos(theta) * P.armLength;
    const hy = p.y + Math.sin(theta) * P.armLength;
    const dist = Math.hypot(sprite.x - hx, sprite.y - hy);
    const limit = radiusOf(sprite) + P.handRadius * P.handHitScale + P.reachLead;
    return dist <= limit;
  }

  function canTouch(arm, sprite) {
    if (!sprite || !sprite.active) return false;
    const p = pivot();
    const theta = aimAngle(arm, sprite);
    const hx = p.x + arm.side * Math.cos(theta) * P.armLength;
    const hy = p.y + Math.sin(theta) * P.armLength;
    const r = radiusOf(sprite) + P.handRadius * P.handHitScale;
    return Math.hypot(sprite.x - hx, sprite.y - hy) <= r;
  }

  function touching(arm, sprite) {
    const h = handOf(arm);
    const r = radiusOf(sprite) + P.handRadius * P.handHitScale;
    const dx = sprite.x - h.x;
    const dy = sprite.y - h.y;
    return dx * dx + dy * dy <= r * r;
  }

  function readyToSwing(arm, now) {
    return arm.swing === 0 && now - arm.lastHitAt >= arm.cooldownMs;
  }

  function startDrop(arm, now) {
    arm.swing = 3;
    arm.swingAt = now;
  }

  function rawGoalX(arm, sprite) {
    const comfort = Math.cos(ARM_MAX) * P.armLength;
    return sprite.x - arm.side * comfort;
  }

  function goalXFor(arm, sprite) {
    return Math.max(MIN_X, Math.min(MAX_X, rawGoalX(arm, sprite)));
  }

  // True when the unclamped comfort stand would sit past the side bound.
  function standWouldClamp(arm, sprite) {
    const raw = rawGoalX(arm, sprite);
    return raw < MIN_X || raw > MAX_X;
  }

  // 0 if this arm is on the balloon's side of the body, or the balloon is
  // centered on the body. 1 if the arm is on the opposite side.
  function sideMismatch(arm, sprite) {
    const dx = sprite.x - root.x;
    if (dx === 0) return 0;
    const want = dx > 0 ? 1 : -1;
    return arm.side === want ? 0 : 1;
  }

  // Lower is better: unclamped comfort stand, then matching side.
  function armPreference(arm, sprite) {
    return (standWouldClamp(arm, sprite) ? 2 : 0) + sideMismatch(arm, sprite);
  }

  function handDist(arm, sprite) {
    const h = handOf(arm);
    return Math.hypot(sprite.x - h.x, sprite.y - h.y);
  }

  function timeUntilLost(sprite) {
    const lostY = Math.min(pivot().y, P.groundY - radiusOf(sprite));
    const y = sprite.y;
    const vy = sprite.body ? sprite.body.velocity.y : 0;
    const gy = sprite.body ? sprite.body.gravity.y : 0;
    if (y >= lostY) return 0;
    const a = 0.5 * gy;
    const b = vy;
    const c = y - lostY;
    if (Math.abs(a) < 1e-6) {
      if (b <= 0) return Infinity;
      return ((lostY - y) / b) * 1000;
    }
    const disc = b * b - 4 * a * c;
    if (disc < 0) return Infinity;
    const t1 = (-b + Math.sqrt(disc)) / (2 * a);
    const t2 = (-b - Math.sqrt(disc)) / (2 * a);
    const ts = [t1, t2].filter((t) => t > 0);
    if (!ts.length) return Infinity;
    return Math.min(...ts) * 1000;
  }

  function timeUntilUsable(arm, sprite, now, _baseCooldownMs, runSpeed) {
    const cooldownMs = arm.cooldownMs;
    let readyMs = 0;
    if (arm.swing === 1 || arm.swing === 2) return Infinity;
    if (arm.swing === 3) {
      const dropLeft = Math.max(0, arm.swingMs - (now - arm.swingAt));
      const sinceHit = arm.lastHitAt > 0 ? now - arm.lastHitAt : 0;
      const afterDrop = Math.max(0, cooldownMs - (sinceHit + dropLeft));
      readyMs = dropLeft + afterDrop;
    } else if (arm.swing === 0) {
      readyMs = arm.lastHitAt > 0 ? Math.max(0, cooldownMs - (now - arm.lastHitAt)) : 0;
    }
    const speed = Math.max(runSpeed || 0, 1);
    const walkMs = (Math.abs(goalXFor(arm, sprite) - root.x) / speed) * 1000;
    return Math.max(readyMs, walkMs);
  }

  function armCanMakeHit(arm, sprite, now, cooldownMs, runSpeed) {
    if (!arm || !sprite || !sprite.active) return false;
    if (arm.swing === 1 || arm.swing === 2) return false;
    const need = timeUntilUsable(arm, sprite, now, cooldownMs, runSpeed);
    const have = timeUntilLost(sprite);
    return need <= have - 40;
  }

  function assignArm(arm, sprite, reason, candidates) {
    arm.target = sprite;
    log('pair', {
      order: reason === 'alternate' ? 1 : reason === 'nearest' ? 1 : 2,
      arm: arm.name,
      balloon: balloonId(sprite),
      dist: Math.round(handDist(arm, sprite) * 10) / 10,
      reason,
      lastHitArm: state.lastHitArm,
      candidates: candidates.map((s) => ({
        balloon: balloonId(s),
        left: Math.round(handDist(state.arms.left, s) * 10) / 10,
        right: Math.round(handDist(state.arms.right, s) * 10) / 10,
      })),
    });
  }

  function pairByClosest(free, candidates) {
    const pairs = [];
    for (const arm of free) {
      for (const sprite of candidates) {
        pairs.push({
          arm,
          sprite,
          dist: handDist(arm, sprite),
          pref: armPreference(arm, sprite),
        });
      }
    }
    // Prefer an unclamped, same-side stand; equal preference keeps closest-arm
    // order, and a centered balloon (pref tie) keeps the previous left-first
    // behavior because left is pushed first.
    pairs.sort((a, b) => a.pref - b.pref || a.dist - b.dist);
    const usedArms = new Set();
    const usedSprites = new Set();
    let order = 0;
    for (const pair of pairs) {
      if (usedArms.has(pair.arm) || usedSprites.has(pair.sprite)) continue;
      const defer =
        standWouldClamp(pair.arm, pair.sprite) &&
        !canTouch(pair.arm, pair.sprite) &&
        // Only defer to an arm that is actually available (1.1 fix: a busy
        // arm, already chasing another balloon, used to win this check and
        // the tapped second balloon was never assigned to anyone).
        free.some(
          (a) => a !== pair.arm && !usedArms.has(a) && armPreference(a, pair.sprite) < pair.pref,
        );
      if (defer) continue;
      order += 1;
      assignArm(pair.arm, pair.sprite, order === 1 ? 'nearest' : 'other-arm-next', candidates);
      usedArms.add(pair.arm);
      usedSprites.add(pair.sprite);
      if (usedArms.size === free.length) break;
    }
  }

  // 1.1 urgency, widened in 1.4: a tapped balloon that no arm is going for
  // and that will land well before an idle arm's current target takes that
  // arm (the arm whose target lands last). 1.1 only did this when neither
  // arm was free; a free arm sent elsewhere then left the tapped balloon
  // to fall while the other arm waited on a balloon still high up.
  function stealForWaiting() {
    const waiting = state.pursuit
      .filter((s) => s && s.active && !armList().some((a) => a.target === s))
      .map((s) => ({ s, t: timeUntilLost(s) }))
      .sort((x, y) => x.t - y.t);
    for (const { s, t } of waiting) {
      let best = null;
      let bestT = -Infinity;
      for (const a of armList()) {
        if (a.swing !== 0 || !a.target || !a.target.active) continue;
        const ta = timeUntilLost(a.target);
        if (ta > t + STEAL_MARGIN_MS && ta > bestT) {
          best = a;
          bestT = ta;
        }
      }
      if (!best) break;
      log('steal', { arm: best.name, from: balloonId(best.target), to: balloonId(s), lostMs: Math.round(t) });
      best.target = s;
    }
  }

  function pairFreeArms(now, cooldownMs, balloons, runSpeed) {
    pairArmsOnce(now, cooldownMs, balloons, runSpeed);
    if (!TAP_TO_TRACK && state.pursuit.some((x) => x && x.active)) stealForWaiting();
  }

  function pairArmsOnce(now, cooldownMs, balloons, runSpeed) {
    const free = armList().filter((a) => a.swing === 0 && !a.target);
    const taken = new Set(
      armList().filter((a) => a.target && a.target.active).map((a) => a.target),
    );
    const hunting =
      state.pursuit.some((s) => s && s.active) ||
      armList().some((a) => a.swing !== 0) ||
      // After a hit, pursuit is cleared. Keep pairing briefly so the
      // same-side arm can take the next swing (wall rallies) instead of
      // stopping when the other arm cannot reach from here.
      armList().some(
        (a) => a.lastHitAt > 0 && now - a.lastHitAt < Math.max(a.cooldownMs, a.swingMs) + 80,
      );
    if (!hunting) return;

    if (TAP_TO_TRACK) {
      // 1.6: one balloon (the tapped one), one arm on it at a time. The
      // better-placed free arm takes it (the other arm if it just hit).
      const sp = state.pursuit.find((s) => s && s.active);
      if (!sp || armList().some((a) => a.target === sp)) return;
      if (!free.length) return;
      const alt = state.lastHitArm === 'left' ? state.arms.right
        : state.lastHitArm === 'right' ? state.arms.left : null;
      if (alt && free.includes(alt) && armCanMakeHit(alt, sp, now, cooldownMs, runSpeed)
          && !free.some((a) => armPreference(a, sp) < armPreference(alt, sp))) {
        assignArm(alt, sp, 'alternate', [sp]);
        return;
      }
      pairByClosest(free, [sp]);
      return;
    }

    const candidates = [];
    const add = (sprite) => {
      if (sprite && sprite.active && !taken.has(sprite) && !candidates.includes(sprite)) {
        candidates.push(sprite);
      }
    };
    for (const sprite of state.pursuit) add(sprite);
    for (const sprite of balloons) {
      if (!sprite.active) continue;
      if (state.pursuit.includes(sprite) || free.some((a) => armCanReach(a, sprite))) add(sprite);
    }
    if (!candidates.length) return;

    // Two balloons at once: both arms still hit via closest-arm pairing.
    if (free.length >= 2 && candidates.length >= 2) {
      pairByClosest(free, candidates);
      return;
    }

    // Consecutive hits: prefer the other arm when it can make the hit.
    const sprite = candidates[0];
    const alt = state.lastHitArm === 'left'
      ? state.arms.right
      : state.lastHitArm === 'right'
        ? state.arms.left
        : null;
    // 1.1 fix: an alternate arm that is busy with another balloon is not
    // an alternative; skip straight to pairing the free arm(s).
    if (alt && !alt.target && armCanMakeHit(alt, sprite, now, cooldownMs, runSpeed)) {
      const altPref = armPreference(alt, sprite);
      const betterFree = free.some((a) => armPreference(a, sprite) < altPref);
      // Do not send the alternate arm to a clamped stand when it cannot
      // touch from here; the same-side arm will take the next swing.
      const deferClamped =
        standWouldClamp(alt, sprite) &&
        !canTouch(alt, sprite) &&
        armList().some((a) => a !== alt && !a.target && armPreference(a, sprite) < altPref);
      if (!betterFree && !deferClamped) {
        if (free.includes(alt)) assignArm(alt, sprite, 'alternate', candidates);
        return;
      }
    }
    if (!free.length) return;
    pairByClosest(free, candidates);
  }

  function draw() {
    g.clear();
    const shoulder = shoulderY();
    g.lineStyle(3, ink, 1);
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
    // arms: each is attached at the fixed shoulder and moves with the body
    const py = shoulder + 8;
    g.beginPath();
    for (const arm of armList()) {
      const hx = arm.side * Math.cos(arm.angle) * P.armLength;
      const hy = py + Math.sin(arm.angle) * P.armLength;
      g.moveTo(0, py);
      g.lineTo(hx, hy);
    }
    g.strokePath();
    g.fillStyle(ink, 1);
    for (const arm of armList()) {
      const hx = arm.side * Math.cos(arm.angle) * P.armLength;
      const hy = py + Math.sin(arm.angle) * P.armLength;
      g.fillCircle(hx, hy, P.handRadius);
    }
    // head
    const headR = 11;
    const headY = shoulder - headR - 2;
    g.lineStyle(3, ink, 1);
    g.strokeCircle(0, headY, headR);
  }

  function resetArm(arm) {
    arm.target = null;
    arm.swing = 0;
    arm.swingAt = 0;
    arm.angle = ARM_DOWN;
  }

  draw();

  return {
    root,
    // A valid tap: go for this balloon (other in-reach balloons may
    // be paired to the free arm in the same swing).
    runTo(sprite) {
      if (!sprite || !sprite.active) return;
      if (TAP_TO_TRACK) {
        // 1.6: track only this balloon. Arms let go of any other balloon.
        state.pursuit = [sprite];
        for (const arm of armList()) {
          if (arm.target && arm.target !== sprite) arm.target = null;
        }
      } else if (!state.pursuit.includes(sprite)) state.pursuit.push(sprite);
      log('runTo', { balloon: balloonId(sprite) });
    },
    cancel() {
      state.pursuit = [];
      state.walk = null;
      state.lastHitArm = null;
      for (const arm of armList()) resetArm(arm);
      state.running = false;
      draw();
    },
    setX(x) {
      root.x = Math.max(MIN_X, Math.min(MAX_X, x));
      draw();
    },
    playHit(now, armName, tune = {}) {
      state.pose = 1;
      state.hop = 8;
      state.until = now + 280;
      const arm = armName === 'left' || armName === 'right' ? state.arms[armName] : null;
      if (arm) {
        dropPursuit(arm.target);
        arm.lastHitAt = now;
        arm.target = null;
        const f = Number(tune.fatigue) || 0;
        if (f > 0) arm.fatigue = Math.min(1, arm.fatigue + (f / 10) * 0.25);
        arm._readyLogged = false;
        startDrop(arm, now);
        state.lastHitArm = arm.name;
        log('hit', { arm: arm.name, lastHitAt: Math.round(now), lastHitArm: state.lastHitArm });
      }
      draw();
    },
    clearLog() {
      state.log = [];
    },
    getLog() {
      return state.log.slice();
    },
    // Returns an array of { sprite, offset, arm } when a hand touches.
    // tune = getPlayTuning(): swingMs, holdMs, cooldownMs, fatigue (0-10).
    update(now, deltaMs, runSpeed, balloons = [], tune = {}) {
      const dt = Math.min(deltaMs || 0, 50) / 1000;
      const cooldownMs = Number(tune.cooldownMs) || 0;
      const fatigueAmount = Number(tune.fatigue) || 0;
      for (const arm of armList()) {
        if (fatigueAmount > 0) {
          if (arm.swing === 0) {
            // 1.2: floor raised 0.08 -> 0.3/s so at Fatigue 10 a resting arm
            // still recovers between hits (it used to sit at the 3x cap for
            // the whole 4-green stage and the round could not be finished).
            const recover = 0.3 + 0.2 * (1 - fatigueAmount / 10);
            arm.fatigue = Math.max(0, arm.fatigue - recover * dt);
          }
        } else {
          arm.fatigue = 0;
        }
        const scale = Math.min(FATIGUE_MAX_SLOWDOWN,
          1 + arm.fatigue * (0.5 + 1.5 * (fatigueAmount / 10)));
        arm.swingMs = (tune.swingMs ?? P.swingMs) * scale;
        arm.holdMs = (tune.holdMs ?? P.holdMs) * scale;
        arm.cooldownMs = cooldownMs * scale;
      }
      if (state.pose && now >= state.until) {
        state.pose = 0;
        state.hop = 0;
      }

      state.pursuit = state.pursuit.filter((s) => s && s.active);
      for (const arm of armList()) {
        if (arm.target && !arm.target.active) arm.target = null;
      }

      pairFreeArms(now, cooldownMs, balloons, runSpeed);

      // Walk until a free arm's hand can physically reach its balloon.
      // Do not walk while another arm is mid-swing and already able
      // to touch, so that hit is not pulled off the balloon.
      const needWalk = armList().filter(
        (a) => a.target && a.target.active && a.swing !== 3 && !canTouch(a, a.target),
      );
      const protect = armList().some(
        (a) => (a.swing === 1 || a.swing === 2) && a.target && canTouch(a, a.target),
      );
      state.running = false;
      if (!protect && needWalk.length) {
        // Walk toward the balloon that will hit the floor first. A tie keeps
        // the previous left-arm-first order (needWalk comes from armList).
        let arm = needWalk[0];
        let soonest = timeUntilLost(arm.target);
        for (let i = 1; i < needWalk.length; i += 1) {
          const lost = timeUntilLost(needWalk[i].target);
          if (lost < soonest) {
            arm = needWalk[i];
            soonest = lost;
          }
        }
        const goal = goalXFor(arm, arm.target);
        const dx = goal - root.x;
        const stepPx = runSpeed * dt;
        if (Math.abs(dx) > 0.5) {
          root.x += Math.sign(dx) * Math.min(Math.abs(dx), stepPx);
          state.running = true;
          state.stride += stepPx / 9;
        }
        const reached = armCanReach(arm, arm.target);
        const walkInfo = {
          arm: arm.name,
          balloon: balloonId(arm.target),
          goal: Math.round(goal * 10) / 10,
          inReach: reached,
        };
        if (!state.walk || state.walk.arm !== arm.name || state.walk.balloon !== walkInfo.balloon) {
          log('walk-start', walkInfo);
        } else if (reached && !state.walk.inReach) {
          log('walk-arrive', walkInfo);
        }
        state.walk = walkInfo;
      } else {
        if (state.walk && state.walk.inReach === false && !needWalk.length) {
          // walking stopped without arrival; leave the last start in the log
        }
        if (!needWalk.length) state.walk = null;
      }

      const contacts = [];
      for (const arm of armList()) {
        const cooldownMs = arm.cooldownMs;
        if (arm.swing === 0 && arm.lastHitAt > 0 && !arm._readyLogged && now - arm.lastHitAt >= cooldownMs) {
          arm._readyLogged = true;
          log('cooldown-ready', {
            arm: arm.name,
            sinceHit: Math.round(now - arm.lastHitAt),
            restToReady: arm.restAt ? Math.round(now - arm.restAt) : null,
            cooldownMs,
          });
        }
        if (
          arm.swing !== 0 &&
          !arm.target &&
          state.pursuit.some((s) => s && s.active)
        ) {
          const last = state.log[state.log.length - 1];
          if (!last || last.type !== 'rearm-block' || last.arm !== arm.name || now - last.t > 50) {
            log('rearm-block', {
              arm: arm.name,
              balloon: balloonId(state.pursuit.find((s) => s && s.active)),
              swing: arm.swing,
              sinceHit: arm.lastHitAt === -Infinity ? null : Math.round(now - arm.lastHitAt),
              cooldownMs,
              cooldownRemain: arm.lastHitAt === -Infinity ? 0 : Math.max(0, Math.round(cooldownMs - (now - arm.lastHitAt))),
              reason: 'not-at-rest',
            });
          }
        }
        if (arm.target && arm.swing === 0 && readyToSwing(arm, now) && armCanReach(arm, arm.target)) {
          arm.swing = 1;
          arm.swingAt = now;
          log('swing-start', { arm: arm.name, balloon: balloonId(arm.target) });
        } else if (
          arm.target &&
          arm.swing === 0 &&
          armCanReach(arm, arm.target) &&
          !readyToSwing(arm, now)
        ) {
          const remain = Math.max(0, cooldownMs - (now - arm.lastHitAt));
          const last = state.log[state.log.length - 1];
          if (!last || last.type !== 'rearm-block' || last.arm !== arm.name || now - last.t > 50) {
            log('rearm-block', {
              arm: arm.name,
              balloon: balloonId(arm.target),
              swing: arm.swing,
              sinceHit: arm.lastHitAt === -Infinity ? null : Math.round(now - arm.lastHitAt),
              cooldownMs,
              cooldownRemain: Math.round(remain),
              reason: arm.swing !== 0 ? 'not-at-rest' : 'cooldown',
            });
          }
        }

        if (arm.swing === 1 || arm.swing === 2) {
          const sprite = arm.target;
          const aim = sprite ? aimAngle(arm, sprite) : ARM_MIN;
          if (arm.swing === 1) {
            const k = Math.min(1, (now - arm.swingAt) / arm.swingMs);
            const ease = 1 - (1 - k) * (1 - k);
            arm.angle = ARM_DOWN + (aim - ARM_DOWN) * ease;
            if (k >= 1) {
              arm.swing = 2;
              arm.swingAt = now;
            }
          } else {
            arm.angle = aim;
            if (now - arm.swingAt >= arm.holdMs) startDrop(arm, now);
          }
          if (sprite && touching(arm, sprite)) {
            const h = handOf(arm);
            const r = radiusOf(sprite) + P.handRadius * P.handHitScale;
            const offset = Math.max(-1, Math.min(1, (sprite.x - h.x) / r));
            contacts.push({ sprite, offset, arm: arm.name });
            arm.lastContact = {
              arm: arm.name,
              hand: { x: h.x, y: h.y },
              balloon: { x: sprite.x, y: sprite.y },
              dist: Math.hypot(sprite.x - h.x, sprite.y - h.y),
              limit: r,
              armDeg: arm.angle / DEG,
            };
          }
        } else if (arm.swing === 3) {
          const k = Math.min(1, (now - arm.swingAt) / arm.swingMs);
          arm.angle = arm.angle + (ARM_DOWN - arm.angle) * k;
          if (k >= 1) {
            const restAt = now;
            const dropMs = arm.lastHitAt > 0 ? restAt - arm.lastHitAt : null;
            arm.swing = 0;
            arm.angle = ARM_DOWN;
            arm.restAt = restAt;
            log('rest', {
              arm: arm.name,
              dropMs: dropMs == null ? null : Math.round(dropMs),
              cooldownMs,
              cooldownRemain: arm.lastHitAt > 0 ? Math.max(0, Math.round(cooldownMs - (restAt - arm.lastHitAt))) : 0,
            });
          }
        }
      }

      draw();
      return contacts;
    },
    debugState() {
      const arms = {};
      for (const arm of armList()) {
        const h = handOf(arm);
        arms[arm.name] = {
          side: arm.side,
          swing: arm.swing,
          armDeg: Math.round((arm.angle / DEG) * 10) / 10,
          hand: { x: h.x, y: h.y, r: P.handRadius, hitR: P.handRadius * P.handHitScale },
          hasTarget: !!arm.target,
          target: balloonId(arm.target),
          lastHitAt: arm.lastHitAt === -Infinity ? null : arm.lastHitAt,
          restAt: arm.restAt || 0,
          lastContact: arm.lastContact || null,
          canReachTarget: arm.target ? armCanReach(arm, arm.target) : null,
          fatigue: +arm.fatigue.toFixed(3),
          swingMs: Math.round(arm.swingMs),
          cooldownMs: Math.round(arm.cooldownMs),
        };
      }
      return {
        x: root.x,
        running: state.running,
        walk: state.walk,
        pursuit: state.pursuit.map(balloonId),
        lastHitArm: state.lastHitArm,
        arms,
        // keep a compact single-arm style snapshot for older readers
        swing: state.arms.right.swing || state.arms.left.swing,
        hand: handOf(state.arms.right),
        lastContact: state.arms.right.lastContact || state.arms.left.lastContact || null,
      };
    },
  };
}
