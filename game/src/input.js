// Kebun Musim — input.js
// One job: mouse + keyboard into state changes. Hit-testing uses the same
// rects render.js draws, so a click lands where the eye sees it.

import { CROP_IDS, END_DAY_BTN, TOOLS, plotRect } from './config.js';
import { buySeed, endDay, harvestPlot, plantPlot, waterPlot } from './state.js';
import { seedChipRect, shopRowRect, toolButtonRect } from './render.js';

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function plotAt(x, y) {
  for (let i = 0; i < 12; i++) {
    if (inside(plotRect(i), x, y)) return i;
  }
  return null;
}

function applyTool(state, i) {
  if (state.tool === 'can') return waterPlot(state, i);
  if (state.tool === 'seed') return plantPlot(state, i);
  return harvestPlot(state, i);
}

export function attachInput(canvas, state, onChange) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 800,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    state.cursor.x = p.x;
    state.cursor.y = p.y;
    state.cursor.plot = plotAt(p.x, p.y);
    onChange();
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    state.cursor.x = p.x;
    state.cursor.y = p.y;
    if (inside(END_DAY_BTN, p.x, p.y)) { endDay(state); onChange(); return; }
    for (let k = 0; k < TOOLS.length; k++) {
      if (inside(toolButtonRect(k), p.x, p.y)) {
        state.tool = TOOLS[k].id;
        state.message = `Perkakas: ${TOOLS[k].name} — ${TOOLS[k].hint}.`;
        onChange();
        return;
      }
    }
    for (let k = 0; k < CROP_IDS.length; k++) {
      if (inside(shopRowRect(k), p.x, p.y)) {
        if (buySeed(state, CROP_IDS[k])) state.selectedSeed = CROP_IDS[k];
        onChange();
        return;
      }
      if (inside(seedChipRect(k), p.x, p.y)) {
        state.selectedSeed = CROP_IDS[k];
        state.message = `Benih dipilih: ${CROP_IDS[k] === 'sawi' ? 'Sawi' : CROP_IDS[k]}. Klik plot kosong untuk menanam.`;
        onChange();
        return;
      }
    }
    const i = plotAt(p.x, p.y);
    if (i !== null) {
      state.cursor.plot = i;
      applyTool(state, i);
      onChange();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); endDay(state); onChange(); return; }
    if (e.key === 'Enter' && state.cursor.plot !== null) {
      applyTool(state, state.cursor.plot);
      onChange();
      return;
    }
    const toolKey = TOOLS.find((t) => t.key === e.key);
    if (toolKey) {
      state.tool = toolKey.id;
      state.message = `Perkakas: ${toolKey.name} — ${toolKey.hint}.`;
      onChange();
      return;
    }
    const seedIndex = ['4', '5', '6', '7'].indexOf(e.key);
    if (seedIndex >= 0) {
      state.selectedSeed = CROP_IDS[seedIndex];
      state.message = `Benih dipilih: ${CROP_IDS[seedIndex]}.`;
      onChange();
      return;
    }
    if (e.key.startsWith('Arrow') && state.cursor.plot !== null) {
      e.preventDefault();
      const i = state.cursor.plot;
      const col = i % 4;
      const row = Math.floor(i / 4);
      let next = i;
      if (e.key === 'ArrowLeft' && col > 0) next = i - 1;
      if (e.key === 'ArrowRight' && col < 3) next = i + 1;
      if (e.key === 'ArrowUp' && row > 0) next = i - 4;
      if (e.key === 'ArrowDown' && row < 2) next = i + 4;
      state.cursor.plot = next;
      const r = plotRect(next);
      state.cursor.x = r.x + r.w / 2;
      state.cursor.y = r.y + r.h / 2;
      onChange();
    }
  });
}
