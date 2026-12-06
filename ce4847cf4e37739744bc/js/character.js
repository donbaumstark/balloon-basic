// 5.7.19: the big-head cartoon kid (replaces the stick figure for the player). One shared draw function for My Day and boards 1-10.
// 5.7.21: the default look is CHARACTER_PRESETS.don (buzz cut, blue eyes, sage tee, black shorts, maroon sneakers, earbuds). Draw only.
// Draw only: it is painted over the guy's invisible physics box (GUY: 28 x 84), so hit boxes, arm reach, walk speed and fatigue are unchanged.
// All colors and style flags come from CHARACTER in config.js.
import { GUY, CHARACTER } from './config.js?v=20261201v5cix';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
// 5.7.32: cosmetic hats earned with stars. Draw only. myday.js sets it (the draw call in main.js is untouched); null = no hat.
let HAT = null;
export const setHat = (h) => { HAT = h || null; };
export const getHat = () => HAT;
// 5.7.35: bright running shoes (the 20-star unlock). Draw only, like the hat.
let SHOES = false;
export const setShoes = (on) => { SHOES = !!on; };
export const getShoes = () => SHOES;
// 5.8.3: white stem earbuds (the 50-star unlock). Draw only, like the hat and the shoes: they replace the gray ear-hooks.
let BUDS = false;
export const setBuds = (on) => { BUDS = !!on; };
export const getBuds = () => BUDS;
// 5.8.6: black Beats-style ear-hook earbuds (the 60-star unlock, drawn from scratch). Draw only; they replace the white pair.
let BEATS = false;
export const setBeats = (on) => { BEATS = !!on; };
export const getBeats = () => BEATS;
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

  // --- legs, socks and sneakers (they stay on the floor; they swing when he walks, tuck when he hops)
  const legY0 = 62, shoeY = 78;
  for (const side of [-1, 1]) {
    const phase = side * sw;                                   // opposite legs
    const lift = moving && Math.sin(opts.phase + (side > 0 ? 0 : Math.PI)) > 0.55 ? 2.6 : 0;
    const tuck = air ? 8 : 0;
    const fx = side * 5.6 + (air ? side * 1.5 : phase) + face * 0.8;
    const fy = shoeY - lift - tuck;
    limb(side * 5, legY0, fx, fy - 3, 5.2, C.skin);
    if (CHARACTER.socks) {   // white ankle sock, sitting just above the shoe
      gg.fillStyle(C.socks, 1).fillEllipse(X(fx), Y(fy - 4.4), W(5.2), Hh(4.2));
      gg.lineStyle(OW * 0.7, C.outline, 0.85).strokeEllipse(X(fx), Y(fy - 4.4), W(5.2), Hh(4.2));
      gg.fillStyle(C.socks, 1).fillRect(X(fx - 2.6), Y(fy - 5.4), W(5.2), Hh(1.3));   // a short cuff
    }
    // maroon sneaker, white sole, white laces
    ell(fx + face * 1.8, fy + 1.2, 8.2, 4.8, SHOES ? 0xff5a1f : C.shoes);   // 5.7.35 running shoes: bright orange body
    gg.fillStyle(SHOES ? 0xffffff : (C.shoeSole || C.shoeTrim || 0xffffff), 1).fillEllipse(X(fx + face * 1.2), Y(fy + 3.8), W(SHOES ? 9.4 : 8.6), Hh(SHOES ? 2.9 : 2.3));
    if (SHOES) {   // a lime stripe from heel to toe, a lime heel tab and a pale mesh patch on the toe, so they read at phone size
      gg.lineStyle(1.7 * u, 0xd6ff2e, 1).lineBetween(X(fx - face * 4.6), Y(fy + 2.3), X(fx + face * 5.4), Y(fy - 0.4));
      gg.fillStyle(0xd6ff2e, 1).fillEllipse(X(fx - face * 5.6), Y(fy + 0.2), W(2.2), Hh(3.4));
      gg.fillStyle(0xffd9c2, 0.9).fillEllipse(X(fx + face * 5.4), Y(fy + 1.6), W(3.2), Hh(2.4));
    }
    gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(fx - 7), Y(fy + 4.8), X(fx + 9), Y(fy + 4.8));
    if (CHARACTER.laces) {
      gg.lineStyle(1.15 * u, C.laces || 0xffffff, 1);
      for (let i = 0; i < 3; i += 1) gg.lineBetween(X(fx - 2 + face * 0.4), Y(fy - 0.5 + i * 1.25), X(fx + 3.2 + face * 0.8), Y(fy + 0.3 + i * 1.25));
    }
  }

  // --- upper body (rides the bob)
  const bx = lean * 0.55, by = bob;
  // black athletic shorts, bright green side stripe
  rrect(-10.6 + bx, 51 + by, 21.2, 13, 3.5, C.shorts);
  if (CHARACTER.shortsStripe && C.shortsStripe != null) {
    gg.fillStyle(C.shortsStripe, 1).fillRect(X(-10.4 + bx), Y(52.4 + by), W(3.4), Hh(10.4));
    gg.fillStyle(C.shortsStripe, 1).fillRect(X(7.2 + bx), Y(52.4 + by), W(3.4), Hh(10.4));
  }
  gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(bx), Y(56 + by), X(bx), Y(64 + by));
  // sage crew tee (no chest stripe); a small faded green print
  rrect(-10.6 + bx, 33 + by, 21.2, 21, 5, C.shirt);
  if (CHARACTER.shirtPrint && C.shirtPrint != null) {
    gg.fillStyle(C.shirtPrint, 0.42).fillEllipse(X(bx + face * 0.4), Y(43.6 + by), W(6.4), Hh(7.6));
    gg.lineStyle(1.15 * u, C.shirtPrint, 0.4).lineBetween(X(bx + face * 0.4), Y(47.2 + by), X(bx + face * 0.4 - 1.1), Y(50.4 + by));
  }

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

  // --- head: big and round, hair, ears, face
  const hx = lean, hy = by;
  const HR_Y = (CHARACTER.headFrac * GUY.height) / 2, HR_X = HR_Y * 1.06;   // about 43 % of the body height
  const cy = HR_Y + hy, cx = hx;
  // ears (earbuds go on after the hair so they sit in front)
  ell(cx - HR_X + 0.5, cy + 3, 3.6, 4.2, C.skin); ell(cx + HR_X - 0.5, cy + 3, 3.6, 4.2, C.skin);
  // the face, then the hair
  ell(cx, cy, HR_X, HR_Y, C.skin, false);
  if (CHARACTER.hairStyle === 'buzz') {
    // a close buzz: stays inside the skull (not a beanie), thinner / lighter on the crown, no tuft
    // 5.7.28 (from his photos): short and a little high on the forehead, receding at the temples (a soft M), buzzed down the sides to the ears
    const HL = [[0, -0.34], [0.3, -0.42], [0.5, -0.66], [0.7, -0.4], [0.88, -0.18], [1, -0.02]];
    const hlAt = (uu) => { for (let k = 1; k < HL.length; k += 1) if (uu <= HL[k][0]) { const [u0, f0] = HL[k - 1], [u1, f1] = HL[k]; return cy + HR_Y * (f0 + (f1 - f0) * ((uu - u0) / (u1 - u0))); } return cy + HR_Y * HL[HL.length - 1][1]; };
    const cap = [];
    for (let i = 0; i <= 20; i += 1) {
      const a = Math.PI + (Math.PI * i) / 20;
      cap.push({ x: X(cx + Math.cos(a) * (HR_X - 0.15)), y: Y(cy + Math.sin(a) * (HR_Y - 0.15)) });
    }
    for (let i = 20; i >= 0; i -= 1) {
      const t = i / 20, x = cx + (t * 2 - 1) * (HR_X - 0.2);
      cap.push({ x: X(x), y: Y(hlAt(Math.abs(t * 2 - 1))) });
    }
    gg.fillStyle(C.hair, 1).fillPoints(cap, true);
    // thinner on top: a lighter crown so a little scalp shows through
    gg.fillStyle(C.hairTop || C.hair, 0.85).fillEllipse(X(cx), Y(cy - HR_Y * 0.62), W(HR_X * 0.95), Hh(HR_Y * 0.55));
    gg.fillStyle(C.skin, 0.22).fillEllipse(X(cx), Y(cy - HR_Y * 0.68), W(HR_X * 0.55), Hh(HR_Y * 0.28));
    const dots = [
      [0, -HR_Y * 0.82], [5.5, -HR_Y * 0.74], [-5.5, -HR_Y * 0.74], [10, -HR_Y * 0.58], [-10, -HR_Y * 0.58],
      [13.5, -HR_Y * 0.36], [-13.5, -HR_Y * 0.36], [15, -HR_Y * 0.12], [-15, -HR_Y * 0.12],
      [7.5, -HR_Y * 0.44], [-7.5, -HR_Y * 0.44], [3, -HR_Y * 0.28], [-3, -HR_Y * 0.28],
      [11, -HR_Y * 0.2], [-11, -HR_Y * 0.2], [0, -HR_Y * 0.24], [5, -HR_Y * 0.12], [-5, -HR_Y * 0.12],
    ];
    for (const [dx, dy] of dots) {
      if (dy > hlAt(Math.min(1, Math.abs(dx) / HR_X)) - cy - 1.2) continue;   // only on the hair, never on the forehead
      const onTop = dy < -HR_Y * 0.5;
      gg.fillStyle(C.hair, onTop ? 0.25 : 0.5).fillCircle(X(cx + dx), Y(cy + dy), (onTop ? 0.4 : 0.55) * u);
    }
    for (const sd of [-1, 1]) for (const [dx, dy] of [[11.5, -HR_Y * 0.3], [13.5, -HR_Y * 0.16], [9.5, -HR_Y * 0.44]]) gg.fillStyle(C.hairGray || C.hair, 0.7).fillCircle(X(cx + sd * dx), Y(cy + dy), 0.6 * u);   // a few gray flecks at the temples
  } else {
    // tuft + a ragged fringe (kept for a later Max-style preset)
    const tuftBack = -face;
    gg.fillStyle(C.hair, 1).lineStyle(OW, C.outline, 1);
    const tuft = [[cx - 4 + tuftBack * 1, cy - HR_Y + 2.5], [cx + tuftBack * 3, cy - HR_Y - 10], [cx + 5 + tuftBack * 1, cy - HR_Y + 2]];
    gg.fillPoints(tuft.map((p) => ({ x: X(p[0]), y: Y(p[1]) })), true);
    gg.strokePoints(tuft.map((p) => ({ x: X(p[0]), y: Y(p[1]) })), false);
    const tuft2 = [[cx + 1 + tuftBack * 2, cy - HR_Y + 2.5], [cx + 8 + tuftBack * 5, cy - HR_Y - 6], [cx + 9 + tuftBack * 2, cy - HR_Y + 4]];
    gg.fillPoints(tuft2.map((p) => ({ x: X(p[0]), y: Y(p[1]) })), true);
    const cap = [];
    for (let i = 0; i <= 16; i += 1) { const a = Math.PI + (Math.PI * i) / 16; cap.push({ x: X(cx + Math.cos(a) * (HR_X + 0.4)), y: Y(cy + Math.sin(a) * (HR_Y + 0.4)) }); }
    const fy = cy - HR_Y * 0.34;
    for (const [fx, fo] of [[HR_X * 0.98, 3.5], [HR_X * 0.62, -1], [HR_X * 0.28, 4], [-HR_X * 0.05, -2], [-HR_X * 0.4, 3.5], [-HR_X * 0.75, 0], [-HR_X * 0.98, 4]]) cap.push({ x: X(cx + fx), y: Y(fy + fo) });
    gg.fillStyle(C.hair, 1).fillPoints(cap, true);
    gg.lineStyle(OW, C.outline, 1).strokePoints(cap, true);
  }
  gg.lineStyle(OW, C.outline, 1).strokeEllipse(X(cx), Y(cy), W(HR_X * 2), Hh(HR_Y * 2));
  if (HAT === 'ledBeanie') {
    // 5.7.32 LED beanie (from his photo, drawn fresh, no label art): a charcoal knit beanie with a folded ribbed cuff to the brow and a small
    // rounded light panel on the front with four bright LEDs and a soft cool glow. It sits over the hair; the face, ears, arms and hit boxes are untouched.
    const BX = HR_X + 1.3, topY = cy - HR_Y - 2.2, cuffB = (t) => cy - 6 + t * t * 4.6, cuffT = (t) => cuffB(t) - 8.4;
    const edge = (fn) => { const pts = []; for (let i = 0; i <= 16; i += 1) { const t = -1 + (2 * i) / 16; pts.push({ x: X(cx + t * BX), y: Y(fn(t)) }); } return pts; };
    const top = edge(cuffT), bot = edge(cuffB);
    // dome: from the left cuff-top corner up over the crown and down to the right
    const crown = [];
    for (let i = 0; i <= 24; i += 1) { const a = Math.PI + (Math.PI * i) / 24, t = Math.cos(a); crown.push({ x: X(cx + t * BX), y: Y(cuffT(t) + Math.sin(a) * (cuffT(0) - topY)) }); }
    const domeFill = [...crown, ...top.slice().reverse()];
    gg.fillStyle(0x2b2e34, 1).fillPoints(domeFill, true);
    gg.fillStyle(0x474b52, 0.5).fillEllipse(X(cx - 5), Y(topY + 5.5), W(11), Hh(6));          // soft knit highlight
    for (let k = -4; k <= 4; k += 1) { const t = k / 4.6; gg.lineStyle(0.7 * u, 0x2a2d32, 0.5).lineBetween(X(cx + t * BX * 0.9), Y(cuffT(t) - 0.4), X(cx + t * BX * 0.6), Y(topY + 2.6 + Math.abs(t) * 5)); }   // knit ribs running up to the crown
    // folded cuff: a slightly darker ribbed band
    const cuff = [...top, ...bot.slice().reverse()];
    gg.fillStyle(0x24272c, 1).fillPoints(cuff, true);
    for (let k = -9; k <= 9; k += 1) { const t = k / 9.6; gg.lineStyle(0.7 * u, 0x1f2125, 0.55).lineBetween(X(cx + t * BX), Y(cuffT(t) + 0.5), X(cx + t * BX), Y(cuffB(t) - 0.5)); }
    gg.lineStyle(0.9 * u, 0x555a62, 0.8).strokePoints(top, false);                                // the fold's edge catches the light
    gg.lineStyle(OW, C.outline, 1).strokePoints([...crown], false).strokePoints(bot, false);
    gg.lineStyle(OW * 0.8, C.outline, 1).lineBetween(X(cx - BX), Y(cuffT(-1)), X(cx - BX), Y(cuffB(-1))).lineBetween(X(cx + BX), Y(cuffT(1)), X(cx + BX), Y(cuffB(1)));
    // the light: soft glow, a rounded gray frame, four bright LEDs (2 x 2)
    const lx = cx, ly = cuffT(0) + 4.2, pulse = 0.92 + 0.08 * Math.sin((now || 0) / 380);
    gg.fillStyle(0x7fd4ff, 0.07 * pulse).fillCircle(X(lx), Y(ly), 17 * u);
    gg.fillStyle(0x9fe0ff, 0.13 * pulse).fillCircle(X(lx), Y(ly), 11.5 * u);
    gg.fillStyle(0x8a9099, 1).fillRoundedRect(X(lx - 7), Y(ly - 4.6), W(14), Hh(9.2), 2.6 * u);
    gg.lineStyle(0.9 * u, C.outline, 1).strokeRoundedRect(X(lx - 7), Y(ly - 4.6), W(14), Hh(9.2), 2.6 * u);
    gg.fillStyle(0x24323c, 1).fillRoundedRect(X(lx - 5.5), Y(ly - 3.2), W(11), Hh(6.4), 1.8 * u);
    for (const [dx, dy] of [[-2.7, -1.35], [2.7, -1.35], [-2.7, 1.45], [2.7, 1.45]]) {
      gg.fillStyle(0xbfeaff, 0.55 * pulse).fillCircle(X(lx + dx), Y(ly + dy), 2.2 * u);
      gg.fillStyle(0xffffff, 1).fillCircle(X(lx + dx), Y(ly + dy), 1.35 * u);
    }
  }
  if (HAT === 'clipCap') {
    // 5.7.34 clip-light cap (from his photo, drawn fresh, no label art): a black baseball cap, a curved brim, and a small black clip-on LED light on the brim edge
    // with a lime-white strip. It sits over the hair; the face, ears, arms and hit boxes are untouched.
    const BX = HR_X + 1.2, topY = cy - HR_Y - 2.4, rim = (t) => cy - 6.4 + t * t * 4.4;
    const pts = (fn, n = 16, sc = 1) => { const o = []; for (let i = 0; i <= n; i += 1) { const t = -1 + (2 * i) / n; o.push({ x: X(cx + t * BX * sc), y: Y(fn(t)) }); } return o; };
    const crown = [];
    for (let i = 0; i <= 24; i += 1) { const a = Math.PI + (Math.PI * i) / 24, t = Math.cos(a); crown.push({ x: X(cx + t * BX), y: Y(rim(t) + Math.sin(a) * (rim(0) - topY)) }); }
    const bot = pts(rim);
    gg.fillStyle(0x1f2024, 1).fillPoints([...crown, ...bot.slice().reverse()], true);
    gg.fillStyle(0x4a4e56, 0.6).fillEllipse(X(cx - 5.5), Y(topY + 5.2), W(11), Hh(5.6));   // soft sheen on the crown
    for (const k of [-0.5, 0.5]) gg.lineStyle(0.8 * u, 0x3a3d43, 0.95).lineBetween(X(cx + k * BX * 0.2), Y(topY + 1.2), X(cx + k * BX * 0.95), Y(rim(k * 0.95) - 0.4));   // panel seams
    gg.fillStyle(0x2d2f34, 1).fillCircle(X(cx), Y(topY + 0.6), 1.3 * u);                    // the button on top
    gg.lineStyle(OW, C.outline, 1).strokePoints(crown, false);
    gg.lineStyle(0.9 * u, 0x5c606a, 0.85).strokePoints(crown.slice(3, 22), false);   // a lighter rim so the black cap still reads on the dark room
    // brim: a curved visor across the brow, a little wider and lower toward the way he faces
    const bro = (t) => rim(t) + 4.2 - Math.abs(t) * 1.4 + (t * face > 0 ? 1.2 : 0);
    const BS = 1.1, brim = [...pts((t) => rim(t) - 0.4, 16, BS), ...pts(bro, 16, BS).reverse()];
    gg.fillStyle(0x0f1012, 1).fillPoints(brim, true);
    gg.lineStyle(0.8 * u, 0x3b3d44, 0.9).strokePoints(pts((t) => bro(t) - 0.5, 16, BS).slice(2, 15), false);   // the stitched edge catches a little light
    gg.lineStyle(OW, C.outline, 1).strokePoints(pts(bro, 16, BS), false);
    gg.lineStyle(OW * 0.8, C.outline, 1).lineBetween(X(cx - BX * BS), Y(rim(-1) - 0.4), X(cx - BX * BS), Y(bro(-1))).lineBetween(X(cx + BX * BS), Y(rim(1) - 0.4), X(cx + BX * BS), Y(bro(1)));
    // the clip-on light: two small prongs gripping the brim from above, a black housing on the edge, a lime-white strip, a soft glow below
    const lx = cx - face * 3.2, ly = bro(-face * 0.25) - 0.2, pulse = 0.92 + 0.08 * Math.sin((now || 0) / 380);
    gg.fillStyle(0xe6f77a, 0.07 * pulse).fillCircle(X(lx), Y(ly + 3), 15 * u);
    gg.fillStyle(0xf2ffa6, 0.12 * pulse).fillCircle(X(lx), Y(ly + 2.4), 9 * u);
    gg.lineStyle(1.5 * u, 0x0a0a0b, 1).lineBetween(X(lx - 4.2), Y(ly - 4.4), X(lx - 4.2), Y(ly - 0.8)).lineBetween(X(lx + 4.2), Y(ly - 4.4), X(lx + 4.2), Y(ly - 0.8));
    gg.lineStyle(1.2 * u, 0x0a0a0b, 1).lineBetween(X(lx - 4.2), Y(ly - 4.4), X(lx - 6), Y(ly - 5.4));   // the clip's little hook
    gg.fillStyle(0x0a0a0b, 1).fillRoundedRect(X(lx - 7), Y(ly - 1.2), W(14), Hh(5.6), 2 * u);
    gg.lineStyle(0.8 * u, 0x3b3d44, 1).strokeRoundedRect(X(lx - 7), Y(ly - 1.2), W(14), Hh(5.6), 2 * u);
    gg.fillStyle(0xd8f23a, 1).fillRoundedRect(X(lx - 5.4), Y(ly + 0.1), W(10.8), Hh(2.5), 1.1 * u);
    gg.fillStyle(0xfbffd0, 1).fillRoundedRect(X(lx - 4.8), Y(ly + 0.35), W(9.6), Hh(1.1), 0.6 * u);
  }
  // light jaw stubble
  if (CHARACTER.stubble) {
    const st = C.stubble || C.hair;
    const jots = [
      [-11, 12.5], [-8, 14.8], [-5, 16.2], [-2, 17], [2, 17], [5, 16.2], [8, 14.8], [11, 12.5],
      [-9, 11.2], [-6, 13.4], [-3, 15], [0, 15.6], [3, 15], [6, 13.4], [9, 11.2],
      [-12, 9.8], [12, 9.8], [-7, 11.8], [7, 11.8],
    ];
    for (const [dx, dy] of jots) gg.fillStyle(st, 0.42).fillCircle(X(cx + dx + face * 0.4), Y(cy + dy), 0.75 * u);
  }
  // cheeks, eyes, smile (looks the way he faces; blinks now and then; a happy face on a hit)
  const ex = 7.2, ey = cy + 3.2, look = face * 1.6;
  gg.fillStyle(C.cheeks, 0.55).fillEllipse(X(cx - 12.6 + look * 0.4), Y(cy + 10.5), W(5.6), Hh(3.6)).fillEllipse(X(cx + 12.6 + look * 0.4), Y(cy + 10.5), W(5.6), Hh(3.6));
  const blink = (now % 3600) < 130;
  const happy = swinging && elapsed < 260; pose.happy = happy;
  for (const side of [-1, 1]) {
    const x = cx + side * ex + look;
    if (happy) {
      gg.lineStyle(2.2 * u, C.pupil || C.eyes, 1).beginPath(); gg.arc(X(x), Y(ey + 1.5), W(3.4), Math.PI * 1.08, Math.PI * 1.92, false); gg.strokePath();
    } else if (blink) {
      gg.lineStyle(2 * u, C.pupil || C.eyes, 1).lineBetween(X(x - 3.2), Y(ey + 1), X(x + 3.2), Y(ey + 1));
    } else {
      gg.fillStyle(0xffffff, 1).fillEllipse(X(x), Y(ey), W(7), Hh(9.4));
      gg.lineStyle(OW * 0.6, C.outline, 0.55).strokeEllipse(X(x), Y(ey), W(7), Hh(9.4));
      gg.fillStyle(C.eyes, 1).fillCircle(X(x + look * 0.12), Y(ey + 0.5), 3.15 * u);           // blue iris
      gg.fillStyle(C.pupil || 0x1a1a24, 1).fillCircle(X(x + look * 0.16), Y(ey + 0.7), 1.45 * u);
      gg.fillStyle(0xffffff, 1).fillCircle(X(x + 1.15), Y(ey - 1.7), 1.25 * u);
    }
  }
  const mx = cx + look * 0.7, my = cy + 11;
  if (happy) {   // open, laughing mouth
    gg.fillStyle(C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 2.2), W(5.2), 0, Math.PI, false); gg.closePath(); gg.fillPath();
    gg.fillStyle(0xff8f8f, 1).fillEllipse(X(mx), Y(my + 1.3), W(4.4), Hh(2.6));
  } else {
    gg.lineStyle(2.2 * u, C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 3), W(5), Math.PI * 0.12, Math.PI * 0.88, false); gg.strokePath();
  }
  // 5.7.28: light gray ear-hook earbuds: a small pod at the ear canal and a hook that loops over the top of the ear
  if (CHARACTER.earbuds) {
    const ec = C.earbuds || 0xc4c6c0, hc = C.earbudHook || ec;
    for (const side of [-1, 1]) {
      const ex = cx + side * (HR_X - 0.5), ey = cy + 3;   // the ear (an ellipse 3.6 x 4.2)
      if (BEATS) {   // 5.8.6 black Beats: a thick black wing-hook over the top of the ear, a black pod in the ear and a rounded body behind the lobe, a small red dot
        const hk = [];
        for (let i = 0; i <= 10; i += 1) { const a = (-0.25 + (i / 10) * 1.05) * Math.PI; hk.push({ x: X(ex + side * Math.cos(a) * 4.3), y: Y(ey - Math.sin(a) * 5.3) }); }
        gg.lineStyle(4.6 * u, 0xb4bac4, 0.95).strokePoints(hk, false, false); gg.lineStyle(3.2 * u, 0x14161a, 1).strokePoints(hk, false, false);   // a light rim keeps the black readable on dark hair
        gg.fillStyle(0x14161a, 1).fillEllipse(X(ex + side * 1.7), Y(ey + 4.6), 4.4 * u, 6.2 * u); gg.lineStyle(OW * 0.9, 0xb4bac4, 1).strokeEllipse(X(ex + side * 1.7), Y(ey + 4.6), 4.4 * u, 6.2 * u);
        gg.fillStyle(0x14161a, 1).fillCircle(X(ex - side * 0.3), Y(ey + 0.6), 2.4 * u); gg.lineStyle(OW * 0.9, 0xb4bac4, 1).strokeCircle(X(ex - side * 0.3), Y(ey + 0.6), 2.4 * u);
        gg.fillStyle(0xe5322d, 1).fillCircle(X(ex + side * 1.7), Y(ey + 3.8), 0.75 * u);
        continue;
      }
      if (BUDS) {   // 5.8.3 white earbuds: a bright pod in the ear and a short stem hanging down past the lobe, no hook
        const px = X(ex - side * 0.3), py = Y(ey + 0.6), sx = X(ex - side * 0.1), sy0 = Y(ey + 1.2), sy1 = Y(ey + 8.6);
        gg.lineStyle(3.5 * u, C.outline, 0.9).lineBetween(sx, sy0, sx, sy1); gg.lineStyle(2.1 * u, 0xf6f7f4, 1).lineBetween(sx, sy0, sx, sy1);
        gg.fillStyle(0xf6f7f4, 1).fillCircle(px, py, 2.3 * u); gg.lineStyle(OW * 0.7, C.outline, 0.9).strokeCircle(px, py, 2.3 * u);
        gg.fillStyle(0xb9bdb8, 1).fillCircle(px - side * 0.5 * u, py + 0.2 * u, 0.55 * u);
        continue;
      }
      const hook = [];
      for (let i = 0; i <= 10; i += 1) { const a = (-0.2 + (i / 10) * 0.95) * Math.PI; hook.push({ x: X(ex + side * Math.cos(a) * 3.9), y: Y(ey - Math.sin(a) * 4.7) }); }   // over the top, down behind the ear
      gg.lineStyle(2.1 * u, C.outline, 0.8).strokePoints(hook, false, false);
      gg.lineStyle(1.25 * u, hc, 1).strokePoints(hook, false, false);
      gg.fillStyle(ec, 1).fillCircle(X(ex - side * 0.3), Y(ey + 0.6), 1.7 * u);   // the pod in the ear
      gg.lineStyle(OW * 0.7, C.outline, 0.85).strokeCircle(X(ex - side * 0.3), Y(ey + 0.6), 1.7 * u);
      gg.fillStyle(0x6a6c68, 1).fillCircle(X(ex - side * 0.3), Y(ey + 0.6), 0.45 * u);   // its little button
    }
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

// 5.7.36 the cat helper: a small drawn house cat (orange tabby, white chest and paws). Draw only. o = { x, y (floor under its feet), face (+1 / -1), now,
// mode: 'sit' | 'leap' | 'run', reach (0..1: the swat), air (px it is off the floor) }. About 24 px wide, 24 px tall sitting.
export function drawCat(g, o) {
  const x = o.x, f = o.face || 1, now = o.now || 0, mode = o.mode || 'sit', y = o.y - (o.air || 0);
  const OUT = 0x2a1a0e, FUR = 0xe8933a, STR = 0xb8651c, WHITE = 0xfff4e6;
  const ell = (cx, cy, w, h, c) => { g.fillStyle(c, 1).fillEllipse(cx, cy, w, h); g.lineStyle(1.2, OUT, 1).strokeEllipse(cx, cy, w, h); };
  g.lineStyle(1.2, OUT, 1);
  if (mode === 'leap') {   // stretched up, one front paw swatting, hind legs trailing below
    const r = o.reach || 0, wag = Math.sin(now / 90) * 2;
    g.lineStyle(3.4, OUT, 1).beginPath().moveTo(x - f * 2, y - 3); g.lineTo(x - f * 7, y + 2 + wag); g.lineTo(x - f * 10, y - 1 + wag); g.strokePath();   // tail trailing
    g.lineStyle(2.1, FUR, 1).beginPath().moveTo(x - f * 2, y - 3); g.lineTo(x - f * 7, y + 2 + wag); g.lineTo(x - f * 10, y - 1 + wag); g.strokePath();
    ell(x, y - 10, 9.5, 17, FUR); g.fillStyle(WHITE, 1).fillEllipse(x + f * 1.4, y - 9, 4.6, 10);   // body and white belly
    g.lineStyle(1.2, STR, 1).lineBetween(x - f * 4, y - 13, x - f * 2.4, y - 12).lineBetween(x - f * 4.2, y - 9, x - f * 2.6, y - 8.4);
    ell(x - f * 2.4, y - 0.8, 4.2, 5, WHITE); ell(x + f * 2.4, y - 0.8, 4.2, 5, WHITE);   // hind paws
    ell(x + f * 1, y - 23, 12, 10.5, FUR);   // head
    g.fillStyle(FUR, 1).lineStyle(1.2, OUT, 1).fillTriangle(x - f * 4, y - 26, x - f * 3.4, y - 32, x - f * 0.4, y - 27.4).strokeTriangle(x - f * 4, y - 26, x - f * 3.4, y - 32, x - f * 0.4, y - 27.4);
    g.fillTriangle(x + f * 3.2, y - 27.4, x + f * 6, y - 32, x + f * 6.8, y - 25).strokeTriangle(x + f * 3.2, y - 27.4, x + f * 6, y - 32, x + f * 6.8, y - 25);
    g.fillStyle(0x2f8f4a, 1).fillCircle(x - f * 0.6, y - 23.4, 1.4).fillCircle(x + f * 3.6, y - 23.4, 1.4); g.fillStyle(0xff9fae, 1).fillCircle(x + f * 1.6, y - 21, 0.9);
    const px = x + f * (6 + r * 2), py = y - 31 - r * 4;   // the swatting paw, up at the balloon
    g.lineStyle(3, OUT, 1).beginPath().moveTo(x + f * 3.4, y - 16); g.lineTo(px, py); g.strokePath();
    g.lineStyle(1.8, FUR, 1).beginPath().moveTo(x + f * 3.4, y - 16); g.lineTo(px, py); g.strokePath();
    g.fillStyle(WHITE, 1).lineStyle(1, OUT, 1).fillCircle(px, py, 2.6).strokeCircle(px, py, 2.6);
    ell(x - f * 4.8, y - 16, 3.6, 5.6, FUR);   // the other front leg, tucked
    return;
  }
  if (mode === 'run') {   // a low trot back home
    const bob = Math.abs(Math.sin(now / 70)) * 1.6;
    g.lineStyle(3.2, OUT, 1).beginPath().moveTo(x - f * 10, y - 9 - bob); g.lineTo(x - f * 16, y - 15 - bob); g.strokePath();
    g.lineStyle(2, FUR, 1).beginPath().moveTo(x - f * 10, y - 9 - bob); g.lineTo(x - f * 16, y - 15 - bob); g.strokePath();
    ell(x - f * 3, y - 8 - bob, 17, 9, FUR); ell(x + f * 9, y - 11 - bob, 10, 9, FUR);
    g.fillStyle(FUR, 1).lineStyle(1.2, OUT, 1).fillTriangle(x + f * 5.6, y - 14.6 - bob, x + f * 6.4, y - 19.6 - bob, x + f * 9, y - 15.2 - bob).strokeTriangle(x + f * 5.6, y - 14.6 - bob, x + f * 6.4, y - 19.6 - bob, x + f * 9, y - 15.2 - bob);
    g.fillTriangle(x + f * 10, y - 15.2 - bob, x + f * 12.6, y - 19.6 - bob, x + f * 13.4, y - 14 - bob).strokeTriangle(x + f * 10, y - 15.2 - bob, x + f * 12.6, y - 19.6 - bob, x + f * 13.4, y - 14 - bob);
    g.fillStyle(0x2f8f4a, 1).fillCircle(x + f * 11.4, y - 11.6 - bob, 1.2); g.fillStyle(0xff9fae, 1).fillCircle(x + f * 13.6, y - 9.8 - bob, 0.8);
    const s = Math.sin(now / 70) * 3;
    ell(x - f * 8 + s, y - 2, 5, 3.4, WHITE); ell(x + f * 5 - s, y - 2, 5, 3.4, WHITE);
    return;
  }
  // sitting, tail swishing, facing f
  const sw = Math.sin(now / 520) * 5, blink = (now % 3600) < 120;
  g.lineStyle(3.4, OUT, 1).beginPath().moveTo(x - f * 7, y - 3); g.lineTo(x - f * 14, y - 5); g.lineTo(x - f * 15 - sw * 0.2, y - 13 - sw); g.strokePath();   // tail around the back
  g.lineStyle(2.1, FUR, 1).beginPath().moveTo(x - f * 7, y - 3); g.lineTo(x - f * 14, y - 5); g.lineTo(x - f * 15 - sw * 0.2, y - 13 - sw); g.strokePath();
  ell(x, y - 8, 15, 16, FUR);                                   // body
  g.fillStyle(WHITE, 1).fillEllipse(x + f * 1.6, y - 7, 8, 11);   // white chest
  g.lineStyle(1.2, STR, 1).lineBetween(x - f * 6, y - 11, x - f * 3.4, y - 10).lineBetween(x - f * 6.4, y - 7.6, x - f * 3.6, y - 7.2);   // back stripes
  ell(x + f * 1.5, y - 20, 15, 12.5, FUR);                      // head
  g.fillStyle(FUR, 1).lineStyle(1.2, OUT, 1).fillTriangle(x - f * 5, y - 23, x - f * 4.2, y - 30, x - f * 0.6, y - 25.4).strokeTriangle(x - f * 5, y - 23, x - f * 4.2, y - 30, x - f * 0.6, y - 25.4);
  g.fillTriangle(x + f * 3.4, y - 25.4, x + f * 7, y - 30, x + f * 8, y - 22.4).strokeTriangle(x + f * 3.4, y - 25.4, x + f * 7, y - 30, x + f * 8, y - 22.4);
  g.fillStyle(0xff9fae, 1).fillTriangle(x - f * 3.8, y - 24.4, x - f * 3.6, y - 28, x - f * 1.6, y - 25.6).fillTriangle(x + f * 4.6, y - 25.6, x + f * 6.4, y - 28, x + f * 6.8, y - 23.8);   // inner ears
  g.lineStyle(1.2, STR, 1).lineBetween(x + f * 0.6, y - 26.2, x + f * 0.6, y - 24).lineBetween(x - f * 1.4, y - 26, x - f * 1.6, y - 24.4).lineBetween(x + f * 2.6, y - 26, x + f * 2.8, y - 24.4);   // forehead stripes
  if (blink) g.lineStyle(1.3, OUT, 1).lineBetween(x - f * 2.8, y - 20.5, x - f * 0.6, y - 20.5).lineBetween(x + f * 3.4, y - 20.5, x + f * 5.6, y - 20.5);
  else { g.fillStyle(0x7ed67a, 1).fillCircle(x - f * 1.8, y - 20.5, 1.9).fillCircle(x + f * 4.4, y - 20.5, 1.9); g.fillStyle(0x1a1a1a, 1).fillRect(x - f * 1.8 - 0.5, y - 22, 1, 3).fillRect(x + f * 4.4 - 0.5, y - 22, 1, 3); }
  g.fillStyle(0xff9fae, 1).fillTriangle(x + f * 1.5 - 1.3, y - 18, x + f * 1.5 + 1.3, y - 18, x + f * 1.5, y - 16.6);   // nose
  g.lineStyle(0.8, OUT, 0.85).lineBetween(x - f * 4, y - 17.6, x - f * 9, y - 18.6).lineBetween(x - f * 4, y - 16.6, x - f * 9, y - 16).lineBetween(x + f * 7, y - 17.6, x + f * 12, y - 18.6).lineBetween(x + f * 7, y - 16.6, x + f * 12, y - 16);   // whiskers
  ell(x - f * 3.4, y - 1.8, 5.2, 3.4, WHITE); ell(x + f * 5, y - 1.8, 5.2, 3.4, WHITE);   // front paws
}
