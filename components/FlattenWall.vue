<script setup>
import {computed} from 'vue'
import {useCue} from '../lib/cue.js'
import katex from 'katex'
const props=defineProps({step:Number,brief:Boolean})
const {value,playing,replay,toggle,seek,u}=useCue('comparison-wall',()=>props.step,props.brief?[0,1,1]:[0,0,0,1],3150,{linear:true})
// A chord at y = -1/4 in the unit disk. The harmonic polynomial
// (y + x^2 - y^2)/2 has absolute maximum 1 at (0,-1) and zero average
// on each concentric circle. At x = sqrt(15) r / 4 on this chord
// the value is (15 r^2 - 5)/32, so both signs occur.
// The dashed reference removes the common component alone.
const baseline=katex.renderToString(props.brief?'-m_N+s':'-m_{2^n}+t-\\mathcal Z_n')
const norm=katex.renderToString('\\|\\varphi^\\perp\\|_{D_{2^{n-2}}}')
const path=v=>Array.from({length:151},(_,j)=>{
  const r=j/75-1
  const z=(1-v)*(15*r*r-5)/32+v
  return (j?'L':'M')+(108+2*j)+' '+(102+150*z)
}).join('')
const upper=path(0)
const line=computed(()=>path(value.value))
</script>
<template>
  <figure class="flatten" :class="{brief}">
    <figcaption>Effective wall along a chord</figcaption>
    <div class="section-plot">
    <span class="baseline" v-html="baseline"/>
    <span v-if="brief" class="error">Max.<br>harmonic<br>error</span>
    <span v-else class="norm" v-html="norm"/>
    <svg viewBox="0 0 420 316" role="img" aria-label="A lower flat wall replaces a nonconstant wall. The comparison never raises a point.">
      <path :d="upper+'L408 252L108 252Z'" fill="#f8deca" :opacity=".18+.55*value"/>
      <path d="M100 102H412" stroke="#627d91" stroke-dasharray="5 4" stroke-width="1.8"/>
      <path d="M338 46H368V99" fill="none" stroke="#627d91" stroke-width="1.6"/>
      <path d="M108 252H408" stroke="#a33f1c" stroke-dasharray="5 4" stroke-width="1.8"/>
      <path :d="upper" fill="none" stroke="var(--blue)" stroke-width="3.4"/>
      <path :d="line" fill="none" stroke="var(--rust)" stroke-width="4" :opacity="Math.min(1,12*value)"/>
      <path d="M134 124V67H113" stroke="var(--blue)" fill="none" stroke-width="1.8"/>
      <text x="7" y="72" style="fill:var(--blue)">Variable</text>
      <path d="M121 252V283H147" stroke="var(--rust)" fill="none" stroke-width="1.8"/>
      <text x="157" y="289" style="fill:var(--rust)">Lower, constant wall</text>
      <path :d="brief?'M110 102H100V252H110':'M100 102H90V252H100'" fill="none" stroke="var(--ink)" stroke-width="1.7"/>
    </svg>
    </div>
    <div class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span>Illustration</span>
      <input type="range" step=".002" min="0" max="1" aria-label="Lower the wall" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()" />
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay" />
    </div>
  </figure>
</template>
<style scoped>
.flatten {padding-top:20px}
.section-plot {position:relative;}
.section-plot span {position:absolute;font-size:24px;white-space:nowrap;}
.baseline {color:var(--muted);top:31px;left:184px;}
.section-plot .norm {left:-7px;top:161px;font-size:23px;}
.flatten.brief {padding-top:12px;}
.brief .baseline {left:78%;top:14.6%;transform:translate(-100%,-50%);font-size:26px;}
.section-plot .error {left:0;top:56%;transform:translateY(-50%);width:22%;text-align:center;font:500 18px/1.25 var(--text);color:var(--ink);}
.brief svg text {font-weight:550;}
.flatten figcaption {text-align:center;font:600 25px/1.35 var(--book);color:var(--ink);}
.tools {margin:15px 10px 0;}
</style>
