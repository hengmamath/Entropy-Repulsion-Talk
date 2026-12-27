<script setup>
import { computed } from 'vue'
const props=defineProps({step:Number})
// Disk version of intro-annulus-figure. A square's circumradius is < R/2.
// The chord between consecutive centres exceeds the square's diagonal.
const boxes=Array.from({length:16},(_,j)=>({
  x:99*Math.cos(j*Math.PI/8),y:99*Math.sin(j*Math.PI/8),
}))
const visible=computed(()=>props.step===0?[]:boxes.slice(1))
</script>

<template>
  <figure class="annulus-boxes">
    <svg viewBox="0 0 430 352" role="img" aria-label="A disk with the boundary strip at distances R to 2R. One square B sits inside it. The dashed square has twice its side length.">
      <g transform="translate(177 175)">
        <circle r="162" fill="none" stroke="var(--ink)" stroke-width="2.2" />
        <circle r="99" fill="none" stroke="#dcecf6" stroke-width="42" />
        <circle v-for="r in [78,120]" :key="r" :r="r" stroke="#39729b" stroke-width="1.6" fill="none" />
        <g v-for="(p,i) in visible" :key="i" class="enter" :style="{animationDelay:((i+1)*.046)+'s'}">
          <rect :x="p.x-13" :y="p.y-13" width="26" height="26" fill="#9fc4da" stroke="var(--blue)" stroke-width="1.5" />
        </g>
        <rect x="86" y="-13" width="26" height="26" fill="#d56732" stroke="#913517" stroke-width="2" />
        <g v-if="!step">
          <rect x="73" y="-26" width="52" height="52" fill="none" stroke="var(--rust)" stroke-dasharray="6 3" stroke-width="2.4" />
          <path d="M125 -26L171 -61H197" class="guide" />
          <text x="201" y="-53" class="math">B</text>
          <path d="M201 -75L210 -80L220 -75" class="hat" />
          <path d="M-162 0H-78 M-162 -6V6 M-120 -6V6 M-78 -6V6" fill="none" stroke="var(--ink)" stroke-width="1.9"/>
          <text v-for="x in [-141,-99]" :key="x" :x="x" y="-10" text-anchor="middle" class="math">R</text>
        </g>
        <path d="M112 0H197" class="guide" />
        <text x="201" y="8" class="math">B</text>
        <text class="math" text-anchor="middle" y="7">V<tspan dy="6" style="font-size:18px">N</tspan></text>
      </g>
    </svg>
    <figcaption>{{step?'The boxes need not be independent.':'The dashed box has twice the side length.'}}</figcaption>
  </figure>
</template>

<style scoped>
.annulus-boxes .guide,.annulus-boxes .hat {fill:none;stroke:var(--rust);stroke-width:1.8;}
.annulus-boxes .math {font-size:28px;}
.annulus-boxes figcaption {margin:10px 0 0;font-size:19px;}
</style>
