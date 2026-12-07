// input.js — Emberwick Lantern: mouse, touch and keys.
// One click does the whole job: Wren walks to what you clicked and then uses
// it, so walking and using answer at once. The cursor always says what will
// answer back: Talk, Take, Light, Walk, or Use.
import { GAME_HEIGHT, GAME_WIDTH, INVENTORY_TOP } from './config.js';
import { exitAt, hotspotAt, currentScene } from './scenes/index.js';
import { findCombine, itemDef } from './items.js';
import { addItem, hasItem, removeItem } from './state.js';
import { playClick, playPickup } from './audio.js';

export function attachInput(canvas, state, hooks) {
  state.mouse = { x: -1, y: -1 };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * GAME_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * GAME_HEIGHT,
    };
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY_TOP + 14 || y > INVENTORY_TOP + 86) return -1;
    const startX = 16;
    const slotW = 64;
    const idx = Math.floor((x - startX) / slotW);
    if (idx < 0 || idx >= state.inventory.length) return -1;
    return idx;
  }

  function updateHover(pos) {
    state.mouse = pos;
    if (state.dialogue || state.ending) {
      state.hovered = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    const slot = inventorySlotAt(pos.x, pos.y);
    if (slot >= 0) {
      state.hovered = `item:${state.inventory[slot]}`;
      canvas.style.cursor = 'pointer';
      return;
    }
    const hot = hotspotAt(state, pos.x, pos.y);
    if (hot) {
      state.hovered = hot.id;
      canvas.style.cursor = 'pointer';
      return;
    }
    const exit = exitAt(state, pos.x, pos.y);
    if (exit) {
      state.hovered = `exit:${exit.id}`;
      canvas.style.cursor = 'pointer';
      return;
    }
    state.hovered = null;
    canvas.style.cursor = 'default';
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(toGameCoords(event));
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toGameCoords(event);
    state.mouse = pos;
    hooks.onPointerDown(pos);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.journalOpen) {
      state.journalOpen = false;
    } else if (event.key === 'j' || event.key === 'J') {
      state.journalOpen = !state.journalOpen;
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.toggleMute();
    }
  });
}

// Decide what a click does. Called by main.js with the game coordinates.
export function handleClick(state, pos, hooks) {
  const { x, y } = pos;

  // The ending screen: only the Play Again button answers.
  if (state.ending) {
    if (x >= 540 && x <= 740 && y >= 640 && y <= 690) hooks.restart();
    return;
  }

  // Top bar buttons: Journal centred at 1065, Sound centred at 1195.
  if (y < 56) {
    if (x >= 1015 && x <= 1115) { state.journalOpen = !state.journalOpen; playClick(); return; }
    if (x >= 1140 && x <= 1255) { hooks.toggleMute(); playClick(); return; }
    return;
  }

  // A dialogue is open: the click advances it.
  if (state.dialogue) {
    hooks.advanceDialogue();
    return;
  }

  // The journal panel: a click anywhere closes it.
  if (state.journalOpen) {
    state.journalOpen = false;
    return;
  }

  // The inventory strip.
  if (y >= INVENTORY_TOP) {
    handleInventoryClick(state, x, y);
    return;
  }

  // An exit: walk to it, then change scene.
  const exit = exitAt(state, x, y);
  if (exit) {
    state.pending = null;
    state.pendingExit = exit;
    state.player.targetX = exit.x;
    state.player.targetY = 620;
    playClick();
    return;
  }

  // A hotspot: walk to its anchor, then do it (with the selected item, if any).
  const hot = hotspotAt(state, x, y);
  if (hot) {
    state.pendingExit = null;
    state.pending = { hotspot: hot, useItem: state.selectedItem };
    state.player.targetX = hot.anchor.x;
    state.player.targetY = hot.anchor.y;
    if (state.selectedItem) state.selectedItem = null;
    playClick();
    return;
  }

  // Open ground: just walk there.
  state.pending = null;
  state.pendingExit = null;
  state.player.targetX = Math.max(40, Math.min(1240, x));
  state.player.targetY = Math.max(560, Math.min(660, y));
}

function handleInventoryClick(state, x, y) {
  const startX = 16;
  const slotW = 64;
  if (y < INVENTORY_TOP + 14 || y > INVENTORY_TOP + 86) return;
  const idx = Math.floor((x - startX) / slotW);
  if (idx < 0 || idx >= state.inventory.length) return;
  const clicked = state.inventory[idx];
  if (state.selectedItem && state.selectedItem !== clicked) {
    // Try to combine the two items.
    const recipe = findCombine(state.selectedItem, clicked);
    if (recipe) {
      const a = state.selectedItem;
      const b = clicked;
      removeItem(state, a);
      removeItem(state, b);
      addItem(state, recipe.result);
      state.selectedItem = null;
      if (recipe.result === 'lantern') {
        addItem(state, 'oil_can_empty');
        state.toast = 'Lantern built — frame, wick and oil. Now a flame from the forge.';
      } else {
        state.toast = `${recipe.resultName} — now it needs oil from the barrel.`;
      }
      state.toastUntil = Date.now() + 2600;
      playPickup();
      return;
    }
    state.toast = `The ${itemDef(state.selectedItem).name} and the ${itemDef(clicked).name} do not fit together.`;
    state.toastUntil = Date.now() + 2600;
    state.selectedItem = null;
    return;
  }
  state.selectedItem = state.selectedItem === clicked ? null : clicked;
  playClick();
}

// What the cursor says right now: verb + label near the mouse.
export function hoverLabel(state) {
  if (!state.hovered) return null;
  if (state.hovered.startsWith('item:')) {
    const id = state.hovered.slice(5);
    return { verb: hasItem(state, id) ? itemDef(id).name : '', hint: itemDef(id).hint };
  }
  if (state.hovered.startsWith('exit:')) {
    const exitId = state.hovered.slice(5);
    const exit = currentScene(state).exits.find((e) => e.id === exitId);
    return { verb: 'Go to', hint: exit ? exit.label : exitId };
  }
  const hot = hotspotAt(state, state.mouse.x, state.mouse.y);
  if (hot) return { verb: state.selectedItem ? 'Use' : hot.verb, hint: hot.label };
  return null;
}
