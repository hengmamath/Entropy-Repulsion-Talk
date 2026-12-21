<script setup>
import { ref, watchPostEffect } from 'vue'
import { useDiskCamera } from '../lib/diskCamera.js'
import { valleyView } from '../simulation/diskView.js'
import { min, fixed } from '../simulation/projection.js'
import { size } from '../simulation/triptych.js'

const camera = useDiskCamera(12000)
const canvas = ref(null)
let draw
watchPostEffect(() => {
  if (!canvas.value) return
  draw ??= valleyView(canvas.value)
  draw(camera.pose.value)
})
</script>

<template>
  <figure class="free-valley">
    <figcaption>One free sample · <i>N</i> = {{ size }}</figcaption>
    <canvas ref="canvas" role="img"
      aria-label="One free sample with its lowest site in the disk circled. Click to pause or resume rotation."
      @click.stop="camera.toggle" @pointerdown.stop @touchstart.stop @touchend.stop />
    <div class="reading">Disk minimum <b>{{ fixed(min) }}</b></div>
  </figure>
</template>

<style scoped>
.free-valley { position:relative; text-align:center; }
.free-valley figcaption { position:absolute; top:3px; width:100%; color:var(--ink); font:600 25px/1.3 var(--book); }
canvas { display:block; width:367px; height:367px; margin:0 auto 5px; position:relative; top:17px; cursor:pointer; }
.reading { color:var(--muted); font:450 20px/1.35 var(--text); }
.reading b { margin-left:6px; color:var(--blue); font-size:23px; }
</style>
