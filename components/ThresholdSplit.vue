<script setup>
import { computed,watch } from 'vue'
import { useCue } from '../lib/cue.js'
import { useSharedNumber } from '../lib/speaker.js'
import { useSlideContext } from '@slidev/client'
import katex from 'katex'
import { macros } from '../lib/macros.js'
const props=defineProps({step:Number})
const {live,playing,value,toggle,replay}=useCue('wall-target',()=>props.step,[1,.77,.77],1950)
const {$renderContext}=useSlideContext()
const fraction=useSharedNumber('split',.32,.18,.80)
watch([live,()=>props.step],([on])=>{
  if(on&&$renderContext.value==='slide')fraction.value=.32
},{immediate:true})
const end=computed(()=>70+845*value.value)
const cut=computed(()=>70+(end.value-70)*fraction.value)
const labels=Object.fromEntries(['-m_N','0','-m_N+t','-m_N+s','s','t','t-s'].map(s=>[s,katex.renderToString(s,{macros:{...macros}})]))
const pos=x=>({left:(x/988*100)+'%'})
</script>

<template>
  <figure class="number-line">
    <svg viewBox="0 0 988 123" role="img" aria-label="The target lies t above minus m N. Its blue and rust segments have lengths t minus s and s.">
      <path d="M49 72H937" stroke="#98abb7" stroke-width="2.3" />
      <path d="M70 62v20M915 62v20" stroke="var(--ink)" stroke-width="2.3"/>
      <path :d="'M70 72H'+end" stroke="var(--blue)" stroke-width="5.7"/>
      <g v-if="step>=2">
        <path :d="'M70 72H'+cut" stroke="var(--rust)" stroke-width="5.7"/>
        <circle :cx="cut" cy="72" r="6.5" fill="white" stroke="var(--ink)" stroke-width="2.5"/>
      </g>
      <path :d="'M'+end+' 42V82'" stroke="var(--ink)" stroke-width="2.4"/>
      <circle :cx="end" cy="72" r="6" fill="var(--ink)" />
    </svg>
    <span class="origin" :style="pos(70)" v-html="labels['-m_N']"/>
    <span class="zero" :style="pos(915)" v-html="labels[0]"/>
    <span class="target" :style="pos(end)" v-html="labels['-m_N+t']"/>
    <span class="common" :style="pos((end+(step>=2?cut:70))/2)" v-html="labels[step>=2?'t-s':'t']"/>
    <span v-if="step>=2" class="balance" :style="pos((70+cut)/2)" v-html="labels.s"/>
    <span v-if="step>=2" class="rest" :style="pos(cut)" v-html="labels['-m_N+s']"/>
    <figcaption class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <template v-if="step===1">
        <span>Moving the threshold</span>
        <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
      </template>
      <template v-else-if="step===2">
        <span class="navy">More common lift</span>
        <input type="range" aria-label="Amount left to the remainder" min=".18" max=".8" step=".005" :value="fraction" @input="fraction=+$event.target.value" @pointerup="$event.target.blur()"/>
        <span class="rust">More left to the remainder</span>
      </template>
    </figcaption>
  </figure>
</template>

<style scoped>
.number-line {position:relative;height:170px;margin:13px 0 19px;}
.number-line > span {position:absolute;white-space:nowrap;transform:translateX(-50%);font-size:28px;}
.origin,.zero,.rest {top:81px;}
.rest {color:var(--rust)}
.target {top:-13px;color:var(--ink);}
.common,.balance {top:29px;color:var(--blue);}
.balance {color:var(--rust)}
.tools {justify-content:center;width:72%;margin:12px auto 0; gap:20px;}
.tools input {max-width:260px;}
</style>
