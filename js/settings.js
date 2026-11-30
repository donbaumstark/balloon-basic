// Public game settings: NO menu, NO stored values. Physics, tap and run
// values come from the public difficulty preset (Easy / Normal / Hard in
// difficulty.js); the chain-mode play values are fixed at the admin
// defaults (arm speed, hit strength, intensity at mid; fatigue off).
// The admin build has its own settings.js with sliders; none of that is here.

import { physics as P } from './config.js?v=20261130p';
import { getPreset } from './difficulty.js?v=20261130p';

const PLAY = {
  greenSpeed: P.gravityY,
  yellowSpeed: 250,
  redSpeed: 350,
  armSpeed: 5,
  hitStrength: 5,
  intensity: 5,
  fatigue: 0,
};

export function getSettings() {
  const p = getPreset();
  return {
    ...PLAY,
    balloons: 1,
    gravityY: p.gravityY,
    drag: p.drag,
    bounce: p.bounce,
    maxVelocityY: p.maxVelocityY,
    speedY: p.speedY,
    sideMax: p.sideMax,
    radius: p.radius,
    cooldownMs: p.cooldownMs,
    runSpeed: p.runSpeed,
  };
}

export function scaleFromCenter(ui, low, mid, high) {
  const u = Math.max(0, Math.min(10, Number(ui)));
  if (u <= 5) return low + (u / 5) * (mid - low);
  return mid + ((u - 5) / 5) * (high - mid);
}

export function colorPlan() {
  return ['red'];
}

// Same formula as admin: each color's own fall rate, scaled by the
// preset's gravity relative to Normal (so Easy falls slower, Hard faster).
export function colorPhysics(color) {
  const s = getSettings();
  const key = color === 'yellow' ? 'yellowSpeed' : color === 'red' ? 'redSpeed' : 'greenSpeed';
  const gRef = P.gravityY;
  const master = (Number(s.gravityY) || gRef) / gRef;
  const intense = scaleFromCenter(s.intensity, 0.5, 1, 1.5);
  const gravityY = Number(s[key]) * master * intense;
  const maxVelocityY = (Number(s.maxVelocityY) || P.maxVelocityY) * (gravityY / gRef);
  return { gravityY, maxVelocityY, color: color || 'green' };
}

export function getPlayTuning() {
  const s = getSettings();
  const armUi = Number(s.armSpeed);
  const hitUi = Number(s.hitStrength);
  const strength = scaleFromCenter(hitUi, 0.25, 1, 1.75);
  const coolMult = scaleFromCenter(armUi, 2, 1, 0.5);
  return {
    swingMs: scaleFromCenter(armUi, 280, 140, 70),
    holdMs: scaleFromCenter(armUi, 700, 350, 100),
    cooldownMs: (Number(s.cooldownMs) || 0) * coolMult,
    speedY: (Number(s.speedY) || 0) * strength,
    sideMax: (Number(s.sideMax) || 0) * strength,
    intensity: Number(s.intensity),
    intensityMult: scaleFromCenter(s.intensity, 0.5, 1, 1.5),
    armSpeed: armUi,
    hitStrength: hitUi,
    fatigue: Number(s.fatigue) || 0,
  };
}

export function maxVelocityXFor(maxVelocityY) {
  return Math.round(P.maxVelocityX * (maxVelocityY / P.maxVelocityY));
}
