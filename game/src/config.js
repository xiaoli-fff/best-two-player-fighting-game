// Lantern Clash — data tables: fighters, moves, arenas.
// Every number here is a design decision: four fighters with different reach,
// speed and damage, six moves each (24 moves in all), six arenas.

export const CANVAS_W = 1280;
export const CANVAS_H = 480;
export const GROUND_Y = 400;
export const STEP = 1 / 60;
export const GRAVITY = 2400;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const ARENA_W = 1160; // fighters stay inside this strip, centred

/** One move: reach in px from the fighter's centre, damage, and frame counts. */
export const MOVE_DEFS = {
  jab:       { label: 'Jab',        range: 56,  damage: 4,  startup: 4,  active: 3, recovery: 9,  knockback: 60,  hitstop: 3, meter: 8 },
  cross:     { label: 'Cross',      range: 68,  damage: 7,  startup: 9,  active: 4, recovery: 15, knockback: 130, hitstop: 5, meter: 10 },
  kick:      { label: 'Round Kick', range: 88,  damage: 9,  startup: 12, active: 4, recovery: 19, knockback: 180, hitstop: 6, meter: 12 },
  sweep:     { label: 'Low Sweep',  range: 98,  damage: 6,  startup: 16, active: 5, recovery: 25, knockback: 230, hitstop: 6, meter: 12, knockdown: true },
  uppercut:  { label: 'Uppercut',   range: 58,  damage: 12, startup: 14, active: 6, recovery: 27, knockback: 280, hitstop: 8, meter: 14, launch: true },
  spirit:    { label: 'Spirit Shot', range: 0,  damage: 8,  startup: 18, active: 1, recovery: 30, knockback: 150, hitstop: 5, meter: 0, cost: 50, projectile: true },
};
export const MOVE_ORDER = ['jab', 'cross', 'kick', 'sweep', 'uppercut', 'spirit'];

/** Four original fighters. speed is walk px/s; dmg/range scale their six moves. */
export const FIGHTERS = [
  {
    id: 'ember', name: 'EMBER FOX', title: 'the quick fox of the night market',
    color: '#ff7a2f', dark: '#a34a12', accent: '#ffd23f', skin: '#f2c89b',
    speed: 320, jump: 860, dmg: 1.05, range: 0.95, bulk: 0.92,
    headgear: 'fox', trait: 'Fastest feet · fox-fire jab',
  },
  {
    id: 'tide', name: 'TIDE CRANE', title: 'the tall crane of the harbour pier',
    color: '#3fa7ff', dark: '#1c5fa8', accent: '#bfe9ff', skin: '#e8d9c0',
    speed: 270, jump: 820, dmg: 1.0, range: 1.15, bulk: 1.0,
    headgear: 'crest', trait: 'Longest reach · crane-wing kick',
  },
  {
    id: 'stone', name: 'STONE OX', title: 'the heavy ox of the temple steps',
    color: '#c98a4b', dark: '#7a4a1e', accent: '#ffe1a8', skin: '#d9a06a',
    speed: 220, jump: 740, dmg: 1.25, range: 1.0, bulk: 1.25,
    headgear: 'horns', trait: 'Hardest hits · ox-horn uppercut',
  },
  {
    id: 'gale', name: 'GALE MANTIS', title: 'the thin mantis of the bamboo grove',
    color: '#7ddb4a', dark: '#3f8f1d', accent: '#d6ff9e', skin: '#cfe8a8',
    speed: 350, jump: 900, dmg: 0.9, range: 1.1, bulk: 0.85,
    headgear: 'antennae', trait: 'Quickest hands · mantis-blade sweep',
  },
];

/** Six arenas: sky, skyline, props and ground, all drawn from these colours. */
export const ARENAS = [
  { id: 'rooftop', name: 'OLD HARBOUR ROOFTOPS', sky: ['#1b1035', '#4a1e52', '#c65a3c'], moon: '#ffd9a0', far: '#2a1840', near: '#1c0f2e', ground: '#3a2333', prop: 'lanterns', blurb: 'paper lanterns over the night harbour' },
  { id: 'market', name: 'NIGHT MARKET ALLEY', sky: ['#120e24', '#3c1c40', '#8a3a2e'], moon: '#ffe9b0', far: '#241430', near: '#180d24', ground: '#33241f', prop: 'stalls', blurb: 'stall awnings and steam over cobbles' },
  { id: 'bamboo', name: 'BAMBOO GROVE', sky: ['#0d2418', '#1d4a2c', '#7a8a3c'], moon: '#e8ffd0', far: '#14301e', near: '#0e2416', ground: '#24301c', prop: 'bamboo', blurb: 'moonlight through the bamboo' },
  { id: 'pier', name: 'HARBOR PIER', sky: ['#0a1a30', '#14405e', '#c67a3c'], moon: '#fff0c0', far: '#0e2438', near: '#0a1a28', ground: '#2c2118', prop: 'cranes', blurb: 'cranes and rope over black water' },
  { id: 'temple', name: 'TEMPLE STEPS', sky: ['#1a0f28', '#47203c', '#a04a3c'], moon: '#ffe6b8', far: '#2a1636', near: '#1c0f24', ground: '#2e2230', prop: 'torii', blurb: 'stone lanterns up the temple steps' },
  { id: 'dojo', name: 'SNOWFALL DOJO', sky: ['#101c2e', '#27455e', '#7a8aa0'], moon: '#f0f6ff', far: '#16283c', near: '#0f1c2a', ground: '#2a3038', prop: 'snow', blurb: 'snow falling past the dojo eaves' },
];

/** The spec-sheet title: counts + place + mission, never a blank name. */
export const GAME_TITLE = '4 fighters, 6 arenas, 24 moves, 3-round bouts — lantern brawl over Old Harbour rooftops';
export const GAME_SHORT = 'LANTERN CLASH';
