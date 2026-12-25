// No field is sampled here. N is a power of two, so all the logarithms and
// ratios on the display can be evaluated without storing a lattice.
export const sqrtG=Math.sqrt(2/Math.PI)
export const kappa=2*sqrtG
export const centreAtLog=logN=>sqrtG*(2*logN-.75*Math.log(Math.max(1,logN)))
const logN=64*Math.LN2
export const startingHeight=centreAtLog(logN)
export function layer(logRatio,follow){
  const ratio=2**logRatio
  const depth=centreAtLog(logN-logRatio*Math.LN2)
  const offset=1+startingHeight-centreAtLog(logN-(follow?logRatio:3)*Math.LN2)
  const gap=depth-startingHeight+offset
  return {ratio,depth,offset,gap,boxes:Math.floor(4*ratio+1e-8)}
}
export function cover(logRatio,follow){
  const values=layer(logRatio,follow)
  const r=150/values.ratio
  const side=.55*r, d=150-1.5*r
  // Fixed rays keep existing boxes still as R changes. Add new boxes at
  // successive midpoints, on opposite sides in turn. At dyadic endpoints
  // all boxes have the same size and are evenly spaced around the circle.
  const base=2**Math.floor(Math.log2(values.boxes))
  const neighbour=2*d*Math.sin(Math.PI/(base*2))
  const inserted=Math.min(side,Math.SQRT2*neighbour-side-.035*r)
  const centres=Array.from({length:values.boxes},(_,j)=>{
    let ray=j
    if(j>=base){
      let bits=j-base
      ray=.5
      for(let half=base/2;half>=1;half/=2){
        ray+=(bits%2)*half
        bits=Math.floor(bits/2)
      }
    }
    const a=2*Math.PI*ray/base
    return [d*Math.cos(a),d*Math.sin(a),j<base?side:inserted]
  })
  return {...values,r,side,centres}
}
export function iterate(t){return kappa*Math.log(t)}
export function trajectory(n=64){
  const values=[centreAtLog(n*Math.LN2)]
  while(values.at(-1)>1 && n-values.length>=4) values.push(iterate(values.at(-1)))
  return values
}

// Theorem 1 (ii) without its O(log-star N) error, for concentric disks of
// radii 1 and 2 and N = 10^6. The argument r is |x|/N.
const logMillion=Math.log(1e6)
const heightAt=width=>centreAtLog(logMillion+Math.log(width)) // m_R at R = width N
export const layerWidth=1/logMillion // N/log N, divided by N
export const bulkHeight=heightAt(1)
export const rimHeight=heightAt(layerWidth)
export const freeProfile=r=>heightAt(1-r)
export const outside=r=>Math.log(2/r)/Math.LN2 // psi between the two circles
export const heightProfile=r=>r<1?heightAt(Math.max(1-r,layerWidth)):rimHeight*outside(r)

// Costs in Section 1.3 are known up to constants. The one-box cost below is one
// continuous representative, with R = N/2^k and N = 2^64 as above.
export const beta=1/kappa
export const gapAt=(k,s)=>centreAtLog(logN-k*Math.LN2)-startingHeight+s
export const boxCost=gap=>gap<0?(1-gap)*Math.exp(Math.sqrt(2*Math.PI)*gap):1+gap*gap
export const targetFor=k=>1+startingHeight-centreAtLog(logN-k*Math.LN2) // gap 1 at scale k

// Cap for the same two disks, and the split of t with the constant 1 in Theta(e^{beta s}).
export const capacity=Math.PI/(4*Math.LN2)
export const splitCost=(t,s)=>capacity*(t-s)**2+Math.exp(beta*s)
export function cheapest(t){
  let a=0,b=t
  for(let i=0;i<60;i++){
    const s=(a+b)/2
    if(beta*Math.exp(beta*s)<2*capacity*(t-s))a=s
    else b=s
  }
  return a
}

// Drawing of the convex comparison, in units where Q_M has half-width M.
// V_N is the disk of the opening figure, drawn at size `shape`, and x lies
// rho from its right-hand edge. R/M is far larger here than in the proof.
export const flat={M:200,R:24,reach:50,radius:20,rho:8,shape:20/91}
