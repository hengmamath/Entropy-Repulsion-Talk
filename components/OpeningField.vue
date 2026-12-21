<script setup>
import { computed, ref, shallowRef, watch, onMounted, onUnmounted } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys } from '../lib/animation.js'
import { duration, wallTime, chainTime, fps, openingRenderer } from '../simulation/opening.js'

const props = defineProps({ seed: {type:Number,default:37}, size: {type:Number,required:true} })
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const live = computed(()=>active.value && ['slide','presenter'].includes($renderContext.value))
const canvas=ref(null), view=shallowRef(null)
const t=ref(0)
const playing=computed(()=>clock.value>0)
const loopDuration=duration+2 // Leave the final averages visible before restarting.
const phase=computed(()=>t.value<wallTime?'Free field':t.value<chainTime?'Placing the wall':'Heat bath')
const label=computed(()=>{
  if(t.value<wallTime) return 'N = '+props.size
  if(t.value<chainTime) return 'Circular disk'
  const average=view.value.perSite
  return average.toFixed(average<10?2:1)+(average===1?' update/site':' updates/site')
})
const showCount=computed(()=>view.value.focus>0 || view.value.below.length>0)
const height = x => (Math.abs(x)<.005?0:x).toFixed(2).replace('-','−')
// A positive clock encodes a shared start instant, a nonpositive one a paused time.
const clock=useSharedNumber('opening-time',0,-duration)
let render, raf, started=false
function paint(time) {
  if (!canvas.value) return
  render ??= openingRenderer(props.size,props.seed)
  t.value=Math.max(0,Math.min(time,duration))
  view.value=render(canvas.value,t.value)
}
function refresh() {
  cancelAnimationFrame(raf)
  if(!live.value) return
  const now=playing.value ? ((Date.now()-clock.value)/1000)%loopDuration : -clock.value
  const frame=Math.min(duration,Math.floor(now*fps+.000001)/fps)
  if(!view.value || frame!==t.value) paint(frame)
  if(playing.value) raf=requestAnimationFrame(refresh)
}
function play(time) { clock.value=Date.now()-1000*time }
function toggle() {
  if(playing.value) clock.value=-t.value
  else play(t.value>=duration?0:t.value)
}
function sync() {
  if(!canvas.value) return
  if(!live.value) {
    cancelAnimationFrame(raf)
    if(!view.value) paint(0)
    return
  }
  if(!started) {
    started=true
    if($renderContext.value === 'slide' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && clock.value===0)
      play(0)
  }
  refresh()
}
useAnimationKeys(live, toggle, () => play(0))
watch(clock,refresh)
watch(live,on=>{
  if(on && started && playing.value && $renderContext.value==='slide') play(0)
  sync()
})
onMounted(sync)
onUnmounted(()=>cancelAnimationFrame(raf))
</script>

<template>
  <figure class="field-surface opening">
    <div class="drawing" @click.stop="toggle">
      <canvas ref="canvas" width="1200" height="1000" role="img"
        aria-label="A free field rotates 45 degrees. The disk marks a hard wall at zero. Each dark blue dot marks a site below the wall. The last few dots grow for visibility as heat-bath updates break up the clusters."/>
      <div class="means count" v-if="view && t>=chainTime && showCount">
        <span>Sites below the wall</span>
        <b>{{ view.below.length.toLocaleString('en-US') }}</b>
      </div>
      <div class="means" v-else-if="view && t>=chainTime">
        <span>Average height</span>
        <span>Inside disk <b>{{ height(view.inside) }}</b></span>
        <span>Outside disk <b>{{ height(view.outside) }}</b></span>
      </div>
    </div>
    <figcaption v-if="view" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop
      @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span class="readout"><span class="phase">{{ phase }}</span><span class="metric">{{ label }}</span></span>
      <template v-if="live">
        <button type="button" @click="toggle" :aria-label="playing?'Pause animation':'Play animation'" :title="playing?'Pause':'Play'">
          <svg viewBox="0 0 20 20"><path :d="playing?'M4 3h4v14H4z M12 3h4v14h-4z':'M4 2L18 10 4 18z'" fill="currentColor"/></svg>
        </button>
        <input type="range" min="0" :max="duration" step="0.01" :value="t" aria-label="Opening animation"
          :aria-valuetext="phase+', '+label" @input="clock=-Number($event.target.value)" @pointerup="$event.target.blur()"/>
        <button type="button" aria-label="Replay animation" title="Replay" @click="play(0)">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 3v5h5M3.4 7.5A7 7 0 1 1 4 14"/>
          </svg>
        </button>
      </template>
    </figcaption>
  </figure>
</template>

<style scoped>
.opening { margin:0; width:100%; font: 19px/1.25 var(--text); color:var(--muted); font-variant-numeric:tabular-nums }
.drawing {position:relative;cursor:pointer}
.drawing canvas {width:100%;display:block}
.means {position:absolute;left:0;right:0;bottom:42px;display:flex;justify-content:center;gap:20px;align-items:baseline;white-space:nowrap}
.means span:first-child {color:var(--ink);font-weight:560}
.means b {display:inline-block;min-width:54px;color:var(--ink);font:600 22px/1.1 var(--book);text-align:right}
.count {gap:12px;font-size:20px;--dot-color:#00378e}
.count span::before {content:'';display:inline-block;background:var(--dot-color);border-radius:50%;width:12px;height:12px;margin-right:10px}
.count b {color:var(--dot-color);font-size:26px;min-width:64px}
.opening figcaption {display:flex;align-items:center;justify-content:center;gap:12px;height:36px;margin:-33px auto 0;position:relative}
.readout {width:350px;text-align:right;white-space:nowrap}
.phase {color:var(--ink);font-weight:560}
.metric {margin:0 4px 0 12px}
.metric::before {content:'·';margin-right:12px}
button {padding:4px;color:var(--blue);cursor:pointer}
button svg {display:block;width:18px;height:18px}
input {height:22px;width:120px;accent-color:var(--blue);cursor:ew-resize;touch-action:none}
</style>
