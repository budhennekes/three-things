/**
 * Whisper-quiet acoustic tactile feedback using Web Audio API.
 * Zero external audio files, zero latency, completely optional.
 */
let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** Play a single soft harmonic note (warm sine + faint octave shimmer) */
function playSoftNote(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  peakGain: number,
  duration: number
): void {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startAt);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(peakGain, startAt + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  overGain.gain.setValueAtTime(0.0001, startAt);
  overGain.gain.linearRampToValueAtTime(peakGain * 0.14, startAt + 0.012);
  overGain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration * 0.55);

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startAt);
  overtone.start(startAt);
  osc.stop(startAt + duration + 0.04);
  overtone.stop(startAt + duration + 0.04);
}

/** Soft, warm tactile marimba-like click when checking off one priority */
export function playCheckTone(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  } catch {
    // Ignore audio context restrictions
  }
}

/** Warm, restrained three-note coastal resolve when all three finish */
export function playAllThreeResolve(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33]; // G4 · B4 · D5
    notes.forEach((freq, i) => {
      playSoftNote(ctx, freq, now + i * 0.075, 0.045, 0.58);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Gentle first-arrival breath: three warm ascending tones matching the three brand bars
 * (ochre, sage, horizon blue). Silently skips if browser autoplay blocks before gesture.
 */
export function playWelcomeChord(enabled: boolean): boolean {
  if (!enabled) return false;
  const ctx = getAudioContext();
  if (!ctx || ctx.state === 'suspended') return false;
  try {
    const now = ctx.currentTime + 0.03;
    const notes = [293.66, 369.99, 440.0, 587.33]; // D4 · F#4 · A4 · D5 (warm sunlit D major)
    notes.forEach((freq, i) => {
      playSoftNote(ctx, freq, now + i * 0.095, i === 3 ? 0.028 : 0.034, 0.95);
    });
    return true;
  } catch {
    return false;
  }
}

/** Musical wooden/kalimba note for each starter backdrop swatch (index 0..3) */
export function playSceneSwatchTone(enabled: boolean, index: number): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const scale = [329.63, 392.0, 440.0, 523.25]; // E4 · G4 · A4 · C5 (calm pentatonic)
    const freq = scale[Math.abs(index) % scale.length];
    playSoftNote(ctx, freq, ctx.currentTime, 0.042, 0.32);
  } catch {
    // Ignore audio context restrictions
  }
}

/** Soft two-note upward glide when moving between onboarding steps */
export function playStepAdvanceTone(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    playSoftNote(ctx, 440.0, now, 0.03, 0.24);
    playSoftNote(ctx, 554.37, now + 0.065, 0.034, 0.34);
  } catch {
    // Ignore audio context restrictions
  }
}

/** Warm sunlit completion bloom when entering the workspace after onboarding */
export function playLaunchBloom(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const chord = [392.0, 493.88, 587.33, 783.99]; // G4 · B4 · D5 · G5
    chord.forEach((freq, i) => {
      playSoftNote(ctx, freq, now + i * 0.068, i === 3 ? 0.026 : 0.038, 0.85);
    });
  } catch {
    // Ignore audio context restrictions
  }
}
