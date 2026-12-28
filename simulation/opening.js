import { freeSample, makeSurface, projection } from './surface.js'
import engine from './engine.js'

export const wallTime = .5
export const chainTime = 1.5
const liftTime = 7.5
const turnTime = 12
const tipTime = 14
const sideTime = 16
const sinkTime = 17
export const duration = 19 // Then the view from below keeps turning.
const spinTime = 30, spinStart = 2 // Seconds for a whole turn, and to reach that speed.
export const fps = 30
// The camera looks at the centre of the wall. The square is 40 wide.
const eye = 120 // Distance of the viewer.
const home = .67, facing = Math.PI/2 // A corner points at the viewer first, and an edge faces the viewer last.
export const tilt = 45 // Degrees above the horizon at the start.
const below = 30 // Degrees below it at the end.
const clamp = v => Math.min(1, Math.max(0,v))
function ease(v) {
  const u=clamp(v)
  return u*u*(3-2*u)
}
// Radians turned s seconds after the view from below is reached.
function spin(s) {
  const u=Math.max(0,s)
  return 2*Math.PI/spinTime*(u<spinStart ? u*u/(2*spinStart) : u-spinStart/2)
}
// Mean draws per site at 1.5, 3.5, 4.5, 5.5, 6.5, 7.5 and 12 s: 0, 1, 2, 3, 5, 10, 512.
// The averages climb like the logarithm of this count and are still about half a unit below equilibrium at 512.
// Doubling it about every 0.8 s from 7.5 s on therefore shows a steady rise.
function updatesPerSite(t) {
  const s = t-chainTime
  if (s <= 2) return s*s/4
  if (s <= 4) return s-1
  if (t <= liftTime) return s-1+(s-4)**2+Math.max(0,s-5)**2
  return 10*51.2**((t-liftTime)/(turnTime-liftTime))
}

// Fit the drawing between the top of the canvas and the readout. A few fixed points around the
// field stand in for it, so the zoom does not follow single spikes: the corners of the square,
// taller spikes further in, and the raised field over the wall.
function zoom(camera,radius,corners) {
  const at = projection({...camera,angle:0,unit:1,base:0})
  const points = [at(0,radius,8.5),at(0,-radius,8.5)]
  for (const u of corners) for (const [reach,height] of [[28.28,1.5],[21.21,4.5]])
    points.push(at(reach*Math.cos(u),reach*Math.sin(u),height),at(reach*Math.cos(u),reach*Math.sin(u),-height))
  const need = [
    Math.max(...points.map(p=>Math.abs(p.x-600)))/572,
    Math.max(...points.map(p=>-p.y))/(camera.base-40),
    Math.max(...points.map(p=>p.y))/(845-camera.base)
  ]
  return need.reduce((sum,x)=>sum+x**16,0)**(-1/16) // A smooth version of 1/max.
}
const everyDirection = Array.from({length:8},(_,i)=>i*Math.PI/4)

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
  const last=(turnTime-chainTime)*fps
  // Only the playback rate changes. Run every intermediate local update.
  // Cache actual states so backward seeks and presenter views agree.
  function run(limit=Infinity) {
    const target=Math.round(sites*updatesPerSite(chainTime+samples.length/fps))
    for (const stop=Math.min(target,updates+limit);updates<stop;updates++) {
      const pick=Math.floor(scan.u()*sites)
      const k=(1+Math.floor(pick/(N-1)))*width+1+pick%(N-1)
      engine.heatBath(field,mask,bath,0,k,width)
    }
    if (updates===target) samples.push(snapshot(field.slice()))
  }
  function sampleAt(index) {
    while(samples.length<=index) run()
    return samples[index]
  }
  // The last samples are costly, above all with two windows open, so run ahead in idle time.
  let started=false
  function ahead(idle) {
    while(samples.length<=last && idle.timeRemaining()>1) run(1e4)
    if(samples.length<=last) requestIdleCallback(ahead)
  }
  function frame(t,turn=0,lift=0,ticks=0) {
    if(t>0 && !started) {
      started=true
      globalThis.requestIdleCallback?.(ahead)
    }
    // Reveal the footprint only once the disk reaches height zero.
    const contact = chainTime-.15
    const placement = ease((t-wallTime)/(contact-wallTime))
    // The camera and the field never change together. Hold the view while the chain runs, then stop
    // the field and make one movement at a time: turn until an edge of the square faces the viewer,
    // sink to the side view, rest there, sink on to look up through the wall, and keep turning there.
    // Dragging adds its own turn (radians) and lift (degrees).
    const tip = ease((t-tipTime)/(sideTime-tipTime)), sink = ease((t-sinkTime)/(duration-sinkTime))
    const angle = home+(facing-home)*ease((t-turnTime)/(tipTime-turnTime))+spin(t-duration)+turn
    const elevation = Math.min(65,Math.max(12,tilt+lift))-tilt*tip-below*sink
    const sine = Math.sin(elevation*Math.PI/180), cosine = Math.cos(elevation*Math.PI/180)
    const camera = {angle, sine, cosine, eye, base:445-70*sine}
    // Leave room for every direction while the view can turn, so turning does not zoom. Move closer for the side view.
    const size = radius*40/N, corners = [1,3,5,7].map(i=>angle+i*Math.PI/4)
    const close = tip-sink
    camera.unit = (1-close)*zoom(camera,size,everyDirection)+close*zoom(camera,size,corners)
    const index = Math.max(0,Math.floor((Math.min(t,turnTime)-chainTime)*fps+1e-6))
    const height = -(1-placement)*(Math.abs(min)+2), wallAlpha = ease((t-wallTime)/.35)
    return {
      ...sampleAt(index), wallAlpha,
      camera,
      wall:{height, radius:size, alpha:wallAlpha*(sine<0?.18:.92)}, // Glass from below.
      counting:t<liftTime+1, // Leave the zero on screen before the averages replace it.
      projectionAlpha:ease((t-contact)/(chainTime-contact)),
      // The ticks on the rim show only while the view turns, on its own or by hand.
      ticks:Math.max(ticks,ease((t-turnTime+.3)/.3)*(1-ease((t-tipTime)/.5)),ease((t-duration)/.5))
    }
  }
  return {free,mask,frame}
}

// The surface renderer paints the disk itself. Its rim gives the depth. From above the near half is
// heavy and solid, and the far half, behind the field, is light and dashed. From below both are solid.
function drawWall(ctx,N,view,hidden) {
  const {camera,wall,below,wallAlpha,ticks} = view
  const under = camera.sine<0
  const place = projection({...camera,angle:0}) // The disk looks the same from every side.
  const at = (degrees,reach=wall.radius) => {
    const u=degrees*Math.PI/180
    return place(reach*Math.cos(u),reach*Math.sin(u),wall.height)
  }
  const rim = Array.from({length:361},(_,i) => at(i))
  // The rim alone would look still while the view turns. Its ticks and dashes turn with the square.
  const turned = step => ((camera.angle*180/Math.PI)%step+step)%step
  function arc(from,color,width,alpha,shown=()=>true) {
    ctx.beginPath()
    for(let i=from,pen=false;i<=from+180;i++) {
      const p=rim[i]
      if(!shown(p)) pen=false
      else if(pen) ctx.lineTo(p.x,p.y)
      else { ctx.moveTo(p.x,p.y); pen=true }
    }
    ctx.globalAlpha=alpha*wallAlpha
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke()
  }
  function line(p,q,color,width,alpha) {
    ctx.beginPath()
    ctx.moveTo(p.x,p.y)
    ctx.lineTo(q.x,q.y)
    ctx.globalAlpha=alpha*wallAlpha
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke()
  }
  ctx.save()
  if(ticks>0) for(let v=turned(15);v<360;v+=15) {
    const p=at(v), q=at(v,1.085*wall.radius), width=3+Math.sin(v*Math.PI/180) // Heavier nearby.
    if(under && hidden(q)) continue
    line(p,q,'rgba(255,253,245,.85)',width+3,ticks)
    line(p,q,'#105b54',width,ticks)
  }
  if(under) {
    // In the side view the whole rim shows as a line. Sinking, let the field in front of it cover it.
    const ghost=1-ease(-camera.sine/.2)
    for(const [from,width] of [[180,3.2],[0,5.5]]) {
      if(ghost>0) arc(from,'#105b54',width,ghost,hidden)
      arc(from,'rgba(255,253,245,.85)',width+3.2,1,p=>!hidden(p))
      arc(from,'#105b54',width,1,p=>!hidden(p))
    }
  } else {
    for(const [color,width] of [['rgba(255,253,245,.8)',5.5],['#105b54',2.8]])
      for(let v=176+turned(4);v<360;v+=4)
        if(v+2.4>180) line(at(Math.max(180,v)),at(Math.min(360,v+2.4)),color,width,.85)
    arc(0,'rgba(255,253,245,.9)',9.5,1)
    arc(0,'#105b54',5.5,1)
  }

  // Draw the sites last so the rim does not cover edge sites. Clusters have the colour of the disk, and
  // the marks darken to the colour of the rim as they thin out, or they would be lost on the field. Enlarge
  // sparse marks slightly and smoothly, without changing their centres or the data.
  if (view.projectionAlpha>0 && below.length) {
    const site=projection(camera), dots=new Path2D()
    const emphasis=ease(1-below.length/250)
    const radius=1.8+1.3*emphasis, dark=ease(1-below.length/2500)
    for (const k of below) {
      const {x,y}=site((k%(N+1)/N-.5)*40,(Math.floor(k/(N+1))/N-.5)*40,wall.height)
      dots.moveTo(x+radius,y)
      dots.arc(x,y,radius,0,2*Math.PI)
    }
    ctx.globalAlpha=view.projectionAlpha
    ctx.strokeStyle=`rgba(255,255,255,${.82*dark})`
    ctx.lineWidth=1+1.2*emphasis
    ctx.stroke(dots)
    ctx.fillStyle=`rgb(${[[128,16],[184,91],[172,84]].map(([a,b])=>a+(b-a)*dark)})`
    ctx.fill(dots)
  }
  ctx.restore()
}

export function openingRenderer(N,seed) {
  const model=openingModel(N,seed)
  const draw=makeSurface(N,seed,model.free)
  let previous
  return (canvas,t,turn,lift,ticks) => {
    const view=model.frame(t,turn,lift,ticks)
    const same = previous?.field===view.field && previous.projectionAlpha===view.projectionAlpha &&
      previous.wall.height===view.wall.height && previous.wallAlpha===view.wallAlpha && previous.ticks===view.ticks &&
      ['angle','sine','unit','base'].every(k => previous.camera[k]===view.camera[k])
    if (!same) {
      const hidden=draw(canvas,view.camera.angle,view)
      if (view.wallAlpha>0) drawWall(canvas.getContext('2d'),N,view,hidden)
      previous=view
    }
    return view
  }
}
