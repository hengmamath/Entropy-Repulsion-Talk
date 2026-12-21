// One unit in the plane is 440 SVG units. The lattice origin is at the centre.
export const levels = [8, 16, 32, 64]
function radius(t) {
  return .374 + .046 * Math.cos(3*t + .45) + .035 * Math.sin(2*t - .3) + .015 * Math.cos(5*t + 1.1)
}
// Signed radial clearance in drawing units, before the vertical compression.
export function clearance(x, y) {
  return 440 * radius(Math.atan2(y/.86, x)) - Math.hypot(x, y/.86)
}
export const boundary = Array.from({ length: 1440 }, (_, i) => {
  const t = i * Math.PI / 720
  return [440 * radius(t) * Math.cos(t), 440 * .86 * radius(t) * Math.sin(t)].join(',')
}).join(' ')

// The final mesh is nested, so earlier sites retain the same coordinates at N = 64.
export const wallRadius = 91
export const insideSites = [], outsideSites = []

// Each layer adds only the sites and grid lines missing at the preceding scale.
export const layers = levels.map((n, k) => {
  let grid = '', sites = ''
  for (let i = -n/2; i <= n/2; ++i) {
    const x = 440*i/n
    if (!k || i % 2) grid += 'M' + x + ' -162v324M-210 ' + x + 'h440'
    for (let j = -n/2; j <= n/2; ++j) {
      if (k && !(i % 2) && !(j % 2)) continue
      const y = j/n/.86
      if (Math.hypot(i/n, y) >= radius(Math.atan2(y, i/n))) continue
      const point = 'M' + x + ' ' + (440*j/n) + 'h0'
      sites += point
      const group = Math.hypot(x, 440*j/n) < wallRadius ? insideSites : outsideSites
      group.push({ x, y: 440*j/n })
    }
  }
  return { grid, sites }
})

const path = points => points.map(({x,y}) => 'M' + x + ' ' + y + 'h0').join('')
export const inside = path(insideSites), outside = path(outsideSites)
