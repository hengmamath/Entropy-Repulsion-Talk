<script setup>
import {ref, watchPostEffect} from 'vue'
import {sliceView} from '../simulation/valleySlice.js'
import {useDiskCamera} from '../lib/diskCamera.js'
const camera=useDiskCamera(12000)
const canvas=ref(null)
let draw
watchPostEffect(()=>{
  if(!canvas.value)return
  draw??=sliceView(canvas.value)
  draw(0,camera.pose.value)
})
</script>

<template>
  <canvas ref="canvas" width="858" height="756" role="img" aria-label="One free sample, with the disk minimum circled. Click to pause or continue the turn."
    @click.stop="camera.toggle" @pointerdown.stop @touchstart.stop @touchend.stop />
</template>
<style scoped>
canvas {cursor:pointer}
</style>
