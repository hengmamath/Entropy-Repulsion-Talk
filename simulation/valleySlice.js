// One row of the actual disk, through the global minimum. First trace
// the row in the camera's final view, then isolate that section.
// Only the second gesture changes values. Its vertical scale is fixed.
import { valleyView, valleyAnchor, panel } from './diskView.js'
import { size,sites,mN } from './triptych.js'
import { imin,stride,valley } from './projection.js'

export const row=sites.filter(k=>Math.floor(k/stride)===Math.floor(imin/stride))
const width=429, height=378
const part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
const interp=(t,a,b)=>(1-t)*a+t*b
const smooth=t=>t*t*(3-2*t)
export function sliceView(canvas){
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2)
  const original=document.createElement('canvas')
  const render=valleyView(original)
  render()
  const screen=(k,z)=>{
    const [x,y]=valleyAnchor(k,z)
    return [width/2+(x-panel/2)*1.70,204+(y-panel/2)*1.70]
  }
  const anchors=new Map(row.map(k=>[k,screen(k,valley[k])]))
  ctx.lineJoin='round';ctx.lineCap='round'
  function line(points,colour,weight,dash=[]){
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.strokeStyle=colour
    ctx.lineWidth=weight
    ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([])
  }
  function point(x,y,r,colour){
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI)
    ctx.fillStyle=colour;ctx.fill()
  }
  return (position,pose)=>{
    if(pose)render(pose)
    const focus=smooth(part(position,.50,.94)),alpha=smooth(part(position,0,.13))
    const remove=smooth(part(position,.34,.50))
    const lift=part(position,1,2)*mN
    const x=k=>interp(focus,anchors.get(k)[0],width/2+13.2*(k%stride-size/2))
    const y=(k,amount=lift)=>interp(focus,anchors.get(k)[1],229-22.2*(valley[k]+amount))
    ctx.clearRect(0,0,width,height)
    if(remove<1){
      const side=1.70*panel
      ctx.globalAlpha=(1-remove)*(1-.48*alpha);ctx.drawImage(original,(width-side)/2,204-side/2,side,side)
    }
    if(!alpha){ctx.globalAlpha=1;return}
    ctx.globalAlpha=alpha
    const zero=[row[0],row.at(-1)].map((k,i)=>{
      const [u,v]=screen(k,0)
      return [interp(focus,u,i ? 416 : 24),interp(focus,v,229)]
    })
    line(zero,'#fff',5)
    line(zero,'#ad471e',2.5)
    ctx.font='500 20px Inter, sans-serif'
    ctx.textAlign='right'
    ctx.fillStyle='#a33f1c';ctx.fillText('0',zero[0][0]-7,zero[0][1]+7)
    ctx.textAlign='start'
    if(lift>0){
      ctx.globalAlpha=.7*part(lift,0,1.7)
      line(row.map(k=>[x(k),y(k,0)]),'#73889a',1.8,[4,4])
      ctx.globalAlpha=1
    }
    const trace=row.map(k=>[x(k),y(k)])
    line(trace,'#fff',5.8)
    line(trace,'#0b537f',2.5)
    for(const k of row)point(x(k),y(k),3.5,'#0d527c')
    point(x(imin),y(imin),7.7,'white')
    point(x(imin),y(imin),5.75,'#132239')
    if(lift>2.4){
      ctx.globalAlpha=part(lift,2.4,3.5)
      const a=y(imin)+10,b=y(imin,0)-6,mid=(a+b)/2,l=x(imin)
      line([[l,b],[l,a]],'#38556c',1.6)
      line([[l-5,a+8],[l,a],[l+5,a+8]],'#38556c',1.9)
      ctx.fillStyle='#132239';ctx.font='500 19px Inter, sans-serif'
      ctx.textAlign='right'
      ctx.fillText('+'+lift.toFixed(2),l-14,mid+6)
      ctx.textAlign='start'
    }
    ctx.globalAlpha=1
  }
}
