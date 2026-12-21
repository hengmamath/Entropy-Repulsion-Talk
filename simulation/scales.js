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
