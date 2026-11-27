// Turkey Escape — tuning and stage data.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the loop or the renderer.
'use strict';

const TURKEY_CONFIG = {
  canvasWidth: 960,
  canvasHeight: 540,
  groundTop: 150,
  groundBottom: 470,
  laneCount: 3,
  turkeyX: 190,
  baseSpeed: 230,
  maxSpeed: 430,
  speedPerMetre: 0.09,
  jumpVelocity: 640,
  gravity: 1700,
  startHearts: 3,
  escapeDistance: 1500,
  cornScore: 10,
  obstacleScore: 5,
  spawnGapMin: 260,
  spawnGapMax: 560,
  farmerCatchUp: 34,
  farmerFallBack: 52,
  farmerStartGap: 150,
  farmerDangerGap: 62,
};

const TURKEY_STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    sky: '#f7c873',
    skyTop: '#f2a65a',
    ground: '#c98f4e',
    grass: '#7fae4c',
    accent: '#b4552d',
    label: 'STAGE 1 · THE FARMYARD',
  },
  {
    name: 'Barn',
    from: 500,
    sky: '#e8955a',
    skyTop: '#d96f3c',
    ground: '#a06a35',
    grass: '#6d8f3e',
    accent: '#8a3b22',
    label: 'STAGE 2 · THE BARN',
  },
  {
    name: 'Kitchen',
    from: 1000,
    sky: '#d97b4f',
    skyTop: '#b6502f',
    ground: '#7d5a3a',
    grass: '#5d7a35',
    accent: '#c23b22',
    label: 'STAGE 3 · THE KITCHEN — ALMOST FREE!',
  },
];

const TURKEY_OBSTACLES = {
  hay: { w: 64, h: 52, jumpable: true, damage: 1 },
  fence: { w: 26, h: 74, jumpable: true, damage: 1 },
  puddle: { w: 86, h: 18, jumpable: true, damage: 0, slows: true },
  oven: { w: 84, h: 96, jumpable: false, damage: 1 },
  knife: { w: 30, h: 92, jumpable: false, damage: 1 },
};

function stageForDistance(distance) {
  let stage = TURKEY_STAGES[0];
  for (const candidate of TURKEY_STAGES) {
    if (distance >= candidate.from) stage = candidate;
  }
  return stage;
}

// Palette shared by the renderer and the HUD so the page chrome always
// matches the scene on screen.
const TURKEY_PALETTE = {
  hudPanel: 'rgba(46, 26, 12, 0.72)',
  hudText: '#ffe9b0',
  danger: '#ff5340',
  safe: '#8fd14f',
  turkeyBrown: '#8a5a2b',
  turkeyDark: '#6b4420',
  featherRed: '#c23b22',
  featherOrange: '#e07b2e',
  featherGold: '#f2b234',
};
