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

export const debugEnabled = () =>
  typeof location !== 'undefined' && /(?:\?|&)debug(?:&|=|$)/.test(location.search);
