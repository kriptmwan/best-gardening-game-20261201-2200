// Kebun Musim — main.js
// One job: boot the game. Live play runs a requestAnimationFrame loop with
// effect ticks; a ?shot= URL renders one staged frame and stops, so a
// headless screenshot always catches the exact staged state.

import { VIEW_H, VIEW_W } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stagedState } from './shots.js';
import { newGame } from './state.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state;
if (shot) {
  // Screenshot mode: one deterministic frame, no loop, no animation drift.
  state = stagedState(Number(shot));
  render(ctx, state);
} else {
  state = newGame();
  attachInput(canvas, state, () => render(ctx, state));
  render(ctx, state);
  const loop = () => {
    for (const f of state.floaters) { f.life -= 0.012; f.y -= 0.7; }
    state.floaters = state.floaters.filter((f) => f.life > 0);
    for (const d of state.droplets) { d.y += d.vy; d.life -= 0.03; }
    state.droplets = state.droplets.filter((d) => d.life > 0);
    render(ctx, state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Exposed for play-testing in the console; never read by the game itself.
window.__kebun = { state };
