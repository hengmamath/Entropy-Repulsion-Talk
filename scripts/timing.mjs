// Seconds allocated to the initial state and each forward reveal.
export const timings=[
  [100],
  [8], // I. The model and the question
  [37,80],
  [18,16,7,7],
  [32,22,43],
  [43,29,32,36],
  [22,44],
  [20,26,62],
  [25,20],
  [17,13],
  [12,8,10,16,10,18,17],
  [6], // II. The main results
  [45,29],
  [18,32,26,30],
  [36],
  [14], // III. The cost of the hard wall
  [45,52,65,54],
  [70,24,30,66],
  [40,34,42,52],
  [64,46,62,36,58],
  [58,56,50,54],
  [14], // IV. Back to the bulk
  [26,66,50,44,50,74],
  [46,22,15,14,20,84],
  [52,50,52,26],
  [105,5],
]
export const minute=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
export const slot=3000
export function schedule(timings){
 let elapsed=0
 const runningOrder=timings.flatMap((times,i)=>times.map((seconds,j)=>{
  const start=elapsed
  elapsed+=seconds
  return {slide:i+1,click:j,seconds,start,end:elapsed}
 }))
 return {runningOrder,duration:elapsed}
}
export const openingCues=[
  'Pause on the negative clusters, then again at the end, looking up from below with the two spatial averages on screen. On the replay, stop in the side view to show the raised middle. Let the audience see which side of the circle can still be negative.',
  null,
  'Toggle the heatmap before the density. For the conditional variance, count both orientations of each edge in the sum.',
  'Choose a doubling by hand. We dilate the domain and then rescale the drawing. The lattice spacing in the drawing halves.',
  'Keep the same mesh. Wait for a prediction about the blue point outside before returning to the conditional event.',
  'Compare the allowed downward fluctuations. These are fixed-sum illustrations with imposed shifts. We return to a free sample before the first theorem.',
  'Pause at “How can we tell?” Reveal both quantities together. Point to the conditioning on the left, then trace the minimum inside the expectation on the right.'
]
