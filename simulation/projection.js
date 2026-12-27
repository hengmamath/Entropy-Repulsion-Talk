// Section I reuses the N=48 disk and, for every view of the free field, the same draw.
// All returned arrays use the original engine's padded row-major indexing.
import engine from './engine.js'
import { size, mask, sites } from './triptych.js'
export const stride = size+1
export const centre = (size/2)*stride+size/2
export const neighbours = k => [k-1,k+1,k-stride,k+stride]
export const rim = sites.filter(k=>neighbours(k).some(j=>!mask[j]))
export const interior = sites.filter(k=>neighbours(k).every(j=>mask[j]))
const average = (f,k)=>(f[k-1]+f[k+1]+f[k-stride]+f[k+stride])/4
const dot = (f,v) => sites.reduce((s,k)=>s+f[k]*v[k],0)
let potential
export function equilibrium(){
  if(potential) return potential
  const {f,energy}=engine.capacity(mask,size)
  const weights=new Float64Array(mask.length)
  for(const k of rim) weights[k]=(1-average(f,k))/energy
  const stepEnergy=rim.reduce((s,k)=>s+1-average(mask,k),0)
  // energy returned by the original routine is <psi,(-Delta)psi>, twice Cap.
  potential={psi:f,weights,cap:energy/2,stepCost:stepEnergy/2}
  return potential
}
const free = name=>engine.Spectral.get(size).sample(new engine.RNG(name))
export const valley=free('valley|90')
export const {min,imin}=engine.fieldExtremes(valley,size,mask)
export const edgeProbe=rim.reduce((a,b)=>Math.abs(valley[b])>Math.abs(valley[a])?b:a)
export function harmonicExtension(sample) {
  // Solve only inside the rim. Values on the rim are the actual sample data.
  const h=new Float64Array(mask.length)
  for(const k of rim) h[k]=sample[k]
  for(let n=0;n<1600;n++){
    let err=0
    for(const k of interior){
      const residual=average(h,k)-h[k]
      err=Math.max(err,Math.abs(residual))
      h[k]+=1.78*residual
    }
    if(err<2e-12) return h
  }
  throw Error('Discrete harmonic extension did not converge')
}
export function split(sample) {
  const h=harmonicExtension(sample)
  const common=dot(equilibrium().weights,sample)
  const flat=new Float64Array(mask.length)
  const phi=new Float64Array(mask.length)
  const inside=new Float64Array(mask.length)
  for(const k of sites){
    flat[k]=common
    phi[k]=h[k]-common
    inside[k]=sample[k]-h[k]
  }
  return {sample,flat,phi,inside,common}
}
const bank=[]
// The talk shows draw 2. Seed 130 keeps every probe in sight and its rounded heights add up.
const seeds=[0,130,2,3,4]
export function drawing(i=0){
  if(!bank[0]) bank[0]=split(valley)
  if(!bank[i]){
    // Replace only the independent zero-boundary field, obtained from a new
    // square sample by subtracting its harmonic extension, exactly as above.
    const {flat,common,phi}=bank[0]
    const {inside}=split(free('interior|'+seeds[i]))
    const sample=Float64Array.from(valley)
    for(const k of interior)sample[k]=flat[k]+phi[k]+inside[k]
    bank[i]={sample,flat,common,phi,inside}
  }
  return bank[i]
}
export const fixed = (v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−')
