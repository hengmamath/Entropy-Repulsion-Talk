<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys } from '../lib/animation.js'
import { mechanismPage } from '../simulation/mechanism.js'

const frame = ref()
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const live = computed(() => active.value && ['slide','presenter'].includes($renderContext.value))
const seed = useSharedNumber('mechanism-seed',7,1)
const heat = useSharedNumber('mechanism-heat',0,0,1)
const manual = useSharedNumber('mechanism-manual',0,0,1)
const azimuth = useSharedNumber('mechanism-azimuth',-Math.PI/3)
const elevation = useSharedNumber('mechanism-elevation',41*Math.PI/180,.06,1.5)
const distance = useSharedNumber('mechanism-distance',4.75,1.6,9)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const has3D = ref(true)
const duration = 7000
// Positive values give the shared start time, nonpositive values a paused offset.
const clock = useSharedNumber('mechanism-time',0,-duration)
const elapsed = ref(0)
const target = ref(0)
const lift = ref(0)
const playing = computed(() => clock.value>0 && elapsed.value<duration && target.value>0)
let app, raf, observer

// Derive the view from the lift clock so seeking and pausing keep both in sync.
function updateOrbit() {
  const t = reducedMotion.matches ? 0 : elapsed.value/duration
  const turn = t*t*(3-2*t)
  const az = manual.value ? azimuth.value : (-60+30*turn)*Math.PI/180
  const el = manual.value ? elevation.value : (41-18*turn)*Math.PI/180
  const { orbit, Stage } = app
  if (orbit.az !== az || orbit.el !== el || orbit.dist !== distance.value) {
    Object.assign(orbit,{ az, el, dist:distance.value })
    Stage.camDirty = true
  }
}

function refresh() {
  cancelAnimationFrame(raf)
  if (!app) return
  const { Mech, Stage } = app
  target.value = Math.max(0,Mech.depth[0])
  elapsed.value = Math.min(duration,clock.value>0 ? Math.max(0,Date.now()-clock.value) : -clock.value)
  const step = 1000*elapsed.value/duration
  if (Mech.s !== step) {
    Mech.s = step
    Mech.render()
  }
  lift.value = target.value*(step/1000)
  updateOrbit()
  Stage.frame(0)
  if (live.value && playing.value) raf = requestAnimationFrame(refresh)
}
function replay() {
  manual.value = 0
  if (target.value) clock.value = Date.now()
}
function toggle() {
  if (playing.value) clock.value = -elapsed.value
  else if (elapsed.value >= duration) replay()
  else clock.value = Date.now()-elapsed.value
}
function sample() {
  if (!app) return
  app.S.seed = String(seed.value)
  app.Mech.init()
  refresh()
}
function view() {
  if (!app) return
  app.setView(heat.value || !has3D.value ? 'heat' : '3d')
  refresh()
}
function load() {
  const doc = frame.value.contentDocument
  app = frame.value.contentWindow.mechanism
  if (!app) return
  const host = frame.value.closest('.math-slide')
  const theme = () => { doc.documentElement.dataset.theme = host.classList.contains('night') ? 'dark' : 'light' }
  theme()
  observer = new MutationObserver(() => { theme(); app.rerenderAll(); refresh() })
  observer.observe(host,{attributes:true,attributeFilter:['class']})
  app.S.N = 256
  app.S.seed = String(seed.value)
  app.Mech.shape = 'disk'
  app.readColors()
  app.Stage.init()
  app.themeTo3D()
  has3D.value = app.Stage.has3D
  app.go(3)
  view()
  // The embedded scene handles drag/zoom first. Hovering must not interrupt a turn.
  const gl = doc.querySelector('#gl')
  gl.addEventListener('pointermove',event => {
    if (!gl.hasPointerCapture(event.pointerId)) return
    azimuth.value = app.orbit.az
    elevation.value = app.orbit.el
    manual.value = 1
  })
  gl.addEventListener('wheel',() => { distance.value = app.orbit.dist })
  doc.addEventListener('pointerup',() => frame.value.blur())
  doc.addEventListener('keydown',event => {
    if (event.metaKey || event.altKey || event.ctrlKey) return
    frame.value.blur()
    window.dispatchEvent(new KeyboardEvent('keydown',event))
  })
}
useAnimationKeys(live,toggle,replay)
watch(seed,sample)
watch(heat,view)
watch([clock,manual,azimuth,elevation,distance],refresh)
watch(live,on => {
  if (!on && clock.value>0) clock.value = -elapsed.value
  refresh()
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); observer?.disconnect() })
</script>

<template>
  <figure class="mechanism">
    <iframe ref="frame" title="A fixed free field lifted until the disk clears the wall"
      :srcdoc="mechanismPage" @load="load" />
    <div class="strategy"><slot /></div>
    <figcaption v-if="live" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop
      @touchend.stop @keydown.stop @keydown.esc="$event.target.blur()">
      <button class="play" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</button>
      <button @click="replay">Replay</button>
      <label>Lift
        <input type="range" min="0" :max="duration" step="1" :value="elapsed"
          :aria-valuetext="lift.toFixed(2)" @input="clock=-Number($event.target.value)" @pointerup="$event.target.blur()"/>
        <output>{{ lift.toFixed(2) }}</output>
      </label>
      <button @click="clock=0; manual=0; seed++">New sample</button>
      <span>Seed {{ seed }}</span>
      <button v-if="has3D" class="switch" @click="heat=1-heat">{{ heat ? '3D view' : 'Heatmap' }}</button>
    </figcaption>
    <figcaption v-else>One free sample lifted by the equilibrium potential on the disk.</figcaption>
  </figure>
</template>

<style scoped>
.mechanism { width:100%; margin:0; height:450px; display:grid; grid-template-columns:56% 44%; grid-template-rows:390px 60px; color:var(--ink) }
iframe { display:block; border:0; width:100%; height:100% }
.strategy { border-left:1px solid var(--hair); padding:0 0 8px 35px; display:flex; flex-direction:column; justify-content:center; font:24px/1.28 var(--book); text-wrap:pretty }
.strategy :deep(h3) { color:var(--blue); font:600 23px/1.2 var(--text); margin:0 0 18px }
figcaption, label { display:flex; align-items:center; gap:20px; font:17px/1.25 var(--text); font-variant-numeric:tabular-nums }
figcaption { grid-column:1/-1; border-top:1px solid var(--hair); padding-top:10px }
label { flex:1; gap:12px }
input { flex:1; height:36px; accent-color:var(--blue); cursor:ew-resize; touch-action:none }
output { min-width:5ch }
button { color:var(--blue); cursor:pointer; font-weight:550; padding:9px 5px }
button:hover { text-decoration:underline }
.play { background:var(--blue); color:var(--paper); width:88px; border-radius:4px }
.switch { width:100px; border:1px solid var(--hair); border-radius:4px }
span { color:var(--muted); min-width:66px }
</style>
