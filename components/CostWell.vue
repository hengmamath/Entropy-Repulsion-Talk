<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { smoothStep } from '../lib/koch.js'
import { useCue } from '../lib/cue.js'
import { beta,kappa,capacity,cheapest,splitCost,bulkHeight } from '../simulation/scales.js'
const props=defineProps({step:Number,brief:Boolean})
const tex=s=>katex.renderToString(s)

// Try every split at t = m_N, N = 10^6. Then let t grow and follow the cheapest one.
const {value,playing,moving,toggle,replay,seek,u}=useCue('cost-well',()=>props.step,[1,2,2,2],5200,{from:0,linear:true})
const t=computed(()=>bulkHeight*(2000/bulkHeight)**smoothStep(value.value-1))
const best=computed(()=>cheapest(t.value))
const guess=computed(()=>kappa*Math.log(t.value))
const split=computed(()=>{
  const p=Math.min(1,value.value)
  return p<.66?1.4+7.2*smoothStep(p/.66):8.6+(best.value-8.6)*smoothStep((p-.66)/.3)
})

// Vertical unit t. The curves are exact at t = m_N. For larger t the common lift and
// the total move down together, so the cheapest split stays in view.
const X=s=>14+s*24.2, Y=c=>250-12*c
const first=cheapest(bulkHeight), level=capacity*(bulkHeight-first)**2/bulkHeight
const lift=s=>level+capacity*((t.value-s)**2 - (t.value-best.value)**2)/t.value
const rest=s=>Math.exp(beta*s)/t.value
const curve=f=>'M'+Array.from({length:165},(_,i)=>{
  const s=i/10
  return X(s).toFixed(1)+' '+Y(Math.min(40,f(s))).toFixed(1)
}).join('L')
// Splits that cost at most t more than the cheapest one.
const slack=computed(()=>[-1,1].map(dir=>{
  let a=0,b=4
  for(let i=0;i<40;i++){
    const d=(a+b)/2
    if(splitCost(t.value,best.value+dir*d)-splitCost(t.value,best.value)<t.value)a=d
    else b=d
  }
  return best.value+dir*a
}))
</script>

<template>
  <figure class="cost-well">
    <figcaption v-if="brief">Illustrative costs in units of <span v-html="tex('t')"/>{{step?' · Shifted down':''}}</figcaption>
    <figcaption v-else>Cost of the split, in units of <span v-html="tex('t')"/>{{step?' · Shifted down':''}}</figcaption>
    <div class="plot">
      <svg viewBox="0 0 429 288" role="img" aria-label="The cost of the common lift falls with s, the cost of the remainder rises exponentially, and their sum has one minimum near two root g log t.">
        <clipPath id="well"><rect x="0" y="0" width="429" height="250"/></clipPath>
        <rect :x="X(slack[0])" y="0" :width="X(slack[1])-X(slack[0])" height="250" fill="#e4eee9"/>
        <g clip-path="url(#well)" fill="none">
          <path :d="'M'+X(guess)+' 0V250'" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 5"/>
          <path :d="curve(lift)" stroke="var(--blue)" stroke-width="2.8"/>
          <path :d="curve(rest)" stroke="var(--rust)" stroke-width="2.8"/>
          <path :d="curve(s=>lift(s)+rest(s))" stroke="var(--ink)" stroke-width="4"/>
        </g>
        <path d="M8 250H424" stroke="var(--ink)" stroke-width="1.8"/>
        <circle :cx="X(split)" :cy="Y(lift(split)+rest(split))" r="7.5" fill="var(--teal)" stroke="white" stroke-width="2"/>
        <path :d="'M'+X(split)+' 244v12'" stroke="var(--teal)" stroke-width="3"/>
      </svg>
      <span class="guess" :style="{left:X(guess)/429*100+'%'}" v-html="tex('2\\sqrt g\\,\\log t')"/>
      <span class="axis" v-html="tex('s')"/>
    </div>
    <figcaption class="keys"><span class="total">Total</span><span class="lift">Common lift</span><span class="rest">Remainder</span></figcaption>
    <figcaption class="values">
      <span><span v-html="tex('t=')"/> {{t<100?t.toFixed(1):Math.round(t)}}</span>
      <span class="green">{{step||u===1?'Cheapest ':'Trying '}}<span v-html="tex('s=')"/> {{split.toFixed(1)}}</span>
    </figcaption>
    <div v-if="moving" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span>{{step?(brief?'Increase t':'Raise the wall'):'Move the split'}}</span>
      <input type="range" min="0" max="1" step=".002" :aria-label="step?'Raise the wall':'Move the split'" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
figcaption {text-align:center;}
.plot {position:relative;margin-top:4px;}
.plot span {position:absolute;font-size:23px;}
.guess {top:254px;transform:translateX(-50%);color:var(--muted);white-space:nowrap;}
.axis {right:4px;top:254px;}
.keys {display:flex;justify-content:center;gap:24px;margin-top:10px;}
.keys span {display:flex;align-items:center;gap:8px;}
.keys span::before {content:'';width:22px;height:4px;background:var(--ink);}
.keys .lift::before {background:var(--blue);height:3px;}
.keys .rest::before {background:var(--rust);height:3px;}
.cost-well .values {display:flex;justify-content:center;gap:36px;margin-top:8px;font:500 22px/1.35 var(--text);color:var(--ink);}
.cost-well .values .green {color:var(--teal);min-width:172px;text-align:left;}
.tools {margin:9px 9px 0 17px;}
</style>
