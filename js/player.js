import { COLORS, WIDTH, player as P } from './config.js';

// Stick figure drawn with shapes. Stays under the balloon and
// flashes a reach-up pose when a tap scores a hit.

export function createPlayer(scene) {
  const root = scene.add.container(WIDTH / 2, P.groundY);
  root.setDepth(6);

  const ink = COLORS.fg;
  const g = scene.add.graphics();
  root.add(g);

  const state = {
    root,
    pose: 0, // 0 idle, 1 hitting
    hop: 0,
    until: 0,
  };

  function draw() {
    g.clear();
    const reach = state.pose;
    const hop = state.hop;
    g.lineStyle(3, ink, 1);
    // legs
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(-16, 0);
    g.moveTo(0, -2);
    g.lineTo(16, 0);
    g.strokePath();
    // body
    const hip = -2;
    const shoulder = -58 - hop;
    g.beginPath();
    g.moveTo(0, hip);
    g.lineTo(0, shoulder);
    g.strokePath();
    // arms: idle slightly out; hit = both reaching up
    g.beginPath();
    if (reach) {
      g.moveTo(0, shoulder + 8);
      g.lineTo(-18, shoulder - 36);
      g.moveTo(0, shoulder + 8);
      g.lineTo(18, shoulder - 36);
    } else {
      g.moveTo(0, shoulder + 8);
      g.lineTo(-22, shoulder + 28);
      g.moveTo(0, shoulder + 8);
      g.lineTo(22, shoulder + 28);
    }
    g.strokePath();
    // head
    const headR = 11;
    const headY = shoulder - headR - 2;
    g.lineStyle(3, ink, 1);
    g.strokeCircle(0, headY, headR);
  }

  draw();

  return {
    root,
    follow(targetX, lerp) {
      const x = root.x + (targetX - root.x) * lerp;
      const min = 28;
      const max = WIDTH - 28;
      root.x = Math.max(min, Math.min(max, x));
    },
    playHit(now) {
      state.pose = 1;
      state.hop = 8;
      state.until = now + 280;
      draw();
    },
    update(now) {
      if (state.pose && now >= state.until) {
        state.pose = 0;
        state.hop = 0;
        draw();
      }
    },
  };
}
