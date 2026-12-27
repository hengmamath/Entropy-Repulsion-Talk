<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { smoothStep } from '../lib/koch.js'
import { useCue } from '../lib/cue.js'
import { beta,boxCost,gapAt,targetFor } from '../simulation/scales.js'
const props=defineProps({step:Number})
const tex=s=>katex.renderToString(s)

// Sweep the layers R = N/2^k from the bulk to the rim, then raise the target s.
const count=14, left=20, gapX=28.2, base=214
const {value,playing,toggle,replay,seek,u}=useCue('scale-costs',()=>props.step,[0,0,1,2,2],5600,{linear:true})
const critical=computed(()=>6+4*smoothStep(value.value-1))
const s=computed(()=>targetFor(critical.value))
const bars=computed(()=>Array.from({length:count},(_,i)=>{
  const gap=gapAt(i+1,s.value)
  const shown=smoothStep(1.6*(count*Math.min(1,value.value)-i))
  return {x:left+i*gapX,gap,h:118*shown*2**(i+1)*boxCost(gap)*Math.exp(-beta*s.value)}
}))
const marker=computed(()=>left+(critical.value-1)*gapX+10)
const arrived=computed(()=>smoothStep((count*value.value-critical.value)/1.5))
</script>

<template>
  <figure class="scale-costs">
    <figcaption>Cost of each layer, divided by <span v-html="tex('e^{\\beta s}')"/></figcaption>
    <div class="plot">
      <svg viewBox="0 0 429 262" role="img" aria-label="Total cost of each dyadic layer from the bulk to the boundary. The costs peak near the critical layer and fall off on both sides.">
        <rect v-for="(b,i) in bars" :key="i" :x="b.x" :y="base-b.h" width="20" :height="b.h" :fill="b.gap>=.995?'var(--rust)':'#43769a'"/>
        <path :d="'M8 '+base+'H424'" stroke="var(--ink)" stroke-width="1.8"/>
        <path :d="'M'+marker+' '+(base+6)+'l7 12h-14z'" fill="var(--ink)" :opacity="arrived"/>
        <text x="8" y="258">bulk</text>
        <text x="424" y="258" text-anchor="end">boundary</text>
      </svg>
      <span class="critical" :style="{left:marker/429*100+'%',opacity:arrived}" v-html="tex('L_\\star(s)')"/>
    </div>
    <figcaption class="keys"><span class="above">gap at least 1</span><span class="under">gap below 1</span></figcaption>
    <figcaption class="values">
      <span><span v-html="tex('s=')"/> {{s.toFixed(2)}}</span>
      <span><span v-html="tex('N/L_\\star=')"/> {{Math.round(2**critical)}}</span>
    </figcaption>
    <div class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span>{{step===3?'Raise the target':'Add the layers'}}</span>
      <input type="range" min="0" max="1" step=".002" :aria-label="step===3?'Raise the target':'Add the layers'" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
figcaption {text-align:center;}
.plot {position:relative;margin-top:4px;}
.critical {position:absolute;top:231px;transform:translateX(-50%);font-size:24px;color:var(--ink);}
.keys {display:flex;justify-content:center;gap:26px;margin-top:12px;}
.keys span {display:flex;align-items:center;gap:8px;}
.keys span::before {content:'';width:15px;height:15px;background:#43769a;}
.keys .above::before {background:var(--rust);}
.scale-costs .values {display:flex;justify-content:center;gap:40px;margin-top:8px;font:500 22px/1.35 var(--text);color:var(--ink);}
.tools {margin:9px 9px 0 17px;}
</style>
