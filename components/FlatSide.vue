<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { macros } from '../lib/macros.js'
import { boundary } from '../lib/lattice.js'
import { smoothStep } from '../lib/koch.js'
import { useCue } from '../lib/cue.js'
import { flat } from '../simulation/scales.js'
const props=defineProps({step:Number})
const tex=s=>katex.renderToString(s,{macros:{...macros}})

// Slide x along Gamma, then draw back to all of the inner boundary of Q_{M,R}.
const {value,playing,moving,toggle,replay,seek,u}=useCue('flat-side',()=>props.step,[0,1,2,2],5000,{linear:true})
const {M,R,reach,radius,rho,shape}=flat
const slide=computed(()=>{
  const p=value.value
  return p<.62?-40+80*smoothStep(p/.6):40-40*smoothStep((p-.64)/.32)
})
const zoom=computed(()=>smoothStep((value.value-1)/.6))
const near=computed(()=>1-smoothStep((value.value-1)/.18))
const wide=computed(()=>smoothStep((value.value-1.55)/.3))
const scale=computed(()=>2.2*(.39/2.2)**zoom.value)
const camera=computed(()=>170*(1/scale.value-1/.39)/(1/2.2-1/.39))
const px=(x,y)=>[214+(x-camera.value)*scale.value,165+y*scale.value]
const at=(x,y,dx=0,dy=0)=>{
  const [a,b]=px(x,y)
  return {left:(a+dx)/429*100+'%',top:b+dy+'px'}
}
</script>

<template>
  <figure class="flat-side">
    <div class="plot">
      <svg viewBox="0 0 429 330" role="img" aria-label="The convex wall region slides along the flat side of the larger wall Q M and stays inside it, while the outer domain may cross that side.">
        <g :transform="'translate('+px(0,0).join(' ')+') scale('+scale+')'" fill="none">
          <circle :r="2*M" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
          <rect :x="-M" :y="-M" :width="2*M" :height="2*M" :rx="M/2" fill="var(--sand)" stroke="var(--rust)" stroke-width="2.6" vector-effect="non-scaling-stroke"/>
          <rect :x="R-M" :y="R-M" :width="2*(M-R)" :height="2*(M-R)" :rx="M/2-R" stroke="var(--blue)" :stroke-width="1.6+1.2*wide" stroke-dasharray="7 5" vector-effect="non-scaling-stroke"/>
          <path :d="'M'+(M-R)+' '+(-reach)+'V'+reach" stroke="var(--rust)" stroke-width="5" vector-effect="non-scaling-stroke"/>
          <g v-for="(y,i) in [-40,40]" :key="i" :transform="'translate('+(M-R)+' '+y+')'" :opacity="value>(i?.6:.12)?.45*near:0">
            <circle :cx="rho-radius" :r="radius" stroke="var(--rust)" stroke-width="1.6" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
          </g>
          <g :transform="'translate('+(M-R)+' '+slide+')'">
            <polygon :points="boundary" :transform="'translate('+(rho-radius)+' 0) scale('+shape+' '+(-shape)+')'" fill="white" fill-opacity=".45" stroke="var(--blue)" stroke-width="2" vector-effect="non-scaling-stroke"/>
            <circle :cx="rho-radius" :r="radius" fill="#f3b684" stroke="var(--rust)" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
            <path :d="'M'+rho+' -34V34'" stroke="var(--ink)" stroke-width="1.7" stroke-dasharray="5 4" vector-effect="non-scaling-stroke" :opacity="near"/>
          </g>
        </g>
        <path v-if="near>0" :d="'M'+px(M-R,0)[0]+' 312v-10m0 5H'+px(M,0)[0]+'m0 -5v10'" fill="none" stroke="var(--ink)" stroke-width="1.5" :opacity="near"/>
        <circle :cx="px(M-R,slide)[0]" :cy="px(M-R,slide)[1]" :r="5.8-2.4*zoom" fill="var(--ink)" stroke="white" stroke-width="1.4"/>
      </svg>
      <template v-if="near>0">
        <span :style="[at(M-R,slide,-24,-15),{opacity:near}]" v-html="tex('z')"/>
        <span :style="[{left:px(M-R/2,0)[0]/429*100+'%',top:'270px'},{opacity:near}]" class="centred" v-html="tex('R')"/>
        <span :style="[{left:'5%',top:'12px'},{opacity:near}]" class="rust" v-html="tex('Q_M')"/>
        <span :style="[{left:'84%',top:'12px'},{opacity:near}]" class="navy" v-html="tex('D_{2M}')"/>
        <span :style="[at(M-R,-reach,-24,-6),{opacity:near}]" class="rust" v-html="tex('\\Gamma')"/>
      </template>
      <template v-if="wide>0">
        <span :style="[{left:'50%',top:'146px'},{opacity:wide}]" class="rust centred" v-html="tex('Q_M')"/>
        <span :style="[{left:'50%',top:'22px'},{opacity:wide}]" class="navy centred" v-html="tex('D_{2M}')"/>
        <span :style="[at(M,0,9,-15),{opacity:wide}]" class="rust" v-html="tex('\\Gamma')"/>
        <span :style="[at(0,M,0,8),{opacity:wide}]" class="navy centred" v-html="tex('\\partial_{\\mathrm{in}}Q_{M,R}')"/>
      </template>
    </div>
    <figcaption>{{step===2?'Two bounds on one contour':'Dashed: supporting line'}} · Schematic</figcaption>
    <div v-if="moving" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <input type="range" min="0" max="1" step=".002" :aria-label="step===2?'Draw back':'Slide along the flat side'" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
.plot {position:relative;}
.plot svg {overflow:hidden;}
.plot span {position:absolute;font-size:25px;line-height:1.2;white-space:nowrap;}
.plot .centred {transform:translateX(-50%);}
figcaption {text-align:center;margin-top:8px;}
.tools {margin:9px 15px 0;}
</style>
