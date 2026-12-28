<script setup>
import { boundary, layers, levels } from '../lib/lattice.js'
import { computed } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import katex from 'katex'
import { macros } from '../lib/macros.js'

// Step 0 shows the domain alone. Each click then takes the next value of N.
const props = defineProps({ step: { type: Number, required: true } })
const math = tex => katex.renderToString(tex, { macros: { ...macros } })
const active = useIsSlideActive()
const { $nav, $page, $renderContext } = useSlideContext()
const live = computed(() => active.value && ['slide', 'presenter'].includes($renderContext.value))
const stage = computed(() => Math.min(props.step, levels.length))
const show = step => $nav.value.go($page.value, step)
const advance = () => { if (live.value && stage.value < levels.length) show(stage.value + 1) }
</script>

<template>
  <figure class="lattice" :class="{ empty: !stage, advance: stage < levels.length }" @click.stop="advance">
    <svg viewBox="0 0 440 324" role="img" :aria-label="stage
      ? 'Lattice sites inside the fixed domain at spacing 1/' + levels[stage-1]
      : 'A bounded planar domain before adding the lattice.'">
      <g transform="translate(210 162) scale(1 -1)">
        <polygon :points="boundary" fill="#e3eff7" />
        <path v-for="(layer, i) in layers" :key="'g'+i" :d="layer.grid"
          stroke="var(--blue)" stroke-width=".85" :opacity="i < stage ? .16 : 0" />
        <polygon :points="boundary" stroke="var(--blue)" stroke-width="2.5" fill="none" />
        <path v-for="(layer, i) in layers" :key="'s'+i" :d="layer.sites"
          stroke="var(--rust)" stroke-linecap="round" :opacity="i < stage ? 1 : 0"
          :stroke-width="[10, 10, 7.5, 5][stage]" />
      </g>
    </svg>
    <figcaption>
      <span class="domain" v-html="math('\\sW')" />
      <span class="sites" :style="{visibility: stage ? 'visible' : 'hidden'}" v-html="math('N^{-1}W_N')" />
      <span class="scales" :style="{visibility: stage ? 'visible' : 'hidden'}" @click.stop @pointerdown.stop @touchstart.stop @keydown.esc="$event.target.blur()">
        <span v-html="math('N=')" />
        <button v-for="(n, i) in levels" :key="n" :aria-pressed="i+1 === stage"
          :disabled="!live" @click="show(i+1)">{{ n }}</button>
      </span>
    </figcaption>
  </figure>
</template>

<style scoped>
.lattice { margin:0; width:100%; }
.advance { cursor:pointer; }
.lattice > svg { display:block; width:100%; overflow:hidden; }
.lattice > svg path { fill:none; }
.lattice:not(.empty) > svg path { transition:opacity .55s, stroke-width .55s; }
figcaption, .scales, .domain, .sites { display:flex; align-items:center; }
figcaption { margin-top:20px; gap:20px; font-size:21px; }
.domain { color:var(--blue); }
.sites { color:var(--rust); }
.domain::before, .sites::before { content:''; margin-right:7px; border-radius:50%; }
.domain::before { width:17px; height:13px; background:#e3eff7; border:2px solid; }
.sites::before { width:9px; height:9px; background:currentColor; }
.scales { margin-left:auto; gap:5px; }
button { font:500 20px/32px var(--text); color:var(--muted); min-width:34px; cursor:pointer; }
button[aria-pressed=true] { color:var(--blue); font-weight:700; box-shadow:inset 0 -2px; }
button:enabled:hover { color:var(--rust); }
@media (prefers-reduced-motion:reduce) { .lattice:not(.empty) > svg path { transition:none; } }
</style>
