<script setup>
import { computed, ref, watch } from 'vue'
import { useIsSlideActive, useNav, useSlideContext } from '@slidev/client'

// Frames are indexed 0 … steps. A missing seed disables sampling controls.
// A synchronous simulate(seed) runs once per sample, never once per frame.
const props = defineProps({
  steps: { type: Number, required: true, validator: n => Number.isInteger(n) && n > 0 },
  label: { type: String, default: 'Step' },
  fps: { type: Number, default: 10, validator: n => n > 0 && Number.isFinite(n) },
  poster: Number,
  seed: Number,
  simulate: Function,
  channel: { type: String, default: 'simulation' },
  print: Boolean,
})
const { $page, $renderContext } = useSlideContext()
const { isPrintMode } = useNav()
const active = useIsSlideActive()
const still = computed(() => props.print || isPrintMode.value
  || !['slide', 'presenter'].includes($renderContext.value))
const poster = computed(() => Math.max(0, Math.min(props.steps, Math.round(props.poster ?? props.steps))))
const step = ref(poster.value)
const seed = ref(props.seed)
const speed = ref(1)
const playing = ref(false)
const shownStep = computed(() => still.value ? poster.value : step.value)
const shownSeed = computed(() => still.value ? props.seed : seed.value)
const sample = computed(() => props.simulate?.(shownSeed.value))
const sampled = computed(() => props.seed != null)

let frame, link
function pause() {
  cancelAnimationFrame(frame)
  playing.value = false
}
function snapshot() {
  return { step: step.value, seed: seed.value, playing: playing.value, speed: speed.value, at: Date.now() }
}
function apply(state) {
  pause()
  step.value = state.step
  seed.value = state.seed
  speed.value = state.speed
  if (!state.playing || !active.value || still.value) return
  playing.value = true
  function update() {
    // A shared start time keeps the two windows aligned even if a frame is skipped.
    const elapsed = Math.max(0, Date.now() - state.at)
    step.value = Math.min(props.steps, state.step + Math.floor(elapsed * props.fps * state.speed / 1000))
    if (step.value < props.steps) frame = requestAnimationFrame(update)
    else playing.value = false
  }
  update()
}
function change(patch) {
  const state = { ...snapshot(), ...patch }
  apply(state)
  link?.postMessage(state)
}
function toggle() {
  change({ playing: !playing.value, step: step.value === props.steps ? 0 : step.value })
}
watch([() => props.seed, poster, () => props.steps], () => {
  pause()
  seed.value = props.seed
  step.value = poster.value
})
watch([active, still, $page, () => props.channel], ([on, preview, page, name], _, cleanup) => {
  cleanup(() => {
    pause()
    link?.close()
    link = undefined
  })
  if (!on || preview || typeof BroadcastChannel === 'undefined') return
  const deck = location.protocol === 'file:' ? location.pathname : import.meta.env.BASE_URL
  try {
    link = new BroadcastChannel(['slidev-animation', deck, page, name].join(':'))
  }
  catch { return } // Local playback is independent of window synchronization.
  link.onmessage = ({ data }) => {
    if (data === 'sync') link.postMessage(snapshot())
    else if (Number.isInteger(data?.step) && data.step >= 0 && data.step <= props.steps
      && [0.5, 1, 2].includes(data.speed) && Number.isFinite(data.at)
      && (!sampled.value || Number.isFinite(data.seed))) apply(data)
  }
  link.postMessage('sync')
}, { immediate: true })
</script>

<template>
  <figure class="simulation">
    <div class="sim-view">
      <slot :step="shownStep" :seed="shownSeed" :sample="sample" :playing="playing" :still="still" />
    </div>
    <figcaption v-if="still" class="sim-poster">
      <slot name="caption" :step="shownStep" :seed="shownSeed" />
      <span>{{ label }} {{ shownStep }} / {{ steps }}<template v-if="sampled"> · Seed {{ shownSeed }}</template></span>
    </figcaption>
    <div v-else class="sim-controls" role="group" aria-label="Animation controls"
      @pointerdown.stop @click.stop @dblclick.stop @touchstart.stop @touchmove.stop @touchend.stop
      @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <button class="sim-play" type="button" @click="toggle">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path :d="playing ? 'M2 1h4v14H2zM10 1h4v14h-4z' : 'M3 1L15 8 3 15Z'" />
        </svg>
        {{ playing ? 'Pause' : 'Play' }}
      </button>
      <button type="button" @click="change({ playing: true, step: 0 })">Replay</button>
      <input type="range" min="0" :max="steps" :value="step" :aria-label="label"
        :aria-valuetext="label + ' ' + step + ' of ' + steps"
        @input="change({ playing: false, step: +$event.target.value })"
        @pointerup="$event.target.blur()" />
      <output aria-live="off" class="sim-counter">
        <span aria-hidden="true">{{ label }} {{ steps }} / {{ steps }}</span>
        <span>{{ label }} {{ step }} / {{ steps }}</span>
      </output>
      <button type="button" class="sim-rate" aria-label="Playback speed"
        :title="'Playback speed ' + speed + '×'" @click="change({ speed: speed === 2 ? 0.5 : speed * 2 })">
        {{ speed }}×
      </button>
      <template v-if="sampled">
        <button type="button" @click="change({ seed: seed + 1, playing: false, step: poster })">New sample</button>
        <span class="sim-seed">Seed {{ seed }}</span>
      </template>
    </div>
  </figure>
</template>

<style scoped>
.simulation {
  width: 100%;
  height: 435px;
  margin: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr) 73px;
  color: var(--ink);
  font: 18px/1.25 var(--text);
  font-variant-numeric: tabular-nums;
}
.sim-view { position: relative; min-width: 0; }
.sim-view :slotted(svg), .sim-view :slotted(canvas) { display: block; width: 100%; height: 100%; }
.sim-controls, .sim-poster {
  display: flex;
  align-items: center;
  gap: 17px;
  border-top: 1px solid var(--hair);
  padding-top: 7px;
  white-space: nowrap;
}
.sim-poster > span { margin-left: auto; color: var(--muted); }
.sim-controls input {
  flex: 1;
  min-width: 70px;
  height: 40px;
  accent-color: var(--blue);
  cursor: ew-resize;
  touch-action: none;
}
.sim-controls button {
  height: 42px;
  padding-inline: 6px;
  color: var(--blue);
  font-weight: 550;
  border-radius: 3px;
  cursor: pointer;
}
.sim-controls button:hover { background: color-mix(in srgb, var(--blue) 9%, transparent); }
.sim-controls .sim-play {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 104px;
  color: var(--paper);
  background: var(--blue);
}
.sim-controls .sim-play:hover { background: color-mix(in srgb, var(--blue) 80%, var(--ink)); }
.sim-controls .sim-rate { width: 62px; }
.sim-seed { color: var(--muted); min-width: 80px; text-align: right; }
.sim-counter { display: grid; }
.sim-counter span { grid-area: 1 / 1; }
.sim-counter span:first-child { visibility: hidden; }
.sim-controls :focus-visible { outline: 2px solid var(--rust); outline-offset: 3px; }
</style>
