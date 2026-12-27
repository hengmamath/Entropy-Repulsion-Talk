<script setup>
import { computed } from 'vue'
import { useCue } from '../lib/cue.js'
import { smoothStep } from '../lib/koch.js'

const props = defineProps({ tree: Boolean, plane: Boolean, step: Number })
const { value, moving, playing, toggle, replay } = props.tree
  ? useCue('tree-gap', () => props.step, [0, 0, 1, 1], 2200)
  : props.plane ? useCue('plane-gap', () => props.step, [1, 0], 1600)
  : useCue('dimensions', () => props.step, [1, 1], 2200, { from: 0, linear: true })

// The expected depth of the deepest valley sets the scale until we zoom in on the tree.
// In the plane the line rises from the wall and meets the valley at 100%.
// The next slide holds that picture for a moment, then drops to dimension three.
const drop = computed(() => props.plane ? 0 : smoothStep((value.value - .35) / .65))
const d = computed(() => drop.value ? 3 : 2)
const ratio = computed(() => props.plane ? 1 - value.value : 1 - drop.value * (1 - Math.sqrt(2 / 3)))
const shown = computed(() => props.plane ? Math.min(1, 5 * ratio.value) : 1)
const gap = computed(() => props.tree ? 148 * value.value : 216 * (1 - ratio.value))
const color = computed(() => gap.value > 0 ? 'var(--rust)' : 'var(--blue)')
</script>

<template>
  <figure>
    <svg viewBox="0 0 430 324" role="img" @click.stop="toggle"
      :aria-label="tree ? (step === 1 ? 'The heights agree to first order.' : 'Magnified view of the logarithmic shortfall on the tree.') : plane && !step ? 'The expected depth of the deepest valley, above a hard wall at zero.' : 'In dimension ' + d + ' the limiting ratio is ' + ratio.toFixed(3)">
      <g transform="translate(18 55)">
        <rect v-if="!plane" width="394" :height="gap" fill="var(--sand)" />
        <text y="-15" class="book">Depth of the deepest valley</text>
        <text v-if="!tree" x="394" y="-15" text-anchor="end">100%</text>
        <path d="M0 0H394" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="8 5"/>
        <g v-if="!plane && gap>5" stroke="var(--rust)" stroke-width="2">
          <path :d="'M363 0h14m-7 0v' + gap + 'm-7 0h14'" />
        </g>
        <text v-if="tree && gap>80" x="197" :y="gap/2+7" text-anchor="middle"
          class="book" style="fill:var(--rust)">Second-order gap</text>
        <g :transform="'translate(0 ' + gap + ')'" :opacity="shown">
          <path d="M0 0H394" :stroke="color" stroke-width="3.4" />
          <text y="32" class="book" :style="{ fill: color }">Repulsion height</text>
          <text v-if="!tree" x="394" y="32" text-anchor="end" :style="{fill:color}">
            {{ (100 * ratio).toFixed(plane || !drop ? 0 : 1) }}%
          </text>
        </g>
        <g :opacity="tree ? Math.max(0, 1 - value * 4) : 1">
          <path d="M0 216H394" stroke="var(--rust)" stroke-width="3" />
          <text y="246" style="fill:var(--rust)">Hard wall at zero</text>
        </g>
      </g>
    </svg>
    <div class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchend.stop>
      <figcaption v-if="tree">{{ step === 1 ? 'First order' : 'Second order · magnified' }}</figcaption>
      <figcaption v-else><i>d</i> = {{ d }}</figcaption>
      <CueButtons v-if="moving" :playing="playing" @toggle="toggle" @replay="replay" />
    </div>
  </figure>
</template>

<style scoped>
figcaption {text-align:center}
.tools {justify-content:center;gap:18px;min-height:32px}
.tools i {font:italic 26px var(--book)}
</style>
