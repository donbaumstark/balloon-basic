// 5.7.19: the big-head cartoon kid (replaces the stick figure for the player). One shared draw function for My Day and boards 1-10.
// Draw only: it is painted over the guy's invisible physics box (GUY: 28 x 84), so hit boxes, arm reach, walk speed and fatigue are unchanged.
// All colors come from CHARACTER in config.js.
import { GUY, CHARACTER } from './config.js?v=20261201v5chx';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
export const SWING_MS = 400;   // same cosmetic arm swing as the stick figure (it is set from main.js)

// squash on a hit: a quick squash, then a stretch, then settle (about 0.3 s). Returns -1 (squash) .. +0.33 (stretch) .. 0.
export const hitWobble = (ms) => {
  if (ms < 0 || ms > 320) return 0;
  if (ms < 70) return -ms / 70;
  const p = (ms - 70) / 250;
  return -Math.cos(p * Math.PI * 1.5) * (1 - p);
};

// opts: { now, phase, swingAt, handScale, armsUp, sprint, facing, moving, aim: {x, y} | null }
export function drawKid(gg, body, opts) {
  const C = CHARACTER.colors;
  const u = body.height / GUY.height;                 // 1 for the player
  const gx = body.center.x, top = body.y, feet = body.bottom;
  const now = opts.now || 0, face = opts.facing || 1, sprint = !!opts.sprint && !opts.armsUp;
  const hs = opts.handScale || 1;
  const elapsed = now - (opts.swingAt ?? -1e9);
  const swinging = elapsed >= 0 && elapsed < SWING_MS;
  const wob = hitWobble(elapsed);
  const sx = 1 - wob * 0.1, sy = 1 + wob * 0.12;       // squash is about the feet
  const OW = CHARACTER.outlineWidth * u;
  const X = (x) => gx + x * u * sx;
  const Y = (y) => feet + (top + y * u - feet) * sy;   // y is measured from the top of the box
  const W = (w) => w * u * sx, Hh = (h) => h * u * sy;

  // walk bob and an idle breath
  const moving = !!opts.moving;
  const bob = moving ? -Math.abs(Math.sin(opts.phase)) * 2.4 * u : -(Math.sin(now / 430) * 0.5 + 0.5) * 0.9 * u;
  const lean = sprint ? 7 * u * face : 0;
  const sw = Math.sin(opts.phase) * (sprint ? 6 : 4.2) * (moving ? 1 : 0);
  const air = !!opts.armsUp;

  // helpers: every point goes through X / Y so the squash applies to all of it
  const ell = (cx, cy, rx, ry, col, stroke = true) => {
    gg.fillStyle(col, 1).fillEllipse(X(cx), Y(cy), W(rx * 2), Hh(ry * 2));
    if (stroke) gg.lineStyle(OW, C.outline, 1).strokeEllipse(X(cx), Y(cy), W(rx * 2), Hh(ry * 2));
  };
  const rrect = (x, y, w, h, r, col) => {
    gg.fillStyle(col, 1).fillRoundedRect(X(x), Y(y), W(w), Hh(h), Math.min(W(r), Hh(h) / 2));
    gg.lineStyle(OW, C.outline, 1).strokeRoundedRect(X(x), Y(y), W(w), Hh(h), Math.min(W(r), Hh(h) / 2));
  };
  const limb = (x0, y0, x1, y1, w, col) => {   // a thick rounded segment with an outline
    const a = [X(x0), Y(y0)], b = [X(x1), Y(y1)], ww = w * u * sx;
    gg.lineStyle(ww + OW * 2, C.outline, 1).lineBetween(a[0], a[1], b[0], b[1]);
    gg.fillStyle(C.outline, 1).fillCircle(a[0], a[1], ww / 2 + OW).fillCircle(b[0], b[1], ww / 2 + OW);
    gg.lineStyle(ww, col, 1).lineBetween(a[0], a[1], b[0], b[1]);
    gg.fillStyle(col, 1).fillCircle(a[0], a[1], ww / 2).fillCircle(b[0], b[1], ww / 2);
  };

  // --- a soft floor shadow
  gg.fillStyle(0x000000, 0.28).fillEllipse(gx, feet - 1.5 * u, 30 * u * sx, 5 * u);

  // --- legs and sneakers (they stay on the floor; they swing when he walks, tuck when he hops)
  const legY0 = 62, shoeY = 78;
  for (const side of [-1, 1]) {
    const phase = side * sw;                                   // opposite legs
    const lift = moving && Math.sin(opts.phase + (side > 0 ? 0 : Math.PI)) > 0.55 ? 2.6 : 0;
    const tuck = air ? 8 : 0;
    const fx = side * 5.6 + (air ? side * 1.5 : phase) + face * 0.8;
    const fy = shoeY - lift - tuck;
    limb(side * 5, legY0, fx, fy - 3, 5.2, C.skin);
    // sneaker: white body, a colored toe cap toward the way he faces, a sole stripe
    ell(fx + face * 1.8, fy + 1.2, 8.2, 4.8, C.shoes);
    gg.fillStyle(C.shoeTrim, 1).fillEllipse(X(fx + face * 6), Y(fy + 1.6), W(5), Hh(5.2));
    gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(fx - 7), Y(fy + 4.6), X(fx + 9), Y(fy + 4.6));
  }

  // --- upper body (rides the bob)
  const bx = lean * 0.55, by = bob;
  // shorts
  rrect(-10.6 + bx, 51 + by, 21.2, 13, 3.5, C.shorts);
  gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(bx), Y(56 + by), X(bx), Y(64 + by));
  // t-shirt
  rrect(-10.6 + bx, 33 + by, 21.2, 21, 5, C.shirt);
  gg.fillStyle(C.shirtTrim, 1).fillRect(X(-10 + bx), Y(43 + by), W(20), Hh(3.4));

  // --- arms: sleeve, skin, mitten. rest -> reaching up (the same V as the hit boxes, hands up by the head)
  let raise = air ? 1 : 0;
  if (!air && swinging) { const t = clamp((elapsed / SWING_MS - 0.5) * 2, 0, 1); raise = 1 - t; }   // up, hold, back down
  const aim = opts.aim || null;
  const reachSide = (side) => {   // arm swings toward a balloon above him on that side
    if (!aim) return 0;
    const dx = aim.x - gx, dy = top - aim.y;
    if (dy < -10 || dy > 260 || Math.abs(dx) > 150) return 0;
    const near = 1 - Math.abs(dx) / 150;
    return (Math.sign(dx) === side ? 0.85 : 0.3) * near;
  };
  const pose = { moving, bob: +bob.toFixed(2), sx: +sx.toFixed(3), sy: +sy.toFixed(3), happy: false, raise: { '-1': 0, '1': 0 } };
  const arm = (side) => {
    const r = Math.max(raise, reachSide(side));
    pose.raise[side] = +r.toFixed(2);
    const shx = side * 11 + bx, shy = 38 + by;
    const aimLean = aim ? clamp((aim.x - gx) * 0.06, -5, 5) : 0;
    // rest pose: hangs by his side and sways a little as he walks
    const restElb = [side * 17 + bx, 48 + by], restHand = [side * 17 - side * 1 + (moving ? -side * sw * 0.6 : 0) + bx, 60 + by];
    // up pose: out past the head to a hand beside and above it (inside the hit box of the hand)
    const spread = 21 + (hs - 1) * 15;
    const upElb = [side * 26 + bx * 0.4, 24 + by * 0.4], upHand = [side * spread + aimLean + bx * 0.2, -8];
    const e = [lerp(restElb[0], upElb[0], r), lerp(restElb[1], upElb[1], r)];
    const h = [lerp(restHand[0], upHand[0], r), lerp(restHand[1], upHand[1], r)];
    limb(shx, shy, e[0], e[1], 7, C.shirt);                    // sleeve + upper arm
    limb(lerp(shx, e[0], 0.55), lerp(shy, e[1], 0.55), e[0], e[1], 5.4, C.skin);
    limb(e[0], e[1], h[0], h[1], 5.4, C.skin);                 // forearm
    // mitten: a round palm and a little thumb toward the body (bigger with the hands power-up)
    const mr = 5.6 * (1 + (hs - 1) * 0.5);
    ell(h[0], h[1], mr, mr * 0.95, C.hands);
    ell(h[0] - side * (mr * 0.8), h[1] - (r > 0.5 ? mr * 0.45 : -mr * 0.1), mr * 0.45, mr * 0.4, C.hands);
  };
  arm(-face); arm(face);       // the far arm first, so the near arm is in front

  // --- head: big and round, hair, tuft, ears, face
  const hx = lean, hy = by;
  const HR_Y = (CHARACTER.headFrac * GUY.height) / 2, HR_X = HR_Y * 1.06;   // about 43 % of the body height
  const cy = HR_Y + hy, cx = hx;
  // ears
  ell(cx - HR_X + 0.5, cy + 3, 3.6, 4.2, C.skin); ell(cx + HR_X - 0.5, cy + 3, 3.6, 4.2, C.skin);
  // tuft (behind the head so it grows out of the hair)
  const tuftBack = -face;
  gg.fillStyle(C.hair, 1).lineStyle(OW, C.outline, 1);
  const tuft = [[cx - 4 + tuftBack * 1, cy - HR_Y + 2.5], [cx + tuftBack * 3, cy - HR_Y - 10], [cx + 5 + tuftBack * 1, cy - HR_Y + 2]];
  gg.fillPoints(tuft.map((p) => ({ x: X(p[0]), y: Y(p[1]) })), true);
  gg.strokePoints(tuft.map((p) => ({ x: X(p[0]), y: Y(p[1]) })), false);
  const tuft2 = [[cx + 1 + tuftBack * 2, cy - HR_Y + 2.5], [cx + 8 + tuftBack * 5, cy - HR_Y - 6], [cx + 9 + tuftBack * 2, cy - HR_Y + 4]];
  gg.fillPoints(tuft2.map((p) => ({ x: X(p[0]), y: Y(p[1]) })), true);
  // the face, then the hair cap (the top of the head down to a ragged fringe), then one outline on top
  ell(cx, cy, HR_X, HR_Y, C.skin, false);
  const cap = [];
  for (let i = 0; i <= 16; i += 1) { const a = Math.PI + (Math.PI * i) / 16; cap.push({ x: X(cx + Math.cos(a) * (HR_X + 0.4)), y: Y(cy + Math.sin(a) * (HR_Y + 0.4)) }); }
  const fy = cy - HR_Y * 0.34;
  for (const [fx, fo] of [[HR_X * 0.98, 3.5], [HR_X * 0.62, -1], [HR_X * 0.28, 4], [-HR_X * 0.05, -2], [-HR_X * 0.4, 3.5], [-HR_X * 0.75, 0], [-HR_X * 0.98, 4]]) cap.push({ x: X(cx + fx), y: Y(fy + fo) });
  gg.fillStyle(C.hair, 1).fillPoints(cap, true);
  gg.lineStyle(OW, C.outline, 1).strokePoints(cap, true);
  gg.lineStyle(OW, C.outline, 1).strokeEllipse(X(cx), Y(cy), W(HR_X * 2), Hh(HR_Y * 2));
  // cheeks, eyes, smile (looks the way he faces; blinks now and then; a happy face on a hit)
  const ex = 7.2, ey = cy + 3.2, look = face * 1.6;
  gg.fillStyle(C.cheeks, 0.55).fillEllipse(X(cx - 12.6 + look * 0.4), Y(cy + 10.5), W(5.6), Hh(3.6)).fillEllipse(X(cx + 12.6 + look * 0.4), Y(cy + 10.5), W(5.6), Hh(3.6));
  const blink = (now % 3600) < 130;
  const happy = swinging && elapsed < 260; pose.happy = happy;
  for (const side of [-1, 1]) {
    const x = cx + side * ex + look;
    if (happy) {
      gg.lineStyle(2.2 * u, C.eyes, 1).beginPath(); gg.arc(X(x), Y(ey + 1.5), W(3.4), Math.PI * 1.08, Math.PI * 1.92, false); gg.strokePath();
    } else if (blink) {
      gg.lineStyle(2 * u, C.eyes, 1).lineBetween(X(x - 3.2), Y(ey + 1), X(x + 3.2), Y(ey + 1));
    } else {
      gg.fillStyle(C.eyes, 1).fillEllipse(X(x), Y(ey), W(7), Hh(9.4));
      gg.fillStyle(0xffffff, 1).fillCircle(X(x + 1), Y(ey - 2), 1.6 * u).fillCircle(X(x - 1.1), Y(ey + 2.2), 0.8 * u);
    }
  }
  const mx = cx + look * 0.7, my = cy + 11;
  if (happy) {   // open, laughing mouth
    gg.fillStyle(C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 2.2), W(5.2), 0, Math.PI, false); gg.closePath(); gg.fillPath();
    gg.fillStyle(0xff8f8f, 1).fillEllipse(X(mx), Y(my + 1.3), W(4.4), Hh(2.6));
  } else {
    gg.lineStyle(2.2 * u, C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 3), W(5), Math.PI * 0.12, Math.PI * 0.88, false); gg.strokePath();
  }

  // --- sprint: a few short speed lines trailing behind (draw only), like the stick figure
  if (sprint) {
    for (let i = 0; i < 3; i += 1) {
      const y = top + (40 + i * 9) * u + by;
      const flick = (Math.floor(now / 70) + i) % 3;
      const back = gx - face * (22 * u + flick * 5 * u), len = 11 * u + (i % 2) * 4 * u;
      gg.lineStyle(2, C.shirt, 0.6).lineBetween(back, y, back - face * len, y - 1.5 * u);
    }
  }
  return pose;
}
