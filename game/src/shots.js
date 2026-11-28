// The screenshot scenes behind ?shot=start|play|dodge|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (jump the next solid thing, slide under cleavers, dash when
// Bram closes in), so the frame is what a short game really looks like and the
// same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 7;
const MAX_RUN_SECONDS = 150;

/** How far ahead, in pixels, the autopilot looks for trouble. It must reach
 * past the landing window (airtime * speed + 12, about 420 at top speed),
 * or the autopilot cannot see the obstacle a jump would land on. */
const LOOKAHEAD = 430;

/** Decide this step's actions for the world, from the state alone. */
export function autopilot(state) {
  const p = state.player;
  const speed = PLAYER.runSpeed + Math.min(90, state.distance * 0.09);
  let actions = 0;
  if (p.dashCooldown <= 0 && state.threat > 0.78) actions |= 4;
  if (!p.onGround) return actions;

  // A knife thrown from behind catches up from the left and flies flat at
  // ankle height. Time until it reaches the turkey's left edge.
  let knifeT = Infinity;
  for (const e of state.entities) {
    if (!e.active || e.kind !== 'thrown' || e.vx <= 0) continue;
    const clearance = (p.x - 8) - (e.x + e.width);
    if (clearance > -40 && clearance < 260) knifeT = Math.min(knifeT, clearance / e.vx);
  }

  // Only things that can hurt the turkey count as the nearest trouble:
  // corn, haystacks and sauce are never a reason to jump.
  let nearest = null;
  let nearestGap = Infinity;
  for (const e of state.entities) {
    if (!e.active) continue;
    if (e.kind === 'corn' || e.kind === 'haystack' || e.kind === 'sauce') continue;
    if (e.kind === 'thrown') continue;
    const right = e.x + (e.width || e.size || 0);
    const gap = e.x - (p.x + 40);
    if (right < p.x - 10 || gap > LOOKAHEAD) continue;
    if (gap < nearestGap) {
      nearestGap = gap;
      nearest = e;
    }
  }

  // A knife is about to hit. Jump it — unless a solid obstacle is also
  // coming and this jump would land the turkey on it (the obstacle sits
  // in the window the turkey lands in), in which case dash through the
  // knife (briefly untouchable) and jump the obstacle on its own timing.
  if (knifeT < 0.4) {
    if (nearest) {
      const airtime = (2 * -PLAYER.jumpVelocity) / PLAYER.gravity;
      const landGapLow = airtime * speed - 48 - (nearest.width || 0);
      const landGapHigh = airtime * speed + 12;
      const inLandingWindow = nearestGap > landGapLow && nearestGap < landGapHigh;
      const cleaverNear = nearest.kind === 'cleaver' && nearestGap < 230;
      if (inLandingWindow || cleaverNear) {
        if (p.dashCooldown <= 0) actions |= 4;
        else actions |= 1;
        return actions;
      }
    }
    actions |= 1;
    return actions;
  }

  if (!nearest) return actions;
  if (nearest.kind === 'cleaver') {
    if (nearestGap < 210) actions |= 2;
    return actions;
  }
  // Solid obstacle: jump when close enough that the arc clears it. The
  // turkey stays at one x while the world scrolls, so the jump must be
  // timed to the arc, not to distance: the turkey's feet are above the
  // obstacle's top only for the middle of the jump, and the obstacle must
  // pass underneath inside that window. Jumping at the middle of the
  // window — (airtime * speed - 36 - width) / 2 — gives the most margin
  // on both sides; jumping earlier lands the turkey on the obstacle.
  const airtime = (2 * -PLAYER.jumpVelocity) / PLAYER.gravity;
  const width = nearest.width || 0;
  const jumpAt = Math.max(40, Math.min(240, Math.floor((airtime * speed - 36 - width) / 2)));
  if (nearestGap < jumpAt) actions |= 1;
  // Too close to jump and the dash is ready: dash straight through it.
  else if (nearestGap < 60 && p.dashCooldown <= 0) actions |= 4;
  return actions;
}

/** Step the world with the autopilot for `seconds`, or until it ends. */
function playForward(world, seconds) {
  let events = 0;
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    events = world.step(STEP, autopilot(world.state), false);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  return events;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best distance to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    world.state.threat = 0.72;
    playForward(world, PLAY_SECONDS);
    return { screen: SCREEN_PLAY, best: Math.floor(world.state.distance) };
  }
  if (name === 'dodge') {
    // Run into the kitchen, then stop on a frame with an oven close ahead.
    // (A clean run escapes in about 74 seconds, so this plays to 700 m
    // instead of a fixed time, then hunts for the oven.) A knife near the
    // turkey is the fallback if no oven shows up in time.
    for (let i = 0; i < 90 * 60; i += 1) {
      if (world.state.distance >= 700) break;
      const events = world.step(STEP, autopilot(world.state), false);
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    let foundOven = false;
    for (let i = 0; i < 900; i += 1) {
      foundOven = world.state.entities.some(
        (e) => e.active && e.kind === 'oven' && e.x > 350 && e.x < 800,
      );
      if (foundOven || world.state.distance >= 900) break;
      const events = world.step(STEP, autopilot(world.state), false);
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    if (!foundOven) {
      for (let i = 0; i < 300; i += 1) {
        const knifeNear = world.state.entities.some(
          (e) => e.active && e.kind === 'thrown' && e.x > 300 && e.x < 700,
        );
        if (knifeNear || world.state.distance >= 950) break;
        const events = world.step(STEP, autopilot(world.state), false);
        if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
      }
    }
    // The turkey blinks while invulnerable: nudge a few steps so the frame
    // catches it at full strength, not mid-blink.
    for (let i = 0; i < 10; i += 1) {
      const p = world.state.player;
      if (p.invulnerableTimer <= 0 || Math.floor(world.state.time * 14) % 2 === 1) break;
      const events = world.step(STEP, autopilot(world.state), false);
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    return { screen: SCREEN_PLAY, best: Math.floor(world.state.distance) };
  }
  if (name === 'end') {
    const events = playForward(world, MAX_RUN_SECONDS);
    if (events & EVENT_ESCAPED) return { screen: SCREEN_WON, best: 1000 };
    return { screen: SCREEN_OVER, best: Math.floor(world.state.distance) };
  }
  // start (and anything else): a lively title background.
  playForward(world, START_SECONDS);
  return { screen: SCREEN_TITLE, best: 0 };
}
