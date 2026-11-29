// Arcade body setup — no custom integrator.
// Pattern follows Phaser's Dragon Movement example (bounce, world
// bounds, drag, max velocity, gravity) with setDamping(true) as specified.
// https://github.com/phaserjs/examples/blob/master/public/src/physics/arcade/dragon%20movement.js

import { physics as P } from './config.js?v=20261129i';
import { getPreset } from './difficulty.js?v=20261129i';

export function applyArcadeBody(sprite) {
  const s = getPreset();
  const body = sprite.body;
  body.setGravityY(s.gravityY);
  body.setDamping(P.damping);
  body.setDrag(s.drag, s.drag);
  body.setMaxVelocity(s.maxVelocityX, s.maxVelocityY);
  body.setBounce(s.bounce);
  body.setCollideWorldBounds(true);
  // Floor is a miss, not a bounce. Sides and ceiling still collide.
  body.checkCollision.down = false;
  return body;
}
