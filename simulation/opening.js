import { freeSample, makeSurface } from './surface.js'
import engine from './engine.js'

export const wallTime = 3
export const chainTime = 4
const liftTime = 10
export const duration = 20
export const fps = 30
const home = .67
const clamp = v => Math.min(1, Math.max(0,v))
function ease(v) {
  const u=clamp(v)
  return u*u*(3-2*u)
}
// Ramp up and down over the first and last 10% of the turn.
function turn(v) {
  v = clamp(v)
  if (v < .1) return 5*v*v/.9
  if (v > .9) return 1-5*(1-v)*(1-v)/.9
  return (v-.05)/.9
}

// Mean draws per site at 4, 6, 7, 8, 9, 10 and 20 s: 0, 1, 2, 3, 5, 10, 512.
// The playback rate is continuous, including at the start of the chain.
function updatesPerSite(t) {
  const s = t-chainTime
  if (s <= 2) return s*s/4
  if (s <= 4) return s-1
  if (t <= liftTime) return s-1+(s-4)**2+Math.max(0,s-5)**2
  const u = t-liftTime
  return 10+7*u+4.32*u*u
}

export function openingModel(N,seed) {
  const mask = engine.shapeMask(N,'disk')
  const radius=.36*N, width=N+1
  const free = freeSample(N,seed)
  const {min} = engine.fieldExtremes(free,N,mask)
  const field = free.slice()
  const scan = new engine.RNG(seed+'|scan|'+N)
  const bath = new engine.RNG(seed+'|wallA|'+N)
  const sites = (N-1)**2
  let updates = 0
  const insideCount = mask.reduce((a,b)=>a+b,0)
  const outsideCount = sites-insideCount
  function snapshot(field) {
    let inside=0, outside=0
    const below=[]
    for(let i=1;i<N;i++) for(let j=1;j<N;j++){
      const k=i*width+j
      if(mask[k]) {
        inside+=field[k]
        if(field[k]<0) below.push(k)
      }
      else outside+=field[k]
    }
    return {field, below, updates, perSite:updates/sites, inside:inside/insideCount, outside:outside/outsideCount}
  }
  const samples=[snapshot(free)]
  function sampleAt(index) {
    // Only the playback rate changes. Run every intermediate local update.
    // Cache actual states so backward seeks and presenter views agree.
    while(samples.length<=index) {
      const target=Math.round(sites*updatesPerSite(chainTime+samples.length/fps))
      for (;updates<target;updates++) {
        const pick=Math.floor(scan.u()*sites)
        const k=(1+Math.floor(pick/(N-1)))*width+1+pick%(N-1)
        engine.heatBath(field,mask,bath,0,k,width)
      }
      samples.push(snapshot(field.slice()))
    }
    return samples[index]
  }
  function frame(t) {
    // Reveal the footprint only once the disk reaches height zero.
    const contact = chainTime-.15
    const placement = ease((t-wallTime)/(contact-wallTime))
    const returnToSide = ease((t-liftTime)/1.5)
    const focus = placement-returnToSide
    const base = 480-40*focus+22*returnToSide
    const slope = 11.6+4.8*focus-3.9*returnToSide, scale = 26-9*focus
    const angle = home+Math.PI/4*turn(t/wallTime)
    const dx=20.6*40/N, dy=slope*40/N
    const index = Math.max(0,Math.floor((Math.min(t,duration)-chainTime)*fps+1e-6))
    return {
      ...sampleAt(index), angle, base, scale, slope,
      diskY:base+scale*(1-placement)*(Math.abs(min)+2),
      dx, dy, rx:dx*radius, ry:dy*radius,
      wallAlpha:ease((t-wallTime)/.35), focus,
      projectionAlpha:ease((t-contact)/(chainTime-contact))
    }
  }
  return {free,mask,frame}
}

// Orthogonal projection along the height axis. Use the surface's exact
// lattice basis, so even a site hidden behind a peak has a visible footprint.
function drawWall(ctx,N,view) {
  const {rx,ry,dx,dy,diskY,angle,below,wallAlpha} = view
  ctx.save()
  ctx.globalAlpha=wallAlpha
  ctx.translate(600,diskY)
  const disk=new Path2D()
  disk.ellipse(0,0,rx,ry,0,0,2*Math.PI)
  ctx.fillStyle='rgba(28,119,106,.055)'
  ctx.fill(disk)
  ctx.lineWidth=8
  ctx.strokeStyle='rgba(255,253,245,.85)'
  ctx.stroke(disk)
  ctx.strokeStyle='#105b54'
  ctx.lineWidth=4
  ctx.setLineDash([11,8])
  ctx.stroke(disk)
  ctx.setLineDash([])
  ctx.beginPath()
  ctx.ellipse(0,0,rx,ry,0,0,Math.PI)
  ctx.stroke()

  // Draw the sites last so the rim does not cover edge sites. Enlarge
  // sparse marks smoothly, without changing their centres or the data.
  if (view.projectionAlpha>0 && below.length) {
    const cs=Math.cos(angle), sn=Math.sin(angle)
    const dots=new Path2D()
    const emphasis=ease(1-below.length/250)
    const radius=1.86+4.6*emphasis
    for (const k of below) {
      const a=k%(N+1)-N/2, b=Math.floor(k/(N+1))-N/2
      const x=dx*(cs*a-sn*b), y=dy*(sn*a+cs*b)
      dots.moveTo(x+radius,y)
      dots.arc(x,y,radius,0,2*Math.PI)
    }
    ctx.globalAlpha=view.projectionAlpha
    ctx.strokeStyle='rgba(255,255,255,.82)'
    ctx.lineWidth=.95+2.9*emphasis
    ctx.stroke(dots)
    ctx.fillStyle='#00378e'
    ctx.fill(dots)
  }
  ctx.restore()
}

export function openingRenderer(N,seed) {
  const model=openingModel(N,seed)
  const draw=makeSurface(N,seed,model.free)
  let previous
  return (canvas,t) => {
    const view=model.frame(t)
    if (previous?.field !== view.field || previous.angle !== view.angle || previous.slope !== view.slope ||
        previous.diskY !== view.diskY || previous.projectionAlpha !== view.projectionAlpha) {
      draw(canvas,view.angle,view)
      if (view.wallAlpha>0) drawWall(canvas.getContext('2d'),N,view)
      previous=view
    }
    return view
  }
}
