<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { useSharedNumber } from '../lib/speaker.js'
const props = defineProps({ tone: { type: String, default: 'light' } })
const active = useIsSlideActive()
const { $renderContext } = useSlideContext()
const night = useSharedNumber('contrast', Number(props.tone === 'dark'), 0, 1)
function toggle() {
  if (active.value && ['slide','presenter'].includes($renderContext.value))
    night.value = 1 - night.value
}
onMounted(()=>window.addEventListener('math:contrast', toggle))
onUnmounted(()=>window.removeEventListener('math:contrast', toggle))
</script>

<template>
  <MathFrame kind="visualization" :class="{ night }">
    <slot />
    <div v-if="$slots.figure" class="stage"><slot name="figure" /></div>
  </MathFrame>
</template>
