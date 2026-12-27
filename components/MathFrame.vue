<script setup>
import { useSlideContext, useNav } from '@slidev/client'
defineProps({ kind: String, label: String, folio: { type: Boolean, default: true } })
const { $page } = useSlideContext()
const { total } = useNav()
// Slidev suppresses navigation while a button has focus. A mouse click
// on a simulation should leave the arrow keys available to the speaker.
function onControlClick(event) {
  if (event.detail) event.target.closest?.('button')?.blur()
}
</script>

<template>
  <main class="math-slide" :class="'is-' + kind" @click.capture="onControlClick">
    <header v-if="label || folio" class="folio">
      <span class="kicker">{{ label }}</span>
      <span v-if="folio" class="page-no"><TalkTime />{{ $page }} <i>/</i> {{ total }}</span>
    </header>
    <slot />
  </main>
</template>
