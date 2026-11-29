import { getPreset } from './difficulty.js?v=20261129c';
import { isTapNearBalloon } from './balloon.js?v=20261129c';

// Tap near/at a balloon to send the stick figure after it. The hit
// itself happens when his hand touches the balloon (see player.js).

export function bindInput(scene, { balloons, onTap }) {
  let lastHitAt = 0;

  scene.input.on('pointerdown', (pointer) => {
    const hit = getPreset();
    const now = scene.time.now;
    if (now - lastHitAt < hit.cooldownMs) return;
    const x = pointer.worldX;
    const y = pointer.worldY;
    let best = null;
    let bestD = Infinity;
    for (const sprite of balloons) {
      if (!sprite.active) continue;
      if (!isTapNearBalloon(sprite, x, y, hit.radius)) continue;
      const dx = x - sprite.x;
      const dy = y - sprite.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = sprite;
      }
    }
    if (!best) return;
    lastHitAt = now;
    onTap(best);
  });
}
