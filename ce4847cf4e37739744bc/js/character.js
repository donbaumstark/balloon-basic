// 5.7.19: the big-head cartoon kid (replaces the stick figure for the player). One shared draw function for My Day and boards 1-10.
// 5.7.21: the default look is CHARACTER_PRESETS.don (buzz cut, blue eyes, sage tee, black shorts, maroon sneakers, earbuds). Draw only.
// Draw only: it is painted over the guy's invisible physics box (GUY: 28 x 84), so hit boxes, arm reach, walk speed and fatigue are unchanged.
// All colors and style flags come from CHARACTER in config.js.
import { GUY, CHARACTER, GEAR } from './config.js?v=20261201v5cju';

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
// 5.9.4: bought glasses worn on the face. Draw only; myday.js sets this after a paid (or free) catch. Hidden when the skin sets showGear: false (Dean).
let FACE_GLASSES = false;
export const setGlasses = (on) => { FACE_GLASSES = !!on; };
export const getGlasses = () => FACE_GLASSES;
// 5.9.8: wardrobe slots (underwear, socks, shoes, pants, shirt, ...). Draw only. Off unless setWardrobeOn(true).
let WARDROBE_ON = false;
let CLOTHES = {};
export const setWardrobeOn = (on) => { WARDROBE_ON = !!on; if (!WARDROBE_ON) CLOTHES = {}; };
export const getWardrobeOn = () => WARDROBE_ON;
export const setClothes = (slot, id) => { if (!slot) return; if (id) CLOTHES[slot] = id; else delete CLOTHES[slot]; };
export const getClothes = () => ({ ...CLOTHES });
export const clearClothes = () => { CLOTHES = {}; };
export const SWING_MS = 400;   // same cosmetic arm swing as the stick figure (it is set from main.js)

// squash on a hit: a quick squash, then a stretch, then settle (about 0.3 s). Returns -1 (squash) .. +0.33 (stretch) .. 0.
export const hitWobble = (ms) => {
  if (ms < 0 || ms > 320) return 0;
  if (ms < 70) return -ms / 70;
  const p = (ms - 70) / 250;
  return -Math.cos(p * Math.PI * 1.5) * (1 - p);
};

// opts: { now, phase, swingAt, handScale, armsUp, sprint, facing, moving, aim: {x, y} | null }
// 5.8.7: SKINS. setSkin(name) (called from myday.js) picks a look; null = the normal character, which draws exactly as before.
// A skin has a PALETTE (colors laid over CHARACTER.colors) and a LOOK (shape and outfit flags this file reads while drawing). Everything is draw only, painted
// over the same invisible box, so hit boxes, reach, speed and both arms are unchanged. To add a skin: a palette + a look here, then an entry in myday.js MD_SKINS.
// DEAN (a prank skin, from private photos that are NOT in the repo; only the cartoon is): stocky, broad and round-faced, short brown hair swept back, a short beard,
// no glasses, no sunglasses, no earbuds, no hat: just short brown hair and his face. Dressed as "the Dude": a loose open plaid bathrobe over a baggy faded white
// V-neck, baggy khaki shorts, black-and-white slides, and a wide-eyed, raised-brow stare.
export const SKIN_PALETTES = {
  dean: {
    hair: 0x5b4130, hairTop: 0x6d503b, skin: 0xf0c6a6, hands: 0xf3cbae, stubble: 0x5b4535, eyes: 0x5a3b22, cheeks: 0xe58a78, mouth: 0x4a1f1f,
    shirt: 0xe9e6db, shorts: 0xb9a37c, socks: 0xffffff, shoes: 0x1c1c1e,
    robe: 0x9b7e57, robeDark: 0x6a5238, robeLight: 0xc7ad7e, robeTrim: 0x5b4630, glassFrame: 0x17171a,
  },
};
export const SKIN_LOOKS = {
  dean: { headW: 1.2, torsoHalf: 13.2, shoulder: 14.4, restElb: 20.5, legW: 6.6, shortsHalf: 14.2, shortsH: 20, slides: true, vneck: true, robe: true, swept: true, beard: true, shades: false, wild: true, cup: true, noGear: true, showGear: false, wardrobe: false, story: true },   // 5.8.14 / 5.9.5 / 5.9.8: showGear:false hides head/face gear; wardrobe:false keeps his normal look (no underwear start). Clothes are not accessories.
};
// 5.8.8: the Dean White Russian. myday.js calls setCup({ t }) (seconds since the cup came out) while he stands idle, and setCup(null) the moment he moves or taps. Draw only.
// 5.8.9: Dean's story. myday.js calls setStory({ sit (0..1), happy, t }) every frame while the skin is on: he always smiles (happy = laughing, for a moment after the referral card lands), sit takes him from standing to
// seated on the couch with a controller in his lap. null = the normal pose. Draw only (the physics box never changes).
let STORY = null;
export const setStory = (o) => { STORY = o || null; };
export const getStory = () => STORY;
let CUP = null;
export const setCup = (c) => { CUP = c || null; };
export const getCup = () => CUP;
let SKIN = null;
export const setSkin = (name) => { SKIN = name && SKIN_PALETTES[name] ? name : null; };
export const getSkin = () => SKIN;
const skinColors = (base) => { const pal = SKIN ? SKIN_PALETTES[SKIN] : null; return pal && Object.keys(pal).length ? { ...base, ...pal } : base; };
export function drawKid(gg, body, opts) {
  const NPC = !!opts.npc;   // 5.8.9: Don, the helper, is the normal character with no accessories (hats, earbuds, orange shoes). LK stays null so every shape fallback is the normal path — a truthy stub look was leaving headW/torsoHalf undefined and he drew as a dark oval.
  const C = NPC ? CHARACTER.colors : skinColors(CHARACTER.colors);
  const LK = NPC ? null : SKIN ? SKIN_LOOKS[SKIN] || null : null;   // null = the normal character
  const showGear = !(LK && LK.showGear === false);   // 5.9.5: a skin may hide all head/face gear (Dean: showGear:false); effects still apply, only the drawing is skipped
  const useWardrobe = WARDROBE_ON && !NPC && !(LK && LK.wardrobe === false);   // 5.9.8: default guy in ?dress=1 starts in tighty-whities; a skin may keep its normal outfit
  const hasSock = !useWardrobe || !!CLOTHES.socks;
  const hasShoe = !useWardrobe || !!CLOTHES.shoes;
  const hasPants = !useWardrobe || !!CLOTHES.pants;
  const hasShorts = useWardrobe && !!CLOTHES.shorts && !hasPants;   // 5.10.4: shorts show when pants are off (ref shorts stay under the pants)
  const hasShirt = !useWardrobe || !!CLOTHES.shirt;
  const hasBriefs = !useWardrobe || !!CLOTHES.underwear;
  const gearLook = (id) => ((GEAR && GEAR.items) || []).find((it) => it.id === id) || {};
  const ST = LK && LK.story ? STORY : null, mad = ST ? clamp(ST.mad || 0, 0, 1) : 0, tired = ST ? clamp(ST.tired || 0, 0, 1) : 0, refuse = ST && ST.refuse ? 1 : 0, cross = ST && ST.cross ? 1 : 0, stun = ST && ST.stun ? 1 : 0, slipK = ST && ST.slip > 0 ? ST.slip : 0, sitK = ST ? clamp(ST.sit || 0, 0, 1) : 0, seated = sitK > 0.02, sitFull = sitK >= 0.5, wave = (!seated && ST && ST.wave && ST.wave.dur > 0) ? ST.wave : null, waveK = wave ? clamp(wave.t / wave.dur, 0, 1) : 0, waveFlick = wave ? Math.abs(Math.sin(waveK * Math.PI * (wave.flicks || 2))) : 0;
  const u = body.height / GUY.height;                 // 1 for the player
  const gx = body.center.x, top = body.y, feet = body.bottom;
  const now = opts.now || 0, face = opts.facing || 1, sprint = !!opts.sprint && !opts.armsUp && !seated;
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
  const lean = sprint ? 7 * u * face : slipK > 0 ? -9 * u * face : seated ? 0 : (2.4 * mad - 3.2 * tired) * u * face;   // Dean: angry leans into it, tired slumps back
  const sw = Math.sin(opts.phase) * (sprint ? 6 : 4.2) * (moving ? 1 : 0);
  const air = !!opts.armsUp && !seated;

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
  if (seated && sitFull) {   // seated on the couch: thighs forward on the cushion, shins down, slides on the floor
    for (const side of [-1, 1]) {
      const kx = face * 19 + side * 1.6, ty = 68 + (side > 0 ? 0 : 1.8);
      limb(side * 4.5, ty, kx, ty, 8.2, C.shorts);
      limb(kx, ty, kx + face * 1.6, 79.5, 6.4, C.skin);
      ell(kx + face * 3.4, 82.6, 7.2, 2.7, 0x1c1c1e);
      gg.fillStyle(0xffffff, 1).fillRoundedRect(X(kx - 1.2), Y(79.2), W(7.4), Hh(3.2), 1.1 * u); gg.fillStyle(0x1c1c1e, 1).fillRect(X(kx + 0.2), Y(80.2), W(4.4), Hh(1));
    }
  }
  for (const side of (seated && sitFull ? [] : [-1, 1])) {
    const phase = side * sw;                                   // opposite legs
    const lift = moving && Math.sin(opts.phase + (side > 0 ? 0 : Math.PI)) > 0.55 ? 2.6 : 0;
    const tuck = air ? 8 : 0;
    const fx = side * 5.6 + (air ? side * 1.5 : phase) + face * 0.8;
    const fy = shoeY - lift - tuck;
    limb(side * 5, legY0, fx, fy - 3, LK ? LK.legW : 5.2, C.skin);
    if (CHARACTER.socks && hasSock) {   // white ankle sock, sitting just above the shoe
      gg.fillStyle(C.socks, 1).fillEllipse(X(fx), Y(fy - 4.4), W(5.2), Hh(4.2));
      gg.lineStyle(OW * 0.7, C.outline, 0.85).strokeEllipse(X(fx), Y(fy - 4.4), W(5.2), Hh(4.2));
      gg.fillStyle(C.socks, 1).fillRect(X(fx - 2.6), Y(fy - 5.4), W(5.2), Hh(1.3));   // a short cuff
    }
    // maroon sneaker, white sole, white laces — or, in the wardrobe, Don's black On Cloudsurfer Max (drawn in code, no photo)
    if (LK && LK.slides) {   // Dean: black-and-white slides (a flat black sole, a white strap with a black stripe), over the white socks
      ell(fx + face * 1.6, fy + 3, 8.6, 2.9, 0x1c1c1e);
      gg.fillStyle(0xffffff, 1).fillRoundedRect(X(fx - 3.6 + face * 1.2), Y(fy - 1.2), W(8.6), Hh(3.4), 1.2 * u); gg.lineStyle(OW * 0.7, C.outline, 0.9).strokeRoundedRect(X(fx - 3.6 + face * 1.2), Y(fy - 1.2), W(8.6), Hh(3.4), 1.2 * u);
      gg.fillStyle(0x1c1c1e, 1).fillRect(X(fx - 2.4 + face * 1.2), Y(fy - 0.2), W(6.2), Hh(1.1));
      continue;
    }
    if (useWardrobe && !hasShoe) {   // bare foot: a simple cartoon oval, no shoe
      ell(fx + face * 1.2, fy + 1.6, 6.4, 3.4, C.skin);
      gg.lineStyle(OW * 0.7, C.outline, 0.85).strokeEllipse(X(fx + face * 1.2), Y(fy + 1.6), W(6.4), Hh(3.4));
      continue;
    }
    if (useWardrobe && CLOTHES.shoes === 'cloudsurfer') {   // black On Cloudsurfer Max: black upper, thick pale cloud sole, white laces. No logo, no photo.
      ell(fx + face * 1.8, fy + 0.8, 8.6, 5.0, 0x1a1a1d);
      gg.fillStyle(0xe8e6df, 1).fillEllipse(X(fx + face * 1.2), Y(fy + 3.9), W(9.6), Hh(3.2));
      gg.fillStyle(0xcfcbc2, 1).fillEllipse(X(fx + face * 1.2), Y(fy + 4.4), W(8.6), Hh(1.8));
      gg.fillStyle(0x2a2a2e, 1).fillEllipse(X(fx + face * 5.0), Y(fy + 1.4), W(3.0), Hh(2.2));
      if (CHARACTER.laces) {
        gg.lineStyle(1.15 * u, 0xffffff, 1);
        for (let i = 0; i < 3; i += 1) gg.lineBetween(X(fx - 2 + face * 0.4), Y(fy - 0.6 + i * 1.25), X(fx + 3.2 + face * 0.8), Y(fy + 0.2 + i * 1.25));
      }
      gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(fx - 7), Y(fy + 5.0), X(fx + 9), Y(fy + 5.0));
      continue;
    }
    ell(fx + face * 1.8, fy + 1.2, 8.2, 4.8, SHOES && !NPC ? 0xff5a1f : C.shoes);   // 5.7.35 running shoes: bright orange body
    gg.fillStyle(SHOES && !NPC ? 0xffffff : (C.shoeSole || C.shoeTrim || 0xffffff), 1).fillEllipse(X(fx + face * 1.2), Y(fy + 3.8), W(SHOES && !NPC ? 9.4 : 8.6), Hh(SHOES ? 2.9 : 2.3));
    if (SHOES && !NPC) {   // a lime stripe from heel to toe, a lime heel tab and a pale mesh patch on the toe, so they read at phone size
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
  const bx = lean * 0.55, by = bob + 7 * sitK + 2.4 * tired * (1 - sitK) - (slipK > 0 ? Math.max(0, 1 - slipK * 3) * 6 : 0);   // seated: he drops onto the cushion
  // black athletic shorts, bright green side stripe — or, in the wardrobe, pants once picked up; otherwise tighty-whities
  if (useWardrobe && !hasPants && !hasShorts && hasBriefs) {   // tasteful cartoon tighty-whities: a white brief, waistband, a simple center seam. No detail past that.
    rrect(-8.8 + bx, 51.6 + by, 17.6, 9.2, 3.2, 0xf4f1ea);
    gg.fillStyle(0xe4e0d6, 1).fillRect(X(-8.8 + bx), Y(51.6 + by), W(17.6), Hh(2.2));
    gg.lineStyle(OW * 0.7, 0xd0ccc2, 1).lineBetween(X(bx), Y(54.2 + by), X(bx), Y(59.8 + by));
    gg.lineStyle(OW * 0.8, C.outline, 0.9).strokeRoundedRect(X(-8.8 + bx), Y(51.6 + by), W(17.6), Hh(9.2), 3.2 * u);
  }
  if (hasShorts) {   // 5.10.4: sleep shorts, or ref shorts when the pants are off
    const look = gearLook(CLOTHES.shorts), col = look.color || C.shorts, stripe = look.stripe != null ? look.stripe : C.shortsStripe;
    rrect(-10.6 + bx, 51 + by, 21.2, 13, 3.5, col);
    if (stripe != null) {
      gg.fillStyle(stripe, 1).fillRect(X(-10.4 + bx), Y(52.4 + by), W(3.4), Hh(10.4));
      gg.fillStyle(stripe, 1).fillRect(X(7.2 + bx), Y(52.4 + by), W(3.4), Hh(10.4));
    }
    gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(bx), Y(56 + by), X(bx), Y(64 + by));
  }
  if (LK) {   // Dean: baggy khaki shorts, wide and long, with a pocket seam each side, and a belly under the tee
    const sh = LK.shortsHalf; rrect(-sh + bx, 51 + by, sh * 2, seated ? LK.shortsH - 7 : LK.shortsH, 4.5, C.shorts);
    gg.lineStyle(OW * 0.7, C.outline, 0.75).lineBetween(X(bx), Y(58 + by), X(bx), Y(51 + by + LK.shortsH));
    for (const sd of [-1, 1]) { gg.lineStyle(OW * 0.6, 0x8a7656, 0.9).lineBetween(X(sd * (sh - 3.4) + bx), Y(54 + by), X(sd * (sh - 5.2) + bx), Y(60 + by)); gg.lineStyle(OW * 0.6, 0x8a7656, 0.8).lineBetween(X(sd * sh * 0.55 + bx), Y(61 + by), X(sd * sh * 0.55 + bx), Y(51 + by + LK.shortsH - 1)); }
  } else if (hasPants) {
    if (useWardrobe && CLOTHES.pants === 'pants') {   // basic dark trousers, a bit longer than the shorts
      rrect(-10.6 + bx, 51 + by, 21.2, 18, 3.2, 0x2a2e36);
      gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(bx), Y(56 + by), X(bx), Y(68 + by));
    } else {
      rrect(-10.6 + bx, 51 + by, 21.2, 13, 3.5, C.shorts);
      if (!LK && CHARACTER.shortsStripe && C.shortsStripe != null) {
        gg.fillStyle(C.shortsStripe, 1).fillRect(X(-10.4 + bx), Y(52.4 + by), W(3.4), Hh(10.4));
        gg.fillStyle(C.shortsStripe, 1).fillRect(X(7.2 + bx), Y(52.4 + by), W(3.4), Hh(10.4));
      }
      gg.lineStyle(OW * 0.8, C.outline, 0.9).lineBetween(X(bx), Y(56 + by), X(bx), Y(64 + by));
    }
  }
  // sage crew tee (no chest stripe); a small faded green print. In the wardrobe it only shows once he picks it up.
  if (LK) {   // Dean: a wide, baggy, faded white tee with a belly and a V neck
    const th = LK.torsoHalf; rrect(-th + bx, 33 + by, th * 2, 25, 6, C.shirt);
    gg.fillStyle(0xd9d5c8, 0.55).fillEllipse(X(bx - 3), Y(51 + by), W(9), Hh(4)).fillEllipse(X(bx + 5), Y(41 + by), W(6), Hh(3));   // faded patches
    if (LK.vneck) { const v = [{ x: X(bx - 5.4), y: Y(33 + by) }, { x: X(bx + 5.4), y: Y(33 + by) }, { x: X(bx), y: Y(43.5 + by) }]; gg.fillStyle(C.skin, 1).fillPoints(v, true); gg.lineStyle(OW * 0.8, C.outline, 1).strokePoints([v[0], v[2], v[1]], false, false); }
  } else if (hasShirt) {
    const sid = useWardrobe ? CLOTHES.shirt : null, look = sid ? gearLook(sid) : {};
    const col = (sid && sid !== 'tee' && look.color != null) ? look.color : C.shirt;
    rrect(-10.6 + bx, 33 + by, 21.2, 21, 5, col);
    if (sid === 'refShirt' && look.trim != null) {   // a simple white chest pip, no logo, no photo
      gg.fillStyle(look.trim, 1).fillRect(X(bx - 6.2), Y(35.2 + by), W(12.4), Hh(2.2));
    }
  }
  if (hasShirt && CHARACTER.shirtPrint && C.shirtPrint != null && (!useWardrobe || CLOTHES.shirt === 'tee')) {
    gg.fillStyle(C.shirtPrint, 0.42).fillEllipse(X(bx + face * 0.4), Y(43.6 + by), W(6.4), Hh(7.6));
    gg.lineStyle(1.15 * u, C.shirtPrint, 0.4).lineBetween(X(bx + face * 0.4), Y(47.2 + by), X(bx + face * 0.4 - 1.1), Y(50.4 + by));
  }

  if (useWardrobe && showGear && CLOTHES.neck === 'goldChain') {   // cosmetic gold chain: a small necklace, no logo. Hidden when the skin sets showGear: false.
    const cy = 38.5 + by;
    gg.lineStyle(1.6 * u, 0xe0b23a, 1).beginPath();
    gg.arc(X(bx), Y(cy), 7.4 * u, Math.PI * 1.12, Math.PI * 1.88, false); gg.strokePath();
    gg.fillStyle(0xf2c94c, 1).fillCircle(X(bx), Y(cy + 7.2), 2.1 * u);
    gg.lineStyle(OW * 0.6, 0x8a5a12, 0.9).strokeCircle(X(bx), Y(cy + 7.2), 2.1 * u);
  }
  if (LK && LK.robe) {   // Dean: the open plaid bathrobe, two long loose panels either side of the tee, flaring a little at the hem (the arms are drawn after it, so they are never hidden)
    for (const sd of [-1, 1]) {
      const xo = (y) => sd * (11.8 + 6 * (y - 34) / 38) + bx, xi = (y) => sd * (4.6 + 2.2 * (y - 33) / 38) + bx;
      const poly = [{ x: X(xo(34)), y: Y(34 + by) }, { x: X(xi(33)), y: Y(33 + by) }, { x: X(xi(71)), y: Y(71 + by) }, { x: X(xo(72)), y: Y(72 + by) }];
      gg.fillStyle(C.robe, 1).fillPoints(poly, true);
      for (const ly of [41, 49, 57, 65]) gg.lineStyle(1.5 * u, C.robeLight, 0.7).lineBetween(X(xo(ly)), Y(ly + by), X(xi(ly)), Y(ly + by));   // the plaid
      for (const f of [0.35, 0.68]) { const y0 = 34, y1 = 71; gg.lineStyle(1.4 * u, C.robeDark, 0.75).lineBetween(X(lerp(xo(y0), xi(y0), f)), Y(y0 + by), X(lerp(xo(y1), xi(y1), f)), Y(y1 + by)); }
      gg.lineStyle(OW, C.outline, 1).strokePoints([poly[0], poly[3], poly[2], poly[1]], false, false);
      gg.lineStyle(3.2 * u, C.robeTrim, 1).lineBetween(X(xi(34)), Y(34 + by), X(xi(71)), Y(71 + by));   // the shawl collar / front edge
    }
    gg.lineStyle(2.6 * u, C.robeTrim, 1).lineBetween(X(-LK.torsoHalf - 2 + bx), Y(54 + by), X(-4.6 + bx), Y(54.4 + by)).lineBetween(X(4.6 + bx), Y(54.4 + by), X(LK.torsoHalf + 2 + bx), Y(54 + by));   // the sash
    gg.lineStyle(2.2 * u, C.robeTrim, 1).lineBetween(X(-LK.torsoHalf - 2 + bx), Y(54 + by), X(-LK.torsoHalf - 3.4 + bx), Y(64 + by));   // its loose end
  }
  // --- arms: sleeve, skin, mitten. rest -> reaching up (the same V as the hit boxes, hands up by the head)
  let raise = air ? 1 : 0;
  if (!air && swinging) { const t = clamp((elapsed / SWING_MS - 0.5) * 2, 0, 1); raise = 1 - t; }   // up, hold, back down
  const aim = opts.aim || null;
  const reachSide = (side) => {   // arm swings toward a balloon above him on that side
    if (!aim) return 0;
    const dx = aim.x - gx, dy = top - aim.y, dxMax = seated ? 210 : 150;   // seated, Dean only reaches lazily, at the last moment
    if (dy < -10 || dy > (seated ? 150 : 260) || Math.abs(dx) > dxMax) return 0;
    const near = 1 - Math.abs(dx) / dxMax;
    return (Math.sign(dx) === side ? (seated ? 0.8 : 0.85) : (seated ? 0.1 : 0.3)) * near;
  };
  const cupOn = !!(LK && LK.cup && CUP && !air && !swinging && !moving);   // Dean's drink: only while he stands idle
  let cupHand = null, cupS = 0;
  if (cupOn) { const p = ((CUP.t || 0) % 5); const ez = (v) => v * v * (3 - 2 * v); cupS = p < 1 ? ez(p) : p < 2.2 ? 1 : p < 3.2 ? 1 - ez(p - 2.2) : 0; }   // raise, sip, lower, rest
  const pose = { moving, bob: +bob.toFixed(2), sx: +sx.toFixed(3), sy: +sy.toFixed(3), happy: false, raise: { '-1': 0, '1': 0 }, hand: {}, wave: wave ? { i: wave.i, k: +waveK.toFixed(3), flick: +waveFlick.toFixed(3), amp: wave.amp, side: wave.side, dur: wave.dur } : null };
  const arm = (side) => {
    const r = wave || (cross && !seated) ? 0 : slipK > 0 ? 0.92 + 0.08 * Math.sin(now / 60 + side) : Math.max(raise, reachSide(side));
    pose.raise[side] = +r.toFixed(2);
    const shx = side * (LK ? LK.shoulder : 11) + bx, shy = 38 + by;
    const aimLean = aim ? clamp((aim.x - gx) * 0.06, -5, 5) : 0;
    // rest pose: hangs by his side and sways a little as he walks
    let restElb = [side * (LK ? LK.restElb : 17) + bx, 48 + by], restHand = [side * (LK ? LK.restElb : 17) - side * 1 + (moving ? -side * sw * 0.6 : 0) + bx, 60 + by];
    // up pose: out past the head to a hand beside and above it (inside the hit box of the hand)
    const spread = 21 + (hs - 1) * 15;
    if (wave && side === wave.side) {   // 5.8.11: the hand toward Don flicks out a couple of times (later offers: bigger amp, faster dur)
      const a = wave.amp || 1, f = waveFlick;
      restElb = [side * (16 + 6 * a * f) + bx, 47 - 7 * a * f + by];
      restHand = [side * (22 + 20 * a * f) + bx, 50 - 18 * a * f + by];
    }
    if (cross && !seated && !wave) { restElb = [side * 15 + bx, 52 + by]; restHand = [-side * 8 + bx, 46 + by]; }   // Dean refuses: arms crossed over the chest after the wave
    if (seated && sitFull) { restElb = [side * 13 + face * 4 + bx, 51 + by]; restHand = [face * 11 + side * 3.2 + bx, 61 + by]; }   // both hands on the controller
    const upElb = [side * 26 + bx * 0.4, 24 + by * 0.4], upHand = [side * spread + aimLean + bx * 0.2, seated ? 6 : -8];
    const e = [lerp(restElb[0], upElb[0], r), lerp(restElb[1], upElb[1], r)];
    let h = [lerp(restHand[0], upHand[0], r), lerp(restHand[1], upHand[1], r)];
    if (cupOn && side === face && r < 0.05) {   // the cup arm brings the glass up to his chin and back; any reach for a balloon (r > 0) overrides it at once
      e[0] = lerp(restElb[0], side * 15 + bx, cupS); e[1] = lerp(restElb[1], 46 + by, cupS);
      h = [lerp(restHand[0], side * 6.8 + bx, cupS), lerp(restHand[1], 39 + by, cupS)]; cupHand = h;
    }
    limb(shx, shy, e[0], e[1], LK && LK.robe ? 9.6 : 7, LK && LK.robe ? C.robe : (useWardrobe && !hasShirt ? C.skin : C.shirt));   // sleeve + upper arm (Dean: a wide bathrobe sleeve; wardrobe without a shirt: bare arm)
    limb(lerp(shx, e[0], 0.55), lerp(shy, e[1], 0.55), e[0], e[1], 5.4, C.skin);
    limb(e[0], e[1], h[0], h[1], LK ? 6.2 : 5.4, C.skin);      // forearm
    // mitten: a round palm and a little thumb toward the body (bigger with the hands power-up)
    const mr = 5.6 * (1 + (hs - 1) * 0.5);
    ell(h[0], h[1], mr, mr * 0.95, C.hands);
    ell(h[0] - side * (mr * 0.8), h[1] - (r > 0.5 ? mr * 0.45 : -mr * 0.1), mr * 0.45, mr * 0.4, C.hands);
    pose.hand = pose.hand || {}; pose.hand[side] = { x: +h[0].toFixed(1), y: +h[1].toFixed(1) };
  };
  if (seated && sitFull) {   // the game controller in his lap (drawn under the hands)
    const kx = face * 11 + bx, ky = 61 + by;
    gg.fillStyle(0x24272c, 1).fillRoundedRect(X(kx - 6), Y(ky - 2.6), W(12), Hh(5.6), 2.4 * u); gg.lineStyle(OW * 0.7, C.outline, 1).strokeRoundedRect(X(kx - 6), Y(ky - 2.6), W(12), Hh(5.6), 2.4 * u);
    gg.fillStyle(0x7fd4ff, 1).fillCircle(X(kx - 3), Y(ky - 0.2), 0.9 * u); gg.fillStyle(0xff7b72, 1).fillCircle(X(kx + 3.2), Y(ky - 0.9), 0.9 * u);
  }
  arm(-face); arm(face);       // the far arm first, so the near arm is in front

  // --- head: big and round, hair, ears, face
  const hx = lean + (opts.headTilt || 0) * u + (refuse ? Math.sin(now / 55) * 1.8 * u : 0), hy = by + 1.6 * mad + 2.6 * tired;   // angry: the head sinks between the shoulders; tired: it droops; refusing: a quick head shake
  const HR_Y = (CHARACTER.headFrac * GUY.height) / 2, HR_X = HR_Y * (LK ? LK.headW : 1.06);   // about 43 % of the body height
  const cy = HR_Y + hy, cx = hx;
  // ears (earbuds go on after the hair so they sit in front)
  ell(cx - HR_X + 0.5, cy + 3, 3.6, 4.2, C.skin); ell(cx + HR_X - 0.5, cy + 3, 3.6, 4.2, C.skin);
  // the face, then the hair
  ell(cx, cy, HR_X, HR_Y, C.skin, false);
  if (LK && LK.swept) {   // Dean: short brown hair, a bit fuller on top and swept back, sideburns down to the ears
    const hl = (t) => cy + HR_Y * (-0.52 + 0.5 * Math.pow(Math.abs(t * 2 - 1), 2.2));
    const bump = [];
    for (let i = 0; i <= 16; i += 1) { const a = Math.PI + (Math.PI * i) / 16; bump.push({ x: X(cx - face * 1.4 + Math.cos(a) * HR_X * 0.82), y: Y(cy - HR_Y + 1.2 + Math.sin(a) * 4.6) }); }
    gg.fillStyle(C.hair, 1).fillPoints(bump, true); gg.lineStyle(OW, C.outline, 1).strokePoints(bump, false, false);
    const cap = [];
    for (let i = 0; i <= 20; i += 1) { const a = Math.PI + (Math.PI * i) / 20; cap.push({ x: X(cx + Math.cos(a) * (HR_X - 0.15)), y: Y(cy + Math.sin(a) * (HR_Y - 0.15)) }); }
    for (let i = 20; i >= 0; i -= 1) { const t = i / 20; cap.push({ x: X(cx + (t * 2 - 1) * (HR_X - 0.2)), y: Y(hl(t)) }); }
    gg.fillStyle(C.hair, 1).fillPoints(cap, true);
    gg.fillStyle(C.hairTop || C.hair, 0.7).fillEllipse(X(cx - face * 1.5), Y(cy - HR_Y * 0.82), W(HR_X * 1.0), Hh(HR_Y * 0.36));   // a sheen on the top
    gg.lineStyle(1.2 * u, 0x33241a, 0.8);
    gg.lineStyle(OW * 0.7, C.hairTop || C.hair, 0.95);
    for (const k of [-3, -1.5, 0, 1.5, 3]) gg.lineBetween(X(cx + k * HR_X * 0.2), Y(hl(0.5 + k * 0.1) + 1.2), X(cx + k * HR_X * 0.26 - face * 2.2), Y(cy - HR_Y * 0.98 - 1.2 + Math.abs(k) * 0.5));   // strands swept back, in hair color (not a dark band)
    for (const sd of [-1, 1]) { gg.fillStyle(C.hair, 1).fillEllipse(X(cx + sd * (HR_X - 1.8)), Y(cy + 1.2), W(4.8), Hh(13)); gg.fillStyle(C.hair, 0.95).fillRect(X(cx + sd * (HR_X - 2.6)), Y(cy - 3), W(2.6), Hh(11)); }   // 5.8.14: fuller brown side hair down to the ears, so the sides of the head read as hair (not a device)
  } else if (CHARACTER.hairStyle === 'buzz') {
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
  if (mad > 0) gg.fillStyle(0xe0453a, 0.5 * mad).fillEllipse(X(cx), Y(cy), W(HR_X * 2 - 1), Hh(HR_Y * 2 - 1));   // Dean, angry: the face goes red
  if (LK && LK.shades) {   // 5.8.14: off for Dean (nothing on the head but hair and face)
    const gy = cy - HR_Y * 0.7, gf = C.glassFrame || 0x17171a;
    gg.lineStyle(1.8 * u, gf, 1).lineBetween(X(cx - 11.6), Y(gy - 0.4), X(cx - HR_X + 0.8), Y(gy + 3.6)).lineBetween(X(cx + 11.6), Y(gy - 0.4), X(cx + HR_X - 0.8), Y(gy + 3.6));   // the arms
    for (const sd of [-1, 1]) { gg.fillStyle(gf, 1).fillEllipse(X(cx + sd * 6.6), Y(gy), W(10.8), Hh(6.6)); gg.lineStyle(OW * 0.6, 0x6a6d75, 1).strokeEllipse(X(cx + sd * 6.6), Y(gy), W(10.8), Hh(6.6)); gg.fillStyle(0xffffff, 0.55).fillEllipse(X(cx + sd * 6.6 - 2.2), Y(gy - 1.1), W(3.4), Hh(1.3)); }
    gg.lineStyle(1.6 * u, gf, 1).lineBetween(X(cx - 1.2), Y(gy - 0.6), X(cx + 1.2), Y(gy - 0.6));   // the bridge
  }
  if (!NPC && showGear && (HAT === 'beanie' || HAT === 'lightHat')) {   // 5.9.5/5.9.6: the basic beanie, or the same beanie with a small headlamp (lightHat). Hidden when the skin sets showGear: false.
    const BX = HR_X + 1.3, topY = cy - HR_Y - 2.2, cuffB = (tt) => cy - 6 + tt * tt * 4.6, cuffT = (tt) => cuffB(tt) - 8.4;
    const edge = (fn) => { const pts = []; for (let i = 0; i <= 16; i += 1) { const tt = -1 + (2 * i) / 16; pts.push({ x: X(cx + tt * BX), y: Y(fn(tt)) }); } return pts; };
    const top = edge(cuffT), bot = edge(cuffB);
    const crown = [];
    for (let i = 0; i <= 24; i += 1) { const a = Math.PI + (Math.PI * i) / 24, tt = Math.cos(a); crown.push({ x: X(cx + tt * BX), y: Y(cuffT(tt) + Math.sin(a) * (cuffT(0) - topY)) }); }
    gg.fillStyle(0x6d7682, 1).fillPoints([...crown, ...top.slice().reverse()], true);
    gg.fillStyle(0x9aa3ae, 0.55).fillEllipse(X(cx - 5), Y(topY + 5.5), W(11), Hh(6));
    for (let k = -4; k <= 4; k += 1) { const tt = k / 4.6; gg.lineStyle(0.7 * u, 0x4e555e, 0.55).lineBetween(X(cx + tt * BX * 0.9), Y(cuffT(tt) - 0.4), X(cx + tt * BX * 0.6), Y(topY + 2.6 + Math.abs(tt) * 5)); }
    gg.fillStyle(0x555c66, 1).fillPoints([...top, ...bot.slice().reverse()], true);
    for (let k = -9; k <= 9; k += 1) { const tt = k / 9.6; gg.lineStyle(0.7 * u, 0x3d434b, 0.55).lineBetween(X(cx + tt * BX), Y(cuffT(tt) + 0.5), X(cx + tt * BX), Y(cuffB(tt) - 0.5)); }
    gg.lineStyle(0.9 * u, 0xc4c9d0, 0.9).strokePoints(top, false);
    gg.lineStyle(OW, C.outline, 1).strokePoints([...crown], false).strokePoints(bot, false);
    gg.lineStyle(OW * 0.8, C.outline, 1).lineBetween(X(cx - BX), Y(cuffT(-1)), X(cx - BX), Y(cuffB(-1))).lineBetween(X(cx + BX), Y(cuffT(1)), X(cx + BX), Y(cuffB(1)));
    if (HAT === 'lightHat') {   // 5.9.6: a small single headlamp on the cuff (not the 4-LED star-unlock beanie). Soft cool glow.
      const lx = cx, ly = cuffT(0) + 4.0, pulse = 0.92 + 0.08 * Math.sin((now || 0) / 380);
      gg.fillStyle(0x7fd4ff, 0.10 * pulse).fillCircle(X(lx), Y(ly), 14 * u);
      gg.fillStyle(0xc8f0ff, 0.18 * pulse).fillCircle(X(lx), Y(ly), 8 * u);
      gg.fillStyle(0x2a2e34, 1).fillRoundedRect(X(lx - 5.2), Y(ly - 3.2), W(10.4), Hh(6.2), 1.6 * u);
      gg.lineStyle(OW * 0.7, C.outline, 1).strokeRoundedRect(X(lx - 5.2), Y(ly - 3.2), W(10.4), Hh(6.2), 1.6 * u);
      gg.fillStyle(0x9fe0ff, 1).fillRoundedRect(X(lx - 3.4), Y(ly - 1.6), W(6.8), Hh(3.2), 1 * u);
      gg.fillStyle(0xffffff, 0.95 * pulse).fillEllipse(X(lx), Y(ly - 0.1), W(4.4), Hh(2.0));
    }
  } else if (!NPC && showGear && !(LK && LK.noGear) && HAT === 'ledBeanie') {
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
  if (!NPC && showGear && !(LK && LK.noGear) && HAT === 'clipCap') {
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
  if (LK && LK.beard) {   // Dean: a short, trimmed beard and moustache with a clear patch around the mouth
    const out = [], inn = [[-0.82, 0.36], [-0.5, 0.58], [-0.25, 0.52], [0, 0.5], [0.25, 0.52], [0.5, 0.58], [0.82, 0.36]];
    for (let i = 0; i <= 18; i += 1) { const a = Math.PI * (0.02 + 0.96 * i / 18); out.push({ x: X(cx + Math.cos(a) * (HR_X - 0.5)), y: Y(cy + Math.sin(a) * (HR_Y - 0.5)) }); }
    const bpoly = out.slice().reverse().concat(inn.map(([fx, fy]) => ({ x: X(cx + fx * HR_X), y: Y(cy + fy * HR_Y) })));
    gg.fillStyle(C.stubble, 0.55).fillPoints(bpoly, true);
    gg.fillStyle(C.stubble, 0.9).fillEllipse(X(cx), Y(cy + 7.8), W(13), Hh(3.4));   // the moustache
    gg.fillStyle(C.skin, 0.95).fillEllipse(X(cx + face * 1.1), Y(cy + 10.8), W(11.4), Hh(6.4));   // the skin around the mouth
    for (const [dx, dy] of [[-11, 12], [-8, 15], [-4, 16.6], [0, 17.2], [4, 16.6], [8, 15], [11, 12], [-9, 8], [9, 8], [-13, 6], [13, 6]]) gg.fillStyle(0x2a1f18, 0.5).fillCircle(X(cx + dx), Y(cy + dy), 0.7 * u);
  }
  // light jaw stubble
  if (CHARACTER.stubble && !(LK && LK.beard)) {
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
  const blink = LK && LK.wild ? (now % 9000) < 120 : (now % 3600) < 130;   // Dean stares: he hardly blinks
  const swingHappy = swinging && elapsed < 260 && !ST; pose.happy = swingHappy; const happy = swingHappy || !!(ST && ST.happy);   // Dean: also laughing while a free-Grok-Bot card has just landed
  for (const side of [-1, 1]) {
    const x = cx + side * ex + look;
    if (happy) {
      gg.lineStyle(2.2 * u, C.pupil || C.eyes, 1).beginPath(); gg.arc(X(x), Y(ey + 1.5), W(3.4), Math.PI * 1.08, Math.PI * 1.92, false); gg.strokePath();
    } else if (blink) {
      gg.lineStyle(2 * u, C.pupil || C.eyes, 1).lineBetween(X(x - 3.2), Y(ey + 1), X(x + 3.2), Y(ey + 1));
    } else if (LK && LK.wild) {   // Dean: huge wide eyes, a small hard pupil, white all around (the stare)
      const eh = 10.6 - 3.2 * mad - 2.6 * tired + 2.8 * stun;   // wide open and smiling; angry: narrowed; tired: heavy lids
      gg.fillStyle(0xffffff, 1).fillEllipse(X(x), Y(ey), W(9.2), Hh(eh));
      gg.lineStyle(OW * 0.7, C.outline, 0.9).strokeEllipse(X(x), Y(ey), W(9.2), Hh(eh));
      gg.fillStyle(C.eyes, 1).fillCircle(X(x + look * 0.2), Y(ey + 0.4), 2.7 * u);
      gg.fillStyle(C.pupil || 0x1a1a24, 1).fillCircle(X(x + look * 0.24), Y(ey + 0.5), 1.45 * u);
      gg.fillStyle(0xffffff, 1).fillCircle(X(x + 0.9), Y(ey - 1.2), 0.8 * u);
    } else {
      gg.fillStyle(0xffffff, 1).fillEllipse(X(x), Y(ey), W(7), Hh(9.4));
      gg.lineStyle(OW * 0.6, C.outline, 0.55).strokeEllipse(X(x), Y(ey), W(7), Hh(9.4));
      gg.fillStyle(C.eyes, 1).fillCircle(X(x + look * 0.12), Y(ey + 0.5), 3.15 * u);           // blue iris
      gg.fillStyle(C.pupil || 0x1a1a24, 1).fillCircle(X(x + look * 0.16), Y(ey + 0.7), 1.45 * u);
      gg.fillStyle(0xffffff, 1).fillCircle(X(x + 1.15), Y(ey - 1.7), 1.25 * u);
    }
  }
  if (LK && LK.wild) {   // Dean: thick, high, arched brows over the stare
    for (const side of [-1, 1]) {
      const x = cx + side * ex + look, br = [{ x: X(x - side * 4.6), y: Y(ey - 7.6 + 5.4 * mad + 1.4 * tired) }, { x: X(x - side * 0.6), y: Y(ey - 10.6 + 5.6 * mad + 1.8 * tired) }, { x: X(x + side * 4.8), y: Y(ey - 8.4 + 0.2 * mad) }];   // raised and arched; angry: slanted down toward the nose
      gg.lineStyle(3.4 * u, C.hair, 1).strokePoints(br, false, false);
    }
  }
  if (!NPC && showGear && FACE_GLASSES) {   // 5.9.4: bought glasses sit on the eyes. Hidden when the skin sets showGear: false. Bold plain frames, same look as the falling pair.
    const gy = ey + 0.15, sep = ex, rx = (LK && LK.wild ? 6.4 : 5.6), ry = (LK && LK.wild ? 7.0 : 6.4);
    const gf = 0x1a1d1a, gold = 0xc4a36a;
    for (const side of [-1, 1]) {
      const x = X(cx + look + side * sep), y = Y(gy);
      gg.fillStyle(0xa8d8f0, 0.42).fillEllipse(x, y, W(rx * 2), Hh(ry * 2));
      gg.lineStyle(2.6 * u, gf, 1).strokeEllipse(x, y, W(rx * 2), Hh(ry * 2));
      gg.lineStyle(1.4 * u, gold, 0.95).strokeEllipse(x, y, W(rx * 2), Hh(ry * 2));
    }
    gg.lineStyle(2.2 * u, gf, 1).lineBetween(X(cx + look - 2.1), Y(gy - 0.2), X(cx + look + 2.1), Y(gy - 0.2));   // the bridge
    gg.lineStyle(2.1 * u, gf, 1).lineBetween(X(cx + look - sep - rx + 0.4), Y(gy - 0.6), X(cx - HR_X + 1.0), Y(gy - 2.4));
    gg.lineStyle(2.1 * u, gf, 1).lineBetween(X(cx + look + sep + rx - 0.4), Y(gy - 0.6), X(cx + HR_X - 1.0), Y(gy - 2.4));   // the arms
  }
  const mx = cx + look * 0.7, my = cy + 11;
  if (happy) {   // open, laughing mouth
    gg.fillStyle(C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 2.2), W(5.2), 0, Math.PI, false); gg.closePath(); gg.fillPath();
    gg.fillStyle(0xff8f8f, 1).fillEllipse(X(mx), Y(my + 1.3), W(4.4), Hh(2.6));
  } else if (LK && LK.wild && stun) {   // Dean, stunned: a small round open mouth
    gg.fillStyle(C.mouth, 1).fillEllipse(X(mx), Y(my), W(5.2), Hh(6.6)); gg.lineStyle(OW * 0.7, C.outline, 0.9).strokeEllipse(X(mx), Y(my), W(5.2), Hh(6.6));
  } else if (LK && LK.wild && mad >= 0.25) {   // Dean, angry: a tight, clenched grimace, teeth showing
    gg.fillStyle(C.mouth, 1).fillRoundedRect(X(mx - 5.4), Y(my - 2.6), W(10.8), Hh(5 + 3 * mad), 2 * u); gg.lineStyle(OW * 0.7, C.outline, 0.9).strokeRoundedRect(X(mx - 5.4), Y(my - 2.6), W(10.8), Hh(5 + 3 * mad), 2 * u);
    gg.fillStyle(0xffffff, 1).fillRect(X(mx - 4.4), Y(my - 2), W(8.8), Hh(2.1)); gg.lineStyle(0.7 * u, 0x8a8a8a, 0.8).lineBetween(X(mx - 1.5), Y(my - 2), X(mx - 1.5), Y(my + 0.1)).lineBetween(X(mx + 1.5), Y(my - 2), X(mx + 1.5), Y(my + 0.1));
  } else if (LK && LK.wild && tired > 0.45) {   // Dean, worn out: a flat, slack mouth, a little open
    gg.fillStyle(C.mouth, 1).fillEllipse(X(mx), Y(my), W(7), Hh(3.6)); gg.lineStyle(OW * 0.7, C.outline, 0.9).strokeEllipse(X(mx), Y(my), W(7), Hh(3.6));
  } else if (LK && LK.wild) {   // Dean: a wide, easy smile with teeth (he is always smiling)
    gg.fillStyle(C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 2.6), W(5.6), 0, Math.PI, false); gg.closePath(); gg.fillPath();
    gg.fillStyle(0xffffff, 1).fillRect(X(mx - 5.1), Y(my - 2.8), W(10.2), Hh(1.9));
    gg.lineStyle(OW * 0.7, C.outline, 0.9).beginPath(); gg.arc(X(mx), Y(my - 2.6), W(5.6), 0, Math.PI, false); gg.closePath(); gg.strokePath();
  } else {
    gg.lineStyle(2.2 * u, C.mouth, 1).beginPath(); gg.arc(X(mx), Y(my - 3), W(5), Math.PI * 0.12, Math.PI * 0.88, false); gg.strokePath();
  }
  if (mad > 0.55) {   // a popping vein on the temple, and near the top steam from the ears
    gg.lineStyle(1.5 * u, 0xc8261c, 0.95); const vx = cx + 8.4, vy = cy - HR_Y * 0.62;
    gg.lineBetween(X(vx), Y(vy), X(vx + 3), Y(vy + 2.6)).lineBetween(X(vx + 3), Y(vy), X(vx), Y(vy + 2.6)).lineBetween(X(vx + 1.5), Y(vy - 1), X(vx + 1.5), Y(vy + 3.6));
  }
  if (mad > 0.85) {   // 5.8.14: cartoon steam rises from the crown (soft puffs, not gray pods at the ears)
    for (const side of [-0.5, 0.5]) for (let i = 0; i < 3; i += 1) {
      const k = ((now / 700) + i / 3) % 1, sx = cx + side * HR_X * 0.4 + Math.sin((now / 220) + i + side) * 1.6, sy = cy - HR_Y - 3 - k * 14;
      gg.fillStyle(0xffffff, 0.55 * (1 - k)).fillEllipse(X(sx), Y(sy), W(2.4 + k * 2.2), Hh(1.5 + k * 1.3));
    }
  }
  if (tired > 0.3) for (let i = 0; i < 2; i += 1) { const k = ((now / 900) + i / 2) % 1; gg.fillStyle(0x8fd3ff, 0.85 * (1 - k * 0.7)).fillCircle(X(cx - face * (HR_X - 1.5) - 2 * i), Y(cy - 6 + k * 16), (1.4 + 0.5 * (1 - k)) * u); }   // sweat
  // 5.7.28: light gray ear-hook earbuds: a small pod at the ear canal and a hook that loops over the top of the ear
  if (CHARACTER.earbuds && !NPC && showGear && !(LK && LK.noGear)) {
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

  if (cupHand) {   // the White Russian: a short glass, creamy tan drink, a cream swirl on top; it tips toward his mouth as it comes up; the hand grips it in front
    const ang = -face * 0.62 * cupS, ca = Math.cos(ang), sa = Math.sin(ang), ox = cupHand[0], oy = cupHand[1] + 4.6, K = 1.5;
    const T = (px, py) => ({ x: X(ox + (px * ca - py * sa) * K), y: Y(oy + (px * sa + py * ca) * K) });
    gg.fillStyle(0xeaf3f7, 0.62).fillPoints([T(-3.1, 0), T(3.1, 0), T(4.2, -8.4), T(-4.2, -8.4)], true);
    gg.fillStyle(0xdcb887, 1).fillPoints([T(-2.9, -0.4), T(2.9, -0.4), T(3.8, -6), T(-3.8, -6)], true);
    gg.fillStyle(0xfff0d0, 1).fillPoints([T(-3.8, -6), T(3.8, -6), T(3.6, -7.2), T(-3.6, -7.2)], true);
    gg.lineStyle(OW * 0.9, C.outline, 1).strokePoints([T(-4.2, -8.4), T(-3.1, 0), T(3.1, 0), T(4.2, -8.4)], false, false);
    gg.fillStyle(0xffffff, 0.8).fillPoints([T(-3.2, -1.2), T(-2.3, -1.2), T(-2.9, -7.6), T(-3.7, -7.6)], true);   // a glint
    ell(cupHand[0], cupHand[1] + 2.4, 4.4, 3.6, C.hands);   // the hand around the glass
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
