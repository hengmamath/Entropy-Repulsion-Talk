<script setup>
import { computed } from 'vue'
import { potential } from '../lib/walk.js'
import { useSharedNumber } from '../lib/speaker.js'

const column = useSharedNumber('column', 9, 1, 12)
const p = potential()
const offsets = [[0,-1],[1,0],[0,1],[-1,0],[0,0]]
const values = computed(()=>offsets.map(([dx,dy])=>p[20+dy][column.value+dx].toFixed(3)))
</script>
<template>
  <figure class="average">
    <svg viewBox="0 0 456 308" role="img" aria-label="Four nearest neighbours and their hitting probabilities. The central value is their mean before rounding.">
      <path d="M228 42V266 M76 154H380" stroke="var(--hair)" stroke-width="2" fill="none" />
      <g v-for="([dx,dy],i) in offsets" :key="i" :transform="'translate('+(228+152*dx)+','+(154+112*dy)+')'">
        <circle r="40" :fill="i===4?'var(--blue)':'var(--paper)'" stroke="var(--blue)" stroke-width="1.6"/>
        <text x="0" y="7" text-anchor="middle" :fill="i===4?'var(--paper)':'var(--blue)'">{{ values[i] }}</text>
      </g>
    </svg>
    <label @pointerdown.stop @click.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop>
      Site
      <input type="range" min="1" max="12" step="1" v-model.number="column" aria-label="Site column"
        @keydown.esc="$event.target.blur()" @pointerup="$event.target.blur()"/>
      <output>({{ column }}, 20)</output>
    </label>
    <figcaption>Probabilities rounded to three decimals</figcaption>
  </figure>
</template>
<style scoped>
.average { max-width:456px; font:500 18px/1.4 var(--text); font-variant-numeric:tabular-nums; }
.average text { font:550 21px var(--text); }
label { display:flex; align-items:center; margin:20px 28px 0; gap:17px; }
output { min-width:74px; text-align:right; }
input { flex:1; height:35px; accent-color:var(--blue); cursor:ew-resize; touch-action:none; }
figcaption { font-weight:400; color:var(--muted); margin-top:15px; text-align:center; font-size:17px; }
</style>
