// The puzzle's state and its rules. Three rings turn around the moon; each ring has a
// gap, and when the gap meets the moonbeam the ring settles and locks. Locking a ring
// dims the night a little further and quiets the hum. When the third ring settles,
// the session moves to its breathing cue. There is no score, no timer and no way to
// fail: a ring simply waits until it is turned into place.

import { BEAM_ANGLE, BREATH, LOCK_TOLERANCE, MAX_TURN_SPEED, RINGS } from './config.js';

/** A ring settled onto the beam. */
export const EVENT_LOCK = 1;
/** The last ring settled: the breathing cue begins. */
export const EVENT_COMPLETE = 2;

/** How many stars the night holds, and how far from the centre they may sit. */
const STAR_COUNT = 90;

/** Wrap an angle to (-PI, PI]. */
function wrap(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle <= -Math.PI) angle += Math.PI * 2;
  return angle;
}

/** A ring's gap angle in the world, from its own turn plus its built-in offset. */
function gapAngle(ring) {
  return wrap(ring.angle + ring.gap);
}

export function createWorld(random) {
  const state = {
    rings: [],
    stars: [],
    locked: 0,
    // 0 at dusk, 1 at deep night: locked / 3.
    dim: 0,
    // Seconds since the session began (drives the stars' slow twinkle).
    time: 0,
    // The breathing cue's progress, once it begins: 'in' or 'out', seconds into it, cycles done.
    breath: { phase: 'in', t: 0, cycles: 0 },
    // Whether the session has reached its breathing cue.
    breathing: false,
    // Whether the session is over (after the last breath).
    done: false,
  };

  function reset() {
    state.rings = RINGS.map((spec) => ({
      radius: spec.radius,
      width: spec.width,
      color: spec.color,
      gap: spec.gap,
      angle: spec.startAngle,
      locked: false,
    }));
    state.stars = [];
    for (let index = 0; index < STAR_COUNT; index += 1) {
      const angle = random() * Math.PI * 2;
      const distance = 320 + random() * 560;
      state.stars.push({
        x: 640 + Math.cos(angle) * distance,
        y: 360 + Math.sin(angle) * distance * 0.62,
        size: 0.6 + random() * 1.6,
        phase: random() * Math.PI * 2,
        speed: 0.3 + random() * 0.7,
      });
    }
    state.locked = 0;
    state.dim = 0;
    state.time = 0;
    state.breath = { phase: 'in', t: 0, cycles: 0 };
    state.breathing = false;
    state.done = false;
  }

  /** Turn a ring toward `target` (an absolute angle), never faster than the gentle cap. */
  function turnToward(ring, target, dt) {
    const delta = wrap(target - ring.angle);
    const maxStep = MAX_TURN_SPEED * dt;
    ring.angle = wrap(ring.angle + Math.max(-maxStep, Math.min(maxStep, delta)));
  }

  /** Try to settle a ring: within tolerance of the beam it snaps home and locks. */
  function tryLock(ring) {
    if (ring.locked) return false;
    if (Math.abs(wrap(gapAngle(ring) - BEAM_ANGLE)) > LOCK_TOLERANCE) return false;
    ring.angle = wrap(BEAM_ANGLE - ring.gap);
    ring.locked = true;
    state.locked += 1;
    state.dim = state.locked / state.rings.length;
    return true;
  }

  /**
   * Advance the world one fixed step. `turn` is { ring, target } while the player drags
   * a ring, or { ring, nudge } for an arrow-key nudge; otherwise null. Returns events.
   */
  function step(dt, turn) {
    state.time += dt;
    if (state.done) return 0;
    if (state.breathing) {
      const breath = state.breath;
      breath.t += dt;
      const span = breath.phase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
      if (breath.t >= span) {
        breath.t = 0;
        if (breath.phase === 'in') breath.phase = 'out';
        else {
          breath.phase = 'in';
          breath.cycles += 1;
          if (breath.cycles >= BREATH.cycles) state.done = true;
        }
      }
      return 0;
    }
    let events = 0;
    if (turn !== null) {
      const ring = state.rings[turn.ring];
      if (ring !== undefined && !ring.locked) {
        if (turn.target !== undefined) turnToward(ring, turn.target, dt);
        else if (turn.nudge !== undefined) ring.angle = wrap(ring.angle + turn.nudge);
        if (tryLock(ring)) {
          events |= EVENT_LOCK;
          if (state.locked === state.rings.length) {
            state.breathing = true;
            events |= EVENT_COMPLETE;
          }
        }
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, gapAngle };
}
