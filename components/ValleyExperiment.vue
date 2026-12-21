<script setup>
import { computed, ref, watchPostEffect } from 'vue'
import { useCue } from '../lib/cue.js'
import { size,mN } from '../simulation/triptych.js'
import { min,fixed } from '../simulation/projection.js'
import { sliceView } from '../simulation/valleySlice.js'
const props=defineProps({step:Number})
const step=computed(()=>Math.max(0,props.step-1))
const {playing,value,seek,u,toggle,replay}=useCue('free-lift',()=>step.value,[0,0,1,2],2700,{linear:true})
const lift=computed(()=>Math.max(0,value.value-1)*mN)
const canvas=ref(null)
let paint
watchPostEffect(()=>{
  if (!canvas.value) { paint=undefined;return }
  paint ??= sliceView(canvas.value)
  paint(value.value)
})
const depth=computed(()=>fixed(min+lift.value))
</script>

<template>
  <figure class="valley-experiment">
    <figcaption>{{ ['One free sample','One free sample','Row through the minimum','Same row, uniform shift'][step] }} · <i>N</i> = {{ size }}</figcaption>
    <ValleyTurn v-if="props.step===0" />
    <canvas v-else ref="canvas" width="858" height="756" role="img"
      :aria-label="step<2?'A free sample and its lowest point in the disk.':'Row through the minimum. The orange line stays at zero. The lowest height is '+depth"
      @click.stop="toggle" />
    <div class="measures"><span>Lift <b>{{ fixed(lift) }}</b></span><span><i class="dot"/>Minimum <b>{{ depth }}</b></span></div>
    <div v-if="step>=2" class="tools" @pointerdown.stop @click.stop @touchstart.stop @touchmove.stop @touchend.stop
        @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <template v-if="step===2">
        <span>Disk</span>
        <input type="range" aria-label="Section through the minimum" min="0" max="1" step=".002" :value="u"
          @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
        <span>Section</span>
      </template>
      <template v-else>
        <span>0</span>
        <input type="range" aria-label="Uniform lift" min="0" :max="mN" step="any" :value="lift"
          @input="seek(Number($event.target.value)/mN)" @pointerup="$event.target.blur()"/>
        <span class="unit"><i>m</i><sub><i>N</i></sub></span>
      </template>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay" />
    </div>
  </figure>
</template>

<style scoped>
.valley-experiment {position:relative;text-align:center}
.valley-experiment figcaption {position:absolute;top:3px;width:100%;font:600 25px/1.3 var(--book);color:var(--ink)}
canvas {display:block;width:100%;margin:-3px auto -3px}
.measures {display:flex;align-items:center;justify-content:center;gap:30px;font:450 20px/1.35 var(--text);color:var(--muted)}
.measures b {display:inline-block;margin-left:5px;text-align:right;color:var(--blue);font-size:23px}
.measures span+span b {color:var(--rust)}
.measures .dot {display:inline-block;width:13px;height:13px;border-radius:50%;background:var(--ink);margin-right:7px;}
.tools {margin:11px 4px 0 22px;}
.unit {font:24px/1 var(--book);color:var(--blue);}
</style>
