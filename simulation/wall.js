import { boundary, clearance, insideSites, outsideSites, levels, wallRadius } from '../lib/lattice.js'
import engine from './engine.js'

const finalElevation = 6
const n = levels.at(-1), mesh = 440/n, stride = n+1
const centre = 185
export const planTime = 2.2
export const duration = 7
function smooth(time) {
  const t = Math.min(1, Math.max(0, time))
  return t*t*(3-2*t)
}

// One finite heat-bath trajectory on the same irregular lattice as slide 3.
// The field starts at zero. Sites outside W_N are never updated.
const index = (i,j) => (j+n/2)*stride + i+n/2
const field = new Float64Array(stride*stride)
const mask = new Uint8Array(field.length)
const edge = new Float64Array(field.length)
const sites = [...insideSites, ...outsideSites].map(({x,y},i) => {
  const k = index(x/mesh,y/mesh)
  mask[k] = i < insideSites.length
  edge[k] = clearance(x,y)
  return k
})
const rng = new engine.RNG('wall|69')
for (let sweep = 0; sweep < 384; sweep++)
  for (const k of sites) engine.heatBath(field,mask,rng,0,k,stride)

// Linear interpolation on triangles. In the outermost cells, join the
// surface to the curved zero contour while preserving every lattice value.
export function height(x,y) {
  const i = Math.floor(x/mesh), j = Math.floor(y/mesh)
  const u = x/mesh-i, v = y/mesh-j
  const a = index(i,j), b = a + (u>v ? 1 : stride), c = a + stride+1
  const p = 1-Math.max(u,v), q = Math.abs(u-v), r = Math.min(u,v)
  const z = 14*(p*field[a] + q*field[b] + r*field[c])
  if (Math.min(edge[a],edge[b],edge[c]) >= 2*mesh) return z
  const gap = clearance(x,y)
  if (gap < 1e-9) return 0
  const d = p*edge[a] + q*edge[b] + r*edge[c]
  return d ? z * Math.min(1, gap/Math.min(mesh,d)) : 0
}

// A visible, slightly negative site in front of the disk.
const x = -18*mesh, y = -18*mesh
export function viewAt(t) {
  const turn = smooth((t-planTime)/2)
  const tilt = (90-finalElevation)*turn*Math.PI/180
  const surface = smooth((t-4.3)/.75)
  const focus = smooth((t-5.45)/(duration-5.45))
  const scale = Math.cos(tilt)
  const plane = centre-scale*y
  return {
    disk: smooth((t-.8)/1.2),
    turn, scale, centre: 162 + (centre-162)*turn,
    surface, focus, marker: smooth((t-6.1)/.8),
    x: 210+x, y: plane-Math.sin(tilt)*height(x,y), plane,
  }
}

const resolution = 2
const w = 440*resolution, h = 324*resolution
let columns

// Both layers use the same geometry and lighting at the final camera angle.
function buildColumns() {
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
  return cuts.map((ends, j) => {
    const segments = []
    const x = (j+.5)/resolution - 210
    const radius = Math.sqrt(Math.max(0,wallRadius**2-x*x))
    ends.sort((a,b) => b-a)
    for (let k = 0; k < ends.length; k += 2) {
      let y = ends[k], z = 0
      while (y > ends[k+1]) {
        // Split at the exact footprint so the two layers share the same rim.
        let next = Math.max(ends[k+1], y-1)
        if (radius && y > radius && next < radius) next = radius
        if (radius && y > -radius && next < -radius) next = -radius
        const nz = next === ends[k+1] ? 0 : height(x,next)
        const dx = height(x+.5,y) - height(x-.5,y)
        const dy = (z-nz)/(y-next)
        const light = (.65 + .66*dx + .32*dy) / Math.hypot(1,dx,dy)
        const shade = .5 + .5*light
        const blue = smooth(-(z+nz)/40)
        segments.push(y,z,next,nz, Math.abs(y+next) < 2*radius ? 1 : 0,
          10 + 158*shade - 22*blue, 86 + 147*shade - 39*blue, 88 + 127*shade + 16*blue)
        y = next
        z = nz
      }
    }
    return new Float32Array(segments)
  })
}

// Render the complete field over the disk-only layer. As the foreground
// fades, the ridges it used to hide remain visible at their true heights.
export function makeWallSurface(canvas, disk) {
  columns ??= buildColumns()
  function layer(el) {
    el.width = w
    el.height = h
    const ctx = el.getContext('2d')
    const image = ctx.createImageData(w,h)
    return { pixels: image.data, draw: () => ctx.putImageData(image,0,0) }
  }
  const full = layer(canvas), inner = layer(disk)
  let previous
  return scale => {
    if (scale === previous) return
    previous = scale
    const sin = Math.sqrt(1-scale*scale)
    full.pixels.fill(0)
    inner.pixels.fill(0)
    columns.forEach((s,j) => {
      for (let i = 0; i < s.length; i += 8) {
        const a = Math.ceil((centre-scale*s[i]-sin*s[i+1])*resolution-.5)
        const b = Math.ceil((centre-scale*s[i+2]-sin*s[i+3])*resolution-.5)
        const end = Math.max(a,b)
        for (let row = Math.min(a,b); row < end; row++) {
          const p = 4*(row*w+j)
          full.pixels[p] = s[i+5]
          full.pixels[p+1] = s[i+6]
          full.pixels[p+2] = s[i+7]
          full.pixels[p+3] = 255
          if (s[i+4]) {
            inner.pixels[p] = s[i+5]
            inner.pixels[p+1] = s[i+6]
            inner.pixels[p+2] = s[i+7]
            inner.pixels[p+3] = 255
          }
        }
      }
    })
    full.draw()
    inner.draw()
  }
}
