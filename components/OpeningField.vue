<script setup>
import { computed, ref, shallowRef, watch, onMounted, onUnmounted } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys } from '../lib/animation.js'
import { elapsed, startTalk } from '../lib/talkTime.js'
import { duration, wallTime, chainTime, fps, tilt, openingRenderer } from '../simulation/opening.js'

const props = defineProps({ seed: {type:Number,default:37}, size: {type:Number,required:true} })
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const live = computed(()=>active.value && ['slide','presenter'].includes($renderContext.value))
const canvas=ref(null), view=shallowRef(null)
const t=ref(0)
const playing=computed(()=>clock.value>0)
const loopDuration=30 // Seconds. The final view stays until the animation restarts.
const phase=computed(()=>t.value<wallTime?'Free field':t.value<chainTime?'Placing the wall':'Heat bath')
const label=computed(()=>{
  if(t.value<wallTime) return 'N = '+props.size
  if(t.value<chainTime) return 'Circular disk'
  const average=view.value.perSite
  return (average<10?average.toFixed(2):Math.round(average).toLocaleString('en-US'))+(average===1?' update/site':' updates/site')
})
const showCount=computed(()=>view.value.counting || view.value.below.length>0)
const height = x => (Math.abs(x)<.005?0:x).toFixed(2).replace('-','−')
// A positive clock encodes a shared start instant, a nonpositive one a paused time.
const clock=useSharedNumber('opening-time',0,-duration)
// The turn and lift that dragging adds to the camera, in radians and degrees.
const turn=useSharedNumber('opening-turn',0)
const lift=useSharedNumber('opening-lift',0,-90,90)
let render, raf, stale=false
// Turning by hand fades in the ticks on the rim. They fade out soon after it stops.
let turnedAt=-Infinity, ticks=0, last=0
function fadeTicks() {
  const now=performance.now(), goal=now-turnedAt<400?1:0, step=Math.min(50,now-last)/250
  last=now
  if(ticks!==goal) {
    ticks=goal?Math.min(1,ticks+step):Math.max(0,ticks-step)
    stale=true
  }
  return goal>0 || ticks>0
}
function paint(time) {
  if (!canvas.value) return
  render ??= openingRenderer(props.size,props.seed)
  t.value=Math.max(0,Math.min(time,duration))
  view.value=render(canvas.value,t.value,turn.value,lift.value,ticks)
  stale=false
}
function refresh() {
  cancelAnimationFrame(raf)
  if(!live.value) return
  const fading=fadeTicks()
  const now=playing.value ? ((Date.now()-clock.value)/1000)%loopDuration : -clock.value
  // The camera moves at 60 frames a second, the chain at 30.
  const frame=Math.min(duration,Math.floor(now*2*fps+.000001)/(2*fps))
  if(!view.value || stale || frame!==t.value) paint(frame)
  if(playing.value || fading) raf=requestAnimationFrame(refresh)
}
function play(time) { clock.value=Date.now()-1000*time }
function toggle() {
  // The first click on the cover starts the talk and plays from the beginning.
  if(elapsed.value===null && startTalk(true)) return replay()
  if(playing.value) clock.value=-t.value
  else play(t.value>=duration?0:t.value)
}
function rewind() {
  drag=null
  turn.value=lift.value=clock.value=0
}
function replay() {
  rewind()
  play(0)
}
let drag=null, dragged=false
function grab(e) {
  if(e.button!==0 || !live.value) return
  dragged=false
  drag={x:e.clientX,y:e.clientY,turn:turn.value,lift:lift.value}
  e.currentTarget.setPointerCapture(e.pointerId)
}
function rotate(e) {
  if(!drag) return
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y, width=canvas.value.getBoundingClientRect().width
  // A press that hardly moves is still a click, which plays or pauses.
  dragged ||= Math.hypot(dx,dy)>4
  if(!dragged) return
  // The near side follows the pointer. Dragging down looks from higher up.
  turn.value=drag.turn - 3*dx/width
  lift.value=Math.min(65-tilt,Math.max(12-tilt,drag.lift+60*dy/width))
}
function sync() {
  if(!canvas.value) return
  if(live.value) return refresh()
  cancelAnimationFrame(raf)
  if(!view.value) paint(0)
}
useAnimationKeys(live, toggle, replay)
watch(clock,refresh)
// A replay sets the turn to zero, which is no turning by hand.
watch(turn,value=>{ turnedAt=value?performance.now():-Infinity })
watch([turn,lift],()=>{ stale=true; refresh() })
// The cover waits at the free field for a click.
watch(live,on=>{
  if(on) rewind()
  sync()
})
onMounted(sync)
onUnmounted(()=>cancelAnimationFrame(raf))
</script>

<template>
  <figure class="field-surface opening">
    <div class="drawing" @click.stop="dragged || toggle()" @pointerdown.stop="grab" @pointermove="rotate"
      @pointerup="canvas.blur()" @lostpointercapture="drag=null" @touchstart.stop @touchmove.stop @touchend.stop>
      <canvas ref="canvas" width="1200" height="1000" role="img" tabindex="0"
        @keydown.left.stop.prevent="turn+=.1" @keydown.right.stop.prevent="turn-=.1" @keydown.esc="canvas.blur()"
        aria-label="A free field seen from a corner. The disk marks a hard wall at zero. Each dark blue dot marks a site below the wall. The last few dots grow slightly for visibility as heat-bath updates break up the clusters. When the averages rise only slowly, the field stops and the view turns until an edge of the square faces the viewer. It then sinks, rests in the side view and ends below the wall, looking up through it. Drag to rotate."/>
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
        <button type="button" aria-label="Replay animation" title="Replay from the original view" @click="replay">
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
.drawing {position:relative;cursor:grab;touch-action:none;user-select:none}
.drawing:active {cursor:grabbing}
.drawing canvas {width:100%;display:block}
.means {position:absolute;left:0;right:0;bottom:32px;display:flex;justify-content:center;gap:20px;align-items:baseline;white-space:nowrap}
.means span:first-child {color:var(--ink);font-weight:560}
.means b {display:inline-block;min-width:54px;color:var(--ink);font:600 22px/1.1 var(--book);text-align:right}
.count {gap:12px;font-size:20px;--dot-color:#00378e}
.count span::before {content:'';display:inline-block;background:var(--dot-color);border-radius:50%;width:12px;height:12px;margin-right:10px}
.count b {color:var(--dot-color);font-size:26px;min-width:64px}
.opening figcaption {display:flex;align-items:center;justify-content:center;gap:12px;height:36px;margin:-23px auto 0;position:relative}
.readout {width:350px;text-align:right;white-space:nowrap}
.phase {color:var(--ink);font-weight:560}
.metric {margin:0 4px 0 12px}
.metric::before {content:'·';margin-right:12px}
button {padding:4px;color:var(--blue);cursor:pointer}
button svg {display:block;width:18px;height:18px}
input {height:22px;width:120px;accent-color:var(--blue);cursor:ew-resize;touch-action:none}
</style>
