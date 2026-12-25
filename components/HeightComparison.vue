<script setup>
import { computed } from 'vue'
import { useCue } from '../lib/cue.js'

const props = defineProps({ tree: Boolean, step: Number })
const { value, moving, playing, toggle, replay, seek } = props.tree
  ? useCue('tree-gap', () => props.step, [0, 0, 1, 1], 2200)
  : useCue('dimensions', () => props.step, [0, 1], 8000, { linear: true })

// The expected depth of the deepest valley sets the scale until we zoom in on the tree.
const d = computed(() => 3 + Math.min(3, Math.floor(4 * value.value)))
const ratio = computed(() => Math.sqrt(2 / d.value))
const gap = computed(() => props.tree ? 148 * value.value : 216 * (1 - ratio.value))
const color = computed(() => gap.value > 0 ? 'var(--rust)' : 'var(--blue)')

// Highlight one path to a fixed leaf. Generations run downwards, independently
// of the Gaussian heights, which are not plotted on the tree.
const nodes = []
for (let level = 0; level <= 4; level++) {
  for (let i = 0; i < 2 ** level; i++) {
    nodes.push({
      x: 15 + 400 * (i + .5) / 2 ** level,
      y: 49 + 60 * level,
      parent: nodes[2 ** (level - 1) - 1 + Math.floor(i / 2)],
      path: i === (10 >> (4 - level)),
      leaf: level === 4,
    })
  }
}
</script>

<template>
  <figure>
    <template v-if="tree && !step">
      <svg viewBox="0 0 430 362" role="img" aria-label="A binary tree with the root pinned at zero. The wall constrains all leaves. A blue path leads to one fixed leaf x.">
        <text x="215" y="24" text-anchor="middle">Root pinned at zero</text>
        <rect x="12" y="270" width="406" height="38" rx="4" fill="var(--sand)" />
        <template v-for="(node,i) in nodes" :key="i">
          <line v-if="node.parent" :x1="node.parent.x" :y1="node.parent.y" :x2="node.x" :y2="node.y"
            :stroke="node.path ? 'var(--blue)' : '#9eb5c6'" :stroke-width="node.path ? 4 : 2" />
        </template>
        <circle v-for="(node,i) in nodes" :key="i" :cx="node.x" :cy="node.y"
          :r="node.path ? 8 : 5.5" stroke="var(--paper)" stroke-width="1.6"
          :fill="node.path ? 'var(--blue)' : node.leaf ? 'var(--rust)' : '#6587a0'" />
        <text x="260" y="266" class="math" style="fill:var(--blue)">x</text>
        <path d="M12 308H418" stroke="var(--rust)" stroke-width="3" />
        <text x="215" y="340" text-anchor="middle" style="fill:var(--rust)">Hard wall at all leaves</text>
      </svg>
      <figcaption>One path to a fixed leaf</figcaption>
    </template>
    <template v-else>
      <svg viewBox="0 0 430 324" role="img" @click.stop="toggle"
        :aria-label="tree ? (step === 1 ? 'The heights agree to first order.' : 'Magnified view of the logarithmic shortfall on the tree.') : 'In dimension ' + d + ' the limiting ratio is ' + ratio.toFixed(3)">
        <g transform="translate(18 55)">
          <rect width="394" :height="gap" fill="var(--sand)" />
          <text y="-15" class="book">Deepest valley</text>
          <text v-if="!tree" x="394" y="-15" text-anchor="end">100%</text>
          <path d="M0 0H394" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="8 5"/>
          <g v-if="gap>5" stroke="var(--rust)" stroke-width="2">
            <path :d="'M363 0h14m-7 0v' + gap + 'm-7 0h14'" />
          </g>
          <text v-if="tree && gap>80" x="197" :y="gap/2+7" text-anchor="middle"
            class="book" style="fill:var(--rust)">Second-order gap</text>
          <g :transform="'translate(0 ' + gap + ')'">
            <path d="M0 0H394" :stroke="color" stroke-width="3.4" />
            <text y="32" class="book" :style="{ fill: color }">Repulsion height</text>
            <text v-if="!tree" x="394" y="32" text-anchor="end" :style="{fill:color}">
              {{ (100 * ratio).toFixed(1) }}%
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
        <figcaption v-else-if="!step"><i>d</i> = 3</figcaption>
        <template v-else>
          <i>d</i>
          <button v-for="dim in [3,4,5,6]" :key="dim"
            :aria-pressed="dim===d" @click="seek((dim - 3) / 4)">{{ dim }}</button>
        </template>
        <CueButtons v-if="moving" :playing="playing" @toggle="toggle" @replay="replay" />
      </div>
    </template>
  </figure>
</template>

<style scoped>
figcaption {text-align:center}
.tools {justify-content:center;gap:18px;min-height:32px}
.tools i {font:italic 26px var(--book)}
.tools > button {width:29px;font-size:20px}
.tools > button[aria-pressed="true"] {font-weight:650}
</style>
