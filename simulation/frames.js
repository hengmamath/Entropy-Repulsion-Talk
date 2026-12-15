import E from './engine.js'

export const N = 256
export const width = N+1
export const radius = N*.36
export const mask = E.shapeMask(N, 'disk')
const indices = [...mask.keys()].filter(i => mask[i])
let profile
const capacityProfile = () => profile ??= E.capacity(mask,N).f

export function experiment(seed, lift) {
  const free = E.Spectral.get(N).sample(new E.RNG(seed + '|mech|' + N))
  const { min, imin } = E.fieldExtremes(free,N,mask)
  const row = lift ? Math.floor(imin/width) : N/2
  const half = Math.sqrt(radius**2 - (row-N/2)**2)
  const start = row * width
  const slice = a => a.subarray(start, start+width)
  const original = slice(free)
  const steps = lift ? 100 : 36
  const frames = []
  const target = Math.max(0,-min)
  if (!lift) {
    const chain = new E.WallChain(N, mask, seed + '|wallA|' + N)
    chain.reset('zero')
    for (let i=0; i<=steps; ++i) {
      if (i) chain.step(1,true)
      frames.push(chain.phi.slice())
    }
  }
  const bound = Math.max(10, ...[free, ...frames].map(v => Math.max(...slice(v).map(Math.abs))),
    lift ? Math.max(...original) + target : 0)
  const max = Math.ceil(bound/5)*5
  const ticks = Array.from({length:2*max/5+1}, (_,i) => i*5-max)
  const x = j => 42 + (j/N)*562
  const y = v => 155 - 119*v/max
  const points = a => Array.from(a, (v,j) => x(j).toFixed(1) + ',' + y(v).toFixed(2)).join(' ')
  function at(i) {
    if (!lift) return { field:frames[i], path:points(slice(frames[i])) }
    const height = target*(i/steps)
    const f = capacityProfile()
    const field = Float64Array.from(free, (v,k) => v + height*f[k])
    let negative = 0
    for (const k of indices) if (field[k]<0) ++negative
    return { field, path:points(slice(field)), height, negative, minY:y(field[imin]) }
  }
  return { steps, row, x, y, ticks, at, reference:points(original), col:imin%width,
    left:x(N/2-half), right:x(N/2+half), target }
}
