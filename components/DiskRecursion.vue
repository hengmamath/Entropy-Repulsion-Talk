<script setup>
import katex from 'katex'
defineProps({inner:Boolean})
const radii=['N','N/2','N/4'].map(r=>katex.renderToString(r))
</script>

<template>
  <figure class="disk-recursion" role="img" :aria-label="inner?'The new field occupies the old wall disk. The new wall covers half its radius.':'The wall disk has half the radius of the field disk.'">
    <svg viewBox="0 0 400 258" aria-hidden="true">
      <circle v-if="inner" cx="138" cy="129" r="120" fill="none" stroke="#8194a2" stroke-width="1.8" stroke-dasharray="6 6" />
      <circle cx="138" cy="129" :r="inner?60:120" fill="#eaf4f9" stroke="var(--blue)" stroke-width="3" />
      <circle cx="138" cy="129" :r="inner?30:60" fill="#ffd7b7" stroke="var(--rust)" stroke-width="2.5" />
      <circle cx="138" cy="129" r="4" fill="var(--ink)" />
      <text x="138" y="150" class="math" text-anchor="middle">x</text>
      <path :d="inner?'M186 93L250 54H282':'M234 57L250 54H282'" stroke="var(--blue)" stroke-width="1.6" fill="none" />
      <path :d="inner?'M162 147L250 202H282':'M186 165L250 202H282'" stroke="var(--rust)" stroke-width="1.6" fill="none" />
    </svg>
    <div class="field">Field<br>radius <span v-html="radii[inner?1:0]" /></div>
    <div class="wall">Wall<br>radius <span v-html="radii[inner?2:1]" /></div>
  </figure>
</template>

<style scoped>
figure.disk-recursion {position:relative;width:400px;}
.disk-recursion div {position:absolute;left:289px;font:600 23px/1.25 var(--book);white-space:nowrap;}
.field {top:37px;color:var(--blue);}
.wall {top:185px;color:var(--rust);}
</style>
