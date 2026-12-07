// shots.js — Emberwick Lantern: staged views for the four screenshots.
// Each `?shot=` value sets the whole game to one deterministic moment —
// the same scene, inventory, flags and dialogue line every time — so the
// screenshots are real renders of the game's own code, taken at its best.
import { startDialogue } from './dialogue.js';

function setLamps(state, ids) {
  state.lampsLit = {};
  for (const id of ids) state.lampsLit[id] = true;
}

function setPuzzles(state, ids) {
  state.puzzlesSolvedList = [...ids];
  state.puzzlesSolved = ids.length;
}

export function stageShot(state, shot) {
  state.dialogue = null;
  state.journalOpen = false;
  state.ending = null;
  state.selectedItem = null;
  state.toast = '';
  state.player.targetX = null;
  state.player.targetY = null;
  state.player.walking = false;

  if (shot === 'cover') {
    // The square at its richest: three lamps lit, the cat following, Maren
    // mid-sentence, and a pack full of the night's tools.
    state.scene = 'square';
    state.player.x = 560;
    state.player.y = 620;
    state.player.facing = 1;
    state.minutes = 22 * 60 + 31;
    state.inventory = ['lantern_lit', 'oil_can', 'star_chart', 'brass_key'];
    state.flags = { met_maren: true, read_notice: true, pet_cat: true, took_chalk: true, read_chart: true };
    state.catFollows = true;
    state.introDone = true;
    setLamps(state, ['square', 'workshop', 'library']);
    setPuzzles(state, ['meet_maren', 'pet_cat', 'read_notice', 'take_chalk', 'take_frame', 'take_wick', 'fill_oil', 'build_lantern', 'stoke_forge', 'light_lantern', 'lamp_square', 'lamp_workshop', 'lamp_library', 'move_ladder', 'take_chart']);
    startDialogue(state, 'Maren — Lighthouse Keeper', [
      'MAREN: 3 of seven lamps burning. I can see the town waking up from here, Wren.',
      'MAREN: The library keeps the star chart, the tower keeps the time, and the pier keeps the harbour key. Keep going.',
    ]);
    state.dialogue.shown = state.dialogue.lines[0].length;
    return true;
  }

  if (shot === 'workshop') {
    // The forge awake, the pieces of a lantern on the bench.
    state.scene = 'workshop';
    state.player.x = 800;
    state.player.y = 620;
    state.player.facing = -1;
    state.minutes = 22 * 60 + 5;
    state.inventory = ['lantern_frame', 'wick', 'oil_can', 'bellows'];
    state.flags = { met_maren: true, read_notice: true, took_frame: false, forge_stoked: true };
    setLamps(state, ['square']);
    setPuzzles(state, ['meet_maren', 'read_notice', 'take_chalk', 'pet_cat', 'lamp_square', 'stoke_forge']);
    startDialogue(state, 'Wren', [
      'Frame, wick, oil — I pour the oil in and fit the cap. The lantern sits on the bench, whole and waiting.',
      'Now a flame. The forge, once it is stoked, will lend me one.',
    ]);
    state.dialogue.shown = state.dialogue.lines[0].length;
    return true;
  }

  if (shot === 'library') {
    // Ink the ghost, the candle lit, the cabinet open.
    state.scene = 'library';
    state.player.x = 520;
    state.player.y = 620;
    state.player.facing = 1;
    state.minutes = 22 * 60 + 48;
    state.inventory = ['lantern_lit', 'star_chart', 'brass_key', 'lens_cloth'];
    state.flags = { met_ink: true, ladder_moved: true, took_chart: true, read_chart: true, candle_lit: true, took_brass_key: true, cabinet_open: true };
    setLamps(state, ['square', 'workshop', 'library']);
    setPuzzles(state, ['meet_maren', 'read_notice', 'take_frame', 'take_wick', 'fill_oil', 'build_lantern', 'stoke_forge', 'light_lantern', 'lamp_square', 'lamp_workshop', 'lamp_library', 'move_ladder', 'take_chart', 'light_candle', 'take_brass_key', 'open_cabinet']);
    startDialogue(state, 'Ink — Ghost Librarian', [
      'INK: The gear belongs to the clock tower, the cloth to the lighthouse lens. I have shelved them both for fifty years.',
      'INK: Go on, then. The books will keep. They always do.',
    ]);
    state.dialogue.shown = state.dialogue.lines[0].length;
    return true;
  }

  if (shot === 'lighthouse') {
    // The ending: all seven lamps lit, the Great Lamp burning, the beam out.
    state.scene = 'lighthouse';
    state.player.x = 640;
    state.player.y = 620;
    state.player.facing = 1;
    state.minutes = 23 * 60 + 58;
    state.inventory = ['lantern_lit', 'lens_cloth'];
    state.flags = {
      met_maren: true, read_notice: true, pet_cat: true, took_chalk: true, took_frame: true,
      took_wick: true, took_bellows: true, forge_stoked: true, read_blueprint: true,
      met_ink: true, ladder_moved: true, took_chart: true, read_chart: true, candle_lit: true,
      took_brass_key: true, cabinet_open: true, gears_oiled: true, gear_fitted: true,
      clock_set: true, bell_rung: true, met_bram: true, took_twine: true, bram_trade: true,
      gull_fed: true, took_harbour_key: true, lens_clean: true,
    };
    setLamps(state, ['square', 'workshop', 'library', 'tower', 'pier', 'stairs', 'great']);
    setPuzzles(state, [
      'meet_maren', 'pet_cat', 'read_notice', 'take_chalk', 'take_frame', 'take_wick', 'fill_oil',
      'build_lantern', 'take_bellows', 'stoke_forge', 'light_lantern', 'read_blueprint',
      'move_ladder', 'take_chart', 'light_candle', 'take_brass_key', 'open_cabinet',
      'oil_gears', 'fit_gear', 'set_clock', 'ring_bell', 'search_crates', 'bram_trade',
      'feed_gull', 'clean_lens', 'light_great_lamp', 'lamp_square', 'lamp_workshop',
      'lamp_library', 'lamp_tower', 'lamp_pier', 'lamp_stairs',
    ]);
    state.ending = 'festival';
    return true;
  }

  return false;
}
