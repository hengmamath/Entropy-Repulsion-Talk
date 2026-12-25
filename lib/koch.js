import { wallRadius } from './lattice.js'

// Coordinates are in the same drawing units as the lattice in BulkSite.
// A twelfth of the snowflake runs from the right-hand notch to a tip.
const sector = Math.PI / 6
const tip = 132
const star = [[tip / Math.sqrt(3), 0], [tip * Math.cos(sector), tip / 2]]
const mix = (a, b, t) => a + (b - a) * t

export function smoothStep(t) {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}

// Replace each middle third by the two sides of an outward triangle.
function refine(points, progress) {
  const next = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [u, v] = points[i]
    const h = Math.sqrt(3) / 6 * progress
    next.push(
      [mix(x, u, 1/3), mix(y, v, 1/3)],
      [(x + u)/2 + h * (v - y), (y + v)/2 - h * (u - x)],
      [mix(x, u, 2/3), mix(y, v, 2/3)],
      points[i],
    )
  }
  return next
}

function outline(t) {
  if (t < .4) {
    const s = smoothStep(t / .4)
    return Array.from({ length: 33 }, (_, i) => {
      const a = sector * i/32
      return [
        mix(wallRadius * Math.cos(a), mix(star[0][0], star[1][0], i/32), s),
        mix(wallRadius * Math.sin(a), star[1][1] * i/32, s),
      ]
    })
  }
  let points = star
  for (const [start, end] of [[.4, .67], [.67, .87], [.87, 1]]) {
    if (t > start) points = refine(points, smoothStep((t - start) / (end - start)))
  }
  return points
}

// In ray coordinates each boundary segment has a radius-delta neighbourhood
// made of two endpoint disks and a strip. The first contact with any of these
// gives the bulk radius. By reflection the nearest edge is in this sector.
function insetRadius(points, c, s, delta) {
  let first = Infinity, prevU, prevV
  for (const [x, y] of points) {
    const u = c*x + s*y, v = c*y - s*x
    if (Math.abs(v) <= delta)
      first = Math.min(first, u - Math.sqrt(delta*delta - v*v))
    if (prevV !== undefined && v !== prevV) {
      const du = u - prevU, dv = v - prevV
      const length = Math.hypot(du, dv)
      // The perpendicular foot has to land on the finite segment.
      const footV = -Math.sign(dv) * delta * du / length
      const t = (footV - prevV) / dv
      if (t > 0 && t < 1)
        first = Math.min(first, prevU + t*du - delta * Math.abs(dv)/length)
    }
    prevU = u
    prevV = v
  }
  return first
}

function reflect(wedge) {
  const loop = []
  const n = wedge.length - 1
  for (let k = 0; k < 12; k++) {
    const angle = (k + k%2) * sector
    const c = Math.cos(angle), s = Math.sin(angle)
    for (let i = 0; i < n; i++) {
      const [x, y] = wedge[k%2 ? n-i : i]
      const v = k%2 ? -y : y
      loop.push([c*x - s*v, s*x + c*v])
    }
  }
  return loop
}

export function snowflake(t, delta) {
  const wall = outline(t)
  const bulk = Array.from({ length: 65 }, (_, i) => {
    const a = sector * i/64, c = Math.cos(a), s = Math.sin(a)
    const r = insetRadius(wall, c, s, delta)
    return [r*c, r*s]
  })
  return { wall: reflect(wall), bulk: reflect(bulk) }
}
