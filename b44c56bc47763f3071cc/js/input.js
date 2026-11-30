import { getSettings } from './settings.js?v=20261130h';
import { isTapNearBalloon } from './balloon.js?v=20261130h';

// Tap near/at a balloon to send the stick figure after it. The hit
// itself happens when his hand touches the balloon (see player.js).
// Radius and cooldown come from live settings (defaults match config).

// Chain mode: the nearest tappable balloon in range wins (golds can sit
// close together at the ceiling); canTap() can skip finished golds, and
// onBlankTap() handles taps that miss every balloon (e.g. win screen).
export function bindInput(scene, { balloons, onTap, canTap = () => true, isPaused = () => false, onPausedTap }) {
  // 1.4 fix ("won't swing at 2nd balloon"): the Hit cooldown used to block
  // ANY tap for cooldownMs (180 ms default, up to 800) after the previous
  // tap, so tapping the second balloon right after the first was silently
  // dropped. Now it only stops re-tapping the SAME balloon that fast.
  let lastTapped = null;
  let lastHitAt = 0;

  scene.input.on('pointerdown', (pointer) => {
    if (isPaused()) {
      onPausedTap?.(pointer);
      return;
    }
    const hit = getSettings();
    const now = scene.time.now;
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
      if (best === lastTapped && now - lastHitAt < hit.cooldownMs) return;
      lastTapped = best;
      lastHitAt = now;
      onTap(best);
    }
  });
}
