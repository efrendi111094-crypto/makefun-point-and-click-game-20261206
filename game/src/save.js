// save.js — Emberwick Lantern: the night, kept between visits.
// The whole state that matters fits in localStorage; a fresh visit offers
// to continue where Wren left off.
const SAVE_KEY = 'emberwick-lantern-save-v1';

export function saveGame(state) {
  try {
    const data = {
      scene: state.scene,
      player: { x: state.player.x, y: state.player.y },
      inventory: state.inventory,
      flags: state.flags,
      lampsLit: state.lampsLit,
      puzzlesSolvedList: state.puzzlesSolvedList,
      minutes: state.minutes,
      introDone: state.introDone,
      catFollows: state.catFollows,
      muted: state.muted,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // A browser that refuses storage still plays the game.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !Array.isArray(data.inventory)) return null;
    return data;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function applySave(state, data) {
  state.scene = data.scene || 'square';
  state.player.x = data.player?.x ?? 640;
  state.player.y = data.player?.y ?? 620;
  state.inventory = data.inventory;
  state.flags = data.flags || {};
  state.lampsLit = data.lampsLit || {};
  state.puzzlesSolvedList = data.puzzlesSolvedList || [];
  state.puzzlesSolved = state.puzzlesSolvedList.length;
  state.minutes = data.minutes ?? 21 * 60 + 47;
  state.introDone = !!data.introDone;
  state.catFollows = !!data.catFollows;
  state.muted = !!data.muted;
}
