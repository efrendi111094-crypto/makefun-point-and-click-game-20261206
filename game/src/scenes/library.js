// scenes/library.js — Emberwick Lantern: the Old Library.
// Dust, tall shelves, and Ink the ghost librarian. The star chart hangs on
// the top shelf; the cabinet keeps a gear and a cloth behind a brass key.
import { GROUND_Y, PALETTE } from '../config.js';
import { paintGlow, paintGround, paintHotspotRing } from '../paint.js';
import { hasFlag, hasItem } from '../state.js';

export const LIBRARY = {
  id: 'library',
  name: 'Old Library',
  tagline: 'Two hundred years of dust, and one ghost who minds it.',
  exits: [
    { id: 'to_square', label: 'Harbour Square', x: 52, y: 380, target: 'square', spawn: { x: 1150, y: 620 } },
  ],
  hotspots: [
    { id: 'ink', label: 'Ink, the Librarian', verb: 'Talk', x: 300, y: 520, r: 48, anchor: { x: 380, y: 620 }, action: 'talk_ink' },
    { id: 'ladder', label: 'Ladder', verb: 'Move', x: 620, y: 430, r: 44, anchor: { x: 620, y: 620 }, action: 'move_ladder' },
    { id: 'bookshelf', label: 'Top Shelf', verb: 'Reach', x: 620, y: 220, r: 46, anchor: { x: 620, y: 620 }, action: 'take_chart' },
    { id: 'desk', label: 'Ink\'s Desk', verb: 'Look', x: 900, y: 520, r: 46, anchor: { x: 880, y: 620 }, action: 'light_candle' },
    { id: 'cabinet', label: 'Old Cabinet', verb: 'Open', x: 1120, y: 420, r: 46, anchor: { x: 1060, y: 620 }, action: 'open_cabinet' },
    { id: 'lamp_library', label: 'Reading Lamp', verb: 'Light', x: 150, y: 320, r: 38, anchor: { x: 190, y: 620 }, action: 'light_lamp_library' },
  ],
  paint(ctx, state, time) {
    const g = ctx.createLinearGradient(0, 0, 0, 700);
    g.addColorStop(0, '#1a1426');
    g.addColorStop(1, '#2c2138');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 700);
    paintGround(ctx, '#4a3a30', '#2c211a');
    // Tall shelves along the back wall.
    for (let s = 0; s < 3; s++) {
      const sx = 480 + s * 200;
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(sx, 120, 170, 420);
      const colors = ['#7e3a1e', '#2c4a6e', '#5c6e2e', '#8a5a34', '#6e2e4a'];
      for (let row = 0; row < 4; row++) {
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = colors[(i + row + s) % colors.length];
          const bx = sx + 12 + i * 19;
          const bh = 52 + ((i * 7 + row * 3) % 18);
          ctx.fillRect(bx, 168 + row * 96 + (70 - bh), 15, bh);
        }
        ctx.fillStyle = PALETTE.wood;
        ctx.fillRect(sx + 6, 168 + row * 96 + 70, 158, 8);
      }
    }
    // The star chart, pinned high on the middle shelf.
    const chartTaken = hasFlag(state, 'took_chart');
    if (!chartTaken) {
      ctx.save();
      ctx.translate(620, 150);
      ctx.fillStyle = PALETTE.parchment;
      ctx.fillRect(-30, -22, 60, 44);
      ctx.strokeStyle = '#8a7a5c';
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -22, 60, 44);
      ctx.fillStyle = '#1c1a26';
      [[-16, -8], [0, -14], [16, -4], [-8, 10], [12, 12]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(0, -14); ctx.lineTo(16, -4); ctx.lineTo(12, 12); ctx.lineTo(-8, 10); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    // Ladder: by the door at first, under the chart once moved.
    const ladderMoved = hasFlag(state, 'ladder_moved');
    const lx = ladderMoved ? 600 : 1180;
    ctx.save();
    ctx.translate(lx, 0);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(-14, 180); ctx.moveTo(34, 620); ctx.lineTo(48, 180); ctx.stroke();
    ctx.lineWidth = 5;
    for (let r = 0; r < 6; r++) {
      const y = 560 - r * 62;
      ctx.beginPath(); ctx.moveTo(-7 + r * 2, y); ctx.lineTo(41 - r * 2, y); ctx.stroke();
    }
    ctx.restore();
    // Ink's desk with the candle.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(820, 520, 180, 16);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(834, 536, 12, 90);
    ctx.fillRect(974, 536, 12, 90);
    // Books stacked on the desk.
    ctx.fillStyle = '#7e3a1e'; ctx.fillRect(840, 496, 60, 24);
    ctx.fillStyle = '#2c4a6e'; ctx.fillRect(846, 474, 52, 22);
    // The candle: unlit, then lit.
    const candleLit = hasFlag(state, 'candle_lit');
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(950, 488, 12, 32);
    if (candleLit) {
      paintGlow(ctx, 956, 482, 90, 0.8);
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath(); ctx.ellipse(956, 480, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    // The brass key glints behind the candle once it is lit.
    if (candleLit && !hasFlag(state, 'took_brass_key')) {
      const glint = 0.5 + 0.4 * Math.sin(time / 300);
      ctx.save();
      ctx.globalAlpha = glint;
      ctx.fillStyle = PALETTE.amberHot;
      ctx.beginPath(); ctx.arc(986, 506, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // The old cabinet, right.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1060, 340, 120, 220);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(1070, 350, 100, 90);
    ctx.fillRect(1070, 450, 100, 100);
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 2;
    ctx.strokeRect(1070, 350, 100, 90);
    ctx.strokeRect(1070, 450, 100, 100);
    ctx.fillStyle = hasFlag(state, 'cabinet_open') ? '#8a7a5c' : '#d9a441';
    ctx.beginPath(); ctx.arc(1160, 400, 5, 0, Math.PI * 2); ctx.fill();
    if (hasFlag(state, 'cabinet_open')) {
      // Open doors show the gear and cloth inside.
      ctx.fillStyle = '#1c1a26';
      ctx.fillRect(1070, 350, 100, 90);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.arc(1100, 395, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.ghost;
      ctx.fillRect(1130, 380, 26, 26);
    }
    // Ink the ghost, floating by the desk.
    const ix = 300;
    const iy = 540 + Math.sin(time / 800) * 6;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = PALETTE.ghost;
    ctx.beginPath();
    ctx.moveTo(ix - 26, iy + 20);
    ctx.quadraticCurveTo(ix - 30, iy - 50, ix, iy - 62);
    ctx.quadraticCurveTo(ix + 30, iy - 50, ix + 26, iy + 20);
    ctx.quadraticCurveTo(ix + 13, iy + 10, ix, iy + 20);
    ctx.quadraticCurveTo(ix - 13, iy + 10, ix - 26, iy + 20);
    ctx.fill();
    ctx.fillStyle = '#1c1a26';
    ctx.beginPath(); ctx.arc(ix - 8, iy - 38, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ix + 8, iy - 38, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1c1a26';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ix, iy - 28, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
    // Reading lamp, left wall.
    const lit = !!state.lampsLit.library;
    if (lit) paintGlow(ctx, 150, 320, 140, 0.9);
    ctx.strokeStyle = '#1c1a26';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(150, 200); ctx.lineTo(150, 300); ctx.stroke();
    ctx.fillStyle = '#2a2438';
    ctx.beginPath(); ctx.moveTo(128, 300); ctx.lineTo(172, 300); ctx.lineTo(160, 330); ctx.lineTo(140, 330); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit ? PALETTE.amberHot : '#4a4460';
    ctx.beginPath(); ctx.ellipse(150, 330, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    // Exit back.
    ctx.save();
    ctx.fillStyle = 'rgba(16, 20, 46, 0.72)';
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.font = 'bold 14px Georgia, serif';
    const label = '‹ Harbour Square';
    const w = ctx.measureText(label).width + 28;
    ctx.beginPath(); ctx.roundRect(80 - w / 2, 364, w, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.amberHot;
    ctx.textAlign = 'center';
    ctx.fillText(label, 80, 384);
    ctx.restore();
    for (const h of LIBRARY.hotspots) {
      if (h.id === 'bookshelf' && chartTaken) continue;
      if (h.id === 'ladder' && ladderMoved) continue;
      paintHotspotRing(ctx, h.x, h.y, h.r, time, state.hovered === h.id);
    }
  },
};
