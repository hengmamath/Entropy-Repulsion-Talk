<script setup>
import { boundary, layers, levels } from '../lib/lattice.js'
import { computed, ref, watch } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
import { useAnimationKeys, useTransitionPause } from '../lib/animation.js'
import katex from 'katex'
import { macros } from '../lib/macros.js'

// Step 0 shows the domain alone. The lattice starts on the first click.
const props = defineProps({ step: { type: Number, default: 1 } })
const math = tex => katex.renderToString(tex, { macros: { ...macros } })
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const live = computed(() => active.value && ['slide', 'presenter'].includes($renderContext.value))
const times = [0, 300, 1800, 3300]
// Store paused milliseconds so resuming preserves the rest of the current step.
const clock = useSharedNumber('lattice-time', -times[2], -times.at(-1))
const figure = ref(null)
useTransitionPause(figure, clock, () => !times.includes(-clock.value))
const stage = ref(2)
const stageAt = elapsed => times.findLastIndex(time => elapsed >= time)
watch([live, () => props.step], ([on, step]) => {
  // A newly opened presenter requests the current view instead of restarting it.
  if (on && $renderContext.value === 'slide')
    clock.value = !step ? 0 : window.matchMedia('(prefers-reduced-motion: reduce)').matches ? -times[2] : Date.now()
}, { immediate: true })
watch([live, clock, () => props.step], ([on, start, step], _, cleanup) => {
  if (!on || !step || start <= 0) {
    stage.value = !step ? 0 : on ? stageAt(-start) : 2
    return
  }
  let timer
  function advance() {
    const elapsed = Math.max(0, Date.now() - start)
    stage.value = stageAt(elapsed)
    const next = times[stage.value + 1]
    if (next) timer = setTimeout(advance, next - elapsed)
  }
  advance()
  cleanup(() => clearTimeout(timer))
}, { immediate: true })
const finished = computed(() => stage.value === levels.length)
const playing = computed(() => clock.value > 0 && !finished.value)
function toggle() {
  if (playing.value) clock.value = -Math.min(times.at(-1), Math.max(0, Date.now() - clock.value))
  else clock.value = Date.now() + (finished.value ? 0 : clock.value)
}
useAnimationKeys(computed(() => live.value && props.step > 0), toggle, () => { clock.value = Date.now() })
</script>

<template>
  <figure ref="figure" class="lattice" :class="{ empty: !stage }">
    <svg viewBox="0 0 440 324" role="img" :aria-label="stage
      ? 'Lattice sites inside the fixed domain at spacing 1/' + levels[stage-1]
      : 'A bounded planar domain before adding the lattice.'">
      <g transform="translate(210 162) scale(1 -1)">
        <polygon :points="boundary" fill="#e3eff7" />
        <path v-for="(layer, i) in layers" :key="'g'+i" :d="layer.grid"
          stroke="var(--blue)" stroke-width=".85" :opacity="i < stage ? .16 : 0" />
        <polygon :points="boundary" stroke="var(--blue)" stroke-width="2.5" fill="none" />
        <path v-for="(layer, i) in layers" :key="'s'+i" :d="layer.sites"
          stroke="var(--rust)" stroke-linecap="round" :opacity="i < stage ? 1 : 0"
          :stroke-width="[10, 10, 7.5, 5][stage]" />
      </g>
    </svg>
    <figcaption>
      <span class="domain" v-html="math('\\sW')" />
      <span class="sites" :style="{visibility: stage ? 'visible' : 'hidden'}" v-html="math('N^{-1}W_N')" />
      <span class="scales" :style="{visibility: step ? 'visible' : 'hidden'}" @click.stop @pointerdown.stop @touchstart.stop @keydown.esc="$event.target.blur()">
        <span v-html="math('N=')" />
        <button v-for="(n, i) in levels" :key="n" :aria-pressed="i+1 === stage"
          :disabled="!live" @click="clock = -times[i+1]">{{ n }}</button>
        <button v-if="live" class="play" :aria-label="playing ? 'Pause' : finished ? 'Replay' : 'Play'" @click="toggle">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path v-if="finished" d="M3 3v5h5M3.4 7.5A7 7 0 1 1 4 14" stroke="currentColor" fill="none" stroke-width="2"/>
            <path v-else :d="playing ? 'M4 3h4v14H4z M12 3h4v14h-4z' : 'M5 2L18 10 5 18z'" fill="currentColor"/>
          </svg>
        </button>
      </span>
    </figcaption>
  </figure>
</template>

<style scoped>
.lattice { margin:0; width:100%; }
.lattice > svg { display:block; width:100%; overflow:hidden; }
.lattice > svg path { fill:none; }
.lattice:not(.empty) > svg path { transition:opacity .55s, stroke-width .55s; }
figcaption, .scales, .domain, .sites { display:flex; align-items:center; }
figcaption { margin-top:20px; gap:20px; font-size:21px; }
.domain { color:var(--blue); }
.sites { color:var(--rust); }
.domain::before, .sites::before { content:''; margin-right:7px; border-radius:50%; }
.domain::before { width:17px; height:13px; background:#e3eff7; border:2px solid; }
.sites::before { width:9px; height:9px; background:currentColor; }
.scales { margin-left:auto; gap:5px; }
button { font:500 20px/32px var(--text); color:var(--muted); min-width:34px; cursor:pointer; }
button[aria-pressed=true] { color:var(--blue); font-weight:700; box-shadow:inset 0 -2px; }
button:enabled:hover { color:var(--rust); }
.play { color:var(--blue); }
.play svg { width:20px; margin:auto; }
@media (prefers-reduced-motion:reduce) { .lattice:not(.empty) > svg path { transition:none; } }
</style>
