<script setup>
import katex from 'katex'
// Disk version of intro-annulus-figure. A square's circumradius is < R/2.
// The chord between consecutive centres exceeds the square's diagonal.
const boxes=Array.from({length:16},(_,j)=>({
  x:99*Math.cos(j*Math.PI/8),y:99*Math.sin(j*Math.PI/8),
}))
const scale=katex.renderToString('R\\asymp N\\textcolor{#a33f1c}{e^{-s/(2\\sqrt g)}}')
// The valleys at distance R just touch the wall.
const touch=katex.renderToString('-m_R=\\textcolor{#a33f1c}{-m_N+s}+O(1)')
</script>

<template>
  <figure class="annulus-boxes">
    <svg viewBox="0 0 430 334" role="img" aria-label="A disk with a strip at distance R from its boundary. Equal squares fill the strip, and one of them is highlighted.">
      <g transform="translate(215 167)">
        <circle r="162" fill="none" stroke="var(--ink)" stroke-width="2.2" />
        <circle r="99" fill="none" stroke="#dcecf6" stroke-width="42" />
        <circle v-for="r in [78,120]" :key="r" :r="r" stroke="#39729b" stroke-width="1.6" fill="none" />
        <g v-for="(p,i) in boxes.slice(1)" :key="i" class="enter" :style="{animationDelay:((i+1)*.046)+'s'}">
          <rect :x="p.x-13" :y="p.y-13" width="26" height="26" fill="#9fc4da" stroke="var(--blue)" stroke-width="1.5" />
        </g>
        <rect x="86" y="-13" width="26" height="26" fill="#d56732" stroke="#913517" stroke-width="2" />
        <path d="M-162 0H-120 M-162 -6V6 M-120 -6V6" fill="none" stroke="var(--ink)" stroke-width="1.9"/>
        <text x="-141" y="-10" text-anchor="middle" class="math">R</text>
        <text class="math" text-anchor="middle" y="7">V<tspan dy="6" style="font-size:18px">N</tspan></text>
      </g>
    </svg>
    <figcaption><div v-html="scale" /><div class="touch" v-html="touch" /></figcaption>
  </figure>
</template>

<style scoped>
.annulus-boxes .math {font-size:28px;}
figure.annulus-boxes figcaption {margin-top:12px;text-align:center;font-size:31px !important;color:var(--ink) !important;}
.annulus-boxes svg {width:92%;margin:0 auto;}
.touch {margin-top:4px;font-size:25px;}
</style>
