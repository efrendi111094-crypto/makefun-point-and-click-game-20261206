// scenes/workshop.js — Emberwick Lantern: Maren's Lantern Workshop.
// Warm wood, a cold forge, and everything a lantern needs: frame on the
// shelf, wick in the drawer, oil in the barrel, coal in the forge.
import { GROUND_Y, PALETTE } from '../config.js';
import { paintGlow, paintGround, paintHotspotRing } from '../paint.js';
import { hasFlag, hasItem } from '../state.js';

export const WORKSHOP = {
  id: 'workshop',
  name: 'Lantern Workshop',
  tagline: 'Warm wood, cold forge, and the smell of lamp oil.',
  exits: [
    { id: 'to_square', label: 'Harbour Square', x: 1228, y: 380, target: 'square', spawn: { x: 130, y: 620 } },
  ],
  hotspots: [
    { id: 'frame_shelf', label: 'Lantern Frames', verb: 'Take', x: 210, y: 330, r: 44, anchor: { x: 250, y: 620 }, action: 'take_frame' },
    { id: 'wick_drawer', label: 'Wick Drawer', verb: 'Take', x: 430, y: 420, r: 40, anchor: { x: 430, y: 620 }, action: 'take_wick' },
    { id: 'oil_barrel', label: 'Oil Barrel', verb: 'Fill', x: 640, y: 480, r: 48, anchor: { x: 640, y: 620 }, action: 'fill_oil' },
    { id: 'workbench', label: 'Workbench', verb: 'Build', x: 880, y: 470, r: 52, anchor: { x: 880, y: 620 }, action: 'build_lantern' },
    { id: 'forge', label: 'Forge', verb: 'Stoke', x: 1120, y: 420, r: 52, anchor: { x: 1060, y: 620 }, action: 'stoke_forge' },
    { id: 'bellows', label: 'Bellows', verb: 'Take', x: 1000, y: 600, r: 30, anchor: { x: 980, y: 630 }, action: 'take_bellows' },
    { id: 'blueprint', label: 'Blueprint', verb: 'Read', x: 760, y: 300, r: 36, anchor: { x: 760, y: 620 }, action: 'read_blueprint' },
    { id: 'lamp_workshop', label: 'Workshop Lamp', verb: 'Light', x: 120, y: 300, r: 38, anchor: { x: 160, y: 620 }, action: 'light_lamp_workshop' },
  ],
  paint(ctx, state, time) {
    // Interior: warm dark wood, no sky.
    const g = ctx.createLinearGradient(0, 0, 0, 700);
    g.addColorStop(0, '#241a12');
    g.addColorStop(1, '#3a2a1a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 700);
    // Plank wall lines.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 120; y < 560; y += 56) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    }
    // Window with the moon outside.
    ctx.fillStyle = '#10142e';
    ctx.fillRect(560, 90, 160, 130);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath(); ctx.arc(660, 140, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 6;
    ctx.strokeRect(560, 90, 160, 130);
    ctx.beginPath(); ctx.moveTo(640, 90); ctx.lineTo(640, 220); ctx.moveTo(560, 155); ctx.lineTo(720, 155); ctx.stroke();
    paintGround(ctx, '#4a3423', '#2c1e12');
    // Shelf with lantern frames, left.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(140, 300, 150, 12);
    ctx.fillRect(140, 380, 150, 12);
    for (let i = 0; i < 3; i++) {
      const fx = 165 + i * 46;
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(fx, 262, 26, 36);
      ctx.beginPath(); ctx.moveTo(fx + 13, 256); ctx.arc(fx + 13, 258, 6, Math.PI, 0); ctx.stroke();
    }
    // Hanging workshop lamp.
    const lit = !!state.lampsLit.workshop;
    if (lit) paintGlow(ctx, 120, 300, 150, 0.9);
    ctx.strokeStyle = '#1c1a26';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(120, 180); ctx.lineTo(120, 282); ctx.stroke();
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(106, 282, 28, 34);
    ctx.fillStyle = lit ? PALETTE.amberHot : '#4a4460';
    ctx.fillRect(110, 286, 20, 26);
    // Wick drawer cabinet.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(380, 380, 110, 150);
    ctx.fillStyle = PALETTE.wood;
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(388, 390 + r * 46, 94, 38);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.arc(435, 409 + r * 46, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.wood;
    }
    // Oil barrel.
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath(); ctx.ellipse(640, 470, 52, 66, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(592, 430, 96, 10);
    ctx.fillRect(592, 500, 96, 10);
    ctx.fillStyle = '#1c1a26';
    ctx.beginPath(); ctx.ellipse(640, 408, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.ellipse(640, 408, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Blueprint pinned to the wall.
    ctx.save();
    ctx.translate(760, 300);
    ctx.rotate(0.04);
    ctx.fillStyle = '#2c4a6e';
    ctx.fillRect(-34, -26, 68, 52);
    ctx.strokeStyle = '#cfe8e4';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      ctx.stroke();
    }
    ctx.restore();
    // Workbench with tools.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(800, 470, 170, 16);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(812, 486, 12, 120);
    ctx.fillRect(946, 486, 12, 120);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(830, 470); ctx.lineTo(860, 440); ctx.stroke();
    ctx.fillStyle = '#8a8f99';
    ctx.fillRect(918, 452, 26, 10);
    // The lantern being built sits on the bench once assembled.
    if (hasItem(state, 'lantern') || hasItem(state, 'lantern_lit')) {
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(884, 434, 20, 28);
      if (hasItem(state, 'lantern_lit')) {
        ctx.fillStyle = PALETTE.amberHot;
        ctx.fillRect(887, 437, 14, 22);
      }
    }
    // Forge, right: stone arch, dark mouth, coal glow when stoked.
    ctx.fillStyle = '#5c5648';
    ctx.beginPath();
    ctx.moveTo(1050, 620); ctx.lineTo(1050, 420);
    ctx.quadraticCurveTo(1120, 340, 1190, 420);
    ctx.lineTo(1190, 620);
    ctx.closePath();
    ctx.fill();
    const stoked = hasFlag(state, 'forge_stoked');
    ctx.fillStyle = '#1c1a26';
    ctx.beginPath(); ctx.ellipse(1120, 520, 36, 52, 0, 0, Math.PI * 2); ctx.fill();
    if (stoked) {
      paintGlow(ctx, 1120, 540, 150, 0.85 + 0.1 * Math.sin(time / 260));
      // Glowing coals banked at the bottom of the mouth, with a small flame.
      ctx.fillStyle = '#ff5a2e';
      ctx.beginPath(); ctx.ellipse(1120, 556, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.amberHot;
      ctx.beginPath(); ctx.ellipse(1120, 552, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.ellipse(1120, 540, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Bellows leaning by the forge.
    if (!hasFlag(state, 'took_bellows')) {
      ctx.save();
      ctx.translate(1000, 600);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#8a5a34';
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(30, -6); ctx.lineTo(30, 6); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(30, -8, 12, 16);
      ctx.restore();
    }
    // Exit back to the square.
    ctx.save();
    ctx.fillStyle = 'rgba(16, 20, 46, 0.72)';
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.font = 'bold 14px Georgia, serif';
    const label = 'Harbour Square ›';
    const w = ctx.measureText(label).width + 28;
    ctx.beginPath(); ctx.roundRect(1200 - w / 2, 364, w, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.amberHot;
    ctx.textAlign = 'center';
    ctx.fillText(label, 1200, 384);
    ctx.restore();
    for (const h of WORKSHOP.hotspots) {
      if (h.id === 'bellows' && hasFlag(state, 'took_bellows')) continue;
      if (h.id === 'frame_shelf' && hasFlag(state, 'took_frame')) continue;
      if (h.id === 'wick_drawer' && hasFlag(state, 'took_wick')) continue;
      paintHotspotRing(ctx, h.x, h.y, h.r, time, state.hovered === h.id);
    }
  },
};
