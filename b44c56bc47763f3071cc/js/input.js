import { getSettings } from './settings.js?v=20261130e';
import { isTapNearBalloon } from './balloon.js?v=20261130e';

// Tap near/at a balloon to send the stick figure after it. The hit
// itself happens when his hand touches the balloon (see player.js).
// Radius and cooldown come from live settings (defaults match config).

// Chain mode: the nearest tappable balloon in range wins (golds can sit
// close together at the ceiling); canTap() can skip finished golds, and
// onBlankTap() handles taps that miss every balloon (e.g. win screen).
export function bindInput(scene, { balloons, onTap, canTap = () => true, isPaused = () => false, onPausedTap }) {
  let lastHitAt = 0;

  scene.input.on('pointerdown', (pointer) => {
    if (isPaused()) {
      onPausedTap?.(pointer);
      return;
    }
    const hit = getSettings();
    const now = scene.time.now;
    if (now - lastHitAt < hit.cooldownMs) return;
    const x = pointer.worldX;
    const y = pointer.worldY;
    let best = null;
    let bestD = Infinity;
    for (const sprite of balloons) {
      if (!sprite.active || !canTap(sprite)) continue;
      if (!isTapNearBalloon(sprite, x, y, hit.radius)) continue;
      const d = Math.hypot(sprite.x - x, sprite.y - y);
      if (d < bestD) {
        best = sprite;
        bestD = d;
      }
    }
    if (best) {
      lastHitAt = now;
      onTap(best);
    }
  });
}
