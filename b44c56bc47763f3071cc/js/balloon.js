import { COLORS, balloon as B } from './config.js?v=20261130d';
import { applyArcadeBody } from './physics.js?v=20261130d';

export const BALLOON_PALETTE = {
  green: { fill: 0x3ecf6e, highlight: 0x9aefb5, knot: 0x2a8a4a },
  yellow: { fill: 0xf0c94a, highlight: 0xf8e59a, knot: 0xb89620 },
  red: { fill: 0xe85a4a, highlight: 0xf5a090, knot: 0xa83a30 },
  // Mylar helium foil: drawn with bands + a specular streak (see drawGold).
  gold: { fill: 0xd4a72c, highlight: 0xfff4c2, knot: 0x8a6a12 },
};

function drawGold(g, cx, cy, r) {
  // Foil look: dark rim to bright center in bands, then a hard shine.
  const bands = [0x7a5a0e, 0xa47c16, 0xc99a24, 0xe0b53a, 0xf0cc5a, 0xf8e08a];
  bands.forEach((c, i) => {
    const k = 1 - i * 0.13;
    g.fillStyle(c, 1);
    g.fillCircle(cx + r * 0.08 * i * 0.4, cy - r * 0.08 * i * 0.5, r * k);
  });
  g.lineStyle(2, 0x5e440a, 1);
  g.strokeCircle(cx, cy, r);
  // crimped seam
  g.lineStyle(1, 0xfff1b0, 0.55);
  g.strokeCircle(cx, cy, r - 3);
  // specular streaks
  g.fillStyle(0xffffff, 0.85);
  g.fillEllipse(cx - r * 0.38, cy - r * 0.4, r * 0.22, r * 0.5);
  g.fillStyle(0xffffff, 0.5);
  g.fillCircle(cx - r * 0.12, cy - r * 0.62, r * 0.08);
  g.fillStyle(0xfff4c2, 0.35);
  g.fillEllipse(cx + r * 0.42, cy + r * 0.3, r * 0.14, r * 0.34);
  // foil tab at the bottom
  g.fillStyle(0x8a6a12, 1);
  g.fillRect(cx - 4, cy + r - 1, 8, 7);
}

function ensureTexture(scene, color = 'green') {
  const key = `balloon-${color}`;
  if (scene.textures.exists(key)) return key;
  const pal = BALLOON_PALETTE[color] || BALLOON_PALETTE.green;
  const r = B.radius;
  const size = r * 2 + 8;
  const g = scene.make.graphics({ add: false });
  const cx = size / 2;
  const cy = r + 2;
  if (color === 'gold') {
    drawGold(g, cx, cy, r);
  } else {
    g.fillStyle(pal.fill, 1);
    g.fillCircle(cx, cy, r);
    g.fillStyle(pal.highlight, 0.85);
    g.fillCircle(cx - r * 0.28, cy - r * 0.28, r * 0.28);
    g.fillStyle(pal.knot, 1);
    g.fillTriangle(cx, cy + r - 2, cx - 6, cy + r + 8, cx + 6, cy + r + 8);
  }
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
