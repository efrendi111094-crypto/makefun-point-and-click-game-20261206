// state.js — Emberwick Lantern: the whole game state in one object.
// Flags remember what the player did, so the townsfolk remember too.
import { TOTAL_LAMPS } from './config.js';

export function createGameState() {
  return {
    scene: 'square',
    // Wren, the lantern-keeper's apprentice.
    player: { x: 640, y: 620, targetX: null, targetY: null, facing: 1, walking: false, bob: 0 },
    inventory: [],
    selectedItem: null,
    flags: {},
    lampsLit: {},
    puzzlesSolved: 0,
    puzzlesSolvedList: [],
    minutes: 21 * 60 + 47, // the night starts at 21:47; midnight is the deadline
    dialogue: null, // { speaker, lines, index, shown }
    dialogueChoice: null,
    journalOpen: false,
    hintText: '',
    toast: '',
    toastUntil: 0,
    ending: null, // 'festival' | 'glow' | 'flame'
    muted: false,
    introDone: false,
    catFollows: false,
    // Pending action: walk to a hotspot, then do it.
    pending: null, // { hotspotId, sceneId, useItem }
    hovered: null,
    startedAt: Date.now(),
  };
}

export function hasFlag(state, flag) {
  return state.flags[flag] === true;
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}

export function solvePuzzle(state, id) {
  if (state.puzzlesSolvedList.includes(id)) return false;
  state.puzzlesSolvedList.push(id);
  state.puzzlesSolved = state.puzzlesSolvedList.length;
  advanceClock(state, 4);
  return true;
}

export function advanceClock(state, minutes) {
  state.minutes += minutes;
  if (state.minutes >= 24 * 60) state.minutes = 24 * 60 - 1;
}

export function clockText(state) {
  const h = Math.floor(state.minutes / 60);
  const m = state.minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function minutesToMidnight(state) {
  return 24 * 60 - state.minutes;
}

export function lampsLitCount(state) {
  return Object.keys(state.lampsLit).filter((k) => state.lampsLit[k]).length;
}

export function allLampsLit(state) {
  return lampsLitCount(state) === TOTAL_LAMPS;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  const i = state.inventory.indexOf(itemId);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function lightLamp(state, lampId) {
  if (state.lampsLit[lampId]) return false;
  state.lampsLit[lampId] = true;
  return true;
}

// The current objective list for the journal panel.
export function objectives(state) {
  const list = [];
  const done = (label, isDone) => ({ label, done: isDone });
  list.push(done('Build a working lantern (frame + wick + oil)', hasItem(state, 'lantern_lit') || hasItem(state, 'lantern') || hasFlag(state, 'lantern_built')));
  list.push(done('Light it at the workshop forge', hasItem(state, 'lantern_lit')));
  list.push(done('Find the lamp order on the notice board', hasFlag(state, 'read_notice')));
  list.push(done('Read the star chart in the library', hasFlag(state, 'read_chart')));
  list.push(done('Fix the clock tower and ring the midnight bell', hasFlag(state, 'clock_set')));
  list.push(done('Win the harbour key from the gull', hasItem(state, 'harbour_key')));
  list.push(done(`Relight the seven lamps (${lampsLitCount(state)}/7)`, allLampsLit(state)));
  list.push(done('Clean the lens and light the Great Lamp', hasFlag(state, 'great_lit')));
  return list;
}
