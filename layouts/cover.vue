<script setup>
import { onSlideEnter, onSlideLeave } from '@slidev/client'
import { enterCover, leaveCover } from '../lib/talkTime.js'
onSlideEnter(enterCover)
onSlideLeave(leaveCover)
</script>

<template>
  <MathFrame kind="cover" :folio="false">
    <span class="page-no cover-time"><TalkTime cover /></span>
    <div class="cover-copy" :class="{ solo: !$slots.figure }">
      <slot />
      <div v-if="$slots.author" class="credits"><slot name="author" /></div>
    </div>
    <div v-if="$slots.figure" class="cover-figure"><slot name="figure" /></div>
  </MathFrame>
</template>
