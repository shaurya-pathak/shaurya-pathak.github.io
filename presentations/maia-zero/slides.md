---
theme: academic
routerMode: hash
layout: cover
title: Forecasting Irrational Agents by Playing Chess
author: Shaurya Pathak
coverAuthor: Shaurya Pathak
coverDate: ''
colorSchema: light
aspectRatio: 16/9
canvasWidth: 1280
transition: fade
fonts:
  sans: Montserrat
  mono: Roboto Mono
  weights: '200,400,600,700'
themeConfig:
  paginationX: r
  paginationY: t
  paginationPagesDisabled: [1]
---

<style>
@import './style.css';
</style>

# Forecasting Irrational Agents by Playing Chess

---
title: About me
---

<div class="statement">
  <div class="line">Shaurya Pathak</div>
  <div class="line muted small">Casual chess player · AI in QA at NVIDIA</div>
</div>

---

# Agenda

<ul class="plain big-list">
  <li>How I use AI</li>
  <li>The problem</li>
  <li>My approach</li>
  <li>Results</li>
  <li>Opportunities</li>
</ul>

---
clicks: 1
---

# Increasing ambition

<AmbitionAxes />

<!--
I want to start with how I think about getting the most out of AI before setting up the chess problem.
First: increase ambition. There's a great framing of four dimensions where AI helps us: Speed, Altitude, Depth, and Range. Most of us limit ourselves to Speed, doing the exact same work faster, instead of pushing higher altitude, deeper exploration, and wider range.
-->

---
clicks: 3
---

# Mistakes are an effort curve

<EffortCurve />

<!--
Second: always view bad AI output as needing the right level of effort, not a hard ceiling.
Take the most naive AI that just repeats everything back to you: theoretically, you could write out everything and get the right answer, which is maximal human effort.
As you trust AI as a more intelligent system, you delegate higher levels: snippet to file to codebase to platform. The right answer is always somewhere; our job is defining the right amount of human involvement to get there.
-->

---

# Every "how" is a benchmark

<div class="swaps">
  <div><span class="from">"Use Postgres, index X"</span><span class="to">"Organize data for querying"</span></div>
  <div v-click><span class="from">Hint on how</span><span class="to">Benchmark to remove</span></div>
</div>

<!--
Third: every step of human instruction on the "how" should be treated as a benchmark when building an AI system.
If you're organizing data for querying later and you say "use Postgres and index on this," you're constraining an intelligent system. Maybe you don't need a database at all; maybe the incoming data is unstructured and belongs in a data lake.
Every bit of instruction on *how* to do something is a hint we add only because today's model isn't strong enough yet. With a cheaper, better model, we shouldn't even bother.
-->

---

# Bots don't play like people

<BotVsHuman />

<!--
Now onto the problem. I played chess as a kid, never got good, kept watching chess content.
People have tried to build human-like bots for years: Play Magnus clones, Chess.com personality bots, strength-limited deterministic engines. They always feel weird: they play rock-solid computer moves and then suddenly drop a piece out of nowhere to simulate a mistake and hit a target Elo. That isn't how humans blunder.
-->

---

# How engines learned

<div class="timeline">
  <div class="step">
    <div class="year">2008</div>
    <div class="name">Stockfish</div>
    <div class="how">Human-written rules</div>
  </div>
  <div class="step" v-click>
    <div class="year">2017</div>
    <div class="name">AlphaZero</div>
    <div class="how">Self-play only</div>
  </div>
  <div class="step" v-click>
    <div class="year">2020–24</div>
    <div class="name">Maia</div>
    <div class="how">Trained on human games</div>
  </div>
  <div class="step now" v-click>
    <div class="year">Now</div>
    <div class="name">MAIA-Zero</div>
    <div class="how">Constrained GPT-6.2 Sol</div>
  </div>
</div>

<!--
AlphaZero (DeepMind, 2017): dropped human-written evaluation entirely and trained from self-play alone, beating Stockfish in a 100-game match (Stockfish later added neural nets and is stronger today). Its games felt strangely human, giving up material for long-term pressure.
Maia (U of Toronto + Microsoft Research) took an AlphaZero-style neural network engine and trained it on real human Lichess games instead of self-play or master games, so it predicts what a human at a given rating will play.
-->

---
title: The reframe
---

<div class="statement">
  <div class="line old">Can AI play chess well?</div>
  <div class="line" v-click>Can AI predict what a 1650 player will play?</div>
</div>

<!--
Chess is a closed sandbox: fixed rules, a perfect referee in Stockfish, and millions of real human decisions with ratings and clocks on Lichess.
Talking to experts here: game theory gives us deep tools for rational agents. People aren't rational, and the irrational part is much harder to model. In essence, this project is a very small, narrowly scoped forecasting model.
-->

---

# How Maia works

<div class="side-cols">
  <div class="col">
    <div class="col-h">Clones the output</div>
    <div class="col-p">Takes a neural chess engine (like AlphaZero) and trains it on human games to predict the single most likely move at each board.</div>
  </div>
  <div class="col" v-click>
    <div class="col-h">Plans vs. single moves</div>
    <div class="col-p">On any single move, a blunder is rarely the most likely move. Real human mistakes come from pursuing a flawed plan or missing a piece in the corner.</div>
  </div>
</div>

<!--
Maia is great at what it was trained for: optimizing, at a move level, what the most likely human move is for a single board.
What it isn't trying to replicate is the process across a full game. If a human has a flawed plan and keeps pursuing it, they aren't looking at each move in a vacuum. And on any given board, the single most likely move is usually not a blunder. Blunders happen because of an oversight across moves. Optimizing purely move-by-move still misses how a full game unfolds.
-->

---
title: The thesis
---

<div class="statement">
  <div class="line old">Clone the output.</div>
  <div class="line accent" v-click>Clone the process.</div>
</div>

<!--
Instead of cloning move frequencies from huge archives, constrain a reasoning model (GPT-6.2 Sol) to imitate the human process: what it sees, what it remembers across a game, and when it thinks deeper. With more resources, iteration, custom small models, or internal engines, a constrained system like this can imitate real human behavior.
-->

---

# The hill climb

<div class="loop">
  <div class="node"><div class="t">Play</div></div>
  <div class="node" v-click><div class="t">Score</div></div>
  <div class="node human" v-click><div class="t">Plan</div><div class="d">+ me</div></div>
  <div class="node" v-click><div class="t">Edit</div></div>
</div>

<div class="loop-foot" v-click>
  Scored on 96 frozen positions (one per Lichess game, 1500–1900 Elo), error profile, and full-game realism.
</div>

<!--
How I set up the hill climb:
1. Play: GPT-6.2 Sol plays full Rapid games in one persistent session, so plans carry across moves.
2. Score: benchmark against 96 frozen positions sampled from 96 distinct real Lichess games (average 1658 Elo). Do we make similar moves, similar error profiles, and realistic full games? Note: there is real subjectivity here; there's no exact formula to classify a "human mistake."
3. Plan (+ me): parallel reviewers analyze the games, and I supplement the plan step with extra ideas from my perspective.
4. Edit & repeat: fast iteration to test, refine, or reject strategies.
-->

---

# Where I stepped in

<div class="swaps">
  <div><span class="from">Exceptions for every mistake</span><span class="to">Systemic changes + size caps</span></div>
  <div v-click><span class="from">Testing on a few positions</span><span class="to">96 held-out Lichess positions</span></div>
  <div v-click><span class="from">Fixing every Maia mismatch</span><span class="to">Keep moves that look human</span></div>
</div>

<!--
1. GPT-6.2 Sol really liked making low-level exceptions and overfitting the training set: every time it made a mistake, it added another narrow qualifier and blew the prompt up to 600 words without systemically reasoning better. I capped prompt growth and cut narrow qualifiers.
2. Small replays lied: a narrow tactical patch that passed a handful of test positions regressed by +18 cp on 96 held-out Lichess positions.
3. Most importantly, I stopped treating every spot where Maia matched the human and we didn't as a bug. If our miss looked genuinely human (like missing a deep clearance-plus-pin), don't force Sol to fix it. Only fix board-reading bugs like dropping a bishop onto an attacked square.
-->

---
clicks: 2
---

# How the hill climb played out

<HillClimbTree />

<!--
Click 0: Every step runs on GPT-6.2 Sol. Starting from text notation (36.5% on the 96 frozen positions), adding one continuous game session, optional verified lines (40.6%), and an 8×8 visual board (42.7%), landing inside Maia-2's 95% confidence band (38.2–57.8%) with zero human-move training.
Click 1: The real benefit of this loop is testing, refining, and rejecting strategies at high speed. We tried and rejected a JEV-like model ranker (rook shuffles, 3× tokens), JSON plan handoffs, auto-prompt qualifiers (overfit prompt bloat), narrow tactical patches (+18 cp regression on the 96 positions), and a 64-square control grid (reduced match rate to 37.5% from visual noise).
Click 2: Supplying extra ideas from my own perspective at the plan step: keeping one continuous session, preserving human-looking misses, and showing the model a visual 8×8 board.
-->

---
clicks: 1
---

# The final model

<FinalArch />

<!--
Here is the final Rapid architecture we landed on:
- Inputs: an 8×8 visual board, one persistent game session so plans carry forward, and optional verified lines.
- Reactive entropy router: we actually include Maia-2 (10 ms on CPU) as a reactive engine to estimate position entropy, telling us whether a move is a simple recapture or an ambiguous crossroads that deserves deeper System 2 thinking.
- Adaptive GPT-6.2 Sol reasoning: scales effort (low, medium, high) with position entropy.
- Scoped strictly to Rapid time controls (about 40 cents per full game); Blitz premoves are a different problem.
-->

---
clicks: 2
---

# Same 96 positions

<BoardGrid />

<!--
Exact same 96 frozen positions (one per Lichess game, 1500–1900 Elo, average 1658).
Purple = both Maia-2 and MAIA-Zero matched the real human move (30 positions).
Red = only Maia-2 matched (16 positions).
Blue = only MAIA-Zero matched (11 positions).
Grey = neither (39 positions).

Looking only at where they disagree: 16 vs. 11. Paired gap −5.2 pts, 95% CI [−15.6, +5.2], McNemar p = 0.44. Comparable to supervised Maia-2 on this sample with zero human-move training.
-->

---

# Accurate per move, different over a game

<ErrorProfile />

<!--
On a move-by-move basis, Maia-2 looks great (47.9% exact match). Expand that prediction across a whole game and let Maia, real 1500–1900 humans, and our model play, and the difference shows up:
- Notice we specify 1500–1900 Lichess humans (avg 1658 Elo, 65.0 cp average loss on Stockfish 19). Magnus Carlsen is closer to ~30 cp, so specifying the rating matters.
- Because Maia picks the single most likely move at each board, it basically never makes a big blunder (0 moves over 300 cp, 0.55× human loss). Real humans and our constrained GPT-6.2 Sol setups still have a real tendency to make big blunders (3 over 300 cp, 0.87× to 1.03× human loss).
-->

---

# What I found working this way

<ul class="plain findings">
  <li><strong>Overfitting is the default.</strong> GPT-6.2 Sol repeatedly narrowed its ambition, adding low-level prompt qualifiers for every mistake.</li>
  <li v-click><strong>The orchestrator model mattered.</strong> Gemini Neon and Claude Opus 5.5 followed generalizable instructions far better than GPT-6.2 Sol in the hill-climb role.</li>
  <li v-click><strong>Human framing still drove the jumps.</strong> With more rounds and tokens, the loop might eventually get there on its own, though most major shifts came from me.</li>
  <li v-click><strong>Rapid works; Blitz is different.</strong> Scoped to Rapid time controls (~$0.40 a game) where reasoning latency fits naturally.</li>
</ul>

<!--
Honest observations from running this workflow:
- There is a strong tendency toward overfitting. GPT-6.2 Sol in the improver role almost always reduced its ambition, patching individual mistakes with narrow prompt rules.
- When running the hill climb with Gemini Neon and Claude Opus 5.5, they were much better at following instructions to build a generalizable human player; GPT-6.2 Sol was surprisingly difficult to steer in that role.
- Most big architectural ideas still came from me, though maybe with enough rounds and token budget an autonomous loop would eventually converge on similar methods.
- Sticking to Rapid time controls makes sense here; Blitz premoves and sub-2-second play are a separate problem.
-->

---

# Other opportunities to explore

<ul class="plain findings">
  <li><strong>Train a small JEV-style decision model.</strong> Untrained endpoints didn't work for chess, but a trained decision model could learn entropy, guide reasoning, and cut the ~$0.40/game cost (even if ROI is still an open question).</li>
  <li v-click><strong>Raise playing strength with motif recognition.</strong> Remind the player of structural patterns (like an isolated queen's pawn in the Caro-Kann or tactical motifs) without hardcoding best moves or fine-tuning an LLM on chess.</li>
  <li v-click><strong>Simulate 2200+ human play.</strong> Close the gap at higher ratings where supervised human game data runs thin.</li>
</ul>

<!--
- JEV / small decision model: we tried an untrained JEV-like endpoint and it was useless since it wasn't trained on chess. With training data, a smaller decision model could learn position entropy, decide when to reason deeper, organize thoughts, and drop game cost well below 40 cents (important if you ever want a chess coaching product), though I'm still cautious on ROI.
- Higher Elo without chess-specific LLM training: motif recognition notes (telling the player "this is an isolated queen's pawn structure in the Caro-Kann" or flagging recurring tactical motifs) without giving away best moves.
- Beyond chess: bounded, constrained AI acting as irrational actors inside larger forecasting systems (markets, security, operations) to better predict what humans actually do.
-->

---
title: Close
---

<div class="statement">
  <div class="line">A very small, narrowly scoped forecasting model.</div>
</div>

<!--
Bring it back to the core thesis before questions: in essence, this project is a very small, narrowly scoped forecasting model. Constrain a reasoning model to clone the human process, let it act, and read its behavior as the forecast.
-->

---
layout: center
---

# Questions?
