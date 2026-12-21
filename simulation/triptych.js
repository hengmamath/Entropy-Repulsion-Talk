import engine from './engine.js'

export const size = 48
const stride = size+1
export const mask = engine.shapeMask(size,'disk')
export const sites = []
const exterior = []
for (let i=1; i<size; i++) for (let j=1; j<size; j++) {
  const k = i*stride+j
  if (mask[k]) sites.push(k)
  else exterior.push(k)
}
const g = 2/Math.PI
export const mN = Math.sqrt(g)*(2*Math.log(size)-.75*Math.log(Math.log(size)))
export const means = [0, mN/2, mN]
export const fps = 24, duration = 30

// Draw a standard normal on [a,b]. Use a uniform proposal on short intervals,
// a tail proposal on one-sided intervals and ordinary rejection around zero.
function truncated(rng,a,b) {
  if (a>0 && (b-a)*a>1) {
    let z
    do z=rng.tn(a); while (z>b)
    return z
  }
  if (b<0) return -truncated(rng,-b,-a)
  if (b-a<1.5) {
    const mode=Math.max(0,a)
    let z
    do z=a+(b-a)*rng.u(); while (rng.u()>Math.exp((mode*mode-z*z)/2))
    return z
  }
  let z
  do z=rng.g(); while (z<a || z>b)
  return z
}

// Evolve the fluctuations about a prescribed level on the disk. Their sum
// on the disk is zero. The deterministic level extends harmonically to the
// outer zero boundary. The middle column alone truncates the fluctuations.
function chain(column,seed) {
  const rng=new engine.RNG('triptych|'+seed+'|'+column)
  const field=new Float64Array(mask.length)
  const level=means[column]
  const pick=list=>list[Math.floor(rng.u()*list.length)]
  const force=k=>(field[k-1]+field[k+1]+field[k-stride]+field[k+stride])/4-field[k]
  // Heat bath in the direction e_i-e_j, including the nearest-neighbour
  // cross term of the precision I-P. Only the difference is resampled.
  function pair() {
    const i=pick(sites)
    let j
    do j=pick(sites); while (j===i)
    const dist=Math.abs(i-j)
    const precision=dist===1 || dist===stride ? 2.5 : 2
    const sigma=1/Math.sqrt(precision)
    const mu=(force(i)-force(j))/precision
    const z=column===1
      ? truncated(rng,(-level-field[i]-mu)/sigma,(level+field[j]-mu)/sigma)
      : rng.g()
    const delta=mu+sigma*z
    field[i]+=delta
    field[j]-=delta
  }
  function advance(sweeps) {
    const pairs=Math.round(sweeps*sites.length/2)
    const singles=Math.round(sweeps*exterior.length)
    for (let n=0;n<pairs;n++) pair()
    for (let n=0;n<singles;n++) engine.heatBath(field,mask,rng,0,pick(exterior),stride)
  }
  advance(300)
  return () => {
    advance(2/fps)
    const z=new Float32Array(mask.length)
    let below=0, low=sites[0], high=sites[0]
    for (const k of sites) {
      z[k]=field[k]+level
      if (z[k]<0) below++
      if (z[k]<z[low]) low=k
      if (z[k]>z[high]) high=k
    }
    return { z, below, low, high }
  }
}

export function trajectory() {
  // The right panel is an illustrative unconstrained run selected to clear
  // the wall over this finite interval. A lift of m_N does not ensure that.
  const chains=[chain(0,1),chain(1,1),chain(2,9)]
  const frames=[]
  return index => {
    const frame=index%(fps*duration)
    while (frames.length<=frame) frames.push(chains.map(next=>next()))
    return frames[frame]
  }
}
