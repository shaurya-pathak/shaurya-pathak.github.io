<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)

// Exact real 1900-2500 Lichess move-time bins from experiments/human-entropy-time-1900plus.json
// Rapid 10m (n=1,638): 25.6% under 3s, median 6.0s
// Blitz 3m (n=1,682): 51.5% under 3s, median 2.0s
const bins = [
  { label: '<2s',    rapid: 10.7, blitz: 31.7, fast: true },
  { label: '2–4s',   rapid: 25.0, blitz: 32.0, fast: true },
  { label: '4–8s',   rapid: 20.4, blitz: 21.9, fast: false },
  { label: '8–15s',  rapid: 19.4, blitz: 9.7,  fast: false },
  { label: '15–30s', rapid: 15.4, blitz: 4.1,  fast: false },
  { label: '30s+',   rapid: 9.2,  blitz: 0.5,  fast: false },
]
const MAX = 35
const h = v => `${(v / MAX) * 100}%`
</script>

<template>
  <div class="ht">
    <div class="charts">
      <div class="panel">
        <div class="ptitle">1900+ Rapid (10 min) <span class="pmeta">median 6.0s · 26% under 3s</span></div>
        <div class="bars">
          <div v-for="b in bins" :key="b.label" class="col">
            <div class="bar-area">
              <div class="bar rapid" :class="{ hi: b.fast }" :style="{ height: h(b.rapid) }">
                <span class="bv">{{ Math.round(b.rapid) }}%</span>
              </div>
            </div>
            <div class="bl">{{ b.label }}</div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="ptitle">1900+ Blitz (3 min) <span class="pmeta">median 2.0s · 52% under 3s</span></div>
        <div class="bars">
          <div v-for="b in bins" :key="b.label" class="col">
            <div class="bar-area">
              <div class="bar blitz" :class="{ hi: b.fast }" :style="{ height: h(b.blitz) }">
                <span class="bv">{{ Math.round(b.blitz) }}%</span>
              </div>
            </div>
            <div class="bl">{{ b.label }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="model-strip" :class="{ on: c >= 1 }">
      <div class="ms-head">
        <span class="ms-title">Final adaptive model: scale reasoning effort by position entropy</span>
        <span class="ms-r">Human entropy ↔ time: r = 0.28 (noisy, not deterministic)</span>
      </div>
      <div class="tiers">
        <div class="t t1"><strong>Low entropy</strong><span>Snap reflex · &lt;2.6s</span></div>
        <div class="t t2"><strong>Routine</strong><span>GPT-6.2 Sol · low</span></div>
        <div class="t t3"><strong>Ambiguous</strong><span>GPT-6.2 Sol · medium</span></div>
        <div class="t t4"><strong>Turning point</strong><span>GPT-6.2 Sol · high tank</span></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ht { margin-top: 12px; display: flex; flex-direction: column; gap: 22px; }
.charts { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.panel { border: 1px solid var(--line); border-radius: 12px; padding: 16px 20px 14px; background: var(--panel); }
.ptitle { font-size: 19px; font-weight: 650; color: var(--paper); display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; }
.pmeta { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 13px; font-weight: 500; color: var(--muted); }
.bars { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.col { display: flex; flex-direction: column; align-items: center; }
.bar-area { width: 100%; height: 155px; display: flex; align-items: flex-end; justify-content: center; }
.bar { width: 78%; border-radius: 5px 5px 0 0; background: #cbd4d9; position: relative; min-height: 4px; }
.bar.rapid.hi { background: var(--accent); }
.bar.blitz.hi { background: var(--ochre); }
.bv { position: absolute; top: -21px; left: 50%; transform: translateX(-50%); font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #3b4347; }
.bl { margin-top: 8px; font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 12px; color: var(--muted); }

.model-strip { border: 1px solid var(--line); border-radius: 12px; padding: 16px 22px; opacity: 0.18; transition: opacity 0.45s; }
.model-strip.on { opacity: 1; }
.ms-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
.ms-title { font-size: 18px; font-weight: 650; color: var(--paper); }
.ms-r { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 13px; color: var(--muted); }
.tiers { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.t { border-radius: 8px; padding: 10px 14px; display: flex; flex-direction: column; gap: 3px; border: 1px solid var(--line); background: #ffffff; }
.t strong { font-size: 16px; color: var(--paper); }
.t span { font-size: 13px; color: var(--muted); }
.t1 { border-left: 4px solid var(--ochre); }
.t2 { border-left: 4px solid #8eaab6; }
.t3 { border-left: 4px solid var(--accent); }
.t4 { border-left: 4px solid var(--accent-dark); }
</style>
