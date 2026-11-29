// Lullock tuning: every number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. A session is one slow puzzle: three rings turn until
// each one's gap meets the moonbeam, the night dims as they settle, and the session
// closes on a short breathing cue. No score, no timer, no fail state, no fast action.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The moonbeam's angle: straight up (12 o'clock). A ring locks when its gap meets it. */
export const BEAM_ANGLE = -Math.PI / 2;

/** How close a gap must be to the beam to settle, in radians. */
export const LOCK_TOLERANCE = 0.07;

/** The fastest a ring may turn, in radians per second: the turn stays slow and gentle. */
export const MAX_TURN_SPEED = 1.1;

/** How much a single arrow-key press nudges the selected ring, in radians. */
export const KEY_NUDGE = 0.022;

/** The three rings, outer to inner. Each has a radius, a band width, a colour, and the
 *  angle of its gap measured from the ring's own zero. The gaps start scrambled. */
export const RINGS = [
  { radius: 252, width: 30, color: '#8fb4d9', gap: 0.55, startAngle: 2.1 },
  { radius: 182, width: 26, color: '#b7a6e0', gap: 0.5, startAngle: -1.4 },
  { radius: 116, width: 22, color: '#e8c98a', gap: 0.45, startAngle: 0.9 },
];

/** The moon at the centre: its radius and the halo around it. */
export const MOON = { radius: 58, halo: 150 };

/** The breathing cue: seconds to breathe in, seconds to breathe out, and how many breaths. */
export const BREATH = { inSeconds: 4, outSeconds: 6, cycles: 3 };

/** The hum's volume at the start of a session and how much of it is left when the night is deepest. */
export const HUM = { start: 0.085, end: 0.012 };

export const PALETTE = {
  // Dusk, the sky a session opens under, and deep night, where it ends.
  skyDuskTop: '#2c3358',
  skyDuskBottom: '#4a4468',
  skyNightTop: '#070a18',
  skyNightBottom: '#10142a',
  moon: '#f4ead2',
  moonHalo: '#f4ead2',
  beam: '#f4ead2',
  ringGlow: '#ffd98a',
  text: '#e9e4d8',
  muted: '#9a94a8',
  star: '#dfe6ff',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
