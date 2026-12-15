<script setup>
import { computed } from 'vue'
import { useSharedNumber } from '../../lib/speaker.js'

const props = defineProps({ print: Boolean })
const initial = 0.4
const slider = useSharedNumber('radius', initial, .15, .80)
const radius = computed(() => props.print ? initial : slider.value)

// The radial Dirichlet energy includes the area element 2πs ds and factor 1/8.
const capacity = computed(() => Math.PI / (4 * Math.log(1 / radius.value)))
const x = distance => 44 + 388 * distance
const y = height => 242 - 191 * height
const profile = computed(() => {
  const edge = radius.value
  const path = [`M${x(0)} ${y(1)} H${x(edge)}`]
  for (let i = 1; i <= 200; ++i) {
    const distance = edge + (1 - edge) * i / 200
    path.push(`L${x(distance)} ${y(Math.log(distance) / Math.log(edge))}`)
  }
  return path.join(' ')
})
</script>

<template>
  <figure class="radial">
    <svg viewBox="0 0 456 308" role="img" :aria-label="`Unit lift up to distance ${radius.toFixed(2)}, then a logarithmic decrease to zero at the boundary. Capacity approximately ${capacity.toFixed(3)}.`">
      <text x="44" y="22" class="heading">Lift</text>
      <text x="432" y="22" text-anchor="end" class="heading">Capacity ≈ {{ capacity.toFixed(3) }}</text>
      <rect :x="x(0)" :y="y(1)" :width="x(radius) - x(0)" height="191" fill="currentColor" class="wall" opacity=".09" />
      <path d="M44 47 V242 H436 M39 51 H44 M39 146.5 H44 M44 242 v6 M432 242 v6"
            fill="none" stroke="#708097" stroke-width="1.25" />
      <path d="M44 146.5 H432" stroke="#a5b2c3" stroke-dasharray="3 5" />
      <path :d="`M${x(radius)} 51 V248`" class="wall" stroke="currentColor" stroke-dasharray="5 4" stroke-width="2"/>
      <path :d="profile" class="lift" stroke="currentColor" stroke-width="4" fill="none" stroke-linejoin="round" />
      <circle :cx="x(radius)" :cy="y(1)" r="5" fill="currentColor" class="lift"/>
      <circle :cx="x(1)" :cy="y(0)" r="4" fill="currentColor" class="lift"/>
      <g text-anchor="end">
        <text x="31" y="57">1</text>
        <text x="31" y="153">0.5</text>
        <text x="31" y="248">0</text>
      </g>
      <g text-anchor="middle">
        <text :x="x(radius / 2)" y="107" class="wall">Wall</text>
        <text :x="x(radius)" y="269" class="wall">{{ radius.toFixed(2) }}</text>
        <text x="44" y="269">0</text>
        <text x="432" y="269">1</text>
        <text x="238" y="301">Distance from the centre</text>
      </g>
    </svg>
    <label v-if="!props.print" class="controls" @pointerdown.stop @click.stop @touchstart.stop @touchmove.stop @touchend.stop>
      Wall radius
      <input v-model.number="slider" type="range" min="0.15" max="0.8" step="0.01"
             aria-label="Wall radius" @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()" @pointerup="$event.target.blur()" />
      <output class="wall">{{ radius.toFixed(2) }}</output>
    </label>
    <figcaption v-else>For a wall of radius {{ radius.toFixed(2) }}, the lift is constant on the wall and harmonic outside it.</figcaption>
  </figure>
</template>

<style scoped>
.radial {
  width: 100%;
  max-width: 456px;
  margin: 0 auto;
  color: var(--ink, #19263c);
  font: 18px/1.35 var(--text);
  font-variant-numeric: tabular-nums;
}
.radial svg { display: block; width: 100%; }
.radial text { fill: currentColor; }
.radial .heading { font-size: 20px; font-weight: 600; }
.radial .wall { color: var(--muted); font-weight: 600; }
.radial .lift { color: var(--rust); }
.radial circle.lift:last-of-type { color:var(--ink) }
.radial .controls {
  display: flex;
  align-items: center;
  gap: 15px;
  margin: 27px 14px 0;
  font-size: 19px;
  cursor: pointer;
}
.controls input {
  flex: 1;
  min-width: 0;
  height: 36px;
  margin: 0;
  accent-color: var(--rust, #a44124);
  cursor: ew-resize;
  touch-action: none;
}
.radial figcaption { margin: 21px 5px 0; text-align: center; }
</style>
