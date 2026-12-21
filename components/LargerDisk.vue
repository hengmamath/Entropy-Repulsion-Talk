<script setup>
import { boundary } from '../lib/lattice.js'
</script>
<template>
  <figure>
    <svg viewBox="0 0 390 376" role="img" aria-label="The translated domain around z lies inside the wall disk of radius M. The field domain has radius twice M.">
      <circle cx="195" cy="188" r="181" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.5"/>
      <circle cx="195" cy="188" r="90.5" fill="var(--sand)" stroke="var(--rust)" stroke-width="2.4"/>
      <circle cx="195" cy="188" r="50" fill="none" stroke="var(--rust)" stroke-width="2.3" stroke-dasharray="5 4"/>
      <!-- The V, W example uses 440 picture units per continuum unit.
           Here N occupies 19.8 units, so aN=40.5 exceeds (1+diam(W))N. -->
      <polygon transform="translate(245 188) scale(.045 -.045) translate(15 10)" :points="boundary" fill="#fdfcf8" stroke="var(--blue)" stroke-width="2" vector-effect="non-scaling-stroke"/>
      <circle cx="245" cy="188" r="3.4" fill="var(--ink)"/>
      <path d="M195 187V98M188 188h14m-14-90h14M195 238v40.5M189 238h12M189 278.5h12" stroke="var(--ink)" stroke-width="1.65" fill="none"/>
      <path d="M245 188L289 144H310M195 258L227 304H249" stroke="var(--ink)" stroke-width="1.4" fill="none"/>
      <text x="164" y="169" class="math">M</text>
      <text x="317" y="150" class="math">z</text>
      <text x="256" y="310" class="math">aN</text>
      <text x="165" y="58" class="math" style="fill:var(--blue)">2M</text>
    </svg>
    <figcaption>Average along the dashed circle.</figcaption>
  </figure>
</template>
<style scoped>
figcaption{text-align:center;margin-top:9px}
</style>
