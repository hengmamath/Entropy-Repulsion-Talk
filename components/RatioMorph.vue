<script setup>
import { computed, ref, watchPostEffect } from 'vue'
import katex from 'katex'
import { useCue } from '../lib/cue.js'
import { smoothStep } from '../lib/koch.js'
import { macros } from '../lib/macros.js'

// The two asymptotic formulas turn into their own quotient. Each half of a
// formula starts exactly where it stood and moves to its place in a fraction.
const props = defineProps({ step: Number })
const { value, moving, playing, toggle, replay } =
  useCue('ratio', () => props.step, [0, 1], 4000, { linear: true })
const phase = (from, to) => smoothStep((value.value - from) / (to - from))
const tex = (s, displayMode = false) =>
  katex.renderToString(s, { displayMode, trust: true, strict: false, macros: { ...macros } })
const piece = (name, s) => `\\htmlClass{piece ${name}}{${s}}`
const common = '\\htmlClass{common}{G(0)\\log N}'
const formulas = {
  height: piece('height', '\\E[h_x^{\\Z^d}\\mid\\Omega_{D_N,+}]'),
  depth: piece('depth', '-\\E\\Big[\\min_{y\\in D_N} h_y^{\\Z^d}\\Big]'),
  heightRoot: piece('height-root', `\\sqrt{4${common}}`),
  depthRoot: piece('depth-root', `\\sqrt{2d\\,${common}}`),
  heightSim: piece('height-sim', '\\sim'),
  depthSim: piece('depth-sim', '\\sim'),
}
const row = name => tex(`${formulas[name]}\\mathrel{${formulas[name + 'Sim']}}${formulas[name + 'Root']}\\htmlClass{stop}{.}`, true)
const rows = [row('height'), row('depth')]
const part = Object.fromEntries(Object.entries(formulas).map(([k, s]) => [k, tex('\\displaystyle ' + s)]))
const result = tex('=\\sqrt{2/d}<1')

// KaTeX can put the space around a relation inside its piece. Measure the sign alone.
const ink = el => (/-sim$/.test(el.className) && el.querySelector('.mrel') || el).getBoundingClientRect()
const fontSize = el => parseFloat(getComputedStyle(el).fontSize)

const root = ref()
const vars = computed(() => ({
  '--gone': 1 - phase(0, .12),
  '--rule': phase(.34, .43),
  '--strike': phase(.52, .65),
  '--faded': 1 - .65 * phase(.6, .72),
}))
watchPostEffect(() => {
  const left = 1 - phase(.05, .37)
  if (!root.value || !props.step) return
  const zoom = root.value.getBoundingClientRect().width / root.value.offsetWidth
  for (const box of root.value.querySelectorAll('.quotient .part')) {
    box.style.transform = 'none'
    if (!left || !zoom) continue
    const target = box.querySelector('.piece')
    const source = root.value.querySelector('.rows .' + target.classList[target.classList.length - 1])
    const a = ink(source), b = ink(target), o = box.getBoundingClientRect()
    const scale = 1 + left * (fontSize(source) / fontSize(target) - 1)
    box.style.transformOrigin = `${(b.left - o.left) / zoom}px ${(b.top - o.top) / zoom}px`
    box.style.transform = `translate(${left * (a.left - b.left) / zoom}px,${left * (a.top - b.top) / zoom}px) scale(${scale})`
  }
})
</script>

<template>
  <div ref="root" class="morph below" :class="{ merged: step }" :style="vars" @click="step && ($event.stopPropagation(), toggle())">
    <div class="rows" :aria-hidden="!!step">
      <p><strong>Repulsion height at a bulk site</strong></p>
      <div class="equation compact" v-html="rows[0]" />
      <p><strong>Expected depth of the deepest valley</strong></p>
      <div class="equation compact" v-html="rows[1]" />
    </div>
    <div v-if="step" class="after">
      <p :style="{ opacity: phase(.2, .36) }"><strong>Ratio of the two heights</strong></p>
      <CueButtons v-if="moving" class="controls" :playing="playing" @toggle="toggle" @replay="replay" />
      <div class="quotient" role="img" aria-label="Repulsion height over depth of the deepest valley. The common factor cancels and leaves the square root of 2 over d, less than 1.">
        <span class="part top" v-html="part.height" /><span class="rule" /><span class="part bottom" v-html="part.depth" />
        <span class="axis sims"><span class="part" v-html="part.heightSim" /><span class="part" v-html="part.depthSim" /></span>
        <span class="part top second" v-html="part.heightRoot" /><span class="rule second" /><span class="part bottom second" v-html="part.depthRoot" />
        <span class="axis navy" :style="{ opacity: phase(.76, .85) }" v-html="result" />
      </div>
      <div class="question" :style="{ opacity: phase(.9, 1) }"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.morph {position:relative}
.merged .rows :deep(.piece) {visibility:hidden}
.merged .rows p,.merged .rows :deep(.stop) {opacity:var(--gone)}
.after {position:absolute;inset:0}
.controls {position:absolute;right:0;top:3px}
.quotient {display:grid;grid-template:auto auto auto / repeat(4,max-content);column-gap:8px;justify-items:center;font-size:26.5px;margin-top:13px;white-space:nowrap}
.part {display:block;line-height:1.25}
.top,.rule,.bottom {grid-column:1}
.top {grid-row:1;align-self:end}
.bottom {grid-row:3}
.second {grid-column:3}
.rule {grid-row:2;width:100%;height:2px;margin:5px 0;background:var(--ink);transform:scaleX(var(--rule))}
/* The sign and the limit sit on the line of the fraction bars. */
.axis {grid-row:2;grid-column:4;height:0;align-self:center;display:flex;align-items:center}
.sims {grid-column:2;display:grid;align-content:center}
.sims > * {grid-area:1/1}
.quotient :deep(.common) {position:relative;opacity:var(--faded)}
.quotient :deep(.common)::after {content:'';position:absolute;left:-2px;right:-2px;top:52%;height:2.4px;background:var(--rust);transform:rotate(-9deg) scaleX(var(--strike))}
.after .question {font-size:27px;margin-top:14px}
</style>
