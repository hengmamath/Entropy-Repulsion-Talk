<script setup>
import { computed, ref, watch, watchPostEffect } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import katex from 'katex'
import { macros } from '../lib/macros.js'
import { boundary, layers, levels, inside, outside, wallRadius } from '../lib/lattice.js'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys, useTransitionPause } from '../lib/animation.js'
import { duration, makeWallSurface, viewAt } from '../simulation/wall.js'

const props = defineProps({ bulk: Boolean })
const math = tex => katex.renderToString(tex, { macros: { ...macros } })
const active = useIsSlideActive()
const { $renderContext, $nav, $page } = useSlideContext()
const live = computed(() => active.value && ['slide', 'presenter'].includes($renderContext.value))
// A positive clock is a shared start time. Nonpositive values are paused seconds.
const clock = useSharedNumber('wall-start', -duration, -duration)
const figure = ref(null)
useTransitionPause(figure, clock, () => !props.bulk && -clock.value === time.value)
const time = ref(duration)
const canvas = ref(null)
const playing = computed(() => clock.value > 0 && time.value < duration)
const view = computed(() => viewAt(props.bulk ? 2.2 : time.value))
const bulkRadius = 56
const mesh = 440 / levels.at(-1)

function play(t = 0) { clock.value = Date.now() - t*1000 }
function toggle() {
  if (props.bulk) return
  if (playing.value) clock.value = -time.value
  else play(time.value >= duration ? 0 : time.value)
}
async function replay() {
  if (props.bulk) await $nav.value.go($page.value, 0)
  play()
}
useAnimationKeys(live, toggle, replay)
watch(live, on => {
  if (on && $renderContext.value === 'slide')
    clock.value = props.bulk || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? -duration : Date.now()
}, { immediate: true })
watch(() => props.bulk, bulk => {
  if (bulk && live.value && $renderContext.value === 'slide') clock.value = -duration
})
watch([live, clock, () => props.bulk], ([on, start, bulk], _, cleanup) => {
  if (!on || bulk || start <= 0) {
    time.value = on && !bulk ? -start : duration
    return
  }
  let raf
  function tick() {
    time.value = Math.min(duration, Math.max(0, (Date.now()-start)/1000))
    if (time.value < duration) raf = requestAnimationFrame(tick)
  }
  tick()
  cleanup(() => cancelAnimationFrame(raf))
}, { immediate: true })
let paint
watchPostEffect(() => {
  if (!canvas.value || props.bulk || view.value.surface === 0) return
  paint ??= makeWallSurface(canvas.value)
  paint(view.value.rise)
})
</script>

<template>
  <figure ref="figure" class="wall-map" :class="{ placed: view.disk > 0, bulk, tilted: view.turn > 0, solved: view.allowed }">
    <div class="drawing">
      <svg viewBox="0 0 440 324" role="img" :aria-label="bulk
        ? 'The marked site lies inside the dashed bulk region, at least delta from the disk boundary.'
        : view.surface ? 'A schematic interface shifts up until it clears the disk. A valley outside the disk stays below zero.'
        : 'A hard wall covers the orange disk. Only sites inside the disk must have nonnegative heights.'">
        <g :transform="'translate(210 '+view.centre+') scale(1 '+(-view.scale)+')'">
          <polygon :points="boundary" fill="#e3eff7" />
          <circle :opacity="view.disk" :r="wallRadius" fill="#ffddc4" />
          <circle :opacity=".53*view.turn" :r="wallRadius" fill="#ffac60" />
          <svg x="-210" y="-162" width="440" height="324" viewBox="-210 -162 440 324" overflow="hidden">
            <path v-for="(layer, i) in layers" :key="i" :d="layer.grid"
              stroke="var(--blue)" stroke-width=".85" :opacity=".16-.1*view.turn" />
          </svg>
          <polygon :points="boundary" stroke="var(--blue)" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke" />
          <g fill="none" stroke="var(--rust)" stroke-linecap="round" stroke-width="3.5" :opacity="1-.78*view.turn">
            <path class="outside" :d="outside" />
            <path class="inside" :d="inside" />
          </g>
          <circle :r="wallRadius" fill="none" stroke="var(--rust)" stroke-width="3"
            pathLength="1" stroke-dasharray="1" :stroke-dashoffset="1-view.disk" transform="rotate(90)" />
          <g v-if="bulk" stroke="var(--ink)">
            <circle :r="bulkRadius" fill="#fff9ee" fill-opacity=".75" stroke-dasharray="5 4" stroke-width="2"/>
            <path :d="'M'+bulkRadius+' 0H'+wallRadius+'m0 -5v10M'+bulkRadius+' -5v10'" stroke-width="2" />
            <circle :cx="-2*mesh" :cy="-2*mesh" r="5.5" fill="var(--ink)" stroke="white" stroke-width="1.5"/>
          </g>
        </g>
      </svg>
      <canvas ref="canvas" aria-hidden="true" :style="{ opacity:view.surface,
        transform:'translateY('+(-view.offset/324*100)+'%)' }" />
      <div v-if="view.surface" class="status" :style="{opacity:view.surface}">
        <span>Schematic interface</span>
        <strong :class="{ok:view.allowed}">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path :d="view.allowed ? 'M2 10l5 5L18 4' : 'M4 4l12 12M4 16L16 4'" fill="none" stroke="currentColor" stroke-width="2.6" />
          </svg>
          {{ view.allowed ? 'Allowed' : 'Not allowed' }}
        </strong>
      </div>
      <svg v-if="view.surface" class="annotation" viewBox="0 0 440 324" :opacity="view.surface" aria-hidden="true">
        <ellipse cx="210" :cy="view.centre" :rx="wallRadius" :ry="wallRadius*view.scale"
          fill="none" stroke="var(--rust)" stroke-width="1.6" opacity=".78" />
        <g :transform="'translate('+view.x+' 0)'" :color="view.allowed ? 'var(--blue)' : '#b21f32'" fill="currentColor">
          <path :d="'M0 '+view.plane+'V'+view.y" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" />
          <circle :cy="view.plane" r="3" fill="var(--paper)" stroke="currentColor" stroke-width="1.4" />
          <circle :cy="view.y" r="4.5" stroke="white" stroke-width="1.8" />
          <path :d="'M0 '+(view.y+5)+'V282h20'" fill="none" stroke="currentColor" stroke-width="1.6" />
          <text x="25" y="287">{{ view.allowed ? 'Below zero outside the disk' : 'Below the wall' }}</text>
        </g>
      </svg>
      <template v-if="bulk">
        <span class="tag" style="left:47.7%;top:42%" v-html="math('\\sV^\\delta')" />
        <span class="tag" style="left:64.4%;top:44%" v-html="math('\\delta')" />
        <span class="tag" style="left:51.5%;top:55%" v-html="math('x/N')" />
      </template>
    </div>
    <figcaption>
      <span v-html="math('N='+levels.at(-1))" />
      <span class="key constrained"><span v-html="math('\\sV')" /> Hard wall</span>
      <span class="key free"><span v-html="math('\\sW\\setminus\\sV')" /> No wall</span>
    </figcaption>
    <div v-if="live && !bulk" class="controls" @pointerdown.stop @click.stop @touchstart.stop
      @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <button :aria-label="playing ? 'Pause' : 'Play'" :title="playing ? 'Pause' : 'Play'" type="button" @click="toggle">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path :d="playing ? 'M4 3h4v14H4z M12 3h4v14h-4z' : 'M5 2L18 10 5 18z'" fill="currentColor"/>
        </svg>
      </button>
      <input type="range" aria-label="Hard wall animation" min="0" :max="duration" step=".01" :value="time"
        @input="clock = -Number($event.target.value)" @pointerup="$event.target.blur()" />
      <button aria-label="Replay wall placement" title="Replay" type="button" @click="replay">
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
  color:var(--muted); font:500 16px/1.3 var(--text); }
.wall-map .status strong { display:flex; align-items:center; gap:6px; color:#b21f32; font-size:19px; }
.wall-map .status .ok { color:#14705b; }
.status svg { width:20px; }
.annotation text { font:550 15px var(--text); stroke:var(--paper); stroke-width:4; paint-order:stroke; }
.key { opacity:0; }
.placed .key { opacity:1; transition:opacity 1s; }
.placed .outside { stroke:var(--blue); opacity:.64; transition:stroke .85s, opacity .85s; }
.placed .inside { stroke-width:4.1; transition:stroke-width .85s; }
.bulk .inside { opacity:.48; }
.tag { position:absolute; transform:translate(-50%,-50%); font-size:21px; text-shadow:0 0 3px var(--paper),0 0 5px var(--paper); }
figcaption, .key { display:flex; align-items:center; }
figcaption { margin-top:9px; justify-content:space-between; height:30px; font-size:19px; }
.key { gap:7px; font:550 16px var(--text); white-space:nowrap; }
.key::before { content:''; width:12px; height:12px; border-radius:50%; background:currentColor; }
.constrained { color:var(--rust); }
.free { color:var(--blue); }
.controls { display:flex; align-items:center; gap:10px; margin-top:8px; }
.controls input { flex:1; accent-color:var(--blue); cursor:ew-resize; touch-action:none; }
button { width:30px; padding:5px; color:var(--blue); cursor:pointer; }
button:hover { color:var(--rust); }
@media (prefers-reduced-motion:reduce) { .wall-map.placed * { transition:none; } }
</style>
