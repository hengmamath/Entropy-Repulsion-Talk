// Orthonormal sine eigenvectors of I - P on the square with Dirichlet boundary.
// Multiplying independent standard normals by eigenvalue^(-1/2) gives covariance G.
export function sampleField(n, seed) {
  let state = seed | 0
  function uniform() {
    let z = state = (state + 0x6d2b79f5) | 0
    z = Math.imul(z ^ (z >>> 15), z | 1)
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61)
    return (((z ^ (z >>> 14)) >>> 0) + .5) / 4294967296
  }
  const matrix = () => Array.from({ length: n + 2 }, () => new Float64Array(n + 2))
  const s = matrix(), weights = matrix(), work = matrix(), h = matrix()
  const angle = Math.PI / (n + 1)
  for (let k = 1; k <= n; k++) {
    for (let j = 1; j <= n; j++) {
      s[k][j] = Math.sqrt(2 / (n + 1)) * Math.sin(angle * k * j)
      const lambda = 1 - (Math.cos(angle * k) + Math.cos(angle * j)) / 2
      weights[k][j] = Math.sqrt(-2 * Math.log(uniform()) / lambda) * Math.cos(2 * Math.PI * uniform())
    }
  }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= n; j++)
      for (let k = 1; k <= n; k++)
        work[i][j] += s[i][k] * weights[k][j]
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= n; j++)
      for (let k = 1; k <= n; k++)
        h[i][j] += work[i][k] * s[j][k]
  return h
}

// Height runs from deep blue through a neutral zero to burnt sienna.
const palette = [[10, 38, 101], [43, 103, 180], [156, 196, 224], [245, 245, 245],
  [246, 186, 133], [202, 81, 39], [117, 33, 18]]
export const scaleLimit = 3 / .64
export function fieldRGB(value, limit = scaleLimit, shade = 1) {
  const t = Math.max(0, Math.min(6, 3 + 3 * value / limit))
  const i = Math.min(5, Math.floor(t))
  return palette[i].map((c, k) => Math.round(shade * (c + (t - i) * (palette[i + 1][k] - c))))
}
export function fieldColor(value, shade = 1) {
  return 'rgb(' + fieldRGB(value, scaleLimit, shade).join(',') + ')'
}
export function colorBar(sign) {
  const colors = sign < 0 ? palette.slice(0,4) : palette.slice(3)
  return 'linear-gradient(90deg,' + colors.map(c => 'rgb(' + c.join(',') + ')').join(',') + ')'
}
