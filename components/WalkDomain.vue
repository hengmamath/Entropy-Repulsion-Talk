<script setup>
import { computed, useId } from 'vue'
import { potential, stoppedWalk, span, radius, mid } from '../lib/walk.js'
import { useSharedNumber } from '../lib/speaker.js'
const props = defineProps({
  mode: { type: String, default: 'domain' },
  seed: { type: Number, default: 926 },
})
const id = 'lattice' + useId()
const p = potential()
const site = useSharedNumber('probe', 27 * (span + 1) + 9, 0, (span+1)**2-1)
const x = computed(() => site.value % (span+1))
const y = computed(() => Math.floor(site.value/(span+1)))
const path = computed(() => stoppedWalk(props.seed))
const title = computed(()=>props.mode === 'cover')
const probe = computed(()=>props.mode === 'probe')

// Intersections with edges of each lattice square, oriented clockwise.
const contours = computed(()=>{
  const curves=[]
  for (let j=1; j<20; j++) {
    const level = j/20
    let d=''
    for (let a=0; a<span; a++) for (let b=0; b<span; b++) {
      const v=[p[b][a],p[b][a+1],p[b+1][a+1],p[b+1][a]]
      const pts=[]
      for(let i=0;i<4;i++){
        const l=v[i], r=v[(i+1)%4]
        if ((l<level)===(r<level)) continue
        const t=(level-l)/(r-l)
        const dx=[t,1,1-t,0][i], dy=[0,t,1,1-t][i]
        pts.push((a+dx).toFixed(3)+','+(b+dy).toFixed(3))
      }
      if (pts.length===2) d+='M'+pts[0]+'L'+pts[1]
    }
    curves.push({ d, thick: j%4===0 })
  }
  return curves
})
const cells = computed(()=>{
  const rows=[]
  for(let j=0;j<=span;j++) for(let i=0;i<=span;i++) {
    const t=p[j][i]
    rows.push({x:i-.5,y:j-.5,color:'rgb('+[244-222*t,247-172*t,247-139*t].map(Math.round).join(',')+')'})
  }
  return rows
})
function position(event) {
  if (!probe.value) return
  if (event.type==='pointerdown') event.currentTarget.setPointerCapture(event.pointerId)
  if (event.type==='pointermove' && !event.buttons) return
  const point = new DOMPoint(event.clientX,event.clientY).matrixTransform(event.currentTarget.getScreenCTM().inverse())
  const snap = k=>Math.max(0,Math.min(span,Math.round(k)))
  site.value = snap(point.y)*(span+1)+snap(point.x)
}
function move(e){
  if(!probe.value) return
  const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-(span+1),ArrowDown:span+1}[e.key]
  if(!offset)return
  e.stopPropagation()
  e.preventDefault()
  if ((offset===1&&x.value===span)||(offset===-1&&!x.value)) return
  const next=site.value+offset
  if (next>=0 && next<(span+1)**2) site.value=next
}
</script>

<template>
  <figure class="walk-domain" :class="mode">
    <svg viewBox="-1 -1 42 42" :role="probe?'application':'img'" :tabindex="probe?0:null"
      :aria-label="probe ? 'Select a site with the arrow keys or pointer to read its hitting probability.' : title ? 'A sample walk over contours of the hitting probability.' : 'A square lattice with a circular target and the starting point x.'"
      @pointerdown.stop="position" @pointermove="position" @pointerup="$event.currentTarget.blur()" @click.stop
      @keydown="move" @keydown.esc="$event.target.blur()" @touchstart.stop @touchmove.stop @touchend.stop>
      <defs>
        <pattern :id="id" x="-.5" y="-.5" width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx=".5" cy=".5" r=".103" fill="var(--ink)" />
        </pattern>
      </defs>
      <g v-if="probe" shape-rendering="crispEdges">
        <rect v-for="(cell,k) in cells" :key="k" :x="cell.x" :y="cell.y" width="1" height="1" :fill="cell.color" />
      </g>
      <g v-else>
        <rect width="40" height="40" fill="var(--blue)" :opacity="title?.02:.035" />
        <circle :cx="mid" :cy="mid" :r="radius" fill="var(--blue)" :opacity="title?.93:.14" />
        <rect width="40" height="40" :fill="'url(#'+id+')'" :opacity="title?.17:.34" />
        <g v-if="title" fill="none" stroke="var(--blue)" stroke-linecap="round">
          <path v-for="(line,i) in contours" :key="i" :d="line.d" :stroke-width="line.thick?.132:.082" :opacity="line.thick?.92:.52"/>
        </g>
        <circle :cx="mid" :cy="mid" :r="radius" fill="none" stroke="var(--blue)" stroke-width=".19"/>
      </g>
      <rect width="40" height="40" fill="none" stroke="var(--ink)" :stroke-width="title?.125:.21"/>
      <g v-if="title">
        <polyline v-for="k in 2" :key="k" :points="path.map(v=>v.join(',')).join(' ')" fill="none"
          :stroke="k===1?'var(--paper)':'var(--rust)'" :stroke-width="k===1?.54:.32" stroke-linecap="round" stroke-linejoin="round"/>
        <circle :cx="9" :cy="27" r=".53" stroke="var(--rust)" stroke-width=".27" fill="var(--paper)"/>
        <circle :cx="path.at(-1)[0]" :cy="path.at(-1)[1]" r=".62" stroke="var(--paper)" stroke-width=".2" fill="var(--rust)"/>
      </g>
      <g v-else>
        <g v-if="!probe" text-anchor="middle" font-family="STIX Two Text,serif" font-style="italic" fill="var(--ink)" style="font-size:3.5px">
          <text x="35" y="5">W</text>
          <text x="20" y="21.1" fill="var(--blue)">V</text>
          <text x="6.8" y="26.2">x</text>
        </g>
        <circle :cx="x" :cy="y" r=".75" fill="var(--rust)" stroke="white" stroke-width=".22"/>
      </g>
    </svg>
    <figcaption v-if="probe">
      <output>({{ x }}, {{ y }})</output>
      <span>Hit probability <strong>{{ p[y][x].toFixed(3) }}</strong></span>
    </figcaption>
    <div v-if="probe" class="probe-hint">Drag the point to change the starting site.</div>
    <figcaption v-else-if="$slots.default"><slot /></figcaption>
  </figure>
</template>

<style scoped>
.walk-domain { width: 345px; max-width: 100%; margin:auto; }
.walk-domain.cover { width: 458px; }
svg { display: block; width: 100%; overflow:visible; }
.probe svg { cursor: crosshair; touch-action:none; }
figcaption { color:var(--muted); margin-top:10px; text-align:center; font: 18px/1.38 var(--text); }
.probe figcaption { display:flex; justify-content:space-between; align-items:center; padding:0 7px; font-size:17px; font-variant-numeric:tabular-nums; }
.probe-hint { font:400 16px/1.4 var(--text); color:var(--muted); margin:9px 0 0; text-align:center; }
</style>
