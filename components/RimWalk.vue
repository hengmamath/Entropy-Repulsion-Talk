<script setup>
import { computed } from 'vue'
import katex from 'katex'
import { useCue } from '../lib/cue.js'
import { stoppedWalk } from '../lib/walk.js'
const props=defineProps({step:Number})
const tex=s=>katex.renderToString(s)

// Seeded example paths on a grid of 3 drawing units. Radii are in grid steps.
const inner=62, wall=76, outer=132, grid=3, left=-2, middle=165
const until=stop=>(x,y)=>Math.hypot(x,y)>stop&&Math.hypot(x,y)<outer
const fromLayer=[stoppedWalk(1258,71,-10,until(inner))]
const fromOutside=[stoppedWalk(1297,102,-14,until(wall)),stoppedWalk(729,102,-14,until(wall))]
const {value,playing,moving,toggle,replay,seek,u}=useCue('rim-walk',()=>props.step,[1,1,1,2],4600,{from:0,linear:true})
const place=([x,y])=>[left+grid*x,middle+grid*y]
const away=computed(()=>props.step===3)
const walks=computed(()=>(away.value?fromOutside:fromLayer).map(path=>{
  // Keep the space in "- (": UnoCSS rewrites name-(…) in .vue files and drops the brackets.
  const shown=path.slice(0,1+Math.round((path.length-1)*(value.value - (away.value?1:0))))
  return {d:'M'+shown.map(p=>place(p).join(' ')).join('L'),tip:place(shown.at(-1)),done:shown.length===path.length}
}))
const start=computed(()=>place(away.value?fromOutside[0][0]:fromLayer[0][0]))
const at=(x,y)=>({left:x/429*100+'%',top:y+'px'})
</script>

<template>
  <figure class="rim-walk">
    <div class="plot">
      <svg viewBox="0 0 429 330" role="img" :aria-label="away
        ? 'Two example walks from a site outside the wall. One reaches V N, the other leaves W N first.'
        : 'An example walk from a site in the boundary layer. It reaches the inner region before leaving W N.'">
        <circle :cx="left" :cy="middle" :r="outer*grid" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.5"/>
        <circle :cx="left" :cy="middle" :r="wall*grid" fill="var(--sand)" stroke="var(--rust)" stroke-width="2.4"/>
        <circle v-if="!away" :cx="left" :cy="middle" :r="inner*grid" fill="#f7c59c" stroke="var(--rust)" stroke-width="1.6" stroke-dasharray="6 4"/>
        <path v-if="!away" :d="'M'+(left+inner*grid)+' 300v-10m0 5H'+(left+wall*grid)+'m0 -5v10'" fill="none" stroke="var(--ink)" stroke-width="1.5" transform="translate(-26 0)"/>
        <g v-for="(walk,i) in walks" :key="i">
          <path :d="walk.d" fill="none" :stroke="i?'#6b7f8d':'var(--ink)'" stroke-width="1.5" stroke-linejoin="round"/>
          <circle :cx="walk.tip[0]" :cy="walk.tip[1]" r="5.6" :fill="walk.done&&!i?'var(--rust)':i?'#6b7f8d':'var(--ink)'" stroke="white" stroke-width="1.6"/>
        </g>
        <circle :cx="start[0]" :cy="start[1]" r="6.4" fill="white" stroke="var(--ink)" stroke-width="2.6"/>
      </svg>
      <span :style="at(away?90:66,150)" class="rust" v-html="tex(away?'V_N':'V_{N,R}')"/>
      <span v-if="!away" :style="at(130,12)" class="rust" v-html="tex('V_N')"/>
      <span :style="at(away?268:331,away?276:20)" class="navy" v-html="tex('W_N')"/>
      <span v-if="!away" :style="at(178,258)" v-html="tex('R')"/>
      <span :style="at(start[0]+(away?15:-24),start[1] - (away?17:30))" v-html="tex('x')"/>
      <span v-if="walks[0].done" :style="at(walks[0].tip[0]-22,walks[0].tip[1] - (away?26:8))" class="rust" v-html="tex('y')"/>
      <span v-if="away&&walks[1].done" :style="at(walks[1].tip[0]-34,walks[1].tip[1]-34)" class="zero">adds 0</span>
    </div>
    <figcaption>{{away?'Two example walks':'One example walk · Layer not to scale'}}</figcaption>
    <div v-if="moving" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <input type="range" min="0" max="1" step=".002" aria-label="Walk progress" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>

<style scoped>
.plot {position:relative;}
.plot span {position:absolute;font-size:25px;line-height:1.2;}
.plot .zero {font:500 19px/1.3 var(--text);color:var(--muted);transform:translateX(-50%);}
figcaption {text-align:center;margin-top:8px;}
.tools {margin:9px 15px 0;}
</style>
