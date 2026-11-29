<script setup>
import { models } from '../data/results.js'

const W = 1000, H = 400, L = 70, B = 44, T = 16, R = 20
const XMAX = 13, YMAX = 650
const sx = v => L + (v / XMAX) * (W - L - R)
const sy = v => H - B - (v / YMAX) * (H - B - T)
const good = m => m.cpl < 50
// Hand-placed labels where points crowd: [dx, dy, anchor]
const PLACE = {
  'gpt-6.2-sol low': [0, -18, 'end'],
  'gemini-3.8-flash low': [0, -18, 'start'],
  'gpt-6-luna none': [14, -8, 'start'],
  'deepseek-v4.1-flash none': [14, 16, 'start'],
  'deepseek-v4.1-flash low': [-16, 5, 'end'],
  'gpt-6.1-terra low': [0, -16, 'middle'],
}
const lab = m => {
  const r = 6 + m.hangs * 0.9
  const [dx, dy, anchor] = PLACE[`${m.name} ${m.effort}`] ?? [r + 8, 5, 'start']
  return { x: sx(m.sec) + (dx < 0 ? dx - r + 6 : dx), y: sy(m.cpl) + dy, anchor }
}
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="sc">
    <rect :x="sx(0)" :y="T" :width="sx(3) - sx(0)" :height="H - B - T" fill="#d9433f" opacity=".07" />
    <text :x="sx(3) + 14" :y="sy(600) + 6" style="font-size:20px" fill="#b23733">under 3 s: 420–615 cp</text>
    <g v-for="t in [0, 2, 4, 6, 8, 10, 12]" :key="'x' + t">
      <line :x1="sx(t)" :x2="sx(t)" :y1="H - B" :y2="H - B + 6" stroke="#9ba6ab" />
      <text :x="sx(t)" :y="H - B + 24" text-anchor="middle" style="font-size:14px" fill="#6b7479">{{ t }}s</text>
    </g>
    <g v-for="t in [0, 200, 400, 600]" :key="'y' + t">
      <line :x1="L" :x2="W - R" :y1="sy(t)" :y2="sy(t)" stroke="#e5eaec" />
      <text :x="L - 12" :y="sy(t) + 5" text-anchor="end" style="font-size:14px" fill="#6b7479">{{ t }}</text>
    </g>
    <line :x1="L" :x2="W - R" :y1="sy(65)" :y2="sy(65)" stroke="#202a22" stroke-dasharray="5 5" opacity=".6" />
    <text :x="sx(3) + 10" :y="sy(65) - 8" text-anchor="start" style="font-size:17px" fill="#181818">humans</text>
    <text :x="L - 52" :y="(H - B) / 2" style="font-size:14px" fill="#6b7479" :transform="`rotate(-90 ${L - 52} ${(H - B) / 2})`" text-anchor="middle">mean centipawn loss</text>
    <text :x="(W + L) / 2" :y="H - 4" style="font-size:14px" fill="#6b7479" text-anchor="middle">median seconds per move</text>
    <g v-for="m in models" :key="m.name + m.effort">
      <circle :cx="sx(m.sec)" :cy="sy(m.cpl)" :r="6 + m.hangs * 0.9" :fill="good(m) ? '#5d8392' : '#b1bbc0'" stroke="#fff" stroke-width="2" />
      <text v-if="good(m)" :x="lab(m).x" :y="lab(m).y" :text-anchor="lab(m).anchor" style="font-size:17px" fill="#181818" font-weight="600">{{ m.name }}</text>
    </g>
  </svg>
</template>

<style scoped>
.sc { width: 100%; height: auto; margin-top: -10px; }
</style>
