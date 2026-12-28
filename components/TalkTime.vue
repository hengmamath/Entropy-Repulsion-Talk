<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { elapsed, fromCover, startTalk } from '../lib/talkTime.js'
import { minute, timings } from '../scripts/timing.mjs'
import { timings as short } from '../scripts/timing-20min.mjs'
defineProps({ cover: Boolean })
const { $renderContext, $slidev } = useSlideContext()
// The upper bulb is empty when the planned talk ends. The cover counts only if the timer started there.
const plan = $slidev.configs.talk === '20min' ? short : timings
const planned = computed(() => plan.slice(fromCover.value ? 0 : 1).flat().reduce((a, b) => a + b))
// Side length of the sand left above, so that its area shrinks at a constant rate.
const left = computed(() => Math.sqrt(Math.max(0, 1 - elapsed.value / planned.value)))
</script>

<template>
  <span v-if="elapsed !== null && ['slide', 'presenter'].includes($renderContext)" class="talk-time">
    <button type="button" aria-label="Restart the timer" title="Restart the timer" @pointerdown.stop @touchstart.stop @touchend.stop
      @click.stop="startTalk(cover); $event.currentTarget.blur()"><svg viewBox="0 0 12 16" aria-hidden="true">
      <path :d="`M6 8L${6 - 3.4 * left} ${8 - 6.5 * left}h${6.8 * left}Z`" />
      <path :d="`M2.6 14.5h6.8L${6 + 3.4 * left} ${8 + 6.5 * left}h${-6.8 * left}Z`" />
      <path v-if="left" class="stream" d="M6 8V14.5" />
      <path class="glass" d="M1.2 1H10.8M1.2 15H10.8M2 1L5.4 8L2 15M10 1L6.6 8L10 15" />
    </svg></button>{{ minute(elapsed) }}
  </span>
</template>

<style scoped>
.talk-time {margin-right:18px;color:#707070}
/* The padding makes the hourglass easier to hit without moving it. */
.talk-time button {margin:-8px;padding:8px;color:inherit;cursor:pointer}
.talk-time button:hover {color:var(--rust)}
svg {display:inline-block;width:13.5px;height:18px;margin-right:6px;vertical-align:-3.5px;fill:currentColor}
.glass,.stream {fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.stream {stroke-width:.9;stroke-linecap:butt;stroke-dasharray:1.1 1.1}
@media (prefers-reduced-motion:no-preference) {.stream {animation:fall .8s linear infinite}}
@keyframes fall {to {stroke-dashoffset:-2.2}}
</style>
