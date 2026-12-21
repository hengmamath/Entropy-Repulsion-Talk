<script setup>
import { computed, ref, watch, watchPostEffect } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useAnimationKeys } from '../lib/animation.js'
import { useSharedNumber } from '../lib/speaker.js'
import engine from '../simulation/engine.js'
import { size, mask, mN } from '../simulation/triptych.js'
import { makePatch } from '../simulation/triptychSurface.js'

const props = defineProps({ step: Number })
// A single free sample, with no constraint on its spatial average.
const z = engine.Spectral.get(size).sample(new engine.RNG('valley|90'))
const { min, imin } = engine.fieldExtremes(z, size, mask)
const canvas = ref(null)
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const live = computed(() => active.value && props.step >= 2 &&
  ['slide', 'presenter'].includes($renderContext.value))
const duration = 2400
const clock = useSharedNumber('valley-lift', -duration, -duration)
const elapsed = ref(0)
const lift = computed(() => {
  const t = elapsed.value / duration
  return mN * t*t*(3-2*t)
})
function replay() { clock.value = Date.now() }
function toggle() {
  if (elapsed.value >= duration) replay()
  else clock.value = clock.value > 0 ? -elapsed.value : Date.now() - elapsed.value
}
useAnimationKeys(live, toggle, replay)
watch(live, on => {
  if (!on || $renderContext.value !== 'slide') return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) clock.value = -duration
  else replay()
}, { immediate: true })
watch([live, clock, () => props.step], ([on, start, step], _, cleanup) => {
  if (!on || start <= 0) {
    elapsed.value = step < 2 ? 0 : on ? -start : duration
    return
  }
  let frame
  function tick() {
    elapsed.value = Math.min(duration, Math.max(0, Date.now() - start))
    if (elapsed.value < duration) frame = requestAnimationFrame(tick)
  }
  tick()
  cleanup(() => cancelAnimationFrame(frame))
}, { immediate: true })
let paint
watchPostEffect(() => {
  if (!canvas.value) return
  paint ??= makePatch(canvas.value, 0)
  paint({ z, lift: lift.value, mark: imin })
})
</script>

<template>
  <figure class="valley">
    <figcaption>
      <template v-if="step < 2">Free field over the disk, <em>N</em> = {{ size }}</template>
      <template v-else>Same sample lifted by <em>m</em><sub><em>N</em></sub></template>
    </figcaption>
    <canvas ref="canvas" width="640" height="564" role="img"
      aria-label="A dot tracks the minimum of the field over the orange disk at height zero." />
    <div class="readout">
      <span>Lift <b>{{ lift.toFixed(2) }}</b></span>
      <span class="minimum">Minimum <b>{{ (min + lift).toFixed(2).replace('-', '−') }}</b></span>
    </div>
  </figure>
</template>

<style scoped>
.valley { position:relative; margin:0; text-align:center; }
figcaption { position:absolute; width:100%; font:600 26px/1.3 var(--book); }
canvas { width:100%; display:block; }
.readout { display:flex; justify-content:center; gap:36px; margin-top:12px;
  font:450 19px/1.3 var(--text); color:var(--muted); font-variant-numeric:tabular-nums; }
.readout b { margin-left:4px; color:var(--ink); font-size:22px; }
.minimum::before { content:''; display:inline-block; width:12px; height:12px;
  margin-right:8px; border-radius:50%; background:var(--ink); }
</style>
