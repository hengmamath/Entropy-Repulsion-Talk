<script setup>
import { computed } from 'vue'
import { useCue } from '../lib/cue.js'
import { smoothStep, snowflake } from '../lib/koch.js'
import { wallRadius } from '../lib/lattice.js'
const props=defineProps({ bulk:Boolean, step:{type:Number,default:0} })
const mesh=440/64
const x=-3*mesh,y=-2*mesh
const delta=5*mesh
const grid = Array.from({length:43*43},(_,i)=>'M'+(i%43-21)*mesh+' '+(Math.floor(i/43)-21)*mesh+'h0').join('')

// Only the theorem slide changes the wall. Leave the first 800 ms for the text.
const delay=800, duration=3000
const clock=props.bulk && useCue('bulk-boundary',()=>props.step,[0,1,1],delay+duration,{linear:true}).value
const progress=computed(()=>clock ? Math.max(0,((delay+duration)*clock.value-delay)/duration) : 0)
const shape=computed(()=>progress.value ? snowflake(progress.value,delta) : null)
const notch=computed(()=>shape.value?.wall[0][0] ?? wallRadius)
const labelY=computed(()=>114 - 24*smoothStep(progress.value/.4))
const points=ring=>ring.map(([a,b])=>a.toFixed(3)+','+b.toFixed(3)).join(' ')
const remark=computed(()=>smoothStep((progress.value-.26)/.38))
</script>
<template>
  <figure>
    <svg viewBox="0 0 432 354" role="img" :aria-label="shape
      ? 'A finite Koch snowflake illustrates a fractal boundary. The site stays in the bulk as the dashed contour follows the boundary at distance delta.'
      : bulk ? 'A lattice site in the bulk. The dashed circle is a distance delta from the edge of the wall.'
      : 'A lattice site in the disk carrying the wall.'">
      <g transform="translate(208 184) scale(1.08 -1.08)">
        <rect x="-151.25" y="-151.25" width="302.5" height="302.5" stroke="var(--blue)" fill="#e3eff7" stroke-width="2" />
        <g fill="var(--sand)" stroke="var(--rust)" stroke-linejoin="round">
          <polygon v-if="shape" :points="points(shape.wall)" :stroke-width="2.4 - .7*progress"/>
          <circle v-else :r="wallRadius" stroke-width="2.4"/>
          <g v-if="bulk" fill="var(--paper)" stroke-width="2" stroke-dasharray="5 4">
            <polygon v-if="shape" :points="points(shape.bulk)"/>
            <circle v-else :r="wallRadius-delta"/>
          </g>
        </g>
        <path :d="grid" fill="none" stroke-linecap="round" stroke="#305a77" stroke-width="1.95" opacity=".24"/>
        <circle :cx="x" :cy="y" fill="var(--ink)" r="5.8" stroke="white" stroke-width="1.6" />
        <path v-if="bulk" :d="'M'+(notch-delta)+' 4v-8m0 4h'+delta+'m0 -4v8'" fill="none" stroke="var(--rust)" stroke-width="2"/>
      </g>
      <text :x="bulk ? 168 : 158" y="184" class="math">x/N</text>
      <text v-if="bulk" :x="281+1.08*(notch-wallRadius)" y="174" class="math" style="fill:var(--rust)">δ</text>
      <text x="72" y="68" style="fill:var(--blue);font-size:24px">W</text>
      <text :x="bulk ? 200 : 194" :y="labelY" style="fill:var(--rust);font-size:24px">V</text>
    </svg>
    <figcaption v-if="bulk" class="bulk-caption">
      <span v-if="progress<.22" :style="{opacity:1-smoothStep(progress/.22)}">The dashed circle bounds the bulk.</span>
      <span v-if="remark>0" :style="{opacity:remark}">
        <strong class="mark">No boundary regularity is required.</strong><br>
        Both boundaries may even be <strong>fractal</strong>.
      </span>
    </figcaption>
    <figcaption v-else>The dot marks one observation site.</figcaption>
  </figure>
</template>
<style scoped>
figcaption {text-align:center;margin-top:5px;}
.bulk-caption {min-height:2.7em;line-height:1.35;padding-right:3.7%}
figcaption .mark {color:var(--ink);padding:2px 9px 3px;border-radius:5px;background:#fff1b3}
text.math {paint-order:stroke;stroke:var(--paper);stroke-linejoin:round;stroke-width:3px}
</style>
