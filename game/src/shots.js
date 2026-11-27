// Turkey Escape — screenshot staging.
// One job: put the game into a chosen, deterministic scene when the page
// is opened with ?shot=start|play|end, so the maker's screenshots are
// real renders of the game's own code, not composites.
'use strict';

function stageTurkeyShot(api, shot, seed) {
  const world = api.world;
  const cfg = TURKEY_CONFIG;
  const random = makeSeededRandom(seed || 1);

  if (shot === 'start') {
    world.state = 'title';
    world.time = 0.6;
    world.distance = 0;
    world.score = 0;
    world.hearts = cfg.startHearts;
    return;
  }

  if (shot === 'play') {
    api.resetRun();
    world.state = 'playing';
    world.time = 6.4;
    world.distance = 312;
    world.score = 248;
    world.combo = 4;
    world.bestCombo = 4;
    world.farmer.gap = 96;
    world.farmer.mood = 'spotted';
    world.turkey.lane = 1;
    world.turkey.y = laneY(1);
    world.message = 'The farmer is closing in — grab that corn!';
    world.messageTimer = 99;
    world.obstacles = [
      { kind: 'hay', lane: 0, x: 640, w: 64, h: 52, passed: false, wobble: 0.4 },
      { kind: 'fence', lane: 1, x: 790, w: 26, h: 74, passed: false, wobble: 1.2 },
      { kind: 'oven', lane: 2, x: 880, w: 84, h: 96, passed: false, wobble: 0 },
    ];
    world.corns = [
      { lane: 1, x: 420, taken: false, bob: 0.2 },
      { lane: 1, x: 466, taken: false, bob: 1.1 },
      { lane: 1, x: 512, taken: false, bob: 2.0 },
      { lane: 0, x: 560, taken: false, bob: 0.7 },
    ];
    world.clouds = [
      { x: 120, y: 44, scale: 1.1, speed: 10 },
      { x: 480, y: 80, scale: 0.8, speed: 14 },
      { x: 820, y: 36, scale: 1.3, speed: 8 },
    ];
    world.trees = [
      { x: 180, kind: 1, scale: 1.1 },
      { x: 560, kind: 0, scale: 0.9 },
      { x: 900, kind: 2, scale: 1.2 },
    ];
    return;
  }

  if (shot === 'end') {
    api.resetRun();
    world.state = 'caught';
    world.time = 12.8;
    world.distance = 486;
    world.score = 412;
    world.hearts = 0;
    world.bestCombo = 6;
    world.combo = 0;
    world.farmer.gap = 30;
    world.farmer.mood = 'closing in';
    world.farmer.grab = 1;
    world.turkey.lane = 1;
    world.turkey.y = laneY(1);
    world.message = 'CAUGHT! Thanksgiving dinner it is…';
    world.messageTimer = 99;
    world.obstacles = [
      { kind: 'knife', lane: 1, x: 700, w: 30, h: 92, passed: false, wobble: 0.6 },
    ];
    world.corns = [];
    return;
  }

  if (shot === 'escaped') {
    api.resetRun();
    world.state = 'escaped';
    world.time = 21.5;
    world.distance = 1500;
    world.score = 1480;
    world.hearts = 2;
    world.bestCombo = 9;
    world.combo = 0;
    world.farmer.gap = 210;
    world.farmer.mood = 'searching';
    world.message = 'ESCAPED! Gobbles lives to gobble another day!';
    world.messageTimer = 99;
    world.obstacles = [];
    world.corns = [];
  }
}

// Read the shot the page was opened with, if any. Unknown values mean a
// normal title screen — a player never sees a staged scene by accident.
function shotFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot === 'start' || shot === 'play' || shot === 'end' || shot === 'escaped') return shot;
    return null;
  } catch (error) {
    return null;
  }
}

function seedFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const seed = parseInt(params.get('seed') || '1', 10);
    return Number.isFinite(seed) ? seed : 1;
  } catch (error) {
    return 1;
  }
}
