import { COLORS, balloon as B } from './config.js?v=20261129c';
import { applyArcadeBody } from './physics.js?v=20261129c';

function ensureTexture(scene) {
  if (scene.textures.exists('balloon-shape')) return;
  const r = B.radius;
  const size = r * 2 + 8;
  const g = scene.make.graphics({ add: false });
  const cx = size / 2;
  const cy = r + 2;
  g.fillStyle(COLORS.balloon, 1);
  g.fillCircle(cx, cy, r);
  g.fillStyle(COLORS.balloonHighlight, 0.85);
  g.fillCircle(cx - r * 0.28, cy - r * 0.28, r * 0.28);
  g.fillStyle(COLORS.knot, 1);
  g.fillTriangle(cx, cy + r - 2, cx - 6, cy + r + 8, cx + 6, cy + r + 8);
  g.generateTexture('balloon-shape', size, size);
  g.destroy();
}

export function createBalloon(scene, x, y) {
  ensureTexture(scene);
  const sprite = scene.physics.add.sprite(x, y, 'balloon-shape');
  sprite.setDepth(5);
  const bodyRadius = B.radius;
  sprite.body.setCircle(bodyRadius, sprite.width / 2 - bodyRadius, sprite.height / 2 - bodyRadius - 2);
  applyArcadeBody(sprite);
  return sprite;
}

export function resetBalloon(sprite, x, y) {
  if (sprite.body) {
    sprite.body.enable = true;
    sprite.enableBody(true, x, y, true, true);
    sprite.body.setVelocity(0, 0);
  } else {
    sprite.setPosition(x, y);
    sprite.setActive(true).setVisible(true);
  }
  applyArcadeBody(sprite);
}

export function balloonHitsFloor(sprite, floorY) {
  return sprite.active && sprite.y + B.radius >= floorY;
}

export function isTapNearBalloon(sprite, x, y, hitRadius) {
  const dx = x - sprite.x;
  const dy = y - sprite.y;
  return dx * dx + dy * dy <= hitRadius * hitRadius;
}

export function hitOffset(sprite, tapX, radius) {
  if (!radius) return 0;
  const raw = (tapX - sprite.x) / radius;
  return Math.max(-1, Math.min(1, raw));
}
