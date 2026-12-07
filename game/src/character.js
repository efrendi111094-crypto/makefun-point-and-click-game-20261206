// character.js — Emberwick Lantern: Wren, the apprentice.
// A small hooded figure with a lantern, readable by silhouette: teal cloak,
// amber trim, a warm glow that walks with her. She bobs as she walks and
// turns to face where she is going.
import { PALETTE } from './config.js';
import { paintGlow } from './paint.js';

export function updateWalk(player, dt) {
  if (player.targetX === null) {
    player.walking = false;
    return;
  }
  const dx = player.targetX - player.x;
  const dy = (player.targetY ?? player.y) - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) {
    player.x = player.targetX;
    if (player.targetY !== null) player.y = player.targetY;
    player.targetX = null;
    player.targetY = null;
    player.walking = false;
    return;
  }
  const step = (250 * dt) / 1000;
  player.x += (dx / dist) * step;
  player.y += (dy / dist) * step;
  player.facing = dx >= 0 ? 1 : -1;
  player.walking = true;
  player.bob += dt / 90;
}

export function drawWren(ctx, player, time, hasLitLantern) {
  const bob = player.walking ? Math.sin(player.bob) * 3 : Math.sin(time / 900) * 1.2;
  const x = player.x;
  const y = player.y + bob * 0.4;
  ctx.save();
  ctx.translate(x, y);
  // Lantern glow walks with her when the lantern is lit.
  if (hasLitLantern) {
    paintGlow(ctx, 0, -34, 90, 0.75 + 0.08 * Math.sin(time / 280));
  }
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const legSwing = player.walking ? Math.sin(player.bob) * 7 : 0;
  // Legs.
  ctx.fillStyle = '#241f33';
  ctx.fillRect(-9 + legSwing * 0.4, -18, 7, 18);
  ctx.fillRect(2 - legSwing * 0.4, -18, 7, 18);
  // Cloak: teal, flaring to the ground.
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.quadraticCurveTo(-20, -30, -17 + legSwing * 0.3, -2);
  ctx.lineTo(17 - legSwing * 0.3, -2);
  ctx.quadraticCurveTo(20, -30, 6, -62);
  ctx.closePath();
  ctx.fill();
  // Amber hem and clasp.
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(0, -1, 16, -6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath(); ctx.arc(0, -58, 3.5, 0, Math.PI * 2); ctx.fill();
  // Hood and face.
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.arc(0, -70, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c9a0';
  ctx.beginPath();
  ctx.arc(player.facing * 4, -70, 9, 0, Math.PI * 2);
  ctx.fill();
  // Hood point.
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-12, -76);
  ctx.quadraticCurveTo(0, -92, 12, -76);
  ctx.quadraticCurveTo(0, -82, -12, -76);
  ctx.fill();
  // The lantern in her hand.
  const lx = player.facing * 24;
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(lx - 6, -34, 12, 16);
  if (hasLitLantern) {
    ctx.fillStyle = PALETTE.amberHot;
    ctx.fillRect(lx - 4, -32, 8, 12);
  } else {
    ctx.fillStyle = '#3a3f55';
    ctx.fillRect(lx - 4, -32, 8, 12);
  }
  ctx.restore();
}

// Soot the cat, who follows Wren once petted.
export function drawCat(ctx, x, y, time, following) {
  const bob = following ? Math.sin(time / 200) * 1.5 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath(); ctx.ellipse(0, 2, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Body and head.
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath(); ctx.ellipse(0, -8, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(15, -16, 8, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.beginPath(); ctx.moveTo(9, -21); ctx.lineTo(11, -29); ctx.lineTo(15, -22); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(17, -22); ctx.lineTo(20, -29); ctx.lineTo(22, -21); ctx.closePath(); ctx.fill();
  // Tail, up and proud.
  ctx.strokeStyle = '#2b2b33';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -10); ctx.quadraticCurveTo(-24, -22, -18, -32); ctx.stroke();
  // Eyes.
  ctx.fillStyle = PALETTE.amberHot;
  ctx.beginPath(); ctx.arc(17, -17, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
