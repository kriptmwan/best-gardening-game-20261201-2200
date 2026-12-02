// Kebun Musim — render.js
// One job: draw the whole game from a state, nothing else. render(ctx, state)
// is pure — the same state always draws the same frame, so ?shot= screenshots
// are deterministic. Layout numbers live in config.js; hit rects are exported
// here so input.js clicks exactly what this file draws.

import {
  CAL, CROP_IDS, CROPS, END_DAY_BTN, GARDEN, HINT_BAR, MAX_MOISTURE, PALETTE, PLOT_GAP,
  PLOT_H, PLOT_W, SEASONS, SIDEBAR, TOOLS, VIEW_H, VIEW_W, cropStage,
  mulberry32, plotRect, seasonForDay,
} from './config.js';

// ---- hit rects (input.js imports these) ----
export function toolButtonRect(k) {
  return { x: SIDEBAR.x + 8 + k * (96 + 8), y: 162, w: 96, h: 52 };
}
export function shopRowRect(k) {
  return { x: SIDEBAR.x + 8, y: 254 + k * 44, w: SIDEBAR.w - 16, h: 38 };
}
export function seedChipRect(k) {
  return { x: SIDEBAR.x + 8 + k * (72 + 8), y: 470, w: 72, h: 30 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, lineH, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len / 3.2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDroplet(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.2, x, y + s * 0.7);
  ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.2, x, y - s);
  ctx.fill();
}

// ---- crop plant by growth stage (0 seed, 1 sprout, 2 growing, 3 mature) ----
function drawCrop(ctx, crop, stage, cx, cy) {
  if (stage === 0) {
    ctx.fillStyle = '#5C3A22';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + 18, 4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 26); ctx.lineTo(cx, cy + 2); ctx.stroke();
  if (stage === 1) {
    drawLeaf(ctx, cx, cy + 2, 18, -0.7, crop.leaf);
    drawLeaf(ctx, cx, cy + 2, 18, 0.7, crop.leaf);
    return;
  }
  const size = stage === 2 ? 30 : 40;
  drawLeaf(ctx, cx, cy + 4, size, -0.9, crop.leaf);
  drawLeaf(ctx, cx, cy + 4, size, -0.3, crop.leafDark);
  drawLeaf(ctx, cx, cy + 4, size, 0.4, crop.leaf);
  drawLeaf(ctx, cx, cy + 4, size, 0.9, crop.leafDark);
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'labu') {
      ctx.beginPath(); ctx.arc(cx, cy - 6, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#B25A1B'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 8, cy - 28); ctx.quadraticCurveTo(cx - 14, cy - 8, cx - 8, cy + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 8, cy - 28); ctx.quadraticCurveTo(cx + 14, cy - 8, cx + 8, cy + 12); ctx.stroke();
    } else if (crop.id === 'sawi') {
      drawLeaf(ctx, cx, cy - 4, 44, -0.5, '#6FA84F');
      drawLeaf(ctx, cx, cy - 4, 44, 0.5, '#6FA84F');
      drawLeaf(ctx, cx, cy - 10, 36, 0, '#8BC34A');
    } else if (crop.id === 'tomat') {
      for (const [dx, dy] of [[-16, -8], [12, -14], [0, 6]]) {
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 11, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'stroberi') {
      for (const [dx, dy] of [[-18, -6], [0, -14], [18, -4], [-6, 8]]) {
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function drawWithered(ctx, cx, cy) {
  ctx.strokeStyle = '#8A6D3B';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 26); ctx.lineTo(cx - 6, cy - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 26); ctx.lineTo(cx + 8, cy - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx - 16, cy + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 2); ctx.lineTo(cx + 18, cy + 6); ctx.stroke();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, -14, -8, 26, 20, 5); ctx.fill();
  ctx.fillStyle = '#A85438';
  ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(26, -12); ctx.lineTo(30, -8); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#A85438'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-16, 2, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath(); ctx.arc(31, -12, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  rr(ctx, -12, -14, 24, 28, 3); ctx.fill();
  ctx.fillStyle = '#FFFDF6';
  ctx.fillRect(-8, -8, 16, 10);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -3, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBasket(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8B5E3C'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -6, 12, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#C89B6A';
  ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.lineTo(10, 10); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8B5E3C'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(-5, 10); ctx.moveTo(0, -4); ctx.lineTo(0, 10); ctx.moveTo(7, -4); ctx.lineTo(5, 10); ctx.stroke();
  ctx.restore();
}

// ---- the one pure entry point ----
export function render(ctx, state) {
  const season = seasonForDay(state.day);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // decorative grass tufts, seeded so every shot is identical
  const rng = mulberry32(1);
  ctx.fillStyle = PALETTE.grassDark;
  for (let k = 0; k < 24; k++) {
    const x = 12 + rng() * (VIEW_W - 24);
    const y = 748 + rng() * 44;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }

  // ---- top bar ----
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = PALETTE.line;
  ctx.fillRect(0, 64, VIEW_W, 2);
  text(ctx, 'Kebun Musim', 40, 26, 'bold 24px sans-serif', PALETTE.ink);
  text(ctx, 'Season Garden — tanam, siram, panen', 40, 50, '13px sans-serif', '#7A6A58');
  text(ctx, `Hari ${state.day}  •  ${season.full}`, 640, 26, 'bold 20px sans-serif', PALETTE.ink, 'center');
  text(ctx, `Hari ke-${season.dayInSeason} dari 7  •  Bonus musim: ${CROPS[season.bonusCrop].name} +50%`, 640, 50, '13px sans-serif', '#7A6A58', 'center');
  ctx.fillStyle = PALETTE.sun;
  rr(ctx, 1060, 14, 180, 38, 19); ctx.fill();
  text(ctx, `Koin: ${state.coins}`, 1150, 33, 'bold 18px sans-serif', PALETTE.ink, 'center');

  // ---- season calendar: 28 cells, 4 season groups, current day gold ----
  for (let g = 0; g < 4; g++) {
    const gx = CAL.x + g * (CAL.w / 4);
    ctx.fillStyle = SEASONS[g].tint;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(gx, CAL.y - 2, CAL.w / 4, CAL.h + 2);
    ctx.globalAlpha = 1;
    text(ctx, SEASONS[g].name, gx + CAL.w / 8, CAL.y + 8, 'bold 11px sans-serif', PALETTE.ink, 'center');
  }
  const cellW = CAL.w / 28;
  for (let d = 1; d <= 28; d++) {
    const x = CAL.x + (d - 1) * cellW;
    const y = CAL.y + 14;
    const isCurrent = d === ((state.day - 1) % 28) + 1;
    const isPast = d < ((state.day - 1) % 28) + 1;
    ctx.fillStyle = isCurrent ? PALETTE.gold : PALETTE.paper;
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 1;
    rr(ctx, x + 1, y, cellW - 2, 20, 3); ctx.fill(); ctx.stroke();
    text(ctx, String(d), x + cellW / 2, y + 10, `${isCurrent ? 'bold ' : ''}10px sans-serif`, isPast ? '#B0A08C' : PALETTE.ink, 'center');
  }

  // ---- garden beds: 12 plots ----
  for (let i = 0; i < 12; i++) {
    const p = state.plots[i];
    const r = plotRect(i);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.fillStyle = p.moisture > 0 ? PALETTE.soilWet : PALETTE.soilDry;
    rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 14); ctx.fill();
    ctx.strokeStyle = state.cursor.plot === i ? PALETTE.gold : PALETTE.soilBed;
    ctx.lineWidth = state.cursor.plot === i ? 4 : 2;
    rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 14); ctx.stroke();
    // tilled rows
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (const ry of [r.y + 44, r.y + 88, r.y + 132]) {
      ctx.beginPath(); ctx.moveTo(r.x + 16, ry); ctx.lineTo(r.x + r.w - 16, ry); ctx.stroke();
    }
    if (p.withered) {
      drawWithered(ctx, cx, cy - 6);
      text(ctx, 'LAYU', cx, r.y + r.h - 22, 'bold 12px sans-serif', '#E8DCC8', 'center');
    } else if (p.crop) {
      const crop = CROPS[p.crop];
      drawCrop(ctx, crop, cropStage(crop, p.points), cx, cy - 6);
      const mature = p.points >= crop.days;
      text(ctx, mature ? `${crop.name} — MATANG!` : `${crop.name} ${p.points}/${crop.days} hari`, cx, r.y + r.h - 22, `${mature ? 'bold ' : ''}12px sans-serif`, mature ? '#FFE9A8' : '#F5E9D5', 'center');
    } else {
      text(ctx, 'kosong', cx, r.y + r.h - 22, '12px sans-serif', 'rgba(245,233,213,0.75)', 'center');
    }
    // moisture pips
    for (let m = 0; m < MAX_MOISTURE; m++) {
      drawDroplet(ctx, r.x + 22 + m * 16, r.y + r.h - 22, 6, m < p.moisture ? PALETTE.water : 'rgba(255,255,255,0.35)');
    }
  }

  // ---- sidebar ----
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, SIDEBAR.x, SIDEBAR.y, SIDEBAR.w, SIDEBAR.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.line; ctx.lineWidth = 1;
  rr(ctx, SIDEBAR.x, SIDEBAR.y, SIDEBAR.w, SIDEBAR.h, 12); ctx.stroke();
  text(ctx, 'Perkakas  (tombol 1-3)', SIDEBAR.x + 12, SIDEBAR.y + 16, 'bold 14px sans-serif', PALETTE.ink);
  TOOLS.forEach((tool, k) => {
    const b = toolButtonRect(k);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? PALETTE.terracotta : '#F3E8D5';
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = active ? '#A85438' : PALETTE.line;
    ctx.lineWidth = active ? 3 : 1;
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.stroke();
    text(ctx, tool.name, b.x + b.w / 2, b.y + 20, 'bold 13px sans-serif', active ? '#FFFDF6' : PALETTE.ink, 'center');
    text(ctx, `[${tool.key}] ${tool.hint}`, b.x + b.w / 2, b.y + 38, '10px sans-serif', active ? '#FFE9D6' : '#7A6A58', 'center');
  });

  text(ctx, 'Toko Benih  (klik = beli 1 + pilih)', SIDEBAR.x + 12, 244, 'bold 14px sans-serif', PALETTE.ink);
  CROP_IDS.forEach((id, k) => {
    const crop = CROPS[id];
    const b = shopRowRect(k);
    const selected = state.selectedSeed === id;
    ctx.fillStyle = selected ? '#EAF3DF' : '#FBF6EC';
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.leaf : PALETTE.line;
    ctx.lineWidth = selected ? 2 : 1;
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(b.x + 18, b.y + 19, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name} — ${crop.days} hari`, b.x + 34, b.y + 13, 'bold 13px sans-serif', PALETTE.ink);
    text(ctx, crop.blurb, b.x + 34, b.y + 28, '10px sans-serif', '#7A6A58');
    text(ctx, `${crop.cost} koin  •  punya ${state.seeds[id]}`, b.x + b.w - 10, b.y + 19, 'bold 12px sans-serif', PALETTE.ink, 'right');
  });

  text(ctx, 'Inventaris', SIDEBAR.x + 12, 458, 'bold 14px sans-serif', PALETTE.ink);
  CROP_IDS.forEach((id, k) => {
    const b = seedChipRect(k);
    const selected = state.selectedSeed === id;
    ctx.fillStyle = selected ? PALETTE.leaf : '#F3E8D5';
    rr(ctx, b.x, b.y, b.w, b.h, 7); ctx.fill();
    text(ctx, `${CROPS[id].name} x${state.seeds[id]}`, b.x + b.w / 2, b.y + 15, 'bold 11px sans-serif', selected ? '#FFFDF6' : PALETTE.ink, 'center');
  });
  const harvested = CROP_IDS.map((id) => `${CROPS[id].name} ${state.basket[id]}`).join('  •  ');
  text(ctx, `Keranjang panen: ${harvested}`, SIDEBAR.x + 12, 522, '12px sans-serif', PALETTE.ink);

  // message box
  ctx.fillStyle = '#F3E8D5';
  rr(ctx, SIDEBAR.x + 8, 556, SIDEBAR.w - 16, 72, 8); ctx.fill();
  wrapText(ctx, state.message, SIDEBAR.x + 18, 568, SIDEBAR.w - 36, 17, '12px sans-serif', PALETTE.ink);

  // End Day button
  ctx.fillStyle = PALETTE.leafDark;
  rr(ctx, END_DAY_BTN.x, END_DAY_BTN.y, END_DAY_BTN.w, END_DAY_BTN.h, 10); ctx.fill();
  text(ctx, 'Akhiri Hari  (Spasi)', END_DAY_BTN.x + END_DAY_BTN.w / 2, END_DAY_BTN.y + 25, 'bold 17px sans-serif', '#FFFDF6', 'center');

  // ---- hint bar ----
  text(ctx, 'Klik plot untuk memakai perkakas  •  1/2/3 ganti perkakas  •  4-7 pilih benih  •  Spasi akhiri hari  •  Panen saat MATANG untuk koin', HINT_BAR.x, HINT_BAR.y + 15, '12px sans-serif', '#7A6A58');

  // ---- droplets + floaters (effect state, drawn last) ----
  for (const d of state.droplets) {
    ctx.globalAlpha = Math.max(0, d.life);
    drawDroplet(ctx, d.x, d.y, 5, PALETTE.water);
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y, 'bold 16px sans-serif', f.color, 'center');
  }
  ctx.globalAlpha = 1;

  // ---- tool in hand at the cursor ----
  const cur = state.cursor;
  if (state.tool === 'can') drawWateringCan(ctx, cur.x + 26, cur.y - 8, 1);
  else if (state.tool === 'seed') drawSeedPacket(ctx, cur.x + 26, cur.y - 8, 1, CROPS[state.selectedSeed].fruit);
  else drawBasket(ctx, cur.x + 26, cur.y - 8, 1);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cur.x, cur.y, 10, 0, Math.PI * 2); ctx.stroke();
}
