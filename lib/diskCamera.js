import { computed, ref, shallowRef, watch } from 'vue'
import { useSlideContext, useIsSlideActive } from '@slidev/client'
import { useSharedNumber } from './speaker.js'
import { useAnimationKeys } from './animation.js'
import { splitPose, valleyPose } from '../simulation/diskView.js'

// The presenter's Next thumbnail follows the chosen view but never runs a
// second animation. A normal turn previews its endpoint.
const nextPose=shallowRef(null)

export function useDiskCamera(duration, step) {
  const view=step ? splitPose : valleyPose
  const active=useIsSlideActive()
  const { $renderContext }=useSlideContext()
  const live=computed(()=>active.value && ['slide','presenter'].includes($renderContext.value))
  const preview=computed(()=>step && $renderContext.value==='previewNext' && step()>0 && nextPose.value)
  const startAngle=useSharedNumber('turn-start',view.start)
  const elevation=useSharedNumber('turn-elevation',view.el,12,65)
  const overhead=useSharedNumber('turn-overhead',0,0,1)
  // Share a start time or a paused offset, never individual frames.
  const clock=useSharedNumber('turn-clock',-duration,-duration)
  const elapsed=ref(duration)
  const finish=computed(()=>startAngle.value+(startAngle.value>(view.start+view.az)/2 ? -24 : 24))
  const azimuth=computed(()=>{
    const u=elapsed.value/duration
    return startAngle.value+(finish.value-startAngle.value)*(.5-.5*Math.cos(Math.PI*u))
  })
  const top=computed(()=>preview.value ? preview.value.top : !!overhead.value)
  const pose=computed(()=>preview.value || (live.value ? {az:azimuth.value,el:elevation.value} : view))
  const moving=computed(()=>live.value && !top.value && clock.value>0 && elapsed.value<duration)
  const ended=computed(()=>elapsed.value>=duration)
  const pause=()=>{
    if(clock.value>0)clock.value=-Math.min(duration,Math.max(0,Date.now()-clock.value))
  }
  const reset=(run=true)=>{
    overhead.value=0
    elevation.value=view.el
    startAngle.value=view.start
    clock.value=run ? Date.now() : -duration
  }
  const replay=()=>reset()
  function toggle(){
    if(moving.value){pause();return}
    if(top.value)return
    if(ended.value)startAngle.value=azimuth.value
    clock.value=Date.now()-(ended.value ? 0 : elapsed.value)
  }
  function turn(az,el){
    pause()
    // End a manual drag at the requested angle, ready for a new sweep.
    startAngle.value=az
    clock.value=0
    elevation.value=Math.max(12,Math.min(65,el))
  }
  function tilt(el){pause();elevation.value=el}
  function switchView(){pause();overhead.value=1-overhead.value}
  watch([live, clock],([on,time],_,cleanup)=>{
    if(!on || time<=0){elapsed.value=on ? -time : duration;return}
    let raf
    function tick(){
      elapsed.value=Math.min(duration,Math.max(0,Date.now()-time))
      if(!ended.value)raf=requestAnimationFrame(tick)
    }
    tick()
    cleanup(()=>cancelAnimationFrame(raf))
  },{immediate:true})
  watch(live, on=>{
    if(on && $renderContext.value==='slide')
      reset((!step || step()===0) && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  },{immediate:true})
  if(step){
    watch(step,()=>{if(live.value && $renderContext.value==='slide')pause()})
    watch([live,clock,finish,elevation,overhead],([on,time,az,el,v],_,cleanup)=>{
      if(on && $renderContext.value==='presenter'){
        nextPose.value={az:time>0 ? az : azimuth.value,el,top:!!v}
        cleanup(()=>{nextPose.value=null})
      }
    },{immediate:true})
  }
  useAnimationKeys(computed(()=>live.value && !top.value),toggle,replay)
  return {pose,top,moving,ended,toggle,reset,pause,turn,tilt,switchView}
}
