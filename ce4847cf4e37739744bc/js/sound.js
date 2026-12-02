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
  osc.type = 'sine'; // 5.7.5: softer and longer (was 620 -> 240 Hz over 0.09 s, peak 0.18, gone in 0.12 s)
  osc.frequency.setValueAtTime(500, t);
  osc.frequency.exponentialRampToValueAtTime(260, t + 0.16);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.10, t + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.26);
}

// 5.7.6: a quiet clink when a balloon bumps something hanging in the boards 1-4 room (never a pop).
export let clinkCount = 0;
export function playClink() {
  clinkCount += 1;
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  [[1760, 0.035], [2640, 0.018]].forEach(([f, peak]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  });
}
