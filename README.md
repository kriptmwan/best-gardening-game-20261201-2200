# Kebun Musim — Season Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kriptmwan/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kriptmwan/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game for the make.fun bounty
**[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200)**.
It runs offline in a desktop browser from static files — no network, no build step.

## How to play

You own 12 garden beds across four seasons. Plant seeds, water them, harvest
when mature, sell for coins, and buy more seeds. Each crop runs on its own
schedule, and each season rewards one crop with a +50% sale bonus — planting
the right crop at the right time is the whole game.

- **Sawi** — 2 days, cheap and fast, likes three seasons.
- **Tomat** — 3 days, steady earner, loves the heat.
- **Labu** — 4 days, big payout, autumn only.
- **Stroberi** — 5 days, the richest crop, spring only.

Watered crops grow one stage a day; dry crops stall. Soil moisture carries
between days. A crop planted out of season withers when the season turns —
clear it with the basket and plant again.

## Controls

- **Mouse**: click a plot to use the selected tool; click a shop row to buy a seed.
- **1 / 2 / 3**: watering can / seeds / basket.
- **4 / 5 / 6 / 7**: pick Sawi / Tomat / Labu / Stroberi.
- **Space**: end the day. **Arrows + Enter**: move the cursor, use the tool.

## Run it

```sh
node serve.ts   # http://localhost:8080
```

## Layout

- `game/` — the playable game: `index.html` plus `src/` modules, one job each
  (`config.js` palette/crops/seasons/layout, `state.js` rules, `render.js`
  canvas drawing, `input.js` mouse/keyboard, `shots.js` screenshot staging,
  `main.js` boot).
- `screenshots/` — 4 real renders of the game (fresh beds, mid-growth watering,
  harvest, new season).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
