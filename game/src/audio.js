// The sound of the night, made as it plays: no audio files, no network. A soft hum
// of two low tones swells almost inaudibly, and it quiets a little each time a ring
// settles. A settled ring answers with one quiet chime. Everything is created on the
// first gesture, because a browser will not play sound before one.

import { HUM } from './config.js';

/** The hum's two tones, low and warm. */
const TONES = [110, 164.81];

export function createAudio() {
  let context = null;
  let gain = null;
  let level = HUM.start;
  let muted = false;

  /** Build the audio graph on the first gesture; a no-op afterwards. */
  function ensure() {
    if (context !== null) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (AudioContextClass === undefined) return;
      context = new AudioContextClass();
      gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      for (const frequency of TONES) {
        const tone = context.createOscillator();
        tone.type = 'sine';
        tone.frequency.value = frequency;
        tone.connect(gain);
        tone.start();
      }
      // A slow swell, so the hum breathes instead of sitting flat.
      const swell = context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 0.07;
      const swellGain = context.createGain();
      swellGain.gain.value = 0.25;
      swell.connect(swellGain);
      swellGain.connect(gain.gain);
      swell.start();
      setLevel(level);
    } catch {
      context = null;
      gain = null;
    }
  }

  /** Ease the hum toward a volume (0 to 1). */
  function setLevel(value) {
    level = value;
    if (context === null || gain === null) return;
    const target = muted ? 0 : value;
    gain.gain.setTargetAtTime(target, context.currentTime, 0.8);
  }

  /** Quieten the hum as the night deepens: `dim` runs 0 at dusk to 1 at deep night. */
  function setDim(dim) {
    setLevel(HUM.start + (HUM.end - HUM.start) * dim);
  }

  /** One quiet chime, a high tone that fades away. */
  function chime() {
    if (context === null || muted) return;
    try {
      const tone = context.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = 880;
      const toneGain = context.createGain();
      toneGain.gain.setValueAtTime(0.12, context.currentTime);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.8);
      tone.connect(toneGain);
      toneGain.connect(context.destination);
      tone.start();
      tone.stop(context.currentTime + 2);
    } catch {
      // Sound is a kindness, never a requirement: silence is fine.
    }
  }

  function toggleMute() {
    muted = !muted;
    setLevel(level);
    return muted;
  }

  function suspend() {
    if (context !== null && context.state === 'running') context.suspend().catch(() => {});
  }

  function resume() {
    if (context !== null && context.state === 'suspended') context.resume().catch(() => {});
  }

  return { ensure, setDim, chime, toggleMute, suspend, resume };
}
