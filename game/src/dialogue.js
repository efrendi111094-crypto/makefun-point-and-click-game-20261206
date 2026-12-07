// dialogue.js — Emberwick Lantern: what the townsfolk say.
// Every conversation reads the flags, so Maren, Ink and Bram remember what
// Wren has already done — and say something different the second time.
import { hasFlag, hasItem, lampsLitCount } from './state.js';

export function startDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0, shown: 0, done: false };
}

export function dialogueDone(state) {
  state.dialogue = null;
}

// Maren, the old lighthouse keeper, waiting by the square lamp.
export function talkMaren(state) {
  const lit = lampsLitCount(state);
  let lines;
  if (!hasFlag(state, 'met_maren')) {
    lines = [
      'MAREN: Wren! There you are. The Great Lamp went dark an hour ago, and now the street lamps are going out one by one.',
      'MAREN: Seven lamps, one night. Build yourself a lantern in my workshop — frame, wick and oil — and light it at the forge.',
      'MAREN: The notice board lists the lamp order. And mind the clock tower: the town bell only rings true at midnight.',
      'WREN: Seven lamps before midnight. I can do this. I have to.',
    ];
  } else if (!hasItem(state, 'lantern_lit') && !hasItem(state, 'lantern')) {
    lines = [
      'MAREN: The workshop, child. Frame from the shelf, wick from the drawer, oil from the barrel. Then the forge coal to light it.',
      'MAREN: A lantern is just a small sun you can carry. Go on.',
    ];
  } else if (lit === 0) {
    lines = [
      'MAREN: That lantern burns bright. Now light the square lamp — and mind the order on the notice board.',
      'MAREN: The lamps like to be lit in their turn. Square first, then the rest.',
    ];
  } else if (lit < 7) {
    lines = [
      `MAREN: ${lit} of seven lamps burning. I can see the town waking up from here, Wren.`,
      'MAREN: The library keeps the star chart, the tower keeps the time, and the pier keeps the harbour key. Keep going.',
    ];
  } else {
    lines = [
      'MAREN: All seven lamps! Look at Emberwick shine. Now climb, child — the Great Lamp is waiting for its keeper.',
      'MAREN: Whatever happens up there, you did this town proud tonight.',
    ];
  }
  startDialogue(state, 'Maren — Lighthouse Keeper', lines);
}

// Ink, the ghost librarian, who has shelved books for two hundred years.
export function talkInk(state) {
  let lines;
  if (!hasFlag(state, 'met_ink')) {
    lines = [
      'INK: Shhh. The books are sleeping. ... Oh. A living one. How novel.',
      'INK: You want the star chart? It hangs on the top shelf, third from the left. The ladder is by the door — I never could reach it, being dead.',
      'INK: The chart shows the lamp order the stars themselves prefer. Read it well, little keeper.',
    ];
  } else if (!hasFlag(state, 'read_chart')) {
    lines = [
      'INK: The ladder, child. Third shelf from the left. The chart will not fetch itself — I have no hands, only opinions.',
    ];
  } else if (!hasFlag(state, 'cabinet_open')) {
    lines = [
      'INK: You read the chart. Good. Now — behind the candle on my desk there is a brass key. The cabinet keeps a gear and a cloth.',
      'INK: Light the candle first. Some drawers only open for the polite.',
    ];
  } else {
    lines = [
      'INK: The gear belongs to the clock tower, the cloth to the lighthouse lens. I have shelved them both for fifty years.',
      'INK: Go on, then. The books will keep. They always do.',
    ];
  }
  startDialogue(state, 'Ink — Ghost Librarian', lines);
}

// Bram, the fisherman, mending nets on the pier.
export function talkBram(state) {
  let lines;
  if (!hasFlag(state, 'met_bram')) {
    lines = [
      'BRAM: Evening, Wren. Tide\'s coming in and my net\'s coming apart. Story of my life.',
      'BRAM: Bring me twine and I\'ll trade you a silver fish, fresh as the moon. The gull over there would sell its own mother for one.',
      'BRAM: And if the gull drops anything shiny — that\'s yours, not mine. I don\'t chase birds.',
    ];
  } else if (!hasFlag(state, 'bram_trade')) {
    lines = [
      'BRAM: Twine, Wren. A coil of it, from the crates if you can find one. Then we talk fish.',
    ];
  } else if (!hasItem(state, 'harbour_key')) {
    lines = [
      'BRAM: That fish is yours now. The gull\'s been eyeing it since you walked in. Feed it and see what it drops.',
      'BRAM: Gulls hoard shiny things the way I hoard excuses.',
    ];
  } else {
    lines = [
      'BRAM: The harbour key! So the old bird finally paid up. The lighthouse door is yours, Wren.',
      'BRAM: Light that lamp and I\'ll tell the whole harbour it was you.',
    ];
  }
  startDialogue(state, 'Bram — Fisherman', lines);
}

// Soot the cat, who says everything with her tail.
export function talkCat(state) {
  let lines;
  if (!hasFlag(state, 'pet_cat')) {
    lines = [
      'SOOT: *The cat winds around your ankles, purring like a small engine.*',
      'SOOT: *She paws at a loose cobble by the fountain — and something iron glints beneath it.*',
      'WREN: An old key, hidden under the square itself. Clever cat.',
    ];
  } else {
    lines = [
      'SOOT: *Soot trots after you now, tail high. Wherever you go, the cat goes.*',
      'SOOT: *She meows once, proudly, as if the whole night were her idea.*',
    ];
  }
  startDialogue(state, 'Soot — Harbour Cat', lines);
}

// One-off narration lines for examines and small actions.
export function narrate(state, speaker, lines) {
  startDialogue(state, speaker, lines);
}
