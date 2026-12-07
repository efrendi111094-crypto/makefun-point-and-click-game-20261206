// main.js — Emberwick Lantern: boot, the game loop, and the render order.
// The scene paints first, then Wren walks across it, then the HUD, the
// dialogue, the journal and the ending draw over the top.
import { GAME_HEIGHT, GAME_WIDTH } from './config.js';
import { createGameState, hasItem, lampsLitCount } from './state.js';
import { currentScene } from './scenes/index.js';
import { drawWren, updateWalk } from './character.js';
import { attachInput, handleClick } from './input.js';
import { handleHotspot } from './puzzles.js';
import { talkMaren } from './dialogue.js';
import { drawDialogue, drawEnding, drawHoverLabel, drawInventory, drawJournal, drawTopBar, drawToast } from './hud.js';
import { applySave, clearSave, loadGame, saveGame } from './save.js';
import { stageShot } from './shots.js';
import { isMuted, playBell, playLampLight, playPickup, playStep, playSuccess, playTalk, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createGameState();
let lastTime = performance.now();
let lastStepAt = 0;
let prevLamps = 0;
let prevPuzzles = 0;
let prevBell = false;
let saveTimer = 0;

function sceneMeta() {
  const scene = currentScene(state);
  state.sceneName = scene.name;
  state.sceneTagline = scene.tagline;
}

function restart() {
  const muted = state.muted;
  state = createGameState();
  state.muted = muted;
  setMuted(muted);
  clearSave();
  prevLamps = 0;
  prevPuzzles = 0;
  prevBell = false;
  sceneMeta();
  startIntro();
}

function startIntro() {
  if (state.introDone) return;
  handleHotspot(state, { action: 'talk_maren' }, null);
}

function advanceDialogue() {
  const d = state.dialogue;
  if (!d) return;
  if (d.shown < d.lines[d.index].length) {
    d.shown = d.lines[d.index].length;
    return;
  }
  d.index += 1;
  if (d.index >= d.lines.length) {
    state.dialogue = null;
    return;
  }
  d.shown = 0;
  playTalk();
}

function toggleMute() {
  state.muted = !state.muted;
  setMuted(state.muted);
}

const hooks = {
  onPointerDown(pos) {
    handleClick(state, pos, hooks);
  },
  advanceDialogue,
  toggleMute,
  restart,
};

attachInput(canvas, state, hooks);

function changeScene(target, spawn) {
  state.scene = target;
  state.player.x = spawn.x;
  state.player.y = spawn.y;
  state.player.targetX = null;
  state.player.targetY = null;
  state.pending = null;
  state.pendingExit = null;
  sceneMeta();
  saveGame(state);
}

function update(dt, now) {
  // The typewriter: letters appear while a dialogue line is showing.
  if (state.dialogue) {
    const d = state.dialogue;
    const line = d.lines[d.index] || '';
    if (d.shown < line.length) {
      d.shown = Math.min(line.length, d.shown + dt * 0.045);
    }
  }

  updateWalk(state.player, dt);

  // Footsteps while walking.
  if (state.player.walking && now - lastStepAt > 260) {
    lastStepAt = now;
    playStep();
  }

  // Arrived at a hotspot: do the thing.
  if (state.player.targetX === null && state.pending) {
    const pending = state.pending;
    state.pending = null;
    handleHotspot(state, pending.hotspot, pending.useItem);
    saveGame(state);
  }

  // Arrived at an exit: change scene.
  if (state.player.targetX === null && state.pendingExit) {
    const exit = state.pendingExit;
    state.pendingExit = null;
    changeScene(exit.target, exit.spawn);
  }

  // Sounds for what just changed.
  const lamps = lampsLitCount(state);
  if (lamps > prevLamps) {
    playLampLight();
    if (lamps === 7) playSuccess();
  } else if (state.puzzlesSolved > prevPuzzles) {
    playPickup();
  }
  prevLamps = lamps;
  prevPuzzles = state.puzzlesSolved;
  if (state.flags.bell_rung && !prevBell) playBell();
  prevBell = !!state.flags.bell_rung;

  // Autosave, at most once every few seconds while playing.
  saveTimer += dt;
  if (saveTimer > 5000) {
    saveTimer = 0;
    if (!state.ending) saveGame(state);
  }
}

function render(now) {
  const scene = currentScene(state);
  scene.paint(ctx, state, now);
  const hasLit = hasItem(state, 'lantern_lit');
  drawWren(ctx, state.player, now, hasLit);
  drawTopBar(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state, now);
  drawToast(ctx, state);
  drawJournal(ctx, state);
  drawHoverLabel(ctx, state);
  drawEnding(ctx, state);
}

function frame(now) {
  const dt = Math.min(100, now - lastTime);
  lastTime = now;
  sceneMeta();
  update(dt, now);
  render(now);
  requestAnimationFrame(frame);
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const fresh = params.get('new') === '1';
  if (shot) {
    // A staged screenshot: no save, no intro, exactly this moment.
    stageShot(state, shot);
  } else if (!fresh) {
    const saved = loadGame();
    if (saved) applySave(state, saved);
    setMuted(state.muted);
  }
  sceneMeta();
  prevLamps = lampsLitCount(state);
  prevPuzzles = state.puzzlesSolved;
  prevBell = !!state.flags.bell_rung;
  if (!shot && !state.introDone) startIntro();
  requestAnimationFrame(frame);
}

// The playtest handle: the screenshot script drives the real game through it.
window.__emberwick = {
  get state() {
    return state;
  },
  click(x, y) {
    handleClick(state, { x, y }, hooks);
  },
  advanceDialogue,
  restart,
  restage() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) stageShot(state, shot);
  },
  snapshot() {
    return {
      scene: state.scene,
      lampsLit: lampsLitCount(state),
      puzzlesSolved: state.puzzlesSolved,
      inventory: [...state.inventory],
      flags: Object.keys(state.flags).filter((k) => state.flags[k]),
      dialogueOpen: !!state.dialogue,
      ending: state.ending,
      player: { x: Math.round(state.player.x), y: Math.round(state.player.y) },
    };
  },
};

boot();
