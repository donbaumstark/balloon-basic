import { getPreset } from './difficulty.js?v=20261129f';
import { isTapNearBalloon } from './balloon.js?v=20261129f';

// Tap near/at a balloon to send the stick figure after it. The hit
// itself happens when a hand touches the balloon (see player.js).
// Per-arm cooldown lives on the swing, so a second balloon can be
// chosen while the other arm is still busy. Taps do nothing while
// the game is paused; only the Play button resumes.

export function bindInput(scene, { balloons, onTap, isPaused }) {
  scene.input.on('pointerdown', (pointer) => {
    if (isPaused?.()) return;
    const hit = getPreset();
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
    onTap(best);
  });
}
