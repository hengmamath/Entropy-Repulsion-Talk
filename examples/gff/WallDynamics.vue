<script setup>
import SimulationPlayer from '../../components/SimulationPlayer.vue'
import { useId } from 'vue'
import { radius, simulateWall, span, sweeps } from './wall.js'
const strokeId = 'wall-slice-' + useId()

defineProps({
  seed: { type: Number, default: 14 },
  print: Boolean,
})
const x = i => 47 + 925 * i / span
const left = x(span / 2 - radius)
const right = x(span / 2 + radius)

function trajectory(seed) {
  const frames = simulateWall(seed)
  // Freeze both axes for the entire trajectory. The free path lies below the
  // constrained one in this coupling, including outside the wall.
  let low = 0, high = 0
  for (const f of frames) {
    low = Math.min(low, ...f.free)
    high = Math.max(high, ...f.wall)
  }
  const bottom = Math.floor(low / 3), top = Math.ceil(high / 3)
  const ticks = Array.from({ length: top - bottom + 1 }, (_, i) => 3 * (i + bottom))
  const y = v => 280 - 220 * (v - bottom * 3) / ((top - bottom) * 3)
  const points = row => Array.from(row, (v, i) => x(i) + ',' + y(v)).join(' ')
  return { frames, ticks, y, points }
}
</script>

<template>
  <SimulationPlayer :steps="sweeps" label="Sweep" :seed="seed" :print="print"
    :simulate="trajectory" channel="wall">
    <template #default="{ step, sample }">
      <svg viewBox="0 0 988 362" class="wall-plot" role="img"
        :aria-label="'Two simulated profiles after ' + step + ' sweeps. The solid profile stays nonnegative on sites 9 through 31. The dashed profile is unconstrained.'">
        <defs>
          <linearGradient :id="strokeId" gradientUnits="userSpaceOnUse" x1="0" x2="0" :y1="sample.y(0)-2" :y2="sample.y(0)+2">
            <stop offset="0" stop-color="var(--rust)" />
            <stop offset="1" stop-color="var(--blue)" />
          </linearGradient>
        </defs>
        <g class="plot-legend">
          <text x="0" y="26">Height</text>
          <text x="101" y="26" class="comparison">Same random draws</text>
          <g class="constrained">
            <path d="M399 19h38" stroke="currentColor" stroke-width="3.5" />
            <circle cx="418" cy="19" r="4" fill="currentColor"/>
            <text x="449" y="26">With wall</text>
          </g>
          <g class="comparison">
            <path d="M585 19h38" stroke="currentColor" stroke-width="2.8" stroke-dasharray="7 5"/>
            <text x="634" y="26">Free field</text>
          </g>
          <g class="boundary">
            <path d="M778 19h38" stroke="currentColor" stroke-width="4"/>
            <text x="827" y="26">Wall at zero</text>
          </g>
        </g>
        <rect :x="left" :width="right-left" :y="sample.y(0)" :height="280-sample.y(0)"
          fill="var(--blue)" opacity=".08" />
        <g v-for="v in sample.ticks" :key="v">
          <path :d="'M47 ' + sample.y(v) + 'H972'" :stroke="v ? 'var(--hair)' : 'var(--muted)'"
            :stroke-width="v ? 1 : 1.5" :opacity="v ? .63 : .9" />
          <text x="31" :y="sample.y(v)+6" text-anchor="end">{{ String(v).replace('-', '−') }}</text>
        </g>
        <line :x1="left" :x2="right" :y1="sample.y(0)" :y2="sample.y(0)" stroke="var(--ink)" stroke-width="4" />
        <g fill="none" stroke-linejoin="round">
          <polyline :points="sample.points(sample.frames[step].free)" stroke="var(--muted)" stroke-width="2.8" stroke-dasharray="7 5" />
          <polyline :points="sample.points(sample.frames[step].wall)" :stroke="'url(#'+strokeId+')'" stroke-width="3.5" />
        </g>
        <circle v-for="(v, i) in sample.frames[step].wall" :key="i" :cx="x(i)" :cy="sample.y(v)" r="3.4" :fill="v>0 ? 'var(--rust)' : v<0 ? 'var(--blue)' : 'var(--ink)'"/>
        <text v-for="i in [0,5,10,15,20,25,30,35,40]" :key="i" :x="x(i)" y="307" text-anchor="middle">{{ i }}</text>
        <text x="509" y="341" text-anchor="middle">Site along the central row</text>
      </svg>
    </template>
    <template #caption>Both fields start at zero.</template>
  </SimulationPlayer>
</template>

<style scoped>
.wall-plot { font: 18px/1.3 var(--text); font-variant-numeric: tabular-nums; }
.wall-plot text { fill: currentColor; }
.wall-plot .plot-legend { font-size: 19px; font-weight: 550; }
.wall-plot .comparison { color: var(--muted); }
.wall-plot .constrained { color: var(--rust); }
.wall-plot .boundary { color: var(--ink); }
</style>
