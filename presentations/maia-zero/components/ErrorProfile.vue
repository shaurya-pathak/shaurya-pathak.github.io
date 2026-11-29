<script setup>
import { errors } from '../data/results.js'

const LO = 0.4, HI = 1.3
const x = v => `${((v - LO) / (HI - LO)) * 100}%`
</script>

<template>
  <div class="ep">
    <div class="row head">
      <span />
      <span class="plot">
        <span v-for="t in [0.5, 0.75, 1.0, 1.25]" :key="t" class="tick" :style="{ left: x(t) }">{{ t.toFixed(2) }}×</span>
      </span>
      <span class="num">big blunders</span>
    </div>
    <div v-for="e in errors" :key="e.name" class="row" :class="{ human: e.human, best: e.best, ref: e.ref }">
      <span class="label-col">
        <span class="name">{{ e.name }}</span>
        <span v-if="e.sub" class="sub">{{ e.sub }}</span>
      </span>
      <span class="plot">
        <span class="zone" :style="{ left: x(0.9), width: `calc(${x(1.1)} - ${x(0.9)})` }" />
        <span class="base" />
        <span class="humanline" :style="{ left: x(1) }" />
        <span class="dot" :style="{ left: x(e.ratio) }" />
        <span class="val" :style="{ left: `calc(${x(e.ratio)} + 16px)` }">{{ e.ratio.toFixed(2) }}×</span>
      </span>
      <span class="num">{{ e.over300 }}</span>
    </div>
    <div class="row foot">
      <span />
      <span class="plot ends"><span>cleaner than humans</span><span>sloppier than humans</span></span>
      <span />
    </div>
  </div>
</template>

<style scoped>
.ep { margin-top: 16px; }
.row { display: grid; grid-template-columns: 270px 1fr 130px; gap: 24px; align-items: center; height: 70px; }
.head { height: 28px; font-size: 15px; color: var(--muted); }
.label-col { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; }
.name { text-align: right; font-size: 22px; color: #3b4347; }
.sub { text-align: right; font-size: 13.5px; color: var(--muted); margin-top: 3px; }
.row.human .name, .row.best .name, .row.ref .name { font-weight: 650; color: var(--paper); }
.plot { position: relative; height: 100%; }
.tick { position: absolute; transform: translateX(-50%); }
.zone { position: absolute; top: 0; bottom: 0; background: var(--accent-soft); }
.base { position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: #d5dcdf; }
.humanline { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--paper); opacity: .35; }
.dot { position: absolute; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; background: #b1bbc0; border: 2px solid var(--ink); }
.row.best .dot { background: var(--accent); }
.row.ref .dot { background: #b8763e; }
.row.human .dot { background: var(--paper); }
.val { position: absolute; top: 50%; transform: translateY(-50%); font-size: 18px; font-weight: 600; }
.num { font-size: 28px; font-weight: 650; text-align: center; font-variant-numeric: tabular-nums; }
.head .num { font-size: 15px; font-weight: 400; }
.ends { display: flex; justify-content: space-between; font-size: 16px; color: var(--muted); }
</style>
