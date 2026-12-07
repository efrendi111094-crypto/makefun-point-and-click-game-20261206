// puzzles.js — Emberwick Lantern: every action in the game.
// A hotspot action is one function here. Each puzzle is solved once, counted
// once, and remembered — the journal, the townsfolk and the endings all read
// the same solved list.
import { LAMP_NAMES, TOTAL_LAMPS } from './config.js';
import { addItem, advanceClock, hasFlag, hasItem, lampsLitCount, lightLamp, removeItem, setFlag, solvePuzzle } from './state.js';
import { narrate, talkBram, talkCat, talkInk, talkMaren } from './dialogue.js';

function toast(state, text) {
  state.toast = text;
  state.toastUntil = Date.now() + 2600;
}

// Light one of the seven lamps with the lit lantern.
function lightOneLamp(state, lampId, puzzleId) {
  if (state.lampsLit[lampId]) {
    narrate(state, 'Wren', [`The ${LAMP_NAMES[lampId]} is already burning, warm and steady.`]);
    return;
  }
  if (!hasItem(state, 'lantern_lit')) {
    narrate(state, 'Wren', [
      'This lamp is dark, and my hands are empty. I need a lit lantern first.',
      'The workshop has everything a lantern needs: frame, wick, oil — and the forge to light it.',
    ]);
    return;
  }
  lightLamp(state, lampId);
  solvePuzzle(state, puzzleId);
  const count = lampsLitCount(state);
  toast(state, `${LAMP_NAMES[lampId]} lit — ${count} of ${TOTAL_LAMPS}`);
  narrate(state, 'Wren', [
    `The ${LAMP_NAMES[lampId]} catches with a soft whoomp, and warm light spills across the stones. ${count} of seven.`,
  ]);
}

// The main dispatch: a hotspot was clicked (optionally with an item).
export function handleHotspot(state, hotspot, useItem) {
  if (useItem) return handleUseItem(state, hotspot, useItem);
  switch (hotspot.action) {
    case 'talk_maren':
      setFlag(state, 'met_maren');
      talkMaren(state);
      if (!state.introDone) {
        state.introDone = true;
        solvePuzzle(state, 'meet_maren');
      }
      return;
    case 'talk_ink':
      setFlag(state, 'met_ink');
      talkInk(state);
      return;
    case 'talk_bram':
      setFlag(state, 'met_bram');
      talkBram(state);
      return;
    case 'pet_cat': {
      if (!hasFlag(state, 'pet_cat')) {
        setFlag(state, 'pet_cat');
        state.catFollows = true;
        addItem(state, 'old_key');
        solvePuzzle(state, 'pet_cat');
        talkCat(state);
      } else {
        talkCat(state);
      }
      return;
    }
    case 'read_notice': {
      setFlag(state, 'read_notice');
      solvePuzzle(state, 'read_notice');
      narrate(state, 'Notice Board', [
        'FESTIVAL OF LIGHTS — TONIGHT. The lamps are lit in their turn:',
        'Square, Workshop, Library, Tower, Pier, Stairs, Great. Seven lamps before midnight, or the tide takes the town.',
        '— by order of Maren, Keeper of the Light.',
      ]);
      return;
    }
    case 'look_fountain':
      narrate(state, 'Wren', [
        'The old fountain, still as a held breath. Coins glint at the bottom — wishes from a hundred festivals.',
        'One coin is dated this very year. Someone wished hard, and recently.',
      ]);
      return;
    case 'take_chalk':
      if (hasFlag(state, 'took_chalk')) return;
      setFlag(state, 'took_chalk');
      addItem(state, 'chalk');
      solvePuzzle(state, 'take_chalk');
      narrate(state, 'Wren', ['A stick of soft white chalk. Useful for marking things that must not be forgotten.']);
      return;
    case 'take_frame':
      if (hasFlag(state, 'took_frame')) return;
      setFlag(state, 'took_frame');
      addItem(state, 'lantern_frame');
      solvePuzzle(state, 'take_frame');
      narrate(state, 'Wren', ['A brass lantern frame, light as a birdcage. It needs a wick and oil.']);
      return;
    case 'take_wick':
      if (hasFlag(state, 'took_wick')) return;
      setFlag(state, 'took_wick');
      addItem(state, 'wick');
      solvePuzzle(state, 'take_wick');
      narrate(state, 'Wren', ['A clean cotton wick from the drawer. Maren keeps them rolled like tiny scrolls.']);
      return;
    case 'take_bellows':
      if (hasFlag(state, 'took_bellows')) return;
      setFlag(state, 'took_bellows');
      addItem(state, 'bellows');
      solvePuzzle(state, 'take_bellows');
      narrate(state, 'Wren', ['The bellows. One good squeeze and the forge will wake up.']);
      return;
    case 'fill_oil': {
      if (hasItem(state, 'oil_can')) {
        narrate(state, 'Wren', ['The can is already full of oil.']);
        return;
      }
      if (!hasItem(state, 'oil_can_empty')) {
        addItem(state, 'oil_can_empty');
        narrate(state, 'Wren', ['An empty oil can hangs by the barrel. I take it down — it will need filling.']);
        return;
      }
      removeItem(state, 'oil_can_empty');
      addItem(state, 'oil_can');
      solvePuzzle(state, 'fill_oil');
      narrate(state, 'Wren', ['The can fills with golden oil, sloshing gently. That is the smell of every festival I remember.']);
      return;
    }
    case 'build_lantern': {
      if (hasItem(state, 'lantern_lit') || hasItem(state, 'lantern')) {
        narrate(state, 'Wren', ['The lantern is already built. It only needs a flame — the forge coal will do.']);
        return;
      }
      if (hasItem(state, 'lantern_frame_wick') && hasItem(state, 'oil_can')) {
        removeItem(state, 'lantern_frame_wick');
        removeItem(state, 'oil_can');
        addItem(state, 'lantern');
        addItem(state, 'oil_can_empty');
        solvePuzzle(state, 'build_lantern');
        narrate(state, 'Wren', [
          'Frame, wick, oil — I pour the oil in and fit the cap. The lantern sits on the bench, whole and waiting.',
          'Now a flame. The forge, once it is stoked, will lend me one.',
        ]);
        return;
      }
      if (hasItem(state, 'lantern_frame') && hasItem(state, 'wick')) {
        removeItem(state, 'lantern_frame');
        removeItem(state, 'wick');
        addItem(state, 'lantern_frame_wick');
        narrate(state, 'Wren', ['Wick fitted into the frame. Now it needs oil from the barrel.']);
        return;
      }
      narrate(state, 'Wren', [
        'The workbench, where lanterns are born. I need a frame from the shelf, a wick from the drawer, and oil from the barrel.',
        'Fit the wick into the frame, then pour in the oil.',
      ]);
      return;
    }
    case 'stoke_forge': {
      if (!hasItem(state, 'bellows')) {
        narrate(state, 'Wren', ['The forge is cold and black. I need the bellows to wake it.']);
        return;
      }
      if (hasFlag(state, 'forge_stoked')) {
        narrate(state, 'Wren', ['The forge glows red and hungry. A lantern held to those coals would catch at once.']);
        return;
      }
      setFlag(state, 'forge_stoked');
      solvePuzzle(state, 'stoke_forge');
      narrate(state, 'Wren', ['I work the bellows — whoosh, whoosh — and the coals bloom red as poppies. The forge is awake.']);
      return;
    }
    case 'read_blueprint':
      setFlag(state, 'read_blueprint');
      solvePuzzle(state, 'read_blueprint');
      addItem(state, 'blueprint');
      narrate(state, 'Blueprint', [
        'TOWER GEAR PLAN: twelve teeth, oil first, then fit the gear, then set the hands to midnight.',
        'A note in Maren\'s hand: "The bell only rings true at twelve. Ring it then, and the town will hear."',
      ]);
      return;
    case 'move_ladder':
      if (hasFlag(state, 'ladder_moved')) return;
      setFlag(state, 'ladder_moved');
      setFlag(state, 'met_ink');
      solvePuzzle(state, 'move_ladder');
      narrate(state, 'Wren', ['I drag the ladder under the middle shelf. The star chart hangs just above my reach now.']);
      return;
    case 'take_chart': {
      if (!hasFlag(state, 'ladder_moved')) {
        narrate(state, 'Wren', ['The star chart hangs on the top shelf, far above my reach. The ladder by the door would help.']);
        return;
      }
      if (hasFlag(state, 'took_chart')) return;
      setFlag(state, 'took_chart');
      setFlag(state, 'read_chart');
      addItem(state, 'star_chart');
      solvePuzzle(state, 'take_chart');
      narrate(state, 'Star Chart', [
        'Seven stars, circled in ink: Square, Workshop, Library, Tower, Pier, Stairs, Great.',
        'The same order as the notice board. The stars and the town agree for once.',
      ]);
      return;
    }
    case 'light_candle': {
      if (!hasFlag(state, 'candle_lit')) {
        if (!hasItem(state, 'lantern_lit')) {
          narrate(state, 'Wren', ['The desk is dark, and the drawer is shut tight. A little light would help me see what is here.']);
          return;
        }
        setFlag(state, 'candle_lit');
        solvePuzzle(state, 'light_candle');
        narrate(state, 'Wren', ['The candle catches. In its light I see it — a brass key, tucked behind the candlestick.']);
        return;
      }
      if (!hasFlag(state, 'took_brass_key')) {
        setFlag(state, 'took_brass_key');
        addItem(state, 'brass_key');
        solvePuzzle(state, 'take_brass_key');
        narrate(state, 'Wren', ['The brass key. It must fit the old cabinet — Ink has been guarding that door for fifty years.']);
        return;
      }
      narrate(state, 'Wren', ['Ink\'s desk: two books, one candle, and two hundred years of dust. The drawer is empty now.']);
      return;
    }
    case 'open_cabinet': {
      if (hasFlag(state, 'cabinet_open')) {
        narrate(state, 'Wren', ['The cabinet stands open and empty. The gear went to the tower; the cloth is for the lighthouse lens.']);
        return;
      }
      if (!hasItem(state, 'brass_key')) {
        narrate(state, 'Wren', ['Locked. The keyhole is brass and old, and it will not take the old iron key. It wants a brass one.']);
        return;
      }
      setFlag(state, 'cabinet_open');
      addItem(state, 'lens_cloth');
      addItem(state, 'brass_gear');
      solvePuzzle(state, 'open_cabinet');
      narrate(state, 'Wren', [
        'The brass key turns with a sigh. Inside: a brass gear with twelve teeth — and a lens cloth, soft as a moth wing.',
        'The gear belongs to the clock tower. The cloth belongs to the lighthouse lens.',
      ]);
      return;
    }
    case 'oil_gears': {
      if (hasFlag(state, 'gears_oiled')) {
        narrate(state, 'Wren', ['The gears turn smooth and oiled now, ticking like a slow heart.']);
        return;
      }
      if (!hasItem(state, 'oil_can')) {
        if (hasItem(state, 'lantern_lit')) {
          setFlag(state, 'gears_oiled');
          solvePuzzle(state, 'oil_gears');
          narrate(state, 'Wren', ['No oil can — but my lantern is full. I tip it carefully and let a thin ribbon of oil run over the teeth. The gears shiver, then begin to turn.']);
          return;
        }
        narrate(state, 'Wren', ['The gears are dry as old bones. They need oil — my can is empty. The barrel in the workshop will fill it.']);
        return;
      }
      setFlag(state, 'gears_oiled');
      solvePuzzle(state, 'oil_gears');
      narrate(state, 'Wren', ['I pour a thin ribbon of oil over the teeth. The gears shiver, then begin to turn, slow and sure.']);
      return;
    }
    case 'set_clock': {
      if (!hasFlag(state, 'gear_fitted')) {
        if (hasItem(state, 'brass_gear')) {
          removeItem(state, 'brass_gear');
          setFlag(state, 'gear_fitted');
          solvePuzzle(state, 'fit_gear');
          narrate(state, 'Wren', ['The brass gear slots into the empty axle with a click that sounds like a small, satisfied bell. Twelve teeth, exactly right.']);
          return;
        }
        narrate(state, 'Wren', ['The clock face is missing a gear — an empty axle stares back at me. The library cabinet kept one, Ink said.']);
        return;
      }
      if (!hasFlag(state, 'gears_oiled')) {
        narrate(state, 'Wren', ['The gear is fitted, but the works are stiff with age. Oil first, or the hands will not move.']);
        return;
      }
      if (hasFlag(state, 'clock_set')) {
        narrate(state, 'Wren', ['The clock stands at midnight, its hands steady. The bell is ready to ring true.']);
        return;
      }
      setFlag(state, 'clock_set');
      solvePuzzle(state, 'set_clock');
      narrate(state, 'Wren', [
        'I move the hands — eleven forty-seven, eleven fifty-nine — and at midnight the whole tower sighs and settles.',
        'The clock is set. Now the bell rope, and the town will hear midnight ring.',
      ]);
      return;
    }
    case 'look_pendulum':
      narrate(state, 'Wren', [
        hasFlag(state, 'gears_oiled')
          ? 'The pendulum swings, slow and sure, counting the night one breath at a time.'
          : 'The pendulum hangs still, waiting for oil and a gear before it will swing again.',
      ]);
      return;
    case 'ring_bell': {
      if (!hasFlag(state, 'clock_set')) {
        narrate(state, 'Wren', ['I pull the rope. The bell gives a dull, wrong note — the clock is not at midnight yet. The bell only rings true at twelve.']);
        return;
      }
      if (hasFlag(state, 'bell_rung')) {
        narrate(state, 'Wren', ['Midnight has rung. The note is still travelling over the rooftops.']);
        return;
      }
      setFlag(state, 'bell_rung');
      solvePuzzle(state, 'ring_bell');
      advanceClock(state, 6);
      narrate(state, 'Wren', [
        'I pull — and the bell rings out, deep and true, rolling over Emberwick like a wave.',
        'Somewhere below, windows open. The town is listening. Midnight has come.',
      ]);
      return;
    }
    case 'look_pigeon':
      narrate(state, 'Wren', ['A pigeon, grey as the tower stone, watches me with one bright eye. It has seen every keeper before me.']);
      return;
    case 'search_crates': {
      if (hasFlag(state, 'took_twine')) {
        narrate(state, 'Wren', ['Empty crates, salt, and a smell of old fish. Nothing left to find here.']);
        return;
      }
      setFlag(state, 'took_twine');
      addItem(state, 'twine');
      solvePuzzle(state, 'search_crates');
      narrate(state, 'Wren', ['Between the crates: a coil of sturdy twine. Bram is always short of twine — and he trades in fish.']);
      return;
    }
    case 'look_tidepool': {
      if (!hasFlag(state, 'took_shell')) {
        setFlag(state, 'took_shell');
        narrate(state, 'Wren', ['The tide pool holds the sky in miniature — and a shell, pink as dawn. I pocket it. The sea gives small gifts.']);
        return;
      }
      narrate(state, 'Wren', ['The tide pool mirrors the moon. The shell is gone; the water keeps the rest.']);
      return;
    }
    case 'feed_gull': {
      if (hasFlag(state, 'gull_fed')) {
        narrate(state, 'Wren', ['The gull has gone back to pretending it never begged. The harbour key is mine now.']);
        return;
      }
      if (!hasItem(state, 'fish')) {
        narrate(state, 'Wren', ['The gull fixes me with one yellow eye. It wants fish — Bram trades a silver fish for twine.']);
        return;
      }
      removeItem(state, 'fish');
      setFlag(state, 'gull_fed');
      setFlag(state, 'took_harbour_key');
      addItem(state, 'harbour_key');
      solvePuzzle(state, 'feed_gull');
      narrate(state, 'Wren', [
        'The gull snatches the fish, gulps it down — and drops something heavy at my feet. A key, salt-worn and old.',
        'The harbour key. It opens the lighthouse door.',
      ]);
      return;
    }
    case 'look_boat':
      narrate(state, 'Wren', ['A rowboat, bobbing at the pier\'s end. It has carried fishermen out and lamp-lighters home for longer than I have been alive.']);
      return;
    case 'clean_lens': {
      if (hasFlag(state, 'lens_clean')) {
        narrate(state, 'Wren', ['The lens gleams, clean as a held breath. It is ready for the light.']);
        return;
      }
      if (!hasItem(state, 'lens_cloth')) {
        narrate(state, 'Wren', ['The great lens is filmed with salt and soot. My sleeve would only smear it — I need a proper lens cloth. Ink kept one in the cabinet.']);
        return;
      }
      setFlag(state, 'lens_clean');
      solvePuzzle(state, 'clean_lens');
      narrate(state, 'Wren', ['I polish in slow circles until the glass clears and the whole night shines through it. The lens is ready.']);
      return;
    }
    case 'light_great_lamp': {
      if (state.lampsLit.great) return;
      if (!hasFlag(state, 'lens_clean')) {
        narrate(state, 'Wren', ['The lens is filthy — the light would scatter and die in the glass. Clean it first, with the lens cloth.']);
        return;
      }
      if (!hasItem(state, 'lantern_lit')) {
        narrate(state, 'Wren', ['The Great Lamp waits for a flame, and my lantern is dark. Light it at the workshop forge.']);
        return;
      }
      lightLamp(state, 'great');
      solvePuzzle(state, 'light_great_lamp');
      finishNight(state);
      return;
    }
    case 'read_logbook':
      narrate(state, 'Keeper\'s Logbook', [
        '"The lamps like their order. Square first, Great last. Light them in their turn and the town holds together."',
        '"If the bell rings at midnight and the lamps all burn, the tide turns back. I have seen it once. — Maren, 1976."',
      ]);
      return;
    case 'look_window': {
      const count = lampsLitCount(state);
      narrate(state, 'Wren', [
        count === 0
          ? 'From up here the town is dark, window by window. Every lamp I light will show from this window.'
          : `From up here I can count them: ${count} of seven lamps burning below, warm as embers. ${7 - count} still dark.`,
      ]);
      return;
    }
    case 'light_lamp_square': lightOneLamp(state, 'square', 'lamp_square'); return;
    case 'light_lamp_workshop': lightOneLamp(state, 'workshop', 'lamp_workshop'); return;
    case 'light_lamp_library': lightOneLamp(state, 'library', 'lamp_library'); return;
    case 'light_lamp_tower': lightOneLamp(state, 'tower', 'lamp_tower'); return;
    case 'light_lamp_pier': lightOneLamp(state, 'pier', 'lamp_pier'); return;
    case 'light_lamp_stairs': lightOneLamp(state, 'stairs', 'lamp_stairs'); return;
    case 'enter_lighthouse': {
      if (!hasItem(state, 'harbour_key')) {
        narrate(state, 'Wren', ['The lighthouse door, iron-bound and locked. The key is out there somewhere — the gull on the pier hoards shiny things.']);
        return;
      }
      state.scene = 'lighthouse';
      state.player.x = 200;
      state.player.y = 620;
      state.player.targetX = null;
      narrate(state, 'Wren', ['The harbour key turns. The door swings open on the long spiral stair — up, up, to the light.']);
      return;
    }
    default:
      narrate(state, 'Wren', ['Nothing happens. Perhaps I need something else first.']);
  }
}

// Using an inventory item on a hotspot.
export function handleUseItem(state, hotspot, itemId) {
  const fail = (line) => narrate(state, 'Wren', [line]);
  switch (hotspot.id) {
    case 'forge':
      if (itemId === 'lantern' && hasFlag(state, 'forge_stoked')) {
        removeItem(state, 'lantern');
        addItem(state, 'lantern_lit');
        solvePuzzle(state, 'light_lantern');
        narrate(state, 'Wren', ['I hold the lantern to the coals — and it catches, warm and gold. My own small sun. Now the lamps.']);
        return;
      }
      if (itemId === 'lantern') { fail('The forge is cold. Stoke it with the bellows first, then the coals will light my lantern.'); return; }
      break;
    case 'gears':
      if (itemId === 'oil_can') { handleHotspot(state, { action: 'oil_gears' }, null); return; }
      if (itemId === 'brass_gear') { handleHotspot(state, { action: 'set_clock' }, null); return; }
      break;
    case 'bram':
      if (itemId === 'twine') {
        removeItem(state, 'twine');
        addItem(state, 'fish');
        setFlag(state, 'bram_trade');
        setFlag(state, 'met_bram');
        solvePuzzle(state, 'bram_trade');
        narrate(state, 'Bram', ['BRAM: Twine! You\'re a lifesaver, Wren. Here — a silver fish, fresh as the moon. The gull will love you for it.']);
        return;
      }
      break;
    case 'gull':
      if (itemId === 'fish') { handleHotspot(state, { action: 'feed_gull' }, null); return; }
      break;
    case 'great_lens':
      if (itemId === 'lens_cloth') { handleHotspot(state, { action: 'clean_lens' }, null); return; }
      break;
    case 'lighthouse_door':
      if (itemId === 'harbour_key') { handleHotspot(state, { action: 'enter_lighthouse' }, null); return; }
      break;
    case 'cabinet':
      if (itemId === 'brass_key') { handleHotspot(state, { action: 'open_cabinet' }, null); return; }
      if (itemId === 'old_key') { fail('The old iron key does not fit the brass lock. The cabinet wants a brass key.'); return; }
      break;
    case 'workbench':
      if (itemId === 'lantern_frame' || itemId === 'wick' || itemId === 'oil_can' || itemId === 'lantern_frame_wick') {
        handleHotspot(state, { action: 'build_lantern' }, null);
        return;
      }
      break;
    case 'oil_barrel':
      if (itemId === 'oil_can_empty') { handleHotspot(state, { action: 'fill_oil' }, null); return; }
      break;
    case 'notice':
      if (itemId === 'star_chart') {
        narrate(state, 'Wren', ['The chart and the board agree, star for star: square, workshop, library, tower, pier, stairs, great.']);
        return;
      }
      break;
    default:
      break;
  }
  const itemName = itemId.replace(/_/g, ' ');
  fail(`The ${itemName} does not belong here. Some things only work where they were made to work.`);
}

// The night ends when the Great Lamp burns. Which ending depends on the lamps.
function finishNight(state) {
  const count = lampsLitCount(state);
  if (count >= 7) state.ending = 'festival';
  else if (count >= 4) state.ending = 'glow';
  else state.ending = 'flame';
  advanceClock(state, 2);
}

export function endingText(state) {
  if (state.ending === 'festival') {
    return {
      title: 'THE FESTIVAL OF LIGHTS',
      body: 'All seven lamps burn, and the Great Lamp turns its beam across the harbour. The tide turns back. Below, Emberwick glows window by window — and Maren is already ringing the festival bell.',
    };
  }
  if (state.ending === 'glow') {
    return {
      title: 'THE TOWN GLOWS',
      body: 'The Great Lamp burns, and most of the town with it. A few lamps stay dark, but the harbour is lit enough to find its way home. Next festival, Wren promises, all seven.',
    };
  }
  return {
    title: 'A SINGLE FLAME',
    body: 'The Great Lamp burns alone above a dark town. It is a beginning, not an end — the other lamps are still out there, waiting for their keeper to come back tomorrow night.',
  };
}
