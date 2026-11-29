<script setup>
import { progression } from '../data/results.js'

const MAX = 60
const pct = v => `${(v / MAX) * 100}%`
const maia = progression.find(r => r.ref)
</script>

<template>
  <div class="bars">
    <div class="head">
      <span />
      <span class="axis"><span v-for="t in [0, 10, 20, 30, 40, 50, 60]" :key="t" :style="{ left: pct(t) }">{{ t }}%</span></span>
    </div>
    <div v-for="r in progression" :key="r.name" class="row" :class="{ best: r.best, ref: r.ref }">
      <span class="name">{{ r.name }}</span>
      <span class="track">
        <span class="band" :style="{ left: pct(maia.lo), width: pct(maia.hi - maia.lo) }" />
        <span class="fill" :style="{ width: pct(r.rate) }" />
        <span v-if="r.lo !== null" class="ci" :style="{ left: pct(r.lo), width: pct(r.hi - r.lo) }" />
        <span class="val" :style="{ left: `calc(${pct(r.hi ?? r.rate)} + 8px)` }">{{ r.rate.toFixed(1) }}%</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.bars { margin-top: 20px; }
.head, .row { display: grid; grid-template-columns: 240px 1fr 60px; gap: 24px; align-items: center; }
.head { height: 24px; font-size: 13px; color: var(--muted); }
.axis { position: relative; height: 100%; }
.axis span { position: absolute; transform: translateX(-50%); }
.row { height: 50px; }
.name { font-size: 21px; text-align: right; color: #3b4347; }
.row.best .name, .row.ref .name { font-weight: 650; color: var(--paper); }
.track { position: relative; height: 26px; }
.band { position: absolute; top: -9px; bottom: -9px; background: #b8763e; opacity: .07; }
.fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 0 4px 4px 0; background: #cdd5d9; }
.row.best .fill { background: var(--accent); }
.row.ref .fill { background: #b8763e; }
.ci { position: absolute; top: 50%; height: 2px; background: var(--paper); opacity: .55; }
.ci::before, .ci::after { content: ''; position: absolute; top: -6px; width: 2px; height: 14px; background: var(--paper); }
.ci::before { left: 0; } .ci::after { right: 0; }
.val { position: absolute; top: 0; font-size: 19px; font-weight: 600; }
.r { font-size: 17px; text-align: right; font-variant-numeric: tabular-nums; }
</style>
