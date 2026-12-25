<script setup>
import { boundary, layers, wallRadius } from '../lib/lattice.js'
import { useCue } from '../lib/cue.js'
import { rim, stride, equilibrium } from '../simulation/projection.js'
import { size } from '../simulation/triptych.js'
import { cover } from '../simulation/scales.js'

const props = defineProps({ section: { type: String, required: true } })
const model = props.section === 'I'
const animated = model || props.section === 'II'
const cue = animated && useCue('chapter', () => 0, [1], model ? 3900 : 3000, { from: 0, linear: true })
function fade(start, end) {
  const u = Math.max(0, Math.min(1, (cue.u.value-start)/(end-start)))
  return u*u*(3-2*u)
}

// The same sites and equilibrium weights as in the two-height comparison.
function rimDots() {
  const { weights } = equilibrium()
  const max = Math.max(...weights)
  return rim.map(k => ({
    x: 8.4*(k%stride-size/2), y: 8.4*(Math.floor(k/stride)-size/2),
    r: 5*Math.sqrt(weights[k]/max),
  }))
}
const dots = props.section === 'II' && rimDots()
const strip = props.section === 'III' && cover(3, false)
</script>

<template>
  <figure class="chapter-disk">
    <svg v-if="model" class="disk domain" viewBox="-176 -165 368 330"
      role="img" aria-label="The hard wall covers the orange disk V inside the blue domain W. The point x is inside the disk.">
      <polygon :points="boundary" transform="scale(1 -1)" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.5"/>
      <circle :r="wallRadius" fill="#ffe1c8" stroke="var(--rust)" stroke-width="2.5" :opacity="fade(.12,.42)"/>
      <g transform="scale(1 -1)" stroke="#305a77" stroke-width="3.6" stroke-linecap="round" :opacity=".39*fade(.40,.73)">
        <path v-for="(layer,i) in layers.slice(0,3)" :key="i" :d="layer.sites"/>
      </g>
      <text x="115" y="-6" class="region">W</text>
      <text x="-10" y="-44" class="region wall" :opacity="fade(.12,.42)">V</text>
      <g :opacity="fade(.72,1)">
        <circle cx="-27.5" cy="13.75" r="8" fill="var(--blue)" stroke="white" stroke-width="2"/>
        <text x="-15" y="21">x</text>
      </g>
    </svg>
    <svg v-else-if="section === 'II'" class="disk" viewBox="-152 -152 304 304"
      role="img" aria-label="A blue point in the bulk and the weighted sites along the rim of the same disk.">
      <circle r="145" fill="#fff0df" stroke="#d28a54" stroke-width="1.6"/>
      <g :opacity="fade(.10,.42)">
        <circle cx="-27" cy="-22" r="8" fill="var(--blue)" stroke="white" stroke-width="2"/>
        <text x="-54" y="-19">x</text>
      </g>
      <g :opacity="fade(.55,1)" fill="var(--rust)">
        <circle v-for="(dot,i) in dots" :key="i" :cx="dot.x" :cy="dot.y" :r="dot.r"/>
      </g>
    </svg>
    <svg v-else-if="section === 'III'" class="disk" viewBox="-152 -152 304 304"
      role="img" aria-label="Schematic disjoint boxes in a strip just inside the rim.">
      <circle r="150" fill="#eef4f7" stroke="var(--blue)" stroke-width="2.2"/>
      <circle :r="150-1.5*strip.r" :stroke-width="strip.r" fill="none" stroke="#fad1ad"/>
      <circle v-for="a in [1,2]" :key="a" :r="150-a*strip.r" fill="none" stroke="#b95e2e" stroke-width="1.2"/>
      <rect v-for="([cx,cy,w],i) in strip.centres" :key="i" :x="cx-w/2" :y="cy-w/2"
        :width="w" :height="w" stroke="#164b72" fill="#43769a" stroke-width=".9"/>
    </svg>
    <svg v-else class="disk" viewBox="-152 -152 304 304" role="img"
      aria-label="Concentric comparison disks about one bulk site. The wall radius is half the field radius.">
      <circle r="150" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.2"/>
      <circle r="75" fill="#ffe1c8" stroke="var(--rust)" stroke-width="2.2"/>
      <circle r="6.3" fill="var(--ink)" stroke="white" stroke-width="2"/>
      <text x="-23" y="-5">x</text>
    </svg>
    <figcaption v-if="model" :style="{ opacity: fade(.12,.42) }">The wall covers the orange disk</figcaption>
    <figcaption v-else-if="section === 'II'" :style="{ opacity: fade(.55,1) }">A bulk site and the rim</figcaption>
    <figcaption v-else-if="section === 'III'">Boxes just inside the rim</figcaption>
    <figcaption v-else>Two disks centred at <i>x</i></figcaption>
  </figure>
</template>

<style scoped>
.chapter-disk { margin: 0; text-align: center; }
.disk { display: block; width: 332px; height: 332px; margin: auto; position: relative; }
text { fill: var(--ink); font: italic 25px var(--book); }
.domain { width: 100%; }
.domain text { fill:var(--blue); paint-order:stroke; stroke:#ffe1c8; stroke-width:6px; stroke-linejoin:round; }
.domain .region { font: 500 25px var(--text); stroke:#e3eff7; }
.domain .wall { fill:var(--rust); stroke:#ffe1c8; }
figcaption { margin-top: 22px; font: 450 19px/1.35 var(--text); color: var(--muted); }
figcaption i { font: italic 23px/1 var(--book); }
</style>
