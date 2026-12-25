import { computed, ref, watch } from 'vue'
import { useSlideContext, useIsSlideActive } from '@slidev/client'
import { useSharedNumber } from './speaker.js'
import { useAnimationKeys } from './animation.js'

// Each forward reveal runs once. Going back restores the actual previous
// endpoint. A late presenter receives the clock from the audience window.
export function useCue(name, index, stops, ms, options = {}) {
  const { $renderContext } = useSlideContext()
  const active = useIsSlideActive()
  const live = computed(() => active.value && ['slide','presenter'].includes($renderContext.value))
  const step = computed(() => Math.min(stops.length-1, Math.max(0, index())))
  const end = computed(() => stops[step.value])
  // An optional starting value lets the first frame animate on entry.
  const start = computed(() => step.value ? stops[step.value-1] : (options.from ?? stops[0]))
  const moving = computed(() => start.value !== end.value)
  // Positive clock = wall-clock start. Zero or negative = paused milliseconds.
  const clock = useSharedNumber(name+'-clock', -ms, -ms)
  const elapsed = ref(ms)
  const u = computed(() => elapsed.value / ms)
  const value = computed(() => {
    const f = options.linear ? u.value : u.value*u.value*(3-2*u.value)
    return start.value+(end.value-start.value)*f
  })
  const playing = computed(() => live.value && moving.value && clock.value>0 && elapsed.value<ms)
  const replay = () => { if (moving.value) clock.value=Date.now() }
  const seek = t => { clock.value = -ms * Math.max(0, Math.min(1,t)) }
  function toggle(){
    if (!moving.value) return
    if (playing.value) clock.value = -elapsed.value
    else clock.value = Date.now() - (elapsed.value >= ms ? 0 : elapsed.value)
  }
  useAnimationKeys(computed(()=>live.value && moving.value),toggle,replay)
  watch([live,step], ([on,k],[prev,j]) => {
    if (!on || $renderContext.value !== 'slide') return
    const forward = prev ? k===j+1 : k===0 && options.from !== undefined
    const animate = moving.value && forward && !matchMedia('(prefers-reduced-motion: reduce)').matches
    clock.value = animate ? Date.now() : -ms
  },{immediate:true})
  watch([live,clock,step], ([on,time],_,cleanup) => {
    if (!on || !moving.value) { elapsed.value=ms; return }
    if (time<=0){elapsed.value=-time;return}
    let raf
    function tick(){
      elapsed.value=Math.min(ms,Math.max(0,Date.now()-time))
      if (elapsed.value<ms) raf=requestAnimationFrame(tick)
    }
    tick()
    cleanup(()=>cancelAnimationFrame(raf))
  },{immediate:true})
  return {live,step,playing,moving,value,replay,toggle,seek,u}
}
