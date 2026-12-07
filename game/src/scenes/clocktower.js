// scenes/clocktower.js — Emberwick Lantern: the Clock Tower.
// Brass gears, a long pendulum, and a bell rope. The tower keeps the town's
// time — and the bell only rings true when the clock is set to midnight.
import { GROUND_Y, PALETTE } from '../config.js';
import { paintGlow, paintGround, paintHotspotRing } from '../paint.js';
import { hasFlag } from '../state.js';

export const CLOCKTOWER = {
  id: 'clocktower',
  name: 'Clock Tower',
  tagline: 'Brass, dust, and a bell that has waited fifty years.',
  exits: [
    { id: 'to_pier', label: 'Harbour Pier', x: 52, y: 380, target: 'pier', spawn: { x: 1150, y: 620 } },
  ],
  hotspots: [
    { id: 'gears', label: 'Tower Gears', verb: 'Oil', x: 560, y: 380, r: 56, anchor: { x: 560, y: 620 }, action: 'oil_gears' },
    { id: 'clockface', label: 'Clock Face', verb: 'Set', x: 640, y: 180, r: 52, anchor: { x: 640, y: 620 }, action: 'set_clock' },
    { id: 'pendulum', label: 'Pendulum', verb: 'Look', x: 640, y: 480, r: 40, anchor: { x: 640, y: 620 }, action: 'look_pendulum' },
    { id: 'bellrope', label: 'Bell Rope', verb: 'Ring', x: 1060, y: 400, r: 44, anchor: { x: 1000, y: 620 }, action: 'ring_bell' },
    { id: 'pigeon', label: 'Pigeon', verb: 'Look', x: 180, y: 300, r: 34, anchor: { x: 240, y: 620 }, action: 'look_pigeon' },
    { id: 'lamp_tower', label: 'Tower Lamp', verb: 'Light', x: 1180, y: 560, r: 36, anchor: { x: 1120, y: 620 }, action: 'light_lamp_tower' },
  ],
  paint(ctx, state, time) {
    const g = ctx.createLinearGradient(0, 0, 0, 700);
    g.addColorStop(0, '#1c1830');
    g.addColorStop(1, '#33291d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 700);
    paintGround(ctx, '#4a3a2c', '#2c2118');
    // The great clock face, high on the wall.
    const clockSet = hasFlag(state, 'clock_set');
    ctx.save();
    ctx.translate(640, 180);
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a2438';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1c1a26';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 76, Math.sin(a) * 76, i % 3 === 0 ? 6 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hands: stuck at 11:47 until fixed, then midnight.
    const hourA = clockSet ? -Math.PI / 2 : -Math.PI / 2 - 0.09;
    const minA = clockSet ? -Math.PI / 2 : -Math.PI / 2 - 0.36;
    ctx.strokeStyle = '#1c1a26';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hourA) * 48, Math.sin(hourA) * 48); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * 72, Math.sin(minA) * 72); ctx.stroke();
    ctx.fillStyle = '#b4552d';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Gears below the face: one missing until the brass gear is fitted.
    const gearFitted = hasFlag(state, 'gear_fitted');
    const oiled = hasFlag(state, 'gears_oiled');
    const spin = clockSet ? time / 900 : (oiled ? time / 4000 : 0);
    drawGear(ctx, 500, 380, 52, spin, oiled);
    if (gearFitted) drawGear(ctx, 610, 400, 34, -spin * 1.5, oiled);
    else {
      // Empty axle where the gear belongs.
      ctx.save();
      ctx.strokeStyle = PALETTE.amberHot;
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(610, 400, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawGear(ctx, 700, 360, 26, spin * 2, oiled);
    // Pendulum, swinging once the gears are oiled.
    const swing = oiled ? Math.sin(time / 700) * 0.22 : 0;
    ctx.save();
    ctx.translate(640, 300);
    ctx.rotate(swing);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 200); ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(0, 210, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a42';
    ctx.beginPath(); ctx.arc(0, 210, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Bell rope, right.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(1060, 180); ctx.lineTo(1060, 420); ctx.stroke();
    ctx.fillStyle = '#b4552d';
    ctx.beginPath(); ctx.arc(1060, 428, 12, 0, Math.PI * 2); ctx.fill();
    // The bell itself, high up.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(1020, 150);
    ctx.quadraticCurveTo(1060, 110, 1100, 150);
    ctx.lineTo(1096, 180);
    ctx.lineTo(1024, 180);
    ctx.closePath();
    ctx.fill();
    if (hasFlag(state, 'bell_rung')) {
      paintGlow(ctx, 1060, 160, 120, 0.6);
    }
    // Pigeon on the window ledge, left.
    const px = 180;
    const py = 300;
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = '#8a8f99';
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -10, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a6e2e';
    ctx.beginPath(); ctx.arc(14, -12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1a26';
    ctx.beginPath(); ctx.arc(15, -11, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b4552d';
    ctx.beginPath(); ctx.moveTo(19, -9); ctx.lineTo(26, -7); ctx.lineTo(19, -6); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Tower lamp by the door.
    const lit = !!state.lampsLit.tower;
    if (lit) paintGlow(ctx, 1180, 560, 140, 0.9);
    ctx.strokeStyle = '#1c1a26';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1180, 470); ctx.lineTo(1180, 550); ctx.stroke();
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(1166, 550, 28, 32);
    ctx.fillStyle = lit ? PALETTE.amberHot : '#4a4460';
    ctx.fillRect(1170, 554, 20, 24);
    // Exit back to the pier.
    ctx.save();
    ctx.fillStyle = 'rgba(16, 20, 46, 0.72)';
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.font = 'bold 14px Georgia, serif';
    const label = '‹ Harbour Pier';
    const w = ctx.measureText(label).width + 28;
    ctx.beginPath(); ctx.roundRect(80 - w / 2, 364, w, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.amberHot;
    ctx.textAlign = 'center';
    ctx.fillText(label, 80, 384);
    ctx.restore();
    for (const h of CLOCKTOWER.hotspots) {
      paintHotspotRing(ctx, h.x, h.y, h.r, time, state.hovered === h.id);
    }
  },
};

function drawGear(ctx, x, y, r, angle, oiled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = oiled ? '#d9a441' : '#8a7a5c';
  ctx.beginPath();
  const teeth = 12;
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.78;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2438';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
