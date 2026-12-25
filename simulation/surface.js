import engine from './engine.js'
import { fieldRGB } from '../examples/gff/field.js'

// The full grid can be much denser than the projection. Rasterize the triangles
// into a depth buffer instead of outlining each cell with a fixed-width stroke.
export function freeSample(N, seed) {
  return engine.Spectral.get(N).sample(new engine.RNG(seed + '|free|' + N))
}

export function makeSurface(N, seed, free = freeSample(N, seed)) {
  let h = free
  let opacity = 255
  const x = new Float64Array(h.length), y = new Float64Array(h.length)
  // Keep a fixed scale throughout the lift. Retain contrast near zero and
  // reserve the darkest shades for the high peaks of the shifted sample.
  const colors = Array.from({length:3073}, (_,i) => fieldRGB(Math.asinh((i-1536)/288),Math.asinh(14/3)))
  const w=1200, height=1000
  const depth = new Float32Array(w*height)
  const image = new ImageData(w,height)
  const pixels = image.data
  let interiorDepth, interiorPixels
  let depthBuffer=depth, paint=pixels

  function triangle(a,b,c) {
    const ax=x[a], ay=y[a], az=h[a]
    const bx=x[b]-ax, by=y[b]-ay, bz=h[b]-az
    const cx=x[c]-ax, cy=y[c]-ay, cz=h[c]-az
    const det=bx*cy-by*cx
    if (det===0 || (det<0 && depthBuffer===depth)) return
    const dx=(bz*cy-cz*by)/det, dy=(cz*bx-bz*cx)/det
    const shade=.91-.22*Math.tanh(dx*3.4)+.08*Math.tanh(dy*18)
    const end=Math.min(w-1,Math.floor(Math.max(ax,x[b],x[c])))
    for(let i=Math.max(0,Math.ceil(Math.min(ax,x[b],x[c])));i<=end;i++) {
      // Intersect a vertical pixel column with the three edges.
      const ab=bx!==0 && (i-ax)*(i-x[b])<=0
      const ac=cx!==0 && (i-ax)*(i-x[c])<=0
      const bc=bx!==cx && (i-x[b])*(i-x[c])<=0
      const u=ab ? ay+(i-ax)*by/bx : ay+(i-ax)*cy/cx
      const v=bc ? y[b]+(i-x[b])*(cy-by)/(cx-bx) : ay+(i-ax)*cy/cx
      if (!(ab || ac) || !(bc || ac)) continue
      const bottom=Math.min(height-1,Math.floor(Math.max(u,v)))
      for(let j=Math.max(0,Math.ceil(Math.min(u,v)));j<=bottom;j++) {
        const k=j*w+i, z=az+dx*(i-ax)+dy*(j-ay)
        // At a common screen position, the higher intersection is nearer.
        if (z<=depthBuffer[k]) continue
        depthBuffer[k]=z
        const rgb=colors[Math.max(0,Math.min(3072,Math.round(z*96)+1536))]
        paint[4*k]=rgb[0]*shade
        paint[4*k+1]=rgb[1]*shade
        paint[4*k+2]=rgb[2]*shade
        paint[4*k+3]=opacity
      }
    }
  }
  // A horizontal disk hides the surface only where the surface lies below it.
  function drawWall({height:level,alpha,cy,rx,ry}) {
    for(let j=Math.max(0,Math.ceil(cy-ry));j<=Math.min(height-1,cy+ry);j++) for(let i=Math.ceil(600-rx);i<=600+rx;i++) {
      const u=(i-600)/rx, v=(j-cy)/ry, k=j*w+i, p=4*k
      if(u*u+v*v>1 || depth[k]>=level) continue
      const a=.92*alpha, b=(1-a)*pixels[p+3]/255
      pixels[p]=(a*128+b*pixels[p])/(a+b)
      pixels[p+1]=(a*184+b*pixels[p+1])/(a+b)
      pixels[p+2]=(a*172+b*pixels[p+2])/(a+b)
      pixels[p+3]=255*(a+b)
    }
  }
  return (canvas,angle,view) => {
    h = view?.field ?? free
    const base = view?.base ?? 480
    const unit = view?.unit ?? 20.6
    const slope = view?.slope ?? 11.6
    const scale = view?.scale ?? 26
    const mask = view?.mask
    const outer = view?.opacity ?? 255
    if(canvas.width!==w) { canvas.width=w; canvas.height=height }
    const cs=Math.cos(angle), sn=Math.sin(angle)
    depth.fill(-Infinity)
    pixels.fill(0)
    if(mask) {
      interiorDepth ??= new Float32Array(w*height)
      interiorPixels ??= new Uint8ClampedArray(pixels.length)
      interiorDepth.fill(-Infinity)
    }
    for(let i=0,k=0;i<=N;i++) for(let j=0;j<=N;j++,k++) {
      const a=(j/N-.5)*40,b=(i/N-.5)*40
      x[k]=600+unit*(cs*a-sn*b)
      y[k]=base+slope*(sn*a+cs*b)-scale*h[k]
    }
    for(let i=0;i<N;i++) for(let j=0;j<N;j++) {
      const k=i*(N+1)+j
      const inside = mask && (mask[k] || mask[k+1] || mask[k+N+1] || mask[k+N+2])
      opacity = inside ? 255 : outer
      depthBuffer = inside ? interiorDepth : depth
      paint = inside ? interiorPixels : pixels
      triangle(k,k+1,k+N+2)
      triangle(k,k+N+2,k+N+1)
    }
    // When the exterior turns translucent, keep the part of the interface
    // over the disk visible even when a foreground ridge is in the way.
    if(mask) for(let i=0;i<depth.length;i++) {
      if(interiorDepth[i]===-Infinity) continue
      const p=i*4
      const a=depth[i]>interiorDepth[i] ? outer/255 : 0
      for(let j=p;j<p+3;j++) pixels[j]=a*pixels[j]+(1-a)*interiorPixels[j]
      pixels[p+3]=255
    }
    if(view?.wall?.alpha>0) drawWall(view.wall)
    canvas.getContext('2d').putImageData(image,0,0)
  }
}
