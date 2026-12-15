<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useNav } from '@slidev/client'
import { sampleField, fieldColor, colorBar } from './field.js'
import { useSharedNumber } from '../../lib/speaker.js'
import { freeSample } from '../../simulation/surface.js'

const props = defineProps({ seed: { type: Number, default: 37 }, size: {type:Number,default:40} })
const { isPrintMode } = useNav()
const seed = useSharedNumber('sample', props.seed)
const n = props.size-1
const cell = n===39 ? 20 : 3
const field = computed(() => {
  const s = isPrintMode.value ? props.seed : seed.value
  if(n===39) return sampleField(n,s)
  const values=freeSample(props.size,s)
  return Array.from({length:n+2},(_,i)=>values.subarray(i*(n+2),(i+1)*(n+2)))
})
const site = ref(null)
const canvas = ref(null)
function inspect(e) {
  const rect = canvas.value.getBoundingClientRect()
  const pos = x => Math.min(n, Math.max(1, 1 + Math.floor(x*n)))
  site.value = [pos((e.clientX - rect.left)/rect.width), pos((e.clientY - rect.top)/rect.height)]
}
const raster = computed(()=>{
  const tile=document.createElement('canvas')
  tile.width=tile.height=n*cell
  const c = tile.getContext('2d')
  for (let y=1; y<=n; y++) for (let x=1; x<=n; x++) {
    c.fillStyle = fieldColor(field.value[y][x])
    c.fillRect((x-1)*cell,(y-1)*cell,cell,cell)
  }
  return tile
})
watchEffect(() => {
  if (!canvas.value) return
  const c = canvas.value.getContext('2d')
  c.drawImage(raster.value,0,0)
  if (site.value && !isPrintMode.value) {
    const [x,y] = site.value.map(k => (k-.5)*cell-10)
    c.lineWidth=5
    c.strokeStyle='#18284d'
    c.strokeRect(x-1,y-1,22,22)
    c.strokeStyle='white'
    c.lineWidth=3
    c.strokeRect(x+2,y+2,16,16)
  }
})
</script>

<template>
  <figure class="field-map">
    <canvas :width="n*cell" :height="n*cell" ref="canvas" @pointermove="inspect" @pointerleave="site=null"
      @click.stop="inspect" role="img" :aria-label="'Field values at '+n+' by '+n+' sites. Blue is negative, rust is positive.'"/>
    <div class="key"><span>≤ −4.7</span><i :style="{background:colorBar(-1)}" /><span>0</span><i :style="{background:colorBar(1)}" /><span>≥ 4.7</span></div>
    <figcaption v-if="isPrintMode">One sample on a {{ n }} × {{ n }} box · Seed {{ props.seed }}</figcaption>
    <figcaption v-else>
      <output>{{ site ? '('+site[0]+', '+site[1]+')  '+field[site[1]][site[0]].toFixed(2) : 'Seed '+seed }}</output>
      <slot><button type="button" @click.stop="site=null; seed++">New sample</button></slot>
    </figcaption>
  </figure>
</template>

<style scoped>
.field-map { width: 333px; margin: 0 auto; color: var(--muted); font-size: 18px; font-variant-numeric: tabular-nums; }
canvas { width: 100%; display:block; cursor: crosshair; }
.key, figcaption { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 10px 0 0; }
.key { font-size:16px; }
.key i { flex:1; height:10px; }
button { font-weight: 500; color: var(--blue); border-bottom: 1px solid; cursor:pointer; }
</style>
