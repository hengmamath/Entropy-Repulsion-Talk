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
  function frame(t,turn=0,lift=0) {
    // Reveal the footprint only once the disk reaches height zero.
    const contact = chainTime-.15
    const placement = ease((t-wallTime)/(contact-wallTime))
    // Raise the elevation from 30 to 36 degrees before the wall enters, then keep the
    // camera fixed, so every later change on screen is a change of the field.
    // Dragging adds its own turn (radians) and lift (degrees) to this path.
    const angle = home+turn, elevation = Math.min(65,Math.max(12,30+6*ease(t/wallTime)+lift))
    const sine = Math.sin(elevation*Math.PI/180)
    // Fit the height of the drawing between the top of the canvas and the readout.
    // The constants leave room for every spike of seed 355 at the default angle.
    const unit = Math.min(20.6,870/(56.6*sine+12.3))
    const base = 438+1.15*unit, slope = unit*sine, scale = 1.265*unit
    const dx=unit*40/N, dy=slope*40/N
    const index = Math.max(0,Math.floor((Math.min(t,duration)-chainTime)*fps+1e-6))
    const height = -(1-placement)*(Math.abs(min)+2), diskY = base-scale*height
    const rx = dx*radius, ry = dy*radius, wallAlpha = ease((t-wallTime)/.35)
    return {
      ...sampleAt(index), angle, unit, base, scale, slope,
      diskY, dx, dy, rx, ry, wallAlpha,
      wall:{height, alpha:wallAlpha, cy:diskY, rx, ry},
      counting:t<liftTime+1.5, // Leave the zero on screen before the averages replace it.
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
  // The surface renderer paints the disk itself. The rim gives the depth:
  // light and dashed behind the field, heavy and solid in front of it.
  const arc=(from,color,width) => {
    ctx.beginPath()
    ctx.ellipse(0,0,rx,ry,0,from,from+Math.PI)
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke()
  }
  ctx.globalAlpha=.85*wallAlpha
  ctx.setLineDash([11,8])
  arc(Math.PI,'rgba(255,253,245,.8)',5.5)
  arc(Math.PI,'#105b54',2.8)
  ctx.globalAlpha=wallAlpha
  ctx.setLineDash([])
  arc(0,'rgba(255,253,245,.9)',9.5)
  arc(0,'#105b54',5.5)

  // Draw the sites last so the rim does not cover edge sites. Enlarge
  // sparse marks slightly and smoothly, without changing their centres or the data.
  if (view.projectionAlpha>0 && below.length) {
    const cs=Math.cos(angle), sn=Math.sin(angle)
    const dots=new Path2D()
    const emphasis=ease(1-below.length/250)
    const radius=1.8+1.3*emphasis
    for (const k of below) {
      const a=k%(N+1)-N/2, b=Math.floor(k/(N+1))-N/2
      const x=dx*(cs*a-sn*b), y=dy*(sn*a+cs*b)
      dots.moveTo(x+radius,y)
      dots.arc(x,y,radius,0,2*Math.PI)
    }
    ctx.globalAlpha=view.projectionAlpha
    ctx.strokeStyle='rgba(255,255,255,.82)'
    ctx.lineWidth=1+1.2*emphasis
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
  return (canvas,t,turn,lift) => {
    const view=model.frame(t,turn,lift)
    if (previous?.field !== view.field || previous.angle !== view.angle || previous.slope !== view.slope ||
        previous.diskY !== view.diskY || previous.projectionAlpha !== view.projectionAlpha) {
      draw(canvas,view.angle,view)
      if (view.wallAlpha>0) drawWall(canvas.getContext('2d'),N,view)
      previous=view
    }
    return view
  }
}
