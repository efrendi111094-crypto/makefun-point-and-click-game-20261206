// config.js — Emberwick Lantern: the fixed numbers of the game.
// One place for the canvas size, the night palette, the walk speed and the
// lamp count, so every scene paints from the same evening.
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const GROUND_Y = 648;
export const HUD_TOP = 56;
export const INVENTORY_TOP = 700;
export const WALK_SPEED = 250;
export const TOTAL_LAMPS = 7;
export const TOTAL_PUZZLES = 32;

export const PALETTE = {
  skyTop: '#10142e',
  skyMid: '#232c5c',
  skyLow: '#4a3f7d',
  moon: '#f6ead0',
  moonGlow: 'rgba(246, 234, 208, 0.28)',
  star: '#f2ead8',
  amber: '#ffb84d',
  amberHot: '#ffd98a',
  flame: '#ff9a2e',
  teal: '#1d5f6b',
  tealDeep: '#123f4a',
  sea: '#16324a',
  stone: '#e8dcc3',
  stoneDark: '#b8a887',
  stoneShadow: '#8a7a5c',
  roof: '#b4552d',
  roofDark: '#7e3a1e',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  cloak: '#2e6f6a',
  cloakDark: '#1f4c48',
  ink: '#1c1a26',
  parchment: '#f3e6c8',
  ghost: '#cfe8e4',
};

// The seven lamps of Emberwick, in the order the notice board lists them.
export const LAMP_ORDER = [
  'square',
  'workshop',
  'library',
  'tower',
  'pier',
  'stairs',
  'great',
];

export const LAMP_NAMES = {
  square: 'Square Lamp',
  workshop: 'Workshop Lamp',
  library: 'Reading Lamp',
  tower: 'Tower Lamp',
  pier: 'Pier Lamp',
  stairs: 'Stair Lamp',
  great: 'Great Lamp',
};
