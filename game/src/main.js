// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between five screens: title, play,
// paused, caught and escaped.
//
// ?seed=N fixes the run. ?shot=start|play|dodge|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.GOBBLE_READY for a screenshot.
import { BEST_KEY, LIVES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CORN, EVENT_ESCAPED, EVENT_GRAB, EVENT_HIT, EVENT_OVER, EVENT_POWER } from './world.js';
import { ACTION_CONFIRM, ACTION_DASH, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_SLIDE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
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

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best distance then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.GOBBLE_READY = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let muted = false;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.gobble();
    announce(`Playing. ${LIVES} lives. Run 1,000 metres to escape.`);
  }

  function endGame(won) {
    screen = won ? SCREEN_WON : SCREEN_OVER;
    const distance = Math.floor(world.state.distance);
    if (distance > best) {
      best = distance;
      saveBest(best);
    }
    if (won) audio.win();
    else audio.caught();
    announce(won
      ? `Escaped! Score ${world.state.score}. Best ${best} metres.`
      : `Caught. Score ${world.state.score}. Best ${best} metres.`);
  }

  function handleActions(actions) {
    if (actions & ACTION_MUTE) {
      muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WON) {
      if (actions & (ACTION_CONFIRM | ACTION_JUMP)) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM | ACTION_JUMP)) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  }

  function step(actions) {
    if (screen === SCREEN_TITLE) {
      // Attract mode: the turkey runs behind the title, never caught.
      world.step(STEP, 0, true);
      return;
    }
    const wasOnGround = world.state.player.onGround;
    let stepActions = 0;
    if (actions & ACTION_JUMP) stepActions |= 1;
    if ((actions & ACTION_SLIDE) || input.sliding()) stepActions |= 2;
    if (actions & ACTION_DASH) stepActions |= 4;
    const events = world.step(STEP, stepActions, false);
    if (events & EVENT_ESCAPED) endGame(true);
    else if (events & EVENT_OVER) endGame(false);
    else if (events & EVENT_GRAB) {
      audio.grab();
      announce(`Bram grabbed you! ${world.state.lives} ${world.state.lives === 1 ? 'life' : 'lives'} left.`);
    } else if (events & EVENT_HIT) {
      audio.stumble();
      announce('Stumbled! Bram is gaining on you.');
    } else if (events & EVENT_CORN) {
      audio.corn(world.state.goldenCollected > 0);
    } else if (events & EVENT_POWER) {
      audio.power();
    }
    if (actions & ACTION_JUMP && wasOnGround) audio.jump();
    if (actions & ACTION_DASH) audio.dash();
  }

  // Actions are taken once a frame and held until a step consumes them, so a
  // press is never lost between the screen handler and the simulation.
  let heldActions = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    heldActions |= input.takeActions();
    handleActions(heldActions);
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      let used = false;
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step(used ? 0 : heldActions);
        used = true;
        accumulator -= STEP;
      }
      if (used) heldActions = 0;
    } else {
      accumulator = 0;
      heldActions = 0;
    }
    renderer.draw(world.state, screen, best, muted);
  }

  // Leaving the tab pauses a running game rather than letting Bram catch the turkey unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  // A small read-only handle for automated tests (and nothing else): the
  // current screen and the turkey's numbers, so a test can assert the game
  // really plays instead of only looking at pixels.
  window.GOBBLE_DEBUG = {
    state() {
      return {
        screen,
        distance: Math.floor(world.state.distance),
        score: world.state.score,
        lives: world.state.lives,
        threat: Math.round(world.state.threat * 100) / 100,
        stage: world.state.stage,
        stageName: world.state.stageBannerText,
        escaped: world.state.escaped,
        over: world.state.over,
        playerY: Math.round(world.state.player.y),
        dashCooldown: Math.round(world.state.player.dashCooldown * 100) / 100,
        corn: world.state.cornCollected,
      };
    },
  };

  announce("Gobble's Great Escape. Press Space or click to run.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
