<script setup>
import {ref,computed,watchPostEffect} from 'vue'
import { useCue } from '../lib/cue.js'
import { energyAt,surface } from '../simulation/potentialView.js'
import { fixed,rim } from '../simulation/projection.js'
const props=defineProps({step:Number})
const {value,playing,toggle,replay,moving,seek,u}=useCue('potential',()=>props.step,[0,1,2,2],2400,{from:-1})
const caption=computed(()=>props.step<2?'Unit lift':'Equilibrium weights')
const energy=computed(()=>energyAt(Math.max(0,Math.min(1,value.value))))
const canvas=ref(null)
let draw
watchPostEffect(()=>{
  if(!canvas.value)return
  draw??=surface(canvas.value)
  draw(value.value)
})
</script>

<template>
  <figure>
    <canvas ref="canvas" width="856" height="664" role="img" :aria-label="!step?'Five equal arrows show a unit lift on the disk.':step===1?'The unit plateau extends to zero on the boundary of a square.':'Only the inner vertex boundary of the disk has positive weight.'" @click.stop="toggle"/>
    <figcaption>
      <template v-if="step<2"><span>{{caption}} · <i>N</i> = 48</span> <span>Energy <b>{{fixed(energy)}}</b></span></template>
      <template v-else><span>Dot area ∝ weight</span><span><b>{{rim.length}}</b> boundary sites</span></template>
    </figcaption>
    <div v-if="moving" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <input type="range" aria-label="View progress" min="0" max="1" step=".002" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()" />
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
figure {width:100%;}
canvas {display:block;width:100%;margin:0 auto;}
figcaption {display:flex;justify-content:space-between;padding:0 22px; margin:10px 0;}
figcaption b {font-size:23px; font-weight:600; margin-left:5px;}
.tools {margin:8px 19px;}
</style>
