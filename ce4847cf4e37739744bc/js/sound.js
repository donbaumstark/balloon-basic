import { AIRPODS } from './config.js?v=20261201v5cjk';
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

// 5.8.8 the Dean skin: a wet splat when a turd lands and a squelch when he steps in one. WebAudio only (filtered noise plus a falling sine), no files.
const noiseBuf = (secs) => { const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i += 1) d[i] = Math.random() * 2 - 1; return b; };
export let splatCount = 0;
export function playSplat() {
  splatCount += 1;
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const nz = ctx.createBufferSource(); nz.buffer = noiseBuf(0.22);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(2200, t); bp.frequency.exponentialRampToValueAtTime(420, t + 0.16);
  const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.22, t + 0.012); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  nz.connect(bp).connect(ng).connect(ctx.destination); nz.start(t); nz.stop(t + 0.22);
  const osc = ctx.createOscillator(), og = ctx.createGain(); osc.type = 'sine'; osc.frequency.setValueAtTime(230, t); osc.frequency.exponentialRampToValueAtTime(70, t + 0.14);
  og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.16, t + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  osc.connect(og).connect(ctx.destination); osc.start(t); osc.stop(t + 0.2);
}
export let squelchCount = 0;
export function playSquelch() {
  squelchCount += 1;
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const nz = ctx.createBufferSource(); nz.buffer = noiseBuf(0.3);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(260, t + 0.26);
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 22; lg.gain.value = 180; lfo.connect(lg).connect(bp.frequency);
  const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.2, t + 0.03); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  nz.connect(bp).connect(ng).connect(ctx.destination); nz.start(t); nz.stop(t + 0.3); lfo.start(t); lfo.stop(t + 0.3);
  const osc = ctx.createOscillator(), og = ctx.createGain(); osc.type = 'triangle'; osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(55, t + 0.24);
  og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.12, t + 0.03); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
  osc.connect(og).connect(ctx.destination); osc.start(t); osc.stop(t + 0.28);
}

// 5.9.2: a quiet tick when a reveal power-up is caught (not the balloon pop).
export let tickCount = 0;
export function playTick() {
  tickCount += 1;
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1480, t);
  osc.frequency.exponentialRampToValueAtTime(1100, t + 0.06);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.045, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.1);
}


// 5.9.3: two generated My Day loops (no files, no Spotify). A fast stressful Tetris-like line, or a calm one once AirPods are on.
export let musicMode = null;
export let musicStarts = 0;
let musicGen = 0, musicTimeout = null, musicNodes = [];

export function stopDayMusic() {
  musicGen += 1;
  if (musicTimeout) { clearTimeout(musicTimeout); musicTimeout = null; }
  for (const n of musicNodes) { try { n.stop(); } catch (e) { /* already stopped */ } try { n.disconnect(); } catch (e2) { /* gone */ } }
  musicNodes = [];
  musicMode = null;
}

export function startDayMusic(mode) {
  const P = AIRPODS && AIRPODS.music, preset = P && P[mode];
  if (!P || P.on === false || !preset) { stopDayMusic(); return; }
  if (musicMode === mode) return;
  stopDayMusic();
  unlockAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* autoplay block */ } }
  if (ctx.state === 'suspended') return;
  const gen = musicGen, notes = preset.notes || [], beat = 60 / Math.max(40, preset.bpm || 80);
  musicMode = mode;
  musicStarts += 1;
  let i = 0, t0 = ctx.currentTime + 0.03;
  const play = () => {
    if (gen !== musicGen || musicMode !== mode || !ctx) return;
    if (ctx.currentTime > t0 + 0.25) t0 = ctx.currentTime + 0.02;
    const note = notes.length ? notes[i % notes.length] : [0, 1];
    const f = note[0], len = Math.max(0.12, (note[1] || 1) * beat);
    if (f > 0) {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = preset.wave || 'sine';
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, preset.gain || 0.04), t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + len * 0.92);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0); osc.stop(t0 + len);
      musicNodes.push(osc, gain);
      if (musicNodes.length > 24) musicNodes.splice(0, 8);
    }
    i += 1; t0 += len;
    const wait = Math.max(10, (t0 - ctx.currentTime) * 1000 - 25);
    musicTimeout = setTimeout(play, wait);
  };
  play();
}
