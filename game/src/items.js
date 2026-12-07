// items.js — Emberwick Lantern: everything Wren can carry.
// Each item knows its name, its hint line, and how to draw itself small in
// the inventory strip. Combines are recipes: two items become a third.
export const ITEMS = {
  chalk: { name: 'Chalk', hint: 'Soft white chalk. Good for marking gears — or doors.' },
  old_key: { name: 'Old Key', hint: 'A small iron key Soot dug out from under a cobble.' },
  oil_can_empty: { name: 'Empty Oil Can', hint: 'Empty. The barrel in the workshop is full of lamp oil.' },
  oil_can: { name: 'Oil Can', hint: 'Full of lamp oil, sloshing gently.' },
  wick: { name: 'Wick', hint: 'A clean cotton wick, still smelling of the drawer.' },
  lantern_frame: { name: 'Lantern Frame', hint: 'A brass lantern frame, empty and waiting.' },
  lantern: { name: 'Unlit Lantern', hint: 'Frame, wick and oil together. It only needs a flame.' },
  lantern_lit: { name: 'Lit Lantern', hint: 'Warm and steady. This light opens every dark corner.' },
  bellows: { name: 'Bellows', hint: 'Squeezes a good gust into a forge.' },
  coal: { name: 'Hot Coal', hint: 'Glowing red. Careful — it bites.' },
  blueprint: { name: 'Blueprint', hint: 'The tower gear plan: 12 teeth, oil first, then fit.' },
  star_chart: { name: 'Star Chart', hint: 'Seven stars circled: square, workshop, library, tower, pier, stairs, great.' },
  brass_key: { name: 'Brass Key', hint: 'Found behind the library candle. It fits the old cabinet.' },
  lens_cloth: { name: 'Lens Cloth', hint: 'Soft as a moth wing. Made for lighthouse glass.' },
  brass_gear: { name: 'Brass Gear', hint: 'Twelve teeth, still warm from the cabinet. The tower is missing exactly this.' },
  twine: { name: 'Twine', hint: 'Sturdy fishing twine. Bram the fisherman is always short of it.' },
  fish: { name: 'Silver Fish', hint: 'Fresh from Bram. Gulls would cross the harbour for this.' },
  harbour_key: { name: 'Harbour Key', hint: 'The gull dropped it. Heavy, salt-worn — it opens the lighthouse door.' },
};

// Combine recipes: [itemA, itemB] -> result item. Order does not matter.
export const COMBINES = [
  { a: 'lantern_frame', b: 'wick', result: 'lantern_frame_wick', resultName: 'Frame + Wick' },
  { a: 'lantern_frame_wick', b: 'oil_can', result: 'lantern', resultName: 'Unlit Lantern' },
];

export const ITEMS_EXTRA = {
  lantern_frame_wick: { name: 'Frame + Wick', hint: 'Wick fitted in the frame. Now it needs oil.' },
};

export function itemDef(itemId) {
  return ITEMS[itemId] || ITEMS_EXTRA[itemId] || { name: itemId, hint: '' };
}

export function findCombine(a, b) {
  return COMBINES.find(
    (c) => (c.a === a && c.b === b) || (c.a === b && c.b === a),
  ) || null;
}

// Draw a tiny icon for an item inside a 44x44 box at (x, y).
export function drawItemIcon(ctx, itemId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  switch (itemId) {
    case 'chalk':
      ctx.strokeStyle = '#f3e6c8'; ctx.beginPath(); ctx.moveTo(8, 36); ctx.lineTo(30, 10); ctx.lineTo(38, 16); ctx.lineTo(16, 40); ctx.closePath(); ctx.fillStyle = '#f3e6c8'; ctx.fill(); break;
    case 'old_key':
    case 'brass_key':
    case 'harbour_key': {
      const gold = itemId === 'old_key' ? '#9a8a6a' : '#d9a441';
      ctx.strokeStyle = gold; ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(15, 15, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(20, 20, 16, 5);
      ctx.fillRect(30, 25, 4, 7); ctx.fillRect(36, 25, 4, 7);
      break;
    }
    case 'oil_can_empty':
    case 'oil_can':
      ctx.fillStyle = '#7e8a99'; ctx.fillRect(10, 18, 22, 20);
      ctx.fillStyle = '#5a6673'; ctx.fillRect(10, 18, 22, 5);
      ctx.strokeStyle = '#5a6673'; ctx.beginPath(); ctx.moveTo(32, 22); ctx.lineTo(40, 12); ctx.stroke();
      if (itemId === 'oil_can') { ctx.fillStyle = '#ffb84d'; ctx.fillRect(14, 26, 14, 8); }
      break;
    case 'wick':
      ctx.strokeStyle = '#f3e6c8'; ctx.beginPath(); ctx.moveTo(12, 34); ctx.quadraticCurveTo(22, 8, 32, 30); ctx.stroke(); break;
    case 'lantern_frame':
    case 'lantern_frame_wick':
      ctx.strokeStyle = '#d9a441'; ctx.strokeRect(13, 12, 18, 24);
      ctx.beginPath(); ctx.moveTo(22, 6); ctx.arc(22, 8, 5, Math.PI, 0); ctx.stroke();
      if (itemId === 'lantern_frame_wick') { ctx.strokeStyle = '#f3e6c8'; ctx.beginPath(); ctx.moveTo(22, 12); ctx.lineTo(22, 20); ctx.stroke(); }
      break;
    case 'lantern':
    case 'lantern_lit': {
      ctx.strokeStyle = '#d9a441'; ctx.strokeRect(13, 12, 18, 24);
      ctx.beginPath(); ctx.moveTo(22, 6); ctx.arc(22, 8, 5, Math.PI, 0); ctx.stroke();
      if (itemId === 'lantern_lit') {
        const g = ctx.createRadialGradient(22, 24, 2, 22, 24, 18);
        g.addColorStop(0, 'rgba(255, 184, 77, 0.95)'); g.addColorStop(1, 'rgba(255, 184, 77, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(22, 24, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(22, 24, 5, 0, Math.PI * 2); ctx.fill();
      } else { ctx.fillStyle = '#3a3f55'; ctx.fillRect(16, 16, 12, 16); }
      break;
    }
    case 'bellows':
      ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.moveTo(10, 14); ctx.lineTo(34, 20); ctx.lineTo(34, 28); ctx.lineTo(10, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(34, 18, 8, 12); break;
    case 'coal':
      ctx.fillStyle = '#ff5a2e'; ctx.beginPath(); ctx.moveTo(22, 10); ctx.lineTo(34, 26); ctx.lineTo(28, 36); ctx.lineTo(14, 36); ctx.lineTo(10, 24); ctx.closePath(); ctx.fill(); break;
    case 'blueprint':
      ctx.fillStyle = '#2c4a6e'; ctx.fillRect(10, 10, 24, 28);
      ctx.strokeStyle = '#cfe8e4'; ctx.beginPath(); ctx.arc(22, 24, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, 14); ctx.lineTo(22, 34); ctx.moveTo(12, 24); ctx.lineTo(32, 24); ctx.stroke(); break;
    case 'star_chart':
      ctx.fillStyle = '#f3e6c8'; ctx.fillRect(9, 10, 26, 28);
      ctx.fillStyle = '#1c1a26';
      [[15, 16], [24, 14], [30, 22], [18, 26], [27, 31]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = '#1c1a26'; ctx.beginPath(); ctx.moveTo(15, 16); ctx.lineTo(24, 14); ctx.lineTo(30, 22); ctx.lineTo(27, 31); ctx.lineTo(18, 26); ctx.closePath(); ctx.stroke(); break;
    case 'lens_cloth':
      ctx.fillStyle = '#cfe8e4'; ctx.beginPath(); ctx.moveTo(10, 14); ctx.quadraticCurveTo(22, 6, 34, 14); ctx.quadraticCurveTo(30, 26, 22, 34); ctx.quadraticCurveTo(14, 26, 10, 14); ctx.fill(); break;
    case 'brass_gear':
      ctx.fillStyle = '#d9a441'; ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 13 : 9;
        ctx.lineTo(22 + Math.cos(a) * r, 24 + Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7e3a1e'; ctx.beginPath(); ctx.arc(22, 24, 3.5, 0, Math.PI * 2); ctx.fill(); break;
    case 'twine':
      ctx.strokeStyle = '#c9a86a'; ctx.beginPath(); ctx.arc(22, 24, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(22, 24, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, 14); ctx.lineTo(34, 8); ctx.stroke(); break;
    case 'fish':
      ctx.fillStyle = '#b8c8d8'; ctx.beginPath(); ctx.moveTo(8, 24); ctx.quadraticCurveTo(20, 12, 32, 24); ctx.quadraticCurveTo(20, 36, 8, 24); ctx.fill();
      ctx.beginPath(); ctx.moveTo(32, 24); ctx.lineTo(40, 18); ctx.lineTo(40, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c1a26'; ctx.beginPath(); ctx.arc(14, 22, 1.6, 0, Math.PI * 2); ctx.fill(); break;
    default:
      ctx.fillStyle = '#f3e6c8'; ctx.fillRect(14, 14, 16, 16); break;
  }
  ctx.restore();
}
