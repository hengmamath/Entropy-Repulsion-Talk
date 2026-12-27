// Deterministic consistency checks. None is a statistical test of a limit theorem.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import engine from '../simulation/engine.js'
import { size, sites, mask, means, mN, fps, duration, trajectory as fixedSum } from '../simulation/triptych.js'
import { stride, rim, interior, equilibrium, imin, min, valley, drawing, edgeProbe, centre } from '../simulation/projection.js'
import { energyAt } from '../simulation/potentialView.js'
import { mesh, project, hidden, siteAt, valleyAnchor, valleyPose, splitPose } from '../simulation/diskView.js'
import { row } from '../simulation/valleySlice.js'
import { cover, trajectory as targets, layerWidth, bulkHeight, rimHeight, heightProfile, beta, gapAt, boxCost, targetFor, splitCost, cheapest, flat, iterate } from '../simulation/scales.js'
import { boundary } from '../lib/lattice.js'
import { snowflake } from '../lib/koch.js'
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

// Check the dashed contour independently, projecting onto every wall edge.
// Positive signed distance means the site is inside the polygon.
function wallDistance(x,y,wall) {
  let inside=false, best=Infinity
  let [a,b]=wall.at(-1)
  for(const [c,d] of wall) {
    const dx=c-a, dy=d-b
    if((b>y)!==(d>y) && a+(y-b)*dx/dy>x) inside=!inside
    const u=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
    best=Math.min(best,(x-a-u*dx)**2+(y-b-u*dy)**2)
    a=c
    b=d
  }
  return (inside?1:-1)*Math.sqrt(best)
}
const margin=5*440/64
let insetError=0
for(let frame=0;frame<=180;frame++){
  const {wall,bulk}=snowflake(frame/180,margin)
  assert.ok(wall.every(([x,y])=>Math.max(Math.abs(x),Math.abs(y))<151.25))
  assert.ok(wallDistance(-3*440/64,-2*440/64,wall)>margin)
  near(wall[0][0]-bulk[0][0],margin,.002)
  for(let i=0;i<bulk.length;i++){
    const [x,y]=bulk[i], [u,v]=bulk[(i+1)%bulk.length]
    near(wallDistance(x,y,wall),margin,1e-8)
    insetError=Math.max(insetError,Math.abs(wallDistance((x+u)/2,(y+v)/2,wall)-margin))
  }
  if(frame===180) assert.equal(wall.length,3*4**4)
}
assert.ok(insetError<.06)
console.log('Koch wall at 181 poses, max inset midpoint error in drawing units',insetError)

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

// The readings on page 18 of the long talk. The short talk shows the same sample without them.
{
 const {sample,flat,phi,inside}=drawing(0)
 const readings=k=>[sample,flat,phi,inside].map(field=>+field[k].toFixed(2))
 assert.deepEqual(readings(imin),[-5.77,-.41,-.37,-4.99])
 assert.deepEqual(readings(edgeProbe),[-3.55,-.41,-3.14,0])
 assert.equal(weights[imin],0)
 assert.ok(weights[edgeProbe]>0)
 console.log('Shared 3D decomposition at the minimum and boundary',readings(imin),readings(edgeProbe))
}

// BoundaryAverage example. Changing the coefficient of psi shifts every site,
// including the marked interior site, which has exactly zero weight.
{
 const {phi,inside}=drawing(0)
 const point=12*stride+25
 assert.ok(interior.includes(point))
 near(weights[point],0)
 const example=(a,k)=>a+phi[k]+inside[k]
 for(const a of [0,2]){
   near(total(rim,k=>weights[k]*example(a,k)),a)
   for(const k of sites)near(example(a,k)-example(0,k),a)
   assert.deepEqual([example(a,point),a,phi[point],inside[point]].map(x=>+x.toFixed(1)),[a-1,a,.4,-1.4])
 }
 console.log('Marked site at equilibrium averages 0 and 2: -1.0 and 1.0 (rounded).')
}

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

// Pages 14 and 26: the main term of Theorem 1 (ii) for disks of radii 1 and 2, N = 10^6.
const m=R=>Math.sqrt(g)*(2*Math.log(R)-.75*Math.log(Math.log(R)))
const N=1e6
for(let i=0;i<=2000;i++){
 const r=i/1000, rho=Math.max(N*(1-r),N/Math.log(N))
 near(heightProfile(r),r<=1?m(rho):m(N/Math.log(N))*Math.log(2/r)/Math.log(2),1e-9)
 if(i)assert.ok(heightProfile(r)<=heightProfile(r-1e-3))
}
assert.ok(1-layerWidth<1&&heightProfile(1-layerWidth/2)===rimHeight)
near(heightProfile(2),0)
// Page 16 of the short talk: each missing height becomes the next target.
const lifts=[iterate(bulkHeight)]
for(let i=0;i<3;i++)lifts.push(iterate(lifts[i]))
assert.ok(lifts.every((t,i)=>t>0&&(!i||t<lifts[i-1])))
near(lifts[0],2*Math.sqrt(g)*Math.log(m(N)))
near((bulkHeight-lifts[0])+(lifts[0]-lifts[1]),bulkHeight-2*Math.sqrt(g)*Math.log(lifts[0]))
console.log('profile',bulkHeight,'to',rimHeight,'drop',bulkHeight-rimHeight,'against',2*Math.sqrt(g)*Math.log(Math.log(N)))

// Page 20: with the gap equal to one at R = N/2^k, the layers add up to order e^{beta s}.
const sums=[]
for(let k=4;k<=11;k++){
 const s=targetFor(k), cost=j=>2**j*boxCost(gapAt(j,s))
 near(gapAt(k,s),1)
 for(let j=k;j<20;j++)assert.ok(cost(j+1)<cost(j))
 sums.push(Array.from({length:40},(_,j)=>cost(j+1)).reduce((a,b)=>a+b)*Math.exp(-beta*s))
}
assert.ok(Math.min(...sums)>6&&Math.max(...sums)<11)
near(beta,1/(2*Math.sqrt(g)))
console.log('layer sums over e^{beta s}',Math.min(...sums),'to',Math.max(...sums))

// Page 21: the cheapest split follows 2 sqrt(g) log t and its window does not widen.
const shifts=[],widths=[]
for(let t=bulkHeight;t<1e5;t*=1.3){
 const s=cheapest(t), low=splitCost(t,s)
 for(let u=-8;u<=8;u+=.05)assert.ok(splitCost(t,s+u)>low*(1-1e-12))
 shifts.push(s-2*Math.sqrt(g)*Math.log(t))
 const inside=[]
 for(let u=-8;u<=8;u+=.01)if(splitCost(t,s+u)<low+t)inside.push(u)
 widths.push(inside.at(-1)-inside[0])
}
assert.ok(Math.min(...shifts)>1.4&&Math.max(...shifts)<2.1)
assert.ok(widths.every((w,i)=>!i||w<widths[i-1]+.015)) // grid step .01
console.log('cheapest split minus 2 sqrt(g) log t',shifts[0],'to',shifts.at(-1),'window',Math.min(...widths),'to',Math.max(...widths))

// Page 25: at every position on Gamma the convex wall region stays in Q_M and W_N in D_{2M}.
const {M,R,reach,radius,rho,shape}=flat
const outline=boundary.split(' ').map(p=>p.split(',').map(Number))
assert.ok(outline.length>100&&rho<R)
// Signed distance to the rounded square, positive inside.
const depth=(x,y)=>{const a=Math.abs(x)-M/2,b=Math.abs(y)-M/2;return M/2-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(Math.max(a,b),0)}
let crosses=false
for(let y=-reach;y<=reach;y++){
 near(depth(M-R,y),R)
 for(let a=0;a<360;a++){
   const u=Math.cos(a*Math.PI/180),v=Math.sin(a*Math.PI/180)
   assert.ok(depth(M-R+rho-radius+radius*u,y+radius*v)>0)
 }
 for(const [a,b] of outline){
   const p=[M-R+rho-radius+shape*a,y-shape*b]
   assert.ok(Math.hypot(...p)<2*M)
   if(depth(...p)<0)crosses=true
 }
}
assert.ok(crosses)
console.log('wall region inside the flat-sided wall at',2*reach+1,'positions, outer domain crosses its side')

// The two talks are edited separately. Their theorems must agree.
const theorems=file=>[...readFileSync(file,'utf8').matchAll(/<Theorem name="(.+?)">.+?<\/Theorem>/gs)]
const full=new Map(theorems('slides.md').map(([text,name])=>[name,text]))
const short=theorems('slides-20min.md')
assert.equal(short.length,2)
for(const [text,name] of short)assert.equal(text,full.get(name),name+' differs between slides.md and slides-20min.md')
console.log('Theorems agree in slides.md and slides-20min.md.')
