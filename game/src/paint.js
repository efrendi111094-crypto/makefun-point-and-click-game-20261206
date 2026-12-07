// paint.js — Emberwick Lantern: the shared brushes.
// Every scene is painted with the same evening: one sky, one moon, one warm
// amber glow, so the six scenes read as one town on one night.
import { GAME_WIDTH, GROUND_Y, PALETTE } from './config.js';
import { scatter } from './random.js';

const STARS = scatter(20261206, 90, 0, 0, GAME_WIDTH, 300);
const FIREFLIES = scatter(77007, 26, 40, 420, GAME_WIDTH - 40, 620);

export function paintNightSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_WIDTH, 700);
  // Stars, twinkling slowly.
  for (const s of STARS) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(time / 1400 + s.twinkle));
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, high over the harbour.
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath(); ctx.arc(1060, 110, 86, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(1060, 110, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180, 165, 130, 0.5)';
  ctx.beginPath(); ctx.arc(1044, 98, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1076, 126, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1068, 92, 6, 0, Math.PI * 2); ctx.fill();
  // Fireflies drifting over the ground.
  for (const f of FIREFLIES) {
    const fx = f.x + Math.sin(time / 900 + f.twinkle) * 14;
    const fy = f.y + Math.cos(time / 1100 + f.twinkle) * 8;
    const a = 0.25 + 0.4 * Math.abs(Math.sin(time / 700 + f.twinkle));
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.amberHot;
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function paintGround(ctx, base, dark) {
  const g = ctx.createLinearGradient(0, GROUND_Y - 30, 0, 700);
  g.addColorStop(0, base);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y - 30, GAME_WIDTH, 700 - GROUND_Y + 30);
  // Cobble hints.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = GROUND_Y + 18 + row * 22;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const x = ((i * 97) % 1240) + 20;
    const y = GROUND_Y + 8 + (i % 3) * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 14);
    ctx.stroke();
  }
}

export function paintGlow(ctx, x, y, radius, strength) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, `rgba(255, 184, 77, ${0.55 * strength})`);
  g.addColorStop(0.5, `rgba(255, 154, 46, ${0.22 * strength})`);
  g.addColorStop(1, 'rgba(255, 154, 46, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

// A street lamp post with a hanging lantern; lit draws flame + glow.
export function paintLampPost(ctx, x, baseY, lit, time) {
  ctx.save();
  ctx.strokeStyle = '#1c1a26';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 150); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, baseY - 150); ctx.quadraticCurveTo(x + 26, baseY - 158, x + 40, baseY - 138); ctx.stroke();
  // Lantern cage.
  const lx = x + 40;
  const ly = baseY - 128;
  if (lit) paintGlow(ctx, lx, ly, 130, 0.9 + 0.1 * Math.sin(time / 300));
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(lx - 13, ly - 16, 26, 32);
  if (lit) {
    ctx.fillStyle = PALETTE.amberHot;
    ctx.fillRect(lx - 9, ly - 12, 18, 24);
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath(); ctx.ellipse(lx, ly + 2, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#4a4460';
    ctx.fillRect(lx - 9, ly - 12, 18, 24);
  }
  ctx.fillStyle = '#1c1a26';
  ctx.beginPath(); ctx.moveTo(lx - 15, ly - 16); ctx.lineTo(lx, ly - 26); ctx.lineTo(lx + 15, ly - 16); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// A house front with a pitched roof and lit windows.
export function paintHouse(ctx, x, y, w, h, roofColor, litWindows) {
  ctx.save();
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x, y + h - 14, w, 14);
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + w / 2, y - 46);
  ctx.lineTo(x + w + 12, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roofDark;
  ctx.fillRect(x - 12, y - 6, w + 24, 8);
  // Windows.
  const cols = Math.max(1, Math.floor(w / 64));
  for (let i = 0; i < cols; i++) {
    const wx = x + 16 + i * 64;
    const wy = y + 26;
    const lit = litWindows.includes(i);
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(wx - 2, wy - 2, 34, 44);
    ctx.fillStyle = lit ? PALETTE.amberHot : '#3a3550';
    ctx.fillRect(wx, wy, 30, 40);
    if (lit) {
      ctx.strokeStyle = '#2a2438';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(wx + 15, wy); ctx.lineTo(wx + 15, wy + 40); ctx.moveTo(wx, wy + 20); ctx.lineTo(wx + 30, wy + 20); ctx.stroke();
    }
  }
  // Door.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + w / 2 - 18, y + h - 62, 36, 62);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(x + w / 2 + 10, y + h - 32, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A round hotspot ring: a soft pulse that says "you can click me".
export function paintHotspotRing(ctx, x, y, r, time, active) {
  const pulse = 1 + 0.08 * Math.sin(time / 350);
  ctx.save();
  ctx.globalAlpha = active ? 0.95 : 0.55;
  ctx.strokeStyle = PALETTE.amberHot;
  ctx.lineWidth = active ? 3 : 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = active ? 0.5 : 0.25;
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A simple wooden sign post.
export function paintSignPost(ctx, x, y, text) {
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 4, y - 90, 8, 90);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 52, y - 118, 104, 34);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 52, y - 118, 104, 34);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 96);
  ctx.restore();
}
