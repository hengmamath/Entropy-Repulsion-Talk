<script setup>
import { computed,ref,watch,watchPostEffect } from 'vue'
import katex from 'katex'
import { useSlideContext,useIsSlideActive } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
import { mask } from '../simulation/triptych.js'
import { drawing,imin,edgeProbe,centre,fixed } from '../simulation/projection.js'
import {colorBar} from '../examples/gff/field.js'
import {diskRenderer,siteAt,panel} from '../simulation/diskView.js'
import {useDiskCamera} from '../lib/diskCamera.js'
// The short version compares the two rims and shows only the pictures, without readings or controls.
const props=defineProps({step:Number,compareRims:Boolean})
const {pose,top,moving,ended,toggle,reset,pause,turn,tilt,switchView}=useDiskCamera(16000,()=>props.step)
const fields=['sample','flat','phi','inside']
// The long version defines esc one page earlier. The short one has no time for that and writes mu.
const symbols=['h^{W_N}','\\langle h^{W_N},'+(props.compareRims?'\\mu':'\\overline{\\mathrm{esc}}')+'_{V_N}\\rangle','\\varphi^\\perp','h^{V_N^\\circ}'].map(s=>katex.renderToString(s))
const labels=[props.compareRims?'Original GFF':'Field on the disk','Common lift','Harmonic part','Interior GFF']
const asides=props.compareRims?['(restricted to '+katex.renderToString('V_N')+')','(equilibrium average)','(orthogonal to '+katex.renderToString('\\psi')+')','(zero on the boundary)']:[]
const positions=[imin,edgeProbe,centre]
const choices=['Original low site','Boundary','Centre']
const probe=useSharedNumber('probe',imin,0,mask.length-1)
const drawIndex=useSharedNumber('pinned-sample',0,0,4)
const active=useIsSlideActive()
const {$renderContext}=useSlideContext()
watch([active,()=>props.step],([on,k])=>{
  // The presenter's Next thumbnail is local. Preview the upcoming probe
  // and draw there without touching the sample in either live window.
  const role=$renderContext.value
  if(role!=='previewNext' && !(on && role==='slide'))return
  probe.value=positions[[0,1,0,0][k]??0]
  drawIndex.value=Number(k>=3)
},{immediate:true})
const sample=computed(()=>drawing(drawIndex.value))
const root=ref()
const markers=ref([])
const covered=computed(()=>markers.value.some(p=>p.hidden))
let paint
watchPostEffect(()=>{
  if(!root.value)return
  paint??=Array.from(root.value.querySelectorAll('canvas'),el=>diskRenderer(el))
  markers.value=fields.map((name,i)=>paint[i](sample.value[name],i,pose.value,probe.value,top.value,props.compareRims))
})
function marker(i){
  const p=markers.value[i]
  return p?{left:p.x+'px',top:p.y+'px'}:{visibility:'hidden'}
}
let drag
function start(e){
  pause()
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,...pose.value}
  e.currentTarget.setPointerCapture(e.pointerId)
  if(top.value)move(e)
}
function move(e){
  if(!drag||drag.id!==e.pointerId)return
  const r=e.currentTarget.getBoundingClientRect()
  const scale=panel/r.width
  if(top.value){
    const k=siteAt((e.clientX-r.left)*scale,(e.clientY-r.top)*scale)
    if(k!==null)probe.value=k
  }else{
    // Keep the space in "- (": UnoCSS rewrites name-(…) in .vue files and drops the brackets.
    turn(drag.az - (e.clientX-drag.x)*scale*.65,drag.el+(e.clientY-drag.y)*scale*.35)
  }
}
function pick(site){pause();probe.value=site}
function resample(){pause();drawIndex.value=(drawIndex.value+1)%5}
function restore(){
  drawIndex.value=0;probe.value=imin
  reset(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
</script>

<template>
  <figure ref="root" class="field-identity" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop>
    <div class="maps" :class="{bare:compareRims}">
      <template v-for="(field,i) in fields" :key="field">
        <span v-if="i>0" class="operator" aria-hidden="true">{{i===1?'=':'+'}}</span>
        <div class="column">
          <div class="symbol" v-html="symbols[i]"/>
          <h3>{{labels[i]}}<small v-if="asides[i]" v-html="asides[i]"/></h3>
          <div class="map" :class="{overhead:top}" @pointerdown.prevent="start" @pointermove="move" @lostpointercapture="drag=null">
            <canvas width="432" height="432" role="img" :aria-label="labels[i]+(compareRims?'':', height '+fixed(sample[field][probe]))" />
            <div v-if="!compareRims" class="probe" :style="marker(i)" :class="{occluded:markers[i]?.hidden}"/>
          </div>
          <div v-if="!compareRims" class="height">{{fixed(sample[field][probe])}}</div>
        </div>
      </template>
    </div>
    <div v-if="!compareRims" class="tools" @keydown.esc="$event.target.blur()">
      <button class="view" @click="switchView">{{top?'3D view':'Top view'}}</button>
      <button class="motion" :disabled="top" @click="toggle">{{moving?'Pause':ended?'Replay':'Rotate'}}</button>
      <input type="range" min="12" max="65" :value="pose.el" aria-label="Angle above horizontal" :disabled="top"
        @input="tilt(+$event.target.value)" @pointerup="$event.target.blur()" @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()" />
      <span class="angle">{{top?90:Math.round(pose.el)}}°</span>
      <span class="line" />
      <button v-for="(p,i) in positions" :key="p" :aria-pressed="p===probe" @click="pick(p)">{{choices[i]}}</button>
      <span class="line" />
      <span class="sample">Draw {{drawIndex+1}}</span>
      <button @click="resample">Resample interior</button>
      <button class="reset" aria-label="Restore original sample" title="Restore original sample" @click="restore">
        <svg viewBox="0 0 20 20"><path d="M3 3v5h5M3.4 7.5A7 7 0 1 1 4 14" stroke="currentColor" fill="none" stroke-width="2"/></svg>
      </button>
    </div>
    <figcaption v-if="!compareRims" class="legend">
      <span class="scale" aria-label="Blue negative, light neutral at zero, rust positive">
        −<i :style="{background:colorBar(-1)}"/>0<i :style="{background:colorBar(1)}"/>+
      </span>
      <span>All rings mark the same site</span>
      <span>Rounded heights</span>
      <span>{{top?'Drag to select a site':'Drag to rotate'}}</span>
      <span v-if="covered">Dashed ring = hidden site</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.maps {display:grid;grid-template-columns:1fr 38px 1fr 38px 1fr 38px 1fr;align-items:center; text-align:center;}
.maps h3 {position:relative;}
.maps h3 small {position:absolute;top:100%;inset-inline:0;font-size:17px;font-weight:400;color:var(--muted);white-space:nowrap;}
.maps .symbol {height:49px;font-size:31px;line-height:42px;color:var(--blue);}
.maps .operator {font:400 43px var(--book);color:var(--blue);padding-top:49px;}
.bare .operator {padding-top:76px;}
.maps h3 {font:600 25px/1.2 var(--book);margin:0;}
.map {margin:auto;position:relative;width:216px;height:216px;touch-action:none;cursor:grab}
.map:active{cursor:grabbing}
.map.overhead{cursor:crosshair}
.map canvas {width:100%;height:100%;display:block}
.overhead canvas{image-rendering:pixelated}
.map .probe {position:absolute;width:13px;height:13px;transform:translate(-50%,-50%);border:2px solid white;outline:2px solid var(--ink);border-radius:50%;pointer-events:none;}
.probe.occluded {outline-style:dashed;border-style:dashed}
.maps .height {font:550 22px/1.25 var(--text);color:var(--blue);}
.field-identity .tools {font-size:17px;border-block:1px solid var(--hair);padding:9px 2px;margin-top:12px;gap:14px;justify-content:space-between;}
.tools .sample {font-weight:550;color:var(--ink)}
.tools .view {width:77px}
.tools .motion {width:60px}
.tools .line {height:20px;border-left:1px solid var(--hair);margin:0 8px}
.tools input[type=range] {flex:0 1 83px;}
.angle {min-width:36px}
.field-identity .legend {position:absolute;bottom:16px;left:66px;right:66px;display:flex;justify-content:center;align-items:center;gap:24px;font-size:16px;}
.scale {display:flex;align-items:center;gap:3px;font-size:18px}
.scale i {height:9px; width:39px}
.tools .reset svg {display:block;width:21px;}
</style>
