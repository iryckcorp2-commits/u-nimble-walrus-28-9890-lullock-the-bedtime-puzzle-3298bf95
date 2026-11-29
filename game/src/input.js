// Keyboard and pointer input. A ring is chosen by clicking it (or with 1, 2, 3, or
// Tab), turned by dragging it or by the arrow keys, and the session is begun and
// begun again with Space. Every action is a calm one: nothing here is fast.

import { FIELD, KEY_NUDGE } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_CYCLE = 4;

/** Which ring a point on the canvas falls on, or -1 when it falls on none. */
function ringAt(x, y, rings) {
  const cx = FIELD.width / 2;
  const cy = FIELD.height / 2;
  const distance = Math.hypot(x - cx, y - cy);
  let best = -1;
  let bestGap = Infinity;
  for (let index = 0; index < rings.length; index += 1) {
    const ring = rings[index];
    const gap = Math.abs(distance - ring.radius);
    if (gap <= ring.width && gap < bestGap) {
      best = index;
      bestGap = gap;
    }
  }
  return best;
}

export function createInput(canvas, rings) {
  let selected = 0;
  let dragging = false;
  let dragAngle = 0;
  let actions = 0;
  const held = new Set();

  /** The canvas point under a pointer event, in logical coordinates. */
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  /** The angle of a canvas point around the centre. */
  function angleOf(p) {
    return Math.atan2(p.y - FIELD.height / 2, p.x - FIELD.width / 2);
  }

  function onPointerDown(event) {
    const p = point(event);
    const hit = ringAt(p.x, p.y, rings);
    if (hit >= 0) {
      selected = hit;
      dragging = true;
      dragAngle = angleOf(p);
      canvas.setPointerCapture(event.pointerId);
    }
  }

  function onPointerMove(event) {
    if (!dragging) return;
    dragAngle = angleOf(point(event));
  }

  function onPointerUp() {
    dragging = false;
  }

  function onKeyDown(event) {
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    } else if (event.key === 'Tab') {
      actions |= ACTION_CYCLE;
      event.preventDefault();
    } else if (event.key === '1' || event.key === '2' || event.key === '3') {
      selected = Number(event.key) - 1;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      held.add(event.key);
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    held.delete(event.key);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  /** The turn the player is asking for this frame, or null: drag, then arrow keys. */
  function turn() {
    if (dragging) return { ring: selected, target: dragAngle };
    if (held.has('ArrowLeft')) return { ring: selected, nudge: -KEY_NUDGE };
    if (held.has('ArrowRight')) return { ring: selected, nudge: KEY_NUDGE };
    return null;
  }

  /** The one-shot actions since the last call, then cleared. */
  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function selectNext() {
    selected = (selected + 1) % rings.length;
  }

  function getSelected() {
    return selected;
  }

  return { turn, takeActions, selectNext, getSelected };
}
