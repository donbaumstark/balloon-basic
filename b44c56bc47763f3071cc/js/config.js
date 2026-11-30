// Balloon Bounce — Phase One tunables.
// Arcade Physics only. gravityY is the gas dial: net downward pull
// with buoyancy already folded in. Air-filled starts slightly heavy
// so a hit feels floaty and the balloon takes a few seconds to fall.
// A later helium setting would lower (or invert) this same value.

export const WIDTH = 390;
export const HEIGHT = 844;
export const BACKGROUND = 0x0f1210;

export const COLORS = {
  bg: 0x0f1210,
  fg: 0xeceae4,
  muted: 0x9a9890,
  line: 0x2a2e2a,
  accent: 0xc9a227,
  balloon: 0xc9a227,
  balloonHighlight: 0xe6d28a,
  knot: 0xa8861c,
};

// Phase one ships a single balloon. Change this to `return round`
// when later rounds add one balloon each time.
export function balloonsForRound(round) {
  return 1;
}

export const physics = {
  // Net gravity (px/s^2). This is the gas dial, starting with air.
  gravityY: 150,
  // setDamping(true): drag is a 0–1 damping factor, applied each step.
  damping: true,
  drag: 0.99,
  // Top fall / rise speed (px/s).
  maxVelocityX: 260,
  maxVelocityY: 320,
  // Wall / ceiling energy loss.
  bounce: 0.7,
};

export const balloon = {
  radius: 36,
  // Spawn a bit above the stick figure, centered.
  spawnY: 280,
};

export const hit = {
  // Upward velocity set on a hit (px/s). Velocity is set, not added.
  speedY: -360,
  // |offset/radius| * sideMax becomes the sideways velocity.
  // A center hit (offset 0) is straight up.
  sideMax: 220,
  // Fat-finger window around the balloon, in pixels.
  radius: 96,
  cooldownMs: 180,
};

export const player = {
  groundY: HEIGHT - 28,
  height: 110,
  // Run speed along the ground (px/s) after a tap. Normal default;
  // the admin build's Run speed slider spans 200-900.
  runSpeed: 450,
  // Swing arm: shoulder-to-hand length and the drawn hand circle (px).
  armLength: 46,
  handRadius: 6,
  // Hand hitbox = handRadius * handHitScale (slightly generous).
  handHitScale: 1.3,
  // Start the swing this many px before the hand could touch.
  reachLead: 40,
  // Arm swing up / drop time, and how long the hand stays up (ms).
  swingMs: 140,
  holdMs: 350,
};

export const storageKey = 'balloon-bounce-best';
export const secondBalloonKey = 'balloon-bounce-second';
export const balloonCountKey = 'balloon-bounce-count';
export const settingsStorageKey = 'balloon-bounce-settings';
export const MAX_BALLOONS = 10;

// ---- Chain mode (admin build, Nov 30 2026; Don's overnight plan) ----
// Floor rule (Don, Nov 30 11:17 AM ET): a balloon touching the floor
// removes only that balloon; the round ends only when ALL balloons have
// hit the floor. true = old behavior (any floor touch restarts the round).
export const FLOOR_RESTARTS_ROUND = false;

// Anti-loop (Don, Nov 30 11:17 AM ET): when a round ends with zero hits
// (the new balloon just dropped to the floor untouched), do not start
// another round; pause on a "Tap to play" screen until a tap.
export const PAUSE_AFTER_UNTOUCHED_ROUND = true;
// true = pause on "Tap to play" after EVERY round end, even rounds with
// hits. false = a round that had hits restarts right away (one yellow);
// if nobody plays it, that next round ends untouched and pauses, so the
// game never loops unattended.
export const PAUSE_AFTER_EVERY_ROUND = false;

// Each balloon's 5th hit removes it and launches two of the next color
// upward from that spot, pushed apart. Gold is the top of the chain:
// a gold's 5th hit marks it done (no split). Win = every gold done.
export const HITS_TO_SPLIT = 5;
// Chain (Don, Nov 30 11:31 AM ET): red -> yellow -> green -> gold.
// A round starts with ONE red; up to 2 yellows, 4 greens, GOLD_TARGET (5) golds.
export const START_CHAIN = ['red'];
export const NEXT_COLOR = { red: 'yellow', yellow: 'green', green: 'gold' };
// 1.3 (Don, Nov 30 2:35 PM ET: "5 stones fills gauntlet"): a round makes at
// most GOLD_TARGET golds. Greens split into golds only while fewer than this
// many golds are up (a green with one spot left makes one gold). 1.5: once
// the 5th gold is up, leftover greens/yellows stay in play (a green with no
// room left just stays green on its 5th+ hit). Win = this
// many golds hit 5 times each (5 stones fill the 5 gauntlet slots).
// 1.4: a round that can no longer make 5 golds restarts (no win).
export const GOLD_TARGET = 5;

// 1.6 nested balloons (Don, Nov 30 6:14/6:20 PM ET): each color is smaller
// than the one it pops out of, red > yellow > green > helium core (gold).
// Radius in px (was 36 for every color). A pop bursts the outer skin and
// the smaller balloons inside launch from that spot (the 1.1 split).
export const BALLOON_SIZE = { red: 46, yellow: 39, green: 32, gold: 20 };

// 1.6 tap-to-track (Don, Nov 30 6:20 PM ET): the figure goes only for the
// balloon you tapped, one balloon per tap; whichever arm is better takes
// the swing, never two balloons at once; after the hit it stops until the
// next tap. false = the 1.2-1.5 two-balloon chase.
export const TAP_TO_TRACK = true;
export const SPLIT = {
  upSpeed: -380, // px/s, slower child's launch (kept for reference)
  // 1.1: the two children launch at DIFFERENT speeds (left, right) so they
  // come down at different times instead of landing together on opposite
  // walls; one figure can then reach both.
  upSpeeds: [-360, -560],
  sideSpeed: 80, // px/s, children pushed apart in opposite directions (was 150)
  offset: 20, // px, children start this far left/right of the parent
  // Split on the way up (Don, 1.1): the 5th hit bounces the balloon up as
  // usual; this many ms later, while it is still rising, it splits at its
  // current position. It can't be hit or tapped in between.
  delayMs: 350,
};

// New-round balloon (1.1): no fixed spawn point. It appears at a random x
// across the play width (at least NEW_BALLOON.minMove px from the last
// one) at spawnY height, with a small upward toss so it pops in, then falls.
export const NEW_BALLOON = {
  pad: 70, // px kept clear of each wall
  minMove: 90, // px, next round's x differs from the last by at least this
  tossY: -150, // px/s upward when it appears
};

// 1.1 hit assist (so a full red -> 8-gold round is reachable): the hand
// hits from the inside, which pushes balloons out toward the walls; with
// several balloons they then land on opposite walls at once. A hit's side
// push is scaled by sidePushScale and gets centerPull px/s per px from the
// middle added back toward the center.
export const HIT_ASSIST = {
  sidePushScale: 0.7,
  centerPull: 0.5,
  // Every hit lifts a balloon at least this high (px), however heavy its
  // color/Intensity makes it, so it stays in the air long enough
  // (heavy red at 350 used to rise only ~185 px).
  minRise: 300,
};

// Admin point release shown bottom-right on the admin page.
export const ADMIN_VERSION = '1.6';

// Gold = Mylar helium balloon. Floating: negative gravity, so it rises to
// the ceiling and stays there. Tapping it knocks it loose: it falls like
// a green until a hand hits it. A hand hit bounces it up (counts a hit)
// and it floats back to the ceiling. Floor touch while falling = miss.
export const GOLD = {
  liftY: -110, // px/s^2 while floating (helium)
  fallKick: 90, // px/s downward when tapped loose
  // 1.1: a loose gold drifts down like Mylar, at its own gentle rate (not
  // the Green speed slider), so 2 loose golds are always catchable.
  fallGravity: 110, // px/s^2
  fallMaxY: 230, // px/s top fall speed
  bounce: 0.35, // softer ceiling bounce so it settles
  ceilingY: 72, // golds stop here (below the HUD), not at the screen top
  // Floating golds glide to evenly spaced spots along the ceiling so they
  // never stack; steer speed is px/s per px of distance (capped).
  steer: 2.5,
  // Up to 4 golds sit in one row; 5-8 sit in a zigzag of two rows (odd
  // spots this far lower), so 8 golds never overlap.
  rowGap: 80,
  steerMax: 140,
};

// Run speed default for the admin build (proposed public Easy value).
// Was 650 on public Easy / 450 Normal. See PROJECT.md checkpoint for why.
export const EASY_RUN_SPEED = 900;

export const debugEnabled = () =>
  typeof location !== 'undefined' && /(?:\?|&)debug(?:&|=|$)/.test(location.search);
