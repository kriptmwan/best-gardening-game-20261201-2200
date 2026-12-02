// Kebun Musim — shots.js
// One job: the four staged states behind ?shot=1..4, so the screenshots show
// the game at its best — fresh beds, mid-growth watering, harvest, new season.
// Each is a plain, valid game state built with the same rules as live play.

import { newGame } from './state.js';

function setPlot(state, i, crop, points, moisture) {
  state.plots[i] = { crop, points, moisture, withered: false };
}

export function stagedState(n) {
  const s = newGame();
  if (n === 1) {
    // Spring Day 1: fresh tilled beds, can in hand, seed choice visible.
    s.day = 1;
    s.coins = 20;
    s.tool = 'can';
    s.selectedSeed = 'sawi';
    s.cursor = { x: 141, y: 218, plot: 0 };
    s.message = 'Selamat datang di Kebun Musim! Pilih benih, tanam, siram, panen.';
    return s;
  }
  if (n === 2) {
    // Summer Day 5: crops at mixed stages, watering in progress.
    s.day = 5;
    s.coins = 26;
    s.seeds = { sawi: 2, tomat: 1, labu: 1, stroberi: 0 };
    s.tool = 'can';
    s.selectedSeed = 'tomat';
    setPlot(s, 0, 'sawi', 2, 2);
    setPlot(s, 1, 'tomat', 1, 2);
    setPlot(s, 2, 'tomat', 2, 1);
    setPlot(s, 3, 'sawi', 1, 0);
    setPlot(s, 4, 'labu', 2, 2);
    setPlot(s, 5, 'tomat', 3, 2);
    setPlot(s, 6, 'sawi', 0, 1);
    setPlot(s, 9, 'labu', 1, 0);
    s.droplets = [
      { x: 560, y: 300, vy: 3, life: 0.9 },
      { x: 575, y: 290, vy: 3, life: 0.9 },
      { x: 590, y: 305, vy: 4, life: 0.8 },
      { x: 605, y: 295, vy: 3, life: 0.9 },
    ];
    s.cursor = { x: 585, y: 320, plot: 5 };
    s.message = 'Disiram! Tomat akan tumbuh besok.';
    return s;
  }
  if (n === 3) {
    // Summer Day 8: harvest time — mature crops, full basket, coins up.
    s.day = 8;
    s.coins = 58;
    s.seeds = { sawi: 1, tomat: 0, labu: 1, stroberi: 0 };
    s.basket = { sawi: 2, tomat: 1, labu: 0, stroberi: 0 };
    s.tool = 'basket';
    s.selectedSeed = 'labu';
    setPlot(s, 0, 'sawi', 2, 1);
    setPlot(s, 1, 'tomat', 3, 2);
    setPlot(s, 2, 'tomat', 3, 1);
    setPlot(s, 3, 'labu', 4, 2);
    setPlot(s, 4, 'sawi', 2, 0);
    setPlot(s, 5, 'tomat', 2, 2);
    setPlot(s, 8, 'labu', 3, 1);
    s.floaters = [{ x: 350, y: 260, text: '+12 koin (bonus musim!)', color: '#B8860B', life: 0.85 }];
    s.cursor = { x: 350, y: 300, plot: 1 };
    s.message = 'Panen Tomat! +12 koin — bonus musim +50%.';
    return s;
  }
  // Shot 4: Autumn Day 16 — calendar advanced, shop open, labu season.
  s.day = 16;
  s.coins = 74;
  s.seeds = { sawi: 0, tomat: 1, labu: 2, stroberi: 0 };
  s.basket = { sawi: 1, tomat: 2, labu: 1, stroberi: 0 };
  s.tool = 'seed';
  s.selectedSeed = 'labu';
  setPlot(s, 0, 'labu', 4, 2);
  setPlot(s, 1, 'labu', 3, 1);
  setPlot(s, 2, 'tomat', 2, 2);
  setPlot(s, 3, 'sawi', 1, 0);
  setPlot(s, 4, 'tomat', 3, 1);
  setPlot(s, 8, 'labu', 2, 2);
  s.cursor = { x: 760, y: 690, plot: 10 };
  s.message = 'Musim Gugur — Labu bonus +50%! Tanam labu sekarang, panen sebelum dingin.';
  return s;
}
