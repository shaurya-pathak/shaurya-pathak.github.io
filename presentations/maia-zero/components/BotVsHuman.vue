<script setup>
// Illustrative move-by-move error comparison: deterministic engine with injected blunders vs. organic human play.
const moves = Array.from({ length: 24 }, (_, i) => i + 1)
const botLoss = [0, 2, 0, 0, 4, 0, 0, 460, 0, 0, 3, 0, 0, 0, 0, 390, 0, 2, 0, 0, 0, 4, 0, 0]
const humLoss = [12, 28, 18, 45, 22, 65, 35, 95, 42, 130, 55, 25, 48, 80, 165, 70, 38, 90, 115, 50, 40, 75, 30, 55]

const W = 1040, H = 130, MAX = 500
const x = i => 24 + (i / (moves.length - 1)) * (W - 48)
const y = v => H - 16 - (Math.min(v, MAX) / MAX) * (H - 32)
const pathFor = arr => arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
</script>

<template>
  <div class="bvh">
    <div class="track">
      <div class="hdr">
        <span class="title">Deterministic bot (Play Magnus / Chess.com clones)</span>
        <span class="tag red-t">Computer precision, then a random piece drop</span>
      </div>
      <svg :viewBox="`0 0 ${W} ${H}`" class="spark">
        <line x1="24" :y1="y(0)" :x2="W - 24" :y2="y(0)" stroke="#e4eaed" stroke-width="1.2" />
        <path :d="pathFor(botLoss)" fill="none" stroke="#c4423d" stroke-width="3" stroke-linejoin="round" />
        <circle :cx="x(7)" :cy="y(botLoss[7])" r="6" fill="#c4423d" />
        <circle :cx="x(15)" :cy="y(botLoss[15])" r="6" fill="#c4423d" />
        <text :x="x(7) + 12" :y="y(botLoss[7]) + 5" class="anno red-f">injected blunder</text>
        <text :x="x(15) + 12" :y="y(botLoss[15]) + 5" class="anno red-f">injected blunder</text>
      </svg>
    </div>

    <div class="track" v-click>
      <div class="hdr">
        <span class="title">Real human (1500–1900 Elo)</span>
        <span class="tag acc-t">Plans, drift, and small oversights every few moves</span>
      </div>
      <svg :viewBox="`0 0 ${W} ${H}`" class="spark">
        <line x1="24" :y1="y(0)" :x2="W - 24" :y2="y(0)" stroke="#e4eaed" stroke-width="1.2" />
        <path :d="pathFor(humLoss)" fill="none" stroke="#5d8392" stroke-width="3" stroke-linejoin="round" />
        <circle v-for="(v, i) in humLoss" :key="i" :cx="x(i)" :cy="y(v)" r="3.2" fill="#5d8392" />
      </svg>
    </div>

    <div class="axis-note">Move 1 → Move 24 · error per move (centipawn loss)</div>
  </div>
</template>

<style scoped>
.bvh { margin-top: 26px; display: flex; flex-direction: column; gap: 34px; }
.track { border: 1px solid var(--line); border-radius: 12px; padding: 18px 24px 10px; background: var(--panel); }
.hdr { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
.title { font-size: 22px; font-weight: 650; color: var(--paper); }
.tag { font-size: 16px; font-weight: 500; }
.red-t { color: var(--red); }
.acc-t { color: var(--accent-dark); }
.spark { width: 100%; height: auto; }
.anno { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 13px; font-weight: 600; }
.red-f { fill: #c4423d; }
.axis-note { text-align: center; font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 14px; color: var(--muted); margin-top: -12px; }
</style>
