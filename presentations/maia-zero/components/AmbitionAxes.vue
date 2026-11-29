<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)

// Center (340, 225), radius 165
const cx = 340, cy = 225, R = 165
// Speed-only polygon vs full 4-dimension polygon
const speedOnly = `${cx},${cy - R * 0.92} ${cx + R * 0.16},${cy} ${cx},${cy + R * 0.16} ${cx - R * 0.16},${cy}`
const fullPoly  = `${cx},${cy - R * 0.92} ${cx + R * 0.92},${cy} ${cx},${cy + R * 0.92} ${cx - R * 0.92},${cy}`
</script>

<template>
  <div class="amb">
    <svg viewBox="0 0 680 450" class="amb-svg">
      <!-- Concentric reference diamonds -->
      <polygon v-for="s in [0.33, 0.66, 0.95]" :key="s"
        :points="`${cx},${cy - R*s} ${cx + R*s},${cy} ${cx},${cy + R*s} ${cx - R*s},${cy}`"
        fill="none" stroke="#e4eaed" stroke-width="1.3" />
      <!-- Axes -->
      <line :x1="cx" :y1="cy - R" :x2="cx" :y2="cy + R" stroke="#d5dde1" stroke-width="1.4" />
      <line :x1="cx - R" :y1="cy" :x2="cx + R" :y2="cy" stroke="#d5dde1" stroke-width="1.4" />

      <!-- Full ambition polygon (Click 1) -->
      <polygon :points="fullPoly" fill="#5d8392" fill-opacity="0.16" stroke="#5d8392" stroke-width="3"
        class="poly-full" :class="{ on: c >= 1 }" />

      <!-- Speed-only sliver (Click 0) -->
      <polygon :points="speedOnly" fill="#b8763e" fill-opacity="0.22" stroke="#b8763e" stroke-width="2.5"
        class="poly-speed" :class="{ dim: c >= 1 }" />

      <!-- Vertex dots -->
      <circle :cx="cx" :cy="cy - R * 0.92" r="7" fill="#b8763e" />
      <g class="poly-full" :class="{ on: c >= 1 }">
        <circle :cx="cx + R * 0.92" :cy="cy" r="7" fill="#5d8392" />
        <circle :cx="cx" :cy="cy + R * 0.92" r="7" fill="#5d8392" />
        <circle :cx="cx - R * 0.92" :cy="cy" r="7" fill="#5d8392" />
      </g>

      <!-- Axis Labels -->
      <text :x="cx" :y="cy - R - 24" text-anchor="middle" class="lbl speed">Speed</text>
      <text :x="cx + R + 22" :y="cy + 7" text-anchor="start" class="lbl other" :class="{ on: c >= 1 }">Altitude</text>
      <text :x="cx" :y="cy + R + 34" text-anchor="middle" class="lbl other" :class="{ on: c >= 1 }">Depth</text>
      <text :x="cx - R - 22" :y="cy + 7" text-anchor="end" class="lbl other" :class="{ on: c >= 1 }">Range</text>
    </svg>

    <div class="side">
      <div class="note" :class="{ dim: c >= 1 }">
        <div class="k ochre">Where we usually stop</div>
        <div class="v">Just doing the same work faster</div>
      </div>
      <div class="note" :class="{ off: c < 1 }">
        <div class="k accent">Where the leverage is</div>
        <div class="v">Higher altitude, deeper exploration, wider range</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.amb { display: grid; grid-template-columns: 1.15fr 0.85fr; align-items: center; gap: 24px; margin-top: 10px; }
.amb-svg { width: 100%; max-height: 440px; overflow: visible; }
.lbl { font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
.lbl.speed { fill: #b8763e; }
.lbl.other { fill: #b6c0c5; transition: fill 0.45s ease; }
.lbl.other.on { fill: #181818; }
.poly-full { opacity: 0; transition: opacity 0.5s ease; }
.poly-full.on { opacity: 1; }
.poly-speed { transition: opacity 0.45s ease; }
.poly-speed.dim { opacity: 0.25; }
.side { display: flex; flex-direction: column; gap: 38px; padding-right: 16px; }
.note { transition: opacity 0.45s ease; }
.note.dim { opacity: 0.35; }
.note.off { opacity: 0; }
.k { font-size: 16px; font-weight: 650; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
.v { font-size: 28px; line-height: 1.25; letter-spacing: -0.02em; color: var(--paper); }
</style>
