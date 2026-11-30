import { COLORS, balloon as B } from './config.js?v=20261129l';
import { applyArcadeBody } from './physics.js?v=20261129l';

export const BALLOON_PALETTE = {
  green: { fill: 0x3ecf6e, highlight: 0x9aefb5, knot: 0x2a8a4a },
  yellow: { fill: 0xf0c94a, highlight: 0xf8e59a, knot: 0xb89620 },
  red: { fill: 0xe85a4a, highlight: 0xf5a090, knot: 0xa83a30 },
};

function ensureTexture(scene, color = 'green') {
  const key = `balloon-${color}`;
  if (scene.textures.exists(key)) return key;
  const pal = BALLOON_PALETTE[color] || BALLOON_PALETTE.green;
  const r = B.radius;
  const size = r * 2 + 8;
  const g = scene.make.graphics({ add: false });
  const cx = size / 2;
  const cy = r + 2;
  g.fillStyle(pal.fill, 1);
  g.fillCircle(cx, cy, r);
  g.fillStyle(pal.highlight, 0.85);
  g.fillCircle(cx - r * 0.28, cy - r * 0.28, r * 0.28);
  g.fillStyle(pal.knot, 1);
  g.fillTriangle(cx, cy + r - 2, cx - 6, cy + r + 8, cx + 6, cy + r + 8);
  g.generateTexture(key, size, size);
  g.destroy();
  return key;
}

export function applyBalloonColor(sprite, color) {
  const c = BALLOON_PALETTE[color] ? color : 'green';
  const key = ensureTexture(sprite.scene, c);
  sprite.setTexture(key);
  sprite.setData('color', c);
  return c;
}

export function createBalloon(scene, x, y, color = 'green') {
  ensureTexture(scene, color);
  const sprite = scene.physics.add.sprite(x, y, `balloon-${color}`);
  sprite.setDepth(5);
  const bodyRadius = B.radius;
  sprite.body.setCircle(bodyRadius, sprite.width / 2 - bodyRadius, sprite.height / 2 - bodyRadius - 2);
  applyBalloonColor(sprite, color);
  applyArcadeBody(sprite);
  return sprite;
}

export function resetBalloon(sprite, x, y, color) {
  sprite.setPosition(x, y);
  sprite.body.reset(x, y);
  sprite.body.setVelocity(0, 0);
  sprite.setActive(true).setVisible(true);
  if (color) applyBalloonColor(sprite, color);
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
