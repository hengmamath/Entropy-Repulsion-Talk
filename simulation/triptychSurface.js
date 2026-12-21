import { size, sites, mask } from './triptych.js'

// Common orthographic camera for the three disk patches.
const stride=size+1, zoom=2, w=320*zoom, h=282*zoom
const base=194, unit=12.3, dx=8.35, dy=1.05
const cx=160, rx=.36*size*dx, ry=.36*size*dy
const x=new Float64Array(mask.length), ground=new Float64Array(mask.length)
for (const k of sites) {
  x[k]=zoom*(cx+dx*(k%stride-size/2))
  ground[k]=zoom*(base+dy*(Math.floor(k/stride)-size/2))
}

// Keep triangles with all three vertices in the disk. Use the other diagonal
// at a clipped corner to include the outermost lattice sites.
const faces=[]
for (let i=0;i<size;i++) for (let j=0;j<size;j++) {
  const a=i*stride+j,b=a+1,c=b+stride,d=a+stride
  if (mask[a] && mask[c]) {
    if (mask[b]) faces.push(a,b,c)
    if (mask[d]) faces.push(a,c,d)
  } else if (mask[b] && mask[d]) {
    if (mask[a]) faces.push(a,b,d)
    if (mask[c]) faces.push(b,c,d)
  }
}

export function makePatch(canvas,mean) {
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.scale(zoom,zoom)
  const surface=document.createElement('canvas')
  surface.width=w
  surface.height=h
  const raster=surface.getContext('2d')
  const image=raster.createImageData(w,h), rgba=image.data
  const buffer=new Float32Array(w*h), y=new Float64Array(mask.length)
  const level=base-mean*unit

  function face(a,b,c,z,lift) {
    const bx=x[b]-x[a], by=y[b]-y[a], ex=x[c]-x[a], ey=y[c]-y[a]
    const det=bx*ey-ex*by
    if (Math.abs(det)<1e-8) return
    const db=z[b]-z[a], dc=z[c]-z[a]
    const gx=(db*(ground[c]-ground[a])-dc*(ground[b]-ground[a]))/(dy*zoom)
    const gy=(dc*bx-db*ex)/(dx*zoom)
    const shade=.48+.49*(.64+.64*gx-.39*gy)/Math.hypot(1,gx,gy)
    const right=Math.ceil(Math.max(x[a],x[b],x[c]))
    const bottom=Math.min(h-1,Math.ceil(Math.max(y[a],y[b],y[c])))
    const left=Math.floor(Math.min(x[a],x[b],x[c]))
    // At a common projected pixel the highest intersection is nearest.
    for (let j=Math.max(0,Math.floor(Math.min(y[a],y[b],y[c])));j<=bottom;j++) {
      const u0=(j-y[a])*ex, v0=(j-y[a])*bx
      for (let i=left;i<=right;i++) {
        const u=((i-x[a])*ey-u0)/det, v=(v0-(i-x[a])*by)/det
        if (u<-.000001 || v<-.000001 || u+v>1.000001) continue
        const k=j*w+i, height=z[a]+lift+u*db+v*dc
        if (height<=buffer[k]) continue
        buffer[k]=height
        const s=shade+.033*(height-mean-lift)
        rgba[4*k]=height<0 ? 151+113*s : 1+158*s
        rgba[4*k+1]=height<0 ? 29+106*s : 67+162*s
        rgba[4*k+2]=height<0 ? 26+81*s : 78+139*s
        rgba[4*k+3]=255
      }
    }
  }
  return ({z, lift=0, mark})=>{
    for (const k of sites) y[k]=ground[k]-zoom*unit*(z[k]+lift)
    buffer.fill(-Infinity)
    rgba.fill(0)
    for (let i=0;i<faces.length;i+=3) face(faces[i],faces[i+1],faces[i+2],z,lift)
    raster.putImageData(image,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.beginPath()
    ctx.ellipse(cx,base,rx,ry,0,0,2*Math.PI)
    ctx.fillStyle='#f9d5af'
    ctx.fill()
    ctx.strokeStyle='#ce7738'
    ctx.lineWidth=1.4
    ctx.stroke()
    ctx.drawImage(surface,0,0,w/zoom,h/zoom)
    ctx.beginPath()
    ctx.ellipse(cx,base,rx,ry,0,0,Math.PI)
    ctx.strokeStyle='#ae4f20'
    ctx.lineWidth=2
    ctx.stroke()
    if (mark != null) {
      ctx.beginPath()
      ctx.arc(x[mark]/zoom,y[mark]/zoom,5.4,0,Math.PI*2)
      ctx.fillStyle='#132239'
      ctx.fill()
      ctx.strokeStyle='white'
      ctx.stroke()
      return
    }
    ctx.beginPath()
    ctx.moveTo(8,level)
    ctx.lineTo(312,level)
    ctx.setLineDash([6,4])
    ctx.lineWidth=3.3
    ctx.strokeStyle='rgba(255,255,255,.78)'
    ctx.stroke()
    ctx.lineWidth=1.7
    ctx.strokeStyle='#12456e'
    ctx.stroke()
    ctx.setLineDash([])
  }
}
