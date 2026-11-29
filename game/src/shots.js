// The screenshot scenes behind ?shot=start|play|end. Each one sets the real world to a
// fixed state, so the frame is what the game really looks like at that moment and the
// same seed always gives the same frame. No autopilot, no faking: the states are the
// states a player reaches.
//   start: the title screen, dusk, rings scrambled, nothing settled.
//   play:  mid-session, one ring settled, the night a third dimmed.
//   end:   the breathing cue, all three rings settled, deep night, mid-breath.
import { BEAM_ANGLE } from './config.js';
import { SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'play') {
    // Settle the outer ring, leave the middle ring a breath from its beam and the
    // inner ring scrambled: a session a third of the way to sleep.
    const outer = state.rings[0];
    outer.angle = BEAM_ANGLE - outer.gap;
    outer.locked = true;
    const middle = state.rings[1];
    middle.angle = BEAM_ANGLE - middle.gap + 0.35;
    state.locked = 1;
    state.dim = 1 / 3;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // Every ring settled, the breathing cue halfway through its first slow breath in.
    for (const ring of state.rings) {
      ring.angle = BEAM_ANGLE - ring.gap;
      ring.locked = true;
    }
    state.locked = 3;
    state.dim = 1;
    state.breathing = true;
    state.breath = { phase: 'in', t: 2, cycles: 0 };
    return { screen: SCREEN_BREATHE };
  }
  return { screen: SCREEN_TITLE };
}
