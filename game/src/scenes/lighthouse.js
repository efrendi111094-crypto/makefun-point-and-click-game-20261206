// scenes/lighthouse.js — Emberwick Lantern: the Lighthouse Top.
// The last climb. The great lens waits behind salt and soot, the stair lamp
// guards the door, and the Great Lamp decides how the night ends.
import { GROUND_Y, PALETTE } from '../config.js';
import { paintGlow, paintGround, paintHotspotRing, paintNightSky } from '../paint.js';
import { hasFlag, lampsLitCount } from '../state.js';

export const LIGHTHOUSE = {
  id: 'lighthouse',
  name: 'Lighthouse Top',
  tagline: 'Wind, salt, and the biggest lamp in Emberwick.',
  exits: [
    { id: 'to_square', label: 'Harbour Square', x: 52, y: 380, target: 'square', spawn: { x: 1150, y: 620 } },
  ],
  hotspots: [
    { id: 'great_lens', label: 'Great Lens', verb: 'Clean', x: 640, y: 330, r: 60, anchor: { x: 640, y: 620 }, action: 'clean_lens' },
    { id: 'great_lamp', label: 'Great Lamp', verb: 'Light', x: 640, y: 480, r: 56, anchor: { x: 640, y: 620 }, action: 'light_great_lamp' },
    { id: 'logbook', label: 'Keeper\'s Logbook', verb: 'Read', x: 1060, y: 540, r: 42, anchor: { x: 1000, y: 620 }, action: 'read_logbook' },
    { id: 'window', label: 'Town Window', verb: 'Look', x: 220, y: 330, r: 46, anchor: { x: 280, y: 620 }, action: 'look_window' },
    { id: 'lamp_stairs', label: 'Stair Lamp', verb: 'Light', x: 1180, y: 560, r: 36, anchor: { x: 1120, y: 620 }, action: 'light_lamp_stairs' },
  ],
  paint(ctx, state, time) {
    paintNightSky(ctx, time);
    // The town far below, a scatter of warm windows.
    ctx.fillStyle = '#141a33';
    ctx.fillRect(0, 560, 1280, 140);
    const lit = lampsLitCount(state);
    for (let i = 0; i < 60; i++) {
      const wx = 30 + (i * 173) % 1220;
      const wy = 580 + (i * 47) % 90;
      const on = i < lit * 8;
      ctx.fillStyle = on ? PALETTE.amberHot : '#3a3550';
      ctx.globalAlpha = on ? 0.9 : 0.6;
      ctx.fillRect(wx, wy, 5, 6);
    }
    ctx.globalAlpha = 1;
    // The lantern room: stone floor, iron frame.
    paintGround(ctx, '#3d3450', '#241f33');
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(0, 180, 1280, 20);
    ctx.fillStyle = '#1c1a26';
    for (let x = 0; x < 1280; x += 160) ctx.fillRect(x, 60, 14, 140);
    // The great lens: concentric glass rings around the lamp.
    const lensClean = hasFlag(state, 'lens_clean');
    const greatLit = !!state.lampsLit.great;
    const cx = 640;
    const cy = 330;
    if (greatLit) {
      paintGlow(ctx, cx, cy, 320, 1);
      // The beam sweeps the night.
      const beamA = Math.sin(time / 2400) * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(beamA);
      const bg = ctx.createLinearGradient(0, 0, 620, 0);
      bg.addColorStop(0, 'rgba(255, 217, 138, 0.5)');
      bg.addColorStop(1, 'rgba(255, 217, 138, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(620, -70);
      ctx.lineTo(620, 70);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = lensClean ? '#cfe8e4' : '#8a8f99';
    ctx.lineWidth = 5;
    for (const r of [86, 64, 42]) {
      ctx.globalAlpha = lensClean ? 0.9 : 0.45;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The great lamp at the centre.
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(-18, 40, 36, 60);
    if (greatLit) {
      ctx.fillStyle = PALETTE.amberHot;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3d0';
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#4a4460';
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a3550';
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Salt and soot smudge the glass until it is cleaned.
    if (!lensClean) {
      ctx.fillStyle = 'rgba(120, 110, 90, 0.35)';
      ctx.beginPath(); ctx.arc(610, 300, 30, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(672, 356, 22, 0, Math.PI * 2); ctx.fill();
    }
    // The keeper's logbook on its lectern.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath(); ctx.moveTo(1020, 620); ctx.lineTo(1020, 540); ctx.lineTo(1100, 540); ctx.lineTo(1100, 620); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.save();
    ctx.translate(1060, 530);
    ctx.rotate(-0.06);
    ctx.fillRect(-34, -14, 68, 28);
    ctx.strokeStyle = '#8a7a5c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-34, -14, 68, 28);
    ctx.strokeStyle = '#1c1a26';
    ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(26, -4); ctx.moveTo(-26, 4); ctx.lineTo(10, 4); ctx.stroke();
    ctx.restore();
    // Town window, left: the lamps you lit shine back at you.
    ctx.fillStyle = '#10142e';
    ctx.fillRect(160, 260, 120, 150);
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 6;
    ctx.strokeRect(160, 260, 120, 150);
    ctx.beginPath(); ctx.moveTo(220, 260); ctx.lineTo(220, 410); ctx.moveTo(160, 335); ctx.lineTo(280, 335); ctx.stroke();
    for (let i = 0; i < lit; i++) {
      ctx.fillStyle = PALETTE.amberHot;
      ctx.beginPath(); ctx.arc(180 + (i % 4) * 28, 290 + Math.floor(i / 4) * 30, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Stair lamp by the door.
    const stairLit = !!state.lampsLit.stairs;
    if (stairLit) paintGlow(ctx, 1180, 560, 140, 0.9);
    ctx.strokeStyle = '#1c1a26';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1180, 470); ctx.lineTo(1180, 550); ctx.stroke();
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(1166, 550, 28, 32);
    ctx.fillStyle = stairLit ? PALETTE.amberHot : '#4a4460';
    ctx.fillRect(1170, 554, 20, 24);
    // Exit back down to the square.
    ctx.save();
    ctx.fillStyle = 'rgba(16, 20, 46, 0.72)';
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.font = 'bold 14px Georgia, serif';
    const label = '‹ Down to the Square';
    const w = ctx.measureText(label).width + 28;
    ctx.beginPath(); ctx.roundRect(95 - w / 2, 364, w, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.amberHot;
    ctx.textAlign = 'center';
    ctx.fillText(label, 95, 384);
    ctx.restore();
    for (const h of LIGHTHOUSE.hotspots) {
      paintHotspotRing(ctx, h.x, h.y, h.r, time, state.hovered === h.id);
    }
  },
};
