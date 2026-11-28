// The simulation: the turkey runs, the farmer chases, the farm throws obstacles.
// Everything here is deterministic: same seed + same inputs = same run.
// The world advances in fixed STEP slices; the renderer only paints the state.
import { CORN, ESCAPE_DISTANCE, FARMER, FIELD, HAYSTACK, LIVES, OBSTACLE, PLAYER, SAUCE, STAGES, STEP } from './config.js';
import { createRandom } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CORN = 8;
export const EVENT_POWER = 16;
export const EVENT_GRAB = 32;

const METRES_PER_PIXEL = 1 / 28;
const MIN_CLUSTER_GAP = 420;
const MAX_CLUSTER_GAP = 680;

function clusterForStage(stage, rng) {
  if (stage === 0) return rng.pick(['fence', 'hay', 'puddle', 'fence', 'hay', 'puddle', 'fenceCorn', 'hayCorn']);
  if (stage === 1) return rng.pick(['crate', 'pumpkin', 'cleaver', 'crate', 'pumpkin', 'cleaver', 'crateCorn', 'pumpkinCorn']);
  return rng.pick(['oven', 'cleaver', 'pot', 'oven', 'cleaver', 'potCorn', 'ovenCorn']);
}

export function createWorld(rng) {
  const seed = rng;
  let state = null;

  function freshState() {
    return {
      time: 0,
      distance: 0,
      score: 0,
      cornPoints: 0,
      cornCollected: 0,
      goldenCollected: 0,
      stumbles: 0,
      dashes: 0,
      lives: LIVES,
      threat: FARMER.startThreat,
      stage: 0,
      stageBanner: 0,
      stageBannerText: STAGES[0].name,
      player: {
        x: PLAYER.x,
        y: FIELD.groundY,
        vy: 0,
        onGround: true,
        sliding: false,
        slideTimer: 0,
        dashTimer: 0,
        dashCooldown: 0,
        invulnerableTimer: 0,
        sauceTimer: 0,
        stumbleTimer: 0,
      },
      entities: [],
      throwTimer: FARMER.throwInterval,
      nextSpawnX: FIELD.width + 300,
      nextHaystackAt: 220,
      nextSauceAt: 300,
      farmerConfused: 0,
      escaped: false,
      over: false,
      won: false,
    };
  }

  function stageOf(distance) {
    if (distance < STAGES[0].until) return 0;
    if (distance < STAGES[1].until) return 1;
    return 2;
  }

  function addEntity(entity) {
    state.entities.push(entity);
  }

  function spawnCornArc(x, height) {
    for (let i = 0; i < 4; i += 1) {
      addEntity({ kind: 'corn', x: x + i * 34, y: FIELD.groundY - height - Math.sin((i / 3) * Math.PI) * 46, size: CORN.size, golden: false, active: true });
    }
  }

  function spawnCluster(x, stage) {
    const pick = clusterForStage(stage, seed);
    const ground = FIELD.groundY;
    switch (pick) {
      case 'fence':
        addEntity({ kind: 'fence', x, y: ground, width: OBSTACLE.fence.width, height: OBSTACLE.fence.height, active: true });
        break;
      case 'hay':
        addEntity({ kind: 'hay', x, y: ground, width: OBSTACLE.hay.width, height: OBSTACLE.hay.height, active: true });
        break;
      case 'puddle':
        addEntity({ kind: 'puddle', x, y: ground, width: OBSTACLE.puddle.width, height: OBSTACLE.puddle.height, active: true });
        break;
      case 'pumpkin':
        addEntity({ kind: 'pumpkin', x, y: ground, width: OBSTACLE.pumpkin.width, height: OBSTACLE.pumpkin.height, active: true });
        break;
      case 'crate':
        addEntity({ kind: 'crate', x, y: ground, width: OBSTACLE.crate.width, height: OBSTACLE.crate.height, active: true });
        break;
      case 'oven':
        addEntity({ kind: 'oven', x, y: ground, width: OBSTACLE.oven.width, height: 120, active: true, firePhase: seed.next() * Math.PI * 2 });
        break;
      case 'pot':
        addEntity({ kind: 'pot', x, y: ground, width: OBSTACLE.crate.width, height: OBSTACLE.crate.height, active: true });
        break;
      case 'cleaver':
        addEntity({ kind: 'cleaver', x, y: ground - 40, width: OBSTACLE.cleaver.width, height: OBSTACLE.cleaver.height, active: true });
        break;
      case 'fenceCorn':
        addEntity({ kind: 'fence', x, y: ground, width: OBSTACLE.fence.width, height: OBSTACLE.fence.height, active: true });
        spawnCornArc(x - 20, 120);
        break;
      case 'hayCorn':
        addEntity({ kind: 'hay', x, y: ground, width: OBSTACLE.hay.width, height: OBSTACLE.hay.height, active: true });
        spawnCornArc(x - 30, 110);
        break;
      case 'crateCorn':
        addEntity({ kind: 'crate', x, y: ground, width: OBSTACLE.crate.width, height: OBSTACLE.crate.height, active: true });
        spawnCornArc(x - 20, 120);
        break;
      case 'pumpkinCorn':
        addEntity({ kind: 'pumpkin', x, y: ground, width: OBSTACLE.pumpkin.width, height: OBSTACLE.pumpkin.height, active: true });
        spawnCornArc(x - 20, 110);
        break;
      case 'ovenCorn':
        addEntity({ kind: 'oven', x, y: ground, width: OBSTACLE.oven.width, height: 120, active: true, firePhase: seed.next() * Math.PI * 2 });
        spawnCornArc(x - 20, 170);
        break;
      case 'potCorn':
        addEntity({ kind: 'pot', x, y: ground, width: OBSTACLE.crate.width, height: OBSTACLE.crate.height, active: true });
        spawnCornArc(x - 20, 120);
        break;
      default:
        break;
    }
    if (seed.next() < 0.14) {
      addEntity({ kind: 'corn', x: x + seed.range(180, 320), y: ground - seed.range(90, 170), size: CORN.size, golden: true, active: true });
    }
  }

  function spawnPowerups() {
    if (state.distance >= state.nextHaystackAt) {
      state.nextHaystackAt += seed.range(230, 320);
      addEntity({ kind: 'haystack', x: FIELD.width + 240, y: FIELD.groundY, width: HAYSTACK.width, height: HAYSTACK.height, active: true });
    }
    if (state.distance >= state.nextSauceAt) {
      state.nextSauceAt += seed.range(260, 360);
      addEntity({ kind: 'sauce', x: FIELD.width + 420, y: FIELD.groundY - 120, size: SAUCE.size, active: true });
    }
  }

  function playerBox() {
    const p = state.player;
    const height = p.sliding ? 34 : PLAYER.height;
    return { x: p.x - 8, y: p.y - height, width: PLAYER.width - 4, height };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function entityBox(e) {
    if (e.kind === 'cleaver') return { x: e.x, y: e.y - e.height, width: e.width, height: e.height };
    if (e.kind === 'corn' || e.kind === 'sauce') return { x: e.x, y: e.y, width: e.size, height: e.size };
    return { x: e.x, y: e.y - e.height, width: e.width, height: e.height };
  }

  function stumble(events) {
    const p = state.player;
    p.stumbleTimer = 0.55;
    p.invulnerableTimer = PLAYER.invulnerable;
    state.stumbles += 1;
    if (state.farmerConfused <= 0) state.threat += FARMER.stumbleGain;
    if (state.threat >= FARMER.catchAt) {
      state.lives -= 1;
      state.threat = 0.45;
      p.invulnerableTimer = PLAYER.invulnerable + 0.6;
      if (state.lives <= 0) {
        state.over = true;
        return events | EVENT_HIT | EVENT_GRAB | EVENT_OVER;
      }
      return events | EVENT_HIT | EVENT_GRAB;
    }
    return events | EVENT_HIT;
  }

  function reset() {
    state = freshState();
  }

  reset();

  return {
    // A getter, not a snapshot: reset() replaces the state object, and the
    // renderer, the screenshots and the debug handle must always see the live
    // one. (A plain `state` property here would go stale after the first reset.)
    get state() {
      return state;
    },
    reset() {
      reset();
    },
    /**
     * Advance one fixed step. `action` is the jump/slide/dash bitmask for this
     * step; `demo` runs an attract mode where hits never cost anything.
     */
    step(dt, actions, demo) {
      if (state.over || state.escaped) return EVENT_NONE;
      const p = state.player;
      let events = EVENT_NONE;
      state.time += dt;

      // Speed: base run, faster as the escape goes on, dash bursts, stumble slows.
      let speed = PLAYER.runSpeed + Math.min(90, state.distance * 0.09);
      if (p.dashTimer > 0) speed = PLAYER.dashSpeed;
      if (p.stumbleTimer > 0) speed *= 0.55;
      if (p.sauceTimer > 0) speed *= 1.15;

      // Jump / slide / dash.
      if ((actions & 1) && p.onGround) {
        p.vy = PLAYER.jumpVelocity;
        p.onGround = false;
        p.sliding = false;
        p.slideTimer = 0;
      }
      if ((actions & 2) && p.onGround && !p.sliding) {
        p.sliding = true;
        p.slideTimer = PLAYER.slideTime;
      }
      if ((actions & 4) && p.dashCooldown <= 0 && p.dashTimer <= 0) {
        p.dashTimer = PLAYER.dashTime;
        p.dashCooldown = PLAYER.dashCooldown;
        // A dash is a burst through danger: briefly untouchable, so it can
        // save the turkey from an obstacle that is already too close to jump.
        p.invulnerableTimer = Math.max(p.invulnerableTimer, 0.4);
        state.dashes += 1;
      }

      // Vertical physics.
      if (!p.onGround) {
        p.vy += PLAYER.gravity * dt;
        p.y += p.vy * dt;
        if (p.y >= FIELD.groundY) {
          p.y = FIELD.groundY;
          p.vy = 0;
          p.onGround = true;
        }
      }
      if (p.slideTimer > 0) {
        p.slideTimer -= dt;
        if (p.slideTimer <= 0) p.sliding = false;
      }
      if (p.dashTimer > 0) p.dashTimer -= dt;
      if (p.dashCooldown > 0) p.dashCooldown -= dt;
      if (p.invulnerableTimer > 0) p.invulnerableTimer -= dt;
      if (p.sauceTimer > 0) p.sauceTimer -= dt;
      if (p.stumbleTimer > 0) p.stumbleTimer -= dt;
      if (state.farmerConfused > 0) state.farmerConfused -= dt;

      // Distance and score.
      const moved = speed * dt * METRES_PER_PIXEL;
      state.distance += moved;
      state.score = Math.floor(state.distance) + state.cornPoints;

      // Stage changes.
      const stage = stageOf(state.distance);
      if (stage !== state.stage) {
        state.stage = stage;
        state.stageBanner = 2.2;
        state.stageBannerText = STAGES[stage].name;
      }
      if (state.stageBanner > 0) state.stageBanner -= dt;

      // The farmer: threat falls while running clean, rises on stumbles.
      if (state.farmerConfused <= 0 && state.threat > 0) {
        state.threat = Math.max(0, state.threat - FARMER.calmLoss * dt);
      }

      // Farmer throws knives.
      state.throwTimer -= dt;
      if (state.throwTimer <= 0) {
        state.throwTimer = Math.max(FARMER.throwIntervalMin, FARMER.throwInterval - state.distance * 0.002);
        // Bram hurls a knife flat along the ground, ankle-high: the turkey
        // jumps it (a grounded turkey is hit, a jumping one clears it).
        // It never sticks — it flies off the far edge.
        addEntity({ kind: 'thrown', x: 40, y: FIELD.groundY - 14, vx: 480, vy: 0, width: 34, height: 12, active: true });
      }

      // Spawn clusters ahead.
      let rightmost = 0;
      for (const e of state.entities) if (e.active) rightmost = Math.max(rightmost, e.x + (e.width || e.size || 0));
      if (rightmost < FIELD.width + 420) {
        const gap = seed.range(MIN_CLUSTER_GAP, MAX_CLUSTER_GAP);
        state.nextSpawnX = Math.max(FIELD.width + 60, rightmost + gap);
        spawnCluster(state.nextSpawnX, state.stage);
      }
      spawnPowerups();

      // Move entities left; thrown knives fly flat on their own.
      for (const e of state.entities) {
        if (!e.active) continue;
        if (e.kind === 'thrown') {
          e.x += e.vx * dt;
          if (e.x > FIELD.width + 80) e.active = false;
        } else {
          e.x -= speed * dt;
          if (e.x + (e.width || e.size || 0) < -80) e.active = false;
        }
      }
      state.entities = state.entities.filter((e) => e.active);

      // Collisions.
      const box = playerBox();
      for (const e of state.entities) {
        if (!e.active) continue;
        const eb = entityBox(e);
        if (!overlaps(box, eb)) continue;
        if (e.kind === 'corn') {
          e.active = false;
          state.cornPoints += e.golden ? CORN.goldenPoints : CORN.points;
          state.cornCollected += 1;
          if (e.golden) state.goldenCollected += 1;
          events |= EVENT_CORN;
        } else if (e.kind === 'haystack') {
          e.active = false;
          state.threat = 0.12;
          state.farmerConfused = 2.5;
          events |= EVENT_POWER;
        } else if (e.kind === 'sauce') {
          e.active = false;
          p.dashCooldown = 0;
          p.sauceTimer = 2;
          p.invulnerableTimer = Math.max(p.invulnerableTimer, 1.2);
          events |= EVENT_POWER;
        } else if (e.kind === 'thrown') {
          // A flying knife at ankle height: jump it, or it trips the turkey.
          if (p.invulnerableTimer > 0 || demo) { e.active = false; continue; }
          e.active = false;
          events |= stumble(events);
        } else if (e.kind === 'cleaver') {
          if (p.sliding || p.invulnerableTimer > 0 || demo) continue;
          e.active = false;
          events |= stumble(events);
        } else {
          // Solid obstacle: fence, hay, puddle, pumpkin, crate, oven, pot.
          // The turkey crashes through it and it breaks apart.
          if (p.invulnerableTimer > 0 || demo) continue;
          e.active = false;
          events |= stumble(events);
        }
        if (state.over) return events;
      }

      // Escape! (In attract mode the run just wraps round and keeps going,
      // so the title screen never freezes on a finished background run.)
      if (state.distance >= ESCAPE_DISTANCE) {
        if (demo) {
          state.distance = 0;
          state.stage = 0;
          state.stageBannerText = STAGES[0].name;
        } else {
          state.escaped = true;
          state.won = true;
          return events | EVENT_ESCAPED;
        }
      }
      return events;
    },
  };
}

export { STEP };
