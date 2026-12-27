<script setup>
import {computed} from 'vue'
import {boundary,wallRadius} from '../lib/lattice.js'
import {useCue} from '../lib/cue.js'
import katex from 'katex'
import {macros} from '../lib/macros.js'
const props=defineProps({step:Number,brief:Boolean})
// The short version zooms on entry. Release P and R when the next figure takes over.
const {value,toggle,replay,playing,moving,u,seek}=props.brief
  ? useCue('smaller-disk',()=>props.step,[1,1],3650,{from:0})
  : useCue('smaller-disk',()=>props.step,[0,1,2,2],3650)
const stage=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
const radius=57
const frame=computed(()=>{
  const v=value.value
  const first=stage(v,0,.32)
  const second=stage(v,.32,.58)
  const zoom=stage(v,.58,1)
  const shrinkWall=stage(v,1,1.34)
  const shrinkDomain=stage(v,1.34,1.67)
  const again=stage(v,1.67,2)
  return {first,second,zoom,shrinkWall,shrinkDomain,again,
    scale:(1+zoom*(150/radius-1))*(1+again),
    originX:213-15*(1-zoom),originY:173+10*(1-zoom)}
})
const tex=s=>katex.renderToString(s,{macros:{...macros}})
</script>
<template>
  <figure class="disk-reduction" :class="{brief}">
    <svg viewBox="0 0 429 348" role="img" :aria-label="brief
      ? 'Centre both disks at x. Restrict the wall to radius N/2, then the field to radius N.'
      : 'Restrict the wall first. Then put zero boundary values on a larger concentric circle. Both radii halve at the next comparison.'">
      <g transform="translate(213 173) scale(1 -1)" :opacity="1-frame.second">
        <polygon :points="boundary" stroke="var(--blue)" stroke-width="2.5" fill="#e3eff7"/>
        <circle :r="wallRadius" fill="var(--sand)" stroke="var(--rust)" stroke-width="2.4" :opacity="1-frame.first"/>
      </g>
      <g :transform="'translate('+frame.originX+' '+frame.originY+') scale('+frame.scale+')'">
        <circle :r="radius" fill="#e3eff7" stroke="var(--blue)" stroke-width="2.6" vector-effect="non-scaling-stroke"
           :stroke-dasharray="frame.second<.5?'7 4':'none'" :fill-opacity="frame.second" :opacity="1-frame.shrinkDomain"/>
        <circle :r="radius/2" stroke="var(--rust)" fill="var(--sand)" stroke-width="2.6" vector-effect="non-scaling-stroke"
           :stroke-dasharray="frame.first<.5?'4 3':'none'" :fill-opacity="frame.first" :opacity="frame.first*.5+.5"/>
        <circle :r="radius/2" stroke="var(--blue)" stroke-width="2.6" fill="#e3eff7"
            vector-effect="non-scaling-stroke" :opacity="frame.shrinkWall"/>
        <circle v-if="!brief" :r="radius/4" fill="var(--sand)" stroke="var(--rust)" stroke-width="2.4" vector-effect="non-scaling-stroke"
            :stroke-dasharray="frame.shrinkWall<.5?'5 4':'none'" :fill-opacity="frame.shrinkWall" :opacity="frame.zoom"/>
      </g>
      <circle :cx="frame.originX" :cy="frame.originY" r="6.3" fill="var(--ink)" stroke="white" stroke-width="2"/>
      <text v-if="brief" :x="frame.originX" :y="frame.originY+23+7*frame.zoom" class="math" text-anchor="middle">x</text>
      <g v-if="value===0">
        <text v-if="!brief" x="177" y="178" class="math">x</text>
        <text x="123" y="92" style="fill:var(--blue);font-size:24px">W</text>
        <text x="240" y="130" style="fill:var(--rust);font-size:24px">V</text>
      </g>
      <g v-else-if="brief&&value===1" class="enter">
        <path d="M63 173H205" stroke="var(--blue)" stroke-width="2"/>
        <path d="M221 173H288" stroke="var(--rust)" stroke-width="2"/>
        <circle cx="63" cy="173" r="4" fill="var(--blue)"/>
        <circle cx="288" cy="173" r="4" fill="var(--rust)"/>
      </g>
      <g v-else-if="value===1||value===2" class="enter">
        <text x="202" y="201" class="book">0</text>
        <path d="M244 105L289 68H339" fill="none" stroke="var(--rust)" stroke-width="1.7"/>
        <path d="M286 304L310 316H344" fill="none" stroke="var(--blue)" stroke-width="1.7"/>
      </g>
    </svg>
    <template v-if="value===1||value===2">
      <span class="inner" v-html="tex(brief?'N/2':value===1?'D_{2^{n-1}}':'D_{2^{n-2}}')" />
      <span class="outer" v-html="tex(brief?'N':value===1?'D_{2^n}^\\circ':'D_{2^{n-1}}^\\circ')" />
    </template>
    <figcaption>
      <span class="blue-key">Field domain</span>
      <span class="red-key">Wall region</span>
    </figcaption>
    <div v-if="moving" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <input type="range" min="0" max="1" step=".002" aria-label="Disk comparison progress" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
      <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
    </div>
  </figure>
</template>
<style scoped>
.disk-reduction {position:relative}
.disk-reduction .outer,.disk-reduction .inner {position:absolute;font-size:25px;color:var(--blue);}
.disk-reduction .outer {left:81.9%;top:293px;}
.disk-reduction .inner {left:80.8%;top:48px;color:var(--rust);}
.disk-reduction.brief .outer,.disk-reduction.brief .inner {top:134px;transform:translateX(-50%);}
.disk-reduction.brief .outer {left:23.5%;}
.disk-reduction.brief .inner {left:58%;}
.disk-reduction figcaption {display:flex;align-items:center;justify-content:center;gap:25px;margin:4px 0;}
figcaption span {display:flex;align-items:center;gap:9px;}
figcaption span::before {display:block;content:'';width:16px;height:16px;border-radius:50%;background:#e3eff7;border:2px solid var(--blue);}
figcaption span.red-key::before {background:var(--sand);border-color:var(--rust);}
.tools {margin:11px 15px 0;}
</style>
