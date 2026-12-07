// scenes/index.js — Emberwick Lantern: the six scenes, in one place.
// The registry the game loop reads: which scene is up, what can be clicked,
// and which hotspots are still there to be found.
import { SQUARE } from './square.js';
import { WORKSHOP } from './workshop.js';
import { LIBRARY } from './library.js';
import { CLOCKTOWER } from './clocktower.js';
import { PIER } from './pier.js';
import { LIGHTHOUSE } from './lighthouse.js';
import { hasFlag } from '../state.js';

export const SCENES = {
  square: SQUARE,
  workshop: WORKSHOP,
  library: LIBRARY,
  clocktower: CLOCKTOWER,
  pier: PIER,
  lighthouse: LIGHTHOUSE,
};

export function currentScene(state) {
  return SCENES[state.scene];
}

// A hotspot stops being clickable once its thing is gone.
export function isHotspotVisible(state, hotspot) {
  switch (hotspot.id) {
    case 'chalk': return !hasFlag(state, 'took_chalk');
    case 'cat': return !state.catFollows;
    case 'frame_shelf': return !hasFlag(state, 'took_frame');
    case 'wick_drawer': return !hasFlag(state, 'took_wick');
    case 'bellows': return !hasFlag(state, 'took_bellows');
    case 'bookshelf': return !hasFlag(state, 'took_chart');
    case 'ladder': return !hasFlag(state, 'ladder_moved');
    case 'crates': return !hasFlag(state, 'took_twine');
    case 'tidepool': return !hasFlag(state, 'took_shell');
    case 'gull': return !hasFlag(state, 'gull_fed');
    default: return true;
  }
}

export function visibleHotspots(state) {
  return currentScene(state).hotspots.filter((h) => isHotspotVisible(state, h));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (Math.hypot(x - h.x, y - h.y) <= h.r + 14) return h;
  }
  return null;
}

export function exitAt(state, x, y) {
  for (const e of currentScene(state).exits) {
    if (Math.abs(x - e.x) < 70 && Math.abs(y - e.y) < 26) return e;
  }
  return null;
}
