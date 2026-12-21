<script setup>
import { computed, ref, shallowRef, watch, watchPostEffect } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys } from '../lib/animation.js'
import { means, fps, size, duration, trajectory } from '../simulation/triptych.js'
import { makePatch } from '../simulation/triptychSurface.js'

const props=defineProps({ step: { type:Number, default:0 } })
const names=['Ordinary fluctuations','Limited downward fluctuations','Ordinary fluctuations']
const active=useIsSlideActive()
const { $renderContext, $nav, $page }=useSlideContext()
const live=computed(()=>active.value && ['slide','presenter'].includes($renderContext.value))
function advance() {
  if (live.value && props.step<3) $nav.value.go($page.value,props.step+1)
}
const clock=useSharedNumber('three-baths',0,-duration)
const speed=useSharedNumber('three-baths-speed',1,.25,2)
const playing=computed(()=>clock.value>0)
const time=ref(0)
const panel=ref(null)
const samples=shallowRef([])
let frames, paint, previous=-1
watchPostEffect(()=>{
  if (!panel.value) return
  const i=Math.min(duration*fps-1,Math.floor(time.value*fps))
  if (i===previous) return
  frames ??= trajectory()
  paint ??= Array.from(panel.value.querySelectorAll('canvas'),(el,k)=>makePatch(el,means[k]))
  samples.value=frames(i)
  paint.forEach((draw,k)=>draw(samples.value[k]))
  previous=i
})
function play(t=0) { clock.value=Date.now()-1000*t/speed.value }
function toggle() {
  if (playing.value) clock.value=-time.value
  else play(time.value)
}
function changeSpeed() {
  speed.value=speed.value===1 ? .5 : speed.value===.5 ? .25 : 1
  if (playing.value) play(time.value)
}
useAnimationKeys(live,toggle,()=>play())
watch(live,on=>{
  if (on && $renderContext.value==='slide' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    play()
},{immediate:true})
watch([live,clock,speed],([on,start,rate],_,cleanup)=>{
  if (!on || start<=0) {
    time.value=on ? -start : 0
    return
  }
  let raf
  function tick() {
    time.value=Math.max(0,(Date.now()-start)*rate/1000)%duration
    raf=requestAnimationFrame(tick)
  }
  tick()
  cleanup(()=>cancelAnimationFrame(raf))
},{immediate:true})
const signed=z=>(z<0?'−':'')+Math.abs(z).toFixed(2)
</script>

<template>
  <div ref="panel" class="baths">
    <div class="panels" :class="{ advance:step<3 }" @click.stop="advance">
      <section v-for="(mean,i) in means" :key="i" :class="{ dim:step===3 ? i===0 : step!==i }">
        <h3>Mean <span v-if="i===0">0</span><span v-else><em>m</em><sub><em>N</em></sub>{{ i===1 ? '/2' : '' }}</span></h3>
        <div class="description">{{ names[i] }}</div>
        <canvas width="640" height="564" role="img" :aria-label="names[i]+', disk average '+mean.toFixed(2)" />
        <div v-if="samples[i]" class="data">
          <span>Minimum <b>{{ signed(samples[i].z[samples[i].low]) }}</b></span>
          <span>Below wall <b :class="{crossing:samples[i].below}">{{ samples[i].below }}</b></span>
        </div>
      </section>
    </div>
    <div class="foot" @click.stop @pointerdown.stop @touchstart.stop @touchend.stop>
      <div class="legend"><span>Disk average</span><span>Wall at zero</span><span>Below wall</span></div>
      <div class="playback" @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
        <span>Heat bath · N = {{ size }}</span>
        <button :aria-label="playing?'Pause':'Play'" @click="toggle">
          <svg viewBox="0 0 20 20"><path :d="playing?'M4 3h4v14H4z M12 3h4v14h-4z':'M5 2L18 10 5 18z'" fill="currentColor"/></svg>
        </button>
        <input type="range" aria-label="Heat bath time" min="0" :max="duration" step=".01" :value="time"
          @input="clock=-Number($event.target.value)" @pointerup="$event.target.blur()" />
        <button aria-label="Replay" title="Replay" @click="play()">
          <svg viewBox="0 0 20 20"><path d="M3 3v5h5M3.4 7.5A7 7 0 1 1 4 14" stroke="currentColor" fill="none" stroke-width="2"/></svg>
        </button>
        <button class="speed" aria-label="Playback speed" @click="changeSpeed">{{ speed }}×</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.baths { width:100%; font:500 19px/1.3 var(--text); color:var(--muted); font-variant-numeric:tabular-nums }
.panels { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px }
.panels.advance { cursor:pointer }
section { text-align:center; position:relative; transition:opacity .42s ease }
section.dim { opacity:.18 }
.panels { background:linear-gradient(var(--hair),var(--hair)) calc(33.333% - 2.33px) center / 1px 98% no-repeat,
  linear-gradient(var(--hair),var(--hair)) calc(66.667% + 2.33px) center / 1px 98% no-repeat }
h3 { font:600 28px/1.25 var(--book); color:var(--ink); margin:0; height:35px }
h3 span { color:var(--blue); margin-left:4px; font-weight:400 }
h3 sub { font-size:.68em; vertical-align:baseline; position:relative; bottom:-.23em; margin-right:.08em }
.description { margin:4px 0 0; font-weight:450 }
canvas { display:block; width:100%; margin:0 auto }
.data,.foot,.playback,.legend,.legend span { display:flex; align-items:center }
.data { justify-content:center; gap:18px; height:30px; white-space:nowrap }
.data b { display:inline-block; min-width:60px; text-align:right; color:var(--ink); font-size:21px }
.data span+span b { min-width:1ch; color:#087265 }
.data .crossing { color:#b53827 }
.foot { margin-top:12px; border-top:1px solid var(--hair); padding-top:11px; justify-content:space-between }
.legend { gap:20px }
.legend span { gap:7px }
.legend span::before { content:''; width:25px; border-top:2px dashed #12456e }
.legend span:nth-child(2)::before { border-top:3px solid #ae4f20 }
.legend span:last-child::before { width:12px; height:12px; background:#c34734; border:0 }
.playback { gap:10px }
.playback button { color:var(--blue); padding:4px; cursor:pointer }
.playback button:hover { color:var(--rust) }
svg { width:19px; height:19px }
input { width:132px; accent-color:var(--blue); cursor:ew-resize; touch-action:none }
.speed { min-width:68px; font-weight:600 }
</style>
