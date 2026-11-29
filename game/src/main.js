// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, the hum follows the dimming, and the renderer paints what is there. The game
// moves between four screens: title, play, breathing and done. A session is one slow
// puzzle, and it ends on the breathing cue; there is no score, no timer and no fail.
// ?seed=N fixes the stars and the scrambled rings. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_COMPLETE, EVENT_LOCK } from './world.js';
import { ACTION_CONFIRM, ACTION_CYCLE, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATHE, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world.state.rings);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    audio.ensure();
    audio.setDim(0);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Turn the rings until each gap meets the moonbeam.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (actions & ACTION_CYCLE) input.selectNext();
    if (actions & ACTION_CONFIRM) {
      audio.ensure();
      if (screen === SCREEN_TITLE || screen === SCREEN_DONE) startGame();
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, null);
      return;
    }
    if (screen !== SCREEN_PLAY) {
      world.step(STEP, null);
      if (world.state.done && screen === SCREEN_BREATHE) {
        screen = SCREEN_DONE;
        announce('Sleep well.');
      }
      return;
    }
    const events = world.step(STEP, input.turn());
    if (events & EVENT_LOCK) {
      audio.chime();
      audio.setDim(world.state.dim);
      announce(world.state.locked === 1 ? 'One ring rests.' : world.state.locked === 2 ? 'Two rings rest.' : 'All three rings rest.');
    }
    if (events & EVENT_COMPLETE) {
      screen = SCREEN_BREATHE;
      announce('Breathe in. Breathe out.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(world.state, screen, input.getSelected());
  }

  // Leaving the tab quiets the hum rather than letting it play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.suspend();
    else audio.resume();
  });
  // The first gesture wakes the sound; a browser will not play before one.
  window.addEventListener('pointerdown', () => audio.ensure(), { once: true });
  window.addEventListener('keydown', () => audio.ensure(), { once: true });

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
