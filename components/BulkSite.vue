<script setup>
import { wallRadius } from '../lib/lattice.js'
defineProps({ bulk:Boolean })
const mesh=440/64
const x=-3*mesh,y=-2*mesh
const inner=wallRadius-5*mesh
const grid = Array.from({length:43*43},(_,i)=>'M'+(i%43-21)*mesh+' '+(Math.floor(i/43)-21)*mesh+'h0').join('')
</script>
<template>
  <figure>
    <svg viewBox="0 0 432 354" role="img" aria-label="A lattice site x in a disk. The dashed concentric disk leaves a fixed macroscopic margin from the edge of the wall.">
      <g transform="translate(208 184) scale(1.08 -1.08)">
        <rect x="-151.25" y="-151.25" width="302.5" height="302.5" stroke="var(--blue)" fill="#e3eff7" stroke-width="2" />
        <circle :r="wallRadius" fill="var(--sand)" stroke="var(--rust)" stroke-width="2.4" />
        <circle v-if="bulk" :r="inner" fill="#fdfcf8" stroke="var(--rust)" stroke-width="2" stroke-dasharray="5 4" />
        <path :d="grid" fill="none" stroke-linecap="round" stroke="#305a77" stroke-width="1.95" opacity=".24"/>
        <circle :cx="x" :cy="y" fill="var(--ink)" r="5.8" stroke="white" stroke-width="1.6" />
        <path v-if="bulk" :d="'M'+inner+' 4v-8m0 4H'+wallRadius+'m0 -4v8'" fill="none" stroke="var(--rust)" stroke-width="2"/>
      </g>
      <text x="158" y="184" class="math">x/N</text>
      <text v-if="bulk" x="281" y="174" class="math" style="fill:var(--rust)">δ</text>
      <text x="72" y="68" style="fill:var(--blue);font-size:24px">W</text>
      <text x="194" y="114" style="fill:var(--rust);font-size:24px">V</text>
    </svg>
    <figcaption v-if="bulk">The dashed circle bounds the bulk.</figcaption>
    <figcaption v-else>The dot marks one observation site.</figcaption>
  </figure>
</template>
<style scoped>
figcaption {text-align:center;margin-top:5px;}
text.math {paint-order:stroke;stroke:var(--paper);stroke-linejoin:round;stroke-width:3px}
</style>
