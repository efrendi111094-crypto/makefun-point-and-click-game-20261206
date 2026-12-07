// scenes/pier.js — Emberwick Lantern: the Harbour Pier.
// Salt air, creaking boards, Bram mending his net, and a gull with a taste
// for silver fish — and for shiny keys.
import { GROUND_Y, PALETTE } from '../config.js';
import { paintGlow, paintGround, paintHotspotRing, paintLampPost, paintNightSky } from '../paint.js';
import { hasFlag, hasItem } from '../state.js';
import { scatter } from '../random.js';

const GLITTER = scatter(90909, 40, 60, 560, 1220, 690);

export const PIER = {
  id: 'pier',
  name: 'Harbour Pier',
  tagline: 'The tide is coming in, and the gull is watching.',
  exits: [
    { id: 'to_square', label: 'Harbour Square', x: 640, y: 660, target: 'square', spawn: { x: 640, y: 620 } },
    { id: 'to_clocktower', label: 'Clock Tower', x: 1228, y: 380, target: 'clocktower', spawn: { x: 130, y: 620 } },
  ],
  hotspots: [
    { id: 'bram', label: 'Bram, the Fisherman', verb: 'Talk', x: 300, y: 540, r: 48, anchor: { x: 380, y: 620 }, action: 'talk_bram' },
    { id: 'crates', label: 'Crates', verb: 'Search', x: 560, y: 560, r: 46, anchor: { x: 560, y: 630 }, action: 'search_crates' },
    { id: 'tidepool', label: 'Tide Pool', verb: 'Look', x: 820, y: 620, r: 42, anchor: { x: 820, y: 630 }, action: 'look_tidepool' },
    { id: 'gull', label: 'The Gull', verb: 'Feed', x: 980, y: 420, r: 40, anchor: { x: 920, y: 620 }, action: 'feed_gull' },
    { id: 'lamp_pier', label: 'Pier Lamp', verb: 'Light', x: 180, y: 480, r: 40, anchor: { x: 230, y: 620 }, action: 'light_lamp_pier' },
    { id: 'boat', label: 'Rowboat', verb: 'Look', x: 1150, y: 600, r: 44, anchor: { x: 1080, y: 630 }, action: 'look_boat' },
  ],
  paint(ctx, state, time) {
    paintNightSky(ctx, time);
    // The sea beyond the pier, dark teal with moon glitter.
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, 470, 1280, 230);
    for (const gl of GLITTER) {
      const a = 0.2 + 0.3 * Math.abs(Math.sin(time / 800 + gl.twinkle));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfe8e4';
      ctx.fillRect(gl.x, gl.y + Math.sin(time / 1200 + gl.twinkle) * 3, 10, 2);
    }
    ctx.globalAlpha = 1;
    // Moon path on the water.
    ctx.fillStyle = 'rgba(246, 234, 208, 0.18)';
    ctx.beginPath();
    ctx.moveTo(1000, 470); ctx.lineTo(1120, 470); ctx.lineTo(1180, 700); ctx.lineTo(940, 700); ctx.closePath(); ctx.fill();
    // Pier boards.
    paintGround(ctx, '#5c4630', '#3a2c1e');
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let x = 60; x < 1280; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 30); ctx.lineTo(x, 700); ctx.stroke();
    }
    // Pier lamp post.
    paintLampPost(ctx, 140, GROUND_Y, !!state.lampsLit.pier, time);
    // Crates.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(520, 540, 70, 60);
    ctx.fillRect(540, 480, 60, 60);
    ctx.fillRect(600, 560, 56, 40);
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 2;
    ctx.strokeRect(520, 540, 70, 60);
    ctx.strokeRect(540, 480, 60, 60);
    ctx.strokeRect(600, 560, 56, 40);
    ctx.beginPath(); ctx.moveTo(520, 540); ctx.lineTo(590, 600); ctx.moveTo(590, 540); ctx.lineTo(520, 600); ctx.stroke();
    // Tide pool: a rock ring with still water.
    ctx.fillStyle = '#6e6a80';
    ctx.beginPath(); ctx.ellipse(820, 640, 64, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c4a6e';
    ctx.beginPath(); ctx.ellipse(820, 636, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(246, 234, 208, 0.3)';
    ctx.beginPath(); ctx.ellipse(812, 632, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (!hasFlag(state, 'took_shell')) {
      ctx.fillStyle = '#f3e6c8';
      ctx.beginPath(); ctx.arc(838, 640, 6, 0, Math.PI * 2); ctx.fill();
    }
    // Bram: yellow oilskin, flat cap, mending a net.
    const bx = 300;
    const by = 620;
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.moveTo(-6, -64); ctx.quadraticCurveTo(-20, -28, -16, 0); ctx.lineTo(16, 0); ctx.quadraticCurveTo(20, -28, 6, -64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f0c9a0';
    ctx.beginPath(); ctx.arc(0, -70, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.arc(0, -76, 11, Math.PI, 0); ctx.fill();
    ctx.fillRect(-12, -78, 24, 5);
    // The net across his lap.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(-24 + i * 12, -20); ctx.lineTo(-18 + i * 12, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-24 + i * 12, 6); ctx.lineTo(-18 + i * 12, -20); ctx.stroke();
    }
    ctx.restore();
    // The gull on its post, eyeing everyone.
    const gx = 980;
    const gy = 420;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-4, 0, 8, 60);
    ctx.fillStyle = '#f3f3f0';
    ctx.beginPath(); ctx.ellipse(0, -12, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -20, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1a26';
    ctx.beginPath(); ctx.arc(13, -21, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.moveTo(17, -20); ctx.lineTo(25, -18); ctx.lineTo(17, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9c9c2';
    ctx.beginPath(); ctx.ellipse(-4, -14, 12, 5, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // The harbour key glints on the boards once the gull drops it.
    if (hasFlag(state, 'gull_fed') && !hasFlag(state, 'took_harbour_key')) {
      const glint = 0.5 + 0.4 * Math.sin(time / 300);
      ctx.save();
      ctx.globalAlpha = glint;
      ctx.fillStyle = PALETTE.amberHot;
      ctx.beginPath(); ctx.arc(940, 660, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Rowboat bobbing at the pier's end.
    ctx.save();
    ctx.translate(1150, 620 + Math.sin(time / 900) * 3);
    ctx.fillStyle = '#7e3a1e';
    ctx.beginPath(); ctx.moveTo(-56, 0); ctx.quadraticCurveTo(0, 26, 56, 0); ctx.lineTo(44, -14); ctx.lineTo(-44, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-30, -16, 60, 5);
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(30, -44); ctx.stroke();
    ctx.restore();
    // Exit markers.
    ctx.save();
    ctx.fillStyle = 'rgba(16, 20, 46, 0.72)';
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.font = 'bold 14px Georgia, serif';
    let label = 'Harbour Square ↑';
    let w = ctx.measureText(label).width + 28;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 644, w, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.amberHot;
    ctx.textAlign = 'center';
    ctx.fillText(label, 640, 664);
    label = 'Clock Tower ›';
    w = ctx.measureText(label).width + 28;
    ctx.beginPath(); ctx.roundRect(1200 - w / 2, 364, w, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillText(label, 1200, 384);
    ctx.restore();
    for (const h of PIER.hotspots) {
      if (h.id === 'crates' && hasFlag(state, 'took_twine')) continue;
      if (h.id === 'tidepool' && hasFlag(state, 'took_shell')) continue;
      if (h.id === 'gull' && hasFlag(state, 'gull_fed')) continue;
      paintHotspotRing(ctx, h.x, h.y, h.r, time, state.hovered === h.id);
    }
  },
};
