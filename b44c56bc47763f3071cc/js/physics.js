// Arcade body setup — no custom integrator.
// Pattern follows Phaser's Dragon Movement example (bounce, world
// bounds, drag, max velocity, gravity) with setDamping(true) as specified.
// https://github.com/phaserjs/examples/blob/master/public/src/physics/arcade/dragon%20movement.js

import { physics as P, GOLD, WIDTH, HEIGHT } from './config.js?v=20261130e';

let goldBounds = null;
import { getSettings, maxVelocityXFor, colorPhysics } from './settings.js?v=20261130e';

export function applyArcadeBody(sprite) {
  const s = getSettings();
  const body = sprite.body;
  const color = sprite.getData('color');
  const isGold = color === 'gold';
  // Gold falls like a green once tapped loose; floats (helium) otherwise.
  const c = colorPhysics(isGold ? 'green' : color);
  const floating = isGold && sprite.getData('goldState') !== 'fall';
  body.setGravityY(floating ? GOLD.liftY : isGold ? GOLD.fallGravity : c.gravityY);
  body.setDamping(P.damping);
  body.setDrag(s.drag, s.drag);
  if (isGold && !floating) body.setMaxVelocity(maxVelocityXFor(GOLD.fallMaxY), GOLD.fallMaxY);
  else body.setMaxVelocity(maxVelocityXFor(c.maxVelocityY), c.maxVelocityY);
  body.setBounce(isGold ? GOLD.bounce : s.bounce);
  body.setCollideWorldBounds(true);
  // Golds get a lower ceiling so they rest under the HUD. Other colors
  // use the normal world bounds (null resets to them).
  if (isGold && typeof Phaser !== 'undefined') {
    goldBounds = goldBounds || new Phaser.Geom.Rectangle(0, GOLD.ceilingY, WIDTH, HEIGHT - GOLD.ceilingY);
    body.setBoundsRectangle(goldBounds);
  } else {
    body.setBoundsRectangle(null);
  }
  // Floor is a miss, not a bounce. Sides and ceiling still collide.
  body.checkCollision.down = false;
  return body;
}
