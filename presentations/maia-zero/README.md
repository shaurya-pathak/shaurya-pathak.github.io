# Forecasting Irrational Agents by Playing Chess

Slidev deck on [slidev-theme-academic](https://github.com/alexanderdavide/slidev-theme-academic) 3.0.1, light mode. Layout ideas come from the QA Copilot AI Summit deck. Montserrat loads from Google Fonts, so present with internet or it falls back to a system sans.

## Present

```sh
cd deck
npm run dev        # http://localhost:3030, press P for presenter view with notes
npm run build      # static bundle in deck/dist
```

PDF export (`npm run export`) needs `playwright-chromium`, which isn't installed yet.

## Layout

- `slides.md`: slide order, click counts, speaker notes. The notes hold the detail. The slides stay sparse.
- `style.css`: palette and layout helpers on top of the academic theme.
- `components/PositionWalk.vue`: the one-position walkthrough, 5 clicks.
- `components/BoardGrid.vue`: the 96 boards, Maia-2 vs MAIA-Zero, 3 clicks.
- `components/MatchBars.vue`, `ErrorProfile.vue`, `ModelScatter.vue`: result charts.
- `data/boards.json`: per-board match flags, generated from `experiments/ablation-02-ascii.json`.
- `data/results.js`: every number the charts use, with its source in a comment.

The old dark SVGs in `public/` are no longer referenced.

## Sources

| Slide | Numbers | Source |
|---|---|---|
| One position | human-5125175, Qg6 vs Bxf3, +3.0 vs +5.4 | `experiments/ablation-02-ascii.json`. Evals re-run with Stockfish 19, 16,000 nodes |
| Progression, error profile | Match rates, CPL, blunder counts | Stockfish 19 (16,000 nodes) re-run of every row on the 96 frozen boards, Nov 28 |
| Board grid | 41/96, 46/96, 11 vs 16 discordant | `data/boards.json` (Maia-2 match = its top move equals the human move) |
| Timing | 3,320 moves, r = 0.282, KS = 0.087 | `experiments/human-entropy-time-1900plus.json` |
| Model scatter | 11 configs on 20 boards | Model sweep, 14 s cap, 1,024 output tokens |
| Raw LLM | 1409 Elo, 4,442 tokens/turn | Kaggle Game Arena, gpt-6.2-sol |

Checked here: the Wilson 95% intervals for every row and the exact McNemar p = 0.442 (11 vs 16) recompute from the counts.

## What the data supports

- Significant: plain ASCII vs the v0 heuristic (+21.9 pts, p = 0.0001).
- Comparable within noise: plain ASCII vs Maia-2 (−5.2 pts, paired CI [−15.6, +5.2], p = 0.44). Say "comparable", not "matches".
- Directional: ASCII vs FEN (p ≈ 0.31) and ASCII vs the 64-square grid (p ≈ 0.38).
- Directional: the model scatter (n = 20).

## Open items

- The Stockfish 19 re-run with intervals isn't saved under `experiments/`. Commit its output so the progression slide has a file behind it.
- `ablation-02-ascii.json` records humans at 66.3 cp. The re-run gives 65.0 cp. The slides use 65.0 everywhere.
