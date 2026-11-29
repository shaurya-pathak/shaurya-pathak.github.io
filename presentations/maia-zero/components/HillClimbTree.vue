<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)

const W = 1140
const H = 455
const yFor = pct => 320 - ((pct - 30) / 24) * 235

// All steps run on GPT-6.2 Sol — no model-switching confusion.
const spine = [
  { id: 's0', x: 115,  pct: 36.5, label: 'GPT-6.2 Sol + text', val: '36.5%',  human: false },
  { id: 's1', x: 365,  pct: 38.4, label: '1 game session',     val: 'memory', human: true, who: 'me · keep plan across moves' },
  { id: 's2', x: 635,  pct: 40.6, label: 'Verified lines',     val: '40.6%',  human: true, who: 'me · keep human misses' },
  { id: 's3', x: 915,  pct: 42.7, label: '8×8 visual board',   val: '42.7%',  human: true, who: 'me · show the board' },
]

// Tested and rejected strategies branching off each GPT-6.2 Sol milestone
const rejected = [
  { from: 0, tx: 140, ty: 348, label: 'JEV-like model ranker',  why: 'rook shuffles · 3× tokens' },
  { from: 1, tx: 390, ty: 392, label: 'JSON plan handoffs',     why: 'extra ceremony' },
  { from: 2, tx: 615, ty: 326, label: 'Auto-prompt qualifiers', why: 'overfit prompt bloat' },
  { from: 2, tx: 660, ty: 396, label: 'Narrow tactical patch',  why: 'lost 18 cp on 96 positions' },
  { from: 3, tx: 880, ty: 340, label: '64-sq control grid',     why: 'reduced to 37.5% · visual noise' },
]

const spinePath = computed(() =>
  spine.map((n, i) => `${i === 0 ? 'M' : 'L'} ${n.x} ${yFor(n.pct).toFixed(1)}`).join(' ')
)

const maiaY = yFor(47.9)
const maiaLoY = yFor(38.2)
const maiaHiY = yFor(52.5)
</script>

<template>
  <div class="hc-wrap">
    <svg :viewBox="`0 0 ${W} ${H}`" class="hc-svg">
      <!-- Maia-2 95% CI reference band + line -->
      <rect x="44" :y="maiaHiY" :width="W - 64" :height="maiaLoY - maiaHiY"
        fill="#b8763e" opacity="0.06" rx="6" />
      <line x1="44" :y1="maiaY" :x2="W - 20" :y2="maiaY"
        stroke="#b8763e" stroke-width="1.6" stroke-dasharray="6 5" opacity="0.72" />
      <text x="54" :y="maiaY - 10" text-anchor="start" class="ref-lbl">
        Maia-2 (supervised) · 47.9%
      </text>

      <!-- Subtle baseline gridlines -->
      <g v-for="tick in [35, 40, 45]" :key="tick">
        <line x1="44" :y1="yFor(tick)" :x2="W - 20" :y2="yFor(tick)" stroke="#eaeff2" stroke-width="1" />
        <text x="36" :y="yFor(tick) + 4" text-anchor="end" class="axis-lbl">{{ tick }}%</text>
      </g>

      <!-- Human idea rail at top (Click 2) -->
      <g class="human-pill" :class="{ on: c >= 2 }">
        <g v-for="n in spine.filter(s => s.human)" :key="`me-${n.id}`">
          <line :x1="n.x" y1="42" :x2="n.x" :y2="yFor(n.pct) - 44"
            stroke="#b8763e" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.75" />
          <rect :x="n.x - 104" y="16" width="208" height="26" rx="13"
            fill="#fdf6ef" stroke="#b8763e" stroke-width="1.4" />
          <text :x="n.x" y="33" text-anchor="middle" class="pill-txt">{{ n.who }}</text>
        </g>
      </g>

      <!-- Rejected branches (Click 1) -->
      <g class="fade-group" :class="{ on: c >= 1 }">
        <g v-for="(r, idx) in rejected" :key="idx">
          <path
            :d="`M ${spine[r.from].x} ${yFor(spine[r.from].pct)} C ${spine[r.from].x} ${yFor(spine[r.from].pct) + 70} ${r.tx} ${r.ty - 55} ${r.tx} ${r.ty}`"
            fill="none" stroke="#c4423d" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.58"
          />
          <g :transform="`translate(${r.tx}, ${r.ty})`">
            <circle r="9.5" fill="#ffffff" stroke="#c4423d" stroke-width="1.8" />
            <text y="4.5" text-anchor="middle" class="x-mark">×</text>
            <text x="15" y="-2" text-anchor="start" class="rej-name">{{ r.label }}</text>
            <text x="15" y="14" text-anchor="start" class="rej-why">{{ r.why }}</text>
          </g>
        </g>
      </g>

      <!-- Kept spine -->
      <path :d="spinePath" fill="none" stroke="#5d8392" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />

      <!-- Spine nodes -->
      <g v-for="(n, idx) in spine" :key="n.id" :transform="`translate(${n.x}, ${yFor(n.pct)})`">
        <circle v-if="n.human" r="20" fill="none" stroke="#b8763e" stroke-width="2.4"
          class="human-ring" :class="{ on: c >= 2 }" />
        <circle :r="idx === spine.length - 1 ? 11 : 9"
          :fill="idx === spine.length - 1 ? '#3f5f6b' : '#5d8392'"
          stroke="#ffffff" stroke-width="2.5" />
        <text y="-30" text-anchor="middle" class="node-val" :class="{ best: idx === spine.length - 1 }">
          {{ n.val }}
        </text>
        <text y="-14" text-anchor="middle" class="node-lbl" :class="{ best: idx === spine.length - 1 }">
          {{ n.label }}
        </text>
      </g>
    </svg>

    <div class="foot">
      <div class="legend">
        <span><i class="dot kept" />Kept (all GPT-6.2 Sol)</span>
        <span :class="{ dim: c < 1 }"><i class="dot rej" />Tested &amp; rejected</span>
        <span :class="{ dim: c < 2 }"><i class="dot me" />My idea</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hc-wrap { margin-top: 6px; }
.hc-svg { width: 100%; height: auto; overflow: visible; }
.axis-lbl { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 12px; fill: #8b959a; }
.ref-lbl { font-size: 14px; font-weight: 600; fill: #b8763e; }
.node-val { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 15px; font-weight: 600; fill: #3f5f6b; }
.node-val.best { font-size: 18px; font-weight: 700; fill: #181818; }
.node-lbl { font-size: 16px; font-weight: 600; fill: #3b4347; }
.node-lbl.best { font-size: 17px; font-weight: 700; fill: #181818; }
.fade-group { opacity: 0; transition: opacity 0.45s ease; }
.fade-group.on { opacity: 1; }
.x-mark { font-size: 15px; font-weight: 700; fill: #c4423d; }
.rej-name { font-size: 13.5px; font-weight: 600; fill: #4a5257; }
.rej-why { font-size: 11.5px; fill: #8b959a; }
.human-ring, .human-pill { opacity: 0; transition: opacity 0.45s ease; }
.human-ring.on, .human-pill.on { opacity: 1; }
.pill-txt { font-size: 12px; font-weight: 600; fill: #9a5c28; }
.foot { display: flex; justify-content: flex-start; align-items: center; margin-top: 4px; padding: 0 24px; font-size: 15px; color: var(--muted); }
.legend { display: flex; gap: 28px; align-items: center; }
.legend span { display: inline-flex; align-items: center; gap: 8px; transition: opacity 0.35s; }
.legend span.dim { opacity: 0.3; }
.dot { display: inline-block; width: 11px; height: 11px; border-radius: 50%; }
.dot.kept { background: var(--accent); }
.dot.rej { background: #ffffff; border: 2px solid var(--red); }
.dot.me { background: #fdf6ef; border: 2px solid var(--ochre); }
</style>
