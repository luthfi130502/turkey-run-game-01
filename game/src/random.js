// Turkey Escape — a tiny seeded random source.
// One job: deterministic randomness, so a screenshot seed replays the
// exact same farm and the game stays fair run after run.
'use strict';

function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFromList(random, list) {
  return list[Math.floor(random() * list.length)];
}

function randomBetween(random, min, max) {
  return min + random() * (max - min);
}

function randomIntBetween(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

// Shuffle a small list in place with the seeded source, so obstacle
// patterns vary per run but replay exactly for a screenshot seed.
function seededShuffle(random, list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}
