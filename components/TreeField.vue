<script setup>
import { computed } from 'vue'
import engine from '../simulation/engine.js'
import { useCue } from '../lib/cue.js'
import { smoothStep } from '../lib/koch.js'
import { fixed } from '../simulation/projection.js'

// The tree turns on its side and folds onto height zero. Then every edge adds
// its own N(0,1) step, one generation at a time, and moves the whole subtree
// below it. The sample was picked for legibility, with its lowest leaf near -m_5.
const props = defineProps({ step: Number })
const { value, moving, playing, toggle, replay } =
  useCue('tree-field', () => props.step, [0, 1, 1], 5200, { linear: true })
const phase = (from, to) => smoothStep((value.value - from) / (to - from))

const depth = 5, leafX = 40, zero = 170, unit = 36
const rng = new engine.RNG('tree|7539')
const nodes = [{ level: 0, u: 0, up: [] }]
for (let i = 1; i < 2 ** (depth + 1) - 1; i++) {
  const parent = nodes[(i - 1) >> 1]
  const level = parent.level + 1
  const u = (i - 2 ** level + 1.5) / 2 ** level - .5
  nodes.push({ parent, level, u, step: rng.g(), up: [] })
}
for (const node of nodes) for (let k = node; k.parent; k = k.parent) node.up.unshift(k)
const height = node => node.up.reduce((h, k) => h + k.step, 0)
const path = new Set([nodes[leafX], ...nodes[leafX].up, nodes[0]])
const leaves = nodes.filter(node => node.level === depth)
const lowest = leaves.reduce((a, b) => height(a) < height(b) ? a : b)

const grown = computed(() => Array.from({ length: depth + 1 }, (_, k) => k ? phase(.2 + .13 * k, .32 + .13 * k) : 1))
const points = computed(() => {
  const turn = phase(0, .16), fold = 1 - phase(.17, .29)
  const angle = -Math.PI / 2 * turn, c = Math.cos(angle), s = Math.sin(angle)
  const mix = (a, b) => a + (b - a) * turn
  const shrink = 1 - .3 * Math.sin(Math.PI * turn) // the corners stay inside the frame
  return nodes.map(node => {
    const a = shrink * node.u * mix(400, 310), b = shrink * (node.level - depth / 2) * mix(46, 64)
    const h = node.up.reduce((sum, k) => sum + grown.value[k.level] * k.step, 0)
    // Before the turn the vertical direction is the generation, not a height.
    return [mix(215, 186) + c * a * (turn < 1 ? 1 : fold) - s * b, mix(160, zero) + (s * a + c * b) * (turn < 1 ? 1 : fold) - unit * h]
  })
})
const edges = nodes.slice(1).map((node, i) => ({ node, i: i + 1, p: i >> 1, blue: path.has(node) })).sort((a, b) => a.blue - b.blue)
const order = nodes.map((node, i) => i).sort((a, b) => path.has(nodes[a]) - path.has(nodes[b]))
const at = node => points.value[nodes.indexOf(node)]
const radius = node => (path.has(node) ? 6.5 : 4.6) - 1.3 * phase(0, .16)
function fill(node) {
  if (props.step >= 2 && node.level === depth && height(node) < 0) return 'var(--rust)'
  if (path.has(node)) return 'var(--blue)'
  return '#6587a0'
}
// The running sum along the blue path, one term for each generation shown.
const terms = computed(() => nodes[leafX].up.filter(k => value.value >= .26 + .13 * k.level)
  .map((k, i) => (k.step < 0 ? ' − ' : i ? ' + ' : '') + fixed(Math.abs(k.step))).join(''))
</script>

<template>
  <figure>
    <svg viewBox="0 0 430 340" role="img" @click.stop="toggle"
      :aria-label="step ? 'Branching random walk of depth five. Height is vertical, generation runs to the right. A blue path leads to the leaf x.' : 'A rooted binary tree with the root at the top. A blue path leads to one leaf x.'">
      <g :opacity="phase(.2, .3)">
        <path :d="`M26 ${zero}H356`" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="5 5" />
        <text x="6" :y="zero + 7" class="book">0</text>
        <text x="20" y="334">Generation →</text>
      </g>
      <g v-if="step >= 2" class="enter">
        <path :d="`M326 ${zero}H366`" stroke="var(--rust)" stroke-width="5" />
        <text x="374" :y="zero + 6" style="fill:var(--rust)">Wall</text>
      </g>
      <path v-for="e in edges" :key="e.i" :d="`M${points[e.p]}L${points[e.i]}`"
        :stroke="e.blue ? 'var(--blue)' : '#9eb5c6'" :stroke-width="e.blue ? 3.6 : 1.7" />
      <circle v-for="i in order" :key="i" :cx="points[i][0]" :cy="points[i][1]" :r="radius(nodes[i])"
        :fill="fill(nodes[i])" stroke="var(--paper)" stroke-width="1.3" />
      <g :opacity="1 - phase(0, .1)">
        <text x="215" y="26" text-anchor="middle">Root pinned at zero</text>
        <text x="215" y="312" text-anchor="middle">Leaves <tspan class="bb">L</tspan><tspan class="sub" dy="4">n</tspan></text>
        <text :x="at(nodes[leafX])[0]" :y="at(nodes[leafX])[1] + 24" text-anchor="middle" class="math" style="fill:var(--blue)">x</text>
      </g>
      <text :opacity="phase(.93, 1)" x="358" :y="at(nodes[leafX])[1] + 7" class="math" style="fill:var(--blue)">h<tspan dy="6" class="small">x</tspan></text>
      <g v-if="step >= 2" class="enter">
        <circle :cx="at(lowest)[0]" :cy="at(lowest)[1]" r="9.5" fill="none" stroke="var(--ink)" stroke-width="2" />
        <text x="332" :y="at(lowest)[1] + 7" text-anchor="end" class="book">Deepest valley</text>
        <text x="361" :y="at(lowest)[1] + 6" style="fill:var(--ink)">{{ fixed(height(lowest)) }}</text>
      </g>
    </svg>
    <div class="tools" :class="{ stacked: step === 1 }" @click.stop @pointerdown.stop @touchstart.stop @touchend.stop>
      <figcaption v-if="!step">Binary tree <span class="bb">T</span><sub class="sub">n</sub> of depth <i class="sub">n</i></figcaption>
      <figcaption v-else-if="step === 1" class="sum"><i>h<sub>x</sub></i> = {{ terms || 0 }}<template v-if="value === 1"> = <b>{{ fixed(height(nodes[leafX])) }}</b></template></figcaption>
      <figcaption v-else>One sample, <i>n</i> = {{ depth }}</figcaption>
      <CueButtons v-if="moving" :playing="playing" @toggle="toggle" @replay="replay" />
    </div>
  </figure>
</template>

<style scoped>
.bb {font-family:KaTeX_AMS}
.sub {font-family:KaTeX_Math;font-style:italic}
tspan.sub,sub {font-size:.75em}
tspan.small {font-size:17px}
.stacked {flex-direction:column;gap:3px}
.tools {justify-content:center;gap:12px;min-height:32px;margin-top:6px}
.sum {white-space:nowrap;color:var(--blue) !important}
.sum i {font:italic 21px var(--book)}
</style>
