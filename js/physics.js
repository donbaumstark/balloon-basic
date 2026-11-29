// Arcade body setup — no custom integrator.
// Pattern follows Phaser's Dragon Movement example (bounce, world
// bounds, drag, max velocity, gravity) with setDamping(true) as specified.
// https://github.com/phaserjs/examples/blob/master/public/src/physics/arcade/dragon%20movement.js

import { physics as P } from './config.js';

export function applyArcadeBody(sprite) {
  const body = sprite.body;
  body.setGravityY(P.gravityY);
  body.setDamping(P.damping);
  body.setDrag(P.drag, P.drag);
  body.setMaxVelocity(P.maxVelocityX, P.maxVelocityY);
  body.setBounce(P.bounce);
  body.setCollideWorldBounds(true);
  // Floor is a miss, not a bounce. Sides and ceiling still collide.
  body.checkCollision.down = false;
  return body;
}
