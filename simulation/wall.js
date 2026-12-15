import { boundary, insideSites, outsideSites, levels, wallRadius } from '../lib/lattice.js'

// All distances use the same 440 units as the plan view. The camera looks
// along the y axis as it tilts, with no change of scale in the x direction.
const tilt = 72 * Math.PI / 180
const cos = Math.cos(tilt), sin = Math.sin(tilt)
const mesh = 440 / levels.at(-1)
const centre = 185
export const duration = 12
function smooth(time) {
  const t = Math.min(1, Math.max(0, time))
  return t*t*(3-2*t)
}
const bump = (x, y) => Math.exp(-x*x - y*y)

// Interpolate a fixed, irregular height at each vertex of a triangular mesh.
// Two mesh sizes give the sheet local ridges that travel with it as it rises.
function vertex(i, j) {
  let seed = Math.imul(i, 374761393) + Math.imul(j, 668265263) + 117
  seed = Math.imul(seed ^ (seed >>> 13), 1274126177)
  return (seed ^ (seed >>> 16)) / 2147483648
}
function texture(x, y) {
  const i = Math.floor(x), j = Math.floor(y)
  const u = x-i, v = y-j
  const a = vertex(i,j), b = vertex(i+1,j+1)
  return u > v
    ? (1-u)*a + (u-v)*vertex(i+1,j) + v*b
    : (1-v)*a + (v-u)*vertex(i,j+1) + u*b
}

// An illustrative graph over W. The deeper of its two valleys is outside V.
function waves(x, y) {
  return 16 + 30*bump((x+65)/41, (y-46)/46) + 34*bump((x-98)/39, (y-30)/47)
    + 8*Math.sin(.05*x + .04*y) + 6*Math.cos(.064*y - .015*x)
    - 77*bump((x-2*mesh)/42, (y-2*mesh)/45)
    - 120*bump((x+18*mesh)/32, (y+12*mesh)/40)
}

// Round the inner valley around an actual lattice site. The smooth drawing
// and the discrete sign test then clear the floor at exactly the same lift.
const bottom = waves(2*mesh, 2*mesh)
export function height(x, y) {
  const r = Math.hypot(x-2*mesh, y-2*mesh)
  const s = Math.hypot(x+18*mesh, y+12*mesh)
  const detail = 11*texture(x/(3*mesh), y/(3*mesh)) + 6*texture(x/mesh, y/mesh)
  const z = waves(x,y) + detail*smooth((s-10)/23)
  if (r >= 27) return z
  const bowl = bottom + .035*r*r
  return bowl + smooth((r-11)/16)*(z-bowl)
}

function lowest(sites) {
  return sites.reduce((low, { x, y }) => {
    const z = height(x, y)
    return z < low.z ? { x, y, z } : low
  }, { z: Infinity })
}
export const innerLow = lowest(insideSites)
export const outerLow = lowest(outsideSites)
const lift = 34 - innerLow.z

export function viewAt(t) {
  const turn = smooth((t-2.3)/2.1)
  const rise = lift * smooth((t-7.4)/3.1)
  const allowed = innerLow.z + rise >= 0
  const low = allowed ? outerLow : innerLow
  return {
    disk: smooth((t-.8)/1.2),
    turn, scale: Math.cos(tilt*turn), centre: 162 + (centre-162)*turn,
    surface: smooth((t-4.4)/1.1), rise, offset: sin*rise, allowed,
    x: 210 + low.x, y: centre - cos*low.y - sin*(low.z+rise), plane: centre - cos*low.y,
  }
}

// Project the fixed graph once. A vertical translation then moves every
// pixel by the same amount. Store the lowest in-disk height along each ray
// so a fold in the translucent sheet never hides a crossing.
export function makeWallSurface(canvas) {
  const resolution = 3
  const w = canvas.width = 440*resolution
  const h = canvas.height = 324*resolution
  const context = canvas.getContext('2d')
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  const ctx = sheet.getContext('2d')
  const image = ctx.createImageData(w, h)
  const data = image.data
  const low = new Float32Array(w*h).fill(Infinity)
  const ring = boundary.split(' ').map(p => p.split(',').map(Number))
  const cuts = Array.from({length:w}, () => [])
  // Intersect each camera column with the actual outline, including its concavities.
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = ring[i], [u, v] = ring[(i+1) % ring.length]
    const first = Math.ceil((210 + Math.min(x,u))*resolution - .5)
    const last = Math.ceil((210 + Math.max(x,u))*resolution - .5)
    for (let j = first; j < last; j++)
      cuts[j].push(y + ((j+.5)/resolution - 210 - x)*(v-y)/(u-x))
  }
  cuts.forEach((ends, j) => {
    const x = (j+.5)/resolution - 210
    ends.sort((a,b) => b-a)
    for (let k = 0; k < ends.length; k += 2) {
      let y = ends[k], z = height(x,y)
      while (y > ends[k+1]) {
        const next = Math.max(ends[k+1], y-1)
        const nz = height(x,next)
        const a = (centre - cos*y - sin*z)*resolution
        const b = (centre - cos*next - sin*nz)*resolution
        const dx = height(x+.5,y) - height(x-.5,y)
        const dy = (z-nz)/(y-next)
        const light = (.65 + .66*dx + .32*dy) / Math.hypot(1,dx,dy)
        const shade = .5 + .5*light
        const end = Math.ceil(Math.max(a,b)-.5)
        for (let row = Math.ceil(Math.min(a,b)-.5); row < end; row++) {
          const t = (row+.5-a)/(b-a)
          const py = y + t*(next-y)
          const p = row*w+j
          data[4*p] = 10 + 158*shade
          data[4*p+1] = 86 + 147*shade
          data[4*p+2] = 88 + 127*shade
          data[4*p+3] = 165 - 35*shade
          if (x*x + py*py < wallRadius*wallRadius)
            low[p] = Math.min(low[p], z + t*(nz-z))
        }
        y = next
        z = nz
      }
    }
  })
  ctx.putImageData(image,0,0)
  const violations = []
  for (let p = 0; p < low.length; p++) if (low[p] < 0) violations.push(p)
  const red = ctx.createImageData(w,h)
  let previous
  return rise => {
    if (rise === previous) return
    previous = rise
    for (const p of violations) {
      const depth = -low[p]-rise
      red.data[4*p] = 198
      red.data[4*p+1] = 34
      red.data[4*p+2] = 48
      red.data[4*p+3] = depth <= 0 ? 0 : depth < 2 ? 249 : 156 + Math.min(62,depth)
    }
    context.putImageData(red,0,0)
    context.globalCompositeOperation = 'destination-over'
    context.drawImage(sheet,0,0)
  }
}
