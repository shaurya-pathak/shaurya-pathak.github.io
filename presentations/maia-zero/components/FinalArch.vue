<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)
</script>

<template>
  <div class="fa">
    <svg viewBox="0 0 1120 390" class="fa-svg">
      <defs>
        <marker id="fa-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#5d8392" />
        </marker>
        <marker id="fa-arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#b8763e" />
        </marker>
      </defs>

      <!-- Left: Inputs -->
      <g>
        <rect x="20" y="34" width="235" height="72" rx="10" fill="#f6f8f9" stroke="#dde3e6" stroke-width="1.6" />
        <text x="137" y="65" text-anchor="middle" class="t-main">8×8 visual board</text>
        <text x="137" y="88" text-anchor="middle" class="t-sub">spatial view, not raw FEN</text>

        <rect x="20" y="130" width="235" height="72" rx="10" fill="#f6f8f9" stroke="#dde3e6" stroke-width="1.6" />
        <text x="137" y="161" text-anchor="middle" class="t-main">1 persistent session</text>
        <text x="137" y="184" text-anchor="middle" class="t-sub">plans carry across moves</text>

        <rect x="20" y="226" width="235" height="72" rx="10" fill="#f6f8f9" stroke="#dde3e6" stroke-width="1.6" />
        <text x="137" y="257" text-anchor="middle" class="t-main">Verified lines</text>
        <text x="137" y="280" text-anchor="middle" class="t-sub">optional local checks</text>
      </g>

      <!-- Arrows to Center -->
      <path d="M 255 70 L 332 140" fill="none" stroke="#5d8392" stroke-width="2" marker-end="url(#fa-arr)" />
      <path d="M 255 166 L 332 166" fill="none" stroke="#5d8392" stroke-width="2" marker-end="url(#fa-arr)" />
      <path d="M 255 262 L 332 192" fill="none" stroke="#5d8392" stroke-width="2" marker-end="url(#fa-arr)" />

      <!-- Center: Maia-2 Reactive Entropy Router -->
      <g class="fade" :class="{ on: c >= 1 }">
        <rect x="342" y="86" width="260" height="160" rx="12" fill="#fdf6ef" stroke="#b8763e" stroke-width="2" />
        <text x="472" y="126" text-anchor="middle" class="t-ochre">Maia-2 (reactive)</text>
        <text x="472" y="158" text-anchor="middle" class="t-main">Position entropy</text>
        <text x="472" y="186" text-anchor="middle" class="t-sub">Simple recapture vs.</text>
        <text x="472" y="206" text-anchor="middle" class="t-sub">ambiguous crossroads</text>
        <text x="472" y="232" text-anchor="middle" class="t-mono">10 ms · CPU</text>
      </g>

      <!-- Arrows from Center to Effort Tiers -->
      <g class="fade" :class="{ on: c >= 1 }">
        <path d="M 602 128 L 690 82" fill="none" stroke="#b8763e" stroke-width="2" marker-end="url(#fa-arr-o)" />
        <path d="M 602 166 L 690 166" fill="none" stroke="#5d8392" stroke-width="2" marker-end="url(#fa-arr)" />
        <path d="M 602 204 L 690 250" fill="none" stroke="#5d8392" stroke-width="2.4" marker-end="url(#fa-arr)" />
      </g>

      <!-- Right: Adaptive Effort Output -->
      <g class="fade" :class="{ on: c >= 1 }">
        <rect x="700" y="40" width="390" height="72" rx="10" fill="#ffffff" stroke="#b8763e" stroke-width="1.8" />
        <text x="724" y="72" class="t-main">Low entropy</text>
        <text x="724" y="95" class="t-sub">Obvious recapture, fast reactive move</text>

        <rect x="700" y="130" width="390" height="72" rx="10" fill="#ffffff" stroke="#5d8392" stroke-width="1.8" />
        <text x="724" y="162" class="t-main">Moderate entropy</text>
        <text x="724" y="185" class="t-sub">GPT-6.2 Sol at low / medium reasoning</text>

        <rect x="700" y="220" width="390" height="72" rx="10" fill="#e3edf0" stroke="#3f5f6b" stroke-width="2" />
        <text x="724" y="252" class="t-main">High entropy</text>
        <text x="724" y="275" class="t-sub">GPT-6.2 Sol deeper System 2 look (high)</text>
      </g>

      <!-- Feedback loop bottom -->
      <path d="M 895 292 V 348 H 137 V 306" fill="none" stroke="#9aa4a9" stroke-width="1.8" stroke-dasharray="5 5" marker-end="url(#fa-arr)" />
      <text x="516" y="374" text-anchor="middle" class="t-sub">
        Scoped to Rapid time controls · ~$0.40 per full game
      </text>
    </svg>
  </div>
</template>

<style scoped>
.fa { margin-top: 18px; }
.fa-svg { width: 100%; height: auto; overflow: visible; }
.t-main { font-size: 20px; font-weight: 650; fill: #181818; }
.t-ochre { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 14px; font-weight: 600; fill: #b8763e; text-transform: uppercase; letter-spacing: 0.05em; }
.t-sub { font-size: 15px; fill: #6b7479; }
.t-mono { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 13px; fill: #9a5c28; }
.fade { opacity: 0.22; transition: opacity 0.45s ease; }
.fade.on { opacity: 1; }
</style>
