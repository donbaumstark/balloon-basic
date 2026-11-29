import { getSettings } from './settings.js?v=20261129k';
import { isTapNearBalloon } from './balloon.js?v=20261129k';

// Tap near/at a balloon to send the stick figure after it. The hit
// itself happens when his hand touches the balloon (see player.js).
// Radius and cooldown come from live settings (defaults match config).

export function bindInput(scene, { balloons, onTap }) {
  let lastHitAt = 0;

  scene.input.on('pointerdown', (pointer) => {
    const hit = getSettings();
    const now = scene.time.now;
    if (now - lastHitAt < hit.cooldownMs) return;
    const x = pointer.worldX;
    const y = pointer.worldY;
    for (const sprite of balloons) {
      if (!sprite.active) continue;
      if (!isTapNearBalloon(sprite, x, y, hit.radius)) continue;
      lastHitAt = now;
      onTap(sprite);
      break;
    }
  });
}
