<script setup>
import { ref,onMounted } from 'vue'
import engine from '../simulation/engine.js'
import { fieldRGB } from '../examples/gff/field.js'
// Independent, finite local examples only. The ring is chosen from the
// central half-square without observing either of the harmonic terms.
const size=24, stride=size+1, unit=6
const samples=Array.from({length:5},(_,i)=>{
  const f=engine.Spectral.get(size).sample(new engine.RNG('local-box|'+i))
  let k=6*stride+6
  for(let y=6;y<18;y++)for(let x=6;x<18;x++)if(f[y*stride+x]<f[k])k=y*stride+x
  return {f,k}
})
const root=ref()
onMounted(()=>{
  root.value.querySelectorAll('canvas').forEach((el,i)=>{
    const {f,k}=samples[i]
    const ctx=el.getContext('2d')
    ctx.scale(2,2)
    for(let y=0;y<stride;y++)for(let x=0;x<stride;x++){
      const rgb=fieldRGB(f[y*stride+x],5.5)
      ctx.fillStyle='rgb('+rgb.join(',')+')'
      ctx.fillRect(x*unit,y*unit,unit,unit)
    }
    ctx.strokeStyle='#24587b';ctx.lineWidth=1.8
    ctx.strokeRect(1,1,148,148)
    ctx.setLineDash([4,3])
    ctx.strokeRect(6*unit,6*unit,12*unit,12*unit)
    ctx.setLineDash([])
    ctx.beginPath();ctx.arc((k%stride+.5)*unit,(Math.floor(k/stride)+.5)*unit,5.75,0,2*Math.PI)
    ctx.strokeStyle='#142235';ctx.lineWidth=5.2;ctx.stroke()
    ctx.strokeStyle='#fff';ctx.lineWidth=2.3;ctx.stroke()
  })
})
</script>

<template>
  <figure class="local-minima" ref="root">
    <canvas v-for="(_,i) in samples" :key="i" width="300" height="300" role="img"
      :aria-label="'Independent zero-boundary sample '+(i+1)+' with its minimum in the dashed square marked'"/>
    <figcaption>Five local samples · Each mark gets its box’s share of the equilibrium mass of the union</figcaption>
  </figure>
</template>
<style scoped>
.local-minima {display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:9px 28px;margin:20px auto 0;}
.local-minima canvas {display:block;width:148px;height:148px;}
figcaption {text-align:center;width:100%;font-size:18px;}
</style>
