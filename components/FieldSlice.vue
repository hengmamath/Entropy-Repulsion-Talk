<script setup>
import {computed, ref, useId, watchEffect} from 'vue'
import {N, width, radius, mask} from '../simulation/frames.js'
import {fieldRGB} from '../examples/gff/field.js'
const props = defineProps({ model:Object, step:Number, lift:Boolean })
const frame = computed(() => props.model.at(props.step))
const map = ref(null)
const palette = Array.from({length:2001}, (_,i)=>[...fieldRGB(i-1000,1000),255])
const gradient = 'height-' + useId()
watchEffect(() => {
  if (!map.value) return
  const ctx = map.value.getContext('2d')
  const buf = ctx.createImageData(width,width)
  const values = frame.value.field
  const crossing = [13,70,168,255]
  for (let k=0;k<values.length;k++) {
    const color = palette[Math.max(0,Math.min(2000,1000+Math.round(values[k]*100)))]
    buf.data.set(props.lift && mask[k] && values[k]<0 ? crossing : color,4*k)
  }
  ctx.putImageData(buf,0,0)
})
</script>

<template>
  <div class="slices">
    <div>
      <div class="label">{{ lift ? 'Blue sites below zero' : 'Wall region' }} · N = {{ N }}</div>
      <div class="map">
        <canvas ref="map" :width="width" :height="width" role="img" aria-label="Field on a square. Blue is negative and rust is positive. The circle outlines the wall." />
        <svg :viewBox="'-0.5 -0.5 '+width+' '+width" aria-hidden="true">
          <g v-for="(colour,i) in ['#fffaf0','#14293a']" :key="i" fill="none" :stroke="colour" :stroke-width="i?1.45:3.2">
            <circle :cx="N/2" :cy="N/2" :r="radius"/>
            <path :d="'M0 '+model.row+'H'+N" stroke-dasharray="6 3"/>
            <circle v-if="lift" :cx="model.col" :cy="model.row" r="5" />
          </g>
        </svg>
      </div>
    </div>
    <div class="profile">
      <div class="label">
        <span><i class="ref"/>Free sample</span>
        <span><i class="signed"/>{{ lift ? 'Shifted sample' : 'With wall' }}</span>
        <span><i class="wall"/>Wall</span>
      </div>
      <svg viewBox="0 0 614 315" role="img" :aria-label="'Heights across row '+model.row+'. The wall is at zero.'">
        <defs>
          <linearGradient :id="gradient" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="152" y2="158">
            <stop offset="0" stop-color="var(--rust)"/>
            <stop offset=".5" stop-color="var(--muted)"/>
            <stop offset="1" stop-color="var(--blue)"/>
          </linearGradient>
        </defs>
        <rect :x="model.left" :width="model.right-model.left" y="155" height="119" fill="var(--blue)" opacity=".08"/>
        <g v-for="t in model.ticks" :key="t">
          <path :d="'M42 '+model.y(t)+'H604'" stroke="var(--hair)"/>
          <text x="32" :y="model.y(t)+6" text-anchor="end">{{ t }}</text>
        </g>
        <g fill="none" stroke-linejoin="round">
          <path :d="'M'+model.left+' 155H'+model.right" stroke="var(--ink)" stroke-width="4.5"/>
          <polyline :points="model.reference" stroke="var(--muted)" stroke-width="1.65" stroke-dasharray="4 3"/>
          <polyline :points="frame.path" :stroke="'url(#'+gradient+')'" stroke-width="2.2"/>
        </g>
        <circle v-if="lift" :cx="model.x(model.col)" :cy="frame.minY" r="5.4" stroke="var(--paper)" stroke-width="1.8" :fill="frame.minY>155?'var(--blue)':'var(--ink)'"/>
        <text v-for="i in [0,64,128,192,256]" :key="i" :x="model.x(i)" y="298" :text-anchor="i===256?'end':'middle'">{{ i }}</text>
        <text x="6" y="17">Height</text>
        <text x="604" y="17" text-anchor="end" v-if="lift">Lift {{ frame.height.toFixed(2) }} · {{ frame.negative.toLocaleString('en-US') }} sites below zero in the disk</text>
        <text x="604" y="17" text-anchor="end" v-else>Central row · multiscale Gibbs updates</text>
      </svg>
    </div>
  </div>
</template>
<style scoped>
.slices { display:grid; grid-template-columns:300px 1fr; gap:48px; padding-top:4px; font:18px/1.2 var(--text); font-variant-numeric:tabular-nums }
.label { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; font-weight:550; font-size:19px }
.profile .label { padding-left:38px; margin-bottom:4px }
.map {width:300px;height:300px;position:relative}
.map>* {width:100%;height:100%;position:absolute;inset:0}
.profile svg {display:block;width:100%}
text {fill:var(--ink);font-size:17px}
.label i.signed {height:3px;border:0;background:linear-gradient(90deg,var(--blue) 46%,var(--rust) 54%)}
.label i.wall {border-top-width:5px}
i {display:inline-block; width:30px; border-top:3px solid;vertical-align:middle;margin-right:9px}
.ref {border-top:2px dashed var(--muted)}
</style>
