// 39 × 39 interior sites, surrounded by an extra ring fixed at zero.
export const span = 40
export const radius = 11.5
export const sweeps = 160
const stride = span + 1
const mid = span / 2

// Normal survival probabilities. Integrate from the tail to avoid catastrophic
// cancellation when a low neighbour average makes the wall event unlikely.
const resolution = 4096
const tail = new Float64Array(14 * resolution + 1)
let right = 0
for (let i = tail.length - 2; i >= 0; i--) {
  const left = Math.exp(-0.5 * (i / resolution) ** 2)
  tail[i] = tail[i + 1] + (left + right) / (2 * resolution * Math.sqrt(2 * Math.PI))
  right = left
}
tail[0] = 0.5

function normalTail(z) {
  const pos = Math.abs(z) * resolution
  const i = Math.floor(pos)
  const p = i < tail.length - 1 ? tail[i] + (pos - i) * (tail[i + 1] - tail[i]) : 0
  return z >= 0 ? p : 1 - p
}

// Inverse survival function on the same grid, linearly interpolated.
function upperQuantile(q) {
  const p = q > 0.5 ? 1 - q : q
  let lo = 0, hi = tail.length - 1
  while (hi - lo > 1) {
    const i = (lo + hi) >> 1
    if (tail[i] > p) lo = i
    else hi = i
  }
  const z = (lo + (tail[lo] - p) / (tail[lo] - tail[hi])) / resolution
  return q > 0.5 ? -z : z
}

// The DGFF covariance is the walk Green function, so the single-site
// conditional variance is 1. Reuse q in the two conditional distributions.
export function pairedUpdate(freeMean, wallMean, onWall, q) {
  const noise = upperQuantile(q)
  const free = freeMean + noise
  if (!onWall) return [free, wallMean + noise]
  const wall = wallMean + upperQuantile(q * normalTail(-wallMean))
  return [free, Math.max(0, wall)]
}

function uniform(seed) {
  // Mulberry32. Return midpoints to keep q strictly inside (0, 1).
  return () => {
    let t = seed = (seed + 0x6D2B79F5) | 0
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296
  }
}

function average(h, i) {
  return (h[i - stride] + h[i + stride] + h[i - 1] + h[i + 1]) / 4
}

export function simulateWall(seed) {
  const random = uniform(seed)
  const free = new Float64Array(stride ** 2)
  const wall = new Float64Array(stride ** 2)
  const row = h => h.slice(mid * stride, (mid + 1) * stride)
  const frames = [{ free: row(free), wall: row(wall) }]
  for (let sweep = 1; sweep <= sweeps; sweep++) {
    // One full sweep updates each interior site exactly once, red then black.
    for (let parity = 0; parity < 2; parity++) {
      for (let y = 1; y < span; y++) {
        for (let x = 1 + ((y + 1 + parity) & 1); x < span; x += 2) {
          const i = y * stride + x
          const onWall = (x - mid) ** 2 + (y - mid) ** 2 < radius ** 2
          const pair = pairedUpdate(average(free, i), average(wall, i), onWall, random())
          free[i] = pair[0]
          wall[i] = pair[1]
        }
      }
    }
    frames.push({ free: row(free), wall: row(wall) })
  }
  return frames
}
