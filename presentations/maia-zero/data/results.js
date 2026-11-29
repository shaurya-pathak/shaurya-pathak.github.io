// All rows: 96 frozen human Lichess boards, Stockfish 19 at 16,000 nodes.
// CPL is mean centipawn loss on the 91 non-mate boards. Humans: 65.0 cp, 22 over 100 cp, 3 over 300 cp.
// Intervals are 95% Wilson. Sources are listed in deck/README.md.
export const progression = [
  { name: 'Random', rate: 3.0, lo: null, hi: null, cpl: null, ratio: null, note: '~33 legal moves per board' },
  { name: 'Heuristic', rate: 20.8, lo: 13.9, hi: 30.0, cpl: 275.4, ratio: 4.24 },
  { name: 'Capture heuristic', rate: 31.2, lo: 22.9, hi: 41.1, cpl: 85.2, ratio: 1.31 },
  { name: 'LLM + FEN string', rate: 36.5, lo: 27.5, hi: 46.4, cpl: 75.9, ratio: 1.17 },
  { name: 'LLM + dual-process', rate: 37.5, lo: 28.5, hi: 47.5, cpl: 66.9, ratio: 1.03 },
  { name: 'LLM + tools', rate: 40.6, lo: 31.3, hi: 50.6, cpl: 50.8, ratio: 0.78 },
  { name: 'LLM + ASCII board', rate: 42.7, lo: 33.3, hi: 52.7, cpl: 56.6, ratio: 0.87, best: true },
  { name: 'Maia-2', rate: 47.9, lo: 38.2, hi: 57.8, cpl: 35.7, ratio: 0.55, ref: true },
]

// Error profile against 1500-1900 Elo humans (mean 1658) on the same boards.
export const errors = [
  { name: 'Maia-2', sub: 'trained on human games', ratio: 0.55, over300: 0, over100: 12, ref: true },
  { name: 'Visual board', sub: 'GPT-6.2 Sol · 8×8 grid', ratio: 0.87, over300: 3, over100: 16, best: true },
  { name: '1500–1900 humans', sub: 'avg 1658 Elo on Lichess', ratio: 1.0, over300: 3, over100: 22, human: true },
  { name: 'Fast + slow', sub: 'gut instinct + reasoner', ratio: 1.03, over300: 3, over100: 17, best: true },
  { name: 'Text notation', sub: 'GPT-6.2 Sol · compact FEN', ratio: 1.17, over300: 5, over100: 24 },
]

// 20 frozen boards, 8×8 ASCII, Stockfish 19 at 16,000 nodes, 14 s cap. Directional (n = 20).
// legal = finished inside 14 s / 1,024 output tokens with a legal move.
export const models = [
  { name: 'gpt-6.2-sol', effort: 'low', legal: 20, sec: 6.77, match: 10, cpl: 20.2, hangs: 0, tokens: 786 },
  { name: 'gemini-3.8-flash', effort: 'low', legal: 18, sec: 7.43, match: 10, cpl: 21.4, hangs: 0, tokens: 1037 },
  { name: 'gpt-6.1-terra', effort: 'low', legal: 14, sec: 10.66, match: 6, cpl: 66.1, hangs: 1, tokens: 1219 },
  { name: 'gpt-5.4-mini', effort: 'low', legal: 4, sec: 5.80, match: 2, cpl: 153.0, hangs: 1, tokens: 1321 },
  { name: 'gpt-6-luna', effort: 'low', legal: 7, sec: 7.74, match: 2, cpl: 304.1, hangs: 2, tokens: 1360 },
  { name: 'gemini-3.5-flash-lite', effort: 'low', legal: 20, sec: 1.41, match: 5, cpl: 420.2, hangs: 6, tokens: 667 },
  { name: 'glm-5.3-flash', effort: 'none', legal: 19, sec: 7.75, match: 3, cpl: 460.6, hangs: 2, tokens: 1137 },
  { name: 'deepseek-v4.1-flash', effort: 'low', legal: 20, sec: 12.13, match: 5, cpl: 493.6, hangs: 8, tokens: 2158 },
  { name: 'gpt-5.4-mini', effort: 'none', legal: 19, sec: 2.37, match: 3, cpl: 502.7, hangs: 8, tokens: 682 },
  { name: 'deepseek-v4.1-flash', effort: 'none', legal: 20, sec: 2.23, match: 1, cpl: 598.9, hangs: 9, tokens: 589 },
  { name: 'gpt-6-luna', effort: 'none', legal: 19, sec: 2.32, match: 1, cpl: 615.0, hangs: 11, tokens: 642 },
]
