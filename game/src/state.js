// Kebun Musim — state.js
// One job: the world state and every rule that changes it. No DOM, no canvas.
// render.js draws this state; input.js calls these functions; shots.js builds it.

import {
  CROPS, CROP_IDS, MAX_MOISTURE, SEASON_MATCH_BONUS, WITHER_ON_SEASON_CHANGE,
  isMature, saleValue, seasonForDay,
} from './config.js';

export function newGame() {
  const seeds = {};
  const basket = {};
  for (const id of CROP_IDS) { seeds[id] = 0; basket[id] = 0; }
  seeds.sawi = 3; seeds.tomat = 2; seeds.labu = 1; seeds.stroberi = 1;
  return {
    day: 1,
    coins: 20,
    plots: Array.from({ length: 12 }, () => ({ crop: null, points: 0, moisture: 0, withered: false })),
    seeds,
    basket,
    tool: 'can',
    selectedSeed: 'sawi',
    cursor: { x: 640, y: 400, plot: null },
    floaters: [],
    droplets: [],
    message: 'Selamat datang di Kebun Musim! Pilih benih, tanam, siram, panen.',
    shopOpen: true,
  };
}

export function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || '#2E6B1F', life: 1 });
}

function plotCenter(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { x: 40 + col * (203 + 16) + 203 / 2, y: 130 + row * (176 + 16) + 176 / 2 };
}

// ---- tool actions: each returns true when it did something ----
export function waterPlot(state, i) {
  const p = state.plots[i];
  if (!p.crop || p.withered) { state.message = 'Tidak ada tanaman untuk disiram di sini.'; return false; }
  if (p.moisture >= MAX_MOISTURE) { state.message = 'Tanah ini sudah cukup basah.'; return false; }
  p.moisture = MAX_MOISTURE;
  const c = plotCenter(i);
  for (let k = 0; k < 8; k++) {
    state.droplets.push({ x: c.x - 30 + k * 9, y: c.y - 60, vy: 3 + (k % 3), life: 1 });
  }
  state.message = `Disiram! ${CROPS[p.crop].name} akan tumbuh besok.`;
  return true;
}

export function plantPlot(state, i) {
  const p = state.plots[i];
  const crop = CROPS[state.selectedSeed];
  if (p.crop) { state.message = 'Plot ini sudah ditanami.'; return false; }
  if (state.seeds[crop.id] <= 0) {
    state.message = `Benih ${crop.name} habis — beli di toko benih.`;
    return false;
  }
  state.seeds[crop.id] -= 1;
  p.crop = crop.id; p.points = 0; p.moisture = 0; p.withered = false;
  const c = plotCenter(i);
  addFloater(state, c.x, c.y - 40, `Ditanam: ${crop.name}`, '#2E6B1F');
  state.message = `${crop.name} ditanam. Siram agar tumbuh — butuh ${crop.days} hari basah.`;
  return true;
}

export function harvestPlot(state, i) {
  const p = state.plots[i];
  const c = plotCenter(i);
  if (p.withered) {
    p.crop = null; p.points = 0; p.moisture = 0; p.withered = false;
    state.message = 'Tanaman layu dibersihkan. Plot siap ditanami lagi.';
    return true;
  }
  if (!p.crop) { state.message = 'Plot kosong — tanam benih dulu.'; return false; }
  const crop = CROPS[p.crop];
  if (!isMature(crop, p.points)) {
    state.message = `${crop.name} belum matang (${p.points}/${crop.days} hari). Siram terus!`;
    return false;
  }
  const season = seasonForDay(state.day);
  const value = saleValue(crop, season.name);
  const bonus = crop.seasons.includes(season.name);
  state.coins += value;
  state.basket[crop.id] += 1;
  p.crop = null; p.points = 0; p.moisture = 0; p.withered = false;
  addFloater(state, c.x, c.y - 40, `+${value} koin${bonus ? ' (bonus musim!)' : ''}`, '#B8860B');
  state.message = `Panen ${crop.name}! +${value} koin${bonus ? ' — bonus musim +50%.' : '.'}`;
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) {
    state.message = `Koin kurang untuk benih ${crop.name} (${crop.cost} koin). Panen dulu!`;
    return false;
  }
  state.coins -= crop.cost;
  state.seeds[cropId] += 1;
  state.message = `Beli 1 benih ${crop.name} (${crop.cost} koin).`;
  return true;
}

// ---- day cycle: water grows, dry stalls, out-of-season withers ----
export function endDay(state) {
  let grew = 0;
  let withered = 0;
  state.day += 1;
  const season = seasonForDay(state.day);
  for (const p of state.plots) {
    if (!p.crop || p.withered) continue;
    if (p.moisture > 0) { p.points += 1; p.moisture -= 1; grew += 1; }
    if (WITHER_ON_SEASON_CHANGE && !CROPS[p.crop].seasons.includes(season.name)) {
      p.withered = true;
      withered += 1;
    }
  }
  state.floaters = [];
  state.droplets = [];
  state.message = `Hari ${state.day} — ${season.full}. ${grew} tanaman tumbuh${withered ? `, ${withered} tanaman layu (bukan musimnya)` : ''}.`;
  return { grew, withered, season: season.name };
}

export function matureCount(state) {
  return state.plots.filter((p) => p.crop && !p.withered && isMature(CROPS[p.crop], p.points)).length;
}

export function seasonBonusCropName(day) {
  return CROPS[seasonForDay(day).bonusCrop].name;
}
