// hud.js — Emberwick Lantern: everything drawn over the scene.
// The top bar (scene, clock, lamps, buttons), the inventory strip, the
// dialogue box with its typewriter, the journal, toasts, and the ending.
import { GAME_WIDTH, INVENTORY_TOP, PALETTE, TOTAL_LAMPS, TOTAL_PUZZLES } from './config.js';
import { clockText, lampsLitCount, objectives } from './state.js';
import { drawItemIcon, itemDef } from './items.js';
import { endingText } from './puzzles.js';
import { hoverLabel } from './input.js';
import { isMuted } from './audio.js';

export function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 20, 46, 0.88)';
  ctx.fillRect(0, 0, GAME_WIDTH, 56);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(0, 56, GAME_WIDTH, 2);
  // Scene name.
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  const nameW = ctx.measureText(state.sceneName || '').width;
  ctx.fillText(state.sceneName || '', 18, 36);
  ctx.fillStyle = 'rgba(243, 230, 200, 0.65)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.sceneTagline || '', 18 + nameW + 16, 36);
  // Clock + lamps, right side, fixed slots so nothing overlaps.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`Lamps ${lampsLitCount(state)}/${TOTAL_LAMPS}`, 800, 36);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(clockText(state), 920, 36);
  // Buttons: Journal, Sound.
  drawTopButton(ctx, 1065, 'Journal (J)');
  drawTopButton(ctx, 1195, isMuted() ? 'Sound off (M)' : 'Sound on (M)');
  ctx.restore();
}

function drawTopButton(ctx, x, label) {
  ctx.save();
  ctx.font = '13px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(255, 184, 77, 0.14)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, 12, w, 32, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.textAlign = 'center';
  ctx.fillText(label, x, 33);
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 20, 46, 0.92)';
  ctx.fillRect(0, INVENTORY_TOP, GAME_WIDTH, 100);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(0, INVENTORY_TOP, GAME_WIDTH, 2);
  ctx.fillStyle = 'rgba(243, 230, 200, 0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — click an item, then click where to use it', 16, INVENTORY_TOP + 12);
  // Puzzle progress, right side.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`${state.puzzlesSolved}/${TOTAL_PUZZLES} puzzles solved`, GAME_WIDTH - 18, INVENTORY_TOP + 12);
  // Slots.
  state.inventory.forEach((itemId, i) => {
    const x = 16 + i * 64;
    const y = INVENTORY_TOP + 16;
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? 'rgba(255, 184, 77, 0.35)' : 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = selected ? PALETTE.amberHot : 'rgba(243, 230, 200, 0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, 56, 56, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, itemId, x + 6, y + 6);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemDef(itemId).name, x + 28, y + 70);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(243, 230, 200, 0.5)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Empty pockets. The town is full of things to find — click the glowing rings.', 16, INVENTORY_TOP + 52);
  }
  // Selected item hint.
  if (state.selectedItem) {
    ctx.fillStyle = PALETTE.amberHot;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(itemDef(state.selectedItem).hint, GAME_WIDTH - 18, INVENTORY_TOP + 52);
  }
  ctx.restore();
}

export function drawDialogue(ctx, state, time) {
  const d = state.dialogue;
  if (!d) return;
  ctx.save();
  // The dialogue sits at the top of the play area, so the scene, the
  // character and the hotspots stay visible beneath it while anyone speaks.
  const boxX = 90;
  const boxY = 70;
  const boxW = 820;
  const boxH = 130;
  ctx.fillStyle = 'rgba(16, 20, 46, 0.94)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();
  // Speaker.
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, boxX + 26, boxY + 30);
  // Typewriter text.
  const line = d.lines[d.index] || '';
  const shown = line.slice(0, d.shown);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '18px Georgia, serif';
  wrapText(ctx, shown, boxX + 26, boxY + 58, boxW - 52, 24);
  // Continue hint, blinking.
  if (d.shown >= line.length) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time / 350);
    ctx.fillStyle = PALETTE.amberHot;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(d.index < d.lines.length - 1 ? 'click to continue ▸' : 'click to close ✕', boxX + boxW - 26, boxY + boxH - 16);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

export function drawJournal(ctx, state) {
  if (!state.journalOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 30, 0.72)';
  ctx.fillRect(0, 0, GAME_WIDTH, 800);
  const w = 620;
  const h = 420;
  const x = (GAME_WIDTH - w) / 2;
  const y = 140;
  ctx.fillStyle = '#1c1a26';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Wren\'s Journal', x + 28, y + 44);
  ctx.fillStyle = 'rgba(243, 230, 200, 0.65)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`The night so far: ${state.puzzlesSolved}/${TOTAL_PUZZLES} puzzles, ${lampsLitCount(state)}/${TOTAL_LAMPS} lamps lit`, x + 28, y + 70);
  ctx.font = '16px Georgia, serif';
  let cy = y + 112;
  for (const obj of objectives(state)) {
    ctx.fillStyle = obj.done ? '#7ec98a' : PALETTE.parchment;
    ctx.fillText(obj.done ? '✓' : '○', x + 28, cy);
    ctx.fillStyle = obj.done ? 'rgba(243, 230, 200, 0.55)' : PALETTE.parchment;
    ctx.fillText(obj.label, x + 56, cy);
    cy += 34;
  }
  ctx.fillStyle = 'rgba(243, 230, 200, 0.6)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Click anywhere to close. J opens this journal; M mutes the sound.', x + 28, y + h - 24);
  ctx.restore();
}

export function drawToast(ctx, state) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 36;
  const x = (GAME_WIDTH - w) / 2;
  ctx.fillStyle = 'rgba(16, 20, 46, 0.92)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, 76, w, 38, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, GAME_WIDTH / 2, 101);
  ctx.restore();
}

export function drawHoverLabel(ctx, state) {
  if (state.dialogue || state.ending || !state.mouse) return;
  const label = hoverLabel(state);
  if (!label || !label.hint) return;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const text = `${label.verb}: ${label.hint}`;
  const w = ctx.measureText(text).width + 20;
  let x = state.mouse.x + 18;
  let y = state.mouse.y + 16;
  if (x + w > GAME_WIDTH - 8) x = state.mouse.x - w - 12;
  if (y > 660) y = state.mouse.y - 34;
  ctx.fillStyle = 'rgba(16, 20, 46, 0.9)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 28, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 10, y + 19);
  ctx.restore();
}

export function drawEnding(ctx, state) {
  if (!state.ending) return;
  const end = endingText(state);
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 30, 0.88)';
  ctx.fillRect(0, 0, GAME_WIDTH, 800);
  // A ring of lamplight.
  const cx = GAME_WIDTH / 2;
  const cy = 300;
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
  g.addColorStop(0, 'rgba(255, 184, 77, 0.35)');
  g.addColorStop(1, 'rgba(255, 184, 77, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(end.title, cx, 250);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '19px Georgia, serif';
  wrapTextCentered(ctx, end.body, cx, 310, 760, 28);
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(
    `${lampsLitCount(state)} of ${TOTAL_LAMPS} lamps lit  •  ${state.puzzlesSolved} of ${TOTAL_PUZZLES} puzzles solved  •  finished at ${clockText(state)}`,
    cx,
    470,
  );
  ctx.fillStyle = '#1c1a26';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(540, 640, 200, 50, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Play again', cx, 672);
  ctx.fillStyle = 'rgba(243, 230, 200, 0.6)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Emberwick Lantern — a point and click night in a harbour town.', cx, 730);
  ctx.restore();
}

function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, cy);
}
