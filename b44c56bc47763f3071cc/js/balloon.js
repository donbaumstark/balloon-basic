import { COLORS, balloon as B, BALLOON_SIZE } from './config.js?v=20261130l';
import { applyArcadeBody } from './physics.js?v=20261130l';

export const BALLOON_PALETTE = {
  green: { fill: 0x3ecf6e, highlight: 0x9aefb5, knot: 0x2a8a4a },
  yellow: { fill: 0xf0c94a, highlight: 0xf8e59a, knot: 0xb89620 },
  red: { fill: 0xe85a4a, highlight: 0xf5a090, knot: 0xa83a30 },
  // Mylar helium foil: drawn with bands + a specular streak (see drawGold).
  gold: { fill: 0xd4a72c, highlight: 0xfff4c2, knot: 0x8a6a12 },
};

// 1.6: stone colors in the open-palm design's arc order, left to right
// (design/infinity-stone-option1-open-palm.jpg): red, green, blue, yellow,
// purple, orange. Gold core n carries stone n; the win uses the first 5.
export const STONE_COLORS = [0xff3b3b, 0x2fd16a, 0x2f7bff, 0xffd21a, 0x9b4dff, 0xff8c1a];

export function radiusFor(color) {
  return (BALLOON_SIZE && BALLOON_SIZE[color]) || B.radius;
}

export function radiusOf(sprite) {
  return (sprite && sprite.getData && sprite.getData('r')) || B.radius;
}

// Faceted gem (hexagon with light/dark facets), shared by the helium core
// and the win palm.
export function drawGem(g, x, y, r, color) {
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    pts.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 1.15 });
  }
  g.fillStyle(0x000000, 0.35);
  g.fillCircle(x + 1.5, y + 2, r * 1.05);
  g.fillStyle(color, 1);
  g.fillPoints(pts, true);
  g.fillStyle(0xffffff, 0.28);
  g.fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, x, y);
  g.fillTriangle(pts[5].x, pts[5].y, pts[0].x, pts[0].y, x, y);
  g.fillStyle(0x000000, 0.22);
  g.fillTriangle(pts[2].x, pts[2].y, pts[3].x, pts[3].y, x, y);
  g.fillTriangle(pts[3].x, pts[3].y, pts[4].x, pts[4].y, x, y);
  g.lineStyle(1.5, 0xffffff, 0.6);
  g.strokePoints(pts, true);
  g.fillStyle(0xffffff, 0.9);
  g.fillCircle(x - r * 0.35, y - r * 0.45, Math.max(1.5, r * 0.18));
}

// 1.6: the gold is now a small helium core: a clear pale-gold bubble with
// one faceted stone inside.
function drawCore(g, cx, cy, r, stone) {
  g.fillStyle(0xfff4c2, 0.28);
  g.fillCircle(cx, cy, r);
  g.lineStyle(2, 0xf0cc5a, 0.95);
  g.strokeCircle(cx, cy, r);
  drawGem(g, cx, cy + 1, r * 0.55, stone);
  g.fillStyle(0xffffff, 0.75);
  g.fillEllipse(cx - r * 0.45, cy - r * 0.45, r * 0.22, r * 0.42);
  g.fillStyle(0xd4a72c, 1);
  g.fillRect(cx - 3, cy + r - 1, 6, 5);
}

// Next layer inside each air balloon (drawn faintly through the skin).
const INSIDE = { red: 'yellow', yellow: 'green', green: 'gold' };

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

function ensureTexture(scene, color = 'green', stone = 0) {
  const isGold = color === 'gold';
  const key = isGold ? `balloon-gold-core-${stone}` : `balloon-${color}`;
  if (scene.textures.exists(key)) return key;
  const pal = BALLOON_PALETTE[color] || BALLOON_PALETTE.green;
  const r = radiusFor(color);
  const size = r * 2 + 8;
  const g = scene.make.graphics({ add: false });
  const cx = size / 2;
  const cy = r + 2;
  if (isGold) {
    drawCore(g, cx, cy, r, STONE_COLORS[stone % STONE_COLORS.length]);
  } else {
    g.fillStyle(pal.fill, 1);
    g.fillCircle(cx, cy, r);
    // 1.6 nest: the smaller balloon inside shows faintly through the skin.
    const inner = INSIDE[color];
    if (inner) {
      const ir = radiusFor(inner) * 0.8;
      const ipal = BALLOON_PALETTE[inner];
      g.fillStyle(ipal.fill, 0.38);
      g.fillCircle(cx + r * 0.06, cy + r * 0.12, ir);
      g.lineStyle(1.5, ipal.knot, 0.35);
      g.strokeCircle(cx + r * 0.06, cy + r * 0.12, ir);
    }
    g.fillStyle(pal.highlight, 0.85);
    g.fillCircle(cx - r * 0.28, cy - r * 0.28, r * 0.28);
    g.fillStyle(pal.knot, 1);
    g.fillTriangle(cx, cy + r - 2, cx - 6, cy + r + 8, cx + 6, cy + r + 8);
  }
  g.generateTexture(key, size, size);
  g.destroy();
  return key;
}

export function applyBalloonColor(sprite, color, stone) {
  const c = BALLOON_PALETTE[color] ? color : 'green';
  const st = c === 'gold' ? Number(stone ?? sprite.getData('stone')) || 0 : null;
  const key = ensureTexture(sprite.scene, c, st || 0);
  sprite.setTexture(key);
  sprite.setData('color', c);
  sprite.setData('stone', st);
  const r = radiusFor(c);
  sprite.setData('r', r);
  if (sprite.body) sprite.body.setCircle(r, sprite.width / 2 - r, sprite.height / 2 - r - 2);
  return c;
}

export function createBalloon(scene, x, y, color = 'green') {
  const sprite = scene.physics.add.sprite(x, y, ensureTexture(scene, color));
  sprite.setDepth(5);
  applyBalloonColor(sprite, color);
  applyArcadeBody(sprite);
  return sprite;
}

export function resetBalloon(sprite, x, y, color) {
  if (color) applyBalloonColor(sprite, color);
  sprite.setPosition(x, y);
  sprite.body.reset(x, y);
  sprite.body.setVelocity(0, 0);
  sprite.setActive(true).setVisible(true);
}

export function balloonHitsFloor(sprite, floorY) {
  return sprite.active && sprite.y + radiusOf(sprite) >= floorY;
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
