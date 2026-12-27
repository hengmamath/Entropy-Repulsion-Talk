<script setup>
import { computed } from 'vue'
import { useCue } from '../lib/cue.js'
import { cover } from '../simulation/scales.js'
import katex from 'katex'
import { macros } from '../lib/macros.js'
const tex=s=>katex.renderToString(s,{macros:{...macros}})
const ratioText=tex('R=N/'),approxText=tex('R\\approx N/'),sText=tex('s=')
const countText=tex('\\lfloor4N/R\\rfloor')
const props=defineProps({step:Number,brief:Boolean})
const min=props.brief?3:2, max=props.brief?4:5
const {value,playing,toggle,replay,seek}=props.brief
  ? useCue('critical-boxes',()=>props.step,[min,min,max],4200,{linear:true})
  : useCue('layer',()=>props.step,[2,5,5],5050,{linear:true})
const now=computed(()=>cover(value.value,false))
const exact=computed(()=>Number.isInteger(now.value.ratio))
const ratioLabel=computed(()=>exact.value?now.value.ratio:now.value.ratio.toFixed(2))
const gap=computed(()=>now.value.gap.toFixed(2).replace('-','−'))
const colour=computed(()=>now.value.gap>1.02?'var(--rust)':now.value.gap<.98?'var(--blue)':'var(--teal)')
</script>

<template>
  <figure class="layer-view">
    <svg viewBox="0 0 429 318" role="img" aria-label="A boundary strip between distances R and twice R from the boundary. Narrower strips hold more boxes of smaller size.">
      <g transform="translate(214.5 159)">
        <circle r="150" fill="#eef4f7" stroke="var(--blue)" stroke-width="2.6" />
        <circle :r="150-1.5*now.r" :stroke-width="now.r" stroke="#fad1ad" fill="none" />
        <circle v-for="a in [1,2]" :key="a" :r="150-a*now.r" fill="none" stroke="#b95e2e" stroke-width="1.3"/>
        <rect v-for="([x,y,w],i) in now.centres" :key="i" :x="x-w/2" :y="y-w/2" :width="w" :height="w"
         :fill="i===0?'#a33f1c':'#43769a'" :stroke="i===0?'#782a0e':'#164b72'" :stroke-width="w>10?1:.6"/>
        <g v-if="step===0&&!brief">
          <path d="M105 0H174" fill="none" stroke="var(--rust)" stroke-width="1.8"/>
          <text x="179" y="7" class="math" style="fill:var(--rust)">B</text>
          <path :d="'M-6 -150h12m-12 '+now.r+'h12m-6 0v-'+now.r" fill="none" stroke="var(--ink)" stroke-width="1.5" />
          <text x="10" :y="-150+now.r/2+8" class="math">R</text>
        </g>
        <g v-if="brief">
          <path :d="'M0 -150H173M0 '+(now.r-150)+'H173M167 -150v'+now.r" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
          <text x="178" :y="-142+now.r/2" class="math">R</text>
        </g>
      </g>
    </svg>
    <div class="middle">
      <span class="ratio"><span v-html="exact?ratioText:approxText"></span>{{ratioLabel}}</span>
      <span class="howmany">{{now.boxes}} boxes</span>
    </div>
    <figcaption v-if="!brief&&step>0" class="values">
      <span><span v-html="sText"/> {{now.offset.toFixed(2)}}</span>
      <span :style="{color:colour}">Gap <b>{{gap}}</b></span>
    </figcaption>
    <figcaption v-else class="values first">{{brief?'Top view':'Schematic packing'}} · <span v-html="countText"/> boxes</figcaption>
    <div v-if="brief||step>0" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span>Shrink R</span>
      <input type="range" aria-label="Shrink the strip" :min="min" :max="max" step=".002" :value="value" @input="seek((+$event.target.value-min)/(max-min))" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
.layer-view {position:relative;}
.middle {position:absolute;left:0;right:0;top:159px;transform:translateY(-50%);text-align:center;font-size:25px;color:var(--blue);}
.middle .ratio {font-family:var(--book);}
.middle .howmany {display:block;font:600 21px/1.4 var(--text);color:var(--ink);margin-top:4px;}
.layer-view .values {display:flex;align-items:center;justify-content:center;gap:40px;margin-top:10px; font:500 22px/1.35 var(--text);}
.values.first {font-size:19px;gap:6px;}
.values b {font:600 23px var(--text);color:inherit;display:inline-block;min-width:64px;text-align:right}
.layer-view .tools {margin:14px 9px 0 17px;}
</style>
