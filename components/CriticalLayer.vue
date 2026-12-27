<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { macros } from '../lib/macros.js'
import { smoothStep } from '../lib/koch.js'
import { useCue } from '../lib/cue.js'
import { layerWidth,bulkHeight,freeProfile } from '../simulation/scales.js'
const props=defineProps({step:Number,balanced:Boolean})
const tex=s=>katex.renderToString(s,{macros:{...macros}})

// V_N from its centre (left) to its boundary (right), N = 10^6. The lift stops at m_N - s.
// At distance R from the boundary the valleys below it are m_R deep, so they touch the wall
// where m_R = m_N - s. The moving number is log(N/R), and s follows from it.
// The overhead view continues from R=N/8 to N/16. The balance slide shows N/log N.
const {value,u,playing,toggle,replay,seek}=props.balanced
  ? useCue('critical-balance',()=>props.step,[Math.log(8),Math.log(8),-Math.log(layerWidth)],3600)
  : useCue('critical-layer',()=>props.step,[1.72,Math.log(8),Math.log(8)],3600,{from:0})
const clip=props.balanced?'balance':'critical'
const depth=r=>freeProfile(1-r)
const R=computed(()=>Math.exp(-value.value))
const lift=computed(()=>depth(R.value))

// The scale of distances is a square root, so that the boxes near the boundary stay visible.
const wall=250, unit=10.8, end=405
const X=r=>end-400*Math.sqrt(r), Y=a=>wall-unit*a
const top=computed(()=>Y(lift.value))
const shown=computed(()=>props.balanced?1:props.step===1?smoothStep(u.value/.25):0)
const settled=computed(()=>props.balanced?smoothStep((u.value-.75)/.25):0)

// Both curves are drawn from the lift downwards. One valley in each dyadic box, m_R deep.
const tips=Array.from({length:11},(_,k)=>.48/2**k)
const path=(n,f)=>'M'+Array.from({length:n+1},(_,i)=>{
  const x=5+400*i/n, r=Math.max(1e-6,((end-x)/400)**2)
  return x.toFixed(1)+' '+(unit*f(r)).toFixed(1)
}).join('L')
const floor=path(400,depth)
const field=path(1000,r=>{
  const valley=tips.reduce((a,c)=>a+Math.exp(-(((Math.sqrt(r/c)-1)/.075)**2)),0)
  const l=Math.log2(1/r)
  const rough=[1.3,2.9,6.1,12.7].reduce((a,f,i)=>a+(.5-.07*i)*Math.sin(2*Math.PI*f*l+2.1*i),0)
  return depth(r)*valley+rough*Math.max(0,1-valley)*Math.min(1,Math.sqrt(r)/.15)
})
const at=(x,y)=>({left:x/429*100+'%',top:y+'px'})
</script>

<template>
  <figure class="critical-layer">
    <div class="plot">
      <svg viewBox="0 0 429 338" role="img" aria-label="A section of the wall region from its centre to its boundary. The field is lifted to m N minus s. Its valleys get shallower towards the boundary and touch the wall at distance R from it.">
        <clipPath :id="clip+'-above'"><rect x="0" y="0" width="429" :height="wall"/></clipPath>
        <clipPath :id="clip+'-below'"><rect x="0" :y="wall" width="429" height="88"/></clipPath>
        <rect :x="X(2*R)" :y="top" :width="X(R)-X(2*R)" :height="wall-top" fill="var(--sand)" :opacity=".7*shown"/>
        <path :d="'M5 '+Y(bulkHeight)+'H'+end" stroke="var(--blue)" stroke-width="2.4" stroke-dasharray="7 6"/>
        <path :d="'M5 '+top+'H'+end" stroke="var(--blue)" stroke-width="3"/>
        <g :clip-path="'url(#'+clip+'-above)'"><path :d="field" :transform="'translate(0 '+top+')'" fill="none" stroke="#5f7485" stroke-width="1.6"/></g>
        <path :d="'M5 '+wall+'H'+end" stroke="var(--rust)" stroke-width="5.5"/>
        <g :clip-path="'url(#'+clip+'-below)'"><path :d="field+'V-400H5Z'" :transform="'translate(0 '+top+')'" fill="var(--rust)"/></g>
        <path :d="floor" :transform="'translate(0 '+top+')'" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="6 5" :opacity="shown"/>
        <path :d="'M'+end+' '+Y(bulkHeight)+'V306'" stroke="var(--rust)" stroke-width="1.3"/>
        <path :d="'M14 '+(wall-4)+'V'+(top+3)+'m-5 8l5 -8l5 8'" fill="none" stroke="var(--blue)" stroke-width="1.8"/>
        <path :d="'M9 '+(Y(bulkHeight)+3)+'h10m-5 0V'+(top-3)" fill="none" stroke="var(--rust)" stroke-width="1.8"/>
        <g :opacity="shown">
          <path :d="'M'+X(R)+' '+(wall+14)+'v9m0 -4.5H'+end+'m0 -4.5v9'" fill="none" stroke="var(--ink)" stroke-width="1.5"/>
          <circle :cx="X(R)" :cy="wall" r="6.5" fill="var(--ink)" stroke="white" stroke-width="2"/>
        </g>
        <text x="5" y="334">centre</text>
        <text x="205" y="334" text-anchor="middle">schematic</text>
        <text x="424" y="334" text-anchor="end">boundary</text>
        <text x="5" :y="wall+23" style="fill:var(--rust)">hard wall</text>
      </svg>
      <span :style="at(30,Y(bulkHeight)-33)" class="navy" v-html="tex('m_N')"/>
      <span :style="[at(30,(Y(bulkHeight)+top)/2-18),{opacity:smoothStep((Y(lift)-Y(bulkHeight)-18)/10)}]" class="rust" v-html="tex('s')"/>
      <span :style="at(58,(top+wall)/2-15)" class="navy" v-html="tex('m_N-s')"/>
      <span :style="[at(352,(Y(bulkHeight)+top)/2-19),{opacity:settled}]" class="rust" v-html="tex('m_{N/\\log N}')"/>
      <span :style="[at((X(R)+end)/2,wall+22),{opacity:shown*(1-settled)}]" v-html="tex('R')"/>
      <span :style="[at((X(R)+end)/2,wall+22),{opacity:settled}]" v-html="tex('N/\\log N')"/>
    </div>
    <div class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span>Vary <span v-html="tex('s')"/></span>
      <input type="range" min="0" max="1" step=".002" aria-label="Change the lift" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
.plot {position:relative;}
.plot > span {position:absolute;transform:translateX(-50%);white-space:nowrap;font-size:24px;line-height:1.25;}
.tools {margin:9px 9px 0 5px;}
</style>

<style>
/* In the text, the critical layer has the colour of its band. */
.is-inquiry strong.layer {padding:0 .15em;border-radius:.15em;background:var(--sand);}
</style>
