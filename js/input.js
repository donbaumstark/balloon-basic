import { hit as HIT } from './config.js';
import { isTapNearBalloon, hitOffset } from './balloon.js';

// Tap near/at a balloon to hit it up. Off-center taps add sideways
// velocity proportional to the offset; a center tap is straight up.

export function bindInput(scene, { balloons, onHit }) {
  let lastHitAt = 0;

  scene.input.on('pointerdown', (pointer) => {
    const now = scene.time.now;
    if (now - lastHitAt < HIT.cooldownMs) return;
    const x = pointer.worldX;
    const y = pointer.worldY;
    for (const sprite of balloons) {
      if (!sprite.active) continue;
      if (!isTapNearBalloon(sprite, x, y, HIT.radius)) continue;
      lastHitAt = now;
      const offset = hitOffset(sprite, x, HIT.radius);
      onHit(sprite, offset);
      break;
    }
  });
}
