<script setup>
import { ref, watchPostEffect } from 'vue'
import katex from 'katex'
import { drawing, fixed, stride } from '../simulation/projection.js'
import { sites } from '../simulation/triptych.js'
import { fieldColor, colorBar } from '../examples/gff/field.js'
import { useCue } from '../lib/cue.js'

const props=defineProps({step:Number})
// Change just the coefficient of psi. The last two maps are held fixed.
const {phi,inside}=drawing(0)
const {value,playing,toggle,replay}=useCue('proof-average',()=>props.step,[0,2,2],1800)
const maps=ref()
const point=12*stride+25
const left=Math.min(...sites.map(k=>k%stride))
const col=k=>k%stride-left
const row=k=>Math.floor(k/stride)-left
const cells=stride-2*left
const names=['Field on the disk','Boundary average','Harmonic remainder','Zero-boundary GFF']
const symbols=[
  'h^{W_N}', '\\langle h^{W_N},\\overline{\\mathrm{esc}}_{V_N}\\rangle',
  '\\varphi^\\perp','h^{V_N^\\circ}',
].map(tex=>katex.renderToString(tex))
const read=(i,k)=>[value.value+phi[k]+inside[k],value.value,phi[k],inside[k]][i]
watchPostEffect(()=>{
  if(!maps.value)return
  maps.value.querySelectorAll('canvas').forEach((el,i)=>{
    const ctx=el.getContext('2d')
    for(const k of sites){
      ctx.fillStyle=fieldColor(read(i,k))
      ctx.fillRect(col(k),row(k),1,1)
    }
  })
})
</script>

<template>
  <figure class="boundary-average">
    <div ref="maps" class="terms">
      <template v-for="(name,i) in names" :key="name">
        <span v-if="i" class="op">{{i===1?'=':'+'}}</span>
        <div class="term">
          <h3>{{name}}</h3>
          <div class="disk">
            <canvas :width="cells" :height="cells" role="img" :aria-label="name+' at the marked site, '+fixed(read(i,point),1)" />
            <span v-if="step<2" class="probe" :style="{left:100*(col(point)+.5)/cells+'%',top:100*(row(point)+.5)/cells+'%'}" />
          </div>
          <div v-if="step<2" class="number" :class="{changed:step===1&&i<2}">{{fixed(read(i,point),1)}}</div>
          <div v-else class="symbol" v-html="symbols[i]" />
        </div>
      </template>
    </div>
    <figcaption>
      <span v-if="step<2">Example · Height at the same marked site, rounded</span>
      <span v-else>Before conditioning, the three terms are independent.</span>
      <span class="key">Low <i :style="{background:colorBar(-1)}"/> 0 <i :style="{background:colorBar(1)}"/> High</span>
      <CueButtons v-if="step===1" :playing="playing" @toggle="toggle" @replay="replay" />
    </figcaption>
  </figure>
</template>

<style scoped>
.terms {display:grid;grid-template-columns:1fr 40px 1fr 40px 1fr 40px 1fr;align-items:center;text-align:center;}
.term {min-width:0;}
h3 {font:600 22px/30px var(--book);margin:0;white-space:nowrap;}
.op {font:400 49px/1 var(--book);color:var(--blue);}
.disk {position:relative;width:175px;height:175px;margin:10px auto 6px;}
canvas {width:100%;height:100%;image-rendering:pixelated;filter:drop-shadow(0 0 1px #73899e);}
.probe {position:absolute;transform:translate(-50%,-50%);width:16px;height:16px;border:2px solid white;outline:2.5px solid #101c30;border-radius:50%;}
.number,.symbol {font:500 32px/45px var(--text);height:48px;color:var(--blue);font-variant-numeric:tabular-nums;}
.number.changed {color:var(--rust);font-weight:650;}
.symbol {font-size:28px;line-height:40px;}
figure.boundary-average figcaption {display:flex;justify-content:center;align-items:center;gap:28px;margin:7px 0 0;height:30px;}
.key {display:flex;align-items:center;gap:6px;}
.key i {width:71px;height:12px;}
</style>
