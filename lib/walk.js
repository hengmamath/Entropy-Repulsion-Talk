// W = {1, ..., 39}². The one-site frame is the first possible exit from W.
export const span = 40
export const mid = span / 2
export const radius = 7
export const inside = (x, y) => (x - mid) ** 2 + (y - mid) ** 2 <= radius ** 2

let cached

// Return p[y][x] = P_(x,y)(τ_V < τ_{W^c}). Treat the shared rows as read-only.
export function potential() {
  if (cached) return cached
  const p = Array.from({ length: span + 1 }, () => new Float64Array(span + 1))
  const colours = [[], []]
  for (let y = 1; y < span; ++y) {
    for (let x = 1; x < span; ++x) {
      if (inside(x, y)) p[y][x] = 1
      else colours[(x + y) % 2].push([x, y])
    }
  }

  // Red-black successive over-relaxation. Neither Dirichlet boundary is updated.
  // The tolerance concerns the discrete mean-value residual, not sample error.
  const residual = (x, y) =>
    (p[y][x - 1] + p[y][x + 1] + p[y - 1][x] + p[y + 1][x]) / 4 - p[y][x]
  for (let sweep = 0; sweep < 10000; ++sweep) {
    for (const sites of colours) {
      for (const [x, y] of sites) p[y][x] += 1.7 * residual(x, y)
    }
    if (colours.every(sites => sites.every(([x, y]) => Math.abs(residual(x, y)) < 1e-13))) {
      cached = p
      return p
    }
  }
  throw new Error('The discrete Dirichlet solver did not converge.')
}

const between = (x, y) => 0 < x && x < span && 0 < y && y < span && !inside(x, y)

// A seeded sample path, including its starting point and first absorbing site.
// The walk continues while free(x, y) holds.
export function stoppedWalk(seed, x = 9, y = 27, free = between) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) throw new TypeError('Use integer lattice coordinates.')
  const path = [[x, y]]
  let state = seed | 0
  while (free(x, y)) {
    // Mulberry32: the top two bits select one of the four neighbours.
    let z = state = (state + 0x6d2b79f5) | 0
    z = Math.imul(z ^ (z >>> 15), z | 1)
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61)
    const direction = (z ^ (z >>> 14)) >>> 30
    if (direction < 2) x += direction === 0 ? -1 : 1
    else y += direction === 2 ? -1 : 1
    path.push([x, y])
  }
  return path
}
