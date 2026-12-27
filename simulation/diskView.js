import { size, sites, mask } from './triptych.js'
import { stride, rim, valley, imin } from './projection.js'
import { fieldRGB } from '../examples/gff/field.js'

export const panel = 216
export const splitPose = { start:52, az:28, el:30 }
export const valleyPose = { start:-56, az:-32, el:22 }
const half = panel/2, unit = 5.4, pitch2D = 5.5
const coords = sites.map(k=>[k%stride-size/2,Math.floor(k/stride)-size/2])
const index = new Map(sites.map((site,i)=>[site,i]))
const border = rim.map(site=>index.get(site))
const table = Array.from({length:2201},(_,i)=>fieldRGB((i-1100)/200,5.5))

export function siteAt(x,y) {
  const i=Math.round((x-half+.25)/pitch2D)+size/2
  const j=Math.round((y-half+.25)/pitch2D)+size/2
  const k=j*stride+i
  return mask[k]?k:null
}

// Orthographic camera. Increasing depth points towards the viewer.
export function mesh(coords) {
  const pitch = size+1
  const at = new Map(coords.map(([x,y],i)=>[x+pitch*y,i]))
  const faces = []
  for (const [x,y] of coords) {
    const k=x+pitch*y
    const [a,b,c,d]=[k,k+1,k+pitch+1,k+pitch].map(q=>at.get(q))
    if (c!=null) {
      if(b!=null) faces.push([a,b,c])
      if(d!=null) faces.push([a,c,d])
    } else if(b!=null && d!=null) faces.push([a,b,d])
    // At a clipped top left corner the origin of this square is absent.
    if (at.get(k-1)==null && d!=null && at.has(k+pitch-1)) faces.push([a,d,at.get(k+pitch-1)])
  }
  return faces
}
export function project(coords,values,azimuth,elevation,vertical) {
  const rad=Math.PI/180, ca=Math.cos(rad*azimuth), sa=Math.sin(rad*azimuth)
  const se=Math.sin(rad*elevation), ce=Math.cos(rad*elevation)
  return coords.map(([x,y],i)=>{
    const v=sa*x+ca*y, z=vertical*values[i]
    return [ca*x-sa*y,se*v-ce*z,ce*v+se*z]
  })
}
export function hidden(points,faces,probe){
  const [u,v,d]=points[probe]
  for(const face of faces){
    if(face.includes(probe))continue
    const [a,b,c]=face.map(i=>points[i])
    const x=b[0]-a[0],y=b[1]-a[1],X=c[0]-a[0],Y=c[1]-a[1],det=x*Y-X*y
    if(Math.abs(det)<1e-9)continue
    const l=((u-a[0])*Y-(v-a[1])*X)/det,m=((v-a[1])*x-(u-a[0])*y)/det
    if(l>=0&&m>=0&&l+m<=1&&a[2]+l*(b[2]-a[2])+m*(c[2]-a[2])>d+1e-6)return true
  }
  return false
}

const faces=mesh(coords)

// All four surfaces use the same orthographic camera and height units.
// Depth-test triangles, including the underside of the surface. Colour
// interpolates in height and lighting depends only on the triangle normal.
export function diskRenderer(canvas, dpi=2) {
 const W=panel*dpi
 canvas.width=canvas.height=W
 const ctx=canvas.getContext('2d')
 const rgba=ctx.createImageData(W,W), pixels=rgba.data
 const depth=new Float32Array(W*W)
 const origin=W*.5
 ctx.scale(dpi,dpi)
 const s=unit
 function rimDots(x,y,alpha){
   ctx.globalAlpha=alpha
   ctx.beginPath()
   ctx.arc(x,y,1.85,0,Math.PI*2)
   ctx.strokeStyle='white';ctx.lineWidth=1.25;ctx.stroke()
   ctx.fillStyle='#08685b';ctx.fill()
   ctx.globalAlpha=1
 }
 const xy=new Float32Array(coords.length*3)
 return (field,idx,pose,site,top=false,compareRims=false)=>{
  const k=index.get(site)
  const showRim=compareRims ? idx===0||idx===3 : idx===3&&border.includes(k)
  const values=sites.map(j=>field[j])
  if(top){
    ctx.clearRect(0,0,W,W)
    const p=pitch2D, cell=p*dpi
    for(let j=0;j<coords.length;j++){
      const [x,y]=coords[j],color=fieldRGB(values[j],5.5)
      ctx.fillStyle='rgb('+color.join(',')+')'
      ctx.fillRect((Math.floor(origin-cell/2)+x*cell)/dpi,(Math.floor(origin-cell/2)+y*cell)/dpi,p,p)
    }
    if(showRim)for(const j of border)
      rimDots(half+coords[j][0]*p-.25,half+coords[j][1]*p-.25,1)
    return {x:half+coords[k][0]*p-.25,y:half+coords[k][1]*p-.25,hidden:false}
  }
  const {az,el:tilt}=pose
  const pts=project(coords,values,az,tilt,2.25)
  const sc=dpi*s
  for(let j=0;j<pts.length;j++){
   xy[3*j]=origin+pts[j][0]*sc
   xy[3*j+1]=origin+pts[j][1]*sc
   xy[3*j+2]=pts[j][2]
  }
  pixels.fill(0);depth.fill(-Infinity)
  for(const [a,b,c] of faces) {
    const ax=xy[a*3],ay=xy[a*3+1],bx=xy[b*3],by=xy[b*3+1],cx=xy[c*3],cy=xy[c*3+1]
    const left=Math.max(0,Math.floor(Math.min(ax,bx,cx))),right=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)))
    const low=Math.max(0,Math.floor(Math.min(ay,by,cy))),high=Math.min(W-1,Math.ceil(Math.max(ay,by,cy)))
    const u=bx-ax,v=by-ay,U=cx-ax,V=cy-ay,det=u*V-v*U
    if(Math.abs(det)<1e-5)continue
    const ud=u/det,vd=v/det,Ud=U/det,Vd=V/det
    const d=xy[a*3+2],db=xy[b*3+2]-d,dc=xy[c*3+2]-d
    const h=values[a],dh=values[b]-h,Dh=values[c]-h
    const x=coords[a][0],y=coords[a][1],dx=coords[b][0]-x,dy=coords[b][1]-y,DX=coords[c][0]-x,DY=coords[c][1]-y
    const gx=(dh*DY-Dh*dy)*2.25,gy=(Dh*dx-dh*DX)*2.25
    const light=.77+.29*(.82+.52*gx+.24*gy)/Math.sqrt(1+gx*gx+gy*gy)
    for(let j=low;j<=high;j++){
     const B=(j+.5-ay)*Ud,C=(j+.5-ay)*ud
     for(let i=left;i<=right;i++){
       const l=(i+.5-ax)*Vd-B,m=C-(i+.5-ax)*vd
       if(l<-.00001||m<-.00001||l+m>1.00001)continue
       const q=j*W+i,dist=d+l*db+m*dc
       if(dist<=depth[q])continue
       depth[q]=dist
       const z=h+l*dh+m*Dh
       const rgb=table[Math.min(2200,Math.max(0,Math.round(z*200)+1100))]
       let shade=light
       if(idx===1||idx===2){
        const a=x+dx*l+DX*m,b=y+dy*l+DY*m
        const grid=Math.min(Math.abs(a-3*Math.round(a/3)),Math.abs(b-3*Math.round(b/3)))
        shade*=1-Math.max(0,.26-grid*1.85)
       }
       pixels[4*q]=rgb[0]*shade;pixels[4*q+1]=rgb[1]*shade;pixels[4*q+2]=rgb[2]*shade;pixels[4*q+3]=255
     }
    }
  }
  ctx.putImageData(rgba,0,0)
  // Contrast the constant component with height zero on the back rim.
  if(idx===1){
   ctx.beginPath()
   ctx.ellipse(half,half,s*(.36*size),s*(.36*size)*Math.sin(tilt*Math.PI/180),0,Math.PI,2*Math.PI)
   ctx.setLineDash([4,3]);ctx.strokeStyle='#657d90';ctx.lineWidth=1.2;ctx.stroke();ctx.setLineDash([])
   ctx.font='15px Inter, sans-serif';ctx.textAlign='center';ctx.fillStyle='#475c70'
   ctx.fillText('0',half,half-s*(.36*size)*Math.sin(tilt*Math.PI/180)-4)
  }
  if(showRim){
    for(const j of border){
      const x=xy[3*j],y=xy[3*j+1]
      const behind=depth[Math.floor(y)*W+Math.floor(x)]>xy[3*j+2]+.6
      rimDots(x/dpi,y/dpi,behind ? .35 : 1)
    }
  }
  return {x:xy[3*k]/dpi, y:xy[3*k+1]/dpi, hidden:hidden(pts,faces,k)}
 }
}

// The turn and the first frame of the cross-section share the exact
// same surface and endpoint. Mark the true minimum, not a local minimum.
export function valleyView(canvas) {
  const render=diskRenderer(canvas,3)
  const ctx=canvas.getContext('2d')
  return (pose=valleyPose)=>{
    const p=render(valley,0,pose,imin)
    ctx.beginPath()
    ctx.arc(p.x,p.y,5.7,0,Math.PI*2)
    ctx.strokeStyle='white';ctx.lineWidth=3.3;ctx.stroke()
    ctx.strokeStyle='#132239';ctx.lineWidth=1.6;ctx.stroke()
    ctx.beginPath();ctx.arc(p.x,p.y,1.7,0,Math.PI*2)
    ctx.fillStyle='#132239';ctx.fill()
  }
}

// Coordinates in the same orthographic projection, including the zero level.
export function valleyAnchor(site,height){
  const [[x,y]]=project([coords[index.get(site)]],[height],valleyPose.az,valleyPose.el,2.25)
  return [half+unit*x,half+unit*y]
}
