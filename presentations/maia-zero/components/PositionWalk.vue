<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks } = useSlideContext()
const c = computed(() => $clicks.value)

// human-5125175 from experiments/ablation-02-ascii.json (Stockfish 19, 16,000 nodes)
const FEN = 'r4rk1/ppp2ppp/3p1q2/2b3B1/4P1b1/5N2/PPP2PPP/R2Q1RK1'
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟', K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' }
const S = 64

const pieces = []
FEN.split('/').forEach((row, r) => {
  let f = 0
  for (const ch of row) {
    if (/\d/.test(ch)) { f += Number(ch); continue }
    pieces.push({ r, f, ch, white: ch === ch.toUpperCase() })
    f++
  }
})

const sq = s => ({ f: s.charCodeAt(0) - 97, r: 8 - Number(s[1]) })
const center = s => { const p = sq(s); return { x: p.f * S + S / 2, y: p.r * S + S / 2 } }

function arrow(from, to) {
  const a = center(from), b = center(to)
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy)
  const ux = dx / len, uy = dy / len
  return { x1: a.x + ux * 8, y1: a.y + uy * 8, x2: b.x - ux * 18, y2: b.y - uy * 18 }
}

const arrows = computed(() => {
  const list = []
  if (c.value >= 1) list.push({ ...arrow('g5', 'f6'), color: '#d9433f', key: 'threat' })
  if (c.value >= 2) list.push({ ...arrow('f6', 'g6'), color: '#e0a400', key: 'human' })
  if (c.value >= 3) list.push({ ...arrow('g4', 'f3'), color: '#4f8a00', key: 'best' })
  return list
})

const files = 'abcdefgh'
const GLYPHFONT = "'Apple Symbols','Segoe UI Symbol','DejaVu Sans',serif"
</script>

<template>
  <div class="walk">
    <svg class="board" :viewBox="`-22 0 ${S * 8 + 22} ${S * 8 + 22}`">
      <defs>
        <marker v-for="m in ['#d9433f', '#e0a400', '#4f8a00']" :id="'h' + m.slice(1)" :key="m" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" :fill="m" />
        </marker>
      </defs>
      <template v-for="r in 8" :key="'r' + r">
        <rect v-for="f in 8" :key="f" :x="(f - 1) * S" :y="(r - 1) * S" :width="S" :height="S"
          :fill="(r + f) % 2 === 0 ? '#eef3f5' : '#b3c6ce'" />
      </template>
      <rect v-if="c >= 1" :x="5 * S" :y="2 * S" :width="S" :height="S" fill="#d9433f" opacity=".22" />
      <text v-for="p in pieces" :key="`${p.r}${p.f}`" :x="p.f * S + S / 2" :y="p.r * S + S / 2 + 2"
        text-anchor="middle" dominant-baseline="central" style="font-size:50px"
        :fill="p.white ? '#ffffff' : '#1e2420'" :stroke="p.white ? '#1e2420' : 'none'" stroke-width="1.4"
        :style="{ fontFamily: GLYPHFONT }">{{ GLYPH[p.ch] }}</text>
      <line v-for="a in arrows" :key="a.key" :x1="a.x1" :y1="a.y1" :x2="a.x2" :y2="a.y2" :stroke="a.color"
        stroke-width="11" stroke-linecap="round" opacity=".88" :marker-end="`url(#h${a.color.slice(1)})`" class="arrow" />
      <text v-for="(f, i) in files" :key="f" :x="i * S + S / 2" :y="S * 8 + 16" text-anchor="middle" style="font-size:13px" fill="#6b7479">{{ f }}</text>
      <text v-for="i in 8" :key="'n' + i" x="-11" :y="(i - 1) * S + S / 2 + 4" text-anchor="middle" style="font-size:13px" fill="#6b7479">{{ 9 - i }}</text>
    </svg>

    <div class="side">
      <div class="who">1628 · Black to move</div>
      <div class="row" :class="{ on: c >= 2 }"><span class="dot" style="background:#e0a400" /><span class="who-name">Human</span><span class="mv">Qg6</span></div>
      <div class="row" :class="{ on: c >= 3 }"><span class="dot" style="background:#4f8a00" /><span class="who-name">Stockfish</span><span class="mv">Bxf3</span></div>
      <div class="sep" :class="{ on: c >= 4 }" />
      <div class="row" :class="{ on: c >= 4 }"><span class="dot" style="background:#b8763e" /><span class="who-name">Maia-2</span><span class="mv">Bxf3</span></div>
      <div class="row zero" :class="{ on: c >= 5 }"><span class="dot" style="background:#5d8392" /><span class="who-name">MAIA-Zero</span><span class="mv">Qg6</span><span class="tag">= human</span></div>
    </div>
  </div>
</template>

<style scoped>
.walk { display: grid; grid-template-columns: 470px 1fr; gap: 44px; align-items: start; margin-top: -6px; }
.board { width: 470px; height: 470px; border-radius: 8px; }
.arrow { animation: draw .5s ease-out; }
@keyframes draw { from { opacity: 0 } to { opacity: .88 } }
.side { padding-top: 40px; }
.who { font-size: 18px; color: var(--muted); margin-bottom: 30px; font-family: 'Roboto Mono', ui-monospace, monospace; }
.row { display: grid; grid-template-columns: 26px 200px auto auto; align-items: center; gap: 0; padding: 12px 0; opacity: 0; transform: translateY(6px); transition: all .45s ease; }
.row.on { opacity: 1; transform: none; }
.dot { width: 14px; height: 14px; border-radius: 50%; }
.who-name { font-size: 26px; color: var(--muted); }
.mv { font-size: 48px; font-weight: 600; letter-spacing: -0.03em; }
.row.zero .who-name { color: var(--paper); font-weight: 600; }
.tag { margin-left: 22px; font-size: 22px; color: var(--accent-dark); }
.sep { height: 1px; background: var(--line); margin: 18px 0; opacity: 0; transition: opacity .45s; }
.sep.on { opacity: 1; }
</style>
