<script setup>
import {onBeforeUnmount,ref} from 'vue'
import {experiment} from '../simulation/frames.js'
import { offlineLab } from '../simulation/mechanism.js'

const props = defineProps({lift:Boolean})
const simulate = seed => experiment(seed,props.lift)
const link = ref()
let url
function openLab() {
  if (!url) {
    url = URL.createObjectURL(new Blob([offlineLab],{type:'text/html;charset=utf-8'}))
  }
  link.value.href = url + (props.lift ? '#s3' : '#s2')
  // Give Slidev the keyboard back when the speaker returns from the lab.
  link.value.blur()
}
onBeforeUnmount(()=>{ if(url) URL.revokeObjectURL(url) })
</script>
<template>
  <a ref="link" href="#" class="full-demo" @click.stop="openLab" target="_blank" rel="noopener"
     title="Open the original five-scene simulation in a new tab">Full simulation ↗</a>
  <MechanismScene v-if="lift"><slot /></MechanismScene>
  <SimulationPlayer v-else :steps="36" :fps="4" :poster="36" :seed="7"
    :simulate="simulate" channel="condition" label="Sweep">
    <template #default="{step,sample}">
      <FieldSlice :model="sample" :step="step" :lift="lift" />
    </template>
    <template #caption>A finite Gibbs trajectory started at zero.</template>
  </SimulationPlayer>
</template>
<style scoped>
.full-demo {position:absolute;top:43px;right:178px;color:var(--blue);font:500 17px/1.32 var(--text);cursor:pointer;border-bottom:1px solid var(--hair)}
.full-demo:hover {border-color:currentColor}
</style>
