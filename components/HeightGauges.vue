<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { useCue } from '../lib/cue.js'
import { smoothStep } from '../lib/koch.js'
import { macros } from '../lib/macros.js'
import { bulkHeight, iterate } from '../simulation/scales.js'

// The dashed line is the depth of the deepest valley, as on pages 9 to 11.
// Page 13 starts from the gap on the tree and closes it in the bulk.
// Page 15 lets the height near the boundary drop from the level of the bulk to that of the tree.
// With `lifts`, the gap in the bulk is closed by one lift after another, on smaller and smaller disks.
const props = defineProps({ full: Boolean, lifts: Boolean, step: Number })
const { value, moving, playing, toggle, replay } = props.full
  ? useCue('rim-gap', () => 0, [1], 2600, { from: 0, linear: true })
  : props.lifts
  ? useCue('bulk-lifts', () => props.step, [0, 1, 4], 3800, { linear: true })
  : useCue('bulk-gap', () => props.step, [0, 0], 2600, { from: 1, linear: true })
const tex = s => katex.renderToString(s, { macros: { ...macros } })

const settled = computed(() => props.full ? smoothStep((value.value - .75) / .25) : 1)
// Each lift turns a gap t into 2 sqrt(g) log t. The last block stands for all the later ones.
const s = iterate(bulkHeight)
const rests = [s, iterate(s), iterate(iterate(s)), iterate(iterate(iterate(s))), 0].map(t => t / s)
const lifted = k => rests[k] + (rests[k+1] - rests[k]) * smoothStep((value.value - k) / .65)
const blocks = computed(() => ['radius ' + tex('N/2'), 'radius ' + tex('N/4'), 'radius ' + tex('N/8'), '· · ·'].map((name, k) => ({
  bottom: rests[k], top: lifted(k), name,
  seen: smoothStep((value.value - k - .4) / .25),
})).filter((_, k) => value.value > k))
const gauges = computed(() => {
  const tree = { name: 'Tree, every leaf', gap: 1, tree: true, loss: tex('c_0\\log_2 n'), height: tex('m^{\\mathbb T}_{\\,n-\\log_2 n}') }
  const bulk = { name: 'Plane, in the bulk', gap: 0, height: tex('m_N') }
  if (props.lifts) return [tree, { ...bulk, gap: blocks.value.at(-1)?.top ?? 1, loss: value.value===0 ? tex('s') : value.value===1 ? tex('2\\sqrt g\\,\\log s') : '', blocks: blocks.value, news: true }]
  if (!props.full) return [tree, { ...bulk, gap: smoothStep(value.value / .7), news: true }]
  return [
    tree, bulk,
    { name: 'Plane, near the boundary', gap: smoothStep((value.value - .2) / .55), fade: true, news: true,
      loss: tex('2\\sqrt g\\,\\log\\log N'), height: tex('m_{\\,N/\\log N}') },
  ]
})
</script>

<template>
  <figure class="gauges" :class="{ full, lifts }">
    <div v-if="!full" class="ruler">Depth of the deepest valley</div>
    <div class="row" role="img" @click.stop="toggle" :aria-label="full
      ? 'Repulsion height below the depth of the deepest valley. On the tree there is a gap at second order. In the bulk of the plane there is none. Near the boundary in the plane there is the same gap as on the tree.'
      : lifts ? 'On the tree the gap above the common lift stays. In the bulk of the plane, further lifts on smaller and smaller disks close it.'
      : 'On the tree the repulsion height stays below the depth of the deepest valley. In the bulk of the plane the gap closes.'">
      <div v-for="g in gauges" :key="g.name" :class="{ even: !g.gap, news: g.news, tree: g.tree }" :style="{ '--gap': g.gap }">
        <div v-if="full" class="ruler">Depth of the deepest valley</div>
        <div class="track">
          <div class="shade"><span v-if="g.loss" :style="{ opacity: g.fade ? settled : 1 }" v-html="g.loss" /></div>
          <div v-for="(b, i) in g.blocks" :key="i" class="block" :style="{ '--top': b.top, '--bottom': b.bottom }"><span :style="{ opacity: b.seen }" v-html="b.name" /></div>
          <div class="line" />
          <div class="height">
            <span v-if="lifts">Common lift</span>
            <template v-else>Repulsion height <span v-if="full" :style="{ opacity: g.fade ? settled : 1 }" v-html="g.height" /></template>
          </div>
        </div>
        <div v-if="full" class="name" v-html="g.name" />
        <div v-else class="tag"><strong>{{ g.name.split(', ')[0] }}</strong>{{ g.name.split(', ')[1] }}</div>
        <div v-if="full" class="who" :style="{ opacity: g.fade ? settled : 1 }">
          {{ g.gap ? 'Compromise' : 'Entropy wins' }}
        </div>
      </div>
    </div>
    <div class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchend.stop>
      <figcaption v-if="!full && !lifts">Second order · magnified</figcaption>
      <CueButtons v-if="moving" :playing="playing" @toggle="toggle" @replay="replay" />
    </div>
    <div v-if="full" class="answer" :style="{ opacity: settled }"><slot /></div>
    <figcaption v-if="lifts" class="lift-note">Second order · bounded errors per step omitted</figcaption>
  </figure>
</template>

<style scoped>
.gauges {--unit:112px;position:relative}
.ruler,.name {font:400 24px/1.25 var(--book);white-space:nowrap}
.ruler {margin:4px 0 9px;color:var(--ink)}
.row {display:grid;grid-template-columns:repeat(2,1fr);gap:20px;color:var(--rust)}
.full {--unit:150px}
.full .row {grid-template-columns:repeat(3,1fr);gap:36px}
/* The tree is only the reference, so it stays grey. On page 13 the plane starts from it. */
.gauges:not(.full,.lifts) .row,.tree {color:var(--muted);--sand:var(--hair)}
.even {color:var(--blue)}
.track {position:relative;height:calc(var(--unit) + 52px)}
.track::after {content:'';position:absolute;inset:-1px 0 auto;border-top:2.5px dashed var(--blue)}
.shade {position:absolute;inset:0 0 auto;height:calc(var(--gap)*var(--unit));display:grid;place-items:center;overflow:hidden;background:color-mix(in srgb,var(--sand) 45%,var(--paper));font:400 24px/1.2 var(--book)}
/* The arrows measure the gap from the valley depth to the repulsion height. */
.shade > span {display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;padding:3px 0}
.shade > span::before,.shade > span::after {content:'';flex:1;width:10px;background:conic-gradient(from 155deg at 50% 0,currentColor 50deg,transparent 0) top/100% 10px no-repeat,linear-gradient(currentColor,currentColor) center/1.6px 100% no-repeat}
.shade > span::after {transform:rotate(180deg)}
.line {position:absolute;inset:calc(var(--gap)*var(--unit) - 1.7px) 0 auto;height:3.4px;background:currentColor}
.height {position:absolute;top:calc(var(--gap)*var(--unit) + 10px);font:400 24px/1.25 var(--book);white-space:nowrap}
.full .news .shade {background:var(--sand)}
.news .line,.full .row > :not(.tree) .line {height:5.6px;margin-top:-1.1px}
.name {color:var(--ink)}
.full .row > :not(.tree) .name {justify-self:start;width:max-content;margin-left:-9px;padding:0 9px;border-radius:6px;background:var(--rust);color:var(--paper);transition:background .3s}
.full .row > .even .name {background:var(--blue)}
/* Colour gives the answer: blue when the heights agree, rust when they differ.
   Strength marks what this page adds. */
.tag {padding:7px 0 9px;border-radius:8px;text-align:center;font:400 22px/1.2 var(--book);color:var(--ink);background:color-mix(in srgb,var(--sand) 45%,var(--paper));transition:background .3s,color .3s}
.even .tag {background:var(--blue);color:var(--paper)}
.tag strong {display:block;font-size:29px;font-weight:600;color:inherit}
.who {font:600 26px/1.3 var(--book)}
.answer {margin-top:20px;font-family:var(--book)}
.tools {justify-content:center;gap:18px;min-height:32px;margin-top:14px}
:is(.full,.lifts) .tools {position:absolute;right:0;top:0;min-height:0;margin:0}
.full .tools {top:auto;bottom:4px}
.lifts {--unit:196px}
.lifts .lift-note {margin-top:14px;text-align:center;font-size:17px}
.lifts .news {color:var(--blue)}
.lifts .news .shade {background:var(--sand);color:var(--rust)}
.lifts .height {top:calc(var(--unit) + 10px)}
.lifts .news .track::before {content:'';position:absolute;inset:calc(var(--unit) - 1.5px) 0 auto;border-top:3px solid var(--blue);z-index:1}
.block {position:absolute;inset:calc(var(--top)*var(--unit)) 0 auto;height:calc((var(--bottom) - var(--top))*var(--unit));display:grid;place-items:center;overflow:hidden;background:var(--pale);border-bottom:1.5px solid var(--blue);font:500 20px/1.2 var(--text);color:var(--blue)}
</style>
