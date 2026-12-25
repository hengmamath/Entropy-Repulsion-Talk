import { size,mask } from './triptych.js'
import { rim,equilibrium,stride } from './projection.js'
const {psi,weights,cap,stepCost}=equilibrium()
const largest=Math.max(...weights),smallest=Math.min(...rim.map(k=>weights[k]))
// Choose one of each symmetry class nearest the sides, leaving the disk empty.
const west=rim.filter(k=>k>stride*size/2&&Math.abs(weights[k]-largest)<1e-9)
  .reduce((a,b)=>a%stride<b%stride?a:b)
const east=rim.filter(k=>k<stride*size/2&&Math.abs(weights[k]-smallest)<1e-9)
  .reduce((a,b)=>a%stride>b%stride?a:b)
export const energyAt=u=>cap+(1-u)*(1-u)*(stepCost-cap)

// Orthographic view of the actual discrete solution. At the second reveal the
// camera turns overhead. Heights disappear, leaving the weights on the rim.
export function surface(canvas){
  const ctx=canvas.getContext('2d')
  const ratio=2
  const W=428,H=332
  canvas.width=W*ratio;canvas.height=H*ratio
  ctx.scale(ratio,ratio)
  const x=new Float64Array(psi.length),y=x.slice(),f=x.slice()
  const n=size/2
  const probes=[[-9,9],[0,9],[0,0],[9,0],[9,-9]].map(([j,i])=>(i+n)*stride+j+n)
  const faces=[]
  for(let i=0;i<size;i++)for(let j=0;j<size;j++)faces.push(i*stride+j)
  function polygon(indices,fill,stroke,line=.7){
    ctx.beginPath()
    for(const k of indices)ctx.lineTo(x[k],y[k])
    ctx.closePath()
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineJoin='round';ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function disc(cx,cy,r,color){
    ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
  }
  return function render(position){
    const relax=Math.max(0,Math.min(1,position))
    const u=Math.max(0,position-1)
    const angle=.76*(1-u)**2,ax=Math.cos(angle),ay=Math.sin(angle)
    const rise=Math.sin(.35+(Math.PI/2-.35)*u),unit=6.08+.18*u
    ctx.clearRect(0,0,W,H)
    for(let i=0;i<=size;i++) for(let j=0;j<=size;j++){
      const k=i*stride+j
      f[k]=(1-relax)*mask[k]+relax*psi[k]
      x[k]=214+unit*((j-n)*ax-(i-n)*ay)
      y[k]=166+42*(1-u)**2+unit*rise*((j-n)*ay+(i-n)*ax)-111*(1-u)*f[k]
    }
    const corners=[0,size,f.length-1,f.length-stride]
    polygon(corners,'#e3eff7','#3b6a88',1.4)
    if (u<1){
      faces.sort((a,b)=>(Math.floor(a/stride)-Math.floor(b/stride))*ax+(a%stride-b%stride)*ay)
      for(const k of faces){
        const b=k+1,d=k+stride,c=d+1
        const high=(f[k]+f[b]+f[c]+f[d])/4
        const edge=(f[b]-f[d])*10
        const a=Math.max(0,Math.min(1,.55+edge*.21))
        const colour=high>.9999 ? '#ffd2a8' : 'rgb('+[154-high*60+49*a,194-high*37+26*a,212-high*49+22*a].join(',')+')'
        polygon([k,b,c,d],colour,colour,.65)
        if(k%stride%3===0||Math.floor(k/stride)%3===0){
          ctx.beginPath()
          ctx.moveTo(x[k],y[k])
          if(k%stride%3===0)ctx.lineTo(x[d],y[d])
          ctx.moveTo(x[k],y[k])
          if(Math.floor(k/stride)%3===0)ctx.lineTo(x[b],y[b])
          ctx.lineWidth=.62;ctx.strokeStyle=high>.9999?'rgba(150,65,20,.26)':'rgba(18,74,104,.39)';ctx.stroke()
        }
      }
      // The far edges lie behind the plateau.
      ctx.beginPath()
      for (const k of corners.slice(1)) ctx.lineTo(x[k],y[k])
      ctx.lineWidth=1.7;ctx.strokeStyle='#104f7e';ctx.stroke()
    }
    // Draw the unit shift at five actual sites. Only the arrows grow on
    // entry. The platform and its energy stay fixed until the first click.
    if(position<.12){
      ctx.save()
      ctx.globalAlpha=1-Math.max(0,position/.12)
      ctx.lineJoin='round'
      ctx.lineCap='round'
      const lift=111*Math.min(1,position+1)
      for(const k of probes){
        const base=y[k]+111,tip=base-lift
        if(lift>10){
          ctx.beginPath()
          ctx.moveTo(x[k],base);ctx.lineTo(x[k],tip)
          ctx.moveTo(x[k]-5,tip+9);ctx.lineTo(x[k],tip);ctx.lineTo(x[k]+5,tip+9)
          ctx.lineWidth=5;ctx.strokeStyle='#fffaf0';ctx.stroke()
          ctx.lineWidth=2.5;ctx.strokeStyle='#a33f1c';ctx.stroke()
        }
        disc(x[k],base,5.1,'white')
        disc(x[k],base,3.8,'#104f7e')
      }
      ctx.textAlign='center'
      ctx.font='600 25px "STIX Two Text", serif'
      ctx.fillStyle='#a33f1c'
      ctx.fillText('+1',214,49)
      ctx.restore()
    }
    if(u>0){
      ctx.globalAlpha=u
      if(u>.73){
        const blend=(u-.73)/.27
        ctx.globalAlpha=blend*blend*(3-2*blend)
        polygon(corners,'#e8f1f6','#104f7e',1.6)
        disc(214,166+42*(1-u)**2-111*(1-u),.36*size*unit,'#ffead9')
        for(const k of faces) if(k%stride && k>=stride)disc(x[k],y[k],.94,mask[k]?'#e9af8b':'#b5cedc')
      }
      ctx.globalAlpha=u
      for(const k of rim)disc(x[k],y[k],3.48*Math.sqrt(weights[k]/largest),'#a33f1c')
      if (u>.915) {
        ctx.save()
        ctx.globalAlpha=(u-.915)/.085
        ctx.font='500 19px Inter, sans-serif'
        ctx.lineJoin='round'
        ctx.textBaseline='middle'
        for(const [k,left] of [[west,true],[east,false]]){
          const dir=left?-1:1
          const tx=left?56:372,ty=left?218:78
          ctx.textAlign=left?'right':'left'
          ctx.beginPath()
          ctx.moveTo(tx,ty)
          ctx.lineTo(x[k]+dir*30,ty)
          ctx.lineTo(x[k]+dir*4,y[k]-dir*4)
          ctx.strokeStyle='#fffdf9'
          ctx.lineWidth=4.2
          ctx.stroke()
          ctx.strokeStyle='#853211'
          ctx.lineWidth=1.4
          ctx.stroke()
          ctx.fillStyle='#8f3414'
          ctx.fillText((100*weights[k]).toFixed(2)+'%',tx+dir*2,ty,53)
        }
        ctx.restore()
      }
      ctx.globalAlpha=1
    }
  }
}
