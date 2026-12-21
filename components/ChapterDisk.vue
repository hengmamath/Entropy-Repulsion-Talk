<script setup>
import { cover } from '../simulation/scales.js'

defineProps({ section: { type: String, required: true } })

// The strip shown at the R = N/8 stop later in Section II.
const strip = cover(3, false)
</script>

<template>
  <figure class="chapter-disk">
    <svg v-if="section === 'I'" class="disk" viewBox="-152 -152 304 304"
      role="img" aria-label="Equal vertical arrows show a shift of one unit at every site of the disk.">
      <ellipse cy="69" rx="142" ry="56" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.2"/>
      <path d="M-100 29.3V108.7 M-50 16.6V121.4 M0 13V125 M50 16.6V121.4 M100 29.3V108.7
        M-141 69H141 M-122 41H122 M-122 97H122" stroke="#9ebdce" stroke-width="1"/>
      <ellipse cy="-65" rx="142" ry="56" fill="#ffead5" stroke="var(--rust)" stroke-width="2.2"/>
      <g v-for="([x,y],i) in [[-100,69],[-50,97],[0,69],[50,97],[100,69]]" :key="i" :transform="'translate('+x+','+y+')'">
        <circle r="4.4" fill="var(--blue)" stroke="white" stroke-width="1"/>
        <path d="M0 -5 V-132 M-5 -123 L0 -132 L5 -123" fill="none" stroke="var(--rust)"
          stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text x="0" y="-82" text-anchor="middle" class="amount">+1</text>
    </svg>
    <svg v-else-if="section === 'II'" class="disk" viewBox="-152 -152 304 304"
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
    <figcaption v-if="section === 'I'">A unit shift on the disk</figcaption>
    <figcaption v-else-if="section === 'II'">Boxes just inside the rim</figcaption>
    <figcaption v-else>Two disks centred at <i>x</i></figcaption>
  </figure>
</template>

<style scoped>
.chapter-disk { margin: 0; text-align: center; }
.disk { display: block; width: 332px; height: 332px; margin: auto; position: relative; }
text { fill: var(--ink); font: italic 25px var(--book); }
.amount {fill:var(--rust);font-style:normal;font-size:25px}
figcaption { margin-top: 22px; font: 450 19px/1.35 var(--text); color: var(--muted); }
figcaption i { font: italic 23px/1 var(--book); }
</style>
