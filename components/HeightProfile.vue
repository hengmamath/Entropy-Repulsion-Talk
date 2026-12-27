<script setup>
import { computed, ref, watchPostEffect } from 'vue'
import katex from 'katex'
import { macros } from '../lib/macros.js'
import { smoothStep } from '../lib/koch.js'
import { useCue } from '../lib/cue.js'
import { layerWidth,bulkHeight,rimHeight,freeProfile,outside,heightProfile } from '../simulation/scales.js'
import { dome } from '../simulation/profileDome.js'
const props=defineProps({ step:{type:Number,default:0}, summary:Boolean })
const tex=s=>katex.renderToString(s,{macros:{...macros}})

// 0: one common lift as a guess. 1: move the site outwards and build the surface.
// 2: cut it through the centre, level the camera, enlarge the rim of the section.
const cue=props.summary?null:useCue('profile',()=>props.step,[0,1,2,2],6800,{linear:true})
const {playing,moving,toggle,replay,seek,u}=cue??{}
const v=computed(()=>cue?cue.value.value:1)
const edge=1-layerWidth
const site=computed(()=>{
  const p=Math.min(1,v.value)
  if(p<.42)return edge*smoothStep(p/.42)
  return p<.7?edge+layerWidth*(p-.42)/.28:1+smoothStep((p-.7)/.3)
})
const cut=computed(()=>props.summary?1:smoothStep((v.value-1)/.14))
const tilt=computed(()=>props.summary?0:1-smoothStep((v.value-1.27)/.19))
const zoom=computed(()=>smoothStep((v.value-1.5)/.28))
const detail=computed(()=>smoothStep((v.value-1.78)/.17))
const far=computed(()=>1-smoothStep((v.value-1.5)/.1))
// Curve labels fade out as the zoom starts and return at their new places.
const close=computed(()=>zoom.value>.5)
const label=computed(()=>close.value?smoothStep((zoom.value-.7)/.3):far.value)

// Radii run from -2 to 2. Each axis zooms at a constant rate about one fixed point.
const width=988, height=props.summary?246:228
const axis=(from,to,size,next)=>{
  const w=size*(next/size)**zoom.value
  return [to+(from-to)*(w-next)/(size-next),w]
}
const view=computed(()=>{
  const [x,w]=axis(-2.12,.74,4.24,.42), [y,h]=axis(-3.3,12.4,25.6,10.2)
  const t=tilt.value, mix=(p,q)=>p*t+q*(1-t)
  // Keep the space after the minus sign: UnoCSS drops the brackets otherwise.
  // The last term lifts the drawing during the turn, so that its front stays on the canvas.
  const X=r=>mix(width/2+150*r,(r-x)/w*width), Y=a=>mix(height-138-8.7*a,height - (a-y)/h*height) - 72*t*(1-t)
  // A pinhole camera at distance `eye`, looking down by the angle `el`. The section through the
  // centre has depth 0, so it reaches its flat, undistorted form as the camera comes level.
  const el=.33*t, eye=1700, unit=X(1)-X(0), up=Y(0)-Y(1), cy=Y(10)
  const P=(r,a,depth=0)=>{
    if(!t)return [X(r),Y(a)]
    const k=eye/(eye+depth*unit*Math.cos(el) - up*a*Math.tan(el))
    return [width/2+k*(X(r)-width/2), cy+k*(Y(a)-depth*unit*Math.sin(el) - cy)]
  }
  return Object.assign([X,Y],{P,tilt:t})
})
const line=points=>{
  if(!points.length)return ''
  return 'M'+points.map(p=>view.value.P(...p).map(c=>c.toFixed(2)).join(' ')).join('L')
}
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const upTo=(a,b,n)=>site.value>a?range(a,Math.min(b,site.value),n).map(r=>[r,heightProfile(r)]):[]
const mirror=points=>points.map(([r,a])=>[-r,a])
const bulk=computed(()=>upTo(0,edge,240))
const rim=computed(()=>upTo(edge,1,2))
const outer=computed(()=>upTo(1,2,120))
const guess=[...range(-2,-1,60),...range(1,2,60)].map(r=>[r,bulkHeight*(Math.abs(r)<=1?1:outside(Math.abs(r)))])
const fall=Array.from({length:80},(_,i)=>{
  const rho=layerWidth*.93**i
  return [1-rho,freeProfile(1-rho)]
})
const area=computed(()=>{
  const half=[...bulk.value,...rim.value,...outer.value]
  return line([[-site.value,0],...mirror(half).reverse(),...half,[site.value,0]])
})
const dot=computed(()=>[...view.value.P(site.value,heightProfile(site.value)),...view.value.P(site.value,0)])
const arc=side=>line(range(0,Math.PI,45).map(t=>[Math.cos(t),bulkHeight,side*Math.sin(t)]))
const above=136, below=8, canvas=ref(null)
let draw
watchPostEffect(()=>{
  if(!canvas.value)return
  draw??=dome(canvas.value,width,above,height+below)
  draw(view.value,{reach:v.value>0?site.value:0,ghost:.72*(1-smoothStep(v.value/.1)),cut:cut.value})
})
const at=(r,a,dx=0,dy=0)=>{
  const [x,y]=view.value.P(r,a)
  return {left:(x+dx)/width*100+'%',top:y+dy+'px'}
}
</script>

<template>
  <div v-if="$slots.default" class="profile-text"><slot :flat="tilt<.05"/></div>
  <figure class="profile">
    <div class="plot">
      <canvas v-if="!summary" ref="canvas" :style="{top:-above+'px',height:above+height+below+'px'}" aria-hidden="true"/>
      <svg :class="{deep:tilt}" :viewBox="'0 0 '+width+' '+height" role="img" aria-label="The height along a diameter. It follows m of the distance to the boundary, is flat in the boundary layer, and decays harmonically outside the wall.">
        <path v-if="!tilt" :d="area" fill="#e9f1f5" :opacity="1-.45*zoom"/>
        <g v-if="detail>0" :opacity="detail">
          <path :d="line([[edge,40],[1,40],[1,0],[edge,0]])+'Z'" fill="var(--sand)" opacity=".62"/>
          <path :d="line(fall)" fill="none" stroke="var(--blue)" stroke-width="2.4" stroke-dasharray="7 6"/>
          <path :d="line([[1,40],[1,0]])" stroke="var(--rust)" stroke-width="1.3"/>
          <path :d="'M'+view[0](edge)+' 43v-9m0 4.5H'+view[0](1)+'m0 -4.5v9'" fill="none" stroke="var(--ink)" stroke-width="1.5"/>
          <path :d="'M'+(view[0](edge)+26)+' '+(view[1](bulkHeight)+3)+'V'+(view[1](rimHeight)-6)+'m-5 -8l5 8l5 -8'" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
        </g>
        <path v-if="!summary" :d="line(guess)" fill="none" stroke="#70818e" stroke-width="2" stroke-dasharray="6 5"/>
        <g v-if="tilt" fill="none" stroke="#70818e" stroke-width="2" stroke-dasharray="6 5" :opacity="tilt">
          <path :d="arc(1)" :opacity="1-.5*smoothStep(v/.3)"/>
          <path :d="arc(-1)" :opacity="1-smoothStep(v/.3)"/>
        </g>
        <g :opacity="Math.min(far,cut)">
          <path :d="line([[-2,0],[2,0]])" stroke="var(--blue)" stroke-width="2.4"/>
          <path :d="line([[-1,0],[1,0]])" stroke="var(--rust)" stroke-width="6.5"/>
        </g>
        <g fill="none" stroke-linejoin="round" stroke-width="3.6">
          <path v-for="(half,i) in [bulk,mirror(bulk)]" :key="'b'+i" :d="line(half)" stroke="var(--blue)"/>
          <path v-for="(half,i) in [outer,mirror(outer)]" :key="'o'+i" :d="line(half)" stroke="var(--ink)" stroke-width="3"/>
          <path v-for="(half,i) in [rim,mirror(rim)]" :key="'r'+i" :d="line(half)" stroke="var(--rust)" :stroke-width="6-3*tilt"/>
        </g>
        <g v-if="!summary" :opacity="far">
          <path :d="'M'+dot[0]+' '+dot[1]+'L'+dot[2]+' '+dot[3]" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 4"/>
          <circle :cx="dot[0]" :cy="dot[1]" r="7.4" fill="var(--ink)" stroke="white" stroke-width="2"/>
          <circle :cx="dot[2]" :cy="dot[3]" r="5" fill="var(--ink)" stroke="white" stroke-width="1.6"/>
        </g>
      </svg>
      <template v-if="far>0">
        <span v-if="summary" :style="at(-2.08,21.4)" class="note left">Main term for concentric disks<br>of radii 1 and 2, <span v-html="tex('N=10^6')"/></span>
        <span v-else :style="[at(-2.08,21.4,-86*tilt),{opacity:far}]" class="note left">First guess:<br>one common lift by <span v-html="tex('m_N')"/></span>
        <span :style="[at(-.62+.2*tilt,0,0,-30),{opacity:far}]" class="note rust">hard wall at 0</span>
        <span :style="[at(-.88+.46*tilt,0,0,3),{opacity:far}]" class="rust" v-html="tex('V_N')"/>
        <span :style="[at(-1.55,0,0,3),{opacity:far}]" class="navy" v-html="tex('W_N')"/>
        <span v-if="!v" :style="at(site,bulkHeight,26,14)" v-html="tex('x')"/>
      </template>
      <span v-if="summary" :style="at(0,bulkHeight,0,14)" class="navy" v-html="tex('m_N')"/>
      <span v-if="v>.22" :style="[at(close?.8:.5,close?20.3:17.6),{opacity:label*smoothStep((v-.22)/.1)}]" class="navy" v-html="tex('m_{d(x,V_N^c)}')"/>
      <span v-if="v>.5" :style="[close?at(edge+.045,rimHeight,0,-36):at(edge,rimHeight,-46+118*tilt,20-58*tilt),{opacity:label*smoothStep((v-.5)/.1)}]" class="rust" v-html="tex('m_{N/\\log N}')"/>
      <!-- Page 14 defines psi only with the theorem, so its picture uses a word instead. -->
      <span v-if="summary" :style="at(1.76,15.4)" v-html="tex('\\psi(x)\\,m_{N/\\log N}')"/>
      <span v-else-if="v>.8&&far>0" :style="[at(1.76,15.4,14*tilt,16*tilt),{opacity:Math.min(far,smoothStep((v-.8)/.1))}]" class="note">harmonic</span>
      <template v-if="detail>0">
        <span :style="[{left:(view[0](1-layerWidth/2)/width*100)+'%',top:'3px'},{opacity:detail}]" v-html="tex('N/\\log N')"/>
        <span :style="[at(edge,18.4,-76,-12),{opacity:detail}]" v-html="tex('\\approx2\\sqrt g\\,\\log\\log N')"/>
        <span :style="[at(.765,bulkHeight,0,-31),{opacity:detail}]" class="navy" v-html="tex('m_N')"/>
        <span :style="[at(.835,13.9),{opacity:detail}]" class="rust" v-html="tex('V_N')"/>
        <span :style="[at(1.07,13.9),{opacity:detail}]" class="navy" v-html="tex('W_N\\setminus V_N')"/>
      </template>
    </div>
    <div v-if="!summary" class="tools" @click.stop @pointerdown.stop @touchstart.stop @touchmove.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
      <span>Main term, concentric disks of radii 1 and 2, <span v-html="tex('N=10^6')"/>. Error not drawn.</span>
      <template v-if="moving">
        <input type="range" min="0" max="1" step=".002" :aria-label="step===1?'Move the site outwards':'Enlarge the boundary layer'" :value="u" @input="seek(+$event.target.value)" @pointerup="$event.target.blur()"/>
        <CueButtons :playing="playing" @toggle="toggle" @replay="replay"/>
      </template>
    </div>
  </figure>
</template>

<style scoped>
.plot {position:relative;}
.plot canvas {position:absolute;left:0;width:100%;}
.plot svg {position:relative;overflow:hidden;}
.plot svg.deep {overflow:visible;}
.plot > span {position:absolute;transform:translateX(-50%);white-space:nowrap;font-size:24px;line-height:1.2;}
.plot > .left {transform:none;}
.plot > .note {font:500 19px/1.3 var(--text);}
.plot > .note.left {color:var(--muted);}
.note :deep(.katex) {font-size:1.12em;}
.tools {margin-top:9px;}
.profile .tools input {max-width:260px;margin-left:auto;}
</style>
