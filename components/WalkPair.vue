<script setup>
import { useId } from 'vue'
import { inside, radius, mid, stoppedWalk } from '../lib/walk.js'
const id = 'walk' + useId()
defineProps({ seed: { type: Number, default: 1292 } })
function makePair(seed) {
  return [stoppedWalk(seed), stoppedWalk(seed+1)]
}
function outcome(path, step) {
  if(step < path.length - 1) return step === 240 ? 'Still walking' : step ? 'Walking' : 'Start'
  return inside(...path.at(-1)) ? 'Hit the disk' : 'Left the box'
}
function point(path, step) {
  return 'translate('+path[Math.min(step,path.length-1)].join(',')+')'
}
</script>

<template>
  <SimulationPlayer :steps="240" :seed="seed" :fps="16" :simulate="makePair" channel="walk">
    <template #default="{ step, sample }">
      <svg viewBox="0 0 988 362" role="img" aria-label="Two stopped simple random walks from the same site. The hollow circle marks the start, and the solid dot is the current site.">
        <defs>
          <pattern :id="id" width="1" height="1" x="-.5" y="-.5" patternUnits="userSpaceOnUse">
            <circle cx=".5" cy=".5" r=".085" fill="var(--muted)" opacity=".42"/>
          </pattern>
        </defs>
        <g v-for="(path,i) in sample" :key="i" :transform="'translate('+(i===0?83:575)+',5)'">
          <g transform="translate(12,3) scale(7.55)">
            <rect width="40" height="40" fill="var(--ink)" opacity=".028" />
            <circle :cx="mid" :cy="mid" :r="radius" fill="var(--blue)" opacity=".18" />
            <rect width="40" height="40" :fill="'url(#'+id+')'" stroke="var(--muted)" stroke-width=".18"/>
            <circle :cx="mid" :cy="mid" :r="radius" stroke="var(--blue)" fill="none" stroke-width=".25"/>
            <polyline :points="path.slice(0, step+1).map(v=>v.join(',')).join(' ')" fill="none"
              stroke="var(--rust)" stroke-width=".38" stroke-linejoin="round" stroke-linecap="round"/>
            <circle :cx="9" :cy="27" r=".64" fill="var(--paper)" stroke="var(--rust)" stroke-width=".28"/>
            <circle :transform="point(path,step)" r=".73" fill="var(--ink)" stroke="var(--paper)" stroke-width=".23"/>
          </g>
          <text x="163" y="337" text-anchor="middle" fill="var(--ink)" class="status">
            <tspan fill="var(--muted)">Walk {{ i===0?'A':'B' }} · </tspan>
            {{ outcome(path,step) }}<tspan v-if="step>=path.length-1"> at step {{ path.length-1 }}</tspan>
          </text>
        </g>
      </svg>
    </template>
    <template #caption>Two paths from the same starting point</template>
  </SimulationPlayer>
</template>

<style scoped>
.status { font: 500 18px/1.3 var(--text); font-variant-numeric:tabular-nums; }
</style>
