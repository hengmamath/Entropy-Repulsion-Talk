<script setup>
import { computed, ref, watch, watchPostEffect } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import katex from 'katex'
import { macros } from '../lib/macros.js'
import { boundary, layers, levels, inside, outside, wallRadius } from '../lib/lattice.js'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys, useTransitionPause } from '../lib/animation.js'
import { duration, makeWallSurface, planTime, viewAt } from '../simulation/wall.js'

const props = defineProps({ step: { type: Number, default: 0 }, bulk: Boolean })
// Only the opening and the second click play an animation.
const startTime = computed(() => !props.bulk && props.step === 0 ? 0 : planTime)
const endTime = computed(() => props.step === 2 ? duration : planTime)
const animated = computed(() => startTime.value < endTime.value)
const math = tex => katex.renderToString(tex, { macros: { ...macros } })
const active = useIsSlideActive()
const { $renderContext, $nav, $page } = useSlideContext()
const live = computed(() => !props.bulk && active.value && ['slide', 'presenter'].includes($renderContext.value))
// A positive clock is a shared start time. Nonpositive values are paused seconds.
const clock = useSharedNumber('wall-start', -duration, -duration)
const figure = ref(null)
const time = ref(endTime.value)
useTransitionPause(figure, clock, () => animated.value && -clock.value === time.value)
const canvas = ref(null)
const diskSurface = ref(null)
const playing = computed(() => animated.value && clock.value > 0 && time.value < endTime.value)
const view = computed(() => viewAt(time.value))
const mesh = 440 / levels.at(-1)

function play(t = startTime.value) { clock.value = Date.now() - t*1000 }
function toggle() {
  if (!animated.value) return
  if (playing.value) clock.value = -time.value
  else play(time.value >= endTime.value ? startTime.value : time.value)
}
async function replay() {
  if (!animated.value) await $nav.value.go($page.value, 0)
  play()
}
useAnimationKeys(live, toggle, replay)
watch([live, () => props.step], ([on, step], [wasOn, previous]) => {
  if (!on || $renderContext.value !== 'slide') return
  const backwards = wasOn && step < previous
  if (!animated.value || backwards || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    clock.value = -endTime.value
  else play()
}, { immediate: true })
watch([live, clock, startTime, endTime], ([on, start, from, to], _, cleanup) => {
  if (!on || from === to || start <= 0) {
    time.value = on ? Math.min(to, Math.max(from, -start)) : to
    return
  }
  let raf
  function tick() {
    time.value = Math.min(to, Math.max(from, (Date.now()-start)/1000))
    if (time.value < to) raf = requestAnimationFrame(tick)
  }
  tick()
  cleanup(() => cancelAnimationFrame(raf))
}, { immediate: true })
let paint
watchPostEffect(() => {
  if (!canvas.value || !diskSurface.value || props.bulk || view.value.surface === 0) return
  paint ??= makeWallSurface(canvas.value, diskSurface.value)
  paint(view.value.scale)
})
</script>

<template>
  <figure ref="figure" class="wall-map" :class="{ placed: view.disk > 0, bulk, outlined: view.disk === 1 }">
    <div class="drawing">
      <svg viewBox="0 0 440 324" role="img" :aria-label="bulk
        ? 'The marked site lies inside the disk.'
        : view.surface ? 'A field with zero boundary values is nonnegative over the disk. A marked site outside the disk is below zero.'
        : 'A hard wall covers the orange disk. Only sites inside the disk must have nonnegative heights.'">
        <g :transform="'translate(210 '+view.centre+') scale(1 '+(-view.scale)+')'">
          <polygon :points="boundary" fill="#e3eff7" />
          <circle :opacity="view.disk" :r="wallRadius" fill="#ffddc4" />
          <circle :opacity=".53*view.turn" :r="wallRadius" fill="#ffac60" />
          <svg x="-210" y="-162" width="440" height="324" viewBox="-210 -162 440 324" overflow="hidden">
            <path v-for="(layer, i) in layers" :key="i" :d="layer.grid"
              stroke="var(--blue)" stroke-width=".85" :opacity=".16-.1*view.turn-.05*view.focus" />
          </svg>
          <polygon :points="boundary" stroke="var(--blue)" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"
            :opacity="1-.61*view.focus" />
          <g fill="none" stroke="var(--rust)" stroke-linecap="round" stroke-width="3.5" :opacity="1-.78*view.turn">
            <path class="outside" :d="outside" />
            <path class="inside" :d="inside" />
          </g>
          <circle :r="wallRadius" fill="none" stroke="var(--rust)" stroke-width="3"
            pathLength="1" stroke-dasharray="1" :stroke-dashoffset="1-view.disk" transform="rotate(90)" />
          <circle v-if="bulk" :cx="-2*mesh" :cy="-2*mesh" r="5.5" fill="var(--ink)" stroke="white" stroke-width="1.5"/>
        </g>
      </svg>
      <canvas ref="diskSurface" aria-hidden="true" :style="{ opacity:view.surface*view.focus }" />
      <canvas ref="canvas" aria-hidden="true" :style="{ opacity:view.surface*(.78-.55*view.focus) }" />
      <div v-if="view.surface" class="status" :style="{opacity:view.surface}">
        <span>Zero boundary values</span>
        <strong>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M2 10l5 5L18 4" fill="none" stroke="currentColor" stroke-width="2.6" />
          </svg>
          Allowed
        </strong>
      </div>
      <svg v-if="view.surface" class="annotation" viewBox="0 0 440 324" :opacity="view.surface" aria-hidden="true">
        <ellipse cx="210" :cy="view.centre" :rx="wallRadius" :ry="wallRadius*view.scale"
          fill="none" stroke="var(--rust)" stroke-width="1.6" :opacity=".72*(1-view.focus)" />
        <path :d="'M'+(210-wallRadius)+' '+view.centre+'a'+wallRadius+' '+wallRadius*view.scale+' 0 0 0 '+2*wallRadius+' 0'"
          fill="none" stroke="var(--rust)" stroke-width="2.5" :opacity="view.focus" />
        <g :transform="'translate('+view.x+' 0)'" color="var(--blue)" :opacity="view.marker" fill="currentColor">
          <path :d="'M0 '+view.plane+'V'+view.y" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" />
          <circle :cy="view.plane" r="3" fill="var(--paper)" stroke="currentColor" stroke-width="1.4" />
          <circle :cy="view.y" r="4.5" stroke="white" stroke-width="1.8" />
          <path :d="'M0 '+(view.y+5)+'V282h20'" fill="none" stroke="currentColor" stroke-width="1.6" />
          <text x="25" y="287">Below zero outside the disk</text>
        </g>
      </svg>
      <span v-if="bulk" class="tag" style="left:51.5%;top:55%" v-html="math('x/N')" />
    </div>
    <figcaption>
      <span v-html="math('N='+levels.at(-1))" />
      <span class="key constrained"><span v-html="math('\\sV')" /> Hard wall</span>
      <span class="key free"><span v-html="math('\\sW\\setminus\\sV')" /> No wall</span>
    </figcaption>
    <div v-if="live && !bulk" class="controls" :style="{ visibility: animated ? 'visible' : 'hidden' }" @pointerdown.stop @click.stop @touchstart.stop
      @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <button :aria-label="playing ? 'Pause' : 'Play'" :title="playing ? 'Pause' : 'Play'" type="button" @click="toggle">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path :d="playing ? 'M4 3h4v14H4z M12 3h4v14h-4z' : 'M5 2L18 10 5 18z'" fill="currentColor"/>
        </svg>
      </button>
      <input type="range" aria-label="Hard wall animation" :min="startTime" :max="endTime" step=".01" :value="time"
        @input="clock = -Number($event.target.value)" @pointerup="$event.target.blur()" />
      <button aria-label="Replay animation" title="Replay" type="button" @click="replay">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 3v5h5M3.4 7.5A7 7 0 1 1 4 14" stroke="currentColor" fill="none" stroke-width="2"/>
        </svg>
      </button>
    </div>
  </figure>
</template>

<style scoped>
.wall-map { margin:0; width:100%; }
.drawing { position:relative; }
svg { display:block; width:100%; overflow:hidden; }
canvas, .annotation { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.status { position:absolute; inset:0 0 auto; display:flex; align-items:center; justify-content:space-between;
  color:var(--muted); font:500 19px/1.3 var(--text); }
.wall-map .status strong { display:flex; align-items:center; gap:6px; color:#14705b; font-size:19px; }
.status svg { width:20px; }
.annotation text { font:550 19px var(--text); stroke:var(--paper); stroke-width:4; paint-order:stroke; }
.key { opacity:0; }
.placed .key { opacity:1; transition:opacity 1s; }
.placed .outside { stroke:var(--blue); opacity:.64; transition:stroke .85s, opacity .85s; }
.placed .inside { stroke-width:4.1; transition:stroke-width .85s; }
.bulk .inside { opacity:.48; }
.tag { position:absolute; transform:translate(-50%,-50%); font-size:21px; text-shadow:0 0 3px var(--paper),0 0 5px var(--paper); }
figcaption, .key { display:flex; align-items:center; }
figcaption { margin-top:9px; justify-content:space-between; height:30px; font-size:19px; }
.key { gap:7px; font:550 19px var(--text); white-space:nowrap; }
.key::before { content:''; width:12px; height:12px; border-radius:50%; background:currentColor; }
.constrained { color:var(--rust); }
.free { color:var(--blue); }
.controls { display:flex; align-items:center; gap:10px; margin-top:8px; }
.controls input { flex:1; accent-color:var(--blue); cursor:ew-resize; touch-action:none; }
button { width:30px; padding:5px; color:var(--blue); cursor:pointer; }
button:hover { color:var(--rust); }
@media (prefers-reduced-motion:reduce) { .wall-map.placed * { transition:none; } }
</style>
