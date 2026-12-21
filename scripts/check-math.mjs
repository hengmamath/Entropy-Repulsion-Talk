// Deterministic consistency checks. None is a statistical test of a limit theorem.
import assert from 'node:assert/strict'
import engine from '../simulation/engine.js'
import { size, sites, mask, means, mN, fps, duration, trajectory as fixedSum } from '../simulation/triptych.js'
import { stride, rim, interior, equilibrium, imin, min, valley, drawing, edgeProbe, centre } from '../simulation/projection.js'
import { energyAt } from '../simulation/potentialView.js'
import { mesh, project, hidden, siteAt, valleyAnchor, valleyPose, splitPose } from '../simulation/diskView.js'
import { row } from '../simulation/valleySlice.js'
import { cover, trajectory as targets } from '../simulation/scales.js'
const max=(list,f)=>list.reduce((v,k)=>Math.max(v,Math.abs(f(k))),0)
const total=(list,f)=>list.reduce((v,k)=>v+f(k),0)
const near=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<tol, x+' != '+y)
const lap=(v,k)=>v[k]-(v[k+1]+v[k-1]+v[k+stride]+v[k-stride])/4
const square=Array.from({length:stride*stride},(_,i)=>i).filter(i=>i%stride>0&&i%stride<size&&i>size&&i<size*stride)
const g=2/Math.PI
assert.equal(size,48)
assert.equal(sites.length,949)
assert.equal(rim.length,96)
assert.ok(row.includes(imin))
assert.ok(rim.includes(edgeProbe))
assert.equal(row.length,29)
assert.equal(Math.min(...row.map(k=>valley[k])),min)
assert.equal(Math.min(...sites.map(k=>valley[k])),min)
near(mN,Math.sqrt(g)*(2*Math.log(size)-3/4*Math.log(Math.log(size))))
near(min+mN,-.4047622619464484)
assert.ok(min+mN<0)
console.log('row through the low site', row.length, 'minimum',min,'shifted',min+mN)

// The chapter and section must identify the actual minimum throughout the
// turn. The four surfaces have a separate camera to keep all probes in sight.
const coords=sites.map(k=>[k%stride-size/2,Math.floor(k/stride)-size/2])
const faces=mesh(coords)
assert.equal(faces.length,1800)
assert.equal(new Set(faces.flat()).size,sites.length)
assert.equal(new Set(faces.map(f=>[...f].sort().join(','))).size,faces.length)
for(const face of faces) {
  const [[a,b],[x,y],[u,v]]=face.map(i=>coords[i])
  assert.equal((x-a)*(v-b)-(y-b)*(u-a),1)
}
for(const [i,[x,y]] of coords.entries())assert.equal(siteAt(107.75+5.5*x,107.75+5.5*y),sites[i])
const rendered=sites.map(k=>valley[k])
const views=[drawing(0),drawing(1)].flatMap(d=>['sample','inside','flat','phi'].map(k=>sites.map(j=>d[k][j])))
const probes=[imin,centre,edgeProbe].map(k=>sites.indexOf(k))
for(let j=0;j<=96;j++){
  const at=pose=>pose.start+(pose.az-pose.start)*j/96
  const p=project(coords,rendered,at(valleyPose),valleyPose.el,2.25)
  assert.equal(hidden(p,faces,probes[0]),false)
  assert.equal(p[probes[0]][1],Math.max(...p.map(q=>q[1])))
  if(j===96)for(const k of row){
    const [x,y]=p[sites.indexOf(k)], [u,v]=valleyAnchor(k,valley[k])
    near(u,108+5.4*x)
    near(v,108+5.4*y)
  }
  for(const data of views){
    const q=project(coords,data,at(splitPose),splitPose.el,2.25)
    for(const k of probes)assert.equal(hidden(q,faces,k),false)
  }
}
console.log('Verified both turns at 97 poses, all probes on the two scripted draws and all row anchors.')

// Cross-check the sine transform on both code paths. For a vector of mode
// coefficients, twice the quadratic cost equals their squared Euclidean norm.
for(const n of [24,48,64,128]){
 const rng=new engine.RNG('unitary|'+n), gen=new engine.RNG('unitary|'+n)
 const sample=engine.Spectral.get(n).sample(gen)
 let norm=0,cost=0
 const s=n+1
 for(let y=1;y<n;y++)for(let x=1;x<n;x++){
   const k=y*s+x
   cost+=sample[k]*(sample[k]-(sample[k-1]+sample[k+1]+sample[k-s]+sample[k+s])/4)
   norm+=rng.g()**2
 }
 near(cost/norm,1)
 console.log('mode energy relative discrepancy at N='+n,Math.abs(cost/norm-1))
}
const {psi,weights,cap,stepCost}=equilibrium()
near(total(rim,k=>weights[k]),1)
assert.ok(rim.every(k=>weights[k]>0))
assert.ok(square.filter(k=>!mask[k]).every(k=>weights[k]===0))
assert.ok(interior.every(k=>psi[k]===1&&weights[k]===0))
const ext=square.filter(k=>!mask[k])
const residual=max(ext,k=>lap(psi,k))
assert.ok(residual<1e-9)
near(total(square,k=>psi[k]*lap(psi,k))/2,cap)
near(2*cap,total(rim,k=>lap(psi,k)))
near(stepCost,17.5)
near(cap,1.87775,.0001)
// Direct edge sum in the convention of the double sum on slide 2.
let error=0
for(let j=0;j<=200;j++){
 const q=j/200
 const f=psi.map((z,k)=>z*q+(1-q)*mask[k])
 let rough=0
 for(let x=0;x<=size;x++)for(let y=0;y<=size;y++){
   const k=y*stride+x
   if(x<size)rough+=(f[k]-f[k+1])**2
   if(y<size)rough+=(f[k]-f[k+stride])**2
 }
 error=Math.max(error,Math.abs(rough/8-energyAt(q)))
}
assert.ok(error<1e-9)
console.log('Cap',cap,'weight sum',total(rim,k=>weights[k]),'exterior residual',residual,'energy error',error)

// Independently apply the square Green operator to the equilibrium law in a
// sine basis. This tests the factor of two in the projection variance and
// the covariance with the field at every fixed site, before any selection.
const waves=Array.from({length:size},(_,p)=>
  Float64Array.from({length:size},(_,x)=>Math.sqrt(2/size)*Math.sin(Math.PI*x*p/size)))
const cov=new Float64Array(stride*stride)
let variance=0
for(let p=1;p<size;p++)for(let q=1;q<size;q++){
 const horiz=waves[p],vert=waves[q]
 const lambda=1-(Math.cos(Math.PI*p/size)+Math.cos(Math.PI*q/size))/2
 const coeff=total(rim,k=>weights[k]*horiz[k%stride]*vert[Math.floor(k/stride)])
 variance+=coeff*coeff/lambda
 for(let y=1;y<size;y++){
   const rowScale=vert[y]*coeff/lambda
   for(let x=1;x<size;x++)cov[y*stride+x]+=horiz[x]*rowScale
 }
}
near(variance,1/(2*cap),1e-9)
const projectionResidual=max(square,k=>cov[k]-psi[k]/(2*cap))
assert.ok(projectionResidual<1e-9)
const percent=rim.map(k=>100*weights[k])
assert.equal(Math.min(...percent).toFixed(2),'0.49')
assert.equal(Math.max(...percent).toFixed(2),'1.72')
console.log('variance in the common direction',variance,'max covariance error',projectionResidual)
const errors=[]
for(let i=0;i<5;i++){
 const {sample,flat,phi,inside,common}=drawing(i)
 assert.ok(rim.every(k=>sample[k]===valley[k]&&inside[k]===0))
 assert.equal(common,drawing(0).common)
 assert.equal(phi,drawing(0).phi)
 near(total(square,k=>sample[k]*lap(psi,k))/(2*cap),common,1e-8)
 const e=[max(sites,k=>sample[k]-flat[k]-phi[k]-inside[k]),Math.abs(total(sites,k=>weights[k]*phi[k])),max(interior,k=>lap(phi,k))]
 assert.ok(Math.max(...e)<1e-10)
 errors.push(e)
}
console.log('five draws, reconstruction / weighted mean / interior harmonicity',errors[0].map((_,i)=>Math.max(...errors.map(e=>e[i]))))

const chain=fixedSum()
let meanErr=0
for(let frame=0;frame<fps*duration;frame++){
 const cols=chain(frame)
 for(const [i,c] of cols.entries()){
   meanErr=Math.max(meanErr,Math.abs(total(sites,k=>c.z[k])/sites.length-means[i]))
   if(i>0)assert.equal(c.below,0)
 }
}
assert.ok(meanErr<2e-7)
console.log('fixed-sum frames',fps*duration,'mean drift',meanErr)

const height=n=>Math.sqrt(g)*(2*n*Math.log(2)-.75*Math.log(n*Math.log(2)))
let previous=[]
for(let i=0;i<=2400;i++){
 const logRatio=2+3*i/2400
 const {r,centres,boxes,offset,gap}=cover(logRatio,false)
 assert.equal(boxes,Math.floor(4*2**logRatio+1e-8))
 near(gap,height(64-logRatio)-height(64)+offset)
 near(cover(logRatio,true).gap,1)
 for(const [j,[x,y,w]] of centres.entries()){
   assert.ok(w>0)
   for(const dir of [-1,1])for(const side of [-1,1]){
     const dist=150-Math.hypot(x+dir*w/2,y+side*w/2)
     assert.ok(dist>r&&dist<2*r)
   }
   for(let l=0;l<j;l++){
    const [x2,y2,w2]=centres[l]
    assert.ok(Math.max(Math.abs(x-x2),Math.abs(y-y2))>(w+w2)/2)
   }
 }
 const rays=centres.map(([x,y])=>Math.atan2(y,x))
 for(const a of previous)assert.ok(rays.some(b=>Math.abs(a-b)<1e-9))
 previous=rays
}
console.log('packing 2401 positions, corners inside, no overlap, rays preserved')
const series=targets()
near(series[0],height(64))
for(let k=1;k<series.length;k++)near(series[k],2*Math.sqrt(g)*Math.log(series[k-1]))
assert.deepEqual(series.map(t=>t.toFixed(2)),['68.52','6.75','3.05','1.78','0.92'])
for(let n=5;n<=1024;n++)assert.ok(2*Math.sqrt(g)*Math.log(height(n))<=height(n-1))
console.log('deterministic target iteration',series)
