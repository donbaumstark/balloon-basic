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
  followLerp: 0.18,
};

export const storageKey = 'balloon-basic-best';

export const debugEnabled = () =>
  typeof location !== 'undefined' && /(?:\?|&)debug(?:&|=|$)/.test(location.search);
