<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)

const steps = [
  { x: 110, y: 310, level: 'Snippet',  effort: 'Spell it all out' },
  { x: 370, y: 240, level: 'File',     effort: 'Review structure' },
  { x: 640, y: 165, level: 'Codebase', effort: 'Set architecture' },
  { x: 920, y: 90,  level: 'Platform', effort: 'Define the goal' },
]
</script>

<template>
  <div class="ec">
    <svg viewBox="0 0 1060 390" class="ec-svg">
      <!-- Axes -->
      <line x1="60" y1="340" x2="1010" y2="340" stroke="#d5dde1" stroke-width="1.8" />
      <line x1="60" y1="30" x2="60" y2="340" stroke="#d5dde1" stroke-width="1.8" />
      <text x="535" y="380" text-anchor="middle" class="ax">Trust in the system →</text>
      <text x="20" y="185" text-anchor="middle" transform="rotate(-90 20 185)" class="ax">Level of delegation →</text>

      <!-- Smooth upward curve -->
      <path d="M 110 310 C 260 280, 480 205, 920 90" fill="none" stroke="#5d8392" stroke-width="3.5" stroke-linecap="round" />

      <g v-for="(s, i) in steps" :key="s.level"
         :transform="`translate(${s.x}, ${s.y})`"
         class="pt" :class="{ on: c >= i || i === 0, active: i === Math.min(c, steps.length - 1) }">
        <circle r="10" fill="#5d8392" stroke="#ffffff" stroke-width="3" />
        <text y="-22" text-anchor="middle" class="lvl">{{ s.level }}</text>
        <text y="32" text-anchor="middle" class="eff">{{ s.effort }}</text>
      </g>
    </svg>
    <div class="sub">Bad output isn't a dead end. It's a sign of how much human effort the model still needs.</div>
  </div>
</template>

<style scoped>
.ec { margin-top: 12px; }
.ec-svg { width: 100%; max-height: 390px; overflow: visible; }
.ax { font-size: 16px; fill: #6b7479; }
.pt { opacity: 0.22; transition: opacity 0.4s ease; }
.pt.on { opacity: 1; }
.lvl { font-size: 26px; font-weight: 650; fill: #181818; letter-spacing: -0.02em; }
.eff { font-size: 16px; fill: #6b7479; }
.sub { margin-top: 14px; text-align: center; font-size: 22px; color: var(--muted); }
</style>
