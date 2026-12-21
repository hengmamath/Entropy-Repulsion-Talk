<script setup>
import { computed } from 'vue'
import { rim, equilibrium, stride } from '../simulation/projection.js'
import { size } from '../simulation/triptych.js'
const props=defineProps({step:{type:Number,default:2}})
const {weights}=equilibrium()
const r=Math.max(...weights)
const dots=rim.map(k=>({
  x:154+7.4*(k%stride-size/2),
  y:151+7.4*(Math.floor(k/stride)-size/2),
  r:4.35*Math.sqrt(weights[k]/r),
}))
const show=computed(()=>props.step>=1)
</script>

<template>
  <div class="two-heights">
    <figure>
      <svg viewBox="0 0 344 302" role="img" aria-label="The blue probe is one point deep inside the disk. The rust probe measures a weighted average over its inner vertex boundary.">
        <circle cx="154" cy="151" r="128" fill="#fff0df" stroke="#d28a54" stroke-width="1.6"/>
        <path d="M130 131L202 68H332" fill="none" stroke="var(--blue)" stroke-width="2.2"/>
        <circle cx="130" cy="131" r="7.8" fill="var(--blue)" stroke="white" stroke-width="2"/>
        <text x="102" y="132" class="math" style="fill:var(--blue)">x</text>
        <g v-if="show" class="enter">
          <circle v-for="(d,i) in dots" :key="i" :cx="d.x" :cy="d.y" :r="d.r" fill="var(--rust)"/>
          <path d="M241 235H332" stroke="var(--rust)" stroke-width="2.2" fill="none"/>
        </g>
      </svg>
    </figure>
    <div class="readings">
      <section class="reading"><slot name="site"/></section>
      <section class="reading rim" :class="{faint:!show}"><slot name="rim"/></section>
    </div>
  </div>
</template>

<style scoped>
.two-heights {display:grid;grid-template-columns:337px 1fr;gap:10px;align-items:center;margin-top:9px;}
.readings {display:grid;grid-template-rows:142px 142px;gap:20px;}
.reading {display:flex; flex-direction:column;justify-content:center;}
.reading :deep(.katex-display) {margin:10px 0 0;}
.reading :deep(.katex-display > .katex) {text-align:left;}
.reading :deep(p) {font-size:27px;color:var(--blue);font-weight:600}
.rim :deep(p) {color:var(--rust);}
.reading :deep(.katex-display) {font-size:29px;}
.faint {visibility:hidden;}
</style>
