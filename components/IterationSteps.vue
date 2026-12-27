<script setup>
import {computed} from 'vue'
import { useIsSlideActive,useSlideContext } from '@slidev/client'
import { useCue } from '../lib/cue.js'
import { trajectory } from '../simulation/scales.js'
import katex from 'katex'
// With `run`, one click plays all the steps.
const props=defineProps({step:Number,run:Boolean})
const tex=s=>katex.renderToString(s)
const data=trajectory(64).map((t,i)=>({
  t:t.toFixed(2),
  radius:tex('2^{'+(64-i)+'}'),
  loss:tex(i===0?'0':(i>1?i:'')+'C'),
}))
const {value,playing,moving,toggle,replay,seek}=props.run
  ?useCue('iteration',()=>props.step,[0,4],5400,{linear:true})
  :useCue('iteration',()=>props.step,[0,1,2,3,4],1350)
const shown=computed(()=>props.run?Math.floor(value.value):props.step)
const active=useIsSlideActive()
const {$nav,$page}=useSlideContext()
function select(i){
  if(props.run) seek(i/4)
  else if(active.value) $nav.value.go($page.value,i)
}
const band=computed(()=>120/2**value.value)
</script>
<template>
  <figure>
    <div class="sequence">
      <svg viewBox="0 0 330 260" role="img" aria-label="Each step halves the radius. The previous wall becomes the field domain for the next comparison.">
        <g transform="translate(165 130)">
          <circle r="120" fill="#eff4f5" />
          <circle v-for="i in 5" :key="i" :r="120/2**(i-1)" fill="none" stroke="#8ba8b9" :opacity="i-1<=shown?1:.3" :stroke-dasharray="i-1<=shown?'none':'3 4'" stroke-width="1.4" />
          <circle :r="band" stroke="var(--blue)" fill="#c8e1ee" stroke-width="2.7"/>
          <circle :r="band/2" stroke="var(--rust)" fill="var(--sand)" :stroke-width="band<10?1.1:2.1"/>
          <circle r="1.6" fill="var(--ink)" />
        </g>
      </svg>
      <div class="steps">
        <div class="head"><span>Field radius</span><span>Target</span><span>Error added so far</span></div>
        <button v-for="(row,i) in data" :key="i" type="button" :class="{current:shown===i,waiting:shown<i}"
         :aria-label="'Show iteration '+i" :aria-current="shown===i?'step':undefined"
          @click.stop="select(i)" @pointerdown.stop @keydown.esc="$event.target.blur()">
          <span v-html="row.radius" />
          <span class="number">{{shown>=i?row.t:'·'}}</span>
          <span v-if="shown>=i" v-html="row.loss"/><span v-else>·</span>
        </button>
      </div>
    </div>
    <figcaption class="tools">
      <span class="key field">Field</span><span class="key wall">Wall</span>
      <CueButtons v-if="moving" :playing="playing" @toggle="toggle" @replay="replay"/>
      <span class="spacer"/>
      <span>Iteration of the bound, starting at <span v-html="tex(run?'m_N,\\ N=2^{64}':'t=m_{2^{64}}')"/></span>
    </figcaption>
  </figure>
</template>
<style scoped>
.sequence {display:grid;grid-template-columns:330px 1fr;align-items:center;gap:38px;}
.steps .head,.steps button {display:grid;width:100%;grid-template-columns:1fr .75fr 1.2fr;text-align:center;align-items:center;justify-items:center;}
.steps .head {font:500 19px/1.4 var(--text);color:var(--muted);border-bottom:1.4px solid var(--hair);height:38px;}
.steps button {color:var(--muted);font:400 23px/1 var(--book);height:45px;border-bottom:1px solid #d5dfe4;}
.steps button .number {font:500 22px/1 var(--text);}
.steps .current {background:#e4eff5;color:var(--blue);box-shadow:inset 3px 0 var(--blue);}
.steps .current .number {color:var(--rust);font-weight:650;}
.steps button:hover {color:var(--rust);}
.steps .waiting {color:#647684;}
.tools {margin:10px 10px 0 34px;height:34px;gap:18px;}
.key {display:flex;align-items:center;gap:7px;}
.key::before {content:'';width:15px;height:15px;background:#c8e1ee;border:2px solid var(--blue);border-radius:50%;}
.key.wall::before {background:var(--sand);border-color:var(--rust);}
</style>
