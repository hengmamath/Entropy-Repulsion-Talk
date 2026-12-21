// Seconds allocated to the initial state and each forward reveal.
export const timings=[
  [100],
  [45,65],
  [60],
  [25,32,43],
  [43,29,32,36],
  [22,44],
  [20,26,52,38],
  [53,32,57,36],
  [14], // I. Measuring the common lift
  [35,52,65,54],
  [70,24,30,66],
  [36,40,54],
  [14], // II. The cost of the hard wall
  [43,39,44,60],
  [76,33,74,36,68,73],
  [58,23,74,61,44],
  [14], // III. Back to the bulk
  [22,68,52,46,51,77],
  [46,22,15,14,20,88],
  [120],
]
export const minute=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
let elapsed=0
export const runningOrder=timings.flatMap((times,i)=>times.map((seconds,j)=>{
 const start=elapsed
 elapsed+=seconds
 return {slide:i+1,click:j,seconds,start,end:elapsed}
}))
export const duration=elapsed
export const openingCues=[
  'Pause on the negative clusters, then again at the two spatial averages. Let the audience see which side of the circle can still be negative.',
  'Toggle the heatmap before the density. For the conditional variance, count both orientations of each edge in the sum.',
  'Choose a doubling by hand. We dilate the domain and then rescale the drawing. The lattice spacing in the drawing halves.',
  'Keep the same mesh. Wait for a prediction about the blue point outside before returning to the conditional event.',
  'Compare the allowed downward fluctuations. These are fixed-sum illustrations with imposed shifts. We return to a free sample before the first theorem.',
  'Pause at “How can we tell?” Reveal both quantities together. Point to the conditioning on the left, then trace the minimum inside the expectation on the right.'
]
