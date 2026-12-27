// The height profile of Theorem 1 (ii) as a surface of revolution, drawn on canvas.
// The section through the centre is drawn by HeightProfile.vue on top of it.
import { layerWidth,bulkHeight,outside,heightProfile } from './scales.js'

const edge=1-layerWidth, sectors=120
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const radii=[...range(0,.72,8),...range(.72,edge,9).slice(1),1,...range(1,2,18).slice(1)]
// Circles and meridians, as on a globe, to show which way the surface bends.
const circles=new Set([radii[4],radii[8],radii[17],1,radii[21],radii[29]])
const lift=r=>bulkHeight*(r<=1?1:outside(r))
const quads=[]
for(let i=1;i<radii.length;i++)for(let j=0;j<sectors;j++){
  const p=2*Math.PI*j/sectors,q=2*Math.PI*(j+1)/sectors,r=(radii[i-1]+radii[i])/2,t=(p+q)/2
  quads.push({a:radii[i-1],b:radii[i],p,q,r,t,// Both neighbours draw a shared line, so the later one does not cover it.
    lines:[r>.3&&j%10===0&&'p',r>.3&&j%10===9&&'q',circles.has(radii[i])&&'b',circles.has(radii[i-1])&&'a'],depth:r*Math.sin(t)})
}
quads.sort((u,v)=>v.depth-u.depth)
const colours={ bulk:[182,212,231], rim:[163,63,28], out:[226,221,209], lift:[226,230,232] }

export function dome(canvas,width,above,height){
  const ctx=canvas.getContext('2d')
  canvas.width=2*width;canvas.height=2*(above+height)
  return ({P,tilt},{reach,ghost,cut})=>{
    ctx.setTransform(2,0,0,2,0,2*above)
    ctx.clearRect(0,-above,width,above+height)
    if(tilt<=0)return
    const put=(r,t,a,out=0)=>ctx.lineTo(...P(r*Math.cos(t),a,r*Math.sin(t)-out))
    const ring=(r,a,from=0,to=2*Math.PI)=>{ctx.beginPath();for(const t of range(from,to,90))put(r,t,a)}
    const paint=(fill,stroke,line=1)=>{
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
    }
    function facet(f,height,colour,alpha,b=f.b,out=0){
      const h0=height(f.a),h1=height(b),slope=(h0-h1)/(b-f.a)*.057
      const n=Math.hypot(slope,1),light=(-.5*slope*Math.cos(f.t)-.35*slope*Math.sin(f.t)+.8)/n
      const s=.84+.2*light
      const c='rgb('+colour.map(k=>Math.min(255,k*s)|0)+')'
      ctx.beginPath();put(f.a,f.p,h0,out);put(b,f.p,h1,out);put(b,f.q,h1,out);put(f.a,f.q,h0,out);ctx.closePath()
      ctx.globalAlpha=alpha;paint(c,alpha===1&&c,.7)
      const thin='rgb('+colour.map(k=>k*.72|0)+')'
      const ends={p:[f.a,f.p,h0,b,f.p,h1],q:[f.a,f.q,h0,b,f.q,h1],a:[f.a,f.p,h0,f.a,f.q,h0],b:[b,f.p,h1,b,f.q,h1]}
      for(const side of f.lines)if(side&&(side!=='b'||b===f.b)){
        const [r0,t0,a0,r1,t1,a1]=ends[side]
        ctx.beginPath();put(r0,t0,a0,out);put(r1,t1,a1,out);paint(null,thin,.8)
      }
      ctx.globalAlpha=1
    }
    ring(2,0);paint('#eef4f7','#104f7e',2)
    ring(1,0);paint('#f6d9c6','#a33f1c',2.4)
    if(reach>0){
      const tone=r=>r<edge?colours.bulk:r<1?colours.rim:colours.out
      // The side of the part drawn so far, so that it stands on the ground.
      if(reach<2){
        ctx.beginPath()
        for(const t of range(Math.PI,2*Math.PI,60))put(reach,t,heightProfile(reach))
        for(const t of range(2*Math.PI,Math.PI,60))put(reach,t,0)
        ctx.closePath()
        const side=ctx.createLinearGradient(P(-reach,0)[0],0,P(reach,0)[0],0)
        side.addColorStop(0,'#eef4f7');side.addColorStop(1,'#d3e0e7');paint(side)
      }
      const front=1-cut
      for(const f of quads)if(f.t<Math.PI&&f.a<reach)facet(f,heightProfile,tone(f.r),1,Math.min(f.b,reach))
      if(cut>0){
        ctx.beginPath()
        for(const r of range(-2,2,240))ctx.lineTo(...P(r,heightProfile(Math.abs(r))))
        ctx.closePath();paint('#e9f1f5')
      }
      if(front>0){
        for(const f of quads)if(f.t>Math.PI&&f.a<reach)facet(f,heightProfile,tone(f.r),front,Math.min(f.b,reach),.5*cut)
        ctx.globalAlpha=front*.6;ctx.setLineDash([5,5]);ring(1,0,Math.PI,2*Math.PI);paint(null,'#a33f1c',1.6);ctx.setLineDash([]);ctx.globalAlpha=1
      }
    }
    if(ghost>0)for(const f of quads)facet(f,lift,colours.lift,ghost)
  }
}
