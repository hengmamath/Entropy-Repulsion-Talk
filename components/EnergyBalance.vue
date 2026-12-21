<script setup>
import { computed, ref, watch, watchPostEffect } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useAnimationKeys } from '../lib/animation.js'
import { useSharedNumber } from '../lib/speaker.js'
import { patterns, count, renderer } from '../simulation/balance.js'

const props=defineProps({ step: Number })
const { $page, $nav, $renderContext }=useSlideContext()
const active=useIsSlideActive()
const live=computed(()=>active.value && ['slide','presenter'].includes($renderContext.value))
const names=['No lift','Smaller lift','Larger lift','Compare']
const levels=[[0,0],[3,3],[5,5],[3,5]]
const examples=[patterns[58],patterns[82]]
const left=ref(null), right=ref(null)
const clock=useSharedNumber('balance-progress',-1,-1)
const progress=ref(1)
const lift=computed(()=>{
  const t=progress.value
  const start=levels[Math.max(0,props.step-1)]
  return levels[props.step].map((v,i)=>start[i]+(v-start[i])*t*t*(3-2*t))
})
const total=computed(()=>count(lift.value[0]))
const seconds=2.2
function select(i) {
  if (i===props.step) replay()
  else $nav.value.go($page.value,i)
}
function replay() { if (props.step) clock.value=Date.now() }
function toggle() {
  if (!props.step) return
  if (progress.value===1) replay()
  else if (clock.value>0) clock.value=-progress.value
  else clock.value=Date.now()-progress.value*seconds*1000
}
useAnimationKeys(live,toggle,replay)
watch([live,()=>props.step],([on,step],[was,prev])=>{
  if (!on || $renderContext.value!=='slide') return
  if (was && step===prev+1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) replay()
  else clock.value=-1
},{immediate:true})
watch([live,clock],([on,start],_,cleanup)=>{
  if (!on || start<=0) { progress.value=on ? -start : 1; return }
  let frame
  function tick() {
    progress.value=Math.min(1,Math.max(0,(Date.now()-start)/(seconds*1000)))
    if (progress.value<1) frame=requestAnimationFrame(tick)
  }
  tick()
  cleanup(()=>cancelAnimationFrame(frame))
},{immediate:true})
let draw
watchPostEffect(()=>{
  if (!left.value || !right.value) return
  draw ??= [renderer(left.value,examples[0]),renderer(right.value,examples[1])]
  draw.forEach((paint,i)=>paint(lift.value[i]))
})
const signed=z=>(z<0?'−':'+')+Math.abs(z).toFixed(2)
</script>

<template>
  <div class="balance">
    <div class="tools">
      <div class="choices" @click.stop @pointerdown.stop>
        <button v-for="(name,i) in names" :key="name" :aria-pressed="step===i" @click="select(i)">{{ name }}</button>
      </div>
      <div class="legend"><span>Mean level</span><span>Wall at zero</span><span>Below wall</span></div>
    </div>
    <div class="pair">
      <canvas ref="left" aria-label="Random surface over the disk with shallower valleys" />
      <canvas ref="right" aria-label="Random surface over the disk with deeper valleys" />
    </div>
    <div class="pair captions">
      <div v-for="(sample,i) in examples" :key="sample.id">
        <span>{{ i ? 'Deeper valley' : 'Shallower valley' }}</span>
        <span class="minimum" :class="{clear:sample.min+lift[i]>=0}">
          {{ sample.min+lift[i]>=0 ? '✓ ' : '' }}Minimum {{ signed(sample.min+lift[i]) }}
        </span>
      </div>
    </div>
    <div v-if="step<3" class="summary">
      <div class="tally">
        <div class="dots" aria-hidden="true">
          <i v-for="p of patterns" :key="p.id" :class="{fits:p.min+lift[0]>=0}"/>
        </div>
        <div><strong>{{ total }} / 100</strong><br>clear the wall</div>
      </div>
      <div class="reason">
        <template v-if="step===0">Over the disk, how many of these 100 random surfaces stay above zero?</template>
        <template v-else-if="step===1">A smaller lift costs less <b>energy</b>. Only unusually shallow valleys clear the wall.</template>
        <template v-else>A larger lift costs more <b>energy</b> but gains <b>entropy</b>. More fluctuation patterns now fit.</template>
      </div>
    </div>
    <div v-else class="comparison">
      <div class="pair">
        <div v-for="(v,i) of lift" :key="i">{{ i ? 'Higher' : 'Lower' }} energy cost · <b>{{ count(v) }} of 100</b> clear the wall</div>
      </div>
      <em>How high does the field typically rise under the hard wall constraint?</em>
    </div>
  </div>
</template>

<style scoped>
.balance { width:100%; font-variant-numeric:tabular-nums; }
.tools,.legend,.choices,.tally,.summary,.captions>div { display:flex; align-items:center }
.tools { justify-content:space-between; font:500 16px var(--text) }
.choices { gap:20px }
.choices button { color:var(--muted); padding:5px 0 7px; border-bottom:2px solid transparent; cursor:pointer }
.choices button[aria-pressed=true] { color:var(--blue); border-color:var(--blue); font-weight:650 }
.choices button:hover { color:var(--rust) }
.legend { gap:20px; color:var(--muted); font-size:15px }
.legend span { display:flex; gap:7px; align-items:center }
.legend span::before { content:''; width:26px; border-top:2px dashed var(--blue) }
.legend span:nth-child(2)::before { border-top:3px solid #b95821 }
.legend span:last-child::before { width:12px; height:12px; background:#c34734; border:0 }
.pair { display:grid; grid-template-columns:1fr 1fr; gap:38px }
canvas { display:block; width:100%; margin:-2px 0 0 }
.captions>div { justify-content:center; gap:20px; font-size:23px }
.minimum { font:550 16px var(--text); color:#b13825; font-variant-numeric:tabular-nums }
.minimum.clear,.tally strong { color:#0b7165 }
.summary,.comparison { border-top:1px solid var(--hair); margin-top:14px; height:95px; padding-top:12px }
.summary { gap:34px }
.tally { gap:22px; min-width:395px; font:500 16px/1.4 var(--text); color:var(--muted) }
.tally strong { font:600 30px/1.2 var(--book); font-variant-numeric:tabular-nums }
.dots { display:grid; grid-template-columns:repeat(20,9px); gap:4px }
.dots i { height:9px; border-radius:50%; background:#d4dde0 }
.dots .fits { background:#0b776b }
.reason { font-size:24px; line-height:1.26 }
.comparison { text-align:center; font-size:23px }
.comparison em { display:block; margin-top:10px; font-size:25px; color:var(--blue) }
</style>
