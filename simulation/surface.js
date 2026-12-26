import engine from './engine.js'
import { fieldRGB } from '../examples/gff/field.js'

// The full grid can be much denser than the projection. Rasterize the triangles
// into a depth buffer instead of outlining each cell with a fixed-width stroke.
export function freeSample(N, seed) {
  return engine.Spectral.get(N).sample(new engine.RNG(seed + '|free|' + N))
}

// Perspective view of the square, which is 40 wide, from a viewer at distance eye from its centre.
// Nearness increases towards the viewer and is linear on the canvas along every flat piece.
const rise = 1.564 // Length of one unit of height on the same scale.
export function projection({angle,sine,cosine,unit,base,eye}) {
  const cs=Math.cos(angle), sn=Math.sin(angle)
  return (a,b,height) => {
    const front=sn*a+cs*b, up=rise*height
    const nearness=eye/(eye-cosine*front-sine*up)
    return {x:600+unit*nearness*(cs*a-sn*b), y:base+unit*nearness*(sine*front-cosine*up), nearness}
  }
}

export function makeSurface(N, seed, free = freeSample(N, seed)) {
  let h = free
  let opacity = 255
  const x = new Float64Array(h.length), y = new Float64Array(h.length), q = new Float64Array(h.length)
  // Keep a fixed scale throughout the lift. Retain contrast near zero and
  // reserve the darkest shades for the high peaks of the shifted sample.
  const colors = Array.from({length:3073}, (_,i) => fieldRGB(Math.asinh((i-1536)/288),Math.asinh(14/3)))
  const w=1200, height=1000
  const depth = new Float32Array(w*height)
  const image = new ImageData(w,height)
  const pixels = image.data
  let interiorDepth, interiorPixels
  let depthBuffer=depth, paint=pixels
  let camera
  // In perspective the surface is drawn in strips from near to far. In every column of pixels these
  // hold the rows that the finished strips cover without a gap. Later strips can skip them.
  const from=new Int16Array(w).fill(height), to=new Int16Array(w).fill(-1)
  const nextFrom=from.slice(), nextTo=to.slice()

  // The light comes from the left. In perspective the underside lies in shadow, and pieces
  // seen edge-on, less than a pixel wide, are lit less sharply so that they do not sparkle.
  function light(dx,dy,det,nearness,qx) {
    if (!camera) return .91-.22*Math.tanh(dx*3.4)+.08*Math.tanh(dy*18)
    const soft=Math.abs(det)/(Math.abs(det)+8)
    const slant=Math.abs(camera.sine)*camera.eye/rise*qx/nearness**2
    return (.91+soft*(.08*Math.tanh(dy*18)-.22*Math.tanh(slant*3.4)))*(det<0 ? .9 : 1)
  }

  function triangle(a,b,c) {
    const ax=x[a], ay=y[a], az=h[a]
    const bx=x[b]-ax, by=y[b]-ay, bz=h[b]-az
    const cx=x[c]-ax, cy=y[c]-ay, cz=h[c]-az
    const det=bx*cy-by*cx
    if (det===0 || (det<0 && !camera && depthBuffer===depth)) return
    const dx=(bz*cy-cz*by)/det, dy=(cz*bx-bz*cx)/det
    const aq=q[a], bq=q[b]-aq, cq=q[c]-aq
    const qx=(bq*cy-cq*by)/det, qy=(cq*bx-bq*cx)/det
    let shade=0
    const end=Math.min(w-1,Math.floor(Math.max(ax,x[b],x[c])))
    for(let i=Math.max(0,Math.ceil(Math.min(ax,x[b],x[c])));i<=end;i++) {
      // Intersect a vertical pixel column with the three edges.
      const ab=bx!==0 && (i-ax)*(i-x[b])<=0
      const ac=cx!==0 && (i-ax)*(i-x[c])<=0
      const bc=bx!==cx && (i-x[b])*(i-x[c])<=0
      const u=ab ? ay+(i-ax)*by/bx : ay+(i-ax)*cy/cx
      const v=bc ? y[b]+(i-x[b])*(cy-by)/(cx-bx) : ay+(i-ax)*cy/cx
      if (!(ab || ac) || !(bc || ac)) continue
      const top=Math.max(0,Math.ceil(Math.min(u,v))), bottom=Math.min(height-1,Math.floor(Math.max(u,v)))
      if (top>bottom) continue
      if (nextTo[i]<0) { nextFrom[i]=top; nextTo[i]=bottom }
      else if (top<=nextTo[i]+1 && bottom>=nextFrom[i]-1) {
        if (top<nextFrom[i]) nextFrom[i]=top
        if (bottom>nextTo[i]) nextTo[i]=bottom
      }
      for(let j=top;j<=bottom;j++) {
        if (j>=from[i] && j<=to[i]) { j=to[i]; continue }
        const k=j*w+i, nearness=aq+qx*(i-ax)+qy*(j-ay)
        if (nearness<=depthBuffer[k]) continue
        depthBuffer[k]=nearness
        shade ||= light(dx,dy,det,aq,qx)
        const z=az+dx*(i-ax)+dy*(j-ay)
        const rgb=colors[Math.max(0,Math.min(3072,Math.round(z*96)+1536))]
        paint[4*k]=rgb[0]*shade
        paint[4*k+1]=rgb[1]*shade
        paint[4*k+2]=rgb[2]*shade
        paint[4*k+3]=opacity
      }
    }
  }
  // A horizontal disk hides the surface only where the surface lies behind it.
  // Each row of pixels meets the plane of the disk along one line parallel to the canvas.
  function drawWall({height:level,alpha:a,radius}) {
    const {sine,cosine,unit,base,eye}=camera, up=rise*level
    for(let j=0;j<height;j++) {
      const v=(base-j)/unit
      const front=(eye*cosine*up-v*(eye-sine*up))/(eye*sine-v*cosine)
      if(!(Math.abs(front)<radius)) continue
      const nearness=eye/(eye-cosine*front-sine*up), reach=unit*nearness*Math.sqrt(radius**2-front**2)
      for(let i=Math.max(0,Math.ceil(600-reach));i<=Math.min(w-1,600+reach);i++) {
        const k=j*w+i, p=4*k
        if(depth[k]>=nearness) continue
        const b=(1-a)*pixels[p+3]/255
        pixels[p]=(a*128+b*pixels[p])/(a+b)
        pixels[p+1]=(a*184+b*pixels[p+1])/(a+b)
        pixels[p+2]=(a*172+b*pixels[p+2])/(a+b)
        pixels[p+3]=255*(a+b)
      }
    }
  }
  return (canvas,angle,view) => {
    h = view?.field ?? free
    camera = view?.camera
    const place = camera && projection(camera)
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
      if(place) {
        const p=place(a,b,h[k])
        x[k]=p.x; y[k]=p.y; q[k]=p.nearness
        continue
      }
      x[k]=600+unit*(cs*a-sn*b)
      y[k]=base+slope*(sn*a+cs*b)-scale*h[k]
      q[k]=h[k] // At a common screen position, the higher point is nearer.
    }
    const across = place && Math.abs(sn)>Math.abs(cs)
    const flipRows = place && cs>0, flipColumns = place && sn>0
    from.fill(height)
    to.fill(-1)
    nextFrom.fill(height)
    nextTo.fill(-1)
    for(let u=0;u<N;u++) for(let v=0;v<N;v++) {
      if (place && v===0) {
        from.set(nextFrom)
        to.set(nextTo)
      }
      const row=across?v:u, column=across?u:v
      const k=(flipRows?N-1-row:row)*(N+1)+(flipColumns?N-1-column:column)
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
    // Tell whether the surface hides a point of the drawing.
    return ({x,y,nearness}) => depth[Math.round(y)*w+Math.round(x)]>nearness
  }
}
