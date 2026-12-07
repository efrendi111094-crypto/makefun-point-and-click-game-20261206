// scenes/square.js — Emberwick Lantern: the Harbour Square.
// The hub of the game. Maren waits by the first lamp, Soot the cat guards a
// loose cobble, the notice board lists the lamp order, and three ways lead
// out: workshop, library, pier.
import { GROUND_Y, PALETTE } from '../config.js';
import { paintGround, paintHotspotRing, paintHouse, paintLampPost, paintNightSky, paintSignPost } from '../paint.js';
import { drawCat } from '../character.js';
import { hasFlag } from '../state.js';

export const SQUARE = {
  id: 'square',
  name: 'Harbour Square',
  tagline: 'The heart of Emberwick, dark but for the moon.',
  exits: [
    { id: 'to_workshop', label: 'Lantern Workshop', x: 52, y: 380, target: 'workshop', spawn: { x: 1150, y: 620 } },
    { id: 'to_library', label: 'Old Library', x: 1228, y: 380, target: 'library', spawn: { x: 130, y: 620 } },
    { id: 'to_pier', label: 'Harbour Pier', x: 640, y: 660, target: 'pier', spawn: { x: 640, y: 620 } },
  ],
  hotspots: [
    { id: 'maren', label: 'Maren, the Keeper', verb: 'Talk', x: 812, y: 560, r: 46, anchor: { x: 740, y: 620 }, action: 'talk_maren' },
    { id: 'lamp_square', label: 'Square Lamp', verb: 'Light', x: 985, y: 500, r: 40, anchor: { x: 930, y: 620 }, action: 'light_lamp_square' },
    { id: 'notice', label: 'Notice Board', verb: 'Read', x: 560, y: 500, r: 44, anchor: { x: 560, y: 630 }, action: 'read_notice' },
    { id: 'fountain', label: 'Old Fountain', verb: 'Look', x: 330, y: 560, r: 52, anchor: { x: 400, y: 630 }, action: 'look_fountain' },
    { id: 'cat', label: 'Soot the Cat', verb: 'Pet', x: 452, y: 628, r: 30, anchor: { x: 500, y: 630 }, action: 'pet_cat' },
    { id: 'chalk', label: 'Chalk', verb: 'Take', x: 180, y: 668, r: 22, anchor: { x: 220, y: 640 }, action: 'take_chalk' },
    { id: 'lighthouse_door', label: 'Lighthouse Door', verb: 'Unlock', x: 1180, y: 520, r: 46, anchor: { x: 1120, y: 620 }, action: 'enter_lighthouse' },
  ],
  paint(ctx, state, time) {
    paintNightSky(ctx, time);
    // Rooftops behind the square.
    paintHouse(ctx, 30, 470, 190, 178, PALETTE.roof, [0, 1]);
    paintHouse(ctx, 1060, 460, 190, 188, PALETTE.roofDark, [1]);
    // Distant lighthouse silhouette across the water, top right.
    ctx.save();
    ctx.fillStyle = '#1a2044';
    ctx.beginPath();
    ctx.moveTo(1150, 300); ctx.lineTo(1178, 300); ctx.lineTo(1172, 180); ctx.lineTo(1156, 180); ctx.closePath(); ctx.fill();
    ctx.fillStyle = state.lampsLit.great ? PALETTE.amberHot : '#3a3550';
    ctx.fillRect(1152, 168, 24, 14);
    ctx.restore();
    paintGround(ctx, '#3d3450', '#241f33');
    // Fountain: stone basin, still water, a moonlit spout.
    ctx.save();
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.beginPath(); ctx.ellipse(330, 600, 84, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c4a6e';
    ctx.beginPath(); ctx.ellipse(330, 596, 70, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(246, 234, 208, 0.25)';
    ctx.beginPath(); ctx.ellipse(318, 592, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(322, 540, 16, 56);
    ctx.beginPath(); ctx.arc(330, 536, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(180, 210, 235, 0.8)';
    ctx.fillRect(328, 548, 4, 40);
    ctx.restore();
    // Notice board.
    paintSignPost(ctx, 560, 620, 'LAMPS');
    // The square lamp post.
    paintLampPost(ctx, 945, GROUND_Y, !!state.lampsLit.square, time);
    // Maren: grey shawl, white hair bun, walking stick.
    const mx = 812;
    const my = 620;
    ctx.save();
    ctx.translate(mx, my);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 4, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e6a80';
    ctx.beginPath(); ctx.moveTo(-5, -58); ctx.quadraticCurveTo(-18, -28, -15, 0); ctx.lineTo(15, 0); ctx.quadraticCurveTo(18, -28, 5, -58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.arc(0, -66, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.arc(0, -76, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(18, -58); ctx.lineTo(20, 2); ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath(); ctx.arc(20, -58, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Soot the cat, by the fountain — or trotting after Wren.
    if (!state.catFollows) drawCat(ctx, 452, 640, time, false);
    else drawCat(ctx, state.player.x - 46 * state.player.facing, state.player.y + 8, time, true);
    // Chalk, until taken.
    if (!hasFlag(state, 'took_chalk')) {
      ctx.save();
      ctx.fillStyle = '#f3e6c8';
      ctx.translate(180, 668);
      ctx.rotate(-0.5);
      ctx.fillRect(-14, -3, 28, 6);
      ctx.restore();
    }
    // The lighthouse door: an iron-bound arch at the square's far side.
    ctx.save();
    ctx.fillStyle = '#3a3550';
    ctx.beginPath();
    ctx.moveTo(1130, 620); ctx.lineTo(1130, 480);
    ctx.quadraticCurveTo(1180, 430, 1230, 480);
    ctx.lineTo(1230, 620);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1a26';
    ctx.beginPath();
    ctx.moveTo(1150, 620); ctx.lineTo(1150, 500);
    ctx.quadraticCurveTo(1180, 462, 1210, 500);
    ctx.lineTo(1210, 620);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5c5648';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1180, 500); ctx.lineTo(1180, 620); ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(1170, 560, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1190, 560, 4, 0, Math.PI * 2); ctx.fill();
    // Loose cobble glints once the cat shows it.
    if (hasFlag(state, 'pet_cat') && !hasFlag(state, 'took_old_key')) {
      const glint = 0.4 + 0.4 * Math.sin(time / 300);
      ctx.save();
      ctx.globalAlpha = glint;
      ctx.fillStyle = PALETTE.amberHot;
      ctx.beginPath(); ctx.arc(452, 660, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Exit markers.
    drawExit(ctx, 80, 380, '‹ Workshop');
    drawExit(ctx, 1200, 380, 'Library ›');
    drawExit(ctx, 640, 660, 'Pier ↓');
    // Hotspot rings for the hovered / pending hotspot.
    paintHotspotRings(ctx, state, time);
  },
};

function drawExit(ctx, x, y, label) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 20, 46, 0.72)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  const w = ctx.measureText(label).width + 28;
  ctx.font = 'bold 14px Georgia, serif';
  const ww = ctx.measureText(label).width + 28;
  ctx.beginPath();
  ctx.roundRect(x - ww / 2, y - 16, ww, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amberHot;
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 5);
  ctx.restore();
}

function paintHotspotRings(ctx, state, time) {
  for (const h of SQUARE.hotspots) {
    if (h.id === 'chalk' && hasFlag(state, 'took_chalk')) continue;
    if (h.id === 'cat' && state.catFollows) continue;
    const active = state.hovered === h.id;
    paintHotspotRing(ctx, h.x, h.y, h.r, time, active);
  }
}
