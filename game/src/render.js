// Everything the player sees: the night sky, the moon, the moonbeam, the three rings
// and the words. The sky dims from dusk to deep night as rings settle; a settled ring
// glows warm gold. No number is ever a score: the only text is a gentle instruction,
// a quiet count of resting rings, and the breathing cue.

import { BEAM_ANGLE, BREATH, FIELD, FONT, FONT_UI, MOON, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_DONE = 'done';

/** Blend two hex colours by `t` (0 gives `a`, 1 gives `b`). */
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => Number.parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => Number.parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const CX = FIELD.width / 2;
  const CY = FIELD.height / 2;

  function fit() {
    const scale = Math.min(canvas.clientWidth / FIELD.width, canvas.clientHeight / FIELD.height);
    const width = Math.floor(FIELD.width * scale);
    const height = Math.floor(FIELD.height * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function drawSky(dim) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, mix(PALETTE.skyDuskTop, PALETTE.skyNightTop, dim));
    gradient.addColorStop(1, mix(PALETTE.skyDuskBottom, PALETTE.skyNightBottom, dim));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawStars(state) {
    for (const star of state.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(state.time * star.speed + star.phase);
      ctx.globalAlpha = 0.25 + 0.55 * twinkle * (0.5 + state.dim * 0.5);
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(dim) {
    const halo = ctx.createRadialGradient(CX, CY, MOON.radius * 0.4, CX, CY, MOON.halo);
    halo.addColorStop(0, `rgba(244, 234, 210, ${0.34 - dim * 0.2})`);
    halo.addColorStop(1, 'rgba(244, 234, 210, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(CX, CY, MOON.halo, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moon;
    ctx.globalAlpha = 0.92 - dim * 0.25;
    ctx.beginPath();
    ctx.arc(CX, CY, MOON.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // The moon's quiet face: two soft craters.
    ctx.fillStyle = 'rgba(190, 175, 140, 0.5)';
    ctx.beginPath();
    ctx.arc(CX - 18, CY - 10, 9, 0, Math.PI * 2);
    ctx.arc(CX + 14, CY + 16, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBeam(dim) {
    ctx.save();
    ctx.globalAlpha = 0.16 + dim * 0.1;
    const beam = ctx.createLinearGradient(CX, 0, CX, CY - MOON.radius);
    beam.addColorStop(0, 'rgba(244, 234, 210, 0.55)');
    beam.addColorStop(1, 'rgba(244, 234, 210, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(CX - 7, 0);
    ctx.lineTo(CX + 7, 0);
    ctx.lineTo(CX + 26, CY - MOON.radius - 6);
    ctx.lineTo(CX - 26, CY - MOON.radius - 6);
    ctx.closePath();
    ctx.fill();
    // The marker the gaps must meet: a small bright star at the beam's foot.
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = PALETTE.beam;
    ctx.beginPath();
    ctx.arc(CX, CY - MOON.radius - 14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRings(state, selected) {
    for (let index = 0; index < state.rings.length; index += 1) {
      const ring = state.rings[index];
      const gapAt = ring.angle + ring.gap;
      ctx.save();
      ctx.lineWidth = ring.width;
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = ring.locked ? 0.95 : 0.55;
      if (ring.locked) {
        ctx.shadowColor = PALETTE.ringGlow;
        ctx.shadowBlur = 22;
      } else if (index === selected) {
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 10;
      }
      // The band, drawn as an arc with the gap left open.
      ctx.beginPath();
      ctx.arc(CX, CY, ring.radius, gapAt + 0.28, gapAt + Math.PI * 2 - 0.28);
      ctx.stroke();
      ctx.restore();
      // Small stars riding on the band, so the turn is visible.
      ctx.save();
      ctx.fillStyle = ring.locked ? PALETTE.ringGlow : ring.color;
      ctx.globalAlpha = ring.locked ? 0.95 : 0.7;
      for (let dot = 0; dot < 5; dot += 1) {
        const a = ring.angle + (dot * Math.PI * 2) / 5 + 0.6;
        ctx.beginPath();
        ctx.arc(CX + Math.cos(a) * ring.radius, CY + Math.sin(a) * ring.radius, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawText(text, x, y, size, font, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.font = `${size}px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawTitle(state) {
    drawText('Lullock', CX, 118, 64, FONT, PALETTE.text, 0.95);
    drawText('a bedtime puzzle', CX, 162, 22, FONT_UI, PALETTE.muted, 0.9);
    drawText('Turn each ring until its gap meets the moonbeam.', CX, 640, 20, FONT_UI, PALETTE.text, 0.85);
    drawText('Drag a ring, or use the arrow keys. Press Space to begin.', CX, 672, 17, FONT_UI, PALETTE.muted, 0.8);
  }

  function drawPlay(state) {
    const resting = state.locked === 0
      ? 'The rings are still turning.'
      : state.locked === 1
        ? 'One ring rests.'
        : 'Two rings rest. One more, gently.';
    drawText(resting, CX, 56, 22, FONT, PALETTE.text, 0.85);
    drawText('Drag a ring to turn it · arrow keys nudge · 1, 2, 3 choose a ring', CX, 692, 15, FONT_UI, PALETTE.muted, 0.7);
  }

  function drawBreathe(state) {
    const breath = state.breath;
    const span = breath.phase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
    const progress = Math.min(1, breath.t / span);
    // The circle grows as the breath comes in and shrinks as it leaves.
    const radius = breath.phase === 'in'
      ? 46 + 74 * (1 - Math.cos(progress * Math.PI)) / 2
      : 120 - 74 * (1 - Math.cos(progress * Math.PI)) / 2;
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = PALETTE.moon;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CX, CY, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(CX, CY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawText(breath.phase === 'in' ? 'Breathe in' : 'Breathe out', CX, CY, 30, FONT, PALETTE.text, 0.95);
    drawText(`Breath ${Math.min(breath.cycles + 1, BREATH.cycles)} of ${BREATH.cycles}`, CX, CY + 150, 17, FONT_UI, PALETTE.muted, 0.85);
  }

  function drawDone() {
    drawText('Sleep well.', CX, 330, 44, FONT, PALETTE.text, 0.95);
    drawText('Press Space to begin again.', CX, 392, 18, FONT_UI, PALETTE.muted, 0.85);
  }

  function draw(state, screen, selected) {
    fit();
    const dim = state.dim;
    drawSky(dim);
    drawStars(state);
    drawBeam(dim);
    drawMoon(dim);
    drawRings(state, selected);
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_PLAY) drawPlay(state);
    else if (screen === SCREEN_BREATHE) drawBreathe(state);
    else if (screen === SCREEN_DONE) drawDone();
  }

  return { draw };
}
