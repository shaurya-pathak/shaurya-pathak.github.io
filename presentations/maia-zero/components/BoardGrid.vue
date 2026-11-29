<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import boards from '../data/boards.json'

// boards.json: 96 frozen human boards, sorted by rating.
const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)

const bothCount = boards.filter(b => b.maia && b.zero).length      // 30
const maiaOnly  = boards.filter(b => b.maia && !b.zero).length     // 16
const zeroOnly  = boards.filter(b => !b.maia && b.zero).length     // 11

function stateClass(b) {
  if (c.value < 1) return 'idle'
  const cls = b.maia && b.zero ? 'both'
    : b.maia ? 'maia'
    : b.zero ? 'zero'
    : 'none'
  const dim = c.value >= 2 && (cls === 'both' || cls === 'none') ? 'dim' : ''
  return `${cls} ${dim}`
}
</script>

<template>
  <div class="single-wrap">
    <div class="top-stats" :class="{ on: c >= 1 }">
      <div class="stat"><i class="sw both" /><strong>{{ bothCount }}</strong> Both</div>
      <div class="stat"><i class="sw maia" /><strong>{{ maiaOnly }}</strong> Maia-2 only</div>
      <div class="stat"><i class="sw zero" /><strong>{{ zeroOnly }}</strong> MAIA-Zero only</div>
      <div class="stat muted-s"><i class="sw none" /><strong>{{ 96 - bothCount - maiaOnly - zeroOnly }}</strong> Neither</div>
    </div>

    <div class="tiles">
      <div v-for="(b, i) in boards" :key="b.id" class="tile" :class="stateClass(b)"
        :style="{ transitionDelay: (c === 1 ? i * 8 : 0) + 'ms' }" />
    </div>

    <div class="foot-row">
      <div class="totals" :class="{ on: c >= 1 }">
        Maia-2: <strong>{{ bothCount + maiaOnly }}/96</strong> · MAIA-Zero: <strong>{{ bothCount + zeroOnly }}/96</strong>
      </div>
      <div class="diff" :class="{ on: c >= 2 }">16 vs. 11 · within noise (p = 0.44)</div>
    </div>
  </div>
</template>

<style scoped>
.single-wrap { margin-top: 18px; }
.top-stats { display: flex; gap: 38px; align-items: center; margin-bottom: 24px; font-size: 22px; opacity: 0.25; transition: opacity 0.4s; }
.top-stats.on { opacity: 1; }
.stat { display: inline-flex; align-items: center; gap: 10px; color: var(--paper); }
.stat.muted-s { color: var(--muted); }
.sw { display: inline-block; width: 18px; height: 18px; border-radius: 5px; }
.sw.both { background: #7b5ea7; }
.sw.maia { background: #c4423d; }
.sw.zero { background: #3b7ea1; }
.sw.none { background: #e3e8eb; }

.tiles { display: grid; grid-template-columns: repeat(16, 1fr); gap: 9px; }
.tile { height: 48px; border-radius: 7px; background: #eef1f3; border: 1px solid #e1e6e9; transition: background 0.35s, opacity 0.35s, border-color 0.35s; }
.tile.both { background: #7b5ea7; border-color: #654a8d; }
.tile.maia { background: #c4423d; border-color: #a63430; }
.tile.zero { background: #3b7ea1; border-color: #2f6684; }
.tile.none { background: #e6ebee; border-color: #dce2e6; }
.tile.dim  { opacity: 0.18; }

.foot-row { display: flex; justify-content: space-between; align-items: baseline; margin-top: 26px; }
.totals { font-size: 22px; color: var(--muted); opacity: 0; transition: opacity 0.4s; }
.totals.on { opacity: 1; }
.totals strong { color: var(--paper); }
.diff { font-size: 28px; font-weight: 600; color: var(--accent-dark); opacity: 0; transition: opacity 0.4s; }
.diff.on { opacity: 1; }
</style>
