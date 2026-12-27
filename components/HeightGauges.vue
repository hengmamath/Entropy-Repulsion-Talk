<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { useCue } from '../lib/cue.js'
import { smoothStep } from '../lib/koch.js'
import { macros } from '../lib/macros.js'

// The dashed line is the depth of the deepest valley, as on pages 9 to 11.
// Page 13 starts from the gap on the tree and closes it in the bulk.
// Page 14 lets the height at the rim drop back to the level of the tree.
const props = defineProps({ full: Boolean, step: Number })
const { value, moving, playing, toggle, replay } = props.full
  ? useCue('rim-gap', () => props.step, [0, 0, 0, 1], 2600, { linear: true })
  : useCue('bulk-gap', () => props.step, [0, 0], 2600, { from: 1, linear: true })
const tex = s => katex.renderToString(s, { macros: { ...macros } })

const settled = computed(() => props.full ? smoothStep((value.value - .75) / .25) : 1)
const gauges = computed(() => {
  const tree = { name: 'Tree, every leaf', gap: 1, loss: tex('c_0\\log_2 n'), height: tex('m_{\\,n-\\log_2 n}') }
  const bulk = { name: 'Plane, in the bulk', gap: 0, height: tex('m_N') }
  if (!props.full) return [tree, { ...bulk, gap: smoothStep(value.value / .7), news: true }]
  return [
    { name: 'GFF, <i>d</i> ≥ 3', gap: 1.35, loss: 'a fixed fraction', height: tex('\\times\\sqrt{2/d}'), order: 'first order' },
    tree, bulk,
    { name: 'Plane, at the rim', gap: smoothStep((value.value - .2) / .55), fade: true, news: true,
      loss: tex('2\\sqrt g\\,\\log\\log N'), height: tex('m_{\\,N/\\log N}') },
  ]
})
</script>

<template>
  <figure class="gauges" :class="{ full }">
    <div class="ruler">Depth of the deepest valley</div>
    <div class="row" role="img" @click.stop="toggle" :aria-label="full
      ? 'Repulsion height below the depth of the deepest valley. In dimension three and higher there is a gap at first order. On the tree and at the rim of the plane there is the same gap at second order. In the bulk of the plane there is none.'
      : 'On the tree the repulsion height stays below the depth of the deepest valley. In the bulk of the plane the gap closes.'">
      <div v-for="g in gauges" :key="g.name" :class="{ even: !g.gap, news: g.news }" :style="{ '--gap': g.gap }">
        <div class="track">
          <div class="shade"><span v-if="g.loss" :style="{ opacity: g.fade ? settled : 1 }" v-html="g.loss" /></div>
          <div class="line" />
          <div class="height">
            <span v-if="!full">Repulsion height</span>
            <span v-else :style="{ opacity: g.fade ? settled : 1 }" v-html="g.height" />
          </div>
        </div>
        <div v-if="full" class="name" v-html="g.name" />
        <div v-else class="tag"><strong>{{ g.name.split(', ')[0] }}</strong>{{ g.name.split(', ')[1] }}</div>
        <div v-if="full" class="who" :style="{ opacity: g.fade ? settled : 1 }">
          {{ g.gap ? 'Compromise' : 'Entropy wins' }}<small>{{ g.order ?? 'second order, magnified' }}</small>
        </div>
      </div>
    </div>
    <div class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchend.stop>
      <figcaption v-if="!full">Second order · magnified</figcaption>
      <CueButtons v-if="moving" :playing="playing" @toggle="toggle" @replay="replay" />
    </div>
    <div v-if="full" class="answer" :style="{ opacity: settled }"><slot /></div>
  </figure>
</template>

<style scoped>
.gauges {--unit:112px;position:relative}
.gauges.full {--unit:88px}
.ruler,.name {font:400 24px/1.25 var(--book);white-space:nowrap}
.ruler {margin:4px 0 9px}
.row {display:grid;grid-template-columns:repeat(2,1fr);gap:20px;color:var(--rust)}
.full .row {grid-template-columns:repeat(4,1fr);gap:28px}
/* On page 13 the tree is only the reference, so it stays grey. */
.gauges:not(.full) .row {color:var(--muted);--sand:var(--hair)}
.even {color:var(--blue)}
.track {position:relative;height:calc(var(--unit) + 52px)}
.full .track {height:calc(1.35*var(--unit) + 50px)}
.track::after {content:'';position:absolute;inset:-1px 0 auto;border-top:2.5px dashed var(--blue)}
.shade {position:absolute;inset:0 0 auto;height:calc(var(--gap)*var(--unit));display:grid;place-items:center;overflow:hidden;background:color-mix(in srgb,var(--sand) 45%,var(--paper));font:400 24px/1.2 var(--book)}
.line {position:absolute;inset:calc(var(--gap)*var(--unit) - 1.7px) 0 auto;height:3.4px;background:currentColor}
.height {position:absolute;top:calc(var(--gap)*var(--unit) + 10px);font:400 24px/1.25 var(--book);white-space:nowrap}
.full .news .shade {background:var(--sand)}
.news .line {height:5.6px;margin-top:-1.1px}
.name {color:var(--ink)}
.full .news .name {justify-self:start;width:max-content;margin-left:-9px;padding:0 9px;border-radius:6px;background:var(--rust);color:var(--paper);transition:background .3s}
.full .news.even .name {background:var(--blue)}
/* Colour gives the answer: blue when the heights agree, rust when they differ.
   Strength marks what this page adds. */
.tag {padding:7px 0 9px;border-radius:8px;text-align:center;font:400 22px/1.2 var(--book);color:var(--ink);background:color-mix(in srgb,var(--sand) 45%,var(--paper));transition:background .3s,color .3s}
.even .tag {background:var(--blue);color:var(--paper)}
.tag strong {display:block;font-size:29px;font-weight:600;color:inherit}
.who {font:600 26px/1.3 var(--book)}
.who small {display:block;font:500 18px/1.35 var(--text);color:var(--muted)}
.answer {margin-top:20px;font-family:var(--book)}
.tools {justify-content:center;gap:18px;min-height:32px;margin-top:14px}
.full .tools {position:absolute;right:0;top:0;min-height:0;margin:0}
</style>
