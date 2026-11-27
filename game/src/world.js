// Turkey Escape — the world: turkey, farmer, obstacles and corn.
// One job: own every rule of the run — movement, spawning, collisions,
// the farmer's chase and the win/lose conditions — and nothing else.
'use strict';

function laneY(lane) {
  const cfg = TURKEY_CONFIG;
  const span = cfg.groundBottom - cfg.groundTop;
  return cfg.groundTop + (span * (lane + 0.5)) / cfg.laneCount;
}

function makeTurkeyWorld(seed) {
  const cfg = TURKEY_CONFIG;
  const random = makeSeededRandom(seed || 20261127);

  const world = {
    seed: seed || 20261127,
    state: 'title',
    time: 0,
    distance: 0,
    score: 0,
    hearts: cfg.startHearts,
    speed: cfg.baseSpeed,
    turkey: {
      lane: 1,
      x: cfg.turkeyX,
      y: laneY(1),
      vy: 0,
      jumping: false,
      squash: 0,
      invulnerable: 0,
      dash: 0,
    },
    farmer: { gap: cfg.farmerStartGap, mood: 'searching', grab: 0 },
    obstacles: [],
    corns: [],
    clouds: [],
    trees: [],
    spawnIn: 420,
    slowTimer: 0,
    message: '',
    messageTimer: 0,
    bestCombo: 0,
    combo: 0,
    cornsEaten: 0,
    stage: stageForDistance(0),
    runId: 0,
  };

  for (let i = 0; i < 5; i += 1) {
    world.clouds.push({
      x: randomBetween(random, 0, cfg.canvasWidth),
      y: randomBetween(random, 18, 110),
      scale: randomBetween(random, 0.6, 1.4),
      speed: randomBetween(random, 6, 18),
    });
    world.trees.push({
      x: randomBetween(random, 0, cfg.canvasWidth),
      kind: randomIntBetween(random, 0, 2),
      scale: randomBetween(random, 0.8, 1.3),
    });
  }

  function resetRun() {
    world.state = 'playing';
    world.time = 0;
    world.distance = 0;
    world.score = 0;
    world.hearts = cfg.startHearts;
    world.speed = cfg.baseSpeed;
    world.turkey.lane = 1;
    world.turkey.y = laneY(1);
    world.turkey.vy = 0;
    world.turkey.jumping = false;
    world.turkey.invulnerable = 0;
    world.turkey.dash = 0;
    world.farmer.gap = cfg.farmerStartGap;
    world.farmer.mood = 'searching';
    world.farmer.grab = 0;
    world.obstacles = [];
    world.corns = [];
    world.spawnIn = 420;
    world.slowTimer = 0;
    world.combo = 0;
    world.bestCombo = 0;
    world.cornsEaten = 0;
    world.stage = stageForDistance(0);
    world.message = 'RUN, GOBBLES! The farmer is coming!';
    world.messageTimer = 2.2;
    world.runId += 1;
  }

  function obstacleKindsForStage(stageName) {
    if (stageName === 'Kitchen') return ['oven', 'knife', 'fence', 'puddle'];
    if (stageName === 'Barn') return ['hay', 'fence', 'puddle', 'knife'];
    return ['hay', 'fence', 'puddle'];
  }

  function spawnPattern() {
    const stage = stageForDistance(world.distance);
    const kinds = obstacleKindsForStage(stage.name);
    const laneOrder = seededShuffle(random, [0, 1, 2]);
    const count = world.distance > 900 ? randomIntBetween(random, 1, 2) : 1;
    for (let i = 0; i < count; i += 1) {
      const kind = pickFromList(random, kinds);
      const def = TURKEY_OBSTACLES[kind];
      world.obstacles.push({
        kind,
        lane: laneOrder[i],
        x: cfg.canvasWidth + 60 + i * 150,
        w: def.w,
        h: def.h,
        passed: false,
        wobble: randomBetween(random, 0, Math.PI * 2),
      });
    }
    if (random() < 0.6) {
      const cornLane = laneOrder[randomIntBetween(random, 0, 2)];
      for (let i = 0; i < 3; i += 1) {
        world.corns.push({
          lane: cornLane,
          x: cfg.canvasWidth + 90 + i * 46,
          taken: false,
          bob: randomBetween(random, 0, Math.PI * 2),
        });
      }
    }
    const gap = randomBetween(random, cfg.spawnGapMin, cfg.spawnGapMax);
    world.spawnIn = gap * (cfg.baseSpeed / world.speed);
  }

  function moveTurkeyUp() {
    if (world.state !== 'playing') return;
    if (world.turkey.lane > 0) {
      world.turkey.lane -= 1;
      world.turkey.squash = 0.12;
    }
  }

  function moveTurkeyDown() {
    if (world.state !== 'playing') return;
    if (world.turkey.lane < cfg.laneCount - 1) {
      world.turkey.lane += 1;
      world.turkey.squash = 0.12;
    }
  }

  function jumpTurkey() {
    if (world.state !== 'playing') return;
    if (!world.turkey.jumping) {
      world.turkey.jumping = true;
      world.turkey.vy = -cfg.jumpVelocity;
    }
  }

  function dashTurkey() {
    if (world.state !== 'playing') return;
    world.turkey.dash = 0.35;
  }

  function hurtTurkey(reason) {
    if (world.turkey.invulnerable > 0 || world.state !== 'playing') return;
    world.hearts -= 1;
    world.combo = 0;
    world.turkey.invulnerable = 1.6;
    world.turkey.squash = 0.3;
    world.farmer.gap = Math.max(28, world.farmer.gap - cfg.farmerCatchUp);
    world.farmer.mood = 'spotted';
    world.message = reason;
    world.messageTimer = 1.6;
    if (world.hearts <= 0) {
      world.state = 'caught';
      world.farmer.grab = 1;
      world.message = 'CAUGHT! Thanksgiving dinner it is…';
      world.messageTimer = 99;
    }
  }

  function update(dt) {
    if (world.state !== 'playing') return;
    world.time += dt;
    const dashBoost = world.turkey.dash > 0 ? 120 : 0;
    const slowFactor = world.slowTimer > 0 ? 0.55 : 1;
    world.speed = Math.min(
      cfg.maxSpeed,
      cfg.baseSpeed + world.distance * cfg.speedPerMetre,
    ) * slowFactor + dashBoost;
    world.distance += (world.speed * dt) / 12;
    world.score += (world.speed * dt) / 120;
    world.turkey.dash = Math.max(0, world.turkey.dash - dt);    world.slowTimer = Math.max(0, world.slowTimer - dt);
    world.turkey.invulnerable = Math.max(0, world.turkey.invulnerable - dt);
    world.turkey.squash = Math.max(0, world.turkey.squash - dt);
    world.messageTimer = Math.max(0, world.messageTimer - dt);
    world.stage = stageForDistance(world.distance);

    const targetY = laneY(world.turkey.lane);
    if (world.turkey.jumping) {
      world.turkey.vy += cfg.gravity * dt;
      world.turkey.y += world.turkey.vy * dt * 0.42;
      if (world.turkey.vy >= 0 && world.turkey.y >= targetY) {
        world.turkey.y = targetY;
        world.turkey.jumping = false;
        world.turkey.vy = 0;
      }
    } else {
      world.turkey.y += (targetY - world.turkey.y) * Math.min(1, dt * 14);
    }

    const turkey = world.turkey;
    const turkeyTop = turkey.y - 34 - (turkey.jumping ? 34 : 0);
    const turkeyBottom = turkey.y + 16;

    world.spawnIn -= world.speed * dt;
    if (world.spawnIn <= 0) spawnPattern();

    for (const obstacle of world.obstacles) {
      obstacle.x -= world.speed * dt;
      obstacle.wobble += dt * 3;
      if (!obstacle.passed && obstacle.x + obstacle.w / 2 < turkey.x) {
        obstacle.passed = true;
        world.score += cfg.obstacleScore;
        world.combo += 1;
        world.bestCombo = Math.max(world.bestCombo, world.combo);
      }
      const overlapX = Math.abs(obstacle.x - turkey.x) < (obstacle.w / 2 + 26);
      const overlapY = turkeyBottom > laneY(obstacle.lane) - obstacle.h
        && turkeyTop < laneY(obstacle.lane) + 8;
      if (overlapX && overlapY && obstacle.lane === turkey.lane) {
        const def = TURKEY_OBSTACLES[obstacle.kind];
        const clearedByJump = def.jumpable && turkey.jumping && turkeyTop < laneY(obstacle.lane) - obstacle.h - 6;
        if (!clearedByJump) {
          if (obstacle.kind === 'puddle') {
            world.slowTimer = 1.1;
            world.message = 'Mud! Slowed down — the farmer gains!';
            world.messageTimer = 1.2;
            obstacle.x = -9999;
          } else {
            hurtTurkey(obstacle.kind === 'oven'
              ? 'Ouch! The oven is HOT — the farmer gains!'
              : obstacle.kind === 'knife'
                ? 'The carving knife! Dodge it, Gobbles!'
                : 'Crash! The farmer heard that!');
            obstacle.x = -9999;
          }
        }
      }
    }
    world.obstacles = world.obstacles.filter((o) => o.x > -160);

    for (const corn of world.corns) {
      corn.x -= world.speed * dt;
      corn.bob += dt * 5;
      const nearX = Math.abs(corn.x - turkey.x) < 34;
      const nearY = Math.abs(laneY(corn.lane) - turkey.y) < 40;
      if (nearX && nearY && !corn.taken) {
        corn.taken = true;
        world.score += cfg.cornScore;
        world.combo += 1;
        world.cornsEaten += 1;
        world.farmer.gap = Math.min(cfg.farmerStartGap + 60, world.farmer.gap + 9);
      }
    }
    world.corns = world.corns.filter((c) => c.x > -60 && !c.taken);

    const gaining = world.combo >= 3;
    if (gaining) {
      world.farmer.gap = Math.min(cfg.farmerStartGap + 60, world.farmer.gap + cfg.farmerFallBack * dt);
    } else {
      world.farmer.gap = Math.max(cfg.farmerDangerGap - 14, world.farmer.gap - 4.5 * dt);
    }
    world.farmer.mood = world.farmer.gap < 80 ? 'closing in' : world.farmer.gap < 120 ? 'spotted' : 'searching';

    for (const cloud of world.clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -90) {
        cloud.x = cfg.canvasWidth + 60;
        cloud.y = randomBetween(random, 18, 110);
      }
    }
    for (const tree of world.trees) {
      tree.x -= world.speed * 0.25 * dt;
      if (tree.x < -70) tree.x = cfg.canvasWidth + randomBetween(random, 40, 220);
    }

    if (world.distance >= cfg.escapeDistance) {
      world.state = 'escaped';
      world.score += 500;
      world.message = 'ESCAPED! Gobbles lives to gobble another day!';
      world.messageTimer = 99;
    }
  }

  return {
    world,
    resetRun,
    update,
    moveTurkeyUp,
    moveTurkeyDown,
    jumpTurkey,
    dashTurkey,
    hurtTurkey,
    laneY,
  };
}
