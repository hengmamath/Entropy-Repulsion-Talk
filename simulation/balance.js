import engine from './engine.js'

// Project out the common Gaussian component in the Dirichlet inner product.
// At fixed common height the remaining field has the same law for all lifts.
const n = 24, stride = n + 1
const disk = engine.shapeMask(n, 'disk')
const { f, energy } = engine.capacity(disk, n)
const weights = f.map((v,k) => disk[k]
  ? (v - (f[k-1]+f[k+1]+f[k-stride]+f[k+stride])/4)/energy : 0)

function sample(id) {
  const field = engine.Spectral.get(n).sample(new engine.RNG('balance|'+id))
  const common = weights.reduce((sum,w,k) => sum + w*field[k], 0)
  const residual = field.map((v,k) => v - common*f[k])
  let low = -1
  for (let k=0; k<disk.length; k++)
    if (disk[k] && (low < 0 || residual[k]<residual[low])) low = k
  return { id, residual, low, min: residual[low] }
}

export const patterns = Array.from({ length: 100 }, (_,i) => sample(i+1))
export const count = lift => patterns.filter(p => p.min+lift >= 0).length

// Only the patch over the disk is drawn. Camera, lighting and vertical
// scale stay fixed. Cache the visible triangles in a depth buffer.
const zoom = 3, w = 470*zoom, h = 260*zoom
const cx = 246, base = 165, unit = 15.5
const dx = 20.5, dy = 2.25, rx = .36*n*dx, ry = .36*n*dy
const X = k => cx+(k%stride-n/2)*dx
const Y = k => base+(Math.floor(k/stride)-n/2)*dy
function mesh({ residual }) {
  const zbuf = new Float32Array(w*h).fill(-Infinity)
  const light = new Float32Array(w*h)
  const x = residual.map((_,k) => X(k)*zoom)
  const y = residual.map((z,k) => (Y(k)-unit*z)*zoom)
  function face(a,b,c) {
    if (!disk[a] || !disk[b] || !disk[c]) return
    const bx=x[b]-x[a], by=y[b]-y[a], ex=x[c]-x[a], ey=y[c]-y[a]
    const det=bx*ey-by*ex
    if (Math.abs(det)<1e-9) return
    const db=residual[b]-residual[a], dc=residual[c]-residual[a]
    const gx=(db*(Y(c)-Y(a))-dc*(Y(b)-Y(a)))/dy
    const gy=(dc*bx-db*ex)/(dx*zoom)
    const shade=.52+.46*(.63+.62*gx-.37*gy)/Math.hypot(1,gx,gy)
    const right=Math.ceil(Math.max(x[a],x[b],x[c]))
    const bottom=Math.ceil(Math.max(y[a],y[b],y[c]))
    for (let j=Math.floor(Math.min(y[a],y[b],y[c]));j<=bottom;j++)
      for (let i=Math.floor(Math.min(x[a],x[b],x[c]));i<=right;i++) {
        const u=((i-x[a])*ey-(j-y[a])*ex)/det
        const v=((j-y[a])*bx-(i-x[a])*by)/det
        if (u<-.00001 || v<-.00001 || u+v>1.00001) continue
        const k=j*w+i, z=residual[a]+u*db+v*dc
        if (z>zbuf[k]) { zbuf[k]=z; light[k]=shade }
      }
  }
  for (let i=0;i<n;i++) for (let j=0;j<n;j++) {
    const a=i*stride+j, b=a+1, c=b+stride, d=a+stride
    if (disk[a] && disk[c]) { face(a,b,c); face(a,c,d) }
    else { face(a,b,d); face(b,c,d) }
  }
  const sheet=document.createElement('canvas')
  sheet.width=w
  sheet.height=h
  const ctx=sheet.getContext('2d')
  const image=ctx.createImageData(w,h), data=image.data
  const visible=[]
  for (let k=0;k<zbuf.length;k++) if (Number.isFinite(zbuf[k])) visible.push(k)
  return lift => {
    for (const k of visible) {
      const s=light[k], neg=zbuf[k]+lift<0
      data[4*k]=neg ? 149+104*s : 4+151*s
      data[4*k+1]=neg ? 26+120*s : 75+155*s
      data[4*k+2]=neg ? 27+80*s : 85+125*s
      data[4*k+3]=255
    }
    ctx.putImageData(image,0,0)
    return sheet
  }
}

export function renderer(canvas, pattern) {
  const sheet=mesh(pattern)
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.scale(zoom,zoom)
  function line(x,y,u,v,color,width=1.5) {
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(u,v)
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke()
  }
  return lift => {
    const mean=base-unit*lift
    ctx.clearRect(0,0,470,260)
    ctx.beginPath()
    ctx.ellipse(cx,base,rx,ry,0,0,2*Math.PI)
    ctx.fillStyle='#f9d6af'
    ctx.fill()
    ctx.strokeStyle='#bf672a'
    ctx.lineWidth=1.4
    ctx.stroke()
    ctx.drawImage(sheet(lift),0,mean-base,470,260)
    // A translucent wall lets the audience see the offending valleys.
    ctx.beginPath()
    ctx.ellipse(cx,base,rx,ry,0,0,Math.PI)
    ctx.strokeStyle='#a33f1c'
    ctx.lineWidth=2.2
    ctx.stroke()
    line(48,base,68,base,'#a33f1c',2)
    if (lift>.01) {
      line(53,mean,53,base,'#104f7e')
      line(48,mean,68,mean,'#104f7e',2)
      ctx.setLineDash([6,5])
      line(68,mean,cx+rx,mean,'#ffffffbf',3.5)
      line(68,mean,cx+rx,mean,'#104f7e',1.8)
      ctx.setLineDash([])
      ctx.font='600 16px Inter, sans-serif'
      ctx.textAlign='right'
      ctx.fillStyle='#104f7e'
      ctx.fillText('+'+lift.toFixed(1),44,mean+5)
    }
    // Pin the actual lowest lattice site, even when hidden by a ridge.
    const low=pattern.low, minimum=pattern.min+lift
    const x=X(low), y=Y(low)-unit*minimum
    ctx.beginPath()
    ctx.arc(x,y,4.4,0,2*Math.PI)
    ctx.fillStyle=minimum<0 ? '#ab2327' : '#085c50'
    ctx.fill()
    ctx.strokeStyle='white'
    ctx.lineWidth=1.8
    ctx.stroke()
  }
}
