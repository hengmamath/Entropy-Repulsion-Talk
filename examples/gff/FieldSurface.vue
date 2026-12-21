<script setup>
import { computed, ref, watch, watchEffect } from 'vue'
import { makeSurface } from '../../simulation/surface.js'
import { useSharedNumber } from '../../lib/speaker.js'
import { useAnimationKeys } from '../../lib/animation.js'
import { useIsSlideActive, useNav, useSlideContext } from '@slidev/client'
import { sampleField, fieldColor } from './field.js'
import FieldMap from './FieldMap.vue'

const props = defineProps({
  seed: { type: Number, default: 37 },
  size: { type: Number, default: 40 },
  switchable: Boolean,
  rotationSeconds: { type: Number, default: 0 },
})
const overhead = useSharedNumber('overhead',0,0,1)
const { isPrintMode } = useNav()
const canvas = ref(null)
const home = .67
const angle = useSharedNumber('rotation', home)
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const live = computed(() => props.rotationSeconds > 0 && active.value && !isPrintMode.value &&
  ['slide', 'presenter'].includes($renderContext.value))
// A positive clock is the start time, a nonpositive one the paused elapsed time.
const clock = useSharedNumber('rotation-start', 0, -props.rotationSeconds * 1000)
let elapsed = 0
const offset = ref(0)
watch(live, on => {
  if (on && $renderContext.value === 'slide')
    clock.value = !overhead.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? Date.now() : 0
}, { immediate: true })

watch([live, clock, overhead], ([on, startTime, map], _, cleanup) => {
  offset.value = 0
  elapsed = 0
  const duration = props.rotationSeconds
  if (!on || !startTime || map || duration <= 0) return
  const ramp = Math.min(1, duration / 2)
  let raf
  function tick() {
    elapsed = startTime > 0 ? Math.max(0, Date.now() - startTime) : -startTime
    const t = elapsed / 1000
    if (t >= duration) {
      offset.value = 0
      return
    }
    // One revolution, with a short acceleration and deceleration at the ends.
    const edge = Math.min(t, duration - t)
    const distance = edge < ramp ? edge * edge / (2 * ramp) : edge - ramp / 2
    const fraction = distance / (duration - ramp)
    offset.value = 2 * Math.PI * (t < duration / 2 ? fraction : 1 - fraction)
    if (startTime > 0) raf = requestAnimationFrame(tick)
  }
  tick()
  cleanup(() => cancelAnimationFrame(raf))
}, { immediate: true })

function toggleRotation() {
  if (overhead.value || drag) return
  if (elapsed >= props.rotationSeconds * 1000) replayRotation()
  else clock.value = clock.value > 0 ? -elapsed : Date.now() - elapsed
}
function replayRotation() {
  drag = null
  overhead.value = 0
  angle.value = home
  clock.value = Date.now()
}
useAnimationKeys(live, toggleRotation, replayRotation)

function stopRotation() {
  angle.value += offset.value
  offset.value = 0
  clock.value = 0
}
function nudge(delta) {
  stopRotation()
  angle.value += delta
}
let drag = null
const n = 39
const span = n + 1
const sample = computed(() => sampleField(n, props.seed))
const dense = computed(() => makeSurface(props.size, props.seed))
function start(e) {
  if (e.button !== 0) return
  stopRotation()
  drag = { start: e.clientX, base: angle.value }
  e.currentTarget.setPointerCapture(e.pointerId)
}
function rotate(e) {
  if (drag) angle.value = drag.base + (e.clientX - drag.start) * 6 / canvas.value.getBoundingClientRect().width
}

watchEffect(() => {
  if (!canvas.value) return
  const a = isPrintMode.value ? home : angle.value + offset.value
  if (props.size !== span) {
    dense.value(canvas.value, a)
    return
  }
  const grid = sample.value
  const c = canvas.value.getContext('2d')
  c.setTransform(3,0,0,3,0,0)
  c.clearRect(0,0,600,500)
  const cs = Math.cos(a), sn = Math.sin(a)
  const cells = []
  const points = grid.map((row, i) => [...row].map((z, j) => {
    const x = j - span/2, y = i - span/2
    const d = sn * x + cs * y
    return [300 + 10.3 * (cs * x - sn * y), 238 + 5.8 * d - 19 * z, z, d]
  }))
  function draw(p,q,r,s) {
    const dz = ((p[2]+s[2])-(q[2]+r[2]))*.5
    const dy = ((p[2]+q[2])-(s[2]+r[2]))*.5
    const shade = .94 + .09 * Math.tanh(dz * cs - dy * sn)
    c.fillStyle = fieldColor((p[2]+q[2]+r[2]+s[2])*.25, shade)
    c.beginPath()
    c.moveTo(p[0],p[1])
    for(const v of [q,r,s]) c.lineTo(v[0],v[1])
    c.closePath()
    c.fill()
    c.strokeStyle = 'rgba(12,38,78,.72)'
    c.lineWidth = .78
    c.stroke()
  }
  c.lineJoin='round'
  for (let i=0;i<span;i++) for (let j=0;j<span;j++)
    cells.push([points[i][j],points[i][j+1],points[i+1][j+1],points[i+1][j]])
  cells.sort((x,y) => x[0][3]-y[0][3])
  for (const cell of cells) draw(...cell)
})
</script>

<template>
  <FieldMap v-if="switchable && overhead && !isPrintMode" :seed="seed" :size="size">
    <button type="button" @click.stop="overhead=0">3D view</button>
  </FieldMap>
  <figure v-else class="field-surface">
    <canvas ref="canvas" width="1800" height="1500" role="img" tabindex="0"
      aria-label="A discrete Gaussian free field on a square. Rust peaks are positive and blue valleys are negative. Drag to rotate."
      @pointerdown.stop="start" @pointermove="rotate" @lostpointercapture="drag = null"
      @keydown.left.stop.prevent="nudge(-.1)" @keydown.right.stop.prevent="nudge(.1)"
      @keydown.esc="$event.target.blur()" @click.stop @touchstart.stop @touchmove.stop @touchend.stop
      @pointerup="$event.target.blur()" />
    <figcaption>
      <span>Free field</span><span v-if="size !== span">N = {{ size }}</span><span class="seed">Seed {{ seed }}</span>
      <template v-if="!isPrintMode">
        <span>Drag to rotate</span>
        <button type="button" @click.stop="stopRotation(); angle = home" aria-label="Reset" title="Reset the viewing angle">Reset</button>
        <button v-if="switchable" type="button" @click.stop="stopRotation(); overhead=1">Heatmap</button>
      </template>
      <span v-else>Rust above zero, blue below</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.field-surface { width: 100%; margin: 0; }
canvas { width: 100%; display: block; touch-action: none; cursor: grab; }
canvas:active { cursor: grabbing; }
figcaption { display: flex; justify-content: center; gap: 12px; align-items: center; font-size: 16px; color: var(--muted); margin-top: -25px; }
.field-definition figcaption {font-size:19px; gap:9px; margin-top:0}
.field-definition figcaption > :first-child, .field-definition .seed {display:none}
.field-definition figcaption > :nth-child(2)::before {display:none}
figcaption > * + *::before { content: '·'; margin-right: 12px; color: var(--muted); }
button { color: var(--blue); cursor: pointer; }
button:hover { text-decoration: underline; }
</style>
