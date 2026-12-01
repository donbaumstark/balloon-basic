// Soft pop per hit, generated with WebAudio (no asset file).
let ctx = null;
export let popCount = 0;

export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { /* no audio */ }
}

// Short two-note chime for a gem pickup.
export let chimeCount = 0;
export function playChime() {
  chimeCount += 1;
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  [[880, 0], [1320, 0.07]].forEach(([f, d]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t + d);
    gain.gain.setValueAtTime(0.0001, t + d);
    gain.gain.exponentialRampToValueAtTime(0.12, t + d + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t + d);
    osc.stop(t + d + 0.18);
  });
}

export function playPop() {
  popCount += 1;
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(620, t);
  osc.frequency.exponentialRampToValueAtTime(240, t + 0.09);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.18, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.14);
}
